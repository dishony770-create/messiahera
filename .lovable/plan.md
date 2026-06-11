# Make the site readable without JavaScript

## Goal

Today every URL ships the same empty `<div id="root">` and only React fills it. Google, LinkedIn/Facebook scrapers, screen readers on slow connections, and "view source" all see a blank page until JS runs. We will pre-render the real HTML body of every public route at build time, so the page is fully readable with zero JavaScript. React still hydrates on top for interactivity (no behavior changes for real users).

## What gets pre-rendered (all public routes)

Static pages:
`/`, `/the-rebbe`, `/moshiach`, `/770`, `/igrot-kodesh`, `/seven-laws`, `/seven-laws/expanded`, `/articles`, `/about`, `/contact`, `/community/join`, `/join`

Dynamic pages:
- `/seven-laws/:slug` — the 7 Noahide lessons
- `/articles/:slug` — every static article + every published CMS article (fetched from the backend at build time, same as today's SEO script does)

Admin routes, `/auth`, `/reset-password`, `/unsubscribe`, `/contact/thank-you`, campaign landings — **not** pre-rendered (auth-gated or transient; current behavior preserved).

## Approach

Extend the existing `scripts/prerender-seo.ts` so instead of only rewriting `<head>` meta, it also renders the React tree to HTML and injects it into `<div id="root">`.

```text
vite build              → dist/index.html + JS bundles  (unchanged)
    ↓
prerender-seo.ts (extended):
  for each route:
    1. renderToString(<App location={route}/>)        ← NEW
    2. inject HTML into <div id="root">…</div>        ← NEW
    3. rewrite <title>/<meta>/<link rel=canonical>    ← already done
    4. write dist/<route>/index.html
```

Hosting already serves `dist/<route>/index.html` for matching URLs (that's how the current SEO prerender works), so no infra change.

## Technical details

1. **New entry `src/entry-server.tsx`** exporting `render(url, lang)` that:
   - Wraps `<App/>` in `StaticRouter` (from `react-router-dom/server`) with the route's `url`
   - Wraps in `I18nextProvider` with the right language pre-loaded synchronously (HE for `/he/*`-style — currently the app is single-locale at URL level, so we render the default `en` and let the client switch; lang attr stays correct)
   - Wraps in `HelmetProvider` so per-page `<Seo>` tags collect into the head
   - Returns `{ html, helmet }`

2. **Extend `scripts/prerender-seo.ts`**:
   - After `vite build`, also build a small SSR bundle of `entry-server.tsx` (separate `vite build --ssr`) into `dist/server/entry-server.js`
   - Import it dynamically, call `render(path)` for each route
   - Replace `<div id="root"></div>` with `<div id="root">{html}</div>` in the per-route HTML
   - Use Helmet output to drive the `<title>`/meta rewrite (replaces the hand-rolled `pages` array, so we don't have to keep the metadata mirrored in two places anymore)

3. **Data fetching during prerender**:
   - Static pages and Noahide lessons: pure render, no fetch needed
   - Article list + article detail: pre-fetch published articles from the backend (same REST call already used by `fetchCmsArticles`) and seed a tiny in-memory cache that the article components read on the server. On the client, the existing hooks re-fetch and hydrate as usual.
   - Anything that strictly needs the live user (`useAuth`, like counts, view counters, signature pad) renders its empty/loading state on the server, exactly like a first paint today. No regression — those areas are interactive anyway.

4. **Hydration**: switch `createRoot(...).render(<App/>)` in `src/main.tsx` to `hydrateRoot(container, <App/>)` so React reuses the server HTML instead of throwing it away.

5. **Update `package.json` scripts**:
   - `build` → `vite build && vite build --ssr src/entry-server.tsx --outDir dist/server && tsx scripts/prerender-seo.ts`
   - Keeps the existing `postbuild` chain (sitemap, seo-check) intact.

6. **Guardrails for server-only code**:
   - Add `if (typeof window !== "undefined")` guards in two spots that touch `window` at module scope: `src/main.tsx` reveal observer (already guarded) and any analytics init (will audit while implementing). Anything still SSR-unsafe gets wrapped in a `<ClientOnly>` boundary.

## What stays the same

- React Router, i18n, Tailwind, shadcn, every component file
- Cloud backend, auth flows, admin pages
- Behavior in the browser — once JS loads, the app is identical
- The existing per-route `<title>`/canonical/og rewriting

## What changes for users without JS

Open the page → they see the full article, lesson, navigation, footer text, links — all real HTML. Forms (newsletter, contact, signature, like buttons) still need JS to submit; we will keep their visible labels and inputs in the SSR output and add a small `<noscript>` line on interactive widgets that says "Enable JavaScript to submit this form" where relevant.

## Verification

After the change I'll:
1. Build locally and `curl https://.../the-rebbe` — confirm the body contains the article text, not an empty root.
2. Repeat for `/`, `/articles/<slug>`, `/seven-laws/belief-in-god`.
3. Load the preview in the browser, confirm visual + interactivity unchanged (hydration warning-free in console).
4. Re-run the SEO scanner so the "JS-rendered content" findings clear.

## Out of scope

- Migrating to Next.js / Remix / TanStack Start (would rebuild the project; rejected per your earlier preference for the current stack).
- Runtime SSR server (no Node origin server — we stay fully static).
- Translating server-rendered HTML per visitor language (the client-side language toggle keeps working; HE/FR users get the EN HTML first and the toggle swaps instantly on hydration — same UX as today's first paint).
