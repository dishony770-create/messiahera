## הבעיה
לוג של `send-contact-email` מראה:
```
status: 401, sb-error-code: UNAUTHORIZED_INVALID_JWT_FORMAT
```
הקריאה ל-`send-transactional-email` נכשלת כי `supabase.functions.invoke()` לא שולח את ה-Service Role key ב-Authorization header — הוא משתמש בקי שעבר ל-`createClient` רק עבור REST/DB, ולא עבור invoke. ל-invoke מוזרק ה-anon key, ו-`send-transactional-email` דורש `role === 'service_role'` ולכן דוחה.

## התיקון
ב-`supabase/functions/send-contact-email/index.ts` — להחליף את `admin.functions.invoke(...)` בקריאת `fetch` ישירה ל-Edge Function עם header מפורש:

```ts
const resp = await fetch(`${SUPABASE_URL}/functions/v1/send-transactional-email`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${SERVICE_ROLE}`,
    "apikey": SERVICE_ROLE,
  },
  body: JSON.stringify({
    templateName: "contact-admin-notification",
    recipientEmail: ADMIN_RECIPIENT,
    idempotencyKey: `contact-admin-${row!.id}`,
    replyTo: `${name} <${email}>`,
    templateData: { name, email, subject, message, reference, submittedAt },
  }),
});
if (!resp.ok) {
  const text = await resp.text();
  console.error("Admin notification failed:", resp.status, text);
} else {
  emailSent = true;
}
```

## פריסה
- `deploy_edge_functions(["send-contact-email"])`

## בדיקה
- לשלוח פנייה מ-`/contact`
- לבדוק ב-`email_send_log` ש-`recipient_email = connect@messiahera.com` עם `status = pending` ואז `sent`
- לוודא הגעה ל-`connect@messiahera.com`
