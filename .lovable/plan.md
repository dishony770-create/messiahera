## עמוד יצירת קשר + תיקוני טקסט

### תיקוני טקסט מהירים
- `Footer.tsx`: החלפת `[PLACEHOLDER: Organization name]` → `moshiachlife.com`
- `Index.tsx` (קלפי הניווט): החלפת `Begin` → `Read more`

### עמוד יצירת קשר `/contact`

**זרימה למשתמש:**
1. לוחץ "Contact" בתפריט/פוטר → מגיע ל-`/contact`
2. ממלא: Name, Email, Subject, Message
3. שולח → רואה הודעת תודה
4. מייל מגיע ל-`moshiachlifecontact@gmail.com` (Reply-To = השולח)
5. הפנייה נשמרת ב-DB; ניתן לראות ב-`/admin/contacts`

---

### פרטים טכניים

**1. Migration — טבלה `contact_submissions`**
שדות: `id`, `name`, `email`, `subject`, `message`, `created_at`, `ip_address` (אופציונלי).
RLS:
- `INSERT` פתוח ל-`anon` ו-`authenticated` (כל מבקר יכול לשלוח)
- `SELECT`/`DELETE` רק ל-admins דרך `has_role`
- אין UPDATE
- CHECK constraints: אורכי שדות (name ≤100, email ≤255, subject ≤200, message ≤5000)

**2. חיבור Gmail Connector** (`google_mail`) — שליחת המייל מחשבון Gmail מחובר. החשבון המחובר יהיה ה"שולח".

**3. Edge Function `send-contact-email`**
- `verify_jwt = false` (טופס ציבורי)
- ולידציה עם Zod
- Rate limit פשוט מבוסס DB: בדיקה שלא נשלחו >5 פניות מאותו אימייל ב-10 דקות
- שמירת רשומה ב-`contact_submissions` (insert עם service role)
- שליחה דרך Gmail API gateway:
  - To: `moshiachlifecontact@gmail.com`
  - Reply-To: אימייל השולח
  - Subject: `[Geulah Contact] {subject}`
  - גוף HTML מסוגנן + plain text fallback עם שם, אימייל, נושא, הודעה, timestamp
- במקרה של כשלון בשליחה — עדיין מחזיר 200 ושומר ב-DB כדי לא לאבד את הפנייה (סטטוס נכתב ב-log)

**4. עמוד `src/pages/Contact.tsx`** + route `/contact`
- עיצוב תואם לאתר (font-serif, בורדו/זהב, gold-divider, shadow-elegant, אייקון Mail)
- Seo + JSON-LD `ContactPage`
- טופס עם react-hook-form + zod resolver
- Toast הצלחה (Sonner) ואיפוס שדות; טיפול בשגיאות
- `<Layout>` רגיל, רוחב מקסימלי `max-w-xl`

**5. קישורים**
- `Header`: הוספת "Contact" בתפריט הראשי (דסקטופ + מובייל)
- `Footer`: הוספת "Contact" ב-Explore
- `public/sitemap.xml`: הוספת `/contact`

**6. דף אדמין `src/pages/AdminContacts.tsx`** + route `/admin/contacts`
- רשימת פניות (DESC by created_at) עם פרטים