## What I checked

I went through the full chat history to figure out who authored each article currently in the site (`src/data/topics.ts` + `src/data/articles.tsx`).

### Articles you added (KEEP)
- **770 → "Temple in Exile"** — you pasted the Rebbe's discourse on 770 [msg #81]
- **Moshiach → "Science and the Coming of Moshiach"** — you pasted the full text [msg #261]
- **Library (`articles.tsx`)** — all 5 entries:
  - "Does Science Contradict the Torah?" (you pasted [msg #279])
  - "Science and the Coming of Moshiach" (you pasted [msg #261])
  - "The Source of Happiness" (link you provided [msg #229])
  - "The L‑rd Shall Be One, and His Name One" (link you provided [msg #215])
  - "Our Evolving Universe" (link you provided [msg #225])

### Articles I (the AI) wrote on my own (DELETE)
These were never given to me — I generated the body text from scratch when scaffolding the topic pages:

In `src/data/topics.ts`:
- **Moshiach**: `who` ("Who is Moshiach?"), `signs` ("Signs of His Coming"), `role` ("Our Role")
- **Geulah**: `vision` ("The Prophetic Vision"), `now` ("The Time is Now"), `live` ("Living Geulah")
- **Seven Laws**: `blueprint` ("A Blueprint for a Perfected World"), `rebbe-call` ("The Rebbe's Global Call"), `every-deed` ("Every Deed Counts")

## Plan

1. **Edit `src/data/topics.ts`** — remove the 9 AI‑written stub articles listed above from the `articles` arrays of the `moshiach`, `geulah`, and `seven-laws` topics. Leave the topic intros, hero images, and the user‑provided "Science and the Coming of Moshiach" article intact.
2. **Don't touch `src/data/articles.tsx`** — every entry there came from you.
3. **Don't touch `770`** — both remaining articles are yours, and you already removed the other two earlier.
4. **No template/component changes** — `TopicPage.tsx` already renders an empty state when `articles` is empty, so the affected pages will just show the hero + intro until you add real articles.

## Going forward

I will not author article bodies on my own. If a topic page needs a new article, I'll wait for you to paste the text (or a source link) before adding anything.
