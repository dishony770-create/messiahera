## Goal

Turn the Seven Noahide Laws into an interactive "course" experience. Each law is its own dedicated lesson page. When the learner marks the lesson complete (✓), they automatically advance to the next law. Progress is tracked across lessons so users can pause and resume.

## What the user sees

**`/seven-laws` (course home — redesigned)**
- Becomes the course landing page: hero ("The Seven Noahide Laws — A Course"), short intro, "Start the course" CTA (jumps to first uncompleted lesson).
- A vertical list of the 7 laws with: number, title, subtitle, ✓ badge if completed, lock-free (any lesson can be opened directly).
- Overall progress bar (e.g. "3 of 7 completed").
- Existing articles for this topic shown lower on the page (kept, but secondary).

**`/seven-laws/:slug` (lesson page — new)**
- One law per page, using the existing expanded content from `noahideLawsExpanded.ts` (Core Principle, Practical Implementation, Deeper Look).
- Top: lesson breadcrumb "Lesson X of 7", title, subtitle.
- Bottom: a prominent "Mark as complete ✓" button.
  - On click: marks this lesson done, shows a brief confirmation, then auto-navigates to the next lesson (or to a "Course complete" state after lesson 7).
- Prev / Next lesson links.
- Side/top mini-nav listing all 7 lessons with checkmarks (reuse the anchor-nav style from the current expanded page).

**Course complete state (after lesson 7)**
- Congratulations panel on `/seven-laws` once all 7 are done, with a CTA to join the community / share / restart.

**`/seven-laws/expanded` (kept as redirect)**
- 301-style client redirect to `/seven-laws` so existing links keep working.

## Progress tracking

- Stored in `localStorage` under a single key (e.g. `noahide-course-progress`) as `{ completed: string[] }` of law slugs.
- A small `useCourseProgress()` hook exposes: `completed`, `isDone(slug)`, `markDone(slug)`, `reset()`, `nextSlug(slug)`, `percent`.
- No backend / auth required. (Can be upgraded later to per-user storage if desired.)

## Technical changes

New / changed files:
- `src/data/noahideExpanded.ts` — unchanged content, but used as the single source of truth for lessons.
- `src/hooks/use-course-progress.ts` — new, localStorage-backed progress hook.
- `src/pages/SevenLaws.tsx` — rewritten: course landing (lesson list + progress + CTA), keeps the topic articles section below.
- `src/pages/NoahideLessonPage.tsx` — new, one law per route. Reads `:slug`, renders that law's expanded sections, "Mark complete" button, prev/next nav, lesson sidebar.
- `src/pages/NoahideLawsExpanded.tsx` — replaced with a `<Navigate to="/seven-laws" replace />` (kept so old links don't 404).
- `src/App.tsx` — add route `/seven-laws/:slug` → `NoahideLessonPage` (lazy-loaded). Keep `/seven-laws/expanded` route pointing to the redirect component.
- `src/components/Seo.tsx` usage — each lesson page gets its own title/description/canonical (`/seven-laws/<slug>`) and a `LearningResource` JSON-LD; the course landing uses a `Course` JSON-LD listing all 7 lessons. Good for SEO.

UX details:
- "Mark complete" uses the existing `Button` + `Check` icon, gold accent, with a 600ms confirmation toast before navigating.
- Completed lessons in the sidebar show a filled gold checkmark; current lesson is highlighted.
- Mobile: sidebar collapses into a top "Lesson X of 7" dropdown.
- Reuse existing typography (`font-serif`, `gold-divider`, parchment gradient) so it feels like the same site.

## Out of scope (can be added later)

- Per-user progress saved to the backend (would require auth).
- Quizzes / questions at the end of each lesson.
- Certificate of course completion (could reuse the community certificate generator).
