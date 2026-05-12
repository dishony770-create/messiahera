## הכיוון

לוקחים את הפלטה הקלאסית הקיימת (בורדו עמוק + זהב עתיק על קלף שנהב) ומחיים אותה עם **זהב חי וזוהר** ו**בורדו עשיר יותר** — בלי לאבד את הטון המכובד של האתר. מוסיפים שכבת אינטראקציה עדינה ושובבה שמושכת עין על כל דף.

## טוקנים חדשים (index.css)

- **זהב חי** נוסף לצד הזהב העתיק: `--gold-rich`, `--gold-shine` (highlights), `--gold-deep` (לעומק).
- **בורדו עשיר**: `--burgundy-rich` (חי יותר ל-CTA), `--burgundy-deep` (לרקעים).
- גרדיאנטים חדשים: `--gradient-royal` (בורדו→זהב), `--gradient-shimmer` (לאפקט נצנוץ), `--gradient-radial-glow` (להילה ברקע).
- צל זוהר: `--shadow-glow-gold`, `--shadow-glow-burgundy`.
- קישוטים: `--pattern-stars` (SVG דק כרקע), `--ornament-divider`.

## אנימציות חדשות (tailwind.config.ts)

`shimmer`, `float`, `glow-pulse`, `gradient-shift`, `wiggle`, `bloom-in`, `marquee-slow`. כולן עדינות (1.5-6 שניות), מכבדות `prefers-reduced-motion`.

## גימיקים גלובליים (Header + Footer)

- **לוגו**: hover עם נצנוץ זהב חולף (shimmer דרך mask).
- **קישורי ניווט**: underline אנימטיבי בזהב חי + סקייל עדין בטקסט.
- **CTA "Donate"**: רקע גרדיאנט זהב→בורדו שזז לאט, glow פועם בזהב.
- **Footer**: divider קישוטי SVG (כוכבים/וי), אייקונים סוציאליים עם hover-bounce, רקע עם נצנוצים זעירים פזורים (CSS `radial-gradient`).

## דף הבית (Index)

- **Hero**: כוכבים זעירים זוהרים מרחפים מאחור (CSS-only, ~12 נקודות), כותרת עם `bloom-in` + underline זהב מתפתח, glow פועם סביב המעגל המרכזי.
- **כרטיסי ניווט (Read more)**: hover מרים, גבול זהב מואר, "→" שמחליק ימינה, רקע מקבל גוון בורדו עדין.
- **מובאות/ציטוטים**: גרשיים ענקיים זהב חי כקישוט רקע.
- **רקעי סקשנים**: alternation עדין בין parchment, parchment+stars, ו-radial-glow מרכזי.

## עמודי תוכן (About, Moshiach, TheRebbe, SevenLaws, Articles, 770)

- **חוט מקשר**: `gold-divider` משודרג עם אורנמנט קטן באמצע (◆ זהב).
- **scroll reveal**: כל בלוק תוכן (`<section>`, `<article>`) נכנס עם `fade-in` + slide קל. משתמשים ב-IntersectionObserver דרך hook קיים `use-reveal`.
- **כותרות פרק**: drop cap זהב חי באות הראשונה של פסקה ראשונה (כמו ספר עתיק).
- **רקע פרלקס**: שכבת רקע עם תנועה איטית מאוד ב-scroll (transform: translateY) — רק על hero של כל דף.
- **כפתורי "Read more" / "Begin"**: הופכים ל-pill עם גרדיאנט זהב→בורדו ו-glow ב-hover.

## טופס Contact ודף תודה

- **רקע**: blob זהב-בורדו רך מאחורי הכרטיס (filter: blur).
- **שדות**: focus state עם ring זהב חי + glow עדין, label שמרים את עצמו (floating).
- **כפתור Send**: gradient-shift תמידי + פ