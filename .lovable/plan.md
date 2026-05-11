## מטרה

לתעד באופן אמין כל תרומה (חד-פעמית או חודשית) בתוך מסד הנתונים ע"י Stripe Webhook, ולהוסיף דשבורד אדמין שמציג סיכומים והיסטוריה.

## מה ייבנה

### 1. מסד נתונים — טבלת `donations`

עמודות עיקריות:
- `stripe_session_id` / `stripe_subscription_id` / `stripe_invoice_id` — מזהי Stripe
- `donor_email`, `donor_name`
- `amount` (יחידה ראשית, למשל ₪/$), `currency`, `mode` (`one_time` / `monthly`)
- `status` (`succeeded`, `failed`, `refunded`, …)
- `environment` (`sandbox` / `live`)
- `metadata` (jsonb) + `created_at`

הגנת RLS:
- אורחים — אין גישה.
- אדמינים בלבד — קריאה (דרך הפונקציה `has_role` הקיימת).
- כתיבה רק דרך `service_role` בתוך ה-Webhook.

אינדקסים על `created_at`, `donor_email`, `environment`.

### 2. Edge Function: `payments-webhook`

- מקבל POST מ-Stripe עם `?env=sandbox` או `?env=live`.
- מאמת חתימה דרך `verifyWebhook` הקיים ב-`_shared/stripe.ts`.
- מטפל באירועים:
  - `checkout.session.completed` — תרומה חד-פעמית הצליחה ⇒ INSERT.
  - `invoice.payment_succeeded` — חיוב חודשי מוצלח (גם הראשון וגם חוזרים) ⇒ INSERT.
  - `invoice.payment_failed` — תיעוד כישלון.
  - `charge.refunded` — עדכון סטטוס ל-`refunded`.
- אידמפוטנטיות: `upsert` לפי `stripe_invoice_id` / `stripe_session_id` כדי שמשלוחים חוזרים לא יכפילו רשומות.
- מחזיר 200 גם לאירועים לא מטופלים.

הערה: ה-Webhook כבר רשום אוטומטית ע"י Lovable Cloud ומוכוון ל-`payments-webhook` עם `PAYMENTS_SANDBOX_WEBHOOK_SECRET` קיים.

### 3. עדכון `create-donation-checkout`

הוספת שדות ל-metadata של ה-session ושל ה-subscription כדי שה-Webhook יוכל לתייג כראוי:
- `type: "donation"` (כבר קיים)
- `donor_email`, `donor_name` (כדי לא להסתמך רק על Stripe Customer)

### 4. דשבורד אדמין — `/admin/donations`

עמוד חדש מאחורי הרשאת admin (כמו `/admin` הקיים):
- כרטיסי סיכום: סה"כ תרומות (₪ ו-$ בנפרד), מספר תורמים ייחודיים, ממוצע, תרומות החודש.
- טבלת תרומות אחרונות (תאריך, תורם, סכום, מטבע, סוג, סטטוס, סביבה).
- סינון לפי טווח תאריכים, סביבה, סוג (חד-פעמי/חודשי).
- כפתור הורדת CSV.

קישור מ-`/admin` הקיים ל-`/admin/donations`.

## פרטים טכניים

- ה-Webhook לא מצריך עדכון `supabase/config.toml` (משתמש ב-`verify_jwt = false` כברירת מחדל של Lovable).
- כל הסכומים נשמרים ביחידה הראשית (Stripe מחזיר ב-cents/agorot — נמיר עם בדיקת מטבעות אפס-עשרוניות).
- ה-`environment` מועבר דרך ה-query string ב-URL של ה-Webhook ונשמר בכל רשומה.
- בדיקה: לאחר deploy, אפעיל את ה-Webhook ידנית עם payload לדוגמה דרך `curl_edge_functions` ואוודא שנוצרה רשומה.

## מה לא כלול בשלב הזה

- שליחת קבלות במייל לתורמים (אפשר להוסיף בנפרד עם Resend).
- ניהול ביטול מנויי תרומה דרך הדשבורד (כרגע רק תצוגה).
- מעבר ל-live payments (זה צעד נפרד שהזכרתי קודם).
