## What to change

1. **Restore the previous resurrection clip** — regenerate `src/assets/geulah/resurrection.mp4` back to the earlier version (the one before the gravestone-lifting redo), since the user prefers the older aesthetic.

2. **Remove narration entirely** — no spoken voice in the video.

3. **Add ambient audio only**:
   - Lamb bleating (gentle, occasional)
   - Soft wind / nature ambience
   - Quiet, peaceful background music (pastoral/spiritual, low volume) that fits the Geulah/peace theme

4. **Re-mix and remux** `public/geulah-video.mp4`:
   - Concatenate the 8 clips (with the restored older resurrection clip)
   - Layer SFX (lamb + wind) at low volume (~0.25)
   - Layer soft music underneath at very low volume (~0.15) with fade-in/out
   - Mux back into the final mp4

5. **Update `Index.tsx`** — change the video `aria-label` to reflect "ambient sounds and gentle music" instead of narration.

## Technical notes

- Use ElevenLabs Sound Effects API for lamb bleats + wind ambience (≤22s each, can loop).
- Use ElevenLabs Music API for the soft pastoral background track (~35s to cover the full 34s video).
- ffmpeg mix: `amix` with weights, `afade` in/out, `-shortest` against video length.
- Restore previous resurrection by regenerating with the original prompt (peaceful resurrection / souls rising imagery — not the gravestone-lifting variant).
