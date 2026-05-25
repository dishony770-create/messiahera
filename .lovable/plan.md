## Goal

הוספת שני נתונים על כל כתבה:
- **זמן קריאה משוער** (לפי מספר מילים, בערך 200 מילים לדקה)
- **כמות צפיות**

יוצגו גם בכרטיס הכתבה ברשימות (חוץ), וגם בראש דף הכתבה (פנים), בעיצוב עדין שתואם לסטייל הקיים (uppercase tracked, muted-foreground, מפריד · ).

## Steps

1. **utility חדש** `src/lib/reading-time.ts`
   - `readingMinutes(text: string): number` — סופר מילים (תומך עברית/אנגלית) ומחזיר `max(1, round(words/200))`.
   - `articleReadingMinutes(article)` עוטף את זה גם לכתבות סטטיות (מאחדות `body[]`) וגם ל-CMS (`body` markdown — מסיר תגי תמונה לפני הספירה).

2. **`src/components/ArticleCard.tsx`**
   - מוסיף שדות אופציונליים ל-`ArticleCardData`: `readingMinutes?: number`, `views?: number`.
   - מתחת ל-excerpt/date מציג שורה קטנה: `5 min read · 1,240 views` (רק הערכים שקיימים, מופרדים ב-·).
   - אם שניהם undefined — לא מציג כלום (תאימות לאחור).

3. **מקורות הנתונים לכרטיסים**
   - `src/hooks/use-all-articles.ts` / `use-published-articles.ts` כבר מספקים את הכתבות; נעדכן את ה-mappers של הכרטיסים בקבצים שמרכיבים `ArticleCardData` (למשל `Articles.tsx`, `Index.tsx`, `TopicPage.tsx`, ההמלצות ב-`ArticleView.tsx`) כדי לכלול:
     - `readingMinutes`: מ-`articleReadingMinutes`.
     - `views`: מ-`useArticleViewCounts().counts[id]` (משתמש קיים).
   - נבדוק כל מקום שמרכיב `ArticleCardData` ונוסיף את שני השדות במקום אחד — דרך helper משותף כדי לא לשכפל לוגיקה.

4. **`src/pages/ArticleView.tsx`**
   - בראש הכתבה (אחרי השורה של התאריך / Edited by), נוסיף שורה: `5 min read · 1,240 views`.
   - זמן קריאה מחושב מ-`articleReadingMinutes(staticArticle ?? cmsArticle)`.
   - צפיות: שולפים מ-`useArticleViewCounts().counts[display.slug]`. מאחר ש-`useTrackArticleView` רץ כבר ב-mount, נציג את הערך מהמסד (אחרי שהוא נטען) — אם עדיין טוען, מציגים רק את זמן הקריאה.

5. **i18n** — אם המחרוזות "min read" / "views" צריכות להיות מתורגמות, נוסיף `home.readingTime` / `home.views` בקבצי `i18n/locales/{en,he}`. אחרת נשאיר באנגלית בלבד (כמו "Continue Reading"). 

## Technical notes

- אין שינויי DB. `article_views` כבר קיים ומשמש.
- חישוב זמן הקריאה הוא client-side, מהיר וזול — לא נשמר ב-DB.
- כתבות CMS עלולות לכלול markdown של תמונות/קישורים; ה-util ינקה תגיות לפני הספירה כדי לתת ערך אמין.

## Open question

האם תרצה שהמחרוזות "min read" / "views" יהיו מתורגמות לעברית ("דקות קריאה" / "צפיות") עם החלפה לפי שפת הממשק, או להשאיר באנגלית כמו שאר הטקסטים הקצרים (Continue Reading, וכו')?
