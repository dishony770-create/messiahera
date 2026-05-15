## תוכנית: השלמת חיבור Twilio WhatsApp

### שלב 1 — Secrets (קודם)
הוספת שני secrets חסרים:
- `TWILIO_WHATSAPP_FROM` — `whatsapp:+14155238886` (מספר ה-Sandbox של Twilio)
- `TWILIO_AUTH_TOKEN` — לאימות חתימת בקשות נכנסות

לאחר מכן אתה מגדיר ב-Twilio Console:
- Sandbox webhook URL: `https://yeuwdmtqzxvporrlcxnu.supabase.co/functions/v1/whatsapp-webhook`
- Method: POST

### שלב 2 — Realtime על הטבלאות
Migration קצר:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE wa_conversations, wa_messages;
ALTER TABLE wa_conversations REPLICA IDENTITY FULL;
ALTER TABLE wa_messages REPLICA IDENTITY FULL;
```

### שלב 3 — ממשק אדמין `/admin/whatsapp`

**Layout:** WhatsApp-style — רשימת שיחות בצד, חלון שיחה בצד השני.

**רשימת שיחות (שמאל):**
- שם/מספר, תצוגת הודעה אחרונה, זמן, badge unread
- סדר לפי `last_message_at` יורד
- סימון ויזואלי למצב bot vs human

**חלון שיחה (מרכז/ימין):**
- bubbles ירוק/לבן לפי direction (in/out)
- הודעות bot מסומנות אחרת מהודעות admin
- שדה reply + כפתור שליחה → קורא ל-`whatsapp-send` edge function
- מתג Bot ↔ Human בראש החלון (מעדכן `wa_conversations.status`)
- כשהאדמין כותב הודעה ראשונה — מצב עובר אוטומטית ל-`human`
- ברגע שנפתחת שיחה — מאפס `unread_count` ל-0

**Realtime:**
- הירשמות ל-`postgres_changes` על `wa_messages` ו-`wa_conversations`
- הודעות חדשות מופיעות מיד, רשימת שיחות מתעדכנת אוטומטית

### שלב 4 — קישור מהאדמין הראשי
הוספת קישור "WhatsApp" ב-`Admin.tsx` (ליד Donations/Contacts/וכו') + ב-route ב-`App.tsx`.

### שלב 5 — תיקון בוט: העברה אוטומטית ל-human במצבים רגישים
עדכון `whatsapp-webhook/index.ts`:
- אם הבוט מזהה שאלה הלכתית/בקשת נציג → מחזיר תשובה קצרה + מעדכן `status = 'human'` + מסמן unread
- שימוש ב-AI SDK structured output (Zod schema) במקום פרסור ידני, כדי לקבל `{reply, escalate: bool}`

### פרטים טכניים

**קבצים חדשים:**
- `src/pages/AdminWhatsApp.tsx` — דף האדמין
- `src/components/admin/WaConversationList.tsx`
- `src/components/admin/WaChatWindow.tsx`
- `supabase/migrations/<timestamp>_wa_realtime.sql`

**קבצים קיימים שמשתנים:**
- `src/App.tsx` — route חדש `/admin/whatsapp`
- `src/pages/Admin.tsx` — קישור חדש
- `supabase/functions/whatsapp-webhook/index.ts` — escalation logic

**אבטחה:**
- כל הקריאות מהממשק לעדכון status / שליחת הודעות עוברות דרך RLS (admin only) או דרך `whatsapp-send` שכבר בודקת role
- Auth Token יוודא שכל webhook באמת מ-Twilio

### מה לא נכלל בתוכנית הזו (אפשר אחר כך)
- Rate limiting על `whatsapp-send`
- מעבר ל-WhatsApp Business production number (כרגע Sandbox בלבד)
- שליחת תבניות (templates) ל-24h+
- העלאת מדיה (תמונות/PDF)
- חיפוש בשיחות / סינון לפי סטטוס

### זרימה מלאה לבדיקה אחרי build
1. הוספת secrets
2. הגדרת webhook ב-Twilio
3. הצטרפות ל-Sandbox מהטלפון (`join <sandbox-name>`)
4. שליחת הודעה — אמורה להגיע ל-`/admin/whatsapp` ולקבל מענה אוטומטי מהבוט
5. לחיצה על "Take over" באדמין — שליחת תגובה ידנית מתקבלת בטלפון
