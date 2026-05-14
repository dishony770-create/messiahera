# חיבור מיילים מותגים לדומיין moshiachlife.com

## מה ייבנה

### שלב 1 — הגדרת דומיין שולח
- פתיחת דיאלוג Email Setup לבחירת תת־דומיין (ברירת מחדל: `notify.moshiachlife.com`)
- Lovable תספק 2 רשומות NS להוסיף אצל ספק הדומיין שלך
- אתה מוסיף אותן → Lovable מאמתת אוטומטית (יכול לקחת עד 72 שעות, בד"כ דקות)

### שלב 2 — תשתית מיילים
- יצירת תורי שליחה, טבלאות לוג, מנגנון unsubscribe, ו-cron של עיבוד תור
- הכל אוטומטי, ללא צורך בהתערבות

### שלב 3 — מיילי Auth מותגים
- 6 templates של React Email (signup, password reset, magic link, וכו')
- עיצוב תואם לאתר: burgundy + gold, פונט serif, סגנון מלכותי
- פריסת edge function `auth-email-hook`

### שלב 4 — מייל אישור לטופס "צור קשר"
- כיום: רק את/ה מקבל מייל ב-Gmail כשמישהו שולח טופס
- חדש: גם הפונה יקבל מייל אוטומטי "תודה שפנית — נחזור אליך בהקדם" מ-`notify@moshiachlife.com`
- Template עם branding של MOSHIACHLIFE
- חיבור ל-`Contact.tsx` להפעלה אחרי שליחה מוצלחת

## פרטים טכניים

```text
Domain:        moshiachlife.com
Sender domain: notify.moshiachlife.com (subdomain delegation)
From address:  notify@moshiachlife.com (או noreply@moshiachlife.com)
DNS records:   2× NS records (תקבל ערכים מדויקים בדיאלוג)
```

קבצים שייווצרו/יושפעו:
- `supabase/functions/auth-email-hook/` — חדש
- `supabase/functions/send-transactional-email/` — חדש
- `supabase/functions/handle-email-unsubscribe/` — חדש
- `supabase/functions/_shared/email-templates/*.tsx` — 6 templates של auth
- `supabase/functions/_shared/transactional-email-templates/contact-confirmation.tsx` — חדש
- `src/pages/Contact.tsx` — קריאה ל-`send-transactional-email` אחרי שליחה
- `src/pages/EmailUnsubscribe.tsx` + route ב-`App.tsx` — דף ביטול הרשמה

## מה נדרש ממך

1. גישה לספק הדומיין (היכן שקנית את moshiachlife.com) להדבקת 2 רשומות NS
2. אישור על תת־הדומיין (`notify` או אחר שתבחר)

## מה לא בתוכנית הזו

- מיילי שיווק / ניוזלטר (לא נתמכים ב-Lovable Emails — דורש שירות ייעודי)
- שינוי המייל הקיים שמגיע אליך מ-Gmail (זה ימשיך לעבוד במקביל)
