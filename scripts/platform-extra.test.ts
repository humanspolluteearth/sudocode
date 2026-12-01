// M11 follow-up: extra cases from the test review. They only add checks (nothing in platform.test.ts is changed).
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { judgeFile } from "./size-budget.ts";

const read = (p: string): string => readFileSync(p, "utf8");
const MB = 1024 * 1024;

describe("MISC platform: pending list and budgets", () => {
  it("MISC platform-pending.json is empty on main", () => {
    expect(JSON.parse(read("scripts/platform-pending.json"))).toEqual([]);
  });

  it("MISC platform budgets are exactly 90 MB (installer) and 30 MB (APK)", () => {
    const b = JSON.parse(read("scripts/size-budget.json")) as Record<string, number>;
    expect(b["desktopInstallerBytes"]).toBe(90 * MB);
    expect(b["apkBytes"]).toBe(30 * MB);
  });

  it("MISC platform judgeFile passes below the budget and says so", () => {
    const v = judgeFile("Android APK", 10 * MB, 30 * MB);
    expect(v.ok).toBe(true);
    expect(v.message).toBe("Android APK is 10.0 MB, within the 30.0 MB budget.");
  });
});

describe("MISC platform: size-budget.ts --file (what CI runs)", () => {
  const run = (...args: string[]) =>
    spawnSync("node", ["scripts/size-budget.ts", "--file", ...args], { encoding: "utf8" });
  const sized = (bytes: number): string => {
    const path = join(mkdtempSync(join(tmpdir(), "budget-")), "app.bin");
    writeFileSync(path, "");
    truncateSync(path, bytes);
    return path;
  };

  it("MISC platform --file exits 0 for a file within the APK budget", () => {
    const r = run("apkBytes", sized(MB));
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("within the 30.0 MB budget");
  });

  it("MISC platform --file exits 1 for a file over the installer budget", () => {
    const r = run("desktopInstallerBytes", sized(91 * MB));
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("over the 90.0 MB budget by 1.0 MB");
  });

  it("MISC platform --file fails when given no files (the build produced nothing)", () => {
    const r = run("apkBytes");
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("No files to check");
  });

  it("MISC platform --file fails for an unknown budget key", () => {
    const r = run("webBytes", sized(1));
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("Unknown budget webBytes");
  });
});

describe("MISC platform: stricter file checks", () => {
  const strip = (text: string): string => text.replace(/^\s*(#|\/\/).*$/gm, "");

  it("MISC platform Cargo.toml has no [dependencies.x] tables or commented-out release settings counted", () => {
    const toml = strip(read("apps/desktop/src-tauri/Cargo.toml"));
    expect(toml).not.toMatch(/^\[(build-)?dependencies\./m);
    expect(toml).toMatch(/lto\s*=\s*true/);
  });

  it("MISC platform the Android job in platforms.yml runs on Linux", () => {
    const yaml = read(".github/workflows/platforms.yml");
    const android = /^ {2}android:([\s\S]*?)(?=^ {2}[a-z][\w-]*:|(?![\s\S]))/m.exec(yaml)?.[1] ?? "";
    expect(android).toMatch(/runs-on:\s*ubuntu-/);
    expect(android).toMatch(/tauri android build/);
  });

  it("MISC platform release.yml dry runs never publish: the three publishing jobs are gated", () => {
    const yaml = read(".github/workflows/release.yml");
    expect(yaml).toMatch(/dry_run:[\s\S]*?default:\s*true/);
    for (const job of ["desktop-release", "apk-release", "web"]) {
      const body =
        new RegExp(`^ {2}${job}:\\n([\\s\\S]*?)(?=^ {2}[a-z][\\w-]*:|(?![\\s\\S]))`, "m").exec(yaml)?.[1] ?? "";
      expect(body, job).toContain("!inputs.dry_run");
    }
  });
});
