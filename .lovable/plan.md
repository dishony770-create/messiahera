## Goal

- Brand / site name = **MOSHIACHLIFE** (matches the domain `moshiachlife.com`).
- Replace every accidental concatenation **"EraOfRedemption"** with the correct phrase **"Era of Redemption"** (used as a concept, not as the brand).

## What to change

### 1. Brand → MOSHIACHLIFE
Anywhere the site name / brand currently says "EraOfRedemption":

- `index.html` — `<title>`, meta description, og/twitter title + description, og:site_name, JSON-LD Organization + WebSite `name`. New title: `MOSHIACHLIFE — The King Is Ready. Is The World Ready?`
- `src/components/Seo.tsx` — `SITE_NAME = "MOSHIACHLIFE"` (used as the `| MOSHIACHLIFE` suffix on every page).
- `src/components/layout/Header.tsx` — wordmark text.
- `src/components/layout/Footer.tsx` — footer brand heading + tagline. Footer copyright stays `moshiachlife.com`.

### 2. Concept text → "Era of Redemption"
Every other occurrence of `EraOfRedemption` (where it's used as a concept, not a brand) becomes `Era of Redemption`. Files touched:

- `src/components/TopicPage.tsx`
- `src/data/topics.ts` (e.g. "Moshiach & Era of Redemption", "Visions of the Era of Redemption")
- `src/data/articles.tsx`
- `src/lib/cms-articles.ts`
- `src/pages/About.tsx` (About copy + SEO description)
- `src/pages/ArticleView.tsx`
- `src/pages/Articles.tsx`
- `src/pages/Contact.tsx`
- `src/pages/Donate.tsx`
- `src/pages/DonateThankYou.tsx`
- `src/pages/IgrotKodesh.tsx`
- `src/pages/Index.tsx`
- Header nav label "Moshiach & EraOfRedemption" → "Moshiach & Era of Redemption" in `src/components/layout/Header.tsx`.

### 3. Disambiguation rule
- If the string is the **site name / wordmark / `og:site_name` / JSON-LD `name` / Seo `SITE_NAME`** → `MOSHIACHLIFE`.
- Everywhere else (body copy, page titles, descriptions, topic titles, article copy) → `Era of Redemption`.

## Verification
- Run `grep -rn "EraOfRedemption" src public index.html` after edits — must return 0 matches.
- Spot-check Home, About, Donate, Igrot Kodesh, Header, Footer in preview to confirm wordmark says MOSHIACHLIFE and body copy reads "Era of Redemption".

## Out of scope
- Footer copyright (already correct: `moshiachlife.com`).
- Sitemap, routes, images, Stripe/live-mode, RLS — unchanged.
