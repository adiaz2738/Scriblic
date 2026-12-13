# Style guide

## Product / visual design
- **Minimal and quiet.** Floating rounded panels, small type, lots of whitespace,
  nothing shouting. The canvas is the star.
- Hand-drawn look: text uses **Kalam** (cursive) on the canvas; UI uses **Inter**;
  small mono type for status text (`x, y · N objects · Saved`).
- Accent color: indigo `#4C5FF7`.
- Stroke palette: Graphite `#232326`, Indigo `#4C5FF7`, Teal `#12A594`,
  Amber `#DB8B1E`, Rose `#E5484D`, Paper `#F6F6F3`.
- Canvas backgrounds (6): Paper `#FFFFFF`, Ivory `#FBF8F2`, Mist `#F3F6F5`, Sky `#F1F5FB`,
  Slate `#20232B` (the navy), Ink `#121214` (near-black).
- Sketch styles: **Architect** (clean), **Artist**, **Cartoonist**. Corners: Sharp/Round.
- **The UI theme follows the board's background.** Dark background → dark UI and
  light strokes; light background → light UI. Never store theme separately from the
  background (this caused a real bug).
- Panels: top-left (home + board picker + board menu), top-center (tools), top-right
  (undo/redo/duplicate/save/export/import/delete/present), left properties panel
  (appears on selection), bottom-left zoom, bottom-right status.
- Match Excalidraw behavior where users expect it (modifier keys, snapping, zoom
  feel) — Excalidraw is the reference for "does this feel right".

## Code conventions
- **Inline styles + a small `<style>` block per component.** No Tailwind, no CSS
  modules, no new UI libraries unless doing a deliberate overhaul.
- Theme object `{ appBg, panelBg, panelBorder, ink, muted, hover, hud, shadow }`
  (`LIGHT`/`DARK` in `Whiteboard.tsx`, duplicated in `Dashboard.tsx` — update both).
- `components/Whiteboard.tsx` is intentionally one large loosely-typed component.
  Keep new engine code there (helpers above the component, state/handlers inside).
- **Undo/redo:** snapshot stacks. Wrap any undoable mutation in
  `beginChange()` / `endChange()`. Coalesce rapid repeats into one step
  (see arrow-key nudge).
- Refs mirror state for use in event handlers (`panRef`, `zoomRef`, `elementsRef`,
  `selectedIdsRef`, `snapRef`...). If a gesture writes a ref synchronously, make sure
  the state→ref sync effect can't roll it back with a stale value (`pushedPanRef`).
- Element geometry: boxes use `{x,y,w,h}` (text uses `width/height`);
  line/arrow/freehand use `points`. Arrows carry `startBinding/endBinding`,
  `elbowWaypoints`, `manuallyRouted`. Bound labels: `label`, `labelFontSize`,
  `labelAlign`.
- For mixed selections, style changes only apply to element types the property
  makes sense for (`STYLE_KEY_TYPES`).
- React gotchas learned here: use `onDoubleClick` (not `e.detail === 2` on
  pointerdown); `z-index` needs `position`; stop pointerdown propagation carefully —
  global "click outside" handlers must listen on `window` in capture phase.
- TypeScript is loose in the engine but `npx tsc --noEmit` must pass.
- Data fetching: board pages are server-rendered from the DB; Next's client router
  cache is disabled (`staleTimes` 0 in `next.config.js`) so boards are never stale.
- Commit messages: `fix: ...` / `feat: ...`, one line.
