## הטמעת CookieYes Banner ב-`index.html`

### השינוי
החלפת השורה המוערת ב-`index.html` (שורות 96-97) בסקריפט המלא של CookieYes עם ה-ID שלך:

```html
<script id="cookieyes" type="text/javascript" 
  src="https://cdn-cookieyes.com/client_data/5ee6c1ebf5230245a6085c27b34f93fc/script.js"></script>
```

הסקריפט ייטען **אחרי** Google Consent Mode v2 default state ו**לפני** GA4 — כך GA4 יתחיל ב-`denied` mode וברגע שהמשתמש יאשר ב-Banner, CookieYes יקרא אוטומטית ל-`gtag('consent', 'update', ...)` ו-GA4 יתחיל לעקוב במלואו.

### תוצאה
- Banner יוצג למשתמשים חדשים (קבל/דחה)
- GA4 יעבוד במצב מוגבל עד אישור (תאימות GDPR)
- ההעדפה תישמר בקוקי ולא תוצג שוב

### לאחר ההטמעה
פרסם את האתר ("Publish") כדי לראות את ה-Banner בייצור — בתצוגה המקדימה ייתכן שלא יופיע בגלל ה-iframe.
