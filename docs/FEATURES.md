# Feature & shortcut reference (current behavior)

## Tools (toolbar, top-center)
Hand `H` · Select `1` · Rectangle `2` · Diamond `3` · Ellipse `4` · Arrow `5` ·
Line `6` · Draw `7` · Frame `F` (labeled section) · Text `8` · Eraser `9` ·
Laser `K` · plus Image, Link (board-to-board), Embed (iframe).

## Canvas navigation
- **Ctrl/Cmd + wheel:** zoom toward the cursor. Mouse wheel notch = fixed ~10% step;
  trackpad pinch = smooth proportional zoom. Range 10%–400%.
- **Wheel:** pan both axes · **Shift + wheel:** pan sideways · **Alt + wheel:** pan up/down.
- Hand tool, Space+drag or middle mouse: pan. Zoom buttons bottom-left.

## Editing
- Undo `Ctrl+Z`, redo `Ctrl+Shift+Z` / `Ctrl+Y`; select all `Ctrl+A`; duplicate `Ctrl+D`
  or **Alt+drag**; group `Ctrl+G`, ungroup `Ctrl+Shift+G`; lock `Ctrl+L`; delete `Del`;
  save now `Ctrl+S` (autosave also runs 700 ms after the last change).
- **Rotate:** drag the round handle above a selected shape/text/image/drawing;
  hold **Shift** for 15° steps. Lines/arrows/frames/embeds/links don't rotate.
- **Arrow keys** nudge the selection 1px, **Shift+arrow** 10px (one undo step per burst).
- **Shift** while drawing: straight lines / squares / circles; **Alt**: from center.
- **Snap to objects:** toggle with **Alt+S** or the switch in the board menu. When on,
  red guides snap to nearby edges/centers/equal spacing; **hold Ctrl** to flip it
  temporarily. When off, holding Ctrl enables it (original behavior).
- Double-click a shape to edit its label; double-click text/link/embed to edit.
- Style panel (left, appears on selection or when a drawing tool is active): layers,
  align (2+ selected), stroke, fill, label size/align (single shape), weight,
  sketch style, corners, opacity. **Works on mixed selections** (e.g. Select All →
  Architect) — each property only touches element types it applies to.
- Arrows bind to shapes, elbow routing with draggable waypoints.
- Solid fill colors auto-pick a readable label color.

## Views / modes
- **Zen mode:** `Alt+Z` or board menu → Zen. Hides the side/right panels and status;
  keeps the tool bar and the top-left menu. `Esc` (with nothing selected) or Alt+Z exits.
- **Presentation mode:** top-right button; hides all UI. `Esc` exits.
- **Command palette / shortcuts:** `Ctrl+/` or `?` (or board menu → Shortcuts).
  Type to filter; Enter runs; also lists shortcuts.
- Grid toggle and theme live in the board menu (top-left board name). Theme = board
  background (see STYLE.md).
- Laser pointer tool for presenting.

## Boards & dashboard
- Dashboard `/` lists boards with **thumbnail previews** (simplified render of the
  board's elements on its background color), rename, delete, new board.
- Board page `/board/[id]` server-rendered from Postgres, autosaves.
- Leaving a board (home button / "See all boards") flushes any pending save first.
- Share: "Make public" in the board menu creates `/share/[token]`
  (`?mode=dynamic` = pan/zoom viewer, otherwise static).

## Import / export
- **Export image** dialog: PNG / SVG / copy to clipboard; Background and Dark-mode
  toggles; Scale Fit (~2000px longest side) / 1x / 2x / 3x; "Selection only" vs
  "Whole board" when something is selected. Exports are independent of the current
  pan/zoom (the on-screen transform is stripped from the cloned layer).
- Save/Import `.json` in Scriblic's own schema (validated by `isScriblicExport`;
  foreign Excalidraw files are rejected with a clear message).
