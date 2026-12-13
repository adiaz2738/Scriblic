# Progress, backlog and known issues

_Last updated: 2026-12-13. Update this file whenever something ships or a priority changes._

## Shipped (newest first)
**Dec 2026 — chat-driven workflow (Claude commits/pushes directly)**
- Rotation handle (circle above the selection) for rectangle/diamond/ellipse/text/image/
  freehand. Shift = 15° steps. Labels rotate with the shape, bound arrows re-attach to the
  rotated side, resize works in the rotated frame, exports/thumbnails/share view honor it.
  Stored as `angle` (radians) on the element.
- Zoom: Ctrl+wheel is now a fixed ~10% per notch (was ~40%, jumped 100%→61%); stale-ref
  drift that made zoom land in inconsistent spots is fixed.
- Style panel works for mixed selections (Select All → Architect etc.).
- Board menu closes on any outside click (it used to sit on top of the properties panel).
- Zen mode keeps the top-left menu (+ "Exit zen" button).
- Stale data fix: Next client router cache disabled (boards/backgrounds no longer
  show old versions after navigating); home button flushes pending autosave; theme
  now follows the board background (no more dark UI on a white canvas).
- Dashboard thumbnails; Zen mode (Alt+Z); Snap-to-objects toggle (Alt+S); arrow-key
  nudge; command palette / shortcuts (Ctrl+/ or ?).
- Export image: exports no longer depend on current pan/zoom; preview fits its box;
  wheel pan/zoom no longer jitters (refs updated synchronously, deltaMode normalized).

**Earlier (built via Claude Code + prompts)**
- Core app: Next.js + Neon + Vercel + Blob; password gate; dashboard; autosave.
- Tools: rectangle/diamond/ellipse/line/arrow/freehand/text/eraser/frame/laser/image/
  embed/board-link. Sketchy rendering with 3 styles, sharp/round corners.
- Arrow binding, elbow routing with draggable waypoints, bound labels, text wrap with
  side-handle resize, solid fills with auto-contrast labels.
- Undo/redo snapshots, grouping, locking, layers, alignment + equal-spacing snapping
  with red guides, Alt+drag duplicate, multi-select, grid toggle, presentation mode.
- Export dialog (PNG/SVG/clipboard, scale options), JSON import/export with schema
  validation (Excalidraw files rejected).
- Public share links (`/share/[token]`, static + `?mode=dynamic`).
- Boards created: Homebuying Process (EN), Proceso de Compra de Vivienda (ES),
  DashTrackr migration plan, Client Activity.

## Backlog (agreed order for "feel and fun")
1. ~~Rotation handle~~ — shipped.
2. **Fade-on-hover eraser** (dim while dragging over, delete on release).
3. **Smoother laser pointer** (fading trail).
4. **Fill styles** (hachure, cross-hatch, solid) via the sketch renderer.
5. **Stickers / small shape library** for Bible study (cross, scroll, tablet, map pin).

## Backlog (other)
- Right-click context menu.
- "Link" (URL) on any element (waiting for Anthony's confirmation of behavior).
- Label size/align for multi-selection; batch alignment buttons polish.
- Bible timeline tool (events snapped along a dated line).
- Copy/paste elements between boards.
- Multi-select transform (resize/rotate a group of selected elements together).
- Elbow routing closer to Excalidraw (A* on a sparse node graph, Manhattan heuristic).
- Performance on large boards (needs a Network-tab timing capture first).
- Delete orphaned Vercel Blob files when images are removed.
- Dashboard thumbnails: optionally scale-to-fill for tall boards.

## Known issues / watch list
- **Ctrl+Z "everything disappears"**: reported earlier, Anthony believes it is fixed
  ("doesn't really delete everything"); could not be reproduced in automated tests.
  If he reports it again: diagnose with console tracing of `beginChange/endChange`
  and the snapshot stacks before changing code.
- Spanish board "Proceso de Compra de Vivienda" still has a **white** background saved;
  pick Slate once to make it dark.
- Neon is not reachable from the Claude sandbox, so DB writes can't be tested there —
  use the Neon MCP for queries or a local stub (see WORKFLOW.md).
- Leftover Neon branch `dev-test` can be deleted.
- Dashboard logo text renders as "criblic" next to an "S" badge (intentional: the badge
  is the S).

## Deployment checklist for each change
1. `git pull` → edit → `npx tsc --noEmit` → `npx next build`.
2. Verify visually (local with stub/test branch, or read-only on prod after deploy).
3. One-line commit `fix:`/`feat:`, push to `main`, confirm the Vercel deployment is READY.
