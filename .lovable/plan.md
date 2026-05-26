## הצגת תג קטגוריה (סיפור/מאמר/בלוג) גם בדפי הנושאים

### המצב היום
- בספרייה הראשית (`/articles`) ובדף המאמר עצמו — התג של "סיפור / מאמר / בלוג" (`contentType`) מופיע ✓
- בדפי הנושאים (כל הדפים שמשתמשים ב-`TopicPage` כמו `/the-rebbe`, `/messiah`, `/igrot-kodesh`, `/seven-seventy`, וכן `/seven-laws`) — הכרטיסים לא מקבלים את `contentType`, אז התג לא נראה.

### הסיבה הטכנית
ב-`TopicPage.tsx` וב-`SevenLaws.tsx` בונים את ה-`cards` ממאמרי ה-CMS בלי להעביר את שדה `content_type`. ה-`ArticleCard` כבר תומך בהצגת התג מתוך `a.contentType` — חסר רק להעביר אותו.

### השינוי
1. `src/components/TopicPage.tsx` — להוסיף `contentType: a.content_type ?? undefined` למיפוי של `cmsCards` (וגם למיפוי של `seedCards` ל-`undefined` כדי לשמור על אחידות טיפוסים).
2. `src/pages/SevenLaws.tsx` — אותו שינוי בדיוק.

לא נוגעים בעיצוב, לא מסירים את `showCategory={false}` (זה ממשיך להסתיר את ה-`category` הישנה ולהציג רק את התג החדש של סוג התוכן).
