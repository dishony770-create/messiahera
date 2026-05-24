
## מטרה
לאפשר לך לפתוח מהאדמין משתמשים נוספים שיש להם גישה לאדמין, להזמין אותם במייל, ולשלוט בכל מסך/מנהל אילו אזורים הוא יכול לראות ולערוך — דרך לוח מחוונים עם מתגים (toggles).

## איך זה יעבוד מבחינת המשתמש (אתה)
1. בתפריט האדמין יתווסף סעיף חדש: **"Users & Permissions"**.
2. במסך הזה תראה רשימה של כל המנהלים הקיימים.
3. כפתור **"Invite admin"** — מזין מייל + שם + בוחר אילו הרשאות לתת → נשלחת הזמנה במייל לכתובת.
4. הנמען לוחץ על הקישור, קובע סיסמה, ונכנס ישר עם ההרשאות שהוגדרו.
5. בכל שורה ברשימת המנהלים יש מתגים לכל סקציה (Articles, Newsletter, WhatsApp וכו') — כיבוי/הפעלה בלייב. וגם כפתור הסרה.
6. אתה (super-admin) — כל ההרשאות פתוחות תמיד ולא ניתן להסיר אותך.

## הרשאות זמינות (toggle לכל אחת)
- Articles (כתבות) — צפייה/יצירה/עריכה/מחיקה
- Newsletter (ניוזלטר וקמפיינים)
- Community (חברי קהילה)
- Contacts (פניות מהאתר)
- Inbox (תיבה)
- WhatsApp
- Donations (תרומות — צפייה בלבד; שינוי דורש שירות)
- Site Content (תוכן האתר)
- Analytics
- Views (צפיות בכתבות)
- **Manage users** (הרשאה לנהל מנהלים אחרים — רק ל-super-admin כברירת מחדל)

## מה משתנה טכנית

### 1. בסיס הנתונים
- טבלה חדשה `admin_permissions(user_id, permission_key)` עם RLS — רק `super_admin` יכול לעדכן.
- enum חדש לערכי `permission_key` (רשימה מעל).
- ערך חדש ל-`app_role`: `super_admin` — אתה מועבר ל-super-admin; מנהלים מוזמנים מקבלים `admin` עם הרשאות נקודתיות.
- פונקציה `has_permission(_user_id, _key)` (SECURITY DEFINER) שמחזירה true אם המשתמש super_admin או יש לו את ההרשאה.
- **עדכון מדיניות RLS** בכל הטבלאות הקיימות: במקום `has_role(uid,'admin')` בלבד, יעבור ל-`has_role(uid,'super_admin') OR has_permission(uid,'<key>')` — לפי הטבלה הרלוונטית (לדוגמה `cms_articles` ← מפתח `articles`, `newsletter_*` ← `newsletter`, וכו').
- טבלה `admin_invites(email, permissions[], token, expires_at, accepted_at)` להזמנות פעילות.

### 2. Edge Functions חדשות
- `admin-invite-user` — קלט: email + permissions. מוודא שהקורא הוא super_admin, משתמשת ב-service role כדי להזמין את הכתובת ב-Supabase Auth (`inviteUserByEmail`), שומרת רשומה ב-`admin_invites`, יוצרת רשומות התחלתיות ב-`admin_permissions` ברגע שהמשתמש נרשם (דרך הזמנה שכוללת `data.permissions`), ושולחת מייל ההזמנה.
- `admin-revoke-user` — מסיר תפקיד `admin` ואת כל ההרשאות שלו.
- שתיהן עם CORS וולידציה של JWT + בדיקת super_admin בקוד.

### 3. Frontend
- `src/hooks/use-auth.ts` — מחזיר גם `permissions: Set<string>`, `isSuperAdmin: boolean`, ופונקציה `can(key)`.
- `AdminLayout`/`AdminDashboard` — מסתירים פריטי תפריט שאין למשתמש הרשאה אליהם.
- כל דף Admin (`AdminArticles`, `AdminWhatsApp`, וכו') — שינוי `if (!isAdmin)` ל-`if (!can('articles'))` עם redirect ל-dashboard אם אין הרשאה.
- דף חדש `src/pages/AdminUsers.tsx` — רשימת מנהלים + מתגים + טופס הזמנה.
- ראוט חדש `/admin/users` ב-`App.tsx`.

### 4. מייל ההזמנה
משתמש בתשתית המייל של Lovable שכבר קיימת אצלך (יש לך טמפלט `invite.tsx` ב-`_shared/email-templates`). הטמפלט יעודכן לטון בעברית עם הסבר על ההזמנה לפאנל האדמין של MESSIAHERA.

## רגרסיה ובטיחות
- אתה הופך ל-super_admin אוטומטית במיגרציה (לפי ה-user_id הקיים שלך עם תפקיד admin).
- מנהלים קיימים (אם יש) ימשיכו עם תפקיד `admin` ויקבלו ברירת מחדל של כל ההרשאות פתוחות, כך שלא נשבר כלום.
- כל פעולה ב-DB ממשיכה להיות מוגנת ב-RLS — לא רק UI gating.
- ניסיון להסיר את עצמך → מסך ימנע זאת.

## מה צריך ממך לפני שמתחילים
- האם להוסיף גם **לוג פעולות** (מי שינה הרשאה למי ומתי)? (אפשר לדחות לשלב 2)
- האם אישור לעדכן את טמפלט ה-`invite.tsx` הקיים לעברית + מיתוג MESSIAHERA?

אם תאשר — אני מתחיל בעדכון ה-DB (migration), אחר כך edge functions, ואז ה-UI.
