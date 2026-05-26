## עיצוב הכיתוב MESSIAH ERA כלוגו בכותרת ובפוטר

### השינוי
פיצול הכיתוב `MESSIAHERA` לשני חלקים עם רווח, כאשר `ERA` מוצג קטן יותר ובצבע מנוגד לזהב — ייראה כמו wordmark מעוצב.

**הצגה חזותית:**
```
MESSIAH  era
^^^^^^^  ^^^
זהב גדול  קטן, צבע אחר (accent burgundy/cream)
serif    sans uppercase tracking רחב
```

### קבצים
1. **`src/components/layout/Header.tsx`** — בשורה ~45 (`<span className="shimmer-on-hover ... text-gold-shine">MESSIAHERA</span>`) להחליף ל:
   ```tsx
   <span className="inline-flex items-baseline gap-2">
     <span className="shimmer-on-hover font-serif text-xl text-gold-shine md:text-2xl">MESSIAH</span>
     <span className="font-sans text-[0.6rem] uppercase tracking-[0.4em] text-accent md:text-xs">era</span>
   </span>
   ```

2. **`src/components/layout/Footer.tsx`** — בשורה ~33 (`<h3 ... >MESSIAHERA</h3>`) להחליף לאותה מבנה ב-`h3`, עם גדלים מעט גדולים יותר:
   ```tsx
   <h3 className="inline-flex items-baseline gap-2.5">
     <span className="shimmer-on-hover font-serif text-2xl text-gold-shine">MESSIAH</span>
     <span className="font-sans text-xs uppercase tracking-[0.4em] text-accent">era</span>
   </h3>
   ```

### בחירת הצבע ל-ERA
שימוש ב-`text-accent` (זהב חם יותר ועדין מ-gold-shine) ליצירת ניגוד עדין. אם לא ייראה טוב במקום ניתן גם להחליף ל-`text-burgundy` או `text-primary-foreground/70` — אבדוק בתצוגה. אין שינוי בטוקני הצבע בקובץ ה-CSS.

לא נוגעים בלוגיקה, ב-routing, או בקבצים אחרים.
