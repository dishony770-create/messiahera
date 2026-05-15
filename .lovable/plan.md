## Change

Make in-body article images smaller and better integrated with the surrounding text instead of full-width banners.

## Where

`src/pages/ArticleView.tsx` — the `<figure>` block inside the static article `renderBody` (the part that handles `![alt](key)` markers).

## What changes

Replace the current full-bleed `<figure>` with a constrained, text-integrated layout:

- **Mobile (≤ md):** centered, max-width ~`22rem` (≈ 360px), rounded corners, modest shadow, `my-8` vertical rhythm, small italic caption below in muted text. Image keeps natural aspect ratio (no forced crop on small screens).
- **Desktop (≥ md):** float right with `md:float-right md:ml-8 md:mb-4 md:w-72 lg:w-80`, so paragraphs wrap around it like an editorial pull-image. First and last image in the article instead use a centered `mx-auto md:w-2/3` block (no float) for visual rhythm — alternation handled by the paragraph index.
- Remove the `-mx-4` bleed and `shadow-elegant` heavy shadow; use a subtler `shadow-md` and a thin gold-tinted border (`border border-[hsl(var(--gold-rich)/0.25)]`) to match the site's editorial feel.
- Caption: smaller (`text-[11px]`), italic serif, `text-muted-foreground`, max-width matches the image.
- Add a `clear-both` wrapper at the end of the body so floats don't bleed into the share buttons.

## Files touched

- `src/pages/ArticleView.tsx` — only the figure markup inside the static `renderBody` map and a `<div className="clear-both" />` after the map.

No other files, no asset regeneration, no data changes.

## Verification

- 571px mobile viewport: images sit centered, ~320–360px wide, clearly smaller than full text column, captions readable.
- Desktop ≥ 768px: middle images float right with text wrapping; first/last image centered at ~⅔ width.
- No layout overflow into share buttons (clear-both confirmed).
