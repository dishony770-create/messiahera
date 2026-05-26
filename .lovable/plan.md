## החזרת הכיתוב MESSIAHERA כלוגו בכותרת ובפוטר

### מצב נוכחי
- **Header** (`src/components/layout/Header.tsx`): מציג תמונת `logo-messiah.png` + טקסט קטן "The Redemption".
- **Footer** (`src/components/layout/Footer.tsx`): מציג תמונת `logo-messiah.png` + הכיתוב `MESSIAHERA` בעיצוב המקורי (font-serif, gold-shine, shimmer-on-hover).
- **שימושים חיצוניים** של הלוגו (favicon, og:image, schema.org) ב-`index.html` משתמשים ב-`/favicon.png`, `/favicon-512.png`, `/og-image.jpg` — לא בקובץ `logo-messiah.png` כלל. אז ה"כלפי חוץ" כבר עובד נכון ולא דורש שינוי.

### השינוי
1. **`src/components/layout/Header.tsx`** — להסיר את ה-`<img>` ואת ההגדרה `import logoMessiah`. במקומם להציג את הכיתוב `MESSIAHERA` באותו עיצוב כמו בפוטר (`shimmer-on-hover font-serif text-xl md:text-2xl text-gold-shine`), כך שהראש והתחתית מתואמים.
2. **`src/components/layout/Footer.tsx`** — להסיר את ה-`<img>` ואת ה-import. להשאיר רק את הכיתוב `MESSIAHERA` הקיים (זה כבר העיצוב המקורי שהמשתמש ביקש להחזיר).
3. **קובץ הלוגו `src/assets/logo-messiah.png`** נשאר במקום — לא בשימוש בכותרת/פוטר אבל עשוי לשמש בעתיד; ה-favicon וה-og כבר נפרדים.

לא נוגעים בעיצוב, ב-routing, או בלוגיקה אחרת.
