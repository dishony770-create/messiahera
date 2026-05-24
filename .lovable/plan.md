## מטרה
לאפשר יצירת חשבון חדש **רק** דרך קישור הזמנה במייל. הרשמה ציבורית תיחסם הן ב-UI והן ברמת ה-API של Supabase Auth.

## שינויים

### 1. חסימת signup ברמת Supabase Auth
- להפעיל `disable_signup: true` ב-Supabase Auth.
- אפקט: כל קריאה ל-`supabase.auth.signUp` מהדפדפן (גם אם מישהו מנסה ידנית) תידחה.
- הזמנות אדמין דרך `inviteUserByEmail` ימשיכו לעבוד — הן עוקפות את הדגל הזה (נעשות עם service role).

### 2. הסרת טופס Sign-up מ-`/auth`
- ב-`src/pages/Auth.tsx`: להסיר את מצב `signup`, את הכפתור "Need an account? Sign up", ואת הענף ב-`handleSubmit` שמטפל ב-signup.
- העמוד יציג רק טופס Sign-in + "Forgot password".
- להוסיף שורת עזר קטנה: "Admin access is by invitation only".

### 3. ללא שינוי במנגנון ההזמנות
- `admin-invite-user` ממשיך כרגיל: שולח מייל → המוזמן מגיע ל-`/reset-password` → קובע סיסמה → נכנס ל-`/admin`. זה כבר עובד אחרי התיקון הקודם.

## תשובה לשאלה הנלווית
כן — אחרי התיקון הקודם, מוזמן חדש שלוחץ על קישור ההזמנה מגיע למסך "Welcome — set your password", קובע סיסמה, ומועבר מיד ל-`/admin`. המייל מאומת אוטומטית בלחיצה על הקישור.