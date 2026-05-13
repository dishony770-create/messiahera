## ביצוע

### 1. אבטחה — סימון 3 ממצאים כ־Ignore
שלוש אזהרות `SECURITY DEFINER` הן תקינות בעיצוב:
- `has_role` — חייבת להיות `SECURITY DEFINER` כדי ש־RLS תעבוד.
- `increment_article_view` — אמורה להיות פתוחה (כל מבקר סופר צפייה).
- `set_article_views` — בודקת `has_role('admin')` בתוך הפונקציה עצמה.

ייעשה: סימון שלושתן כ־Ignore עם הסבר + עדכון security memory.

### 2. Auth — הפעלת אישור מייל + HIBP
קריאה ל־`configure_auth` עם `auto_confirm_email: false` ו־`password_hibp_enabled: true`.

### 3. Stripe Live
הסקריט הקיים משתמש ב־**seamless Stripe integration** של Lovable (יש `STRIPE_SANDBOX_API_KEY` ו־`PAYMENTS_SANDBOX_WEBHOOK_SECRET`). מעבר ל־Live הוא תהליך 5 שלבים שמתבצע ב־Stripe עצמו דרך לוח הבקרה של Lovable Payments — לא משהו שאני יכול לבצע אוטומטית. לאחר השלמתו, המפתחות `STRIPE_LIVE_API_KEY` ו־`PAYMENTS_LIVE_WEBHOOK_SECRET` ייווצרו אוטומטית.

ייעשה: הצגת כפתור פתיחת לוח הבקרה של Payments עם הוראות 5 השלבים (Claim → Activate → Install → Live keys → Readiness).

### 4. Admin role
טבלת `user_roles` ריקה — אין כרגע משתמש admin. אחרי ה־Publish, יש להירשם דרך `/auth` ואז להריץ עליי בקשה "תהפוך אותי לאדמין" (א