## מה נבנה

### 1. רשימת תפוצה (Newsletter Subscribers)
טבלה חדשה במסד הנתונים `newsletter_subscribers`:
- `email` (unique), `subscribed_at`, `unsubscribed_at`, `last_sent_at`
- RLS: כל אחד יכול להירשם (INSERT), רק אדמינים יכולים לראות/למחוק
- אינטגרציה עם רשימת ה-`suppressed_emails` כדי לא לשלוח למי שביטל

### 2. כפתור הרשמה לאתר
- רכיב חדש `NewsletterSignup` (אימייל בלבד, valid, max 255)
- כפתור בולט ב-Footer (במקום הטופס הנוכחי שלא עובד) – שולח ל-Edge Function `subscribe-newsletter`
- Toast הצלחה/שגיאה
- שליחת אימייל "ברוך הבא לרשימת התפוצה" באמצעות `send-transactional-email`

### 3. פופ-אפ אחרי 3 דקות
- רכיב `NewsletterPopup` שמופיע אחרי 180 שניות בכל ביקור (ללא localStorage – כפי שביקשת)
- מתבסס על Dialog הקיים של shadcn, עיצוב תואם למותג (זהב/בורדו)
- אם המשתמש סוגר/נרשם – לא מופיע שוב באותו session (sessionStorage), אבל בכל ביקור חדש כן
- אם כבר נרשם בעבר (cookie אחרי הרשמה מוצלחת) – לא יופיע

### 4. תשתית אימייל
- קריאה ל-`setup_email_infra` ואז `scaffold_transactional_email`
- יצירת 2 תבניות React Email תואמות מותג:
  - `newsletter-welcome` – אישור הרשמה
  - `newsletter-weekly-digest` – סיכום שבועי עם רשימת הכתבות החדשות (כותרת + תקציר + לינק)
- דף `/unsubscribe` כבר קיים – נוודא שעובד

### 5. סיכום שבועי אוטומטי
- Edge Function חדשה: `send-weekly-newsletter`
  - שולפת כל הכתבות שפורסמו (status='published') מאז `last_sent_at` של הרשימה
  - אם יש כתבות חדשות – שולחת לכל הנרשמים הפעילים תבנית `newsletter-weekly-digest` עם הרשימה
  - אם אין כתבות חדשות – לא שולחת
  - מעדכנת `last_sent_at` לכל מי שנשלח אליו
- pg_cron job: כל יום ראשון בשעה 09:00 UTC

### 6. ניהול
- עמוד `/admin/newsletter` חדש – רשימת נרשמים, ספירה, כפתור "שלח דייג'סט עכשיו" ידנית

## פרטים טכניים

```
DB:
  newsletter_subscribers (id, email UNIQUE, subscribed_at, unsubscribed_at, last_sent_at)
  RLS: anon/auth INSERT (validation על email), admin SELECT/UPDATE/DELETE

Edge Functions:
  subscribe-newsletter        – מקבל email, validation, insert, שליחת welcome
  send-weekly-newsletter      – cron, שליפת כתבות חדשות, שליחה בלולאה
  
Templates:
  _shared/transactional-email-templates/newsletter-welcome.tsx
  _shared/transactional-email-templates/newsletter-weekly-digest.tsx

Frontend:
  src/components/NewsletterSignup.tsx   – טופס reusable
  src/components/NewsletterPopup.tsx    – Dialog עם setTimeout 180s
  src/pages/AdminNewsletter.tsx          – מסך ניהול
  עדכון Footer.tsx (החלפת הטופס המדומה)
  הוספת NewsletterPopup ל-App.tsx
  הוספת ראוט /admin/newsletter
```

## הערות

- **דייג'סט שבועי לא נחשב marketing** במובן של חוק, כי זה עדכון על תוכן חדש שהמשתמש ביקש לקבל ויש unsubscribe בכל מייל. עדיין – זה גובל. אם תרצה להחמיר אפשר לעבור על dispatch של מייל לכל כתבה ברגע פרסום (מיידי, פר-טריגר).
- הפופ-אפ "בכל ביקור" יכול להיות אגרסיבי לחזרה. ממליץ לפחות לזכור ב-sessionStorage שכבר ראה היום, אבל אפשרי להציג בכל ביקור כפי שביקשת.
- ה-Footer הנוכחי מכיל טופס שלא שולח כלום – נחליף אותו ברכיב החדש שמתחבר בפועל.
