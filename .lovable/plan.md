## Goal
Replace the placeholder content on `/the-rebbe` with the full article "The Rebbe — King Moshiach" pulled from your Google Doc.

## Changes

**File: `src/pages/TheRebbe.tsx`**

Restructure the page to present the article as a long-form editorial piece, keeping the existing hero (eyebrow, title "The Rebbe", subtitle "King Moshiach", gold divider) and the Rebbe portrait.

New article body sections, each with a styled `h2` heading and serif body paragraphs:

1. **A Childhood Vision** — Born in Nikolaev 1902, his vision of Redemption from childhood, the 1956 letter to Ben-Zvi, description of Moshiach era, accepting leadership in 1951, the Shluchim network, Education & Sharing Day, time for individuals.
2. **A Moshiach in Every Generation** — Kabbalistic/Talmudic teaching of an extension of Moses, potential Moshiach each generation, Maimonides' description from Laws of Kings 11:4.
3. **In Our Generation** — How the Rebbe matches Maimonides' description; since 1994 not seen physically yet continues to lead; Midrashic concealment.
4. **Prime Time** — Rebbe's prophetic declaration, U.N., disarmament, Isaiah's "swords into plowshares".
5. **Open Your Eyes** — 1992 address, life expectancy, nuclear-arms reduction, extreme-poverty drop; "almost-full cup".
6. **It's In Our Hands** — Call to Jews and non-Jews (Noahide Laws / Mitzvah Campaigns), studying Moshiach as the "most direct route".
7. **One Good Deed** — Maimonides Laws of Repentance 3:4, closing line "Will it be yours?".

The "Biography / Key Teachings / Prophecies & Miracles" placeholder blocks are removed (replaced by the article above). The portrait stays in a side column on desktop and stacks above the article on mobile. Section headings use `font-serif text-3xl text-primary` with a small gold divider, matching the existing design tokens. The "ב"ה" mark is rendered small and centered above the first heading.

## Out of scope
- No new images (uses existing `rebbe-portrait.jpg`).
- No nav/route changes.
- No content edits — text is used verbatim from the Google Doc.
