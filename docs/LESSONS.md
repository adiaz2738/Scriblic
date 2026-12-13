# Lessons learned (bugs that bit us — don't repeat)

1. **Double-click detection:** `onPointerDown` + `e.detail === 2` never works (`detail` is
   0 for pointer events). Use React's `onDoubleClick`.
2. **Stale refs vs state:** refs that mirror state via `useEffect` lag a render. A gesture
   that writes the ref synchronously (wheel zoom/pan) can be rolled back by the effect
   with a stale value. Track what you pushed (`pushedPanRef`/`pushedZoomRef`) and skip the
   sync for those values. Many wheel events can arrive in one frame.
3. **Wheel deltas:** Chrome sends ±100 per mouse notch, trackpads send tiny fractions, Firefox
   may use line mode. Mouse notch → fixed step (1.1×); pinch → proportional with a cap.
   Shift+wheel swaps deltaY into deltaX in browsers; handle both.
4. **Export must strip view state:** the live `#content-layer` has the pan/zoom `transform`;
   cloning it for export without removing the transform shifts and scales the image.
   Selection outlines/handles must also never leak into exports.
5. **Next.js client router cache** served stale dashboards/boards for ~30s (old background,
   old elements — and a risk of overwriting newer data on the next edit). `staleTimes:
   { dynamic: 0 }` in `next.config.js` fixes it.
6. **Debounced autosave is cancelled on unmount.** Always flush (`saveNow`) before
   navigating away.
7. **Theme and background must be one source of truth.** Storing "dark UI" separately from
   the board's background produced a dark UI on a white canvas.
8. **Stopped propagation hides clicks from the canvas handler.** "Close menu on outside
   click" has to be a `window` pointerdown listener in the capture phase, not a canvas
   handler (shape clicks stop propagation).
9. **z-index needs `position`.** A z-index on a static element does nothing.
10. **Mixed selections:** the panel logic assumed a single element type; `"mixed"` hid all
    type-specific controls. Use "applies to any selected element" and gate the actual
    patch per element type.
11. **Verifying:** an automated check passing does not mean it looks right. Screenshot it.
    Reproduce user-reported glitches (they were right every time); when two fixes fail,
    diagnose first.
12. **Don't test on production data.** Earlier Claude Code runs created junk boards
    ("DarkTest") on the live site. Use a Neon branch or a local stub.
13. **Sandbox limits:** the Claude sandbox cannot reach Neon or Google Fonts (allowlist);
    Kalam/Inter fall back to system fonts in local screenshots. The in-app browser can reach
    the live site.
14. **Clone depth:** the repo may be cloned shallow (`--depth 1`); that's why `git log` can
    look short.
