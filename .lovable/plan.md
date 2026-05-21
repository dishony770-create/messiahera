## המטרה
החלפת הפונטים באתר ל-stack מודרני בסגנון Vercel/לינארי:
- **כותרות (H1-H6 + `.font-serif`)**: Geist Sans (במקום Cormorant Garamond)
- **טקסט גוף (`body` + `.font-sans`)**: Inter (כבר קיים, נשמר)
- **מספרים/נתונים/קוד (`.font-mono`)**: Geist Mono (חדש)

## איפה משנים

### 1. `index.html` — טעינת הפונטים
- מסיר את ה-`preload` של Cormorant Garamond.
- מחליף את ה-`<link>` של Google Fonts כך שיטען: `Geist:wght@400;500;600;700;800;900`, `Geist+Mono:wght@400;500;600`, ו-`Inter:wght@300;400;500;600;700` (נשמר). שומר על `Pinyon Script` ו-`Italianno` אם משמשים את הלוגו.
- מוסיף `preload` ל-Geist (woff2) כדי שלא יהיה FOUT בכותרת הראשית.

### 2. `tailwind.config.ts`
```ts
fontFamily: {
  serif: ['Geist', 'system-ui', 'sans-serif'],  // נשאר השם 'serif' כדי לא לשבור את h1-h6 ב-CSS
  sans: ['Inter', 'system-ui', 'sans-serif'],
  mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
}
```
**הערה:** משאיר את המפתח `serif` עם value של Geist Sans כדי שכל הקוד הקיים שמשתמש ב-`font-serif` (h1-h6 ב-`@layer base`, וקומפוננטים שונים) ימשיך לעבוד בלי לגעת בו. זה החלפה פנימית.

### 3. `src/index.css`
- שורות 168-172: עדכון ה-utility classes:
  - `.font-serif { font-family: 'Geist', system-ui, sans-serif; }`
  - `.font-sans` נשאר Inter.
- שורות 134: `h1-h6` ימשיכו `@apply font-serif` — אבל עכשיו זה Geist.
- שורה 243 (drop-cap): שינוי ל-Geist עם `font-weight: 800`.

### 4. כותרות — משקל ברירת מחדל
מאחר ש-Geist נראה הכי טוב ב-bold/extrabold לכותרות, אוסיף `@apply font-bold` ל-`h1-h6` (במקום המראה הסריפי הדק שמתאים ל-Cormorant). אם הכותרות במקומות ספציפיים כבר מגדירות `font-bold`, זה לא ישנה אותן.

## מה לא משתנה
- צבעים, layouts, ספייסינג, תמונות, ריווח אותיות
- שמות הקלאסים — `font-serif` יישאר אבל יציג Geist
- לוגו (אם משתמש ב-Pinyon Script — נשמר)

## בדיקה אחרי
מעבר על: hero בדף הבית, כותרות מאמרים, כפתורי CTA, footer, ו