// Combines the per-shard Stryker JSON reports into one Markdown table (used by .github/workflows/mutation.yml).
// Score = detected / (detected + undetected) x 100, the same formula Stryker prints:
// detected = Killed + Timeout, undetected = Survived + NoCoverage; Ignored and error mutants are left out.
// Usage: node scripts/mutation-summary.mjs <folder with one mutation-<shard>/mutation.json per shard>
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] ?? "shard-reports";
const shards = existsSync(root) ? readdirSync(root).sort() : [];
const total = { killed: 0, timeout: 0, survived: 0, noCoverage: 0 };
const rows = [];

for (const dir of shards) {
  const file = join(root, dir, "mutation.json");
  if (!existsSync(file)) {
    rows.push(
      `| ${dir.replace(/^mutation-/, "")} | missing (no report: the shard failed before it finished) | | | | |`,
    );
    continue;
  }
  const report = JSON.parse(readFileSync(file, "utf8"));
  const c = { killed: 0, timeout: 0, survived: 0, noCoverage: 0 };
  for (const f of Object.values(report.files ?? {})) {
    for (const m of f.mutants ?? []) {
      if (m.status === "Killed") c.killed++;
      else if (m.status === "Timeout") c.timeout++;
      else if (m.status === "Survived") c.survived++;
      else if (m.status === "NoCoverage") c.noCoverage++;
    }
  }
  for (const k of Object.keys(total)) total[k] += c[k];
  rows.push(
    `| ${dir.replace(/^mutation-/, "")} | ${score(c)} | ${c.killed} | ${c.timeout} | ${c.survived} | ${c.noCoverage} |`,
  );
}

function score(c) {
  const detected = c.killed + c.timeout;
  const all = detected + c.survived + c.noCoverage;
  return all === 0 ? "n/a" : `${((detected / all) * 100).toFixed(2)}%`;
}

console.log("## Mutation score by shard\n");
console.log("| Shard | Score | Killed | Timeout | Survived | No coverage |");
console.log("| --- | --- | --- | --- | --- | --- |");
for (const r of rows) console.log(r);
console.log(
  `| **all shards** | **${score(total)}** | ${total.killed} | ${total.timeout} | ${total.survived} | ${total.noCoverage} |`,
);
