## מה אסיר

מתוך `index.html` (שורות 80–104) אסיר את שלושת הבלוקים הבאים:

1. **Google Consent Mode v2** — סקריפט ההסכמה המקדים (`dataLayer` + `gtag('consent', 'default', ...)`)
2. **CookieYes** — באנר ההסכמה לקוקיז (`<script id="cookieyes" ...>`)
3. **Google Analytics 4 (gtag.js)** — `googletagmanager.com/gtag/js?id=G-LP6YM4RQH7` + ה־`gtag('config', ...)`

תוצאה: האתר לא יטען יותר אף סקריפט צד שלישי של מעקב/קוקיז, ולא יוצג באנר הסכמה. הכניסות יישארו אורגניות בלבד.

## מה יישאר כפי שהוא

- **האנליטיקה הפנימית של האתר** (`src/lib/analytics.ts`, `PageViewTracker`, דשבורד `/admin/analytics`, `SiteTrafficSection`) — זו מערכת first-party שלך השומרת נתוני ביקורים ב־Lovable Cloud, לא Google. היא לא מציבה קוקיז של צד שלישי ולא דורשת באנר הסכמה. משאיר אותה כדי שתוכל להמשיך לראות סטטיסטיקות בסיסיות בפאנל הניהול.
- **`CampaignLanding.tsx`** מכיל קריאת `gtag(...)` עטופה ב־`typeof window.gtag === "function"` — אחרי ההסרה היא פשוט תהיה no-op. לא נוגע בה (לא שובר כלום, ואם תרצה להחזיר GA בעתיד זה יעבוד שוב).

## אם תרצה גם להסיר את האנליטיקה הפנימית

תגיד לי ואסיר גם את `PageViewTracker`, את `/admin/analytics`, ואת `SiteTrafficSection` — אבל זה אומר שלא תראה יותר אפילו את הספירות הבסיסיות בדשבורד.

## הערה

אחרי הפריסה, מבקרים חוזרים שכבר אישרו קוקיז ישמרו את ה־cookie של CookieYes בדפדפן עד שיפוג — זה לא משפיע על האתר (הסקריפט כבר לא נטען), רק קוקי יתום שיימחק לבד.
