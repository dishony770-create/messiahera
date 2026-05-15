## Problem

The signature pad on `/community/join` does not draw anything when the user signs. Two bugs in `src/components/SignaturePad.tsx`:

1. **Invalid pen color.** `penColor="hsl(var(--foreground))"` is passed straight into the canvas 2D context as `strokeStyle`. The canvas API does not resolve CSS variables — the value is invalid and the browser silently falls back, so the stroke is effectively not visible (or not painted at all on the transparent background).
2. **Canvas drawing buffer never matches its CSS size.** `react-signature-canvas` sizes the underlying `<canvas>` via the HTML `width`/`height` attributes (default 300×150). We only style it with Tailwind `w-full h-44`, which scales the bitmap with CSS but leaves the internal coordinate space at 300×150. Result on most viewports: pointer coordinates land outside the drawable buffer, and on touch devices nothing appears under the finger.

## Fix

Update `src/components/SignaturePad.tsx`:

- Resolve the foreground color at runtime from the actual element (`getComputedStyle(...).color`) and pass that real color string to `penColor`. Refresh it if the theme changes.
- Wrap the `SignatureCanvas` in a sized container and use a `ResizeObserver` to set the canvas's `width`/`height` attributes to `clientWidth * devicePixelRatio` × `clientHeight * devicePixelRatio`, then scale the 2D context by `devicePixelRatio` so strokes stay crisp and aligned with the pointer. Re-apply on resize / orientation change.
- Keep `touch-none` on the canvas (already set) so mobile gestures don't scroll the page mid-stroke.
- No API changes — `SignaturePadHandle` (`isEmpty`, `toDataURL`, `clear`) stays the same, so `CommunityJoin.tsx` and the submit flow are untouched.

## Verification

- Open `/community/join` in the preview at the current 571px viewport, draw with the mouse → visible stroke that follows the cursor.
- Resize to desktop width and draw again → stroke still aligned, still crisp.
- Click "Clear" → canvas empties, `isEmpty()` returns true, submit button blocks submission until a new signature exists.
- Submit the form → `signature_data_url` in the payload is a non-empty PNG data URL containing the drawn strokes.
