
## מה נבנה

דף חדש `/community/join` להרשמה לקהילת בני נח, עם הצהרה, חתימה דיגיטלית, שליחת תעודה למייל, מונה חברים, ומסך ניהול.

---

## 1. בסיס נתונים

טבלה חדשה `community_members`:
- `id`, `created_at`
- `full_name` (טקסט, חובה, 2-150 תווים)
- `father_name` (שם האב המלא, חובה, 2-150 תווים)
- `email` (חובה, ייחודי, valid email)
- `country` (אופציונלי)
- `city` (אופציונלי)
- `phone` (אופציונלי)
- `signature_data_url` (טקסט ארוך - PNG base64 של החתימה)
- `accepted_at` (timestamp - מתי לחץ על "אני מאשר")
- `certificate_number` (סידורי, אוטומטי - למשל `BN-000001`)
- `ip_address`, `user_agent` (לתיעוד משפטי)

**RLS:**
- `INSERT` - כולם (anon + auth) עם validation על אורך שדות + email regex
- `SELECT/UPDATE/DELETE` - רק אדמין
- `SELECT count` ציבורי - דרך RPC ייעודי `get_community_members_count()` (SECURITY DEFINER) שמחזיר רק מספר

---

## 2. דף ההרשמה `/community/join`

**מבנה:**
1. **Hero** - כותרת "הצטרפות לקהילת בני נח" + מונה גדול: "כבר נרשמו: **X** חברים" (משיכה דרך RPC, real-time אופציונלי)
2. **טופס** (react-hook-form + zod):
   - שם מלא + שם האב המלא
   - אימייל
   - מדינה / עיר / טלפון (אופציונלי)
3. **טקסט ההצהרה** (Declaration Before Heaven) - באנגלית כפי שסופק, מעוצב כמסמך
4. **Checkbox** - "I accept all the above"
5. **קומפוננטה SignaturePad** - canvas ציור עם עכבר/מגע (ספרייה: `react-signature-canvas`), כפתור "נקה"
6. **כפתור שלח** - מושבת עד שיש שם, אב, מייל, צ'קבוקס מסומן, וחתימה לא ריקה

**אחרי שליחה מוצלחת:**
- Toast הצלחה
- ניווט אוטומטי (אחרי 2 שניות) ל-`/donate?from=community-join` עם באנר עדין: "תודה על ההצטרפות! התעודה נשלחה למייל. רוצה גם לתרום?"

---

## 3. Edge Function `submit-community-membership`

`verify_jwt = false`. תפקיד:
1. Validation (zod) - כל השדות
2. בדיקת suppression list על המייל
3. INSERT ל-`community_members` (מקבל `certificate_number` רץ)
4. קריאה ל-`send-transactional-email` עם תבנית `community-membership-certificate` - מצרף לינק להורדת PDF
5. החזרת `{ success, certificateNumber, totalCount }`

---

## 4. תעודה דיגיטלית (PDF)

Edge Function שניה: `generate-community-certificate` (`verify_jwt = false`):
- מקבל `certificate_number` + token חתום (HMAC עם secret)
- שולף את הרשומה
- מייצר PDF יפה (ספרייה: `pdf-lib` ב-Deno) עם:
  - לוגו האתר
  - מספר תעודה
  - שם החבר + שם האב
  - תאריך עברי + לועזי
  - טקסט ההצהרה המלא
  - חתימה דיגיטלית (מהcanvas) מוטמעת כתמונה
  - חותמת "Bnei Noach Community"
- מחזיר `application/pdf` עם `Content-Disposition: attachment`

הלינק במייל: `${SUPABASE_URL}/functions/v1/generate-community-certificate?cert=BN-000001&t=<hmac>`

---

## 5. תבנית מייל

`supabase/functions/_shared/transactional-email-templates/community-membership-certificate.tsx`:
- כותרת: "ברוך הבא לקהילת בני נח"
- ברכה אישית בשם החבר
- מספר התעודה
- כפתור גדול "הורד את התעודה שלך" → לינק ל-`generate-community-certificate`
- סיכום ההצהרה
- רישום ב-`registry.ts`

---

## 6. מסך ניהול `/admin/community`

(נוסף ל-App.tsx ול-`Admin.tsx` כקישור)
- ספירה כוללת
- טבלה: מספר תעודה, שם, שם אב, מייל, מדינה, תאריך הרשמה
- חיפוש + ייצוא CSV
- תצוגה מקדימה של החתימה (תמונה)
- כפתור "הורד תעודה" לכל שורה
- אין מחיקה (מסמך משפטי) - רק "ארכוב" אופציונלי

---

## 7. קישור מהאתר

- כפתור CTA בולט בעמוד `/seven-laws` ובעמוד `/seven-laws/expanded`: "הצטרף לקהילה →"
- פריט תפריט חדש ב-Header: "הצטרפות"

---

## פרטים טכניים

```
DB:
  community_members (כולל certificate_number ייחודי, sequence)
  RPC: get_community_members_count() returns int (SECURITY DEFINER, public)
  RLS: INSERT public + validation, SELECT/UPDATE/DELETE admin only

Edge Functions:
  submit-community-membership   – טופס → DB → trigger email
  generate-community-certificate – PDF on-demand עם HMAC token

Templates:
  _shared/transactional-email-templates/community-membership-certificate.tsx

Frontend:
  src/pages/CommunityJoin.tsx                – דף הרשמה
  src/pages/AdminCommunity.tsx               – ניהול
  src/components/SignaturePad.tsx            – wrapper ל-react-signature-canvas
  src/components/CommunityMembersCounter.tsx – מונה חי
  עדכון: App.tsx (ראוטים), Header.tsx (לינק), SevenLaws.tsx (CTA)

Secrets חדש:
  CERT_SIGNING_SECRET – לחתימת HMAC על לינק התעודה
```

---

## נקודות לאישור

1. **PDF vs HTML certificate** - אני מציע PDF מלא עם `pdf-lib`. חלופה: HTML שניתן להדפיס לPDF דרך הדפדפן (פשוט יותר, פחות מקצועי). מה עדיף?
2. **שפת הדף** - ההצהרה באנגלית, אבל שאר האתר בעברית. אעצב את הדף עם כותרות בעברית והצהרה באנגלית כציטוט מסמך משפטי. מתאים?
3. **חובת אימייל ייחודי** - אם מישהו ינסה להירשם פעמיים עם אותו מייל - לחסום או לאפשר?
