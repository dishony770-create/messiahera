# סביבת Admin חדשה

## מטרה
להחליף את מבנה ה-Admin הנוכחי (עם דפים נפרדים וכפתורי ניווט בכל ראש) במבנה אחיד: **Sidebar קבוע + דשבורד**, להוסיף עמוד אנליטיקס מלא, ועורך ניוזלטר עם תזמון אוטומטי כל יום ראשון ב-10:00.

---

## 1. Layout חדש: `AdminLayout` עם Sidebar

קומפוננטה חדשה `src/components/admin/AdminLayout.tsx` שעוטפת את כל דפי ה-Admin:
- `SidebarProvider` + `AppSidebar` (חדש) + `<Outlet />` של react-router
- Header עליון עם `SidebarTrigger`, שם הסקשן הנוכחי, וכפתור Sign out
- Auth guard מרכזי (במקום ה-guard החוזר על עצמו בכל דף)

**פריטי הסיידבר:**
- 🏠 Dashboard (חדש) — `/admin`
- 📊 Analytics (חדש) — `/admin/analytics`
- 📰 Articles — `/admin/articles`
- 👁 Article Views — `/admin/views` (הדף הישן Admin.tsx)
- 💌 Newsletter — `/admin/newsletter`
- ✉️ Inbox — `/admin/inbox`
- 📞 Contacts — `/admin/contacts`
- 🤝 Community — `/admin/community`
- 💰 Donations — `/admin/donations`
- 📱 WhatsApp — `/admin/whatsapp`
- ⚙️ Site Content — `/admin/site-content`

הסיידבר collapsible="icon" (נשאר רצועת אייקונים גם בקיפול).

## 2. Dashboard ראשי (`/admin`)

עמוד חדש `src/pages/AdminDashboard.tsx` עם:
- 4 כרטיסי KPI: כניסות 7 ימים, מנויי ניוזלטר פעילים, חברי קהילה, פניות לא נקראות
- "פעילות אחרונה": 5 פניות אחרונות + 5 מנויים אחרונים
- Quick actions: "שלח ניוזלטר עכשיו", "כתוב מאמר חדש"

## 3. עמוד Analytics (`/admin/analytics`)

עמוד חדש `src/pages/AdminAnalytics.tsx` שמושך מ-`article_views`, `article_likes`, `newsletter_subscribers`, `community_members`, `share_events`:
- **תנועה כללית**: סה"כ צפיות במאמרים, צפיות 7/30 יום אחרונים (גרף קווי פשוט עם recharts שכבר מותקן)
- **מקורות תנועה**: התפלגות `share_events.channel` (פאי/בר)
- **מאמרים פופולריים**: טבלה ממויינת לפי `views` עם `likes` ליד
- **מעורבות**: ממוצע likes למאמר, אחוז מאמרים עם 0 צפיות, מספר שיתופים השבוע
- **גידול קהילה**: גרף הצטרפויות `community_members` ו-`newsletter_subscribers` לפי שבוע

הערה: אנליטיקס תנועת אתר ברמת pageviews/visitors מגיע מ-Lovable Analytics שלא נגיש דרך ה-DB. נשים בראש העמוד הערה קצרה + קישור ל-Lovable Analytics dashboard, ונשים את כל מה שכן נמדד בפועל מה-DB.

## 4. Newsletter משופר (`/admin/newsletter`)

שכתוב מלא של `AdminNewsletter.tsx` עם 3 טאבים:

### Tab א' — "Compose"
שני מצבים:
- **מצב מהיר**: רשימת מאמרים שפורסמו ב-X הימים האחרונים (default 7), צ'קבוקסים לבחירה, כפתור "צור Digest". מייצר נושא + HTML אוטומטית מהמאמרים שנבחרו.
- **מצב מותאם**: שדה Subject + עורך Markdown (textarea + תצוגה מקדימה דרך `Markdown` הקיים) + רשימת מאמרים אופציונלית לצירוף לסוף.

מתחת: **תצוגה מקדימה** של ה-HTML שיישלח, וכפתורים:
- "שלח עכשיו"
- "תזמן לתאריך…" (DatePicker + שעה)
- "שמור כטיוטה"

### Tab ב' — "Scheduled"
רשימת דיוורים מתוזמנים (טבלה חדשה `newsletter_campaigns`): נושא, סוג (auto-weekly / one-off), תאריך שליחה, סטטוס. אפשרות לבטל/לערוך לפני שליחה.

### Tab ג' — "Subscribers"
התוכן הנוכחי של הדף — רשימה, הסרה, סטטיסטיקות.

---

## 5. Backend: טבלה + Edge Functions

### טבלה חדשה `newsletter_campaigns`
שדות עיקריים: `subject`, `body_html`, `body_markdown`, `kind` (`auto_weekly` / `custom`), `status` (`draft` / `scheduled` / `sending` / `sent` / `canceled`), `scheduled_at`, `sent_at`, `recipient_count`, `created_by`.
RLS: admins only (כל הפעולות).

### Edge Functions
- **חדש: `send-custom-newsletter`** — מקבל `campaign_id`, מושך את הקמפיין, שולח לכל המנויים הפעילים דרך `send-transactional-email` עם תבנית חדשה `newsletter-custom` (תקבל `subject` + `html` כ-props). מעדכן `status='sent'`, `sent_at`, `recipient_count`.
- **חדש: `process-scheduled-newsletters`** — נקרא ע"י cron כל 5 דקות. מוצא קמפיינים עם `status='scheduled'` ו-`scheduled_at <= now()`, מפעיל `send-custom-newsletter` לכל אחד.
- **עדכון `send-weekly-newsletter` הקיים**: לתזמן דרך cron ל**כל יום ראשון 10:00 בבוקר (זמן ישראל = 07:00 UTC)** במקום קריאה ידנית מהדאשבורד. נוסיף `pg_cron` job חדש. הקריאה הידנית מהדאשבורד נשארת כ-"Trigger weekly digest now".

### תבנית מייל חדשה
`supabase/functions/_shared/transactional-email-templates/newsletter-custom.tsx` — תבנית גמישה שמקבלת subject + html + רשימת articles אופציונלית. רישום ב-registry.

---

## 6. ניווט ושינויי App.tsx

- כל מסלולי `/admin/*` עוברים תחת `AdminLayout` כ-nested route
- מחיקת `Button asChild` עם הקישורים בראש כל דף Admin קיים (Articles, Inbox, Contacts וכו') — הניווט מועבר לסיידבר בלבד
- שמירה על תאימות: `/admin` עדיין עובד ועובר לדשבורד החדש, הדף הישן עם רשימת ה-Views עובר ל-`/admin/views`

---

## פרטים טכניים

```text
src/
  components/admin/
    AdminLayout.tsx        (חדש - Sidebar + Outlet + auth guard)
    AppSidebar.tsx         (חדש)
    KpiCard.tsx            (חדש - לדשבורד)
  pages/
    AdminDashboard.tsx     (חדש)
    AdminAnalytics.tsx     (חדש)
    AdminNewsletter.tsx    (שכתוב מלא - 3 tabs)
    Admin.tsx              (נשאר, אבל ב-/admin/views)
    AdminArticles.tsx      (מוסר ה-header הכפול)
    AdminInbox.tsx         (מוסר ה-header הכפול)
    ... שאר דפי admin
  App.tsx                  (nested routes תחת AdminLayout)

supabase/
  migrations/              (טבלת newsletter_campaigns + cron job)
  functions/
    send-custom-newsletter/         (חדש)
    process-scheduled-newsletters/  (חדש)
    _shared/transactional-email-templates/newsletter-custom.tsx (חדש)
```

**Cron jobs חדשים:**
- `weekly-digest-sunday-10am-il` → 0 7 * * 0 → קורא ל-`send-weekly-newsletter`
- `process-scheduled-newsletters` → */5 * * * * → קורא ל-`process-scheduled-newsletters`

---

## מחוץ ל-Scope
- A/B testing של נושאי מייל
- סגמנטציה של מנויים לקבוצות
- אנליטיקס פתיחה/קליקים על מיילים (דורש webhooks ייעודיים)
- ייבוא היסטוריה של אנליטיקס מ-Lovable Analytics ל-DB
