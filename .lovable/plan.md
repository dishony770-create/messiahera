## מה נבנה

החלפת הסרטון המקומי `geulah-video.mp4` בדף הבית בנגן יוטיוב (embed), כך שהסרטון לא ייטען מהשרת של האתר אלא ישירות מיוטיוב — טעינה מהירה יותר ופחות תעבורה. בנוסף, מסך ניהול באדמין שמאפשר לעדכן את הקישור בכל רגע (וגם להחליף בעתיד את הכותרת/תיאור).

## שלבי היישום

### 1. טבלת הגדרות באתר (Supabase)
טבלה חדשה `site_settings` עם מבנה key/value פשוט (JSONB), שתשמש גם בעתיד עבור טקסטים נוספים שתרצה לערוך מהאדמין.

- `key` (text, ייחודי) — לדוגמה `home_geulah_video`
- `value` (jsonb) — לדוגמה `{ "youtube_url": "...", "title": "...", "eyebrow": "..." }`
- `updated_at`, `updated_by`

**RLS:**
- כל אחד (anon + authenticated) יכול לקרוא — כי זה תוכן ציבורי באתר.
- רק אדמין (`has_role(auth.uid(), 'admin')`) יכול ליצור/לעדכן/למחוק.

נכניס שורה ראשונית עם ה־URL של הסרטון הנוכחי ביוטיוב (תצטרך לתת לי את הקישור — או שאשתול placeholder ותעדכן מהאדמין מיד).

### 2. רכיב YouTube embed חדש
`src/components/YouTubeEmbed.tsx` — iframe עם `loading="lazy"`, יחס 16:9, ופרמטרים בסיסיים (`rel=0`, `modestbranding=1`). תומך גם בקישורי `youtu.be` וגם `youtube.com/watch?v=`.

### 3. עדכון דף הבית
ב־`src/pages/Index.tsx` נחליף את ה־`<SafeVideo src="/geulah-video.mp4" ... />` ב־`<YouTubeEmbed url={...} />`, כשה־URL נשלף מ־`site_settings` דרך hook חדש `use-site-setting.ts`. אם אין עדיין נתון, הסקשן יוסתר (או יציג placeholder עדין).

### 4. מסך ניהול באדמין
דף חדש `src/pages/AdminSiteContent.tsx` בנתיב `/admin/site-content`, עם:
- שדה לקישור יוטיוב של סרטון הגאולה
- שדות כותרת ו־eyebrow של הסקשן (אופציונלי, אם תרצה)
- כפתור שמירה + תצוגה מקדימה של ה־embed

קישור אליו מתפריט האדמין הקיים.

### 5. ניקוי
הקובץ הכבד `/public/geulah-video.mp4` יישאר זמנית כגיבוי; אחרי שתאשר שה