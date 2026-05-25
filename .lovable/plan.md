## Change

Strengthen the hero H1 so the gold text reads cleanly on the photo by stacking two effects in its existing `[text-shadow:...]` arbitrary class:

1. **Soft gold glow** — warm halo around each letter (lifts the gold off the image).
2. **Deep dark shadow** — increases contrast on light areas of the photo.

### Edit

File: `src/pages/Index.tsx` — hero `<h1>` (around line 140)

Replace the current single shadow:
```
[text-shadow:0_2px_12px_rgba(0,0,0,0.55)]
```
with a layered shadow (dark drop + gold glow):
```
[text-shadow:0_2px_14px_rgba(0,0,0,0.7),0_0_24px_hsl(var(--gold-shine)/0.45),0_0_2px_hsl(var(--gold-shine)/0.6)]
```

No other classes, components, or tokens change. Gold color stays as `text-[hsl(var(--gold-shine))]`.
