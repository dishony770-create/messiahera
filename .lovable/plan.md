## Change

On mobile only, make the homepage Rebbe hero a bit shorter and crop more from the top so the framing sits tighter to the Rebbe's hat at the top while still showing his raised right hand (shalom) in the bottom portion. Desktop framing stays as is.

## Where

`src/pages/Index.tsx` — the Hero `<section>` (around lines 132-153). Two tiny class changes only:

1. The wrapper `flex min-h-[100vh] ...` → reduce mobile height. Use `min-h-[78vh] md:min-h-screen` so mobile is ~22% shorter and desktop stays full-viewport.
2. The `<img className="h-full w-full object-cover">` → add a mobile-specific object-position that pulls the focal point upward, then resets on desktop:
   `className="h-full w-full object-cover object-[center_28%] md:object-center"`.

`28%` shifts the visible window upward so the top of the frame meets the Rebbe's hat without cropping his raised right hand at the bottom. Headline overlay (`pb-8 / md:pb-12`) is unchanged so it still sits at the bottom.

## Files touched

- `src/pages/Index.tsx` — only the two className strings above.

No image regeneration, no other components.

## Verification

- 571px viewport (current preview): hero ~665px tall instead of full screen, top of image lands near the Rebbe's hat, raised right hand fully visible above the headline.
- ≥768px: hero unchanged (full-viewport, centered crop).
- If the crop is slightly off after the change, nudge `object-[center_28%]` to `25%`–`32%` until the hat sits at the very top edge.
