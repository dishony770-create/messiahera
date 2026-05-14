## הבעיה

בצילום המסך נראה שב-Desktop פריטי הניווט בכותרת העליונה (THE REBBE, MOSHIACH & ERA OF REDEMPTION, LETTER FROM THE REBBE, 7 NOAHIDE LAWS) נשברים לשתי שורות. הסיבה:

1. ה-Header מציג 9 פריטי ניווט + לוגו + תגית "· THE REDEMPTION" + כפתור Donate — צפוף מדי לרוחב טיפוסי של לפטופ.
2. ה-breakpoint למצב מובייל הוא `md` (768px), אז בין ~768px ל-~1280px הניווט המלא מנסה להיכנס בכוח ונשבר.
3. כמה תוויות ארוכות במיוחד ("MOSHIACH & ERA OF REDEMPTION", "LETTER FROM THE REBBE", "7 NOAHIDE LAWS") עוטפות לשתי שורות בתוך כל פריט.

## הפתרון המוצע

עריכה ממוקדת ב-`src/components/layout/Header.tsx` בלבד (ללא שינוי לוגיקה):

### 1. למנוע שבירת שורה בתוך פריט ניווט
להוסיף `whitespace-nowrap` לקלאס של כל `NavLink` בדסקטופ, כך שכל תווית תישאר בשורה אחת.

### 2. לקצר תוויות ארוכות בדסקטופ
- `Moshiach & Era of Redemption` → `Moshiach`
- `Letter from the Rebbe` → `Letter from Rebbe` (או `Igrot Kodesh`)
- `7 Noahide Laws` נשאר.
התוויות הארוכות יוצגו עדיין במלואן בתפריט המובייל.

### 3. לדחות את מעבר הדסקטופ ל-`lg` במקום `md`
שינוי `hidden md:flex` ל-`hidden lg:flex` בניווט הדסקטופ, ובהתאם `md:hidden` בכפתור ההמבורגר → `lg:hidden`. כך בטאבלט/לפטופ צר יוצג תפריט המבורגר במקום ניווט שבור.

### 4. להסתיר את התגית "· THE REDEMPTION" עד `xl`
שינוי `md:inline` ל-`xl:inline` בתגית הצמודה ללוגו, כדי לפנות עוד מקום בלפטופ.

### 5. צמצום מרווחים
`gap-7` → `gap-5` בניווט הדסקטופ ו-`px-5` → `px-4` בכפתור Donate, להפחתת לחץ אופקי.

## קבצים שישתנו

- `src/components/layout/Header.tsx` — שינויי קלאסים ותוויות בלבד.

## שאלה אחת לפני יישום

האם להשאיר `Letter from Rebbe` או להחליף ל-`Igrot Kodesh` (השם המקורי, יותר קצר ויותר מדויק)?