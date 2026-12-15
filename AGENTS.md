# Project rules
- App email triggers run in feature-specific Edge Functions through the managed send helper; existing composed newsletters use a direct managed SDK call to preserve their content.
- Keep legacy email data tables as notification/audit records only, never as send-gating authority; preserve their constrained status and reason values.
- Keep the scaffolded authentication email hook unchanged and customize only its templates so SDK verification and dispatch remain authoritative.
- The Gmail assistant uses the connected workspace mailbox only behind server-validated super-admin access; replies are saved as Gmail drafts, never sent, to keep review mandatory.
- Q&A uses server-side semantic retrieval of published answers only; inbox permission authorizes answer management and comment moderation, and guest writes are validated and rate-limited in the feature function.
- Q&A private answers use unguessable access links; recipient details never appear in public answers or comments, and answer notification retries use the submission ID as their stable email idempotency key.
- Save rabbi answers and optional public entries atomically under a submission row lock to prevent concurrent duplicate answers; visitor-search recommendations are private to inbox-authorized administrators.
- Q&A page and Geula box use the brand sky→purple tokens with a yellow send button (the .qa-teal override is retired); keep Q&A assistant colors scoped to semantic CSS tokens and scroll/focus the result after selection resolves, honoring reduced-motion preferences; this keeps shared navigation accessible without changing the site-wide theme.- Each published Q&A item has a stable DB-generated slug (/qa/:slug, never changed after creation); old /qa?id= links redirect client-side, and the prerender script injects static question bodies and their FAQPage/BreadcrumbList JSON-LD because SSR cannot fetch data.

- Prerendering uses renderToPipeableStream with onAllReady so lazy route chunks render fully into static HTML; renderToString drops Suspense content.
- qa_items.updated_at is touched by a trigger on question/answer/published changes and feeds sitemap lastmod.
- Q&A analytics use window.__lovableEvents project.* events registered in .lovable/events.json; question page views come from built-in page views, not a custom twin event.
- About page uses the scoped .vision-theme palette; social profile URLs live only in src/lib/social.ts so every placement stays in sync.
- Shared design-system pieces live in src/components/brand (Button cta|primary|ghost, Section, PageHero, FeatureCard, PullQuote) plus layout/SiteHeader, layout/SiteFooter and social/SocialLinks; the shadcn ui/button stays untouched so existing pages keep their look until migrated.
- Site palette lives in :root tokens of src/index.css (spec: .lovable/design.md); legacy gold/burgundy tokens are remapped and .text-accent renders purple because yellow text fails contrast on light backgrounds.
- Accent highlights on solid primary/burgundy backgrounds use the explicit accent token rather than text-accent, so the light-background purple override cannot hide them.
- Inner pages follow .lovable/inner-pages.md (Lesson/Library/Form/Detail templates, closing band per page); restyle only, never change copy, routes, logic or images.
- Seven Laws course completion uses page-local React state and pure seven-laws-progress helpers; LawDiagram buttons share card navigation and completion state for accessible, consistent updates.
- ArticleCard's opt-in brand variant uses the shared card tokens and 3:2 covers; legacy remains the default so migrating one page does not restyle other pages.
- Editors cannot publish or set view counts on their own articles (super_admin exempt), enforced in the database, so publishing always has independent review.

- Owner-requested qualified traffic uses collect-analytics signed elapsed-time tickets and service-only atomic rolling-session/path deduplication; built-in Lovable visits stay separate to avoid duplicate platform events.
- Admin traffic reports read RLS-protected UTC nightly daily_stats, never raw event scans; legacy counts stay labeled and rank articles unchanged until a separate migration is approved.

- Questions Log extends /admin/qa under inbox permission; database triggers capture anonymous search/submission text, pg_trgm groups similar wording, and RLS-protected RPCs manage filters/merge/split/trash so public clients cannot access private asks.
- Q&A draft creation locks its question group and reuses a linked or exact existing item; empty answers are draft-only so concurrent review cannot create duplicate or blank public answers.

- Content insights uses content-taxonomy/insights helpers and the existing analytics screen; private analytics settings and nightly summaries drive reports, and feature-owned verified signup tickets prevent duplicate or unqualified conversions. Preserve original article authors on metadata edits.

- Admin navigation metadata and active/visibility helpers live in src/lib/admin-navigation.ts; sidebar and layout share them so query-based Insights links and preserved legacy pages have consistent titles. Navigation filtering retains existing permissions and never substitutes for server authorization.

- Community join UI and handler share the strict seven-boolean acceptance helper; new acceptance evidence is versioned while legacy member records stay unchanged.
- Newsletter popup eligibility and frequency rules live in newsletter-popup helpers; reuse existing signup and never claim double opt-in or reactivation on a privacy-preserving response.

- Title metadata uses seo-titles helpers for independent H1/short/SEO values and suffix handling; CMS/Q&A fields keep entity permissions, pages_seo holds public localized main/bundled overrides under site_content permission. Update browser and prerender metadata together; previews are approximate, and saving requires publishing for crawler HTML.

- Internal linking rules live in src/lib/internal-links.ts (term map, first-mention-per-page, no self-links, Q&A↔article matching); the browser (AutoLink, Markdown autoLinks opt-in) and prerender-seo share it so crawler HTML matches the page. English only; admin previews and emails stay unlinked.

- HeroCollage uses CDN asset pointers; keep the main photo URL in index.html’s preload synchronized to avoid fetching two hero versions.
