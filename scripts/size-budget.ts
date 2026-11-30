// Size budget for the web build (docs/TEST-PLAN.md section 2). Sums the gzipped size of every file in
// apps/web/dist and fails if it is over the budget in scripts/size-budget.json. Run after `pnpm build`:
// `node scripts/size-budget.ts [dist-dir]`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

/** Every file under `dir`, recursively. */
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

export function gzippedBytes(dir: string): number {
  return files(dir).reduce((sum, f) => sum + gzipSync(readFileSync(f)).length, 0);
}

/** Returns a one-line verdict and whether the build is within budget. */
export function judge(bytes: number, budget: number): { ok: boolean; message: string } {
  const kb = (n: number): string => `${(n / 1024).toFixed(1)} kB`;
  return bytes <= budget
    ? { ok: true, message: `Web build is ${kb(bytes)} gzipped, within the ${kb(budget)} budget.` }
    : {
        ok: false,
        message: `Web build is ${kb(bytes)} gzipped, over the ${kb(budget)} budget by ${kb(bytes - budget)}. Trim it, or raise scripts/size-budget.json and say why in the PR.`,
      };
}

/** The same verdict for one built file (an installer or an APK), in MB because these are tens of MB. */
export function judgeFile(label: string, bytes: number, budget: number): { ok: boolean; message: string } {
  const mb = (n: number): string => `${(n / 1024 / 1024).toFixed(1)} MB`;
  return bytes <= budget
    ? { ok: true, message: `${label} is ${mb(bytes)}, within the ${mb(budget)} budget.` }
    : {
        ok: false,
        message: `${label} is ${mb(bytes)}, over the ${mb(budget)} budget by ${mb(bytes - budget)}. Trim it, or raise scripts/size-budget.json and say why in the PR.`,
      };
}

type Budgets = { gzipBytes: number; desktopInstallerBytes: number; apkBytes: number };
const budgets = (): Budgets => JSON.parse(readFileSync("scripts/size-budget.json", "utf8")) as Budgets;

if (import.meta.main) {
  const [first, key, ...paths] = process.argv.slice(2);
  if (first === "--file") {
    // `node scripts/size-budget.ts --file desktopInstallerBytes <file>...`: each built file must fit the budget.
    if (key !== "desktopInstallerBytes" && key !== "apkBytes") throw new Error(`Unknown budget ${String(key)}`);
    if (paths.length === 0) throw new Error("No files to check: the build produced nothing.");
    const budget = budgets()[key];
    for (const path of paths) {
      const verdict = judgeFile(path.split("/").pop() ?? path, statSync(path).size, budget);
      console.log(verdict.message);
      if (!verdict.ok) process.exitCode = 1;
    }
  } else {
    const verdict = judge(gzippedBytes(first ?? "apps/web/dist"), budgets().gzipBytes);
    console.log(verdict.message);
    if (!verdict.ok) process.exitCode = 1;
  }
}
