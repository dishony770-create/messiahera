## הפרדה בין "The Tidings of Redemption" ל-"A Divine Blueprint"

נוסיף בין שני הסעיפים פס הפרדה דקורטיבי המבוסס על הכרזת ה"יחי":

> **Long live our Master, our Teacher and our Rebbe, the King Messiah, forever and ever**

### עיצוב מוצע (ברירת מחדל)

רצועה צרה ברוחב מלא על רקע נייבי כהה (`bg-primary`) עם הטקסט בזהב עתיק (`text-accent`):

```text
   ✦ ─────────────  Long live our Master, our Teacher and our Rebbe,  ─────────────  ✦
                       the King Messiah, forever and ever
```

- פונט serif (Cormorant Garamond), italic, tracking רחב
- שני קווי זהב דקים משני הצדדים + עיטור ❦ או ✦ במרכז
- padding אנכי נדיב (py-12 / py-16) כדי שייצור "נשימה" אמיתית בין הסעיפים
- ללא כפתור, ללא אינטראקציה — רק הצהרה טקסית

### רעיונות נוספים לבחירה

1. **רצועת זהב מלאה** — רקע `bg-gradient-gold`, טקסט נייבי כהה. בולט יותר, חגיגי.
2. **פרגמנט שקוף** — רקע `bg-gradient-parchment` (כמו הסעיפים הסמוכים) עם רק הטקסט במרכז וקווי זהב מעליו ומתחתיו. עדין ורציף.
3. **קלף מורם** — Card צר ממורכז עם צל `shadow-elegant`, הטקסט בפנים, ורווח לבן סביב. תחושה של "חותם".
4. **אנימציה עדינה** — הופעה בגלילה (fade-in) + הבהוב זהב על העיטור המרכזי, לכל אחת מהאופציות.

### היכן

ב-`src/pages/Index.tsx`, בין `</section>` של "The Tidings of Redemption" ל-`<section>` של "A Divine Blueprint".

### שאלה אליך

איזו וריאציה עיצובית להחיל — ברירת המחדל (נייבי + זהב), או אחת מ-1–4 לעיל? אפשר גם לשלב (למשל "פרגמנט שקוף" + אנימציה).
