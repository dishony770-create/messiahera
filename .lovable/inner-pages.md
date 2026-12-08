# MESSIAHera — Inner Pages Brief (add to Lovable Project Knowledge, after the Design System)

Applies the design system (`lovable-design-system.md`) to every page in the menu. Reference pages already designed and approved: **Home** (`home.html`), **About** (`about.html`), **Q&A** (`qa.html`). When unsure, match them.

## 0. Golden rules (apply to every page)
1. **Keep everything that exists:** routes, copy (word for word), data, forms, logic, languages (EN/HE/RTL) and **all existing images**. Restyle only; never rewrite or shorten content.
2. **Images policy:** use only the images already on the site or uploaded by the owner. **Never generate, stock-swap, enhance or AI-edit any photo.** Photos of the Rebbe stay prominent and uncropped at the face. If a page has no photo, use gradient/illustration blocks from the design system, not stock images.
3. **Reuse shared components** only (`SiteHeader`, `PageHero`, `Section`, `FeatureCard`, `PullQuote`, `Button`, `SocialLinks`, `SiteFooter`, `ArticleCard`). If a new pattern repeats on 2+ pages, add it as a shared component first.
4. **One yellow CTA per screen.** Purple for links/labels. Sky only as gradient or tint.
5. **Reading comfort:** long text lives in a `max-w-[68ch]` column, `text-base md:text-lg leading-8`, serif H2/H3, paragraphs spaced `mb-6`. Quotes use `PullQuote`.
6. **Mobile first:** check 375 / 768 / 1280. No horizontal scroll (except deliberate carousels with scroll-snap). Tap targets ≥ 44px.
7. **Every page ends the same way:** closing band (`Section tone="band"`) with one CTA, then `SiteFooter`. Choose the CTA per page below.
8. **Hero for inner pages:** `PageHero` (eyebrow + H1 with one gradient-italic word + one sentence). No full-bleed photo except The Rebbe, 770.

## 1. Shared page templates
- **Lesson page** (The Rebbe, Redemption & Messiah, 770, Igrot Kodesh): hero → intro → prose sections with `PullQuote` between them → "Continue learning" row of 3 `FeatureCard` links to the next lessons → band.
- **Library page** (Articles, Q&A): hero → search + filter chips → card grid/list → "Show more" → band.
- **Form page** (Join, Contact): hero → two columns (info left, form card right; stacked on mobile) → success state.
- **Detail page** (single article, single question): breadcrumb → eyebrow category → serif H1 → meta line → cover image (if exists) → prose → related items → (question pages: Discussion card).

## 2. Per-page briefs

### The Rebbe — `/the-rebbe` (Lesson page)
- Photo-forward: reuse the hero collage pattern from the Home (large Rebbe photo with diagonal edge) **using only the photos already on this page**. If it has only one photo, show it large in a `rounded-3xl` frame with a thin yellow diagonal accent.
- Long biography/teaching text → reading column with sticky table of contents on desktop, a horizontally scrollable chip row on mobile (generated from the H2s).
- Quotes → `PullQuote`. Dates/stages, if present in the text → vertical timeline (sky line, gradient dots), same copy.
- Existing photos inside the text: `rounded-2xl`, caption in small muted text, lazy-loaded.
- Closing CTA: "Write to the Rebbe" (yellow) → Igrot Kodesh.

### 7 Noahide Laws — `/seven-laws` (Lesson page + course)
- Keep the heptagon diagram (numbers 1–7 around a center "7"). Restyle: gradient number circles, sky connecting lines, completed laws turn yellow with a check.
- The page is a seven-lesson course ("study each law in depth, then mark it complete to move on"): add a gradient **progress bar** at the top (e.g. 3/7), each law as an expandable `FeatureCard` (number badge, title, one-line summary → full text), "Mark complete" as a purple button, next law unlocks with a soft glow. Keep the existing completion logic and storage.
- Closing CTA: "Join the 7 Noahide Community" (yellow).

### Join — `/community/join` (Form page)
- Left: why join, what you receive (the certificate), 3 short benefit cards. Right: form card (`bg-card shadow-card rounded-3xl`), inputs `rounded-full`, labels above, inline validation in purple/red, **yellow** submit.
- Show a certificate preview only if the site already has one (use that image as is).
- Success state: gradient check circle, short thank-you, next step links.
- Privacy line in muted small text under the button.

### Articles — `/articles` (Library page)
- Filter chips by category (same behavior as Q&A), search field (pill), grid of `ArticleCard` (3 columns desktop, 2 tablet, 1 mobile), "Show more".
- `ArticleCard`: existing cover image at fixed aspect `3/2`, `object-cover`, lazy; gradient cover only when an article has no image. Category chip on the image, serif title, 3-line excerpt, read time + views in small muted text, "Read article →".
- **Article page** (Detail page): breadcrumb, category eyebrow, H1, meta (read time, views), cover image, prose column, "More from the Library" (3 cards), closing band with newsletter signup.

### Q&A — `/qa` (Library page)
- Match `qa.html`: Geula AI box, filter chips, 2-column question rows, "Ask the Rabbi" band.
- **Question page** (Detail page): breadcrumb `Home › Q&A`, category chip, H1 = the question, answer in the reading column, then a **Discussion** card: name + thoughts fields, purple/yellow submit "Submit comment", note "Comments are reviewed before publication. Please do not include private contact details." Then "More questions" (3 rows) and the band.

### About — `/about`
- Match `about.html` exactly.

### Contact — `/contact` (Form page)
- Left: short welcome line, email/contact details as they exist now, `SocialLinks` (pills). Right: form card with the existing fields. Yellow submit. Success state like Join.

### 770 · Redemption & Messiah · Igrot Kodesh (Lesson pages)
- Use the Lesson template. **770:** use the existing photos of 770 as a 2–3 image strip with diagonal clips (like the Home collage), captions underneath.
- **Igrot Kodesh:** the primary yellow button "Write to the Rebbe" → https://www.igrot.com/english/ stays prominent above the fold; explain the three steps (write, place in the volume, receive guidance) as 3 `FeatureCard`s.

## 3. Suggested order of work in Lovable
1. Shared components + tokens (Design System file).
2. Home → About → Q&A (list + question page).
3. Articles (list + article page) → Seven Laws → The Rebbe.
4. Join → Contact → 770 / Moshiach / Igrot Kodesh.
After each page: test mobile first, then confirm nothing in copy, routes or forms changed.

## 4. Prompt to send for each page (replace PAGE)
```
Restyle the PAGE page using the Design System and the Inner Pages Brief in Knowledge.
Keep route, all copy word for word, forms/logic, and every existing image (do not generate, replace or edit images).
Use only shared components. Follow the PAGE brief and the "Lesson/Library/Form/Detail" template it names.
Mobile first (375px), then desktop. Show me the result before moving to the next page.
```
