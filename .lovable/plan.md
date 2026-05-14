
## Automated SEO Check After Publish

Add an automatic SEO validator that runs as part of the build (and therefore every publish), failing the build if critical SEO data is missing.

### What it checks

For `index.html` (sitewide baseline):
- `<title>` exists, length 10–60 chars, not the default Lovable title
- `<meta name="description">` exists, length 50–160 chars
- `<link rel="canonical">` present
- Open Graph: `og:title`, `og:description`, `og:type`, `og:image`, `og:url`, `og:site_name`
- Twitter: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- `<html lang="...">` set
- At least one JSON-LD `<script type="application/ld+json">`
- `<meta name="viewport">` present

For each route component that renders `<Seo />` (scan `src/pages/**/*.tsx`):
- Verify `<Seo>` is used (warn for any page route without it, except `NotFound`/utility pages already marked `noindex`)
- Verify required props `title` and `description` are passed
- Verify `title` ≤ 60 chars and `description` ≤ 160 chars when statically analyzable

For `public/sitemap.xml`:
- File exists, valid XML, has at least one `<url>`, all URLs use the canonical domain

For `public/robots.txt`:
- File exists, contains a `Sitemap:` line pointing at the canonical domain

### How it runs

- New script: `scripts/seo-check.ts` — pure Node, no browser, parses HTML/TSX with regex + lightweight checks (no extra deps).
- Wire it into `package.json`:
  - `"seo:check": "bunx tsx scripts/seo-check.ts"`
  - Append to `prebuild` so every Lovable publish runs it: `prebuild` becomes `bunx tsx scripts/generate-sitemap.ts && bunx tsx scripts/seo-check.ts`
- Exit code: `1` on errors (blocks publish), `0` with warnings printed for soft issues.
- Output: clear grouped report — `✓ pass`, `⚠ warn`, `✗ fail` per check, with file:line where relevant.

### Optional (off by default)

- A `--report` flag writes `/tmp/seo-report.json` for debugging.
- A small allowlist at top of the script for pages intentionally missing SEO (e.g. `Auth`, `Admin*`, `ResetPassword`, `*ThankYou`, `NotFound`).

### Files to add/modify

- Add: `scripts/seo-check.ts`
- Edit: `package.json` (append to `prebuild`, add `seo:check` script)

### Out of scope

- No runtime browser checks, no Lighthouse, no external network calls (build must stay offline-safe).
- No changes to existing SEO content — this only validates.
