## Add New Article: "The Extension of Moses in Every Generation"

Publish a new article in the CMS with the Rebbe photo (uploaded) as the cover image.

### Steps

1. **Save cover image**
   - Copy `user-uploads://ImageToStl.com_goy_05.jpg` to `public/articles/extension-of-moses-cover.jpg` so it has a stable public URL for the article record.

2. **Insert the article into the database** (`cms_articles` table) with:
   - **slug:** `extension-of-moses-in-every-generation`
   - **title:** `The Concept of "The Extension of Moses in Every Generation"`
   - **category:** `Era of Redemption & Moshiach`
   - **topic_slug:** `moshiach` (so it also appears on the Moshiach topic page)
   - **excerpt:** Short 1–2 sentence summary about Itpashtuta de-Moshe and how it culminates in The Rebbe King Moshiach.
   - **image_url:** `/articles/extension-of-moses-cover.jpg`
   - **body:** Full article text provided, formatted as Markdown (headings, paragraphs, emphasis preserved). Author credit line at the end: *"This article was written by Rabbi Tomer Rotem of the Spanish-speaking Bnei Noach community."*
   - **status:** `published`
   - **published_at / display_date:** today's date.
   - **author_id:** null (CMS-imported).

3. **Verification**
   - After insert, confirm the article shows up on `/articles` and at `/articles/extension-of-moses-in-every-generation`.
   - Confirm the cover image renders.

### Notes / consistency with prior memory
- Per your standing rule, every reference to "the Rebbe" in the article body will be rendered as **"The Rebbe King Moshiach"** to match the rest of the site (e.g., the line about "the Lubavitcher Rebbe, Rabbi Menachem Mendel Schneerson appeared" will be adjusted accordingly).
- No code/UI changes — Articles list and ArticleView already render CMS articles, so the new entry will appear automatically.

### Open question
- Do you want me to also feature this article on the homepage, or just publish it under Articles + the Moshiach topic page?
