/**
 * Regenerate public/sitemap.xml and (re)submit it to Google Search Console
 * for https://messiahera.com/.
 *
 * Usage:
 *   bunx tsx scripts/submit-sitemap.ts
 *
 * Requires env vars (already set in this sandbox):
 *   - LOVABLE_API_KEY
 *   - GOOGLE_SEARCH_CONSOLE_API_KEY  (Google connector OAuth token)
 */

import { execSync } from "node:child_process";

const SITE_URL = "https://messiahera.com/";
const SITEMAP_URL = "https://messiahera.com/sitemap.xml";
const EXPECTED_TOKEN = "-eEtvlN10h1oZncVMvanoPRd8ByFvkjH9D9Z1tOAFnM";

const GATEWAY = "https://connector-gateway.lovable.dev/google_search_console";

const lovableKey = process.env.LOVABLE_API_KEY;
const gscKey = process.env.GOOGLE_SEARCH_CONSOLE_API_KEY;

if (!lovableKey || !gscKey) {
  console.error(
    "Missing LOVABLE_API_KEY or GOOGLE_SEARCH_CONSOLE_API_KEY env vars.",
  );
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${lovableKey}`,
  "X-Connection-Api-Key": gscKey,
  "Content-Type": "application/json",
};

async function gsc(path: string, init: RequestInit = {}) {
  const res = await fetch(`${GATEWAY}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers ?? {}) },
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, body: text };
}

async function verifyMetaTagLive() {
  console.log(`→ Checking google-site-verification meta tag on ${SITE_URL} …`);
  let html: string;
  try {
    const res = await fetch(SITE_URL, {
      headers: { "User-Agent": "Lovable-SitemapBot/1.0" },
      redirect: "follow",
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching ${SITE_URL}`);
    }
    html = await res.text();
  } catch (err) {
    console.error(`  ✗ could not fetch ${SITE_URL}: ${(err as Error).message}`);
    process.exit(1);
  }

  const match = html.match(
    /<meta[^>]+name=["']google-site-verification["'][^>]+content=["']([^"']+)["']/i,
  );
  if (!match) {
    console.error(
      `  ✗ google-site-verification meta tag NOT found in live HTML.\n` +
        `    Publish the site so index.html ships before submitting to GSC.`,
    );
    process.exit(1);
  }
  if (match[1] !== EXPECTED_TOKEN) {
    console.error(
      `  ✗ google-site-verification token mismatch.\n` +
        `    expected: ${EXPECTED_TOKEN}\n` +
        `    live:     ${match[1]}\n` +
        `    Re-publish so the latest index.html is live.`,
    );
    process.exit(1);
  }
  console.log("  ✓ meta tag present and matches expected token");
}

async function main() {
  // 1. Regenerate the sitemap on disk
  console.log("→ Regenerating public/sitemap.xml …");
  execSync("bunx tsx scripts/generate-sitemap.ts", { stdio: "inherit" });

  // 2. Verify the verification meta tag is live BEFORE talking to GSC
  await verifyMetaTagLive();
  const encodedSite = encodeURIComponent(SITE_URL);
  console.log(`→ Ensuring ${SITE_URL} is registered in Search Console …`);
  const add = await gsc(`/webmasters/v3/sites/${encodedSite}`, {
    method: "PUT",
  });
  if (!add.ok && add.status !== 204) {
    console.warn(
      `  (site PUT returned ${add.status} — may already be verified) ${add.body}`,
    );
  } else {
    console.log("  ✓ site registered / already present");
  }

  // 3. Submit (or resubmit) the sitemap
  const encodedFeed = encodeURIComponent(SITEMAP_URL);
  console.log(`→ Submitting ${SITEMAP_URL} …`);
  const submit = await gsc(
    `/webmasters/v3/sites/${encodedSite}/sitemaps/${encodedFeed}`,
    { method: "PUT" },
  );
  if (!submit.ok) {
    console.error(`  ✗ submit failed (${submit.status}): ${submit.body}`);
    process.exit(1);
  }
  console.log("  ✓ sitemap submitted");

  // 4. Fetch its current status from GSC
  console.log("→ Fetching sitemap status …");
  const status = await gsc(
    `/webmasters/v3/sites/${encodedSite}/sitemaps/${encodedFeed}`,
  );
  console.log(status.body);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
