## מטרה
בתצוגה הציבורית של האתר, הכתבות יוצגו ממוינות לפי כמות הצפיות (יורד) במקום לפי תאריך פרסום. ה-Admin נשאר בדיוק כפי שהוא היום.

## שינויים

1. **`src/hooks/use-all-articles.ts`** — להחליף את ה-sort מ-`publishedAt` יורד ל-`views` יורד. נשתמש ב-`(b.views ?? 0) - (a.views ?? 0)`, ו-tie-breaker לפי `publishedAt` יורד כדי שכתבות חדשות עם 0 צפיות עדיין יסתדרו בצורה הגיונית.

2. **`src/components/TopicPage.tsx`** — אותה החלפת sort בדיוק.

3. **`src/pages/SevenLaws.tsx`** — אותה החלפת sort בדיוק.

## מה לא משתנה
- ה-Admin (`AdminArticles`, `AdminArticleEdit` וכו') — לא נוגעים.
- כרטיס הכתבה, עמוד הכתבה, וה-tracking של הצפיות — בלי שינוי.
- מסד הנתונים — בלי שינוי.
- `Index.tsx` / `Articles.tsx` צורכים את `useAllArticles` ולכן יקבלו את הסדר החדש אוטומטית.
