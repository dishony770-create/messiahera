## מטרה

1. ניהול סוג התוכן (blog/article/story) נשאר רק באדמין — כפי שכבר קיים (Select + עמודת Type ברשימה). אין שינוי שם.
2. התווית תופיע בכל מקום בו המאמר מוצג.
3. התווית תוצג בשפה אחת בלבד — לפי שפת האתר הנוכחית (`i18n.language`): אנגלית באנגלית, עברית בעברית.

## שינויים

### 1. `src/lib/cms-articles.ts`
- להחליף את `CONTENT_TYPES`/`CONTENT_TYPE_LABEL` הדו-לשוניים במבנה עם תוויות נפרדות לכל שפה:
  ```
  CONTENT_TYPE_LABELS = {
    blog:    { en: "Blog",    he: "בלוג" },
    article: { en: "Article", he: "מאמר" },
    story:   { en: "Story",   he: "סיפור" },
  }
  ```
- פונקציית עזר `getContentTypeLabel(type, lang)` שמחזירה את התווית הנכונה.

### 2. הצגה — חד-לשונית לפי `i18n.language`
- **`src/components/ArticleCard.tsx`** — להשתמש ב-`useTranslation()` ולקבל `i18n.language`, להציג רק תווית אחת.
- **`src/components/ArticleListCard.tsx`** — להוסיף את ה-chip ליד הקטגוריה (לא קיים היום).
- **`src/pages/ArticleView.tsx`** — להוסיף chip קטן ליד הקטגוריה בכותרת המאמר (שורה ~238) וגם בכרטיסי "מאמרים נוספים" (שורה ~337).

### 3. סינון בעמוד Articles
- **`src/pages/Articles.tsx`** — סרגל הסינון (All/Blog/Article/Story) יציג גם הוא תוויות בשפה אחת בלבד לפי `i18n.language`. לוגיקת הסינון לא משתנה (ערכי enum).

### 4. אדמין
- **ללא שינוי תצוגה** — באדמין נשאיר את התוויות הדו-לשוניות (Blog · בלוג וכו') כדי שיהי