import { defineConfig } from "vitest/config";

// Used ONLY by Stryker (stryker.config.json -> vitest.configFile). The normal config, `pnpm check` and CI still run
// every test. Stryker instruments the code, which makes it several times slower, so two timing/memory stress tests
// cannot pass its initial dry run. They are left out here by name; no test or timeout is changed (docs/TEST-PLAN.md).
const STRESS_TESTS = [
  "200,000 nested calls run with the limit raised", // driver.test.ts (SH-13 stress)
  "grows the heap by under 100 MB", // tests/perf/perf.test.ts
];

export default defineConfig({
  test: {
    name: "core-stryker",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    retry: 0,
    // Run every test whose name does NOT contain one of the stress names.
    testNamePattern: new RegExp(
      `^(?!.*(?:${STRESS_TESTS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})).*$`,
    ),
  },
});
