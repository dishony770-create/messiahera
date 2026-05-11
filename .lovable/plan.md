# תוכנית: דף תרומות מאובטח – שלב אחר שלב

המטרה: לקבל תרומות חד-פעמיות וחודשיות בצורה מאובטחת, ללא אחסון פרטי כרטיס אשראי באתר, עם קבלות ומעקב בסיסי.

## ארכיטקטורה (קצרה)

```text
משתמש → דף /donate → Edge Function (create-checkout)
                          ↓
                        Stripe Checkout (מאובטח, PCI)
                          ↓
                  Webhook → DB (טבלת donations)
                          ↓
                    דף /donate/success
```

כל פרטי התשלום מוקלדים בעמוד של Stripe – האתר שלנו לא נוגע במספרי כרטיס. זה הסטנדרט המאובטח ביותר.

## שלבים

### שלב 1 – הפעלת Lovable Cloud
תשתית בק-אנד (DB, Edge Functions, Secrets) – חובה לתשלומים. אאשר איתך לפני ההפעלה.

### שלב 2 – הפעלת Stripe Payments המובנה של Lovable
ללא צורך בחשבון Stripe מראש או במפתחות API. נקבל סביבת test מיידית לבדיקות, ואחר כך תאשר את החשבון ל-live.

### שלב 3 – יצירת מוצרי תרומה
- תרומה חד-פעמית בסכום חופשי (custom amount)
- סכומים מוגדרים מראש: $18 / $36 / $72 / $180
- אופציה לתרומה חודשית חוזרת

### שלב 4 – טבלת donations ב-DB
שמירת רשומה לכל תרומה: סכום, מטבע, סטטוס, אימייל תורם, תאריך, session_id.
RLS: רק admin יכול לקרוא; insert רק מה-webhook (service role).

### שלב 5 – דף /donate
- בחירת סכום + סוג (חד-פעמי/חודשי)
- שדה אימייל
- כפתור "Donate Securely" → קורא ל-Edge Function שיוצר Checkout Session ומפנה ל-Stripe
- אזורי trust: "Secured by Stripe", "256-bit SSL", הסבר על ניכוי מס (אם רלוונטי)
- נגישות מלאה + SEO תואם לשאר האתר

### שלב 6 – Edge Functions
- `create-donation-checkout` – יוצר Checkout Session (CORS, ולידציית zod על סכום ואימייל)
- `stripe-webhook` – מאמת חתימה, רושם תרומה ב-DB
- `verify-donation` – מאפשר לדף ההצלחה לאמת שהתשלום עבר

### שלב 7 – דפי /donate/success ו-/donate/cancel
אישור ויזואלי, הודעה שקבלה תישלח באימייל.

### שלב 8 – בדיקות במצב test
כרטיסי בדיקה של Stripe (4242…). נוודא: תשלום מוצלח, נכשל, חודשי, webhook נרשם, רשומה ב-DB.

### שלב 9 – מעבר ל-live
אימות חשבון Stripe ב-onboarding שלהם.

## אבטחה (מובנה בתוכנית)
- אין אחסון כרטיסי אשראי – הכל ב-Stripe (PCI-DSS Level 1)
- Webhook עם אימות חתימה
- ולידציית קלט עם zod (סכום מינ'/מקס', אימייל תקין)
- RLS על טבלת donations
- Secrets (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET) ב-Cloud, לא בקוד
- HTTPS בלבד, CORS מוגדר נכון

## מה אני צריך ממך עכשיו
אישור להתחיל **שלב 1: הפעלת Lovable Cloud**. אחרי שהיא פעילה, אריץ בדיקת התאמה ונמשיך ל-Stripe.
