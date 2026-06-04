# שיפור קריאות וטיפוגרפיה באתר

המטרה: להפוך את כל הטקסטים באתר לקריאים, בולטים, נעימים לעין — עם כותרות מודגשות יותר, אותיות גדולות יותר, ומרווחים נדיבים.

## עקרונות העיצוב

1. **גודל אותיות (Font size)** — להגדיל את גודל ברירת המחדל של גוף הטקסט מ-16px ל-17-18px, ובמובייל לשמור על מינימום 16px לקריאות נוחה.
2. **מרווח שורות (Line-height)** — להגדיל ל-1.75-1.85 בפסקאות טקסט ארוכות (כיום ~1.5-1.7).
3. **מרווח בין אותיות (Letter-spacing)** — מעט יותר רווח לטקסט עברי (`tracking-wide` בגוף, `tracking-tight` נשמר לכותרות).
4. **כותרות בולטות יותר** — הגדלת H1/H2/H3, משקל פונט כבד יותר, מרווח עליון/תחתון נדיב, וקו זהב דקורטיבי מתחת לכותרות מרכזיות (תבנית קיימת `.gold-divider`).
5. **רווחים סביב סקציות** — הגדלת ה-padding האנכי של סקציות (`py-20` → `py-24/28`), הגדלת מרווחים בין פסקאות (`mt-4` → `mt-6`).
6. **רוחב שורה אופטימלי** — הגבלת רוחב טקסט ל-`max-w-2xl`/`max-w-prose` לקריאות מיטבית (65-75 תווים בשורה).
7. **ניגודיות** — חיזוק צבע הטקסט מ-`text-foreground/80` ל-`text-foreground/90` כדי לשפר ניגודיות.

## קבצים שישתנו

### 1. `src/index.css` — שכבת base גלובלית
- הגדלת `body { font-size: 17px; line-height: 1.75 }` (18px ב-md+).
- חיזוק כותרות: `h1 { font-size: clamp(2.5rem, 5vw, 4rem); line-height: 1.15 }`, `h2 { clamp(2rem, 4vw, 3rem) }`, `h3 { clamp(1.5rem, 3vw, 2rem) }`, כולם עם `font-weight: 800` ו-`margin-bottom` נדיב.
- הוספת utility `.prose-readable` לפסקאות ארוכות: `font-size: 1.125rem; line-height: 1.85; letter-spacing: 0.01em`.
- ל-RTL/עברית — הוספת `letter-spacing: 0.015em` לגוף הטקסט.
- שדרוג `.drop-cap` — אות פתיחה גדולה ובולטת יותר.

### 2. `tailwind.config.ts` — סקאלת טיפוגרפיה
- הוספת preset `fontSize` מורחב עם line-height מובנה לכל גודל (למשל `text-lg` → 1.125rem/1.8).
- הוספת spacing tokens חדשים אם נדרש.

### 3. דפי תוכן מרכזיים — החלת הסקאלה החדשה
- `src/pages/About.tsx`
- `src/pages/Messiah.tsx`
- `src/pages/TheRebbe.tsx`
- `src/pages/SevenLaws.tsx`
- `src/pages/SevenSeventy.tsx`
- `src/pages/IgrotKodesh.tsx`
- `src/pages/NoahideLawsExpanded.tsx`, `NoahideLessonPage.tsx`
- `src/pages/Articles.tsx`, `ArticleView.tsx`
- `src/pages/Index.tsx` (דף הבית)

שינויים אופייניים לכל דף:
- `text-lg` → `text-xl`, `text-base` → `text-lg` בפסקאות.
- `space-y-6/8` → `space-y-10/12` בין בלוקי תוכן.
- `py-20` → `py-24 md:py-32` לסקציות.
- כותרות H2 — הוספת `text-4xl md:text-5xl font-extrabold` עם `mb-6` ו-`gold-divider` תחתיו.
- `text-foreground/80` → `text-foreground/90`.
- עטיפת פסקאות ארוכות ב-`max-w-2xl mx-auto`.

### 4. קומפוננטות משותפות
- `src/components/Markdown.tsx` — שדרוג ה-prose styles (גודל אותיות, מרווח שורות, מרווחים בין כותרות).
- `src/components/ArticleCard.tsx`, `ArticleListCard.tsx` — הגדלת כותרת הכרטיס וטקסט תיאור.
- `src/components/layout/Header.tsx` — וידוא שגודל פריטי התפריט נשאר נוח (לא לפגוע בשינויים הקודמים).
- `src/components/layout/Footer.tsx` — הגדלת טקסט פוטר מ-`text-sm` ל-`text-base`.

## פרטים טכניים

- כל הצבעים נשארים semantic tokens (HSL מ-`index.css`) — אין שינוי בפלטה.
- כל השינויים responsive: גדלים גדולים ב-desktop, מותאמים במובייל דרך מודיפיירים של Tailwind (`md:`, `lg:`).
- שמירה על `prefers-reduced-motion` ועל קריאות RTL/LTR.
- אין שינוי בלוגיקה, נתונים, או backend — שינויי CSS/Tailwind בלבד.

## מה לא נכלל

- אין שינוי בצבעי הפלטה (burgundy/gold/navy נשמרים).
- אין שינוי בפונטים עצמם (DM Serif Display + Fira Sans + Frank Ruhl Libre + Heebo נשמרים).
- אין שינוי במבנה הניווט/תפריט.
- אין שינוי בקומפוננטות admin (לא רלוונטי למשתמש קצה).

## תוצאה צפויה

טקסט גדול ב-~12-15%, כותרות בולטות ומודגשות יותר, מרווחים אווריריים יותר בין פסקאות וסקציות, וחווית קריאה נוחה במיוחד עבור פסקאות ארוכות בעברית ובאנגלית.
