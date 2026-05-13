## הוספת אגרות קודש לאתר

### 1. עמוד חדש `/igrot-kodesh`
קובץ חדש: `src/pages/IgrotKodesh.tsx`
- Hero עם כותרת "Igrot Kodesh — Letters of Holiness"
- הסבר על המנהג: מה זה אגרות קודש, איך הרבי ענה לאלפי אנשים דרך מכתבים, ואיך גם היום שואלים את הרבי שאלות ומקבלים תשובה דרך פתיחה אקראית של ספרי האגרות
- שלבים מוצעים: 1) הכן עצמך 2) כתוב מכתב לרבי 3) הכנס לתוך ספר האגרות 4) קרא את התשובה
- כפתור CTA בולט "Write to the Rebbe →" שמפנה ל-`https://www.igrot.com/english/` (target=_blank, rel=noopener)
- קומפוננטות `Seo` עם title/description/JSON-LD
- שימוש בעיצוב הקיים (gold-divider, btn-royal, font-serif, data-reveal)

### 2. רישום הראוט
קובץ: `src/App.tsx`
- הוספת `<Route path="/igrot-kodesh" element={<IgrotKodesh />} />`

### 3. ניווט
קובץ: `src/components/layout/Header.tsx`
- הוספת פריט ניווט "Igrot Kodesh" אחרי "770"

קובץ: `src/components/layout/Footer.tsx`
- הוספת קישור "Igrot Kodesh" ברשימת Explore

### 4. סקשן בעמוד הבית
קובץ: `src/pages/Index.tsx`
- הוספת סקשן חדש (אחרי סקשן רלוונטי קיים — לבחון מיקום מתאים מול ה-flow): כותרת קצרה + פסקת הסבר תמציתית + שני כפתורים: "Learn More" → `/igrot-kodesh`, "Write to the Rebbe" → `https://www.igrot.com/english/`

### פרטים טכניים
- הקישור החיצוני: `https://www.igrot.com/english/` עם `target="_blank"` ו-`rel="noopener noreferrer"`
- אין שינויים ב-backend/DB — קישור חיצוני בלבד
- שימוש בטוקנים סמנטיים מ-`index.css` בלבד (text-accent, btn-royal, font-serif, gold-divider וכד')
- SEO: title <60 תווים, description <160 תווים, H1 יחיד, JSON-LD מסוג WebPage
