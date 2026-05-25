## הוספת תווית "סוג תוכן" למאמרי CMS

תווית משנית לכל מאמר ב-CMS (בלוג / מאמר / סיפור), עם סרגל סינון נוסף בעמוד Articles.

### 1. מסד נתונים
הוספת עמודה `content_type` לטבלת `cms_articles`:
- ערכים אפשריים: `blog`, `article`, `story` (טקסט עם CHECK).
- ברירת מחדל: `article`.
- ולידציה ב-trigger `validate_cms_article` שתאשר רק ערכים מורשים — כך שקל יהיה להוסיף סוגים בעתיד.

### 2. שכבת קוד משותפת
- `src/lib/cms-articles.ts`: הוספת `content_type` ל-`CmsArticle`, רשימת `CONTENT_TYPES` עם תוויות דו-לשוניות:
  - `blog` → "Blog / בלוג"
  - `article` → "Article / מאמר"
  - `story` → "Story / סיפור"
- `src/hooks/use-all-articles.ts`: העברת `contentType` ל-`AllArticleItem`. למאמרים סטטיים — `undefined` (לא ייכללו בסינון לפי סוג).
- `src/components/ArticleCard.tsx`: הצגת התווית בכרטיס (chip קטן בצבע gold, ליד הקטגוריה).

### 3. עמוד Articles (`src/pages/Articles.tsx`)
- שמירה על סרגל הקטגוריות הקיים.
- הוספת סרגל שני מתחתיו עם: All / Blog / Article / Story (תוויות דו-לשוניות).
- הסינון הוא חיתוך: קטגוריה ∩ סוג תוכן.
- אם הסוג ≠ All, מאמרים סטטיים (ללא `contentType`) לא יוצגו.

### 4. אדמין (`src/pages/AdminArticleEdit.tsx`)
- הוספת שדה Select לבחירת `content_type` בטופס העריכה/יצירה, עם ברירת מחדל `article`.

### 5. אדמין רשימה (`src/pages/AdminArticles.tsx`)
- הוספת עמודה קטנה "Type" בטבלה כדי שהאדמין יראה את הסיווג במבט.

### הרחבה עתידית
הוספת סוגים נוספים = עדכון ה-CHECK במסד + הוספה למער