## Goal
Make the admin clearly distinguish between the two kinds of "categories":
1. **Topic** (נושא) — Moshiach & Redemption, 7 Noahide Laws, Rebbe's Teachings, etc.
2. **Content type** (סוג כתיבה) — Blog / Article / Story.

Today both exist as plain dropdowns in `AdminArticleEdit.tsx`, stacked together with `Topic page`, so they look like the same kind of field. We'll restructure them into two clearly-labeled, visually distinct button groups.

## Changes

### 1. `src/pages/AdminArticleEdit.tsx`
Replace the three stacked `<select>` blocks (Category, Content type, Topic page) with two grouped sections:

**Group A — נושא / Topic** (controls `category` + `topic_slug`)
- Section header: "Topic — what is this article about?"
- A row of toggle buttons (one per `ARTICLE_CATEGORIES`) instead of a dropdown.
- Below it, the existing `Topic page` dropdown stays (it's the optional landing-page binding) with a clearer helper note that it's tied to the topic above.

**Group B — סוג כתיבה / Writing type** (controls `content_type`)
- Section header: "Writing type — how is it written?"
- A row of 3 toggle buttons: Blog / Article / Story, each showing both EN + HE labels (admin stays bilingual, per earlier decision).
- Selected button uses the gold/royal active styling already used elsewhere in admin.

Both groups get a visible divider/spacing between them so the admin sees they are two independent controls.

### 2. `src/pages/AdminArticles.tsx` (list view)
Small polish so the two concepts stay distinct in the table:
- Rename the column headers to "Topic" (currently shows `topic_slug` + `category`) and "Type" (currently shows `content_type`).
- Render the type cell as a small gold chip (same look as the public site) so it's visually obvious it's a different axis from topic.

### Out of scope
- No DB schema changes (both fields already exist: `category`, `topic_slug`, `content_type`).
- No change to the public site — content-type chip + topic filter on `Articles.tsx` already work and stay as-is.
- Admin labels stay bilingual; the public site continues to show single-language labels.

## Technical notes
- Toggle buttons reuse existing Tailwind classes already in the file (the `btn-royal` / gold-border pattern used by the Save buttons and the public filter bar).
- State wiring is unchanged: same `update("category", …)`, `update("content_type", …)`, `update("topic_slug", …)` calls — only the input control changes from `<select>` to a button group.