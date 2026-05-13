## מה לשנות

בדף הבית (`src/pages/Index.tsx`), הסקציה שמכילה את הכותרת **"Welcome, the King Messiah"** (שורות 154–165) עטופה ב-hook `useReveal` + מחלקת `revealCls` שגורמת לתוכן להופיע עם fade-in והזזה כלפי מעלה כשגוללים אליו.

הבקשה: לבטל את האפקט הזה כך שהטקסט יופיע מיד, ללא אנימציה.

## הביצוע

ב-`src/pages/Index.tsx`:

1. להסיר את `ref={welcomeReveal.ref}` ואת `${revealCls(welcomeReveal.revealed)}` מה-section בשורה 154, ולהשאיר רק את מחלקות ה-padding:
   ```tsx
   <section className="container py-20 md:py-28">
   ```

2. למחוק את השורה `const welcomeReveal = useReveal<HTMLElement>();` (שורה 90) שכבר לא בשימוש.

## מה לא משתנה

- שאר אנימציות ה-reveal בדף (yechi, video, blueprint) נשארות כפי שהן.
- הטקסט עצמו והעיצוב (טיפוגרפיה, צבעים, divider) לא משתנים.
