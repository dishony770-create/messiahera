## Changes

### 1. Home page — cap "Show more" at 5 clicks
In `src/pages/Index.tsx`:
- Start with 6 articles visible (unchanged).
- Track number of "Show more" clicks; allow up to **5 clicks** max (so up to 6 + 5×6 = 36 articles).
- After 5 clicks (or when all articles are shown, whichever comes first), hide the "Show more" button. The "View All Articles" link below remains as the final entry point.

### 2. Article recommendations — compact text-only row
In `src/pages/ArticleView.tsx`, replace the current 3-card `ArticleCard` grid under "Continue Reading" with a compact horizontal row of 3 small items:
- Layout: `grid grid-cols-1 sm:grid-cols-3 gap-4` (3 side-by-side on tablet+, stacked on mobile since viewport is 571px).
- Each item: **no image**, just text — category (small uppercase accent), title (serif, ~base/lg size, 2-line clamp), date (tiny muted). Whole block is a `<Link>` with hover color shift to `burgundy-rich`, matching existing tokens.
- Keep the section heading "Continue Reading / More from the Library" and gold divider.
- Recommendation logic (newest + popular mix) stays the same.

### Technical notes
- No new dependencies, no schema/design-system changes.
- Reuse existing tokens (`text-accent`, `font-serif`, `text-muted-foreground`, `burgundy-rich`).
- The new compact item can be inlined in `ArticleView.tsx` (small enough not to warrant a new component).
