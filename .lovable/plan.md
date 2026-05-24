## הבעיה

כשמזמינים עורך אדמין חדש:
1. הפונקציה `admin-invite-user` קוראת ל-`inviteUserByEmail` עם `redirectTo: ${origin}/auth`.
2. הקישור מהמייל פותח את `/auth`, שמציג טופס Sign-in רגיל ולא מטפל ב-`#access_token=...&type=invite` שב-hash.
3. המשתמש לא מקבל מסך "קבע סיסמה" מההזמנה. הוא הולך ל"Forgot password" או נשאר ב-Sign-in, ואז מקבל **"Invalid login credentials"** — כי המייל עדיין לא אומת (הטוקן מההזמנה לא נוצל לאישור) ו/או לא נקבעה סיסמה.

## התיקון

### 1. הפניית ההזמנה ישירות למסך קביעת סיסמה
- ב-`supabase/functions/admin-invite-user/index.ts`: לשנות `redirectTo` מ-`${origin}/auth` ל-`${origin}/reset-password`.
- כך לחיצה על הקישור מהמייל פותחת את `/reset-password` עם session פעיל (זה גם מאשר את המייל אוטומטית).

### 2. שיפור עמוד `/reset-password`
- לזהות גם `type=invite` בנוסף ל-`type=recovery` ולהציג כותרת מתאימה ("Welcome — set your password") כשמדובר בהזמנה.
- לאחר עדכון סיסמה מוצלח: לנווט ל-`/admin` (לא ל-`/auth`) — המשתמש כבר מחובר.
- להציג הודעת שגיאה ברורה אם אין session (קישור פג/לא חוקי) עם כפתור "בקש קישור חדש".

### 3. רשת ביטחון ב-`/auth`
- אם מגיעים ל-`/auth` עם `#type=invite` או `#type=recovery` ב-hash — להפנות אוטומטית ל-`/reset-password` (למקרה שמייל ישן עוד בדרך).

### 4. תיעוד למשתמש להזמנה הנוכחית שכבר תקועה
- מאחר שהמשתמש שכבר הוזמן עלול להיות במצב לא-מאומת, אצרף בתשובה אופציה: או למחו