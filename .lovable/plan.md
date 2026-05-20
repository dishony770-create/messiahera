## שינויים ב-`src/pages/AdminArticleEdit.tsx`

### 1. הזרקת תמונה במיקום הסמן בגוף הכתבה
- הוספת `useRef` ל-import, יצירת `bodyRef = useRef<HTMLTextAreaElement>(null)` ו-`cursorPos` state שמתעדכן ב-`onSelect` של ה-Textarea.
- חיבור `ref={bodyRef}` ו-`onSelect` ל-`<Textarea id="body" ...>`.
- שכתוב `insertImageIntoBody(url, caption, position)`:
  - בונה `![caption|position](url)`.
  - חוצה את `form.body` ב-`cursorPos` (fallback לסוף הטקסט).
  - מבטיח `\n\n` משני הצדדים כדי שה-Markdown parser יזהה בלוק עצמאי.
  - מעדכן את ה-form, מחזיר פוקוס ל-Textarea וממקם את הסמן בסוף הבלוק שהוזרק.
- טיפ קצר מעל רשימת התמונות: "Click in the body where you want the image, then press Insert into body."

### 2. הגבלת מקסימום 5 תמונות לכתבה
- קבוע `MAX_INLINE_IMAGES = 5` בראש הקובץ.
- ב-`onUploadImage` עבור `additional`: אם הגענו ל-5, toast שגיאה ועצירה.
- הצגת מונה `{count}/5 images` ליד הכותרת "Inline images", והשבתת `<Input type="file">` כשמלא.

### מחוץ לסקופ
- אין שינוי בסכימת ה-DB (`additional_images` כבר array).
- אין שינוי ב-`Markdown.tsx`, בעמוד הצפייה, או בתמונת ה-cover (לא נספרת ב-5).
