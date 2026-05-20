## Autoplay for YouTube embed

Update `src/components/YouTubeEmbed.tsx` so the embedded video starts playing automatically.

### Change
In the `src` URL, add autoplay parameters:
- `autoplay=1` — start playback automatically
- `mute=1` — required by browsers, otherwise autoplay is blocked
- `playsinline=1` — keep inline on mobile (no fullscreen takeover)
- keep existing `rel=0&modestbranding=1`

Result: `https://www.youtube-nocookie.com/embed/{id}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`

### Notes
- The video will start muted. The viewer can unmute via the player controls. This is the only reliable way to autoplay in modern browsers.
- Affects every place `<YouTubeEmbed />` is used (homepage Era of Redemption video and the admin preview). If you want autoplay only on the homepage, tell me and I'll add an `autoplay` prop instead.
