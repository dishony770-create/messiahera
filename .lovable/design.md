# MESSIAHera — Design System (paste into Lovable → Project Knowledge)

Stack assumed: React + Vite + TypeScript + Tailwind + shadcn/ui.
Goal: every page and component uses the tokens below. Never hard-code colors, fonts or radii in components.

## 1. Brand feel
Hopeful, bright, modern, dignified. A new era: light backgrounds, sky-blue + purple gradients, warm yellow as the single "action" accent. Never black or heavy-dark backgrounds. Content is spiritual and serious, so keep layouts calm, spacious and readable; use color for energy, not decoration.

## 2. Color tokens
Add to `src/index.css` (HSL values, no `hsl()` wrapper, shadcn convention):

```css
@layer base {
  :root {
    --background: 227 100% 98%;        /* #f6f8ff page background */
    --foreground: 244 47% 20%;         /* #1e1b4b deep indigo text */

    --card: 0 0% 100%;                 /* #ffffff */
    --card-foreground: 244 47% 20%;

    --popover: 0 0% 100%;
    --popover-foreground: 244 47% 20%;

    --primary: 262 83% 58%;            /* #7c3aed purple */
    --primary-foreground: 0 0% 100%;

    --secondary: 229 81% 96%;          /* #eceffd soft section bg */
    --secondary-foreground: 244 47% 20%;

    --muted: 229 81% 96%;
    --muted-foreground: 236 19% 41%;   /* #55587d body-muted */

    --accent: 43 96% 56%;              /* #fbbf24 yellow: main CTA */
    --accent-foreground: 244 47% 20%;  /* dark text on yellow */

    --destructive: 0 72% 51%;
    --destructive-foreground: 0 0% 100%;

    --border: 229 44% 92%;
    --input: 229 44% 92%;
    --ring: 43 96% 56%;                /* yellow focus ring */
    --radius: 1rem;

    /* Brand extras */
    --sky: 190 81% 52%;                /* #22c7e8 תכלת */
    --sky-deep: 200 98% 39%;           /* #0284c7 */
    --purple-deep: 263 69% 42%;        /* #5b21b6 */
    --yellow-soft: 47 100% 90%;        /* #fff4cc */
    --tint-sky: 192 83% 93%;           /* #dff6fc icon bg */
    --tint-purple: 260 100% 95%;       /* #ede4ff icon bg */

    --gradient-brand: linear-gradient(135deg, hsl(var(--sky)) 0%, hsl(var(--primary)) 100%);
    --gradient-hero-glow:
      radial-gradient(45% 60% at 12% 20%, hsl(var(--sky) / .30), transparent 70%),
      radial-gradient(45% 60% at 88% 15%, hsl(var(--primary) / .26), transparent 70%),
      radial-gradient(35% 45% at 50% 105%, hsl(var(--accent) / .32), transparent 70%);
    --gradient-band: linear-gradient(135deg, hsl(var(--sky-deep)) 0%, hsl(var(--primary)) 55%, hsl(var(--purple-deep)) 100%);
    --shadow-card: 0 20px 40px -28px hsl(244 47% 20% / .35);
    --shadow-card-hover: 0 28px 50px -26px hsl(262 83% 58% / .45);
  }
}
```

Extend `tailwind.config.ts` → `theme.extend.colors`:

```ts
sky:        { DEFAULT: "hsl(var(--sky))", deep: "hsl(var(--sky-deep))" },
"purple-deep": "hsl(var(--purple-deep))",
"yellow-soft": "hsl(var(--yellow-soft))",
tint: { sky: "hsl(var(--tint-sky))", purple: "hsl(var(--tint-purple))" },
```
and `backgroundImage`: `brand: "var(--gradient-brand)"`, `"hero-glow": "var(--gradient-hero-glow)"`, `band: "var(--gradient-band)"`.

Rules:
- Page background is always `bg-background`. Alternate with `bg-secondary` for rhythm. No dark mode for now (remove the `.dark` block or leave unused).
- **Yellow (`accent`) = the single primary action per screen** (Join, Get in touch, Subscribe). Text on yellow is always `text-accent-foreground`.
- **Purple (`primary`)** = links, labels/eyebrows, secondary buttons, active nav.
- **Sky** = gradients, highlights, icon tints. Never use sky as text on white (low contrast); use `sky-deep` instead.
- White text only on the dark gradient band (`bg-band`) or on `primary`.

## 3. Typography
- Headings: **Fraunces** (serif), weights 600–700. Body/UI: **Inter**, 400–600.
- Load in `index.html`:
  `https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap`
- Tailwind: `fontFamily: { serif: ["Fraunces","Georgia","serif"], sans: ["Inter","system-ui","sans-serif"] }`; headings use `font-serif`.
- Scale: H1 `text-4xl md:text-6xl lg:text-7xl leading-[1.05]`; H2 `text-3xl md:text-5xl`; card H3 `text-2xl`; body `text-base leading-7`; lead paragraphs use serif `text-xl md:text-3xl`.
- **Eyebrow/label**: `text-xs font-semibold uppercase tracking-[0.24em] text-primary`.
- Emphasis word in an H1 → italic + `bg-brand bg-clip-text text-transparent`.
- Typographic quotes (“ ”) and ’ in all visible copy. Write "G-d" exactly as the site does.

## 4. Layout, shape, motion
- Container: `max-w-[1080px] mx-auto px-5`. Section padding `py-14 md:py-24`.
- Radius: cards `rounded-3xl`, buttons/pills `rounded-full`, inputs `rounded-full`.
- Cards: `bg-card border border-border shadow-card`, 5px gradient bar on top (`before:` pseudo, `bg-gradient-to-r from-sky to-primary`; alternate cards use `from-primary to-accent`), hover `-translate-y-1` + `shadow-card-hover`.
- Icon tiles: 52px, `rounded-2xl`, bg `tint-sky` + `text-sky-deep` or `tint-purple` + `text-primary`.
- Reveal on scroll: fade + 22px rise, 0.8s; respect `prefers-reduced-motion`.
- Focus: visible 3px yellow ring on all interactive elements.
- RTL-ready: use logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `text-start`) instead of left/right.

## 5. Reusable components (create once, reuse everywhere)
1. `<SiteHeader/>` — sticky, `bg-white/80 backdrop-blur`, bottom border. Logo "MESSIAH" + "era" (gradient text, serif bold). Active link: yellow 2px underline. Mobile: hamburger menu.
2. `<PageHero eyebrow title emphasis/>` — centered, `bg-hero-glow`, eyebrow pill (white, border), H1 with gradient-italic emphasis word, ornament `◆` with a sky-to-transparent line on one side and purple-to-transparent on the other.
3. `<Section tone="default|soft|band">` — wrapper handling padding and background. `band` = `bg-band text-white`, with two blurred glow circles (yellow top-right, sky bottom-left).
4. `<FeatureCard icon title tone="sky|purple">` — card spec from section 4.
5. `<PullQuote>` — serif lead text, giant yellow opening quote mark.
6. `<Button variant="cta|primary|ghost">` — `cta` = yellow bg, dark text, rounded-full, hover lift + yellow glow shadow. `primary` = purple. `ghost` = white pill with border.
7. `<SocialLinks variant="pills|icons"/>` — one source of truth for the three links (see below). Pills: white, brand-colored icon, hover fills with the platform color. Icons: 42px circles, `bg-secondary text-primary`, hover brand gradient + white icon.
8. `<SiteFooter/>` — white background; columns: brand + social icons, Explore links, Newsletter (rounded input + yellow Join button); bottom: blessing line in serif `text-purple-deep`, then © line.
9. `<ArticleCard/>` — same card spec, image on top (rounded-2xl), eyebrow category, serif title, "Read article →" in purple.

## 6. Social links (single constant `src/lib/social.ts`)
```ts
export const SOCIAL = {
  youtube:   "https://www.youtube.com/@messiahhub",   // CONFIRM spelling: live footer uses @messiahub
  instagram: "https://www.instagram.com/messiahera.community/",
  facebook:  "https://www.facebook.com/profile.php?id=61595972068675",
};
```
All external links: `target="_blank" rel="noopener noreferrer"` with an `aria-label`.

## 7. Content rules
- Keep all existing copy unless told otherwise; do not invent claims, quotes or statistics.
- One primary CTA (yellow) per screen; max one secondary.
- Nav items: Home, The Rebbe, 7 Noahide Laws, Join, Articles, Q&A, About, Contact. The last item must render the word "Contact" (fix any label showing "/contact").
- Language switcher stays in the header; the design must hold up in Hebrew (RTL) too.

## 8. Accessibility & quality bar
- Text contrast ≥ 4.5:1 (body) and ≥ 3:1 (large text). Keep white text only on `bg-band`/`primary`.
- Skip-to-content link, semantic landmarks, visible focus, alt text on every image.
- Mobile-first; check 375px, 768px, 1280px. No horizontal scroll.

## 9. Reference
Approved reference page: the redesigned **About** page (file `about.html`). When unsure, match its look: hero glow, gradient-italic H1 word, white rounded cards with gradient top bar, purple→sky band with yellow CTA, social pills.
