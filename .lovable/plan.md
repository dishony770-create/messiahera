## Goal — Minimum Viable Site (Phase 1 only)

Get a beautiful, live English-language site up with the core pages and clear placeholders. No admin, no database, no AI, no payments yet — those come in later phases after you approve this base.

## What I'll Build Now

**1. Design System (Elegant & Classical)**
- Color palette: deep royal navy, ivory parchment, antique gold, soft burgundy
- Typography: Cormorant/Playfair (serif headings) + Inter (body)
- Reusable components: header, footer, buttons, cards
- Fully responsive (mobile-first, looks great on the 571px viewport you're on)

**2. Home Page**
- Full-width hero with a placeholder spot for the Rebbe's photo + elegant proclamation headline
- Three "Start Here" cards: Learn the 7 Laws / Who is the Rebbe / Read Articles
- A featured-articles strip (placeholder cards)
- Newsletter signup box (visual only for now — wiring comes in Phase 2)
- Donation strip (visual only — Stripe comes in Phase 3)

**3. The Rebbe — King Moshiach** (static page with placeholders)
- Photo placeholder, biography placeholder, key teachings placeholder

**4. The 7 Noahide Laws** (overview page)
- Intro + a card for each of the 7 laws, all with placeholder text

**5. Articles** (archive page, placeholder cards only)
- Category filter UI: Geulah & Moshiach / 7 Noahide Laws / Rebbe's Teachings / Current Events / Stories / Weekly Essays
- 6-8 placeholder article cards so the layout is visible

**6. Donate** (visual page only)
- Suggested amounts, dedication field — no real payment yet

**7. Header + Footer on every page**
- Header: logo placeholder, nav, donate button
- Footer: contact placeholder, social, copyright

## What's NOT in Phase 1 (coming later)

- ❌ Admin login & content editor → Phase 2
- ❌ Real database for articles → Phase 2
- ❌ Newsletter wiring (Resend) → Phase 2
- ❌ AI chatbot (on-site) → Phase 3
- ❌ Stripe donations → Phase 3
- ❌ WhatsApp AI bot → Phase 4
- ❌ Domain connection → after publishing, Phase 5

## After Phase 1 — How You Review

You'll see the live site in preview. You walk through every page on phone and desktop, tell me what to tweak (colors, spacing, wording, layout). Once you're happy with the look — we move to Phase 2 (admin + real content).

## Technical Notes

- React + Vite + Tailwind, design tokens defined in `index.css` and `tailwind.config.ts`
- All pages added to `src/App.tsx` routes, replace the placeholder `Index.tsx`
- All text content lives inline in components for now, marked clearly as `[PLACEHOLDER]` so it's obvious what you'll replace later via the admin panel
- No backend dependencies in Phase 1 — pure frontend, fast to iterate

Approve and I'll start building.