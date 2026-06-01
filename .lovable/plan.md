
# למה הדפים הפנימיים לא מאונדקסים

לפי Google Search Console API:
- הסייטמאפ הוגש תקין (34 דפים, 0 שגיאות, הורד ע"י גוגל ב-30.5)
- דף הבית מאונדקס (55 קליקים, 105 חשיפות)
- דפים פנימיים מקבלים ~5 חשיפות כל אחד = כמעט לא מאונדקסים

**הסיבה**: האתר הוא SPA. כל route מגיש את אותו `index.html` עם אותו `<title>` ואותו `<meta description>`. רק אחרי שה-JS רץ, הקומפוננטה `Seo.tsx` משנה את התגיות. עבור גוגל זה נראה כמו 34 דפים זהים → duplicate content → לא מאנדקס.

## הפתרון: Pre-rendering בזמן build

נוסיף pre-rendering סטטי לכל route ציבורי. בזמן `vite build`, סקריפט יפעיל את האפליקציה לכל URL מהסייטמאפ ויכתוב את ה-HTML המרונדר ל-disk. גוגל ירואה דף מלא עם title/description/og ייחודיים מיד — בלי לחכות ל-JS.

## שלבים

1. **התקנה**: `react-snap` (פותר 95% מהמקרים, ללא קוד שרת, רץ בזמן `postbuild`)
2. **הוספת סקריפט `postbuild`** ל-`package.json` שמריץ react-snap על כל ה-routes מהסייטמאפ
3. **קונפיג** ב-`package.json` לסריקה (puppeteerArgs, source: 'dist', minify HTML)
4. **התאמת `src/main.tsx`** — שינוי קטן מ-`createRoot` ל-`hydrateRoot` כשהדף כבר מרונדר (תנאי בודק `rootElement.hasChildNodes()`)
5. **`Seo.tsx`** — לא משתנה בקוד, אבל ה-effect שלו ירוץ בזמן ה-pre-render ויכתוב את התגיות הנכונות לכל קובץ HTML
6. **`index.html`** — להוריד את ה-`<title>` וה-`<meta description>` הסטטיים (כי כל דף יקבל משלו ב-build)
7. **אימות לאחר deploy**:
   - `curl https://messiahera.com/the-rebbe` יחזיר HTML עם title מותאם
   - הרצת `scripts/submit-sitemap.ts` לרענון GSC
   - בקשת אינדוקס ידנית ל-3-4 דפים מובילים דרך URL Inspection ב-GSC

## טכני

- **react-snap** עובד דרך puppeteer חסר-ראש בזמן build; אין שינוי בזמן ריצה
- ה-route splitting הקיים יעבוד כרגיל
- Supabase queries יורצו פעם בזמן pre-render — נסמן עם בדיקה שלא יקרסו על data חסר
- דפי admin/auth כבר מסומנים `Disallow` ב-robots.txt — react-snap ידלג עליהם
- מאמרים דינמיים (`/articles/:slug`) — נמשוך את הרשימה הפורסמת ב-build כמו ש-`generate-sitemap.ts` עושה

## חלופה אם react-snap לא יספיק

`vite-plugin-prerender` (יותר מודרני, תחזוקה פעילה) — אותו עיקרון, יותר קונפיגורציה.

## מה זה לא יפתור

- מהירות אינדוקס תלויה גם בגיל הדומיין ובאיכות הקישורים החיצוניים. גם אחרי התיקון, גוגל יקח 1-4 שבועות לאנדקס מחדש את כל ה-34 דפים. דף הבית כבר מדורג טוב — שאר הדפים יתחילו לטפס בהדרגה.
