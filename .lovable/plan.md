
# תוכנית: הוספת עברית כשפה שנייה לאתר

## גישה
שימוש ב-**i18next + react-i18next** - הסטנדרט בתעשייה, תמיכה מובנית ב-RTL, גילוי שפה אוטומטי מהדפדפן, ושמירה ב-localStorage.

## שלב 1: תשתית i18n

1. התקנת חבילות: `i18next`, `react-i18next`, `i18next-browser-languagedetector`.
2. יצירת `src/i18n/index.ts` - אתחול עם שתי שפות (`en`, `he`), זיהוי אוטומטי, fallback לאנגלית.
3. יצירת `src/i18n/locales/en.json` ו-`src/i18n/locales/he.json` עם namespaces:
   - `common` - כפתורים, תוויות UI כלליות (Donate, Read more, Subscribe...)
   - `nav` - תפריט הניווט
   - `home` - דף הבית (A DIVINE..., הסקציות, ה-CTA)
   - `rebbe`, `moshiach`, `770`, `igrot`, `sevenLaws`, `articles`, `about`, `contact`, `donate`, `community` - לפי דף
   - `footer`, `newsletter`
4. ייבוא `./i18n` ב-`src/main.tsx` כדי שיאותחל לפני האפליקציה.

## שלב 2: ניהול כיוון (RTL)

1. הוספת hook `useEffect` ב-`App.tsx` שמעדכן את `<html dir>` ו-`<html lang>` בכל שינוי שפה (`he` → `rtl`, `en` → `ltr`).
2. הוספת תוסף `tailwindcss-rtl` (או שימוש ב-logical properties `ms-/me-/ps-/pe-/start-/end-` כשצריך).
3. ביקורת על קומפוננטות מרכזיות לוודא שאין `text-left`/`ml-`/`mr-` הארדקודד שיישברו ב-RTL - החלפה ב-`text-start`/`ms-`/`me-`.
4. הוספת פונט עברי איכותי (Heebo / Noto Serif Hebrew / Frank Ruhl Libre) לכותרות ולגוף הטקסט, עם הפעלה אוטומטית כש-`lang="he"`.

## שלב 3: כפתור שינוי שפה

קומפוננטה חדשה `src/components/LanguageToggle.tsx`:
- אייקון `Languages` מ-lucide-react + תווית `EN`/`עב`.
- לחיצה מחליפה בין השפות, שומר ב-localStorage (דרך i18next-browser-languagedetector).
- שילוב ב-`Header.tsx` משמאל ל-Donate (גם בדסקטופ וגם בתפריט המובייל).

## שלב 4: תרגום התוכן

החלפת מחרוזות hardcoded ב-`t('key')` בקבצים:
- `Header.tsx`, `Footer.tsx`, `NewsletterSignup.tsx`, `NewsletterPopup.tsx`
- כל דפי `src/pages/*.tsx` הציבוריים (Index, TheRebbe, Messiah, SevenSeventy, IgrotKodesh, SevenLaws, NoahideLawsExpanded, Articles, About, Contact, Donate, CommunityJoin, Auth, ResetPassword, Unsubscribe, NotFound, ArticleView, ContactThankYou, NoahideLessonPage)
- קומפוננטות שיתופיות עם טקסט (ArticleCard, CommunityMembersCounter, ShareButtons, וכו')
- **לא נתרגם**: דפי Admin (פנימי), טקסטים שמגיעים מהDB (כתבות/newsletter - אלו תוכן של המשתמש)

## שלב 5: SEO לשפות

1. עדכון `Seo.tsx` להחזיר `<html lang>` נכון ו-`<link rel="alternate" hreflang>` עבור שתי השפות.
2. ה-meta title/description יבואו דרך `t()` כך שמשתנים לפי השפה.

## פרטים טכניים

- **חבילות חדשות**: `i18next`, `react-i18next`, `i18next-browser-languagedetector`, `tailwindcss-rtl` (אופציונלי).
- **תוכן מ-DB (כתבות)**: בשלב זה יישאר באנגלית. אם תרצה בעתיד תרגום מאמרים - נוסיף עמודות `title_he`, `excerpt_he`, `content_he` ל-`articles`.
- **פונט עברי**: טעינה מ-Google Fonts ב-`index.html`, החלה דרך CSS variable כש-`html[lang="he"]`.
- **גודל**: ~30KB gzipped נוספים לבאנדל הראשי.

## מחוץ לסקופ (לעדכון עתידי)

- תרגום תוכן הכתבות/הניוזלטרים בDB.
- תרגום מיילים טרנזקציונליים (welcome, contact confirmation וכו').
- שפות נוספות (ספרדית, רוסית, צרפתית) - הארכיטקטורה כבר תתמוך, רק להוסיף קובץ JSON.

## אישור

מאשר? אתחיל מהקמת התשתית + הכפתור + תרגום ההדר/פוטר/דף הבית כקפיצה ראשונה, ואז אעבור דף-דף.
