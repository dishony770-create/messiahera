# הצגת הלוגו החדש בתוצאות החיפוש של Google

## רקע

Google שואב את האייקון הקטן ליד תוצאת חיפוש מה־favicon של האתר. כרגע יש כמה בעיות שמונעות מהלוגו החדש להופיע נכון:

1. הקובץ `public/favicon.png` ששמתי שם הוא ~600KB ובגודל 686×768 — גדול מדי ולא ריבועי. Google ממליץ על favicon ריבועי שגודלו כפולה של 48 פיקסלים (48, 96, 144...).
2. עדיין יש `public/favicon.ico` ישן בפרויקט. דפדפנים וגוגל מבקשים `/favicon.ico` כברירת מחדל, וזה גובר על מה שמוגדר ב־HTML.
3. אין `apple-touch-icon` בגודל נכון, וגוגל לפעמים משתמש גם בו.

## מה אעשה

1. **אייצר favicon אופטימלי** מהלוגו החדש:
   - `public/favicon.png` — 192×192 ריבועי, מוקטן ודחוס (יעד <50KB).
   - `public/favicon-512.png` — 512×512 לאיכות גבוהה.
   - `public/apple-touch-icon.png` — 180×180.
   - `public/favicon.ico` — אחליף את הקובץ הישן בגרסה חדשה (16/32/48 multi-size).
2. **אעדכן את `index.html`** עם תגיות מסודרות:
   ```html
   <link rel="icon" href="/favicon.ico" sizes="any" />
   <link rel="icon" href="/favicon.png" type="image/png" sizes="192x192" />
   <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
   ```
3. **JSON-LD `Organization`** — אוסיף את `"logo"` עם URL מלא לתמונה, כדי לעזור ל־Google לזהות את הלוגו הרשמי.

## מה חשוב לדעת

- **Google לא מעדכן את האייקון מיד.** אחרי שמפרסמים את השינוי, Google צריך לסרוק שוב את האתר — זה לוקח בדרך כלל **בין כמה ימים לכמה שבועות**. אין דרך לכפות עדכון מיידי, אבל אפשר להאיץ דרך Search Console (אם אתה רוצה, אני יכול אחר כך לבקש סריקה מחדש דרך ה־connector של Google Search Console).
- האייקון חייב להיות **זמין מהדומיין הציבורי** (messiahera.com) ולא רק מה־preview, כדי שגוגל יוכל לסרוק אותו. אז צריך גם להוציא Publish אחרי השינוי.
