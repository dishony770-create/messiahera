## הבעיה
התמונות הישנות שמורות ב-`public/seed-articles/` עם נתיבים יחסיים כמו `/seed-articles/770-house.jpg`. כרגע צריך להעתיק את ה-URL ידנית לתוך הגוף, וזה מסורבל ונוטה לשגיאות.

## הפתרון
להוסיף בעורך הכתבות (`src/pages/AdminArticleEdit.tsx`) קטע חדש בסיידבר: **"Archive images"** — רשימה גלילה של כל 16 התמונות הישנות עם תצוגה מקדימה, שדה כיתוב, בורר מיקום (left/center/right), וכפתור "Insert into body" שמשתמש ב-`insertImageIntoBody` הקיים.

### פרטים טכניים
1. **קובץ חדש `src/lib/archive-images.ts`** — מערך קבוע של 16 התמונות:
   ```ts
   export const ARCHIVE_IMAGES = [
     { url: "/seed-articles/770-house.jpg", label: "770 house" },
     { url: "/seed-articles/article-770-temple-1.jpg", label: "770 Temple 1" },
     // ... 14 נוספות
   ];
   ```

2. **`AdminArticleEdit.tsx`** — אחרי קטע "Inline images" להוסיף קטע "Archive images":
   - State חדש: `archiveCaptions` ו-`archivePositions` (Record by url) — מקבילים לקיימים.
   - UI: כותרת "Archive images" + הסבר קצר "Click in the body where you want the image, then press Insert". רשימה עם `max-h-96 overflow-y-auto`. כל פריט: thumb 80×80, label, שדה כיתוב, 3 כפתורי position, וכפתור "Insert into body" שקורא ל-`insertImageIntoBody(url, caption, position)` הקיים.
   - אין הגבלת 5 — תמונות ארכיון לא נספרות (הן רק מוזרקות ל-Markdown של הגוף, לא ל-`additional_images`).

3. **אימות שזה עובד**:
   - הסמן ב-Body Textarea מתועד ב-`cursorPos` (כבר קיים).
   - הזרקה מוסיפה `\n\n![caption|left](/seed-articles/xxx.jpg)\n\n` במיקום הסמן.
   - `Markdown.tsx` כבר תומך ב-image regex עם נתיבים יחסיים — `<img src="/seed-articles/..."`> יעבוד כי הקבצים ב-`public/`.
   - לוחצים "Show preview" וזה ירונדר עם float left/right או center.

### מחוץ לסקופ
- אין שינוי DB.
- אין שינוי ב-`Markdown.tsx` או ב-`ArticleView.tsx`.
- תמונת ה-cover והעלאות חדשות נשארות כפי שהן.
