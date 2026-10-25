import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("sitemap route validation", () => {
  it("accepts the current routes without indexing private Gmail or the removed unsubscribe page", () => {
    const directory = mkdtempSync(join(tmpdir(), "sitemap-test-"));
    try {
      mkdirSync(join(directory, "src"));
      mkdirSync(join(directory, "public"));
      writeFileSync(join(directory, "src/AppRoutes.tsx"), readFileSync(resolve("src/AppRoutes.tsx")));
      const result = spawnSync("bunx", ["tsx", resolve("scripts/generate-sitemap.ts")], {
        cwd: directory,
        encoding: "utf8",
        // CMS availability is unrelated to static route validation.
        env: { ...process.env, VITE_SUPABASE_URL: "http://127.0.0.1:1" },
        timeout: 20000,
      });
      expect(result.status, result.stderr).toBe(0);
      const xml = readFileSync(join(directory, "public/sitemap.xml"), "utf8");
      const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
      expect(paths).toContain("/seven-laws");
      expect(paths.some((path) => path === "/gmail" || path.startsWith("/admin"))).toBe(false);
      expect(paths).not.toContain("/unsubscribe");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});