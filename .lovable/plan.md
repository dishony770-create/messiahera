## הבעיה

ב-`index.html` יש שני תגי `<link rel="icon">`:
- שורה 15: מפנה ל-`/favicon.png` (הלוגו החדש — M זהב על נייבי) ✅
- שורה 75: מפנה ל-`/favicon.ico` (קובץ שנמחק) ❌

הדפדפן לוקח את התג האחרון, מנסה לטעון `/favicon.ico`, נכשל, ולא מציג סמל.

בנוסף, `public/favicon.png` שוקל ~900KB — כבד מדי ל-favicon.

## שינויים

1. **`index.html`** — מחיקת שורה 75 (`<link rel="icon" type="image/x-icon" href="/favicon.ico">`).
2. **`public/favicon.png`** — הקטנה ל-256×256 פיקסלים (מספיק ל-favicon + apple-touch-icon). הלוגו יישאר זהה, רק קטן יותר.

לאחר Publish הסמל יופיע. בפריוויו ייתכן שצריך רענון קשיח (Ctrl+Shift+R) בגלל cache.