import { configDefaults, defineConfig } from "vitest/config";

// Used ONLY by Stryker (stryker.config.json -> vitest.configFile). The normal config, `pnpm check` and CI still run
// every test. Stryker instruments the code, which makes it several times slower. Speed and memory tests measure the
// machine, not the logic, so they say nothing about mutants and cannot pass Stryker's initial dry run. They are left
// out here: the whole tests/perf folder, plus the SH-13 stress test by name. No test or timeout is changed
// (docs/TEST-PLAN.md).
const STRESS_TESTS = [
  "200,000 nested calls run with the limit raised", // driver.test.ts (SH-13 stress)
  // debugger.test.ts: the SH-14 session runs 20 million steps (11 s normally, over its fixed 60 s test timeout when
  // instrumented). A timeout written in the test beats any config, and Stryker's timeoutFactor only applies to
  // mutant runs, so it cannot be raised from here without editing the test.
  "SH-14-step-limit-pause-continue-stop",
];

export default defineConfig({
  test: {
    name: "core-stryker",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    exclude: [...configDefaults.exclude, "tests/perf/**"],
    retry: 0,
    // Run every test whose name does NOT contain one of the stress names.
    testNamePattern: new RegExp(
      `^(?!.*(?:${STRESS_TESTS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})).*$`,
    ),
  },
});
