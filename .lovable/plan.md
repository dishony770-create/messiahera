
# תוכנית: דף נחיתה לקמפיין "7 Noahide Laws"

יצירת דף נחיתה אנגלי ממוקד-המרה לקמפיינים בתשלום (Google Ads / Meta), נפרד מהאתר הראשי, עם מעקב GA4 מלא.

## מה ייבנה

### 1. דף נחיתה חדש: `/join` (route ייעודי)
- ללא header/footer של האתר הראשי — דף "סגור" כדי למקסם המרה
- Hero ויזואלי חזק עם וידאו/תמונת רקע, כותרת אנגלית בולטת, ו-CTA יחיד גדול: "Join the Global Community"
- סקציות:
  1. **Hero** — H1, sub-headline, CTA ראשי, social proof (מונה חברי קהילה קיים)
  2. **What are the 7 Laws** — גריד 7 כרטיסיות קצרות (שואב מ-`src/data/noahideExpanded.ts`)
  3. **Why now** — 3 בולטים על עידן הגאולה
  4. **Testimonials / quote מהרבי**
  5. **FAQ** — 4-5 שאלות (FAQPage JSON-LD ל-SEO בונוס)
  6. **CTA סופי** → טופס הצטרפות (משתמש בקומפוננטות קיימות מ-`CommunityJoin.tsx`)
- עיצוב: עוקב אחר ה-design tokens הקיימים (זהב/שחור הנוכחי), Frank Ruhl Libre לכותרות
- רספונסיבי מלא, אופטימיזציית LCP (תמונה preloaded, אנגלית בלבד)

### 2. תשתית מעקב GA4
- הוספת תג GA4 ב-`index.html` (gtag.js)
- שליחת אירועים: `page_view`, `cta_click`, `form_submit`, `scroll_depth`
- פרמטר `utm_source/medium/campaign` נשמר אוטומטית
- שדה Measurement ID יישמר ב-Supabase secrets, יוזרק בזמן build

### 3. SEO + Open Graph לדף הקמפיין
- `<Seo>` ייעודי: title, description, canonical=`/join`, OG image ייעודית
- JSON-LD מסוג FAQPage
- הוספה ל-`sitemap.xml`

### 4. תמונת OG ייעודית לקמפיין (1200x630)
- תיוצר עם imagegen — תמונה אחת חזקה עם הכותרת באנגלית

## פרטים טכניים

- **route חדש**: הוספה ב-`src/App.tsx` של `<Route path="/join" element={<CampaignLanding />} />` (ללא `Layout`)
- **קומפוננטה**: `src/pages/CampaignLanding.tsx` — single-file, lazy-loaded
- **טופס**: שימוש חוזר ב-edge function `submit-community-membership` הקיים
- **GA4**: סקריפט inline ב-`index.html` עם placeholder ID; הזרקת ה-ID האמיתי דרך `import.meta.env.VITE_GA_MEASUREMENT_ID`
- **לא נדרשות מיגרציות DB** — הטופס משתמש בתשתית הקהילה הקיימת

## מה אצטרך ממך לפני שאתחיל לבנות

1. **GA4 Measurement ID** (פורמט `G-XXXXXXXXXX`) — אם אין לך, הסבר קצר איך לפתוח חשבון
2. **טקסט headline ראשי** — אישור על הצעה כמו "Discover Your Place in G-d's Plan for Humanity" או טקסט מועדף
3. **URL הקמפיין שתרצה לפרסם** — האם `messiahera.com/join` או דומיין חדש?

לאחר שתאשר את התוכנית, אבקש את ה-Measurement ID ונתחיל לבנות.
