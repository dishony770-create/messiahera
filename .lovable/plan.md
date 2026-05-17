## מטרה

פניות מטופס "צור קשר" יישלחו ישירות ל-`connect@messiahera.com` דרך תשתית המייל המובנית (Lovable Emails) של הדומיין `messiahera.com` — בלי לעבור דרך חשבון ה-Gmail הישן.

## מצב נוכחי

- `send-contact-email` שולח דרך **Gmail connector** (החשבון `messiaheracontact@gmail.com`)
- העדכון האחרון שינה את ה-`TO` ל-`connect@messiahera.com`, אבל ה-`FROM` עדיין יוצא דרך Gmail
- במקביל, הפרויקט כבר מחובר ל-Lovable Emails (קיימות תבניות תחת `supabase/functions/_shared/transactional-email-templates/`, ופונקציית `send-transactional-email` פעילה)

## מה ייעשה

### 1. תבנית מייל חדשה להתראת אדמין
קובץ חדש: `supabase/functions/_shared/transactional-email-templates/contact-admin-notification.tsx`
- React Email component שמציג: שם, אימייל, נושא, גוף ההודעה, חותמת זמן, ומספר סימוכין (`MSG-XXXXXXXX`)
- עיצוב תואם לסגנון המייל הקיים (בורדו/זהב, רקע לבן)
- מקבל props: `name`, `email`, `subject`, `message`, `reference`, `submittedAt`
- שורת נושא: `[פנייה חדשה - {reference}] {subject}`

### 2. רישום בתבניות
עדכון `supabase/functions/_shared/transactional-email-templates/registry.ts`:
- ייבוא של התבנית החדשה
- הוספה למפת `TEMPLATES` תחת המפתח `contact-admin-notification`

### 3. שכתוב `send-contact-email`
קובץ: `supabase/functions/send-contact-email/index.ts`
- **הסרת** כל קוד ה-Gmail (בניית RFC2822, base64url, קריאה ל-Gmail gateway, ה-imports והקבועים `GMAIL_GATEWAY`, `TARGET_EMAIL`, `escapeHtml`, `encodeHeader`, `buildRawEmail`)
- **השארת** ולידציה (Zod), rate limiting, ושמירת השורה ב-`contact_submissions`
- **החלפת** שליחת המייל בקריאה ל-`send-transactional-email`:
  - `templateName: 'contact-admin-notification'`
  - `recipientEmail: 'connect@messiahera.com'`
  - `idempotencyKey: contact-admin-${row.id}`
  - `templateData: { name, email, subject, message, reference, submittedAt }`
  - `replyTo: ${name} <${email}>` — כדי שלחיצה על Reply ב-Gmail/Outlook של connect@ תשיב ישירות לפונה

### 4. בדיקה אם `send-transactional-email` תומך ב-`replyTo`
לפני המימוש — נבדוק את חתימת הפונקציה (`supabase/functions/send-transactional-email/index.ts`). אם `replyTo` עדיין לא מקובל, נוסיף תמיכה (הרחבת ה-schema והעברת הערך ל-Lovable Email API).

### 5. פריסה
- `deploy_edge_functions(["send-contact-email", "send-transactional-email"])` (השנייה רק אם נגעה ב-replyTo)
- שאר ה-flow (הגשת אישור לפונה דרך `contact-confirmation`) נשאר ללא שינוי

## פרטים טכניים

**זרימת השליחה החדשה:**
```text
User → /contact form
  → send-contact-email (DB insert + invoke transactional)
    → send-transactional-email (template: contact-admin-notification)
      → Lovable Email queue (pgmq)
        → process-email-queue (cron 5s)
          → connect@messiahera.com  (FROM: noreply@messiahera.com, Reply-To: submitter)
```

**יתרונות:**
- שליחה ישירה מהדומיין `messiahera.com` — בלי תלות ב-Gmail חיצוני
- כל הפניות נרשמות ב-`email_send_log` עם סטטוס מעקב (sent/failed/bounced)
- כפתור "בטל מנוי" מתווסף אוטומטית בתחתית (חובה תקנית)
- חוסך את הצורך