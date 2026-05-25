## Change

In `src/pages/Index.tsx`, the hero `<h1>` currently uses `text-red-500` (along with some unused border classes). Replace the color with the site's gold accent token so the headline reads as elegant and royal while staying bold against the dark hero image.

### Edit

File: `src/pages/Index.tsx` — the hero H1 (around line ~140)

- Remove: `text-red-500`, `border-slate-50`, `border-none` (leftover classes)
- Add: `text-[hsl(var(--gold-shine))]`
- Keep existing text-shadow for legibility on the photo

Result: warm gold heading that pairs with the gold divider beneath it and the burgundy/gold palette across the site. No other components, tokens, or files change.
