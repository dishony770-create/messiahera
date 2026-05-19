## What we'll build

### 1. Home page — "Show more" for articles
In the "From the Library" section on `src/pages/Index.tsx`:
- Load all articles (CMS + static, merged & sorted by date like the Articles page does), not just 3.
- Start by showing 6 cards.
- Add a "Show more" button that loads 6 more each click (in order, newest first).
- Keep the existing "View All Articles" button below as a final link to the full library.

### 2. End-of-article recommendations
In `src/pages/ArticleView.tsx`, below the like/share buttons and above the "Back" button, add a "Continue Reading" section with 3 recommended articles:
- Excludes the current article.
- Mix: 2 newest + 1 most popular (by views from `article_views`), or fall back to 3 newest if no view data — ensuring no duplicates.
- Uses the existing `ArticleCard` component for visual consistency.
- Works for both static and CMS articles (merged list, same as Articles page).

### Technical notes
- Reuse `usePublishedArticles` + `staticArticles` merge pattern from `src/pages/Articles.tsx` (extract into a small helper, e.g. `src/hooks/use-all-articles.ts`, to avoid duplication).
- For recommendations, reuse `useArticleViewCounts` from `src/hooks/use-article-views.ts` to rank by popularity.
- No DB / schema changes needed.
- No design system changes — uses existing tokens and `ArticleCard`.