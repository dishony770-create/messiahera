# הוספת תרומה דרך PayPal

הוספת PayPal כאופציית תשלום נוספת לצד Stripe בעמוד `/donate`, עם תיעוד מלא של התרומות ב-DB ותמיכה גם בתרומה חד-פעמית וגם במנוי חודשי.

## מה המשתמש יראה

בעמוד `/donate`, מתחת לכפתור "Donate now" הקיים, יתווסף מתחם "Or pay with" עם כפתור PayPal רשמי. הזרימה:

1. בוחרים מטבע (ILS / USD), מצב (חד-פעמי / חודשי), סכום, ומזינים שם + אימייל (אופציונלי).
2. לוחצים על כפתור PayPal → נפתח חלון PayPal עם הסכום שנבחר.
3. אחרי אישור תשלום → הפניה ל-`/donate/thank-you` (אותו דף תודה כמו ב-Stripe).
4. במקביל, PayPal שולחים Webhook לשרת → התרומה נשמרת בטבלת `donations` ומגיעה ל-`/admin/donations`.

## פרטים טכניים

### תלויות חדשות
- `@paypal/react-paypal-js` — קומפוננטה רשמית של PayPal ל-React.

### Edge Functions חדשות
- `create-paypal-order` — חד-פעמי: יוצר Order ב-PayPal API ומחזיר `orderID`.
- `capture-paypal-order` — חד-פעמי: מאשר את התשלום אחרי שהמשתמש אישר ב-PayPal, ושומר רשומה ב-`donations`.
- `create-paypal-subscription` — חודשי: יוצר Subscription מבוסס Plan קיים ב-PayPal.
- `paypal-webhook` — מקבל אירועים: `PAYMENT.CAPTURE.COMPLETED`, `BILLING.SUBSCRIPTION.ACTIVATED/CANCELLED/SUSPENDED`. שומר/מעדכן ב-`donations` באופן idempotent.

כל הפונקציות עם `verify_jwt = false` (גישה ציבורית מהדפדפן והוובהוק).

### שינויי DB (migration קלה)
טבלת `donations` הקיימת תקבל עמודות חדשות לצד עמוד