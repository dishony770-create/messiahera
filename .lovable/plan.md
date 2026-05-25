## החלפת הפונטים של האתר

החלפת זוג הפונטים הקיים (Geist + Inter) ל-**DM Serif Display** לכותרות ו-**Fira Sans** לטקסט גוף — שילוב מכובד, נוכח ודרמטי לכותרות, עם גוף נקי ומודרני שקריא מאוד.

### עברית
- כותרות בעברית: **Frank Ruhl Libre** נשאר (מקבילה עברית הכי קרובה ל-DM Serif Display ברוח).
- טקסט גוף בעברית: **Heebo** נשאר (הכי משלים ל-Fira Sans).

### קבצים שישתנו

1. **`index.html`** — להחליף את ה-`<link>` של Google Fonts כך שיטען `DM Serif Display` + `Fira Sans` (במקום Geist + Inter, נשמור על Heebo + Frank Ruhl Libre + Italianno + Geist Mono לקוד). גם להחליף את ה-preload של ה-woff2 הקריטי לקובץ של Fira Sans.
2. **`src/index.css`** — לעדכן את ה-utilities:
   - `.font-serif` → `'DM Serif Display', Georgia, serif`
   - `.font-sans` → `'Fira Sans', system-ui, sans-serif`
   - `.drop-cap::first-letter` → `'DM Serif Display'`
3. **`tailwind.config.ts`** — לעדכן `fontFamily.serif` ל-`DM Serif Display` ו-`fontFamily.sans` ל-`Fira Sans`.

### מה לא משתנה
- כל הצבעים, ה-spacing, ה-layout, וה-animations נשארים בדיוק כמו שהם.
- בלוקי `html[lang="he"]` / `html[dir="rtl"]` ב-CSS ממשיכים לכפות Frank Ruhl Libre + Heebo, כך שצד העברית לא נפגע.
- שום שינוי בקומפוננטות עצמן — הכל דרך design tokens.

### תוצאה צפויה
כותרות מקבלות נוכחות הרבה יותר חזקה ו"מלכותית" (DM Serif Display עם הניגודיות הגבוהה שלו), בעוד שגוף הטקסט נשאר ברור, מודרני ונעים לקריאה (Fira Sans).