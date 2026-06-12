## Goal
Tighten on-page SEO for the homepage (`/`) and resolve the two open findings from the last SEO scan (slow LCP, low contrast). Keep the visual design intact.

## Changes

### 1. Homepage `<Seo>` upgrade (`src/pages/Index.tsx`)
- Expand the JSON-LD on `/` from a bare `WebSite` to a richer graph: `Organization` + `WebSite` (with `SearchAction` placeholder removed if no search) + `ItemList` of the Seven Noahide Laws so Google can surface them as sitelinks.
- Use a dedicated, brand-tuned OG image (`/og-image.jpg`) instead of the hero WebP — `og:image` should be 1200×630 JPG/PNG; WebP is not supported by all social crawlers (LinkedIn, X).
- Pass `type="website"` explicitly (already default) and add `inLanguage` per active locale via `i18n.language`.

### 2. Homepage copy/meta strings (`src/i18n/locales/{en,fr,he}/home.json`)
- Rewrite `seoTitle` to lead with the strongest keyword phrase while keeping ≤45 chars (so full title with " | MESSIAHERA" stays ≤60). Current EN is borderline.
- Tighten `seoDesc` to ~150 chars, keyword-front-loaded ("Moshiach", "Rebbe", "Seven Noahide Laws", "Redemption"), with a clear value proposition + soft CTA.
- Apply the same upgrade in FR and HE (no machine-translation feel; mirror style of existing strings).

### 3. Semantic structure on `/`
- Confirm a single `<h1>` (already present). Add `aria-label` to the hero `<section>` and convert the "Tidings of Redemption" / "Blueprint" / "Noahide" / "Start Here" / "Igrot" / "Support" eyebrow+title blocks so each section uses `<h2>` (audit and fix any that render as `<p>` or `<div>` styled as a heading).
- Add descriptive `alt` to any decorative-but-meaningful image still missing one.

### 4. `index.html` sitewide head
- Bring the static `<title>` and `<meta name="description">` in line with the new EN homepage strings (these are what no-JS crawlers see first).
- Add `<link rel="canonical" href="https://messiahera.com/" />` as the sitewide fallback (Seo.tsx still overrides per route, which is fine for JS crawlers).
- Set `<html lang>` dynamically via `HtmlLangSync` (already exists) — no change needed, just verify.

### 5. Fix open SEO findings
- **Performance — slow LCP**: Hero `<img>` already has `fetchPriority="high"`, width/height, and is preloaded. Add `font-display: swap` to the Google Fonts request in `index.html` (`&display=swap` already present — verify and keep). The remaining win is removing the 60vh→78vh layout jump: set an explicit `aspectRatio` style on the hero wrapper so the browser reserves space immediately.
- **Accessibility — contrast**: Audit `text-foreground/80`, `text-muted-foreground/50`, and any `text-white/60` usage on light/cream backgrounds in homepage sections. Replace with `text-foreground` or `text-muted-foreground` (design tokens) to clear 4.5:1.

### 6. Mark findings fixed
After the edits land, call `seo_chat--update_findings` for both `lighthouse:lighthouse_performance` and `lighthouse:lighthouse_accessibility` with a short explanation, then prompt the user to republish (the findings reflect the published build).

## Out of scope
- Other pages (`/articles`, `/seven-laws/*`, etc.) — separate pass if you want.
- New OG image generation (will reuse existing `/og-image.jpg`; say the word if you want a fresh one rendered).
- Sitemap / robots changes — already in good shape.

## Verification
- Re-read updated files.
- Run `seo_chat--trigger_scan` (with your approval) after publish to confirm both findings clear.
