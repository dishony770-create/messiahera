## Change

Add a gold outline (`-webkit-text-stroke`) plus a deeper dark drop-shadow to the hero H1 so the gold letters separate cleanly from both light skin tones and the dark tallit in the photo.

### Edit

File: `src/pages/Index.tsx` — hero `<h1>` (line ~140)

Update the className:
- Strengthen the layered shadow: heavier dark drop + small tight dark shadow for crisp edges, plus a subtle gold halo.
- Add a hairline gold stroke via arbitrary properties:
  `[-webkit-text-stroke:1px_hsl(var(--gold-rich))] [paint-order:stroke_fill]`
  (`paint-order: stroke fill` keeps the stroke from eating the letter interior.)

Final className shadow + stroke section becomes:
```
[paint-order:stroke_fill] [-webkit-text-stroke:1px_hsl(var(--gold-rich))] [text-shadow:0_2px_4px_rgba(0,0,0,0.95),0_4px_18px_rgba(0,0,0,0.85),0_0_28px_hsl(var(--gold-shine)/0.35)]
```

No other classes, components, or files change.
