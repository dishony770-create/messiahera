## Update "A Path of Light" Cards on Home Page

Edit only the `startHere` array in `src/pages/Index.tsx`.

### Remove
- "The Seven Laws" card

### Keep
- "Who is the Rebbe" → `/the-rebbe`
- "Read & Reflect" → `/articles`

### Add three new cards
1. **Moshiach** — "The anointed king who leads the world to its ultimate purpose."  (icon: Crown or Star)
2. **The Geulah (Redemption)** — "The dawn of a perfected world — peace, wisdom, and Divine revelation."  (icon: Sunrise)
3. **770 — The Rebbe's House** — "Beit Chayeinu, world headquarters of Chabad in Brooklyn, New York."  (icon: Landmark)

Final order in the grid (5 cards total): Moshiach · Geulah · 770 · Who is the Rebbe · Read & Reflect.
The grid stays `md:grid-cols-3` so it wraps cleanly to 3 + 2.

### Open
- Confirm the wording above (or send your own text for each new card).
- Where should each new card link to for now? Default suggestion: all three link to `/the-rebbe` until dedicated pages exist.
