## הבעיה

הבאנר לרישום לניוזלטר (`NewsletterPopup.tsx`) מופיע כיום כ-`Dialog` מודאלי שמרכזי-מסך וחוסם את הגלישה — המשתמש חייב לסגור אותו כדי להמשיך לקרוא.

## המטרה

להחליף את ההתנהגות המודאלית בבאנר לא-חוסם:
- **דסקטופ (≥ md)**: כרטיס שמחליק מצד תחתון (bottom-end) כ-toast מתמשך. המשתמש יכול לגלול, ללחוץ, לקרוא — בלי הפרעה.
- **מובייל**: רצועה תחתונה (bottom sheet קומפקטית) שצמודה לתחתית המסך, מעל ה-content אך לא חוסמת אינטראקציה עם שאר הדף.
- בשני המצבים: כפתור סגירה (X), אנימציית כניסה עדינה, ושמירה ב-sessionStorage/localStorage כמו היום כדי שלא יוצג שוב.

## מה משתנה

קובץ יחיד: **`src/components/NewsletterPopup.tsx`**

1. להסיר את `Dialog`/`DialogContent` ובמקומם להשתמש ב-`<div>` ממוקם `fixed` עם:
   - דסקטופ: `md:bottom-6 md:right-6 md:left-auto md:max-w-sm` — כרטיס בפינה.
   - מובייל: `bottom-0 left-0 right-0 rounded-t-2xl` — רצועה תחתונה רוחב מלא.
   - `z-50`, ללא overlay/backdrop (זה מה שהופך אותו ללא-חוסם).
2. אנימציית כניסה ב-Tailwind: `animate-in slide-in-from-bottom-4 fade-in duration-500`.
3. כפתור סגירה (X) בפינה עם `aria-label`.
4. שימור הלוגיקה הקיימת: עיכוב של 3 דקות, `SESSION_KEY`, `SUBSCRIBED_KEY`, `onSuccess` סוגר.
5. עיצוב מינימליסטי יותר — כותרת קצרה יותר, פחות padding — מתאים לפורמט הצדדי/רצועה.
6. RTL-safe: שימוש ב-`start`/`end` היכן שאפשר, או שמירה על `right-6` מאחר וה-Tailwind config של הפרויקט תומך ב-direction-aware classes.

## מה לא משתנה

- לוגיקת הטריגר (3 דקות, פעם בסשן, לא לרשומים).
- קומפוננטת `NewsletterSignup` עצמה.
- שום קובץ אחר.
