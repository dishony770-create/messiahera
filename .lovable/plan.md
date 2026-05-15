# WhatsApp Business עם בוט AI

ממשיכים מהבחירות שלך: **Twilio**, **AI חכם (Gemini)**, **טבלה + השתלטות ידנית**, **כפתור צף בכל הדפים**.

## זרימה

```text
מבקר → כפתור צף → wa.me/<מספר>?text=שלום
                                ↓
                Twilio webhook → whatsapp-webhook
                                ↓
                  status='bot'  → Gemini → תשובה → Twilio API → המבקר
                  status='human' → רק שמירה + unread++
                                ↓
                         אדמין רואה ב-/admin/whatsapp (realtime)
```

## מה נבנה

### 1. בסיס נתונים (מיגרציה אחת)
- `wa_conversations`: `wa_phone`, `display_name`, `status` ('bot'|'human'|'closed'), `last_message_at`, `unread_count`
- `wa_messages`: `conversation_id`, `direction` ('in'|'out'), `sender` ('user'|'bot'|'admin'), `body`, `twilio_sid`
- RLS: רק admins (דרך `has_role`) רואים/כותבים
- Realtime מופעל על שתי הטבלאות

### 2. Edge Functions
- **`whatsapp-webhook`** (ציבורי, `verify_jwt=false`) — מאמת חתימת Twilio (`X-Twilio-Signature` עם `TWILIO_AUTH_TOKEN`), מוצא/יוצר שיחה, שומר הודעה. אם `status='bot'`: טוען 20 הודעות אחרונות, קורא ל-`google/gemini-3-flash-preview` דרך Lovable AI Gateway עם prompt דו-לשוני של MOSHIACHLIFE, שולח חזרה דרך Twilio
- **`whatsapp-send`** (admin only) — שליחה ידנית מהאדמין
- **`whatsapp-set-mode`** (admin only) — מעבר bot/human/closed

### 3. Frontend
- **`WhatsAppWidget.tsx`** — כפתור צף ירוק בפינה ימנית-תחתית בכל הדפים. לחיצה פותחת `wa.me/<מספר>?text=...` עם הודעת פתיחה
- **`AdminWhatsApp.tsx`** ב-`/admin/whatsapp` — תיבת דואר נכנס: רשימת שיחות משמאל, הודעות מימין, תיבת תגובה, switch Bot/Human/Closed, realtime

### 4. הוספה לראוטים ולתפריט אדמין

## מה צריך ממך אחרי הקוד

1. **חיבור Twilio** — אקרא ל-`standard_connectors--connect` עם `twilio` (אתה תבחר/תיצור חשבון)
2. **שני secrets**:
   - `TWILIO_AUTH_TOKEN` — לאימות חתימת ה-webhook (מ-Twilio Console)
   - `TWILIO_WHATSAPP_FROM` — המספר השולח עם prefix `whatsapp:` (למשל `whatsapp:+14155238886` ל-sandbox)
3. **מספר העסק** — לכפתור הצף (אותו מספר בלי prefix, למשל `14155238886`)
4. **הגדרת webhook ב-Twilio**: ב-WhatsApp sandbox/sender → "When a message comes in" → URL של `whatsapp-webhook`

## הערות חשובות

- מתחילים ב-**Twilio Sandbox** (חינמי, צריך הצטרפות בקוד `join <word>`). למעבר לפרודקשן צריך מספר WhatsApp מאושר ע"י Meta — תהליך של כמה ימים
- הבוט יענה רק על שאלות כלליות (7 מצוות, הרבי, גאולה, 770, תרומות). לעולם לא ימציא פסיקות הלכתיות
- אם Lovable AI מחזיר 429/402 → שמירה כ"לא נענה" ושליחת הודעת fallback למשתמש

## אימות

1. שולחים הודעה מהטלפון לסנדבוקס → רואים שורה ב-`wa_conversations`
2. הבוט עונה תוך ~3 שניות, ההודעה מופיעה באדמין בזמן אמת
3. מעבירים ל-Human → תגובה מהאדמין מגיעה לוואטסאפ
4. הכפתור הצף נראה בכל הדפים ופותח שיחה עם טקסט מוכן

מאשר ואני מתחיל?
