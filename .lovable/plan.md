## המטרה

ליצור מקור-אמת אחד לכל הכתבות ("בנק כתבות"), כך שכל כתבה תופיע גם בספריית הכתבות (`/articles`) וגם, אם משויכת לקטגוריה (770 / Moshiach & Geulah / Seven Noahide Laws), בדף הקטגוריה — באותו עיצוב כרטיס ובאותו עיצוב דף-קריאה. אין עוד "כתבות נושא" נפרדות.

## הבעיות הקיימות

1. יש שני זרמים מקבילים של כתבות:
   - "כתבות ספריה" ב־`src/data/articles.tsx` שמופיעות ב־`/articles` ובדף `/articles/:id` (קומפוננטת `ArticleView`).
   - "כתבות נושא" ב־`src/data/topics.ts` שמופיעות בדפי הקטגוריה ובדף `/articles/:topic/:id` (קומפוננטת `Article`).
2. אותה כתבה (למשל *Science and the Coming of Moshiach*) מוגדרת פעמיים בשני המקומות, ופותחת מסכים שונים בעיצובים שונים.
3. דף Moshiach & Geulah מציג רק כתבה אחת, ודף Geulah ריק לגמרי, למרות שבספריה יש כתבות שמסומנות `Geulah & Moshiach`.
4. כתבות חדשות שנוספות מה־CMS (`cms_articles`) נכנסות עם שיוך `topic_slug`, אבל הן לא משתלבות באותו אופן עם הכתבות הסטטיות, כך שהעיצוב והרשימה לא עקביים בין הדפים.

## הפתרון

### 1. בנק כתבות מאוחד

מקור-האמת הלוגי יהיה איחוד של:
- כתבות סטטיות מ־`src/data/articles.tsx` (קיימות כיום).
- כתבות CMS מ־`cms_articles` במצב `published` (מנוהלות דרך `/admin/articles`).

נוסיף לכל כתבה סטטית שדה אופציונלי `topicSlug` (`"770" | "moshiach" | "seven-laws"`) שמשייך אותה לדף קטגוריה. הכתבות הקיימות ימופו לפי הקטגוריה שלהן:
- *Science and the Coming of Moshiach*, *Our Evolving Universe* → `moshiach`
- *The Source of Happiness* → `seven-laws`
- *Temple in Exile* (כיום רק ב־`topics.ts`) → יועבר ל־`articles.tsx` עם `topicSlug: "770"`
- *Does Science Contradict the Torah?*, *The L-rd Shall Be One…* → ללא `topicSlug` (ספריה בלבד)

### 2. רכיב כרטיס משותף

ניצור `ArticleCard` יחיד שבו ישתמשו גם `Articles.tsx` וגם `TopicPage.tsx`, כך שכל כרטיס נראה זהה בכל מקום.

### 3. דף כתבה אחד בלבד

- מסירים את המסלול `/articles/:topic/:id` ואת הקומפוננטה `Article.tsx`.
- כל הקישורים (כולל מדפי קטגוריה) יפנו ל־`/articles/:slug`.
- `ArticleView` ימשיך לתמוך גם בכתבה סטטית וגם בכתבת CMS — וזה הופך לעיצוב היחיד של דף קריאה.
- בדף הקריאה כפתור "Back" יחזיר לדף הקטגוריה אם הגענו ממנה (לפי `topicSlug` של הכתבה), אחרת לספריה.

### 4. דפי קטגוריה כ"חלון" אל הבנק

`TopicPage` יציג את כל הכתבות מהבנק (סטטיות + CMS) שאצלן `topicSlug === <הסלאג של הדף>`, ממוין לפי תאריך פרסום יורד. הכותרת והאינטרו של הקטגוריה נשארים כפי שהם. אם אין כתבות, יוצג רק האינטרו (כמו היום).

### 5. ניקוי

- מוחקים את מערך `articles` בתוך `topics.ts` ואת `TopicArticle` (כי כל הכתבות עוברות לבנק).
- מסירים את הקריאה `getArticle` ואת הימפורטים שכבר לא בשימוש.
- מוחקים `src/pages/Article.tsx` ואת המסלול שלו ב־`App.tsx`.

## פרטים טכניים

קבצים שייגעו:

```text
src/data/articles.tsx        + שדה topicSlug, הוספת "Temple in Exile"
src/data/topics.ts            – הסרת מערך articles והטיפוס TopicArticle
src/components/TopicPage.tsx  – שואב מהבנק לפי topicSlug, משתמש ב-ArticleCard
src/components/ArticleCard.tsx (חדש) – כרטיס משותף
src/pages/Articles.tsx        – משתמש ב-ArticleCard
src/pages/ArticleView.tsx     – Back חכם לפי topicSlug
src/pages/Article.tsx         – נמחק
src/App.tsx                   – הסרת המסלול /articles/:topic/:id
src/hooks/use-published-articles.ts – ללא שינוי לוגי (כבר מחזיר topic_slug)
```

אין שינויי DB. CMS ממשיך לעבוד בדיוק כמו היום: עורך שמסמן `topic_slug` מקבל אוטומטית הופעה גם בספריה וגם בדף הקטגוריה.

## מה לא משתנה

- זרימת CMS (טיוטה → ממתין לאישור → פרסום) ודף הניהול.
- העיצוב של דפי הקטגוריה עצמם (כותרת, אינטרו, hero).
- מבנה ה־URL לכתבה: `/articles/:slug`.
