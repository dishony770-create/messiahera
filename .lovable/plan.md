## תיקון כפתור WhatsApp שנחסם (ERR_BLOCKED_BY_RESPONSE על api.whatsapp.com)

### מה קורה
הקישור הנוכחי הוא `https://wa.me/19179140527?...`. בדפדפן בדסקטופ, `wa.me` מבצע redirect אוטומטי ל-`api.whatsapp.com/send?...` — וזה מה שנחסם אצלך (כנראה ע"י הרשת, אנטי-וירוס, או הרחבת דפדפן). הדף שראית הוא הודעת חסימה של Chrome, לא באג באתר.

### הפתרון
מחליפים את הקישור לפתרון חכם שמזהה את המכשיר:
- **במובייל** — `https://wa.me/19179140527?text=...` (פותח את האפליקציה ישירות, בלי redirect דרך api)
- **בדסקטופ** — `https://web.whatsapp.com/send?phone=19179140527&text=...` (פותח ישירות את WhatsApp Web, עוקף את `api.whatsapp.com` שנחסם)

מימוש: פונקציית `onClick` קצרה שבודקת את `navigator.userAgent` ופותחת את היעד הנכון ב-`window.open(..., "_blank", "noopener,noreferrer")`. ה-`href` יישאר על `wa.me` כ-fallback נגיש (במקרה שגולש כיבה JavaScript או על קוראי מסך).

### קובץ
- `src/pages/Contact.tsx` — הוספת `onClick` לאנקור הקיים של כרטיס הוואטסאפ. שאר העיצוב והאייקון נשארים זהים.
