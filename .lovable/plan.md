## הטמעת מערכת קוקיז עם CookieYes

### מה ייעשה

1. **רישום ב-CookieYes** (פעולה ידנית של המשתמש)
   - להירשם בחינם ב-https://www.cookieyes.com
   - להוסיף את הדומיינים: `messiahera.com`, `moshiachlife.com`, `messiahera.lovable.app`
   - להגדיר Banner פשוט: "קבל הכל / דחה הכל"
   - לבחור שפות: עברית + אנגלית
   - לאשר תמיכה ב-Google Consent Mode v2
   - להעתיק את ה-Script Tag (מכיל מזהה ייחודי)

2. **הטמעה ב-`index.html`**
   - הוספת סקריפט CookieYes **לפני** סקריפט GA4
   - הוספת Google Consent Mode v2 default state (`denied` לכל הקטגוריות) לפני GA4
   - GA4 ימשיך לעבוד ב-mode מוגבל עד שהמשתמש יאשר
   - לאחר אישור — CookieYes יקרא אוטומטית ל-`gtag('consent', 'update', ...)`

3. **עדכון `src/lib/analytics.ts`**
   - לוודא שאירועים נשלחים רק כאשר `window.dataLayer` קיים
   - אין צורך בשינויים נוספים — Consent Mode מטפל בזה ברמת gtag

### פרטים טכניים

**מבנה הסקריפטים ב-`<head>` של `index.html`** (סדר קריטי):
```html
<!-- 1. Consent Mode v2 default (לפני הכל) -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied',
    'functionality_storage': 'granted',
    'security_storage': 'granted',
    'wait_for_update': 500
  });
  gtag('set', 'ads_data_redaction', true);
</script>

<!-- 2. CookieYes Banner -->
<script id="cookieyes" type="text/javascript" 
  src="https://cdn-cookieyes.com/client_data/{COOKIEYES_ID}/script.js"></script>

<!-- 3. GA4 (קיים) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-LP6YM4RQH7"></script>
<script>
  gtag('js', new Date());
  gtag('config', 'G-LP6YM4RQH7');
</script>
```

### מה אני צריך ממך

לאחר שתאשר את התוכנית:
1. תירשם ב-CookieYes ותגדיר את ה-Banner
2. תשלח לי את ה-Script Tag המלא (או רק את ה-ID — מחרוזת כמו `abc123def456`)
3. אני אטמיע את הכל ב-`index.html`

### מה לא ייעשה (לפי בקשתך)
- לא ניצור דפי Privacy Policy או Cookies Policy עכשיו (מומלץ בעתיד לאמינות ול-SEO)
- לא נשנה את מבנה האתר או רכיבי UI קיימים
