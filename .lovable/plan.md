## הסרת עמודת SEED מ-Admin Views

- בקובץ `src/pages/AdminViews.tsx`:
  - להסיר את ה-`<th>Seed</th>` ואת ה-`<td>` המתאים בכל שורה
  - להסיר את שדה `seedViews` מסוג `Row` ומאובייקטי השורות
  - למחוק את משפט ההסבר בתחתית ("Live views come from the database. Seed values…")

לא נדרשת מיגרציה — `seedViews` מגיע מקוד סטטי בלבד.