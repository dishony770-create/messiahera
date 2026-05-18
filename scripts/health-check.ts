/**
 * Pre-flight health check.
 *
 * Run with: `npm run health`
 *
 * Catches the kinds of errors that would otherwise crash the Lovable
 * dev-server *after* a change is shipped:
 *   1. Sitemap generator (predev hook) — same script vite runs.
 *   2. SEO check (prebuild hook).
 *   3. TypeScript type errors (tsc --noEmit).
 *   4. Production build (vite build).
 *
 * Exits non-zero on the first failure and prints a clear summary so you
 * can fix issues *before* pushing them to the sandbox.
 */

import { spawnSync } from "child_process";

type Step = { name: string; cmd: string; args: string[] };

const steps: Step[] = [
  { name: "Sitemap generator (predev)", cmd: "bunx", args: ["tsx", "scripts/generate-sitemap.ts"] },
  { name: "SEO check (prebuild)",       cmd: "bunx", args: ["tsx", "scripts/seo-check.ts"] },
  { name: "TypeScript type-check",      cmd: "bunx", args: ["tsc", "--noEmit"] },
  { name: "Production build",           cmd: "bunx", args: ["vite", "build"] },
];

const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

let failed: { step: Step; code: number | null } | null = null;
const passed: string[] = [];

for (const step of steps) {
  console.log(`\n${DIM}▶${RESET} ${step.name}  ${DIM}(${step.cmd} ${step.args.join(" ")})${RESET}`);
  const r = spawnSync(step.cmd, step.args, { stdio: "inherit" });
  if (r.status !== 0) {
    failed = { step, code: r.status };
    break;
  }
  passed.push(step.name);
}

console.log("\n" + "─".repeat(60));
console.log("Health check summary");
console.log("─".repeat(60));
for (const name of passed) console.log(`  ${GREEN}✓${RESET} ${name}`);
if (failed) {
  console.log(`  ${RED}✗ ${failed.step.name}${RESET} — exit code ${failed.code}`);
  console.error(
    `\n${RED}Health check FAILED${RESET} at: ${failed.step.name}\n` +
    `Fix the errors above before shipping — these would crash the dev server.\n`,
  );
  process.exit(1);
}
console.log(`\n${GREEN}All checks passed.${RESET} Safe to ship.\n`);
