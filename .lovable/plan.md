## Why you don't see them

The topic pages (`/moshiach`, `/geulah`, `/770`, `/seven-laws`) use `TopicPage.tsx`, which currently renders **only** the hero (eyebrow, title, subtitle, intro). It does not render any list of articles — not the topic's own `articles` array (in `src/data/topics.ts`) and not articles from the Library (`src/data/articles.tsx`).

The Library articles only appear on `/articles` and in the "From the Library" section on the home page.

## Plan: surface Library articles inside each topic page

Add an "Articles" section at the bottom of `TopicPage.tsx` that pulls relevant articles from the Library and renders them with the same card style used on `/articles`.

### Topic → Library category mapping

| Topic page    | Library categories shown                  |
|---------------|-------------------------------------------|
| `/moshiach`   | `Geulah & Moshiach`                       |
| `/geulah`     | `Geulah & Moshiach`                       |
| `/770`        | `Rebbe's Teachings`, `Geulah & Moshiach`  |
| `/seven-laws` | `7 Noahide Laws`                          |

(The mapping is defined per topic slug, so it's easy to tweak.)

### Sorting & limit

Sorted using the same logic as the home page: this-week's articles first (newest first), then the rest by view count. Show up to 6 cards with a "View all articles" link to `/articles` filtered by the relevant category.

### Section design

- Heading: "Articles on {Topic Title}" with the existing eyebrow/serif styling and a gold divider.
- Responsive grid: 1 col on mobile, 2 on md, 3 on lg — matches `/articles`.
- Each card links to `/articles/:id` (existing route).
- If no articles match, the section is hidden.

### Files touched

- `src/components/TopicPage.tsx` — add the new section + helper that filters & sorts articles by category list.
- No data changes; the existing per-topic `articles` array in `topics.ts` stays as-is (used for the SEO/intro structure only).
