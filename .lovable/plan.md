## Goal

Add a new article to the **Weekly Essays** category titled *"Where Is Happiness Found?"*, with a modest happy-family hero image and three contextual in-body images woven into the text.

## Where it goes

`src/data/articles.tsx` — append a new entry to the `articles` array with:
- `id: "where-is-happiness-found"`
- `category: "Weekly Essays"`
- `date: "Essay · Weekly Essays"`
- `publishedAt: "2026-05-15"` (today, so it surfaces as "new this week")
- `image: happyModestFamily` (hero)
- `excerpt`: 1-sentence pull from the opening
- `body`: paragraphs from the supplied text, with 3 inline image markers placed by context

## Images

Generated to `src/assets/`:

1. **`article-happiness-family.jpg`** (hero, 1600×1200) — a warm, tznius (modest) family scene: parents and several children at a Shabbat table or candle-lighting, soft golden light, joyful but dignified, no faces over-detailed. Matches site's editorial tone.
2. **`article-happiness-crypto.jpg`** (1600×1000) — reuse the user's uploaded *crypto trader at night* image (`user-uploads://WhatsApp_Image_2026-05-14_at_18.05.09.jpeg`), copied via `code--copy` into `src/assets/`. Placed near the Stefan Thomas paragraph.
3. **`article-happiness-landfill.jpg`** (1600×1000) — reuse the user's uploaded *man at landfill with bitcoin thought bubble* image (`user-uploads://WhatsApp_Image_2026-05-14_at_18.04.25.jpeg`), copied to `src/assets/`. Placed at the James Howells paragraph.
4. **`article-happiness-screens.jpg`** (1600×1000) — generated: a person alone in a dim room scrolling a phone, blue screen glow on face, melancholy mood. Placed near the "digital age / illusion" section about the celebrity couple and loneliness epidemic.

## Inline image rendering

`src/data/articles.tsx` currently renders `body[]` as plain text paragraphs (with `**bold**` and `*italics*`). To embed images inline without disturbing other articles, add a tiny convention: a body entry of the form `"![alt](importedImageVar)"` is rendered as a full-width `<figure>` with the imported image. Implementation:

- Extend `renderInline` / the body renderer in `src/data/articles.tsx` (and `src/components/Markdown.tsx` if the article view uses it) to detect a paragraph that matches `^!\[(.*)\]\((.+)\)$` and render an `<img>` using a lookup map `{ [varName]: importedSrc }` exported alongside the article.
- Cleanest variant: each article may carry an optional `images?: Record<string, string>` field; the renderer resolves `![alt](key)` against that map. No global registry needed.

Body order (abbreviated):

```text
Where Is Happiness Found?
[opening paragraph about $245M]
![Trader staring at a falling Bitcoin chart](crypto)
[Stefan Thomas paragraphs]
![Man searching a landfill, dreaming of buried bitcoin](landfill)
[James Howells paragraph]
---
[Digital-age gap paragraph]
![Person alone at night lit by a phone screen](screens)
[celebrity couple + "Where is genuine happiness found?"]
---
[Real-light section]
![A modest family together at the Shabbat table](family)
[Rebbe King Moshiach teaching paragraphs]
---
[Remedy section, final paragraphs]
"Republished with credit to HaGeula.com"
```

(The hero `image` field stays the family image; the same family image is **also** referenced inline at the "real happiness / building a home" turn so it doubles as a thematic anchor in the body.)

## Excerpt

> "Two attempts left, $245 million locked away forever — and a quiet question behind every viral feed: where is real happiness actually found?"

## Files touched

- `src/data/articles.tsx` — new article entry, new image imports, optional `images` field on the type, small renderer tweak for `![alt](key)` paragraphs.
- `src/components/Markdown.tsx` — same `![alt](key)` handling if `ArticleView` routes through it (verify on implementation).
- `src/assets/article-happiness-family.jpg` *(generated)*
- `src/assets/article-happiness-crypto.jpg` *(copied from upload)*
- `src/assets/article-happiness-landfill.jpg` *(copied from upload)*
- `src/assets/article-happiness-screens.jpg` *(generated)*

No DB / edge-function / routing changes — the article appears automatically on `/articles` (Weekly Essays filter) and at `/articles/where-is-happiness-found`.

## Verification

- Open `/articles` → filter **Weekly Essays** → new card visible with family hero.
- Open the article → 4 inline images render in correct positions, body text intact, italics + bold preserved, no layout breakage on 571px mobile viewport.

## Technical notes

- Uploaded images: `code--copy user-uploads://... src/assets/...` (preserves originals).
- Generated images: `imagegen` standard quality, 1600×1000 (or 1600×1200 hero), no transparent background. Hero prompt explicitly specifies *modest dress, long sleeves, head-coverings for women, dignified Shabbat-table setting*.
- Renderer change is additive — existing articles without an `images` map are unaffected.
