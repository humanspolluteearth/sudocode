// M11 platform tests: the desktop and Android shell, the workflows that build and release them, the size budgets
// and the manual release checklist. They read files, so they run in the "tooling" project (no browser, no Rust).
// Keys listed in scripts/platform-pending.json are expected to FAIL until their code lands (`it.fails`): the
// same idea as packages/core/tests/pending.json. When the code lands the test starts passing, `it.fails` then
// reports it, and the key must be removed from the list. Never skip or weaken one to make it pass.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { judgeFile } from "./size-budget.ts";

const pending = new Set(JSON.parse(readFileSync("scripts/platform-pending.json", "utf8")) as string[]);

/** A test that is expected to fail while its key is in the pending list. */
function platformTest(key: string, name: string, body: () => void): void {
  (pending.has(key) ? it.fails : it)(`MISC platform ${name}`, body);
}

const read = (path: string): string => readFileSync(path, "utf8");
// The caller states the shape it expects; the tests below check every field they use.
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
const readJson = <T>(path: string): T => JSON.parse(read(path)) as T;
const TAURI = "apps/desktop/src-tauri";
const MAX_INSTALLER = 100 * 1024 * 1024;

describe("MISC platform: desktop shell (Tauri 2)", () => {
  platformTest(
    "desktop-config",
    "tauri.conf.json: name, id (never com.tauri.dev), the web build, a minimum window, global API",
    () => {
      const conf = readJson<{
        productName: string;
        identifier: string;
        build: { frontendDist: string };
        app: { withGlobalTauri: boolean; windows: { minWidth?: number; minHeight?: number }[] };
        bundle: { active: boolean; icon: string[] };
      }>(`${TAURI}/tauri.conf.json`);
      expect(conf.productName).toBe("Sudocode");
      expect(conf.identifier).toBe("ide.sudocode.dev");
      // The shell loads the existing web build; it has no web code of its own (CLAUDE.md: shells stay thin).
      expect(conf.build.frontendDist).toBe("../../web/dist");
      // Global API: the page reaches the dialog and fs plugins without bundling @tauri-apps/api (web size budget).
      expect(conf.app.withGlobalTauri).toBe(true);
      const win = conf.app.windows[0];
      expect(win?.minWidth).toBeGreaterThanOrEqual(320);
      expect(win?.minWidth).toBeLessThanOrEqual(800);
      expect(win?.minHeight).toBeGreaterThanOrEqual(320);
      expect(conf.bundle.active).toBe(true);
      expect(conf.bundle.icon.length).toBeGreaterThan(0);
    },
  );

  platformTest(
    "desktop-capabilities",
    "capabilities allow only the open/save dialogs and reading/writing a text file",
    () => {
      const cap = readJson<{ permissions: (string | { identifier: string })[] }>(`${TAURI}/capabilities/default.json`);
      const ids = cap.permissions.map((p) => (typeof p === "string" ? p : p.identifier)).sort();
      // Files the student picks in a dialog are added to the fs scope by the dialog plugin; nothing else is allowed.
      expect(ids).toEqual(
        [
          "core:default",
          "dialog:allow-open",
          "dialog:allow-save",
          "fs:allow-read-text-file",
          "fs:allow-write-text-file",
        ].sort(),
      );
    },
  );

  platformTest(
    "desktop-crate",
    "the Rust crate has only the Tauri dependencies and small-binary release settings",
    () => {
      const toml = read(`${TAURI}/Cargo.toml`);
      expect(toml).toMatch(/^license\s*=\s*"AGPL-3\.0-only"/m);
      // Android loads the app as a shared library, so the crate must build a cdylib as well as the desktop binary.
      expect(toml).toMatch(/crate-type\s*=\s*\[[^\]]*"cdylib"/);
      const section = (name: string): string =>
        new RegExp(`^\\[${name}\\]([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`, "m").exec(toml)?.[1] ?? "";
      const names = (body: string): string[] =>
        [...body.matchAll(/^([a-z0-9_-]+)\s*=/gm)].map((m) => m[1] ?? "").sort();
      expect(names(section("dependencies"))).toEqual(["tauri", "tauri-plugin-dialog", "tauri-plugin-fs"]);
      expect(names(section("build-dependencies"))).toEqual(["tauri-build"]);
      const release = section("profile.release");
      for (const setting of [/lto\s*=\s*true/, /strip\s*=\s*true/, /panic\s*=\s*"abort"/, /codegen-units\s*=\s*1/]) {
        expect(release).toMatch(setting);
      }
    },
  );

  platformTest("desktop-package", "apps/desktop is a private workspace package with only the Tauri CLI", () => {
    const pkg = readJson<{
      name: string;
      private: boolean;
      scripts: Record<string, string>;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    }>("apps/desktop/package.json");
    expect(pkg.name).toBe("@sudocode/desktop");
    expect(pkg.private).toBe(true);
    expect(pkg.scripts["tauri"]).toBe("tauri");
    expect(Object.keys(pkg.dependencies ?? {})).toEqual([]);
    expect(Object.keys(pkg.devDependencies ?? {})).toEqual(["@tauri-apps/cli"]);
  });
});

describe("MISC platform: workflows", () => {
  const pinned = (yaml: string): string[] =>
    [...yaml.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)]
      .map((m) => m[1] ?? "")
      .filter((u) => !u.startsWith("./") && !/@[0-9a-f]{40}$/.test(u));

  platformTest(
    "platforms-workflow",
    "platforms.yml builds the desktop apps and the APK, keeps Cargo.lock as an artifact, pins its actions",
    () => {
      const yaml = read(".github/workflows/platforms.yml");
      for (const os of ["windows-latest", "macos-latest", "ubuntu-22.04"]) expect(yaml).toContain(os);
      expect(yaml).toMatch(/workflow_call:/);
      expect(yaml).toMatch(/push:\s*\n\s*branches:\s*\[main\]/);
      expect(yaml).toMatch(/\btauri android build\b/);
      expect(yaml).toMatch(/\btauri icon\b/);
      expect(yaml).toMatch(/upload-artifact/);
      expect(yaml).toMatch(/Cargo\.lock/);
      expect(yaml).toMatch(/^permissions:\s*\n\s+contents: read/m);
      expect(pinned(yaml)).toEqual([]);
    },
  );

  platformTest(
    "release-workflow",
    "release.yml builds on a v* tag: tauri-action, APK, web deploy, no mutation job; actions pinned",
    () => {
      const yaml = read(".github/workflows/release.yml");
      expect(yaml).toMatch(/tags:\s*\n\s*-\s*["']?v\*/);
      expect(yaml).toMatch(/tauri-apps\/tauri-action@/);
      expect(yaml).toMatch(/platforms\.yml/);
      expect(yaml).toMatch(/deploy-production\.yml/);
      // Mutation testing moved to its own report-only workflow (mutation.yml) and no longer runs with a release.
      expect(yaml).not.toMatch(/stryker/i);
      const mutation = read(".github/workflows/mutation.yml");
      expect(mutation).toMatch(/stryker/i);
      expect(mutation).toMatch(/timeout-minutes:\s*330/);
      expect(pinned(mutation)).toEqual([]);
      // Unsigned builds go to a DRAFT release; the owner decides when it becomes public (code signing is out of scope).
      expect(yaml).toMatch(/releaseDraft:\s*true/);
      expect(pinned(yaml)).toEqual([]);
    },
  );
});

describe("MISC platform: size budgets", () => {
  it("MISC platform judgeFile passes at or under the budget and names the file when over", () => {
    expect(judgeFile("Android APK", 1000, 1000).ok).toBe(true);
    const over = judgeFile("Windows installer", 3 * 1024 * 1024, 1024 * 1024);
    expect(over.ok).toBe(false);
    expect(over.message).toContain("Windows installer");
    expect(over.message).toContain("2.0 MB");
  });

  platformTest(
    "size-budget-files",
    "size-budget.json holds a web, desktop installer and APK budget, none above 100 MB",
    () => {
      const b = readJson<Record<string, number>>("scripts/size-budget.json");
      expect(b["gzipBytes"]).toBeGreaterThan(0);
      for (const key of ["desktopInstallerBytes", "apkBytes"]) {
        expect(b[key]).toBeGreaterThan(0);
        expect(b[key]).toBeLessThanOrEqual(MAX_INSTALLER);
      }
      expect(read(".github/workflows/platforms.yml")).toMatch(/size-budget\.ts/);
    },
  );
});

describe("MISC platform: release checklist", () => {
  platformTest(
    "release-checklist",
    "RELEASE-CHECKLIST.md covers web, desktop and Android and every item is an unticked checkbox",
    () => {
      expect(existsSync("docs/RELEASE-CHECKLIST.md")).toBe(true);
      const text = read("docs/RELEASE-CHECKLIST.md");
      for (const heading of [/^##\s+Web/m, /^##\s+Desktop/m, /^##\s+Android/m]) expect(text).toMatch(heading);
      const bullets = text.split("\n").filter((l) => /^\s*[-*]\s/.test(l));
      expect(bullets.length).toBeGreaterThan(10);
      // Every item is a checkbox, so nothing can be passed over without ticking it.
      expect(bullets.filter((l) => !/^\s*-\s\[ \]\s/.test(l))).toEqual([]);
    },
  );
});
