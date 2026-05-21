## תוכנית: ניתוק Stripe מהפרויקט

### מה יוסר
- **דף תרומות** (`src/pages/Donate.tsx`) — הטופס יוחלף ב-placeholder זמני "תרומות יחזרו בקרוב" (או נסיר את הראוט לגמרי)
- **דף ניהול תרומה** (`src/pages/DonateManage.tsx`) — יוסר
- **דף תודה** (`src/pages/DonateThankYou.tsx`) — יוסר
- **באנר מצב בדיקה** (`src/components/PaymentTestModeBanner.tsx`) — יוסר
- **Stripe client utility** (`src/lib/stripe.ts`) — יוסר
- **Edge functions**: `create-donation-checkout`, `create-portal-session`, `payments-webhook` — יימחקו
- **Shared utility**: `supabase/functions/_shared/stripe.ts` — יוסר
- **חבילות npm**: `@stripe/stripe-js`, `@stripe/react-stripe-js`
- **רישומים ב-`supabase/config.toml`** עבור פונקציות התשלום
- **קישורים לתרומה** בניווט/פוטר (אם קיימים) — יוסרו או יוחלפו ב"בקרוב"
- **`AdminDonations.tsx`** — נשאיר או נסיר? (ראה שאלה למטה)

### מה יישאר
- **טבלת `donations` בדאטהבייס** — לא נמחק כדי לשמור היסטוריה. אם תרצה למחוק, נוסיף migration.
- **הסודות** `STRIPE_SANDBOX_API_KEY` ו-`PAYMENTS_SANDBOX_WEBHOOK_SECRET` יישארו ב-Lovable Cloud. אפשר למחוק ידנית מאוחר יותר.

### שלב הבא (לא בתוכנית הזו)
כשתרצה לחבר PayPal — נעשה את זה במשימה נפרדת. PayPal אינו מובנה ב-Lovable, אז זה ידרוש חיבור BYOK עם מפתחות PayPal (Client ID + Secret) ובניית edge functions ייעודיות.

### שאלה אחת לפני שאתחיל
מה לעשות עם דף `/donate`?
1. להסיר את הראוט לחלוטין (404)
2. להשאיר דף עם הודעה "תרומות יחזרו בקרוב דרך PayPal"

וגם — האם להסיר את עמוד ניהול התרומות בפאנל אדמין (`AdminDonations.tsx`) או להשאיר כדי לראות היסטוריה?
