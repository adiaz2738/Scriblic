"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  MousePointer2,
  Square,
  Diamond,
  Circle,
  ArrowRight,
  Minus,
  Pencil,
  Type,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  ZoomIn,
  ZoomOut,
  Copy,
  Image as ImageIcon,
  Link2,
  Globe,
  Save,
  Upload,
  ChevronDown,
  Plus,
  Pencil as PencilIcon,
  Sun,
  Moon,
  Home,
  Hand,
  Lock,
  Clipboard,
  Code2,
  ImageDown,
  Flashlight,
  Presentation,
  Check,
  X,
  ChevronsDown,
  ChevronUp,
  ChevronsUp,
  AlertTriangle,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  Frame as FrameIcon,
  Focus,
  Magnet,
  Command as CommandIcon,
} from "lucide-react";

/* ---------------------------------------------------------------
   Theme
----------------------------------------------------------------*/
export const LIGHT = {
  appBg: "#F6F6F3",
  panelBg: "rgba(255,255,255,0.94)",
  panelBorder: "#E6E6E1",
  ink: "#232326",
  muted: "#9A9AA2",
  hover: "#F0F0EE",
  hud: "#B9B9B4",
  shadow: "0 8px 24px rgba(30,30,32,0.08)",
};
const DARK = {
  appBg: "#1B1B1D",
  panelBg: "rgba(32,32,35,0.92)",
  panelBorder: "#3A3A3E",
  ink: "#EDEDEC",
  muted: "#8F8F96",
  hover: "#2B2B2F",
  hud: "#5C5C61",
  shadow: "0 8px 24px rgba(0,0,0,0.35)",
};

const CANVAS_BACKGROUNDS = [
  { name: "Paper", value: "#FFFFFF", dot: "#E4E4E0" },
  { name: "Ivory", value: "#FBF8F2", dot: "#E9E2D3" },
  { name: "Mist", value: "#F3F6F5", dot: "#DCE4E2" },
  { name: "Sky", value: "#F1F5FB", dot: "#DCE5F1" },
  { name: "Slate", value: "#20232B", dot: "#343945" },
  { name: "Ink", value: "#121214", dot: "#2A2A2D" },
];

const STROKE_COLORS = [
  { name: "Graphite", value: "#232326" },
  { name: "Indigo", value: "#4C5FF7" },
  { name: "Teal", value: "#12A594" },
  { name: "Amber", value: "#DB8B1E" },
  { name: "Rose", value: "#E5484D" },
  { name: "Paper", value: "#F6F6F3" },
];

const FILL_COLORS = [
  { name: "None", value: "transparent" },
  { name: "Indigo", value: "#EEF1FF" },
  { name: "Teal", value: "#E7F8F5" },
  { name: "Amber", value: "#FDF3E3" },
  { name: "Rose", value: "#FCEAEA" },
  // Solid/saturated fills for grouping boxes by role/category. Labels on
  // these switch to light text automatically (see labelColorFor).
  { name: "Solid Gray", value: "#5B6270" },
  { name: "Solid Blue", value: "#2F5FD0" },
  { name: "Solid Green", value: "#2E8B57" },
  { name: "Solid Orange", value: "#D9730D" },
];

const STROKE_WIDTHS = [
  { label: "S", value: 1.5 },
  { label: "M", value: 3.5 },
  { label: "L", value: 7 },
];

const FONT_SIZES = [
  { label: "S", value: 16 },
  { label: "M", value: 24 },
  { label: "L", value: 36 },
  { label: "XL", value: 52 },
];
// Free-transform (drag-corner) text resizing scales font size continuously
// rather than snapping to a FONT_SIZES preset — clamp its floor to the same
// smallest preset so that path can't produce illegibly small text either.
const MIN_FONT_SIZE = FONT_SIZES[0].value;

const TEXT_ALIGNS = [
  { value: "left", icon: AlignLeft },
  { value: "center", icon: AlignCenter },
  { value: "right", icon: AlignRight },
];

// Multi-select alignment actions — align every selected element's edge/
// center on the given axis to the overall selection's own bounding box.
const ALIGN_ACTIONS = [
  { mode: "left", icon: AlignHorizontalJustifyStart, title: "Align left" },
  { mode: "centerH", icon: AlignHorizontalJustifyCenter, title: "Align center (horizontal)" },
  { mode: "right", icon: AlignHorizontalJustifyEnd, title: "Align right" },
  { mode: "top", icon: AlignVerticalJustifyStart, title: "Align top" },
  { mode: "centerV", icon: AlignVerticalJustifyCenter, title: "Align middle (vertical)" },
  { mode: "bottom", icon: AlignVerticalJustifyEnd, title: "Align bottom" },
];

const ROUGHNESS = [
  { label: "Architect", value: "architect", amp: 0.5, passes: 1 },
  { label: "Artist", value: "artist", amp: 1.7, passes: 2 },
  { label: "Cartoonist", value: "cartoonist", amp: 3.4, passes: 2 },
];

const TOOLS = [
  { id: "hand", icon: Hand, label: "Hand", key: "h" },
  { id: "select", icon: MousePointer2, label: "Select", key: "1" },
  { id: "rectangle", icon: Square, label: "Rectangle", key: "2" },
  { id: "diamond", icon: Diamond, label: "Diamond", key: "3" },
  { id: "ellipse", icon: Circle, label: "Ellipse", key: "4" },
  { id: "arrow", icon: ArrowRight, label: "Arrow", key: "5" },
  { id: "line", icon: Minus, label: "Line", key: "6" },
  { id: "freehand", icon: Pencil, label: "Draw", key: "7" },
  { id: "frame", icon: FrameIcon, label: "Frame (labeled section)", key: "f" },
  { id: "text", icon: Type, label: "Text", key: "8" },
  { id: "eraser", icon: Eraser, label: "Eraser", key: "9" },
  { id: "laser", icon: Flashlight, label: "Laser", key: "k" },
];

const FILL_TYPES = ["rectangle", "diamond", "ellipse"];
const WEIGHT_TYPES = ["rectangle", "diamond", "ellipse", "line", "arrow", "freehand"];
const SKETCH_TYPES = ["rectangle", "diamond", "ellipse", "line", "arrow"];
const STROKELESS_TYPES = ["image", "embed"];
const BOX_TYPES = ["rectangle", "diamond", "ellipse", "text", "image", "embed", "link", "frame"];
const ALIGNABLE_TYPES = ["rectangle", "diamond", "ellipse", "text"];
const STYLE_KEY_TYPES = {
  stroke: (t) => !STROKELESS_TYPES.includes(t),
  fill: (t) => FILL_TYPES.includes(t),
  strokeWidth: (t) => WEIGHT_TYPES.includes(t),
  roughness: (t) => SKETCH_TYPES.includes(t),
  edges: (t) => EDGE_TYPES.includes(t),
};
const LABELABLE_TYPES = ["rectangle", "diamond", "ellipse"];
const EDGE_TYPES = ["rectangle", "diamond"];
const EDGES = [{ label: "Sharp", value: "sharp" }, { label: "Round", value: "round" }];
// Frame label strip (top-left of a frame): fixed font, height of the strip,
// and the widest it's allowed to render/edit before being clipped to the frame.
const FRAME_LABEL_FONT = 15;
const FRAME_LABEL_H = 28;
const FRAME_LABEL_MAX_W = 320;

// Minimum distance a DEFAULT (auto-computed) elbow path extends past a
// bound shape's edge before it's allowed to bend — without this, two
// endpoints exiting the same-facing side (e.g. both bottoms, as in a
// loop-around connector) cross over at roughly the midpoint of two
// already-tiny exit offsets, hugging both shapes with almost no visible
// breathing room. This only affects the initial route; a user can still
// drag any segment/waypoint closer to a shape afterward.
const ELBOW_CLEARANCE = 32;
// startSide/endSide ('l'|'r'|'t'|'b'), when known from an actual shape
// binding, say which side of that shape the point exits/enters from — so
// the bend matches the side that actually faces the other shape rather
// than being re-guessed from the raw endpoint delta (which can disagree
// with the binding near a 45-degree relative position).
//
// Every arrow is routed through here (there's no separate "straight" type
// any more) — a direct, unbent line is just the special case where the
// route naturally needs zero bends: neither end is bound to anything (a
// freely-drawn arrow keeps whatever angle it was drawn at), or both ends
// are bound on the same axis and already line up, so a "bend" would only
// insert redundant collinear points that render as extra sketchy wobble
// instead of one clean segment.
const STRAIGHT_EPS = 0.5;
function elbowPoints(p1, p2, startSide, endSide) {
  if (!startSide && !endSide) return [p1, p2];
  if (startSide && endSide) {
    const startAxis = SIDE_TO_AXIS[startSide], endAxis = SIDE_TO_AXIS[endSide];
    if (startAxis === endAxis) {
      if (startSide === endSide) {
        // Same shape-relative side facing the same direction — a plain
        // midpoint crossover would sit right on top of both shapes since
        // the two exit offsets are nearly identical. Extend past whichever
        // exit point is furthest out instead, so the crossing segment
        // clears both shapes with real (not near-zero) spacing.
        if (startAxis === "h") {
          const sign = startSide === "r" ? 1 : -1;
          const crossX = sign > 0 ? Math.max(p1.x, p2.x) + ELBOW_CLEARANCE : Math.min(p1.x, p2.x) - ELBOW_CLEARANCE;
          return [p1, { x: crossX, y: p1.y }, { x: crossX, y: p2.y }, p2];
        }
        const sign = startSide === "b" ? 1 : -1;
        const crossY = sign > 0 ? Math.max(p1.y, p2.y) + ELBOW_CLEARANCE : Math.min(p1.y, p2.y) - ELBOW_CLEARANCE;
        return [p1, { x: p1.x, y: crossY }, { x: p2.x, y: crossY }, p2];
      }
      if (startAxis === "h") {
        if (Math.abs(p1.y - p2.y) < STRAIGHT_EPS) return [p1, p2];
        const midX = p1.x + (p2.x - p1.x) / 2;
        return [p1, { x: midX, y: p1.y }, { x: midX, y: p2.y }, p2];
      }
      if (Math.abs(p1.x - p2.x) < STRAIGHT_EPS) return [p1, p2];
      const midY = p1.y + (p2.y - p1.y) / 2;
      return [p1, { x: p1.x, y: midY }, { x: p2.x, y: midY }, p2];
    }
    // Mixed orientation: a single L-bend still exits/enters each shape
    // straight on its own facing side.
    return startAxis === "h" ? [p1, { x: p2.x, y: p1.y }, p2] : [p1, { x: p1.x, y: p2.y }, p2];
  }
  const midX = p1.x + (p2.x - p1.x) / 2;
  if (Math.abs(p2.x - p1.x) > Math.abs(p2.y - p1.y)) {
    return [p1, { x: midX, y: p1.y }, { x: midX, y: p2.y }, p2];
  }
  const midY = p1.y + (p2.y - p1.y) / 2;
  return [p1, { x: p1.x, y: midY }, { x: p2.x, y: midY }, p2];
}
// Axis-aligned segment vs. rect overlap test — used by the elbow router to
// check whether a candidate grid edge would cut through an obstacle. Segments
// here are always horizontal or vertical (orthogonal routing only), so this
// is a simple per-axis range check rather than a general clip test.
function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  const rx1 = rect.x, ry1 = rect.y, rx2 = rect.x + rect.w, ry2 = rect.y + rect.h;
  if (y1 === y2) {
    if (y1 <= ry1 || y1 >= ry2) return false;
    const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
    return maxX > rx1 && minX < rx2;
  }
  if (x1 === x2) {
    if (x1 <= rx1 || x1 >= rx2) return false;
    const minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
    return maxY > ry1 && minY < ry2;
  }
  const segBox = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
  return rectsIntersect(segBox, rect);
}
// Collects the obstacle bboxes an elbow arrow's route should avoid: every
// bindable shape (rectangle/diamond/ellipse/image/embed/link) except the
// arrow itself and whatever it's actually bound to at each end, restricted to
// shapes near the endpoints (checked by the caller via computeElbowRoute's
// own bounding-rect filter) so the routing grid stays small regardless of
// total board size.
function collectElbowObstacles(elements, arrowEl) {
  const excludeIds = new Set([arrowEl.id]);
  if (arrowEl.startBinding) excludeIds.add(arrowEl.startBinding.elementId);
  if (arrowEl.endBinding) excludeIds.add(arrowEl.endBinding.elementId);
  return elements
    .filter((el) => !excludeIds.has(el.id) && BINDABLE_TYPES.includes(el.type))
    .map((el) => getVisualBBox(el));
}
// Grid-based orthogonal pathfinder: routes an elbow arrow from p1 to p2
// around any obstacle bboxes sitting between them, instead of the naive
// straight L/Z bend from elbowPoints (which has no obstacle awareness at
// all). Builds a sparse grid from the endpoints' and each nearby obstacle's
// padded edges, then runs a minimize-turns-then-length shortest path search
// (Dijkstra over (node, incoming-direction) states) so the result prefers
// the fewest bends, like Excalidraw's elbow routing. Falls back to the cheap
// elbowPoints() when there are no relevant obstacles or the search fails.
function computeElbowRoute(p1, p2, startSide, endSide, obstacles) {
  // Neither end bound to anything — a freely-drawn arrow keeps exactly the
  // angle it was drawn at, never obstacle-routed or auto-bent, regardless
  // of what happens to sit between its two points.
  if (!startSide && !endSide) return [p1, p2];
  const startAxis = SIDE_TO_AXIS[startSide], endAxis = SIDE_TO_AXIS[endSide];
  const fallback = () => elbowPoints(p1, p2, startSide, endSide);
  if (!obstacles || obstacles.length === 0) return fallback();

  const PAD = 12;
  const MARGIN = 30;
  const boundsBox = {
    x: Math.min(p1.x, p2.x) - MARGIN,
    y: Math.min(p1.y, p2.y) - MARGIN,
    w: Math.abs(p2.x - p1.x) + MARGIN * 2,
    h: Math.abs(p2.y - p1.y) + MARGIN * 2,
  };
  const relevant = obstacles.filter((o) => rectsIntersect(o, boundsBox));
  if (relevant.length === 0) return fallback();

  const padded = relevant.map((o) => ({ x: o.x - PAD, y: o.y - PAD, w: o.w + PAD * 2, h: o.h + PAD * 2 }));
  const insideAnyObstacle = (x, y) => padded.some((o) => x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h);
  const segBlocked = (ax, ay, bx, by) => padded.some((o) => segmentIntersectsRect(ax, ay, bx, by, o));

  const xsSet = new Set([p1.x, p2.x]);
  const ysSet = new Set([p1.y, p2.y]);
  for (const o of padded) {
    xsSet.add(o.x); xsSet.add(o.x + o.w);
    ysSet.add(o.y); ysSet.add(o.y + o.h);
  }
  const xs = [...xsSet].sort((a, b) => a - b);
  const ys = [...ysSet].sort((a, b) => a - b);

  const nodes = [];
  const nodeIndex = new Map();
  for (const x of xs) {
    for (const y of ys) {
      if (insideAnyObstacle(x, y)) continue;
      nodeIndex.set(`${x},${y}`, nodes.length);
      nodes.push({ x, y });
    }
  }
  const startIdx = nodeIndex.get(`${p1.x},${p1.y}`);
  const endIdx = nodeIndex.get(`${p2.x},${p2.y}`);
  if (startIdx === undefined || endIdx === undefined) return fallback();

  const byX = new Map(), byY = new Map();
  nodes.forEach((n, i) => {
    if (!byX.has(n.x)) byX.set(n.x, []);
    byX.get(n.x).push({ y: n.y, idx: i });
    if (!byY.has(n.y)) byY.set(n.y, []);
    byY.get(n.y).push({ x: n.x, idx: i });
  });
  byX.forEach((list) => list.sort((a, b) => a.y - b.y));
  byY.forEach((list) => list.sort((a, b) => a.x - b.x));

  const adj = nodes.map(() => []);
  byX.forEach((list) => {
    for (let i = 0; i < list.length - 1; i++) {
      const a = list[i], b = list[i + 1];
      const na = nodes[a.idx], nb = nodes[b.idx];
      if (!segBlocked(na.x, na.y, nb.x, nb.y)) {
        adj[a.idx].push({ to: b.idx, dir: "v" });
        adj[b.idx].push({ to: a.idx, dir: "v" });
      }
    }
  });
  byY.forEach((list) => {
    for (let i = 0; i < list.length - 1; i++) {
      const a = list[i], b = list[i + 1];
      const na = nodes[a.idx], nb = nodes[b.idx];
      if (!segBlocked(na.x, na.y, nb.x, nb.y)) {
        adj[a.idx].push({ to: b.idx, dir: "h" });
        adj[b.idx].push({ to: a.idx, dir: "h" });
      }
    }
  });

  const BEND_PENALTY = 75;
  const startDir = startAxis === "h" ? "h" : startAxis === "v" ? "v" : "none";
  const endDirRequired = endAxis === "h" ? "h" : endAxis === "v" ? "v" : null;
  const stateKey = (idx, dir) => `${idx}|${dir}`;

  const dist = new Map([[stateKey(startIdx, startDir), 0]]);
  const prevMap = new Map();
  const queue = [{ idx: startIdx, dir: startDir, cost: 0 }];
  let finalState = null;

  while (queue.length) {
    let mi = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].cost < queue[mi].cost) mi = i;
    const cur = queue.splice(mi, 1)[0];
    const curKey = stateKey(cur.idx, cur.dir);
    if (dist.get(curKey) < cur.cost) continue;
    if (cur.idx === endIdx && (!endDirRequired || cur.dir === endDirRequired || cur.dir === "none")) {
      finalState = cur;
      break;
    }
    for (const edge of adj[cur.idx]) {
      const a = nodes[cur.idx], b = nodes[edge.to];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const bend = cur.dir !== "none" && cur.dir !== edge.dir ? BEND_PENALTY : 0;
      const newCost = cur.cost + length + bend;
      const key = stateKey(edge.to, edge.dir);
      if (!dist.has(key) || newCost < dist.get(key)) {
        dist.set(key, newCost);
        prevMap.set(key, curKey);
        queue.push({ idx: edge.to, dir: edge.dir, cost: newCost });
      }
    }
  }
  if (!finalState) return fallback();

  const pathKeys = [stateKey(finalState.idx, finalState.dir)];
  while (prevMap.has(pathKeys[pathKeys.length - 1])) {
    pathKeys.push(prevMap.get(pathKeys[pathKeys.length - 1]));
  }
  pathKeys.reverse();
  const rawPoints = pathKeys.map((k) => nodes[parseInt(k.split("|")[0], 10)]);

  // Collapse consecutive collinear points into a single bend.
  const collapsed = [];
  for (const pt of rawPoints) {
    if (collapsed.length >= 2) {
      const a = collapsed[collapsed.length - 2], b = collapsed[collapsed.length - 1];
      if ((a.x === b.x && b.x === pt.x) || (a.y === b.y && b.y === pt.y)) {
        collapsed[collapsed.length - 1] = pt;
        continue;
      }
    }
    collapsed.push(pt);
  }
  return collapsed;
}

function relativeLuminance(hex) {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function defaultStrokeForBg(bgHex) {
  const paper = STROKE_COLORS.find((c) => c.name === "Paper").value;
  const graphite = STROKE_COLORS.find((c) => c.name === "Graphite").value;
  return relativeLuminance(bgHex) < 0.5 ? paper : graphite;
}
// Label text color for a shape: normally the shape's stroke, but on a dark
// solid fill the stroke (e.g. graphite) would be unreadable, so use a light
// color there instead. Mirrors defaultStrokeForBg's luminance threshold.
// Computed live at render time (never stored). With an opaque fill, the fill
// alone decides the text color — NOT el.stroke, because a theme/background
// toggle rewrites default-colored strokes (graphite <-> paper) in the stored
// element data, which would leave e.g. light text on a pastel fill. With no
// fill the label sits on the canvas, where the stroke already tracks the theme.
function labelColorFor(el) {
  if (el.fill && /^#[0-9a-fA-F]{6}$/.test(el.fill)) {
    return relativeLuminance(el.fill) < 0.5 ? "#FFFFFF" : STROKE_COLORS[0].value;
  }
  return el.stroke;
}
// Elements fully inside a frame's bounds (excluding the frame itself) —
// these travel with the frame when it's dragged.
function elementsInsideFrame(frame, all) {
  return all.filter((o) => {
    if (o.id === frame.id || o.locked) return false;
    const b = getVisualBBox(o);
    return b.x >= frame.x && b.y >= frame.y && b.x + b.w <= frame.x + frame.w && b.y + b.h <= frame.y + frame.h;
  });
}

/* ---------------------------------------------------------------
   Geometry / sketch helpers
----------------------------------------------------------------*/
let idCounter = 0;
const genId = () => `el_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
function roughnessInfo(key) {
  return ROUGHNESS.find((r) => r.value === key) || ROUGHNESS[1];
}
function jitteredSegment(x1, y1, x2, y2, rand, amp) {
  const mx = (x1 + x2) / 2 + (rand() - 0.5) * amp * 2;
  const my = (y1 + y2) / 2 + (rand() - 0.5) * amp * 2;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${mx.toFixed(2)} ${my.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}
function sketchyPath(points, seed, roughnessKey, closed) {
  const { amp, passes } = roughnessInfo(roughnessKey);
  const rand = seededRandom(seed || 1);
  const pts = closed ? [...points, points[0]] : points;
  let d = "";
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      d += jitteredSegment(x1, y1, x2, y2, rand, amp) + " ";
    }
  }
  return d;
}
function cornerCuts(points, radius) {
  const n = points.length;
  return points.map((p, i) => {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const toPrev = [prev[0] - p[0], prev[1] - p[1]];
    const toNext = [next[0] - p[0], next[1] - p[1]];
    const lenPrev = Math.hypot(toPrev[0], toPrev[1]) || 1;
    const lenNext = Math.hypot(toNext[0], toNext[1]) || 1;
    const r = Math.min(radius, lenPrev / 2, lenNext / 2);
    return {
      p,
      a: [p[0] + (toPrev[0] / lenPrev) * r, p[1] + (toPrev[1] / lenPrev) * r],
      b: [p[0] + (toNext[0] / lenNext) * r, p[1] + (toNext[1] / lenNext) * r],
    };
  });
}
function sketchyRoundedPath(points, seed, roughnessKey, radius) {
  const { amp, passes } = roughnessInfo(roughnessKey);
  const rand = seededRandom(seed || 1);
  const n = points.length;
  const corners = cornerCuts(points, radius);
  let d = "";
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < n; i++) {
      const from = corners[i];
      const to = corners[(i + 1) % n];
      d += jitteredSegment(from.b[0], from.b[1], to.a[0], to.a[1], rand, amp) + " ";
      d += `M ${to.a[0].toFixed(2)} ${to.a[1].toFixed(2)} Q ${to.p[0].toFixed(2)} ${to.p[1].toFixed(2)} ${to.b[0].toFixed(2)} ${to.b[1].toFixed(2)} `;
    }
  }
  return d;
}
function roundedPolygonPath(points, radius) {
  const n = points.length;
  const corners = cornerCuts(points, radius);
  let d = `M ${corners[0].b[0].toFixed(2)} ${corners[0].b[1].toFixed(2)} `;
  for (let i = 1; i <= n; i++) {
    const c = corners[i % n];
    d += `L ${c.a[0].toFixed(2)} ${c.a[1].toFixed(2)} Q ${c.p[0].toFixed(2)} ${c.p[1].toFixed(2)} ${c.b[0].toFixed(2)} ${c.b[1].toFixed(2)} `;
  }
  return d + "Z";
}
function ellipsePoints(cx, cy, rx, ry, segments = undefined) {
  const n = segments || Math.max(24, Math.min(96, Math.round((rx + ry) * 0.5)));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
function smoothFreehandPath(points) {
  if (points.length < 2) return "";
  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)} `;
  for (let i = 1; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    d += `Q ${x1.toFixed(2)} ${y1.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)} `;
  }
  const last = points[points.length - 1];
  d += `L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
  return d;
}
// "Fit" export scale target: the longer side of the exported content lands
// at this many px, regardless of scale.
const FIT_TARGET_SIZE = 2000;

export function getBBox(el) {
  // Height is derived live from the actual wrapped line count rather than
  // trusting the stored `height` field — that field can drift from what
  // actually renders (e.g. a boundary-width rounding difference, or a
  // font-size change that didn't re-wrap), and a stale/undersized bbox here
  // silently breaks hit-testing (double-click-to-edit, selection) on
  // whatever line falls outside it.
  if (el.type === "text") {
    const w = el.width || 40;
    return { x: el.x, y: el.y, w, h: textWrappedHeight(el.text, el.fontSize, w) };
  }
  if (BOX_TYPES.includes(el.type)) return { x: el.x, y: el.y, w: el.w || 40, h: el.h || 30 };
  if (el.type === "line" || el.type === "arrow" || el.type === "freehand") {
    const allPoints = el.elbowWaypoints && el.elbowWaypoints.length ? [...el.points, ...el.elbowWaypoints] : el.points;
    const xs = allPoints.map((p) => p.x);
    const ys = allPoints.map((p) => p.y);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }
  return { x: 0, y: 0, w: 0, h: 0 };
}
// Rotation: box-like elements (and freehand strokes) carry an optional
// `angle` in radians, applied around the center of their unrotated bbox.
// Geometry stays stored unrotated (x/y/w/h, points); rendering, hit-testing,
// bind points and handles transform through these helpers.
const ROTATABLE_TYPES = ["rectangle", "diamond", "ellipse", "text", "image", "freehand"];
function elAngle(el) {
  return el && el.angle && ROTATABLE_TYPES.includes(el.type) ? el.angle : 0;
}
function rotatePoint(px, py, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a), dx = px - cx, dy = py - cy;
  return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
}
// World point → the element's unrotated (local) frame.
function toLocalPoint(el, x, y) {
  const a = elAngle(el);
  if (!a) return { x, y };
  const b = getBBox(el);
  return rotatePoint(x, y, b.x + b.w / 2, b.y + b.h / 2, -a);
}
function toWorldPoint(el, x, y) {
  const a = elAngle(el);
  if (!a) return { x, y };
  const b = getBBox(el);
  return rotatePoint(x, y, b.x + b.w / 2, b.y + b.h / 2, a);
}
// Axis-aligned box around the element as it actually appears (rotated).
export function getVisualBBox(el) {
  const b = getBBox(el);
  const a = elAngle(el);
  if (!a) return b;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const pts = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].map(([px, py]) => rotatePoint(px, py, cx, cy, a));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
function rotateTransform(el) {
  const a = elAngle(el);
  if (!a) return undefined;
  const b = getBBox(el);
  return `rotate(${((a * 180) / Math.PI).toFixed(3)} ${(b.x + b.w / 2).toFixed(2)} ${(b.y + b.h / 2).toFixed(2)})`;
}
// Bounding box of a whole element set, padded — shared by every export path
// (SVG string, canvas rasterization, and the dialog's output-size readout)
// so they always agree on content size.
export function getElementsBBox(els, padding = 40) {
  const boxes = els.map(getVisualBBox);
  const minX = Math.min(...boxes.map((b) => b.x)) - padding, minY = Math.min(...boxes.map((b) => b.y)) - padding;
  const maxX = Math.max(...boxes.map((b) => b.x + b.w)) + padding, maxY = Math.max(...boxes.map((b) => b.y + b.h)) + padding;
  return { minX, minY, w: Math.max(50, maxX - minX), h: Math.max(50, maxY - minY) };
}
function rectsIntersect(a, b) {
  return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
}
// Finds edge/center alignments between activeBBox and every other element's
// bbox, within `threshold` world units. Returns guide lines to render plus
// the `delta` needed to snap the active shape onto each match.
// Each guide is tagged with which part of activeBBox produced it ('left'/
// 'right'/'centerX' for vertical, 'top'/'bottom'/'centerY' for horizontal)
// so callers can tell a coincidental match on a STATIC edge (e.g. the left
// edge during an "e"-handle resize, which never moves) apart from a match
// on the edge actually being dragged — only the latter should drive a snap,
// though both are worth *displaying* as confirmation.
function getAlignmentGuides(activeBBox, otherElements, threshold = 6) {
  const guides = { vertical: [], horizontal: [] };
  const aLeft = activeBBox.x, aRight = activeBBox.x + activeBBox.w;
  const aCenterX = activeBBox.x + activeBBox.w / 2;
  const aTop = activeBBox.y, aBottom = activeBBox.y + activeBBox.h;
  const aCenterY = activeBBox.y + activeBBox.h / 2;
  for (const el of otherElements) {
    const b = getVisualBBox(el);
    const oLeft = b.x, oRight = b.x + b.w, oCenterX = b.x + b.w / 2;
    const oTop = b.y, oBottom = b.y + b.h, oCenterY = b.y + b.h / 2;
    for (const [edge, a, o] of [["left", aLeft, oLeft], ["right", aRight, oRight], ["centerX", aCenterX, oCenterX], ["left", aLeft, oRight], ["right", aRight, oLeft]]) {
      if (Math.abs(a - o) <= threshold) guides.vertical.push({ pos: o, y1: Math.min(aTop, oTop) - 20, y2: Math.max(aBottom, oBottom) + 20, delta: o - a, edge });
    }
    for (const [edge, a, o] of [["top", aTop, oTop], ["bottom", aBottom, oBottom], ["centerY", aCenterY, oCenterY], ["top", aTop, oBottom], ["bottom", aBottom, oTop]]) {
      if (Math.abs(a - o) <= threshold) guides.horizontal.push({ pos: o, x1: Math.min(aLeft, oLeft) - 20, x2: Math.max(aRight, oRight) + 20, delta: o - a, edge });
    }
  }
  return guides;
}
// Picks the smallest-delta guide whose tagged edge is one the active
// operation can actually move (see getAlignmentGuides comment above).
function bestGuideForEdges(list, allowedEdges) {
  return list
    .filter((g) => allowedEdges.includes(g.edge))
    .reduce((best, cur) => (!best || Math.abs(cur.delta) < Math.abs(best.delta) ? cur : best), null);
}
// Detects equal-gap ("distribute spacing") matches for the active element at
// its proposed position: either it sits between two neighbors whose gaps on
// each side are equal (making it the even middle of a three-shape group), or
// the gap on one of its sides matches a gap that's already equal somewhere
// else among the other elements (continuing an existing evenly-spaced run).
// Checked independently along x (row) and y (column). Each match carries the
// position `delta` needed to make its gaps exactly equal and the gap
// `regions` (start/end along the checked axis) to render as tick marks.
function getSpacingGuides(activeBBox, otherElements, threshold = 6) {
  const guides = { rowGaps: [], colGaps: [] };
  if (otherElements.length < 2) return guides;

  const axisMatches = (posKey, sizeKey, crossPosKey, crossSizeKey) => {
    const aStart = activeBBox[posKey], aSize = activeBBox[sizeKey], aEnd = aStart + aSize;
    const aCenter = aStart + aSize / 2;
    const aCross = activeBBox[crossPosKey] + activeBBox[crossSizeKey] / 2;

    const others = otherElements.map((el) => {
      const b = getVisualBBox(el);
      return { start: b[posKey], end: b[posKey] + b[sizeKey], center: b[posKey] + b[sizeKey] / 2 };
    });

    const othersSorted = [...others].sort((p, q) => p.center - q.center);
    const existingGaps = [];
    for (let i = 0; i < othersSorted.length - 1; i++) {
      const gap = othersSorted[i + 1].start - othersSorted[i].end;
      if (gap > 0) existingGaps.push({ gap, from: othersSorted[i].end, to: othersSorted[i + 1].start });
    }

    const full = [...othersSorted, { start: aStart, end: aEnd, center: aCenter, isActive: true }].sort((p, q) => p.center - q.center);
    const idx = full.findIndex((p) => p.isActive);
    const prev = idx > 0 ? full[idx - 1] : null;
    const next = idx < full.length - 1 ? full[idx + 1] : null;

    const matches = [];

    if (prev && next) {
      const gapBefore = aStart - prev.end;
      const gapAfter = next.start - aEnd;
      if (gapBefore >= -threshold && gapAfter >= -threshold && Math.abs(gapBefore - gapAfter) <= threshold) {
        const evenGap = (gapBefore + gapAfter) / 2;
        const targetStart = (prev.end + next.start - aSize) / 2;
        matches.push({
          delta: targetStart - aStart,
          cross: aCross,
          regions: [
            { from: prev.end, to: prev.end + evenGap },
            { from: next.start - evenGap, to: next.start },
          ],
        });
      }
    }

    for (const g of existingGaps) {
      if (prev) {
        const gapBefore = aStart - prev.end;
        if (gapBefore >= -threshold && Math.abs(gapBefore - g.gap) <= threshold) {
          matches.push({
            delta: prev.end + g.gap - aStart,
            cross: aCross,
            regions: [{ from: g.from, to: g.to }, { from: prev.end, to: prev.end + g.gap }],
          });
        }
      }
      if (next) {
        const gapAfter = next.start - aEnd;
        if (gapAfter >= -threshold && Math.abs(gapAfter - g.gap) <= threshold) {
          const targetStart = next.start - g.gap - aSize;
          matches.push({
            delta: targetStart - aStart,
            cross: aCross,
            regions: [{ from: g.from, to: g.to }, { from: next.start - g.gap, to: next.start }],
          });
        }
      }
    }

    return matches;
  };

  guides.rowGaps = axisMatches("x", "w", "y", "h");
  guides.colGaps = axisMatches("y", "h", "x", "w");
  return guides;
}
// Picks the smallest-delta spacing match, if any (mirrors bestGuideForEdges).
function bestSpacingMatch(list) {
  return list.reduce((best, cur) => (!best || Math.abs(cur.delta) < Math.abs(best.delta) ? cur : best), null);
}
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
function hitTestPoint(el, x, y, threshold) {
  if (elAngle(el)) ({ x, y } = toLocalPoint(el, x, y));
  if (el.type === "text") {
    const pad = threshold, b = getBBox(el);
    return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
  }
  if (el.type === "frame") {
    // Border + label strip only — the interior must stay click-through so
    // the eraser and canvas interactions reach elements sitting inside.
    const pad = Math.max(threshold, 6);
    const inOuter = x >= el.x - pad && x <= el.x + el.w + pad && y >= el.y - pad && y <= el.y + el.h + pad;
    const inInner = x > el.x + pad && x < el.x + el.w - pad && y > el.y + pad && y < el.y + el.h - pad;
    const inLabel = !!el.label && x >= el.x && x <= el.x + Math.min(el.w, FRAME_LABEL_MAX_W) && y >= el.y && y <= el.y + FRAME_LABEL_H;
    return (inOuter && !inInner) || inLabel;
  }
  if (BOX_TYPES.includes(el.type)) {
    const pad = threshold;
    return x >= el.x - pad && x <= el.x + el.w + pad && y >= el.y - pad && y <= el.y + el.h + pad;
  }
  if (el.type === "line" || el.type === "arrow") {
    const [p1, p2] = el.points;
    const pts = el.elbowWaypoints && el.elbowWaypoints.length ? [p1, ...el.elbowWaypoints, p2] : [p1, p2];
    for (let i = 0; i < pts.length - 1; i++) {
      if (distToSegment(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= threshold) return true;
    }
    return false;
  }
  if (el.type === "freehand") {
    for (let i = 0; i < el.points.length - 1; i++) {
      const p1 = el.points[i], p2 = el.points[i + 1];
      if (distToSegment(x, y, p1.x, p1.y, p2.x, p2.y) <= threshold) return true;
    }
    return el.points.length === 1 && Math.hypot(x - el.points[0].x, y - el.points[0].y) <= threshold;
  }
  return false;
}
// Once an endpoint is bound, its elbow exit axis must follow the COMMITTED
// side, not a fresh re-derivation from the other endpoint's position —
// otherwise a manually-chosen side (e.g. bottom) could stay pinned for the
// endpoint's actual position while the routing axis independently flips to
// "horizontal", producing a mismatched/kinked route.
const SIDE_TO_AXIS = { l: "h", r: "h", t: "v", b: "v" };
// Which specific side ('l'/'r'/'t'/'b') of a bbox faces a given point —
// combines the dominant-axis test with the sign of the offset so bindings
// can detect when the facing side has actually changed.
function computeBindSide(bbox, otherX, otherY) {
  const cx = bbox.x + bbox.w / 2, cy = bbox.y + bbox.h / 2;
  const dx = otherX - cx, dy = otherY - cy;
  const nx = Math.abs(dx) / (bbox.w / 2 || 1e-6);
  const ny = Math.abs(dy) / (bbox.h / 2 || 1e-6);
  if (nx >= ny) return dx >= 0 ? "r" : "l";
  return dy >= 0 ? "b" : "t";
}
// Picks the bind point/side for a NEW binding. `dropX/dropY` must be the
// endpoint's OWN actual drop location (not the other endpoint) — the side
// is chosen as whichever edge of the shape is closest to where the user
// actually released it, honoring a deliberate drop onto e.g. the bottom
// edge even if the other shape's position would otherwise make left/right
// the "obvious" facing side. Every arrow centers on that side (focus 0,
// matching Excalidraw's elbow arrows) — there's no more "off-center
// straight arrow" mode.
function getArrowBindPoint(target, dropX, dropY, gap = 6) {
  const bbox = getBBox(target);
  const local = toLocalPoint(target, dropX, dropY);
  return { point: getFocusedBindPoint(target, 0, dropX, dropY, gap), focus: 0, side: computeBindSide(bbox, local.x, local.y) };
}
const OPPOSITE_SIDE = { l: "r", r: "l", t: "b", b: "t" };
// Projects onto an explicitly-given side/focus, independent of any other
// point — used once a binding's side is already committed, so re-renders
// project onto that exact edge instead of re-deriving which edge "faces"
// something (which is what getFocusedBindPoint below does).
function getBindPointForSide(el, side, focus, gap = 6) {
  const bbox = getBBox(el);
  const cx = bbox.x + bbox.w / 2, cy = bbox.y + bbox.h / 2;
  let x, y, gx, gy;
  if (side === "l" || side === "r") {
    const s = side === "r" ? 1 : -1;
    x = cx + s * (bbox.w / 2);
    y = cy + focus * (bbox.h / 2);
    gx = s; gy = 0;
  } else {
    const s = side === "b" ? 1 : -1;
    x = cx + focus * (bbox.w / 2);
    y = cy + s * (bbox.h / 2);
    gx = 0; gy = s;
  }
  return toWorldPoint(el, x + gx * gap, y + gy * gap);
}
// Re-derives a bound endpoint straight from the shape's current bbox and
// the stored `focus`, so it stays locked to the same relative position on
// the same edge rather than being re-derived from the current angle.
function getFocusedBindPoint(el, focus, otherX, otherY, gap = 6) {
  ({ x: otherX, y: otherY } = toLocalPoint(el, otherX, otherY));
  const bbox = getBBox(el);
  const cx = bbox.x + bbox.w / 2, cy = bbox.y + bbox.h / 2;
  const dx = otherX - cx, dy = otherY - cy;
  const nx = Math.abs(dx) / (bbox.w / 2 || 1e-6);
  const ny = Math.abs(dy) / (bbox.h / 2 || 1e-6);
  let x, y, gx, gy;
  if (nx >= ny) {
    const side = dx >= 0 ? 1 : -1;
    x = cx + side * (bbox.w / 2);
    y = cy + focus * (bbox.h / 2);
    gx = side; gy = 0;
  } else {
    const side = dy >= 0 ? 1 : -1;
    x = cx + focus * (bbox.w / 2);
    y = cy + side * (bbox.h / 2);
    gx = 0; gy = side;
  }
  return toWorldPoint(el, x + gx * gap, y + gy * gap);
}
const BINDABLE_TYPES = ["rectangle", "diamond", "ellipse", "image", "embed", "link"];
function findBindTarget(elements, x, y, excludeId, threshold = 6) {
  for (let i = elements.length - 1; i >= 0; i--) {
    const el = elements[i];
    if (el.id === excludeId || !BINDABLE_TYPES.includes(el.type)) continue;
    if (hitTestPoint(el, x, y, threshold)) return el;
  }
  return null;
}
function centerOf(el) {
  const b = getBBox(el);
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}
// Re-derives a bound endpoint against the shape's current bbox. The
// committed `binding.side` (chosen at bind time from where the endpoint was
// actually dropped — see getArrowBindPoint) is kept as-is, even if the
// dominant-axis "facing side" test would now pick something else, since a
// deliberate manual choice shouldn't get silently overridden just because
// the other shape drifted a bit. It's only abandoned when the other
// endpoint has swung around to the exact OPPOSITE side — the one case
// where staying on the committed side would force the arrow to visually
// cut back through the shape's own body to reach it.
// Every arrow always routes from the dead center of the (kept) side (like
// Excalidraw's elbow arrows) — an angle-derived focus would otherwise
// drift back toward a corner as soon as the other shape isn't perfectly
// level/aligned, which is exactly the "clings to corners" look this
// avoids.
function getBoundEndpoint(target, binding, otherX, otherY, gap = 6) {
  const bbox = getBBox(target);
  const localOther = toLocalPoint(target, otherX, otherY);
  const naiveSide = computeBindSide(bbox, localOther.x, localOther.y);
  const invalid = OPPOSITE_SIDE[binding.side] === naiveSide;
  if (invalid) {
    const point = getFocusedBindPoint(target, 0, otherX, otherY, gap);
    return { point, binding: { elementId: binding.elementId, focus: 0, side: naiveSide } };
  }
  const point = getBindPointForSide(target, binding.side, 0, gap);
  return { point, binding: binding.focus !== 0 ? { ...binding, focus: 0 } : binding };
}
function updateBoundArrows(elements, updatedIds) {
  const byId = new Map(elements.map((el) => [el.id, el]));
  return elements.map((el) => {
    if (el.type !== "arrow" || (!el.startBinding && !el.endBinding)) return el;
    const startBoundUpdated = el.startBinding && updatedIds.has(el.startBinding.elementId);
    const endBoundUpdated = el.endBinding && updatedIds.has(el.endBinding.elementId);
    if (!startBoundUpdated && !endBoundUpdated) return el;
    let [p0, p1] = el.points;
    let startBinding = el.startBinding, endBinding = el.endBinding;
    if (startBinding) {
      const target = byId.get(startBinding.elementId);
      if (target) {
        const other = endBinding ? centerOf(byId.get(endBinding.elementId) || target) : p1;
        const result = getBoundEndpoint(target, startBinding, other.x, other.y);
        p0 = result.point;
        startBinding = result.binding;
      }
    }
    if (endBinding) {
      const target = byId.get(endBinding.elementId);
      if (target) {
        const other = startBinding ? centerOf(byId.get(startBinding.elementId) || target) : p0;
        const result = getBoundEndpoint(target, endBinding, other.x, other.y);
        p1 = result.point;
        endBinding = result.binding;
      }
    }
    let elbowWaypoints = el.elbowWaypoints;
    if (el.manuallyRouted !== true) {
      const startTarget = startBinding && byId.get(startBinding.elementId);
      const endTarget = endBinding && byId.get(endBinding.elementId);
      const startSide = startTarget ? startBinding.side : undefined;
      const endSide = endTarget ? endBinding.side : undefined;
      const obstacles = collectElbowObstacles(elements, el);
      const route = computeElbowRoute(p0, p1, startSide, endSide, obstacles);
      elbowWaypoints = route.length > 2 ? route.slice(1, -1) : null;
    } else if (elbowWaypoints && elbowWaypoints.length > 0) {
      // Manually-routed: the endpoint(s) above just got recomputed to track
      // the moved shape, but the interior waypoints are otherwise left
      // untouched — re-anchor only the waypoint adjacent to whichever
      // endpoint moved, preserving the exit segment's orthogonality, so the
      // route stays visually continuous instead of leaving a gap.
      const oldP0 = el.points[0], oldP1 = el.points[1];
      const wps = elbowWaypoints.map((p) => ({ ...p }));
      if (startBoundUpdated) {
        const w0 = wps[0];
        if (oldP0.y === w0.y) w0.y = p0.y;
        else if (oldP0.x === w0.x) w0.x = p0.x;
      }
      if (endBoundUpdated) {
        const wLast = wps[wps.length - 1];
        if (oldP1.y === wLast.y) wLast.y = p1.y;
        else if (oldP1.x === wLast.x) wLast.x = p1.x;
      }
      elbowWaypoints = wps;
    }
    return { ...el, points: [p0, p1], startBinding, endBinding, elbowWaypoints };
  });
}
// updateBoundArrows only re-routes an arrow when one of ITS OWN bound
// shapes is in the moved/updated set — so an unrelated third shape moving
// into (or out of) the space between two already-connected shapes never
// triggers a re-route, leaving the arrow cutting through the new obstacle
// forever. This re-checks every non-manually-routed arrow on the board
// against the current obstacle layout, regardless of what moved. Called
// once at drag/creation finalize (not on every pointermove frame) to keep
// live dragging smooth.
function rerouteAllElbowArrows(elements) {
  const byId = new Map(elements.map((el) => [el.id, el]));
  return elements.map((el) => {
    if (el.type !== "arrow" || el.manuallyRouted === true) return el;
    const [p0, p1] = el.points;
    const startTarget = el.startBinding && byId.get(el.startBinding.elementId);
    const endTarget = el.endBinding && byId.get(el.endBinding.elementId);
    const startSide = startTarget ? el.startBinding.side : undefined;
    const endSide = endTarget ? el.endBinding.side : undefined;
    const obstacles = collectElbowObstacles(elements, el);
    const route = computeElbowRoute(p0, p1, startSide, endSide, obstacles);
    const elbowWaypoints = route.length > 2 ? route.slice(1, -1) : null;
    return { ...el, elbowWaypoints };
  });
}
// Deleting a bound shape used to leave surviving arrows pointing at a
// nonexistent elementId — rerouteAllElbowArrows would then compute an
// undefined exit axis while the stale binding (and its indicator circle)
// stayed rendered forever. Null out any binding whose target is gone, and
// freeze the elbow route as-is (manuallyRouted) so it isn't silently
// reshaped by the fallback router right as the user watches the deletion.
function clearDanglingBindings(elements) {
  const ids = new Set(elements.map((el) => el.id));
  return elements.map((el) => {
    if (el.type !== "arrow" || (!el.startBinding && !el.endBinding)) return el;
    const startDangling = el.startBinding && !ids.has(el.startBinding.elementId);
    const endDangling = el.endBinding && !ids.has(el.endBinding.elementId);
    if (!startDangling && !endDangling) return el;
    return {
      ...el,
      startBinding: startDangling ? null : el.startBinding,
      endBinding: endDangling ? null : el.endBinding,
      manuallyRouted: true,
    };
  });
}
function reorderElements(elements, selectedIds, direction) {
  const selectedSet = new Set(selectedIds);
  if (direction === "front" || direction === "back") {
    const selected = elements.filter((el) => selectedSet.has(el.id));
    const rest = elements.filter((el) => !selectedSet.has(el.id));
    return direction === "front" ? [...rest, ...selected] : [...selected, ...rest];
  }
  const arr = [...elements];
  if (direction === "forward") {
    for (let i = arr.length - 2; i >= 0; i--) {
      if (selectedSet.has(arr[i].id) && !selectedSet.has(arr[i + 1].id)) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
      }
    }
  } else {
    for (let i = 1; i < arr.length; i++) {
      if (selectedSet.has(arr[i].id) && !selectedSet.has(arr[i - 1].id)) {
        [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]];
      }
    }
  }
  return arr;
}
let _measureCtx = null;
function getMeasureCtx(fontSize) {
  if (typeof document === "undefined") return null;
  if (!_measureCtx) _measureCtx = document.createElement("canvas").getContext("2d");
  _measureCtx.font = `${fontSize}px 'Kalam', cursive`;
  return _measureCtx;
}
function measureText(text, fontSize) {
  const lines = text.split("\n");
  const ctx = getMeasureCtx(fontSize);
  if (ctx) {
    const width = Math.max(1, ...lines.map((l) => ctx.measureText(l || " ").width));
    return { width: Math.max(30, width), height: Math.max(fontSize * 1.35, lines.length * fontSize * 1.35) };
  }
  const longest = Math.max(1, ...lines.map((l) => l.length));
  return { width: Math.max(30, longest * fontSize * 0.56), height: Math.max(fontSize * 1.35, lines.length * fontSize * 1.35) };
}
const LABEL_PADDING = 12;
// Wraps label text to fit within maxWidth: explicit newlines are hard
// breaks, words wrap normally within each, and a single word wider than
// maxWidth on its own is broken mid-word (as many characters as fit per
// line) rather than left overflowing — this is what lets a labeled shape
// keep shrinking horizontally down to a single character's width.
// `precise` gates whether a real <canvas> is used for measurement. It must
// default to true for interactive callers (typing, resizing — always
// client-side, well after mount) but be explicitly forced false for the
// very first client render during hydration: `document` exists in the
// browser from that first render on, so without this flag the client would
// immediately measure with the real canvas while the server-rendered HTML
// (Node, no canvas) used the crude char-count fallback — different wrap
// points on each side is exactly what trips React's hydration mismatch
// check. See the `canvasReady` prop threaded through ShapeSvg/ShapeLabel.
function wrapLabelLines(text, fontSize, maxWidth, precise = true) {
  const ctx = precise ? getMeasureCtx(fontSize) : null;
  const measure = (s) => (ctx ? ctx.measureText(s).width : s.length * fontSize * 0.56);
  const hardLines = text.split("\n");
  const lines = [];
  for (const hardLine of hardLines) {
    const words = hardLine.split(" ").filter((w) => w !== "");
    if (words.length === 0) { lines.push(""); continue; }
    let current = "";
    for (const word of words) {
      let remaining = word;
      while (remaining.length > 0) {
        const candidate = current ? `${current} ${remaining}` : remaining;
        // +0.5px tolerance: `maxWidth` for a standalone text element is
        // itself a `ctx.measureText()` result from a separate call (in
        // `measureText`, at creation time) on this SAME shared canvas
        // context — canvas text-metrics rounding isn't guaranteed
        // bit-identical across two independent measurements of the same
        // string, so a strict `<=` could spuriously wrap a line that's
        // supposed to fit exactly, silently changing the rendered layout
        // (and the invisible hit-rect's height) from what was stored.
        if (measure(candidate) <= maxWidth + 0.5) {
          current = candidate;
          remaining = "";
        } else if (current !== "") {
          lines.push(current);
          current = "";
        } else {
          // Doesn't fit even alone on an empty line — break it letter by
          // letter, taking as many characters as fit on this line.
          let chunk = remaining[0];
          let i = 1;
          for (; i < remaining.length; i++) {
            const next = chunk + remaining[i];
            if (measure(next) > maxWidth) break;
            chunk = next;
          }
          lines.push(chunk);
          remaining = remaining.slice(i);
        }
      }
    }
    lines.push(current);
  }
  return lines;
}
// Single source of truth for a standalone text element's rendered height —
// used by getBBox (hit-testing, selection, double-click), the resize drag
// handlers, and ShapeSvg's render, so the hit area and the visible text can
// never drift apart.
function textWrappedHeight(text, fontSize, width, canvasReady = true) {
  const lines = wrapLabelLines(text, fontSize, Math.max(1, width), canvasReady);
  return Math.max(fontSize * 1.35, lines.length * fontSize * 1.35);
}
// Grows a labeled shape's HEIGHT when its label wraps into more lines than
// currently fit AT THE BOX'S CURRENT WIDTH — width is never touched here
// (it's purely user-controlled via manual resize handles). Anchored at the
// top: only the bottom edge moves, so growth always extends downward.
// Deliberately grow-only: it never shrinks the box back down just because
// the text got shorter — a manually-set height should stick until text
// genuinely no longer fits it, not snap tight the moment you start typing.
function fitLabelBoxHeight(box, text, fontSize) {
  const maxWidth = Math.max(1, box.w - LABEL_PADDING * 2);
  const lines = wrapLabelLines(text || " ", fontSize, maxWidth);
  const lineHeight = fontSize * 1.35;
  const requiredH = Math.max(lineHeight, lines.length * lineHeight) + LABEL_PADDING * 2;
  const neededH = Math.max(box.h, requiredH);
  if (neededH === box.h) return box;
  return { x: box.x, y: box.y, w: box.w, h: neededH };
}
function createShapeElement(type, x, y, style) {
  const base = { id: genId(), type, stroke: style.stroke, fill: style.fill, strokeWidth: style.strokeWidth, roughness: style.roughness, opacity: style.opacity, seed: Math.floor(Math.random() * 100000) + 1 };
  // Frames are a lightweight container: no fill, thin dashed border.
  if (type === "frame") return { ...base, fill: "transparent", strokeWidth: 1.5, x, y, w: 0, h: 0 };
  if (type === "rectangle" || type === "diamond" || type === "ellipse") return { ...base, x, y, w: 0, h: 0, edges: style.edges };
  if (type === "arrow") return { ...base, points: [{ x, y }, { x, y }], elbowWaypoints: null, manuallyRouted: false };
  if (type === "line") return { ...base, points: [{ x, y }, { x, y }] };
  if (type === "freehand") return { ...base, points: [{ x, y }] };
  return base;
}
function downscaleImageFile(file) {
  return new Promise<{ blob: Blob; width: number; height: number; mime: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const keepPng = file.type === "image/png" || file.type === "image/svg+xml";
        const mime = keepPng ? "image/png" : "image/jpeg";
        canvas.toBlob(
          (blob) => {
            if (!blob) { reject(new Error("Could not process image")); return; }
            resolve({ blob, width: canvas.width, height: canvas.height, mime });
          },
          mime,
          keepPng ? undefined : 0.86
        );
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Strict shape check for JSON import: Scriblic's own export wrapper
// ({version, name, elements, canvasBg}) AND every element's required fields.
// Foreign formats (e.g. raw Excalidraw: strokeColor/width/height/relative
// points) fail here instead of being loaded and crashing the renderer.
const IMPORTABLE_TYPES = ["rectangle", "diamond", "ellipse", "line", "arrow", "freehand", "text", "image", "embed", "link", "frame"];
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isPt = (p) => !!p && isNum(p.x) && isNum(p.y);
function isValidScriblicElement(el) {
  if (!el || typeof el !== "object" || typeof el.id !== "string" || !IMPORTABLE_TYPES.includes(el.type)) return false;
  if ("strokeColor" in el || "backgroundColor" in el) return false; // Excalidraw field names
  if (el.type === "line" || el.type === "arrow") return Array.isArray(el.points) && el.points.length >= 2 && el.points.every(isPt);
  if (el.type === "freehand") return Array.isArray(el.points) && el.points.length >= 1 && el.points.every(isPt);
  if (el.type === "text") return isNum(el.x) && isNum(el.y) && typeof el.text === "string";
  return isNum(el.x) && isNum(el.y) && isNum(el.w) && isNum(el.h);
}
function isScriblicExport(parsed) {
  if (!parsed || typeof parsed !== "object" || parsed.type === "excalidraw") return false;
  if (!isNum(parsed.version) || !Array.isArray(parsed.elements)) return false;
  return parsed.elements.every(isValidScriblicElement);
}

/* ---------------------------------------------------------------
   Shape renderer
----------------------------------------------------------------*/
function ShapeLabel({ el, hidden, canvasReady }) {
  if (!el.label || hidden) return null;
  const cy = el.y + el.h / 2;
  const fontSize = el.labelFontSize || 16;
  // Wrapped the same way fitLabelBoxHeight sized the box, so the rendered
  // line count always matches what the box's height was computed for.
  const lines = wrapLabelLines(el.label, fontSize, Math.max(1, el.w - LABEL_PADDING * 2), canvasReady);
  const lineHeight = fontSize * 1.35;
  const startY = cy - ((lines.length - 1) * lineHeight) / 2;
  const align = el.labelAlign || "center";
  // Same LABEL_PADDING already reserved on each side by fitLabelBoxHeight, so
  // left/right-aligned text lines up flush with that reserved inset rather
  // than the shape's bare edge.
  const tx = align === "left" ? el.x + LABEL_PADDING : align === "right" ? el.x + el.w - LABEL_PADDING : el.x + el.w / 2;
  const textAnchor = align === "left" ? "start" : align === "right" ? "end" : "middle";
  return (
    <text x={tx} y={startY} textAnchor={textAnchor} dominantBaseline="middle" fontFamily="'Kalam', cursive" fontSize={fontSize} fill={labelColorFor(el)} style={{ userSelect: "none", pointerEvents: "none" }}>
      {lines.map((line, i) => (
        <tspan key={i} x={tx} y={startY + i * lineHeight}>{line || " "}</tspan>
      ))}
    </text>
  );
}
export function ShapeSvg(props) {
  const transform = rotateTransform(props.el);
  if (!transform) return <ShapeSvgBody {...props} />;
  return <g transform={transform}><ShapeSvgBody {...props} /></g>;
}
function ShapeSvgBody({ el, theme, isEmbedInteracting, hideLabel, onLabelDoubleClick, isSelected = false, elbowStartSide = undefined, elbowEndSide = undefined, canvasReady = false }) {
  const { type, seed, roughness } = el;
  if (type === "frame") {
    const labelW = Math.min(el.w - 16, FRAME_LABEL_MAX_W);
    return (
      <>
        {/* Border-only hit area: stroke events, no fill, so the interior is click-through. */}
        <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={14} fill="none" stroke="transparent" strokeWidth={12} style={{ pointerEvents: "stroke", cursor: "move" }} onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={14} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeDasharray="8 6" style={{ pointerEvents: "none" }} />
        {/* Label strip is always present as a hit target (even when empty) so an unlabeled frame can be labeled by double-clicking its top-left corner. */}
        <rect x={el.x} y={el.y} width={Math.max(0, labelW)} height={FRAME_LABEL_H} fill="transparent" style={{ pointerEvents: "all", cursor: "move" }} onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        {el.label && !hideLabel && (
          <text x={el.x + 12} y={el.y + FRAME_LABEL_H / 2 + 1} dominantBaseline="middle" fontFamily="'Kalam', cursive" fontSize={FRAME_LABEL_FONT} fill={el.stroke} style={{ userSelect: "none", pointerEvents: "none" }}>
            {el.label}
          </text>
        )}
      </>
    );
  }
  if (type === "rectangle") {
    const pts = [[el.x, el.y], [el.x + el.w, el.y], [el.x + el.w, el.y + el.h], [el.x, el.y + el.h]];
    const radius = el.edges === "round" ? Math.min(28, Math.min(el.w, el.h) * 0.16) : 0;
    const d = radius > 0 ? sketchyRoundedPath(pts, seed, roughness, radius) : sketchyPath(pts, seed, roughness, true);
    return (
      <>
        <rect x={el.x} y={el.y} width={el.w} height={el.h} fill="transparent" style={{ pointerEvents: "all", cursor: "move" }} onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        {el.fill !== "transparent" && (
          radius > 0
            ? <path d={roundedPolygonPath(pts, radius)} fill={el.fill} stroke="none" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
            : <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={el.fill} stroke="none" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        )}
        <path d={d} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeLinecap="round" strokeLinejoin="round" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        <ShapeLabel el={el} hidden={hideLabel} canvasReady={canvasReady} />
      </>
    );
  }
  if (type === "diamond") {
    const pts = [[el.x + el.w / 2, el.y], [el.x + el.w, el.y + el.h / 2], [el.x + el.w / 2, el.y + el.h], [el.x, el.y + el.h / 2]];
    const radius = el.edges === "round" ? Math.min(22, Math.min(el.w, el.h) * 0.14) : 0;
    const d = radius > 0 ? sketchyRoundedPath(pts, seed, roughness, radius) : sketchyPath(pts, seed, roughness, true);
    return (
      <>
        <rect x={el.x} y={el.y} width={el.w} height={el.h} fill="transparent" style={{ pointerEvents: "all", cursor: "move" }} onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        {el.fill !== "transparent" && (
          radius > 0
            ? <path d={roundedPolygonPath(pts, radius)} fill={el.fill} stroke="none" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
            : <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={el.fill} stroke="none" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        )}
        <path d={d} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeLinecap="round" strokeLinejoin="round" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        <ShapeLabel el={el} hidden={hideLabel} canvasReady={canvasReady} />
      </>
    );
  }
  if (type === "ellipse") {
    const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
    const pts = ellipsePoints(cx, cy, Math.max(el.w / 2, 0.1), Math.max(el.h / 2, 0.1));
    const d = sketchyPath(pts, seed, roughness, true);
    return (
      <>
        <ellipse cx={cx} cy={cy} rx={el.w / 2} ry={el.h / 2} fill="transparent" style={{ pointerEvents: "all", cursor: "move" }} onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        {el.fill !== "transparent" && <ellipse cx={cx} cy={cy} rx={el.w / 2} ry={el.h / 2} fill={el.fill} stroke="none" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />}
        <path d={d} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeLinecap="round" strokeLinejoin="round" onDoubleClick={(e) => { e.stopPropagation(); onLabelDoubleClick(el); }} />
        <ShapeLabel el={el} hidden={hideLabel} canvasReady={canvasReady} />
      </>
    );
  }
  if (type === "line" || type === "arrow") {
    // Malformed element (missing/short points): skip it rather than crash the board.
    if (!Array.isArray(el.points) || el.points.length < 2 || !el.points.slice(0, 2).every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))) {
      console.warn("Skipping malformed", type, "element with invalid points:", el.id);
      return null;
    }
    const [p1, p2] = el.points;
    const isArrow = type === "arrow";
    // Every arrow is routed the same way now (no more separate "straight"
    // vs "elbow" type) — elbowPoints/el.elbowWaypoints decide per-arrow
    // whether a bend is actually needed. `isBentArrow` is true only when
    // that routing produced more than the 2 true endpoints.
    const routePts = isArrow
      ? (el.elbowWaypoints && el.elbowWaypoints.length ? [p1, ...el.elbowWaypoints, p2] : elbowPoints(p1, p2, elbowStartSide, elbowEndSide))
      : null;
    const isBentArrow = isArrow && routePts.length > 2;
    // sketchyPath's hand-drawn jitter draws every segment as a quadratic
    // bezier through a randomly-offset midpoint — the intended sketchy look
    // for shapes/lines and genuinely bent arrows, but it reads as an
    // unwanted kink on what's supposed to be a clean, precise 2-point
    // connector. Bypass that jitter specifically for an arrow whose route
    // resolved to a direct line; plain lines are untouched.
    const d = isBentArrow
      ? sketchyPath(routePts.map((p) => [p.x, p.y]), seed, roughness, false)
      : isArrow
        ? `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} L ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
        : sketchyPath([[p1.x, p1.y], [p2.x, p2.y]], seed, roughness, false);
    let head = null;
    if (type === "arrow") {
      const [lastFrom, lastTo] = isBentArrow ? routePts.slice(-2) : [p1, p2];
      const angle = Math.atan2(lastTo.y - lastFrom.y, lastTo.x - lastFrom.x);
      const len = 14 + el.strokeWidth * 2;
      const a1 = angle + Math.PI - 0.4, a2 = angle + Math.PI + 0.4;
      const h1 = [p2.x + len * Math.cos(a1), p2.y + len * Math.sin(a1)];
      const h2 = [p2.x + len * Math.cos(a2), p2.y + len * Math.sin(a2)];
      const hd = sketchyPath([[p2.x, p2.y], h1], seed + 1, roughness, false) + " " + sketchyPath([[p2.x, p2.y], h2], seed + 2, roughness, false);
      head = <path d={hd} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeLinecap="round" />;
    }
    return (
      <>
        <path d={d} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        {head}
      </>
    );
  }
  if (type === "freehand") {
    const d = smoothFreehandPath(el.points.map((p) => [p.x, p.y]));
    return <path d={d} fill="none" stroke={el.stroke} strokeWidth={el.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />;
  }
  if (type === "text") {
    const width = el.width || 40;
    const lines = wrapLabelLines(el.text, el.fontSize, width, canvasReady);
    const height = textWrappedHeight(el.text, el.fontSize, width, canvasReady);
    const align = el.align || "left";
    const tx = align === "left" ? el.x : align === "right" ? el.x + width : el.x + width / 2;
    const textAnchor = align === "left" ? "start" : align === "right" ? "end" : "middle";
    return (
      <>
        <rect x={el.x} y={el.y} width={width} height={height} fill="transparent" style={{ pointerEvents: "all" }} />
        <text x={tx} y={el.y + el.fontSize} textAnchor={textAnchor} fontFamily="'Kalam', cursive" fontSize={el.fontSize} fill={el.stroke} style={{ userSelect: "none" }}>
          {lines.map((line, i) => (
            <tspan key={i} x={tx} dy={i === 0 ? 0 : el.fontSize * 1.35}>{line || " "}</tspan>
          ))}
        </text>
      </>
    );
  }
  if (type === "image") {
    return <image href={el.src} x={el.x} y={el.y} width={el.w} height={el.h} preserveAspectRatio="xMidYMid slice" />;
  }
  if (type === "embed") {
    return (
      <foreignObject x={el.x} y={el.y} width={el.w} height={el.h}>
        <div
          style={{ width: "100%", height: "100%", border: `1px solid ${isEmbedInteracting ? "#4C5FF7" : theme.panelBorder}`, borderRadius: 8, overflow: "hidden", background: "#fff", boxShadow: isEmbedInteracting ? "0 0 0 3px rgba(76,95,247,0.18)" : "none" }}
        >
          <iframe src={el.url} title="embed" style={{ width: "100%", height: "100%", border: "none", pointerEvents: isEmbedInteracting ? "auto" : "none" }} />
        </div>
      </foreignObject>
    );
  }
  if (type === "link") {
    const cx = el.x + 14, cy = el.y + el.h / 2;
    return (
      <g>
        <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={12} fill={el.fill || "#EEF1FF"} stroke={el.stroke} strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={4} fill="none" stroke={el.stroke} strokeWidth={1.5} />
        <circle cx={cx + 8} cy={cy} r={4} fill="none" stroke={el.stroke} strokeWidth={1.5} />
        <text x={el.x + 32} y={cy + 5} fontFamily="'Inter', sans-serif" fontSize={13} fontWeight={600} fill={el.stroke}>{el.label}</text>
      </g>
    );
  }
  return null;
}

/* ---------------------------------------------------------------
   Main component
----------------------------------------------------------------*/
export default function Whiteboard({ board, boardList }) {
  const router = useRouter();
  const boardId = board.id;

  // The UI theme always follows the board's own background, so a dark board never
  // shows a light canvas (or vice versa).
  const [isDark, setIsDark] = useState(() => relativeLuminance(board.canvasBg || "#FFFFFF") < 0.5);
  const theme = isDark ? DARK : LIGHT;
  const [showGrid, setShowGrid] = useState(false);

  const [projects, setProjects] = useState(boardList);
  const [boardName, setBoardName] = useState(board.name);
  const [projectsPanelOpen, setProjectsPanelOpen] = useState(false);
  const [renamingId, setRenamingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [createBoardError, setCreateBoardError] = useState(null);
  const [isPublic, setIsPublic] = useState(board.isPublic || false);
  const [shareToken, setShareToken] = useState(board.shareToken || null);
  const [sharingBusy, setSharingBusy] = useState(false);
  const [shareLinkMode, setShareLinkMode] = useState("static");

  const [elements, setElements] = useState(board.elements || []);
  const [canvasBg, setCanvasBg] = useState(board.canvasBg || CANVAS_BACKGROUNDS[0].value);
  const [selectedIds, setSelectedIds] = useState([]);
  const [tool, setTool] = useState("select");
  const [style, setStyle] = useState(() => ({ stroke: defaultStrokeForBg(board.canvasBg || CANVAS_BACKGROUNDS[0].value), fill: FILL_COLORS[0].value, strokeWidth: STROKE_WIDTHS[1].value, roughness: "artist", opacity: 1, fontSize: 20, align: "left", edges: "round" }));
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [marquee, setMarquee] = useState(null);
  const [hoverBindTargetId, setHoverBindTargetId] = useState(null);
  const [hoveredElementId, setHoveredElementId] = useState(null);
  const [alignmentGuides, setAlignmentGuides] = useState(null);
  const [laserTrail, setLaserTrail] = useState([]);
  const [presentationMode, setPresentationMode] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [cursorWorld, setCursorWorld] = useState({ x: 0, y: 0 });
  const [editingText, setEditingText] = useState(null);
  const [editingLabel, setEditingLabel] = useState(null);
  const [linkDraft, setLinkDraft] = useState(null);
  const [embedDraft, setEmbedDraft] = useState(null);
  const [embedUrlInput, setEmbedUrlInput] = useState("");
  const [interactingEmbedId, setInteractingEmbedId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null); // { x, y } in screen coords, or null when closed
  const [toast, setToast] = useState(null);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportBackground, setExportBackground] = useState(true);
  const [exportDarkMode, setExportDarkMode] = useState(false);
  const [exportScale, setExportScale] = useState<number | "fit">("fit");
  const [exportSelectionOnly, setExportSelectionOnly] = useState(false);
  const [saveStatus, setSaveStatus] = useState("saved"); // idle | saving | saved | error
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  // Starts false so the client's first hydration render matches the
  // server-rendered HTML (server has no <canvas>, so label wrapping always
  // falls back to a rough estimate there) — flips true post-mount so label
  // text then re-wraps using real canvas font metrics. See wrapLabelLines.
  const [canvasReady, setCanvasReady] = useState(false);
  useEffect(() => { setCanvasReady(true); }, []);

  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const elementsRef = useRef(elements);
  const pastRef = useRef(past);
  const futureRef = useRef(future);
  const editingLabelRef = useRef(editingLabel);
  const editingTextRef = useRef(null);
  const canvasBgRef = useRef(canvasBg);
  const lastDefaultStrokeRef = useRef(defaultStrokeForBg(canvasBg));
  const panRef = useRef(pan);
  const zoomRef = useRef(zoom);
  const styleRef = useRef(style);
  const toolRef = useRef(tool);
  const selectedIdsRef = useRef(selectedIds);
  const snapshotRef = useRef(null);
  const spaceHeldRef = useRef(false);
  const snapRef = useRef(false);
  const nudgeTimerRef = useRef<any>(null);
  const textareaRef = useRef(null);
  const labelTextareaRef = useRef(null);
  const imageInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const saveTimerRef = useRef(null);
  const isFirstRenderRef = useRef(true);
  // Tracks whether the opacity slider is mid-drag, so the whole drag
  // coalesces into ONE undo step instead of one per "input" event (a range
  // slider fires many of those per drag — without this, Ctrl+Z would only
  // undo the last imperceptible increment, not the whole gesture).
  const opacityDragRef = useRef(false);
  const contextMenuRef = useRef(null);

  useEffect(() => { elementsRef.current = elements; }, [elements]);
  useEffect(() => { pastRef.current = past; }, [past]);
  useEffect(() => { futureRef.current = future; }, [future]);
  useEffect(() => { editingLabelRef.current = editingLabel; }, [editingLabel]);
  useEffect(() => { editingTextRef.current = editingText; }, [editingText]);
  useEffect(() => { canvasBgRef.current = canvasBg; }, [canvasBg]);
  useEffect(() => { if (pan !== pushedPanRef.current) panRef.current = pan; }, [pan]);
  // Wheel/zoom gestures write the refs synchronously; skip the state->ref sync for
  // values we pushed ourselves, so a stale intermediate render can't roll the ref back.
  const pushedPanRef = useRef<any>(null);
  const pushedZoomRef = useRef<number | null>(null);
  useEffect(() => { if (zoom !== pushedZoomRef.current) zoomRef.current = zoom; }, [zoom]);
  useEffect(() => { styleRef.current = style; }, [style]);
  useEffect(() => { toolRef.current = tool; }, [tool]);
  useEffect(() => { selectedIdsRef.current = selectedIds; }, [selectedIds]);
  useEffect(() => { snapRef.current = snapEnabled; }, [snapEnabled]);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("board-theme") : null;
    const savedGrid = typeof window !== "undefined" ? window.localStorage.getItem("board-grid") : null;
    if (savedGrid === "true") setShowGrid(true);
    if (window.localStorage.getItem("board-snap") === "true") setSnapEnabled(true);
  }, []);

  useEffect(() => {
    if (editingLabel && labelTextareaRef.current) {
      labelTextareaRef.current.focus();
      labelTextareaRef.current.select();
    }
  }, [editingLabel?.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  /* ---------- persistence ---------- */
  const saveNow = useCallback(async () => {
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/boards/${boardId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elements: elementsRef.current, canvasBg: canvasBgRef.current }),
      });
      if (!res.ok) throw new Error("save failed");
      setSaveStatus("saved");
      setProjects((prev) => prev.map((p) => (p.id === boardId ? { ...p, updatedAt: new Date().toISOString() } : p)));
    } catch (e) {
      setSaveStatus("error");
      setToast("Couldn't save — check your connection");
    }
  }, [boardId]);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    setSaveStatus("idle");
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(saveNow, 700);
    return () => clearTimeout(saveTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elements, canvasBg]);

  /* ---------- project (board) actions ---------- */
  const goToBoard = useCallback(
    async (id) => {
      if (id === boardId) return;
      clearTimeout(saveTimerRef.current);
      await saveNow();
      router.push(`/board/${id}`);
    },
    [boardId, router, saveNow]
  );

  // Flush any pending autosave BEFORE leaving: the debounced save is cancelled
  // when this component unmounts, so a change made <700ms before navigating
  // away (e.g. a background change) would otherwise be lost.
  const goHome = useCallback(async () => {
    clearTimeout(saveTimerRef.current);
    await saveNow();
    router.push("/");
  }, [router, saveNow]);

  const addProject = useCallback(
    async (name = "") => {
      if (creatingBoard) return null;
      setCreatingBoard(true);
      setCreateBoardError(null);
      try {
        clearTimeout(saveTimerRef.current);
        await saveNow();
        const res = await fetch("/api/boards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name || "Untitled board" }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.board) {
          setCreateBoardError(data.error || "Something went wrong creating the board.");
          return null;
        }
        if (isDark) {
          // New boards default to a white (Paper) canvas server-side, since the
          // server has no concept of the client's theme preference. Fix it up
          // immediately so the board never flashes white before loading dark.
          const slateBg = CANVAS_BACKGROUNDS.find((c) => c.name === "Slate").value;
          await fetch(`/api/boards/${data.board.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ canvasBg: slateBg }),
          }).catch(() => {});
        }
        router.push(`/board/${data.board.id}`);
        return data.board;
      } catch (e) {
        setCreateBoardError("Something went wrong creating the board.");
      } finally {
        setCreatingBoard(false);
      }
      return null;
    },
    [router, saveNow, creatingBoard, isDark]
  );

  const renameProject = useCallback(
    async (id, name) => {
      const finalName = name || "Untitled board";
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, name: finalName } : p)));
      if (id === boardId) setBoardName(finalName);
      try {
        await fetch(`/api/boards/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: finalName }),
        });
      } catch (e) {
        setToast("Rename didn't save");
      }
    },
    [boardId]
  );

  const deleteProject = useCallback(
    async (id) => {
      try {
        await fetch(`/api/boards/${id}`, { method: "DELETE" });
      } catch (e) {
        setToast("Could not delete that board");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (id === boardId) router.push("/");
    },
    [boardId, router]
  );

  const refreshProjects = useCallback(async () => {
    try {
      const res = await fetch("/api/boards");
      const data = await res.json();
      if (data.boards) setProjects(data.boards);
    } catch (e) {
      /* keep stale list */
    }
  }, []);

  const toggleSharing = useCallback(async () => {
    setSharingBusy(true);
    try {
      const res = await fetch(`/api/boards/${boardId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !isPublic }),
      });
      const data = await res.json();
      if (!res.ok || !data.board) throw new Error();
      setIsPublic(data.board.isPublic);
      setShareToken(data.board.shareToken);
    } catch (e) {
      setToast("Could not update sharing");
    } finally {
      setSharingBusy(false);
    }
  }, [boardId, isPublic]);

  const copyShareLink = useCallback(() => {
    const url = `${window.location.origin}/share/${shareToken}${shareLinkMode === "dynamic" ? "?mode=dynamic" : ""}`;
    navigator.clipboard.writeText(url).then(
      () => setToast("Share link copied"),
      () => setToast("Could not copy link")
    );
  }, [shareToken, shareLinkMode]);

  /* ---------- history ---------- */
  const beginChange = useCallback(() => {
    if (snapshotRef.current !== null) {
      console.warn("beginChange called while a previous change was still open — flushing it to avoid losing history");
      // Capture the flushed snapshot into a local BEFORE reassigning the ref
      // below — setPast's updater is queued and only runs later (during
      // React's render pass), and by then it'd read whatever snapshotRef.current
      // has been reassigned to in the meantime, not what it held right now.
      // Closing over a local (never reassigned) instead of the ref itself
      // avoids that race.
      const flushed = snapshotRef.current;
      setPast((p) => [...p.slice(-49), flushed]);
      setFuture([]);
    }
    // Read straight from the ref (kept in sync via its own effect) rather than
    // through a setElements updater — a functional updater used purely to read
    // a value, with a side effect in its body, is exactly the impure-updater
    // pattern React 18 Strict Mode double-invokes in dev to catch; nesting a
    // call like this inside ANOTHER updater (as finishTextEdit once did) made
    // that double-invocation double-push history entries.
    snapshotRef.current = JSON.parse(JSON.stringify(elementsRef.current));
  }, []);
  const endChange = useCallback(() => {
    if (snapshotRef.current !== null) {
      // Same local-capture fix as above: setPast's updater runs later and
      // would otherwise read snapshotRef.current AFTER it's nulled out on
      // the next line, pushing null (and every future undo would then
      // restore `[]`, wiping the canvas) instead of the real snapshot.
      const snapshot = snapshotRef.current;
      setPast((p) => [...p.slice(-49), snapshot]);
      setFuture([]);
      snapshotRef.current = null;
    }
  }, []);
  const undo = useCallback(() => {
    const p = pastRef.current;
    if (p.length === 0) return;
    const prev = p[p.length - 1] || [];
    const current = elementsRef.current || [];
    setPast(p.slice(0, -1));
    setFuture([current, ...futureRef.current]);
    setElements(prev);
    // Keep whatever's still selected selected (e.g. undoing an opacity or
    // font-size change on the currently-selected shape shouldn't hide the
    // side panel and force a re-click) — only drop ids that no longer exist
    // in the reverted state (e.g. undoing the shape's own creation).
    setSelectedIds((ids) => {
      const survivingIds = new Set(prev.map((el) => el.id));
      return ids.filter((id) => survivingIds.has(id));
    });
  }, []);
  const redo = useCallback(() => {
    const f = futureRef.current;
    if (f.length === 0) return;
    const next = f[0] || [];
    const current = elementsRef.current || [];
    setFuture(f.slice(1));
    setPast([...pastRef.current, current]);
    setElements(next);
    setSelectedIds((ids) => {
      const survivingIds = new Set(next.map((el) => el.id));
      return ids.filter((id) => survivingIds.has(id));
    });
  }, []);

  /* ---------- coordinate transforms ---------- */
  const screenToWorld = useCallback((clientX, clientY) => {
    const rect = svgRef.current.getBoundingClientRect();
    return { x: (clientX - rect.left - panRef.current.x) / zoomRef.current, y: (clientY - rect.top - panRef.current.y) / zoomRef.current };
  }, []);

  /* ---------- element mutation helpers ---------- */
  const updateSelectedStyle = useCallback(
    (patch) => {
      // Read `selectedIds` (the state value, always fresh for this render)
      // rather than `selectedIdsRef.current` — the ref is synced by a
      // passive effect that runs after paint, so a style button clicked
      // immediately after selecting a shape (before that effect has had a
      // chance to flush) could otherwise see a stale, pre-selection ref
      // value and silently no-op the style change on the first click.
      //
      // The toolbar's "default for new shapes" (`style`) is only updated
      // when NOTHING is selected — editing an existing shape's style
      // shouldn't silently redefine what future new shapes look like, and
      // since `style` isn't part of the undo/redo history, undoing a
      // shape's style change previously left the (now-stale) default
      // behind for the next shape you drew.
      if (selectedIds.length === 0) {
        setStyle((s) => ({ ...s, ...patch }));
        return;
      }
      beginChange();
      setElements((prev) => prev.map((el) => {
        if (!selectedIds.includes(el.id)) return el;
        // With mixed selections only touch the properties that make sense for
        // each element type (e.g. no fill on arrows, no stroke on images).
        const own = {};
        for (const k of Object.keys(patch)) {
          const gate = STYLE_KEY_TYPES[k];
          if (!gate || gate(el.type)) own[k] = patch[k];
        }
        return Object.keys(own).length ? { ...el, ...own } : el;
      }));
      endChange();
    },
    [beginChange, endChange, selectedIds]
  );

  const applyCanvasBackground = useCallback(
    (newBg) => {
      const newDefaultStroke = defaultStrokeForBg(newBg);
      if (newDefaultStroke !== lastDefaultStrokeRef.current) {
        const oldDefault = lastDefaultStrokeRef.current;
        beginChange();
        setElements((prev) => prev.map((el) => (el.stroke === oldDefault ? { ...el, stroke: newDefaultStroke } : el)));
        endChange();
        setStyle((s) => ({ ...s, stroke: newDefaultStroke }));
        lastDefaultStrokeRef.current = newDefaultStroke;
      }
      setCanvasBg(newBg);
      const nowDark = relativeLuminance(newBg) < 0.5;
      setIsDark(nowDark);
      try { window.localStorage.setItem("board-theme", nowDark ? "dark" : "light"); } catch {}
    },
    [beginChange, endChange]
  );

  const deleteSelected = useCallback(() => {
    if (selectedIdsRef.current.length === 0) return;
    beginChange();
    setElements((prev) => {
      const survivors = clearDanglingBindings(prev.filter((el) => !selectedIdsRef.current.includes(el.id)));
      return rerouteAllElbowArrows(survivors);
    });
    setSelectedIds([]);
    endChange();
  }, [beginChange, endChange]);

  const reorderSelected = useCallback((direction) => {
    // Only ever called from the Layers panel buttons — read the fresh
    // `selectedIds` state rather than the ref (see updateSelectedStyle for
    // why the ref can be stale immediately after a fresh selection).
    if (selectedIds.length === 0) return;
    beginChange();
    setElements((prev) => reorderElements(prev, selectedIds, direction));
    endChange();
  }, [beginChange, endChange, selectedIds]);

  // Aligns every selected element's edge/center on the given axis to match
  // the OVERALL SELECTION'S bounding box (not one designated anchor element)
  // — e.g. "left" moves every element's left edge to the leftmost edge
  // already present among the selection.
  const alignSelected = useCallback(
    (mode) => {
      if (selectedIds.length < 2) return;
      const targets = elementsRef.current
        .filter((el) => selectedIds.includes(el.id))
        .map((el) => ({ el, box: getVisualBBox(el) }));
      const left = Math.min(...targets.map((t) => t.box.x));
      const right = Math.max(...targets.map((t) => t.box.x + t.box.w));
      const top = Math.min(...targets.map((t) => t.box.y));
      const bottom = Math.max(...targets.map((t) => t.box.y + t.box.h));
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;
      const deltaFor = (box) => {
        switch (mode) {
          case "left": return { dx: left - box.x, dy: 0 };
          case "centerH": return { dx: centerX - (box.x + box.w / 2), dy: 0 };
          case "right": return { dx: right - (box.x + box.w), dy: 0 };
          case "top": return { dx: 0, dy: top - box.y };
          case "centerV": return { dx: 0, dy: centerY - (box.y + box.h / 2) };
          case "bottom": return { dx: 0, dy: bottom - (box.y + box.h) };
          default: return { dx: 0, dy: 0 };
        }
      };
      beginChange();
      setElements((prev) => {
        const movedIds = new Set(selectedIds);
        const next = prev.map((el) => {
          const target = targets.find((t) => t.el.id === el.id);
          if (!target) return el;
          const { dx, dy } = deltaFor(target.box);
          if (dx === 0 && dy === 0) return el;
          if (el.points) {
            const points = el.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
            const elbowWaypoints = el.elbowWaypoints ? el.elbowWaypoints.map((p) => ({ x: p.x + dx, y: p.y + dy })) : el.elbowWaypoints;
            return { ...el, points, elbowWaypoints };
          }
          return { ...el, x: el.x + dx, y: el.y + dy };
        });
        return updateBoundArrows(next, movedIds);
      });
      endChange();
    },
    [beginChange, endChange, selectedIds]
  );

  // Extracted so both the Ctrl+G keyboard shortcut and the right-click
  // context menu call the exact same logic rather than duplicating it.
  const groupSelected = useCallback(() => {
    if (selectedIds.length <= 1) return;
    const gid = genId();
    beginChange();
    setElements((prev) => prev.map((el) => (selectedIds.includes(el.id) ? { ...el, groupId: gid } : el)));
    endChange();
  }, [beginChange, endChange, selectedIds]);

  const ungroupSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    beginChange();
    setElements((prev) => prev.map((el) => (selectedIds.includes(el.id) ? { ...el, groupId: undefined } : el)));
    endChange();
  }, [beginChange, endChange, selectedIds]);

  const toggleLockSelected = useCallback(() => {
    if (selectedIds.length === 0) return;
    const selected = elementsRef.current.filter((el) => selectedIds.includes(el.id));
    const allLocked = selected.every((el) => el.locked);
    beginChange();
    setElements((prev) => prev.map((el) => (selectedIds.includes(el.id) ? { ...el, locked: !allLocked } : el)));
    endChange();
    if (!allLocked) setSelectedIds([]); // deselect after locking, since locked elements shouldn't show active handles
  }, [beginChange, endChange, selectedIds]);

  const duplicateSelected = useCallback(() => {
    if (selectedIdsRef.current.length === 0) return;
    beginChange();
    const offset = 16;
    const originals = elementsRef.current.filter((el) => selectedIdsRef.current.includes(el.id));
    const idMap = new Map(originals.map((el) => [el.id, genId()]));
    const dupes = originals.map((el) => {
      const clone = { ...el, id: idMap.get(el.id) };
      if (clone.points) clone.points = clone.points.map((p) => ({ x: p.x + offset, y: p.y + offset }));
      if (clone.elbowWaypoints) clone.elbowWaypoints = clone.elbowWaypoints.map((p) => ({ x: p.x + offset, y: p.y + offset }));
      if (clone.x !== undefined) { clone.x += offset; clone.y += offset; }
      // Only remap a binding to the duplicated shape's clone id if that
      // shape was part of the same duplicated batch — duplicating just the
      // arrow alone should keep tracking the original source shape.
      if (clone.type === "arrow") {
        if (clone.startBinding && idMap.has(clone.startBinding.elementId)) {
          clone.startBinding = { ...clone.startBinding, elementId: idMap.get(clone.startBinding.elementId) };
        }
        if (clone.endBinding && idMap.has(clone.endBinding.elementId)) {
          clone.endBinding = { ...clone.endBinding, elementId: idMap.get(clone.endBinding.elementId) };
        }
      }
      return clone;
    });
    setElements((prev) => [...prev, ...dupes]);
    setSelectedIds(dupes.map((d) => d.id));
    endChange();
  }, [beginChange, endChange]);

  const clearCanvas = useCallback(() => {
    if (elementsRef.current.length === 0) return;
    beginChange();
    setElements([]);
    setSelectedIds([]);
    endChange();
  }, [beginChange, endChange]);

  /* ---------- pointer interaction ---------- */
  const dragRef = useRef(null);

  const finishTextEdit = useCallback(
    (commit) => {
      // beginChange/setElements/endChange must NOT be nested inside the
      // setEditingText updater below — React 18 Strict Mode double-invokes
      // functional state updaters in dev, and any side effect in the body
      // (like these calls, which mutate snapshotRef and push onto past/future)
      // would run twice, corrupting the undo stack. Read the draft via a ref
      // instead and call them as plain top-level statements, matching how
      // finishLabelEdit already does this correctly.
      const draft = editingTextRef.current;
      if (draft && commit && draft.text.trim() !== "") {
        beginChange();
        if (draft.isNew) {
          // Brand-new text has no established box yet — auto-size to fit
          // exactly what was typed, same as before.
          const { width, height } = measureText(draft.text, draft.fontSize);
          setElements((prev) => [...prev, { id: draft.id, type: "text", x: draft.x, y: draft.y, text: draft.text, fontSize: draft.fontSize, align: draft.align || "left", stroke: draft.stroke, opacity: draft.opacity, width, height }]);
        } else {
          // Editing an EXISTING element must preserve its current width
          // (which may have been narrowed via a side-handle resize, causing
          // wrapped multi-line text) rather than collapsing it back to a
          // fresh natural/unwrapped single-line width — only the height
          // (derived from the actual wrapped line count at that width)
          // needs to change to fit the edited text.
          const width = draft.width;
          const height = textWrappedHeight(draft.text, draft.fontSize, width);
          setElements((prev) => prev.map((el) => (el.id === draft.id ? { ...el, text: draft.text, width, height } : el)));
        }
        endChange();
      }
      setEditingText(null);
      setTool((t) => (t === "text" ? "select" : t));
    },
    [beginChange, endChange]
  );

  const startTextAt = useCallback((x, y, existing) => {
    if (existing) {
      // Carry over the element's CURRENT width so editing a previously
      // side-handle-narrowed (wrapped, multi-line) text element keeps it
      // wrapped while typing, instead of the textarea reverting to a
      // single unwrapped line.
      const width = existing.width || measureText(existing.text, existing.fontSize).width;
      setEditingText({ id: existing.id, x: existing.x, y: existing.y, text: existing.text, fontSize: existing.fontSize, align: existing.align || "left", stroke: existing.stroke, opacity: existing.opacity, width, isNew: false });
    } else {
      setEditingText({ id: genId(), x, y, text: "", fontSize: styleRef.current.fontSize, align: styleRef.current.align || "left", stroke: styleRef.current.stroke, opacity: styleRef.current.opacity, isNew: true });
    }
  }, []);

  const finishLabelEdit = useCallback(
    (commit) => {
      const draft = editingLabelRef.current;
      if (!draft) return;
      if (commit) {
        const text = draft.text.trim();
        if (draft.frame) {
          setElements(elementsRef.current.map((el) => (el.id === draft.id ? { ...el, label: text === "" ? undefined : text } : el)));
          endChange();
          setEditingLabel(null);
          return;
        }
        setElements(
          elementsRef.current.map((el) => {
            if (el.id !== draft.id) return el;
            if (text === "") return { ...el, label: undefined, x: draft.x, y: draft.y, w: draft.w, h: draft.h };
            return { ...el, label: text, labelFontSize: draft.fontSize, x: draft.x, y: draft.y, w: draft.w, h: draft.h };
          })
        );
        endChange();
      } else if (snapshotRef.current !== null) {
        // Escape: discard any live growth from this editing session, revert to pre-edit state.
        setElements(snapshotRef.current);
        snapshotRef.current = null;
      }
      setEditingLabel(null);
    },
    [endChange]
  );

  const startLabelEdit = useCallback(
    (el) => {
      beginChange();
      if (el.type === "frame") {
        // Edit box is just the label strip; `frame: true` tells the commit/
        // change handlers to leave the frame's own geometry alone.
        setEditingLabel({ id: el.id, frame: true, x: el.x, y: el.y, w: Math.min(el.w, FRAME_LABEL_MAX_W), h: FRAME_LABEL_H, text: el.label || "", fontSize: FRAME_LABEL_FONT, stroke: el.stroke });
        return;
      }
      const b = getBBox(el);
      setEditingLabel({ id: el.id, x: b.x, y: b.y, w: b.w, h: b.h, text: el.label || "", fontSize: el.labelFontSize || 16, stroke: labelColorFor(el) });
    },
    [beginChange]
  );

  const onLabelTextChange = useCallback((text) => {
    const draft = editingLabelRef.current;
    if (!draft) return;
    if (draft.frame) {
      // Frame labels are single-line and never resize the frame.
      const oneLine = text.replace(/\n/g, " ");
      setElements(elementsRef.current.map((el) => (el.id === draft.id ? { ...el, label: oneLine } : el)));
      setEditingLabel({ ...draft, text: oneLine });
      return;
    }
    const fitted = fitLabelBoxHeight(draft, text, draft.fontSize);
    // Write `label` onto the actual element live (not just at commit) so
    // sidebar controls gated on `el.label` (Label size/align) show up while
    // typing a brand-new label, not only after clicking away and reselecting.
    setElements(elementsRef.current.map((el) => (el.id === draft.id ? { ...el, label: text, x: fitted.x, y: fitted.y, w: fitted.w, h: fitted.h } : el)));
    setEditingLabel({ ...draft, text, x: fitted.x, y: fitted.y, w: fitted.w, h: fitted.h });
  }, []);

  const onWindowPointerMove = useCallback(
    (e) => {
      let { x, y } = screenToWorld(e.clientX, e.clientY);
      setCursorWorld({ x: Math.round(x), y: Math.round(y) });
      const drag = dragRef.current;
      if (!drag) return;

      if (drag.mode === "pan") {
        setPan({ x: drag.panStartX + (e.clientX - drag.startClientX), y: drag.panStartY + (e.clientY - drag.startClientY) });
        return;
      }
      if (drag.mode === "laser") {
        setLaserTrail((prev) => [...prev, { x: e.clientX, y: e.clientY, t: Date.now() }]);
        return;
      }
      if (drag.mode === "shape-draw") {
        // Use drag.elType/startX/startY (captured at creation time) rather than
        // looking the just-created element back up via elementsRef.current: that
        // ref only syncs from an effect keyed on `elements`, which hasn't
        // necessarily flushed yet by the time the first pointermove fires —
        // relying on it here silently no-ops the whole drag (patch stays null),
        // which especially shows up with more render work in flight, e.g. when
        // another shape is already selected (extra handles/overlays re-rendering).
        let guides = null;
        let patch = null;
        if (drag.elType === "rectangle" || drag.elType === "diamond" || drag.elType === "ellipse" || drag.elType === "frame") {
          const rawW = x - drag.startX, rawH = y - drag.startY;
          let w = Math.abs(rawW), h = Math.abs(rawH);
          if (e.shiftKey) {
            const m = Math.max(w, h);
            w = m; h = m;
          }
          const anchorXY = (ww, hh) =>
            e.altKey
              ? { x: drag.startX - ww / 2, y: drag.startY - hh / 2 }
              : { x: rawW >= 0 ? drag.startX : drag.startX - ww, y: rawH >= 0 ? drag.startY : drag.startY - hh };
          let { x: nx, y: ny } = anchorXY(w, h);
          if (snapRef.current ? !e.ctrlKey : e.ctrlKey) {
            const proposedBBox = { x: nx, y: ny, w, h };
            const others = elementsRef.current.filter((e2) => e2.id !== drag.id);
            const g = getAlignmentGuides(proposedBBox, others, 8 / zoomRef.current);
            const bestV = bestGuideForEdges(g.vertical, [rawW >= 0 ? "right" : "left"]);
            const bestH = bestGuideForEdges(g.horizontal, [rawH >= 0 ? "bottom" : "top"]);
            if (bestV) {
              w = Math.max(4, rawW >= 0 ? w + bestV.delta : w - bestV.delta);
            }
            if (bestH) {
              h = Math.max(4, rawH >= 0 ? h + bestH.delta : h - bestH.delta);
            }
            if (g.vertical.length || g.horizontal.length) {
              guides = g;
              ({ x: nx, y: ny } = anchorXY(w, h));
            }
          }
          patch = { x: nx, y: ny, w, h };
        } else if (drag.elType === "line" || drag.elType === "arrow") {
          patch = { points: [{ x: drag.startX, y: drag.startY }, { x, y }] };
        }
        setAlignmentGuides(guides);
        setElements((prev) => prev.map((el) => (el.id === drag.id && patch ? { ...el, ...patch } : el)));
        if (drag.arrowDraw) {
          const target = findBindTarget(elementsRef.current, x, y, drag.id, 10 / zoomRef.current);
          setHoverBindTargetId(target ? target.id : null);
        }
        return;
      }
      if (drag.mode === "freehand-draw") {
        setElements((prev) => prev.map((el) => (el.id === drag.id ? { ...el, points: [...el.points, { x, y }] } : el)));
        return;
      }
      if (drag.mode === "move") {
        const rawDx = x - drag.startX, rawDy = y - drag.startY;
        let snapDx = rawDx, snapDy = rawDy;
        let guides = null;
        if (snapRef.current ? !e.ctrlKey : e.ctrlKey) {
          const movingIds = new Set(Object.keys(drag.origins));
          const currentEls = elementsRef.current;
          let bx1 = Infinity, by1 = Infinity, bx2 = -Infinity, by2 = -Infinity;
          for (const id of movingIds) {
            const orig = drag.origins[id];
            const el = currentEls.find((e2) => e2.id === id);
            if (!el || orig.points || !ALIGNABLE_TYPES.includes(el.type)) continue;
            // Visual (rotation-aware) bbox, offset from the element's own
            // x/y — also handles text, which stores width/height not w/h.
            const vb = getVisualBBox(el);
            const nx = orig.x + rawDx + (vb.x - el.x), ny = orig.y + rawDy + (vb.y - el.y);
            const { w: elW, h: elH } = vb;
            bx1 = Math.min(bx1, nx); by1 = Math.min(by1, ny);
            bx2 = Math.max(bx2, nx + elW); by2 = Math.max(by2, ny + elH);
          }
          if (bx1 !== Infinity) {
            const proposedBBox = { x: bx1, y: by1, w: bx2 - bx1, h: by2 - by1 };
            const others = currentEls.filter((el) => !movingIds.has(el.id));
            const threshold = 8 / zoomRef.current;
            const g = getAlignmentGuides(proposedBBox, others, threshold);
            const bestV = bestGuideForEdges(g.vertical, ["left", "right", "centerX"]);
            const bestH = bestGuideForEdges(g.horizontal, ["top", "bottom", "centerY"]);
            const s = getSpacingGuides(proposedBBox, others, threshold);
            const bestRowGap = bestV ? null : bestSpacingMatch(s.rowGaps);
            const bestColGap = bestH ? null : bestSpacingMatch(s.colGaps);
            if (bestV) snapDx = rawDx + bestV.delta;
            else if (bestRowGap) snapDx = rawDx + bestRowGap.delta;
            if (bestH) snapDy = rawDy + bestH.delta;
            else if (bestColGap) snapDy = rawDy + bestColGap.delta;
            if (g.vertical.length || g.horizontal.length || s.rowGaps.length || s.colGaps.length) {
              guides = { ...g, rowGaps: s.rowGaps, colGaps: s.colGaps };
            }
          }
        }
        setAlignmentGuides(guides);
        setElements((prev) => {
          const movedIds = new Set(Object.keys(drag.origins));
          const next = prev.map((el) => {
            const orig = drag.origins[el.id];
            if (!orig) return el;
            if (orig.points) {
              const movedPoints = orig.points.map((p) => ({ x: p.x + snapDx, y: p.y + snapDy }));
              const movedWaypoints = orig.elbowWaypoints ? orig.elbowWaypoints.map((p) => ({ x: p.x + snapDx, y: p.y + snapDy })) : el.elbowWaypoints;
              return { ...el, points: movedPoints, elbowWaypoints: movedWaypoints };
            }
            return { ...el, x: orig.x + snapDx, y: orig.y + snapDy };
          });
          return updateBoundArrows(next, movedIds);
        });
        return;
      }
      if (drag.mode === "rotate") {
        // Absolute angle from the center to the pointer; the handle sits
        // straight above the shape, so pointing up = 0.
        let a = Math.atan2(y - drag.cy, x - drag.cx) + Math.PI / 2;
        if (e.shiftKey) {
          const step = Math.PI / 12;
          a = Math.round(a / step) * step;
        }
        a = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        if (Math.abs(a) < 1e-6 || Math.abs(a - 2 * Math.PI) < 1e-6) a = 0;
        setElements((prev) => {
          const next = prev.map((el) => (el.id === drag.id ? { ...el, angle: a } : el));
          return updateBoundArrows(next, new Set([drag.id]));
        });
        return;
      }
      if (drag.mode === "resize") {
        const activeEl = elementsRef.current.find((e2) => e2.id === drag.id);
        // Rotated box: resize in the element's own (unrotated) frame, then
        // shift the result so the opposite edge/corner stays put on screen.
        const rotAngle = activeEl && drag.origin && !activeEl.points ? elAngle(activeEl) : 0;
        const rotCenter = rotAngle ? { x: drag.origin.x + drag.origin.w / 2, y: drag.origin.y + drag.origin.h / 2 } : null;
        if (rotAngle) ({ x, y } = rotatePoint(x, y, rotCenter.x, rotCenter.y, -rotAngle));
        let patch = null;
        let guides = null;
        if (activeEl && (activeEl.type === "line" || activeEl.type === "arrow") && typeof drag.handle === "object" && drag.handle.kind === "segment") {
          // Grab the middle of a straight orthogonal run and slide the whole
          // segment sideways — both its bend-point endpoints move together
          // along the perpendicular axis, keeping the segment straight,
          // matching Excalidraw's elbow-arrow mid-segment drag.
          const wps = [...drag.originWaypoints];
          const i = drag.handle.index;
          const a = wps[i], b = wps[i + 1];
          if (a.y === b.y) {
            wps[i] = { ...a, y };
            wps[i + 1] = { ...b, y };
          } else {
            wps[i] = { ...a, x };
            wps[i + 1] = { ...b, x };
          }
          patch = { elbowWaypoints: wps };
        } else if (activeEl && activeEl.type === "arrow" && typeof drag.handle === "object" && (drag.handle.kind === "segment-start" || drag.handle.kind === "segment-end")) {
          // Grab the segment right next to a bound endpoint — the endpoint
          // itself must stay fixed (attached to its shape), so this inserts
          // a new bend point near it instead of moving the endpoint.
          const origWps = drag.originWaypoints;
          const [origP0, origP1] = drag.originPoints;
          if (origWps.length === 0) {
            // Straight elbow arrow, both endpoints fixed — a single new bend
            // can't stay orthogonal on both sides, so pull out a full
            // rectangular detour (two new points) instead.
            const horizontal = origP0.y === origP1.y;
            const n1 = horizontal ? { x: origP0.x, y } : { x, y: origP0.y };
            const n2 = horizontal ? { x: origP1.x, y } : { x, y: origP1.y };
            patch = { elbowWaypoints: [n1, n2] };
          } else if (drag.handle.kind === "segment-start") {
            const w0 = origWps[0];
            const horizontal = origP0.y === w0.y;
            const nNew = horizontal ? { x: origP0.x, y } : { x, y: origP0.y };
            const wps = origWps.map((p) => ({ ...p }));
            if (horizontal) wps[0] = { ...wps[0], y }; else wps[0] = { ...wps[0], x };
            patch = { elbowWaypoints: [nNew, ...wps] };
          } else {
            const wLast = origWps[origWps.length - 1];
            const horizontal = origP1.y === wLast.y;
            const nNew = horizontal ? { x: origP1.x, y } : { x, y: origP1.y };
            const wps = origWps.map((p) => ({ ...p }));
            const li = wps.length - 1;
            if (horizontal) wps[li] = { ...wps[li], y }; else wps[li] = { ...wps[li], x };
            patch = { elbowWaypoints: [...wps, nNew] };
          }
        } else if (activeEl && (activeEl.type === "line" || activeEl.type === "arrow")) {
          const pts = [...drag.originPoints];
          pts[drag.handle] = { x, y };
          patch = { points: pts };
        } else if (activeEl && activeEl.type === "text" && (h => h === "w" || h === "e")(drag.handle)) {
          // Side handles resize the box's WIDTH only, leaving font size
          // untouched — the text reflows/wraps within the new width, matching
          // how side-handle drags work in Word/Canva/Figma (vs. corner
          // handles below, which scale font size).
          const o = drag.origin;
          const h = drag.handle;
          const nw = Math.max(30, h === "e" ? x - o.x : o.x + o.w - x);
          const nx = h === "w" ? o.x + o.w - nw : o.x;
          const nh = textWrappedHeight(activeEl.text, activeEl.fontSize, nw, canvasReady);
          patch = { x: nx, width: nw, height: nh };
        } else if (activeEl && activeEl.type === "text") {
          const o = drag.origin;
          const h = drag.handle;
          const affectsX = h.includes("e") || h.includes("w");
          const affectsY = h.includes("n") || h.includes("s");
          const rawW = affectsX ? (h.includes("e") ? x - o.x : o.x + o.w - x) : o.w;
          const rawH = affectsY ? (h.includes("s") ? y - o.y : o.y + o.h - y) : o.h;
          // Text scales as a whole (font size), not independently in x/y —
          // pick whichever axis is actually being dragged to derive the
          // scale factor; corner handles average both.
          const scaleX = affectsX ? rawW / o.w : null;
          const scaleY = affectsY ? rawH / o.h : null;
          const scale = scaleX !== null && scaleY !== null ? (scaleX + scaleY) / 2 : scaleX !== null ? scaleX : scaleY;
          const nextFontSize = Math.min(400, Math.max(MIN_FONT_SIZE, drag.originFontSize * scale));
          // Scale the box's CURRENT width by the same factor rather than
          // recomputing a fresh natural/unwrapped width from the text —
          // that would silently collapse any wrapping a prior side-handle
          // resize had introduced. Re-wrap at the new font size/width to
          // get an accurate height (never a stale or single-line value).
          const nw = Math.max(30, o.w * scale);
          const nh = textWrappedHeight(activeEl.text, nextFontSize, nw, canvasReady);
          const nx = h.includes("w") ? o.x + o.w - nw : o.x;
          const ny = h.includes("n") ? o.y + o.h - nh : o.y;
          patch = { x: nx, y: ny, width: nw, height: nh, fontSize: nextFontSize };
        } else if (activeEl) {
          const o = drag.origin;
          const h = drag.handle;
          const affectsX = h.includes("e") || h.includes("w");
          const affectsY = h.includes("n") || h.includes("s");
          // A labeled shape can shrink width down to just its widest single
          // CHARACTER (plus padding) — the label wraps word-by-word, and
          // breaks mid-word letter-by-letter once a whole word no longer
          // fits, so a single character is the true floor rather than the
          // whole word or the full unwrapped text. Height only needs to fit
          // one line at minimum; wrapping adds lines (and the box's own
          // auto-fit, fitLabelBoxHeight, grows to match) as width shrinks.
          let minW = 4, minH = 4;
          if (activeEl.label && LABELABLE_TYPES.includes(activeEl.type)) {
            const labelFontSize = activeEl.labelFontSize || 16;
            const ctx = getMeasureCtx(labelFontSize);
            const chars = activeEl.label.replace(/\n/g, "").split("");
            const maxCharWidth = chars.length
              ? Math.max(...chars.map((c) => (ctx ? ctx.measureText(c).width : labelFontSize * 0.56)))
              : 0;
            minW = maxCharWidth + LABEL_PADDING * 2;
            minH = labelFontSize * 1.35 + LABEL_PADDING * 2;
          }
          let nw = affectsX ? Math.max(minW, h.includes("e") ? x - o.x : o.x + o.w - x) : o.w;
          let nh = affectsY ? Math.max(minH, h.includes("s") ? y - o.y : o.y + o.h - y) : o.h;
          if (e.shiftKey && affectsX && affectsY) {
            const m = Math.max(nw, nh);
            nw = m; nh = m;
          }
          // Narrowing a labeled shape can force its label to wrap onto more
          // lines than the current height fits — grow (never shrink here;
          // that's onLabelTextChange's job when the text itself changes) to
          // keep the label from overflowing past the box while resizing.
          if (activeEl.label && LABELABLE_TYPES.includes(activeEl.type) && affectsX) {
            const labelFontSize = activeEl.labelFontSize || 16;
            const wrapped = wrapLabelLines(activeEl.label, labelFontSize, Math.max(1, nw - LABEL_PADDING * 2));
            const lineHeight = labelFontSize * 1.35;
            const neededH = Math.max(lineHeight, wrapped.length * lineHeight) + LABEL_PADDING * 2;
            nh = Math.max(nh, neededH);
          }
          const anchorXY = (w, hgt) =>
            e.altKey
              ? { x: o.x + o.w / 2 - w / 2, y: o.y + o.h / 2 - hgt / 2 }
              : { x: h.includes("w") ? o.x + o.w - w : o.x, y: h.includes("n") ? o.y + o.h - hgt : o.y };
          let { x: nx, y: ny } = anchorXY(nw, nh);
          if (!rotAngle && (snapRef.current ? !e.ctrlKey : e.ctrlKey) && ALIGNABLE_TYPES.includes(activeEl.type)) {
            const proposedBBox = { x: nx, y: ny, w: nw, h: nh };
            const others = elementsRef.current.filter((e2) => e2.id !== drag.id);
            const g = getAlignmentGuides(proposedBBox, others, 8 / zoomRef.current);
            const bestV = affectsX ? bestGuideForEdges(g.vertical, [h.includes("e") ? "right" : "left"]) : null;
            const bestH = affectsY ? bestGuideForEdges(g.horizontal, [h.includes("s") ? "bottom" : "top"]) : null;
            if (bestV) {
              if (h.includes("e")) nw += bestV.delta;
              else if (h.includes("w")) nw -= bestV.delta;
              nw = Math.max(minW, nw);
            }
            if (bestH) {
              if (h.includes("s")) nh += bestH.delta;
              else if (h.includes("n")) nh -= bestH.delta;
              nh = Math.max(minH, nh);
            }
            if (g.vertical.length || g.horizontal.length) {
              guides = g;
              ({ x: nx, y: ny } = anchorXY(nw, nh));
            }
          }
          patch = { x: nx, y: ny, w: nw, h: nh };
        }
        if (rotAngle && patch && patch.x !== undefined) {
          const pw = patch.w !== undefined ? patch.w : patch.width;
          const ph = patch.h !== undefined ? patch.h : patch.height;
          const py = patch.y !== undefined ? patch.y : drag.origin.y;
          const c = rotatePoint(patch.x + pw / 2, py + ph / 2, rotCenter.x, rotCenter.y, rotAngle);
          patch = { ...patch, x: c.x - pw / 2, y: c.y - ph / 2 };
        }
        setAlignmentGuides(guides);
        setElements((prev) => {
          const next = prev.map((el) => (el.id === drag.id && patch ? { ...el, ...patch } : el));
          return updateBoundArrows(next, new Set([drag.id]));
        });
        if (drag.arrowEndpointResize) {
          const target = findBindTarget(elementsRef.current, x, y, drag.id, 10 / zoomRef.current);
          setHoverBindTargetId(target ? target.id : null);
        }
        return;
      }
      if (drag.mode === "marquee") {
        const rect = { x: Math.min(drag.startX, x), y: Math.min(drag.startY, y), w: Math.abs(x - drag.startX), h: Math.abs(y - drag.startY) };
        setMarquee(rect);
        // A frame is only picked up when the marquee fully encloses it —
        // otherwise any marquee started inside a frame would select the frame.
        const hits = elementsRef.current
          .filter((el) => {
            const b = getVisualBBox(el);
            if (el.type === "frame") return b.x >= rect.x && b.y >= rect.y && b.x + b.w <= rect.x + rect.w && b.y + b.h <= rect.y + rect.h;
            return rectsIntersect(b, rect);
          })
          .map((el) => el.id);
        const hitGroupIds = new Set(elementsRef.current.filter((el) => hits.includes(el.id) && el.groupId).map((el) => el.groupId));
        const expanded = elementsRef.current.filter((el) => hits.includes(el.id) || (el.groupId && hitGroupIds.has(el.groupId))).map((el) => el.id);
        setSelectedIds(expanded);
        return;
      }
      if (drag.mode === "erase") {
        setElements((prev) => prev.filter((el) => !hitTestPoint(el, x, y, 8 / zoomRef.current)));
        return;
      }
    },
    [screenToWorld]
  );

  const onWindowPointerUp = useCallback(() => {
    const drag = dragRef.current;
    if (drag) {
      if (drag.mode === "shape-draw") {
        const el = elementsRef.current.find((e) => e.id === drag.id);
        const bbox = el ? getBBox(el) : null;
        if (bbox && bbox.w < 3 && bbox.h < 3) {
          setElements((prev) => prev.filter((e) => e.id !== drag.id));
          snapshotRef.current = null;
        } else {
          if (el && el.type === "arrow") {
            setElements((prev) =>
              prev.map((e) => {
                if (e.id !== drag.id) return e;
                let [p0, p1] = e.points;
                let startBinding = null, endBinding = null;
                const startTarget = findBindTarget(prev, p0.x, p0.y, e.id, 10 / zoomRef.current);
                if (startTarget) {
                  const bound = getArrowBindPoint(startTarget, p0.x, p0.y);
                  startBinding = { elementId: startTarget.id, focus: bound.focus, side: bound.side };
                  p0 = bound.point;
                }
                const endTarget = findBindTarget(prev, p1.x, p1.y, e.id, 10 / zoomRef.current);
                if (endTarget) {
                  const bound = getArrowBindPoint(endTarget, p1.x, p1.y);
                  endBinding = { elementId: endTarget.id, focus: bound.focus, side: bound.side };
                  p1 = bound.point;
                }
                let elbowWaypoints = null;
                {
                  const startSide = startTarget ? startBinding.side : undefined;
                  const endSide = endTarget ? endBinding.side : undefined;
                  const obstacles = collectElbowObstacles(prev, { ...e, startBinding, endBinding });
                  const route = computeElbowRoute(p0, p1, startSide, endSide, obstacles);
                  elbowWaypoints = route.length > 2 ? route.slice(1, -1) : null;
                }
                return { ...e, points: [p0, p1], startBinding, endBinding, elbowWaypoints, manuallyRouted: false };
              })
            );
          }
          // A newly-drawn shape can itself be a new obstacle for existing
          // elbow arrows elsewhere on the board — re-check them all.
          setElements((prev) => rerouteAllElbowArrows(prev));
          endChange();
          setSelectedIds([drag.id]);
        }
        setTool("select");
        setHoverBindTargetId(null);
        setAlignmentGuides(null);
      } else if (drag.mode === "freehand-draw") {
        const el = elementsRef.current.find((e) => e.id === drag.id);
        if (el && el.points.length < 2) {
          setElements((prev) => prev.filter((e) => e.id !== drag.id));
          snapshotRef.current = null;
        } else {
          endChange();
          setSelectedIds([drag.id]);
        }
        setTool("select");
      } else if (drag.mode === "move" || drag.mode === "resize" || drag.mode === "rotate" || drag.mode === "erase") {
        if (drag.mode === "resize" && drag.arrowEndpointResize) {
          const el = elementsRef.current.find((e) => e.id === drag.id);
          if (el && el.type === "arrow") {
            const point = el.points[drag.handle];
            const bindKey = drag.handle === 0 ? "startBinding" : "endBinding";
            let target = findBindTarget(elementsRef.current, point.x, point.y, el.id, 10 / zoomRef.current);
            if (!target && drag.originBinding) {
              // Released just outside the shape's normal hit zone — retry
              // wider before giving up, since this was bound a moment ago.
              target = findBindTarget(elementsRef.current, point.x, point.y, el.id, 25 / zoomRef.current);
            }
            if (!target && drag.originBinding) {
              // Still nothing nearby: keep the previous binding rather than
              // silently detaching (unless that shape itself was deleted).
              const prevTarget = elementsRef.current.find((e2) => e2.id === drag.originBinding.elementId);
              if (prevTarget) target = prevTarget;
            }
            setElements((prev) =>
              prev.map((e) => {
                if (e.id !== el.id) return e;
                const pts = [...e.points];
                let newBindingObj = null;
                if (target) {
                  const bound = getArrowBindPoint(target, point.x, point.y);
                  pts[drag.handle] = bound.point;
                  newBindingObj = { elementId: target.id, focus: bound.focus, side: bound.side };
                }
                const startBinding = bindKey === "startBinding" ? newBindingObj : e.startBinding;
                const endBinding = bindKey === "endBinding" ? newBindingObj : e.endBinding;
                // Re-binding an endpoint always recomputes a fresh route,
                // discarding any earlier manual reroute — that manual bend
                // was relative to the old attachment, and may no longer make
                // sense once the endpoint's moved to a different shape/side.
                const manuallyRouted = false;
                const startTarget = startBinding ? prev.find((p2) => p2.id === startBinding.elementId) : null;
                const endTarget = endBinding ? prev.find((p2) => p2.id === endBinding.elementId) : null;
                const startSide = startTarget ? startBinding.side : undefined;
                const endSide = endTarget ? endBinding.side : undefined;
                const obstacles = collectElbowObstacles(prev, { ...e, startBinding, endBinding });
                const route = computeElbowRoute(pts[0], pts[1], startSide, endSide, obstacles);
                const elbowWaypoints = route.length > 2 ? route.slice(1, -1) : null;
                return { ...e, points: pts, startBinding, endBinding, elbowWaypoints, manuallyRouted };
              })
            );
          }
          setHoverBindTargetId(null);
        } else if (drag.mode === "resize" && typeof drag.handle === "object" && (drag.handle.kind === "segment" || drag.handle.kind === "segment-start" || drag.handle.kind === "segment-end")) {
          // Live elbowWaypoints patch from the move-handler already has the
          // dragged position — this just marks the route as user-authored so
          // auto-routing (updateBoundArrows) won't overwrite it later.
          setElements((prev) => prev.map((e) => (e.id === drag.id ? { ...e, manuallyRouted: true } : e)));
        }
        // A move/resize/erase can introduce or remove an obstacle for ANY
        // elbow arrow on the board, not just ones bound to the shape that
        // just changed — re-check them all now that the drag has settled.
        setElements((prev) => rerouteAllElbowArrows(prev));
        setAlignmentGuides(null);
        endChange();
      } else if (drag.mode === "marquee") {
        setMarquee(null);
      }
    }
    dragRef.current = null;
    window.removeEventListener("pointermove", onWindowPointerMove);
    window.removeEventListener("pointerup", onWindowPointerUp);
  }, [endChange, onWindowPointerMove]);

  const beginDrag = useCallback(
    (info) => {
      dragRef.current = info;
      window.addEventListener("pointermove", onWindowPointerMove);
      window.addEventListener("pointerup", onWindowPointerUp);
    },
    [onWindowPointerMove, onWindowPointerUp]
  );

  // Close the board menu on any click outside it — shape clicks stop propagation
  // before reaching the canvas handler, which left the menu open on top of the
  // properties panel.
  useEffect(() => {
    if (!projectsPanelOpen) return;
    const onDown = (e) => {
      if (e.target && e.target.closest && e.target.closest("[data-projects-menu]")) return;
      setProjectsPanelOpen(false);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, [projectsPanelOpen]);

  const handleCanvasPointerDown = useCallback(
    (e) => {
      if (editingText) finishTextEdit(true);
      if (editingLabel) finishLabelEdit(true);
      if (linkDraft) setLinkDraft(null);
      if (embedDraft) setEmbedDraft(null);
      if (interactingEmbedId) setInteractingEmbedId(null);
      if (projectsPanelOpen) setProjectsPanelOpen(false);

      if (e.button === 1 || spaceHeldRef.current || toolRef.current === "hand") {
        beginDrag({ mode: "pan", panStartX: panRef.current.x, panStartY: panRef.current.y, startClientX: e.clientX, startClientY: e.clientY });
        return;
      }
      const { x, y } = screenToWorld(e.clientX, e.clientY);
      const t = toolRef.current;

      if (t === "laser") { beginDrag({ mode: "laser" }); return; }
      if (t === "select") {
        if (!e.shiftKey) setSelectedIds([]);
        beginDrag({ mode: "marquee", startX: x, startY: y });
        return;
      }
      if (t === "text") {
        // Prevent the browser's own default mousedown focus-handling, which
        // otherwise fires after this handler returns and steals focus back
        // (to <body>) from the textarea we're about to mount and focus.
        e.preventDefault();
        startTextAt(x, y, null);
        return;
      }
      if (t === "link") { setLinkDraft({ x, y, w: 190, h: 52 }); setTool("select"); refreshProjects(); return; }
      if (t === "embed") { setEmbedDraft({ x, y, w: 420, h: 300 }); setEmbedUrlInput(""); setTool("select"); return; }
      if (t === "eraser") {
        beginChange();
        setElements((prev) => prev.filter((el) => !hitTestPoint(el, x, y, 8 / zoomRef.current)));
        beginDrag({ mode: "erase" });
        return;
      }
      if (t === "freehand") {
        const el = createShapeElement("freehand", x, y, styleRef.current);
        beginChange();
        setElements((prev) => [...prev, el]);
        beginDrag({ mode: "freehand-draw", id: el.id });
        return;
      }
      const el = createShapeElement(t, x, y, styleRef.current);
      beginChange();
      // Frames sit behind everything else: insert at the back of the z-order.
      setElements((prev) => (el.type === "frame" ? [el, ...prev] : [...prev, el]));
      beginDrag({ mode: "shape-draw", id: el.id, elType: el.type, startX: x, startY: y, arrowDraw: t === "arrow" });
    },
    [beginChange, beginDrag, editingLabel, editingText, embedDraft, finishLabelEdit, finishTextEdit, interactingEmbedId, linkDraft, projectsPanelOpen, refreshProjects, screenToWorld, startTextAt]
  );

  const handleShapePointerDown = useCallback(
    (e, el) => {
      if (el.locked && toolRef.current === "select") return;
      if (toolRef.current !== "select") return;
      e.stopPropagation();
      if (editingText) finishTextEdit(true);
      if (editingLabel) finishLabelEdit(true);

      const groupIds = el.groupId ? elementsRef.current.filter((e) => e.groupId === el.groupId).map((e) => e.id) : [el.id];
      let nextSelected = selectedIdsRef.current;
      if (e.shiftKey) {
        const allSelected = groupIds.every((id) => nextSelected.includes(id));
        nextSelected = allSelected ? nextSelected.filter((id) => !groupIds.includes(id)) : [...new Set([...nextSelected, ...groupIds])];
      } else if (!nextSelected.includes(el.id)) {
        nextSelected = groupIds;
      }

      const { x, y } = screenToWorld(e.clientX, e.clientY);
      beginChange();

      // Dragging a frame also carries everything fully inside its bounds
      // (automatic spatial containment, no manual grouping). The carried
      // elements aren't added to the selection — they just move along.
      const carriedIds = new Set();
      elementsRef.current.forEach((f) => {
        if (f.type === "frame" && nextSelected.includes(f.id)) elementsInsideFrame(f, elementsRef.current).forEach((o) => carriedIds.add(o.id));
      });
      const movingIds = [...new Set([...nextSelected, ...carriedIds])];

      // Alt+drag duplicates whatever is (about to be) selected and drags the
      // copies, leaving the originals in place — applies uniformly to every
      // element type since it's keyed only on selection + the modifier key,
      // never on el.type.
      if (e.altKey && nextSelected.length > 0) {
        const originals = elementsRef.current.filter((it) => movingIds.includes(it.id));
        const idMap = new Map(originals.map((it) => [it.id, genId()]));
        const dupes = originals.map((it) => {
          const clone = { ...it, id: idMap.get(it.id) };
          if (clone.points) clone.points = clone.points.map((p) => ({ ...p }));
          if (clone.elbowWaypoints) clone.elbowWaypoints = clone.elbowWaypoints.map((p) => ({ ...p }));
          if (clone.type === "arrow") {
            if (clone.startBinding && idMap.has(clone.startBinding.elementId)) {
              clone.startBinding = { ...clone.startBinding, elementId: idMap.get(clone.startBinding.elementId) };
            }
            if (clone.endBinding && idMap.has(clone.endBinding.elementId)) {
              clone.endBinding = { ...clone.endBinding, elementId: idMap.get(clone.endBinding.elementId) };
            }
          }
          return clone;
        });
        const origins = {};
        dupes.forEach((d) => {
          origins[d.id] = d.points ? { points: d.points.map((p) => ({ ...p })), elbowWaypoints: d.elbowWaypoints ? d.elbowWaypoints.map((p) => ({ ...p })) : null } : { x: d.x, y: d.y };
        });
        setElements((prev) => [...prev, ...dupes]);
        setSelectedIds(dupes.map((d) => d.id));
        beginDrag({ mode: "move", startX: x, startY: y, origins });
        return;
      }

      setSelectedIds(nextSelected);
      const origins = {};
      elementsRef.current.forEach((it) => {
        if (movingIds.includes(it.id)) origins[it.id] = it.points ? { points: it.points.map((p) => ({ ...p })), elbowWaypoints: it.elbowWaypoints ? it.elbowWaypoints.map((p) => ({ ...p })) : null } : { x: it.x, y: it.y };
      });
      beginDrag({ mode: "move", startX: x, startY: y, origins });
    },
    [beginChange, beginDrag, editingLabel, editingText, finishLabelEdit, finishTextEdit, screenToWorld]
  );

  // Double-click detection for text/link/embed elements must use React's
  // native onDoubleClick (not onPointerDown + e.detail) — PointerEvent's
  // `detail` is always 0 in this browser (confirmed via diagnostic
  // logging), so a `pointerdown`-based click-count check can never fire.
  // Shape labels already use this same onDoubleClick pattern successfully.
  const handleShapeDoubleClick = useCallback(
    (e, el) => {
      if (el.locked || toolRef.current !== "select") return;
      e.stopPropagation();
      if (el.type === "text") { startTextAt(el.x, el.y, el); return; }
      if (el.type === "link") {
        if (el.targetId === boardId) return;
        goToBoard(el.targetId);
        return;
      }
      if (el.type === "embed") { setInteractingEmbedId(el.id); return; }
    },
    [boardId, goToBoard, startTextAt]
  );

  const handleShapeContextMenu = useCallback(
    (e, el) => {
      if (toolRef.current !== "select") return;
      e.preventDefault();
      e.stopPropagation();
      // If right-clicking something outside the current selection, select
      // it (or its group) first — same expansion rule as a plain click —
      // so the menu always acts on what you just right-clicked. Right-
      // clicking a member of an existing multi-selection leaves it as-is.
      if (!selectedIdsRef.current.includes(el.id)) {
        const groupIds = el.groupId ? elementsRef.current.filter((e2) => e2.groupId === el.groupId).map((e2) => e2.id) : [el.id];
        setSelectedIds(groupIds);
      }
      setContextMenu({ x: e.clientX, y: e.clientY });
    },
    []
  );

  const handleResizePointerDown = useCallback(
    (e, el, handle) => {
      e.stopPropagation();
      beginChange();
      if (handle === "rotate") {
        const b = getBBox(el);
        beginDrag({ mode: "rotate", id: el.id, cx: b.x + b.w / 2, cy: b.y + b.h / 2 });
        return;
      }
      if (el.type === "line" || el.type === "arrow") {
        beginDrag({
          mode: "resize",
          id: el.id,
          handle,
          originPoints: el.points.map((p) => ({ ...p })),
          originWaypoints: el.elbowWaypoints ? el.elbowWaypoints.map((p) => ({ ...p })) : [],
          // Only a numeric handle (start=0/end=1) should go through the
          // start/end rebinding path on pointer-up — waypoint handles use an
          // object handle id (see handlePositions) and must never rebind.
          arrowEndpointResize: el.type === "arrow" && typeof handle === "number",
          originBinding: typeof handle === "number" ? (handle === 0 ? el.startBinding : el.endBinding) : null,
        });
      } else if (el.type === "text") {
        beginDrag({
          mode: "resize",
          id: el.id,
          handle,
          origin: { x: el.x, y: el.y, w: el.width || 40, h: getBBox(el).h || 30 },
          originFontSize: el.fontSize,
        });
      } else {
        beginDrag({ mode: "resize", id: el.id, handle, origin: { x: el.x, y: el.y, w: el.w, h: el.h } });
      }
    },
    [beginChange, beginDrag]
  );

  const zoomAtPoint = useCallback((screenX, screenY, nextZoomFn) => {
    // Read current zoom/pan synchronously via refs and commit both as plain
    // top-level setState calls (not nested inside each other's functional
    // updater) — React 18 Strict Mode double-invokes nested updaters in dev,
    // which was compounding the pan adjustment and making zoom drift/reverse.
    const z = zoomRef.current;
    const p = panRef.current;
    const nz = Math.min(4, Math.max(0.1, nextZoomFn(z)));
    const np = {
      x: screenX - ((screenX - p.x) / z) * nz,
      y: screenY - ((screenY - p.y) / z) * nz,
    };
    zoomRef.current = nz;
    panRef.current = np;
    pushedZoomRef.current = nz;
    pushedPanRef.current = np;
    setZoom(nz);
    setPan(np);
  }, []);

  /* ---------- laser trail fade ---------- */
  useEffect(() => {
    if (laserTrail.length === 0) return;
    const id = setInterval(() => {
      setLaserTrail((prev) => prev.filter((p) => Date.now() - p.t < 700));
    }, 50);
    return () => clearInterval(id);
  }, [laserTrail.length]);

  /* ---------- wheel: pan / zoom ---------- */
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const onWheel = (e) => {
      e.preventDefault();
      // Normalize line/page-based wheels (Firefox, some mice) to pixels.
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      let dx = e.deltaX * unit, dy = e.deltaY * unit;
      if (e.ctrlKey || e.metaKey) {
        const rect = svgRef.current.getBoundingClientRect();
        const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
        // Mouse wheel = big discrete deltas -> one fixed 10% step per notch.
        // Trackpad pinch = many tiny deltas -> smooth, proportional zoom.
        const isNotch = e.deltaMode !== 0 || Math.abs(dy) >= 40;
        const factor = isNotch
          ? Math.pow(1.1, -Math.sign(dy) * Math.min(3, Math.max(1, Math.abs(dy) / 100)))
          : Math.exp(-Math.max(-10, Math.min(10, dy)) * 0.01);
        zoomAtPoint(cx, cy, (z) => z * factor);
        return;
      }
      // Browsers swap deltaY into deltaX when Shift is held; use whichever is set.
      const main = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      let px = 0, py = 0;
      if (e.shiftKey) px = main;
      else if (e.altKey) py = main;
      else { px = dx; py = dy; }
      // Update the ref synchronously so several wheel events in one frame accumulate.
      const np = { x: panRef.current.x - px, y: panRef.current.y - py };
      panRef.current = np;
      pushedPanRef.current = np;
      setPan(np);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [zoomAtPoint]);

  /* ---------- snap / zen / nudge ---------- */
  const toggleSnap = useCallback(() => {
    setSnapEnabled((v) => {
      const next = !v;
      try { window.localStorage.setItem("board-snap", next ? "true" : "false"); } catch {}
      return next;
    });
  }, []);
  const toggleZen = useCallback(() => setZenMode((v) => !v), []);

  const flushNudge = useCallback(() => {
    if (nudgeTimerRef.current !== null) {
      clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
      endChange();
    }
  }, [endChange]);

  // Arrow-key nudge. Rapid presses coalesce into ONE undo step (closed after
  // 500ms idle, or immediately by undo/redo or any pointer-down).
  const nudgeSelected = useCallback((dx, dy) => {
    const ids = new Set<string>(selectedIdsRef.current.filter((id) => {
      const el = elementsRef.current.find((e2) => e2.id === id);
      return el && !el.locked;
    }));
    if (ids.size === 0) return;
    if (nudgeTimerRef.current === null) beginChange(); else clearTimeout(nudgeTimerRef.current);
    nudgeTimerRef.current = setTimeout(() => { nudgeTimerRef.current = null; endChange(); }, 500);
    setElements((prev) => updateBoundArrows(prev.map((el) => {
      if (!ids.has(el.id)) return el;
      if (el.points) {
        return {
          ...el,
          points: el.points.map((pt) => ({ x: pt.x + dx, y: pt.y + dy })),
          elbowWaypoints: el.elbowWaypoints ? el.elbowWaypoints.map((pt) => ({ x: pt.x + dx, y: pt.y + dy })) : el.elbowWaypoints,
        };
      }
      return { ...el, x: el.x + dx, y: el.y + dy };
    }), ids));
  }, [beginChange, endChange]);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKeyDown = (e) => {
      const activeEl = document.activeElement as HTMLInputElement | null;
      const activeTag = activeEl?.tagName;
      // Only genuine text-entry fields should swallow shortcuts like
      // Ctrl+Z — an <input type="range"> (e.g. the Opacity slider) is still
      // an INPUT tag but has no text to type into, so treating it as
      // "typing" here was blocking undo/redo/etc. until focus moved
      // elsewhere (e.g. clicking the canvas) after using the slider.
      const NON_TEXT_INPUT_TYPES = ["range", "checkbox", "radio", "button", "submit", "reset", "color", "file"];
      const typing = activeTag === "TEXTAREA" || (activeTag === "INPUT" && !NON_TEXT_INPUT_TYPES.includes(activeEl.type));
      if (e.code === "Space" && !typing) spaceHeldRef.current = true;
      if (typing) return;

      const meta = e.ctrlKey || e.metaKey;
      if (meta && (e.key.toLowerCase() === "z" || e.key.toLowerCase() === "y")) flushNudge();
      if (e.altKey && !meta && e.code === "KeyS") { e.preventDefault(); toggleSnap(); return; }
      if (e.altKey && !meta && e.code === "KeyZ") { e.preventDefault(); toggleZen(); return; }
      if (meta && e.key === "/") { e.preventDefault(); setPaletteQuery(""); setPaletteIndex(0); setPaletteOpen(true); return; }
      if (!meta && !e.altKey && e.key === "?") { e.preventDefault(); setPaletteQuery(""); setPaletteIndex(0); setPaletteOpen(true); return; }
      if (!meta && !e.altKey && e.key.startsWith("Arrow") && activeTag !== "INPUT" && activeTag !== "SELECT" && selectedIdsRef.current.length > 0) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        nudgeSelected(e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0, e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0);
        return;
      }
      if (meta && e.key.toLowerCase() === "z" && e.shiftKey) { e.preventDefault(); redo(); return; }
      if (meta && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
      if (meta && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
      if (meta && e.key.toLowerCase() === "d") { e.preventDefault(); duplicateSelected(); return; }
      if (meta && e.key.toLowerCase() === "a") { e.preventDefault(); setSelectedIds(elementsRef.current.map((el) => el.id)); return; }
      if (meta && e.key.toLowerCase() === "g" && e.shiftKey) { e.preventDefault(); ungroupSelected(); return; }
      if (meta && e.key.toLowerCase() === "g") { e.preventDefault(); groupSelected(); return; }
      if (meta && e.key.toLowerCase() === "l") { e.preventDefault(); toggleLockSelected(); return; }
      if (meta && e.key.toLowerCase() === "s") { e.preventDefault(); saveNow(); return; }
      if (e.key === "Delete" || e.key === "Backspace") { deleteSelected(); return; }
      if (e.key === "Escape") {
        // First Escape just dismisses an open context menu, keeping the
        // selection intact — a second Escape (menu already closed) falls
        // through to the full reset below.
        if (contextMenu) { setContextMenu(null); return; }
        if (zenMode && selectedIdsRef.current.length === 0) { setZenMode(false); return; }
        setSelectedIds([]); setTool("select"); setLinkDraft(null); setEmbedDraft(null); setInteractingEmbedId(null); setProjectsPanelOpen(false); setPresentationMode(false);
        return;
      }
      const found = TOOLS.find((t) => t.key === e.key);
      if (found) setTool(found.id);
    };
    const onKeyUp = (e) => { if (e.code === "Space") spaceHeldRef.current = false; };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", flushNudge, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", flushNudge, true);
    };
  }, [undo, redo, duplicateSelected, deleteSelected, saveNow, beginChange, endChange, groupSelected, ungroupSelected, toggleLockSelected, contextMenu, flushNudge, toggleSnap, toggleZen, nudgeSelected, zenMode]);

  /* ---------- context menu: close on outside click ---------- */
  useEffect(() => {
    if (!contextMenu) return;
    const onDocPointerDown = (e) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) setContextMenu(null);
    };
    document.addEventListener("pointerdown", onDocPointerDown);
    return () => document.removeEventListener("pointerdown", onDocPointerDown);
  }, [contextMenu]);

  /* ---------- save-before-unload ---------- */
  useEffect(() => {
    const onBeforeUnload = () => { saveNow(); };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveNow]);

  /* ---------- image insert ---------- */
  const handleImageFileChosen = useCallback(
    async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      setToast("Uploading image…");
      try {
        const { blob, width, height, mime } = await downscaleImageFile(file);
        const form = new FormData();
        form.append("file", blob, `image.${mime === "image/png" ? "png" : "jpg"}`);
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
        const rect = containerRef.current.getBoundingClientRect();
        const wx = (rect.width / 2 - panRef.current.x) / zoomRef.current;
        const wy = (rect.height / 2 - panRef.current.y) / zoomRef.current;
        const w = Math.min(400, width);
        const h = w * (height / width);
        const newEl = { id: genId(), type: "image", x: wx - w / 2, y: wy - h / 2, w, h, src: data.url, opacity: 1 };
        beginChange();
        setElements((prev) => [...prev, newEl]);
        endChange();
        setSelectedIds([newEl.id]);
        setTool("select");
        setToast(null);
      } catch (err: any) {
        setToast(err.message || "Could not upload that image");
      }
    },
    [beginChange, endChange]
  );

  /* ---------- embed insert ---------- */
  const insertEmbed = useCallback(() => {
    if (!embedDraft) return;
    if (!embedUrlInput.trim()) { setEmbedDraft(null); return; }
    let url = embedUrlInput.trim();
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    beginChange();
    setElements((prev) => [...prev, { id: genId(), type: "embed", x: embedDraft.x, y: embedDraft.y, w: embedDraft.w, h: embedDraft.h, url, opacity: 1 }]);
    endChange();
    setEmbedDraft(null);
  }, [beginChange, endChange, embedDraft, embedUrlInput]);

  /* ---------- JSON export / import ---------- */
  const exportJSON = useCallback(() => {
    const payload = { version: 1, name: boardName, elements: elementsRef.current, canvasBg: canvasBgRef.current };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${boardName.replace(/[^a-z0-9-_ ]/gi, "").trim() || "board"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [boardName]);

  const handleJSONFileChosen = useCallback(
    async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!isScriblicExport(parsed)) {
          setToast("This doesn't look like a Scriblic export — only Scriblic's own Save As files can be imported");
          return;
        }
        const created = await addProject(parsed.name || file.name.replace(/\.json$/i, ""));
        if (created) {
          await fetch(`/api/boards/${created.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ elements: parsed.elements, canvasBg: parsed.canvasBg || CANVAS_BACKGROUNDS[0].value }),
          });
        }
      } catch (err) {
        setToast("That file couldn't be imported");
      }
    },
    [addProject]
  );

  /* ---------- PNG/SVG export ---------- */
  // `background`/`dark` only affect the export render (bg fill + swapping the
  // default "ink" stroke/fill color for its light-on-dark counterpart) — the
  // live board and its elements are never mutated.
  const buildBoardSvgString = useCallback((opts: { background?: boolean; dark?: boolean; elementIds?: string[] } = {}) => {
    const { background = true, dark = false, elementIds = null } = opts;
    const els = elementIds ? elementsRef.current.filter((el) => elementIds.includes(el.id)) : elementsRef.current;
    if (els.length === 0) throw new Error("Nothing to export yet");
    const { minX, minY, w, h } = getElementsBBox(els);

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("xmlns", svgNS);
    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));
    svg.setAttribute("viewBox", `${minX} ${minY} ${w} ${h}`);
    if (background) {
      const bg = document.createElementNS(svgNS, "rect");
      bg.setAttribute("x", String(minX)); bg.setAttribute("y", String(minY)); bg.setAttribute("width", String(w)); bg.setAttribute("height", String(h)); bg.setAttribute("fill", dark ? DARK.appBg : canvasBgRef.current);
      svg.appendChild(bg);
    }

    const contentGroup = svgRef.current.querySelector("#content-layer");
    if (contentGroup) {
      const clone = contentGroup.cloneNode(true) as Element;
      // The live layer carries the on-screen pan/zoom transform; exports are
      // in world coordinates (viewBox = content bbox), so it must go.
      clone.removeAttribute("transform");
      clone.querySelectorAll("iframe").forEach((f) => f.remove());
      // Export must never include selection outlines, hover/bind indicators,
      // drafts, or alignment guides — strip the entire UI-overlay group
      // regardless of what's currently selected/hovered on the live board.
      clone.querySelectorAll("[data-ui-overlay]").forEach((n) => n.remove());
      if (elementIds) {
        const idSet = new Set(elementIds);
        clone.querySelectorAll("[data-el-id]").forEach((n) => {
          if (!idSet.has(n.getAttribute("data-el-id"))) n.remove();
        });
      }
      if (dark) {
        // The board has no per-element "theme" — el.stroke/el.fill are fixed
        // hex values from the swatch palette. The only one theme-dependent
        // by convention is the default ink color (Graphite, chosen for light
        // backgrounds); swap it for the Paper swatch (DARK.ink) so default
        // strokes/text stay legible against the dark export background.
        // Explicitly-chosen colors (Indigo/Teal/Amber/Rose, fills) are left alone.
        const graphite = STROKE_COLORS.find((c) => c.name === "Graphite")!.value.toLowerCase();
        const paperInk = STROKE_COLORS.find((c) => c.name === "Paper")!.value;
        clone.querySelectorAll("[stroke],[fill]").forEach((node) => {
          if (node.getAttribute("stroke")?.toLowerCase() === graphite) node.setAttribute("stroke", paperInk);
          if (node.getAttribute("fill")?.toLowerCase() === graphite) node.setAttribute("fill", paperInk);
        });
      }
      svg.appendChild(clone);
    }

    return new XMLSerializer().serializeToString(svg);
  }, []);

  // Resolves the requested scale (a flat multiplier, or "fit" — which sizes
  // the longer side of the exported content to FIT_TARGET_SIZE px) against
  // actual content dimensions, and returns the exact output pixel size. Pure
  // and synchronous so both the canvas builder and the dialog's on-screen
  // "Output: WxH" readout compute the identical number.
  const getExportOutputSize = useCallback((opts: { scale?: number | "fit"; elementIds?: string[] } = {}) => {
    const { scale = 2, elementIds = null } = opts;
    const els = elementIds ? elementsRef.current.filter((el) => elementIds.includes(el.id)) : elementsRef.current;
    if (els.length === 0) return null;
    const { w, h } = getElementsBBox(els);
    const resolvedScale = scale === "fit" ? FIT_TARGET_SIZE / Math.max(w, h) : scale;
    return { width: Math.round(w * resolvedScale), height: Math.round(h * resolvedScale), resolvedScale };
  }, []);

  const buildBoardCanvas = useCallback((opts: { background?: boolean; dark?: boolean; scale?: number | "fit"; elementIds?: string[] } = {}) => {
    const { background = true, dark = false, scale = 2, elementIds = null } = opts;
    return new Promise<HTMLCanvasElement>((resolve, reject) => {
      try {
        const els = elementIds ? elementsRef.current.filter((el) => elementIds.includes(el.id)) : elementsRef.current;
        if (els.length === 0) { reject(new Error("Nothing to export yet")); return; }
        const { w, h } = getElementsBBox(els);
        const resolvedScale = scale === "fit" ? FIT_TARGET_SIZE / Math.max(w, h) : scale;

        const svgString = buildBoardSvgString({ background, dark, elementIds });
        const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = w * resolvedScale; canvas.height = h * resolvedScale;
          const ctx = canvas.getContext("2d");
          if (background) {
            ctx.fillStyle = dark ? DARK.appBg : canvasBgRef.current;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.scale(resolvedScale, resolvedScale);
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas);
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Export failed")); };
        img.src = url;
      } catch (err) {
        reject(err);
      }
    });
  }, [buildBoardSvgString]);

  const exportPNG = useCallback(async (opts?: { background?: boolean; dark?: boolean; scale?: number | "fit"; elementIds?: string[] }) => {
    try {
      const canvas = await buildBoardCanvas(opts);
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      // Dimensions in the filename make each export's scale unmistakable —
      // otherwise repeated downloads all land as "board.png"/"board (1).png"
      // and it's easy to compare the wrong two files.
      a.href = dataUrl; a.download = `board-${canvas.width}x${canvas.height}.png`; a.click();
    } catch (err) {
      setToast("Export failed — try again");
    }
  }, [buildBoardCanvas]);

  const exportSVGFile = useCallback((opts?: { background?: boolean; dark?: boolean; elementIds?: string[] }) => {
    try {
      const svgString = buildBoardSvgString(opts);
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "board.svg"; a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setToast("Nothing to export yet");
    }
  }, [buildBoardSvgString]);

  const copyPNG = useCallback(async (opts?: { background?: boolean; dark?: boolean; scale?: number | "fit"; elementIds?: string[] }) => {
    try {
      const canvas = await buildBoardCanvas(opts);
      canvas.toBlob(async (blob) => {
        if (!blob) { setToast("Couldn't copy — try downloading instead"); return; }
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          setToast("Copied PNG to clipboard");
        } catch (err) {
          setToast("Couldn't copy — try downloading instead");
        }
      });
    } catch (err) {
      setToast("Nothing to copy yet");
    }
  }, [buildBoardCanvas]);

  /* ---------- derived ---------- */
  const selectedElements = useMemo(() => (elements || []).filter((el) => selectedIds.includes(el.id)), [elements, selectedIds]);
  const effectiveType = useMemo<string | null>(() => {
    if (selectedElements.length > 0) {
      const types = new Set(selectedElements.map((e) => e.type));
      return (types.size === 1 ? [...types][0] : "mixed") as string;
    }
    if (tool === "select" || tool === "eraser" || tool === "link" || tool === "embed") return null;
    return tool;
  }, [selectedElements, tool]);
  const showPanel = effectiveType !== null;
  // For a mixed selection (e.g. Select All) a control shows when ANY selected
  // element supports it; for a uniform selection, when that type does.
  const appliesTo = (list: string[]) =>
    effectiveType === "mixed" ? selectedElements.some((el) => list.includes(el.type)) : effectiveType !== null && list.includes(effectiveType);
  const strokeApplies = effectiveType === "mixed" ? selectedElements.some((el) => !STROKELESS_TYPES.includes(el.type)) : effectiveType !== null && !STROKELESS_TYPES.includes(effectiveType);
  // Current value of a style property: shared across the selection (among the
  // elements it applies to), or the new-shape default when nothing is selected.
  const sharedStyle = (key: string) => {
    if (selectedElements.length === 0) return style[key];
    const gate = STYLE_KEY_TYPES[key];
    const vals = selectedElements.filter((el) => !gate || gate(el.type)).map((el) => (key === "opacity" ? el.opacity ?? 1 : el[key]));
    return vals.length > 0 && vals.every((v) => v === vals[0]) ? vals[0] : undefined;
  };
  const singleSelected = selectedElements.length === 1 ? selectedElements[0] : null;
  const isGroupedSelection = selectedElements.length > 1 && selectedElements.every((el) => el.groupId && el.groupId === selectedElements[0].groupId);
  const isLockedSelection = selectedElements.length > 0 && selectedElements.every((el) => el.locked);
  const worldToScreen = useCallback((x, y) => ({ x: x * zoom + pan.x, y: y * zoom + pan.y }), [zoom, pan]);

  const gridSize = 28 * zoom;
  const gridOffsetX = ((pan.x % gridSize) + gridSize) % gridSize;
  const gridOffsetY = ((pan.y % gridSize) + gridSize) % gridSize;
  const gridDot = CANVAS_BACKGROUNDS.find((c) => c.value === canvasBg)?.dot || "#E4E4E0";

  const handlePositions = useMemo(() => {
    if (!singleSelected) return [];
    if (singleSelected.locked) return [];
    if (singleSelected.type === "link") return [];
    if (singleSelected.type === "line" || singleSelected.type === "arrow") {
      const endpointHandles = singleSelected.points.map((p, i) => ({ key: `pt-${i}`, handle: i, wx: p.x, wy: p.y }));
      // One draggable dot per segment midpoint of the full elbow polyline —
      // interior waypoint-to-waypoint segments slide sideways (matches
      // Excalidraw's mid-segment drag); the two END segments (touching the
      // bound endpoints) instead pull out a NEW bend near the shape while
      // the endpoint itself stays attached — also matching Excalidraw.
      const segmentHandles =
        singleSelected.type === "arrow"
          ? (() => {
              const wps = singleSelected.elbowWaypoints || [];
              const fullPts = [singleSelected.points[0], ...wps, singleSelected.points[1]];
              if (fullPts.length < 2) return [];
              const segCount = fullPts.length - 1;
              return fullPts.slice(0, -1).map((a, i) => {
                const b = fullPts[i + 1];
                const kind = i === 0 ? "segment-start" : i === segCount - 1 ? "segment-end" : "segment";
                // For the unchanged interior "segment" case, index must map
                // into elbowWaypoints pairs (i-1, i), matching the existing
                // resize-move logic below.
                const handle = kind === "segment" ? { kind, index: i - 1 } : { kind };
                return { key: `seg-${i}`, handle, wx: (a.x + b.x) / 2, wy: (a.y + b.y) / 2 };
              });
            })()
          : [];
      return [...endpointHandles, ...segmentHandles];
    }
    const b = getBBox(singleSelected);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const all = [
      { key: "nw", handle: "nw", wx: b.x, wy: b.y }, { key: "n", handle: "n", wx: cx, wy: b.y }, { key: "ne", handle: "ne", wx: b.x + b.w, wy: b.y },
      { key: "e", handle: "e", wx: b.x + b.w, wy: cy }, { key: "se", handle: "se", wx: b.x + b.w, wy: b.y + b.h }, { key: "s", handle: "s", wx: cx, wy: b.y + b.h },
      { key: "sw", handle: "sw", wx: b.x, wy: b.y + b.h }, { key: "w", handle: "w", wx: b.x, wy: cy },
    ];
    // Text height is derived from wrapped line count × font size, not a
    // freely draggable value — hide the n/s (top/bottom middle) handles so
    // there's nothing to drag independently.
    const handles = singleSelected.type === "text" ? all.filter((hd) => hd.key !== "n" && hd.key !== "s") : all;
    if (!ROTATABLE_TYPES.includes(singleSelected.type)) return handles;
    handles.push({ key: "rot", handle: "rotate", wx: cx, wy: b.y - 4 - 22 / zoom });
    const a = elAngle(singleSelected);
    if (!a) return handles;
    return handles.map((hd) => ({ ...hd, ...(({ x, y }) => ({ wx: x, wy: y }))(rotatePoint(hd.wx, hd.wy, cx, cy, a)) }));
  }, [singleSelected, zoom]);

  const cursorForHandle = { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize" };

  const multiBBox = useMemo(() => {
    if (selectedElements.length < 2) return null;
    const boxes = selectedElements.map(getVisualBBox);
    const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
    const maxX = Math.max(...boxes.map((b) => b.x + b.w)), maxY = Math.max(...boxes.map((b) => b.y + b.h));
    return { x, y, w: maxX - x, h: maxY - y };
  }, [selectedElements]);

  const canvasCursor = spaceHeldRef.current || tool === "hand" ? "grab" : tool === "select" ? "default" : tool === "text" ? "text" : tool === "eraser" ? "cell" : tool === "link" || tool === "embed" ? "copy" : "crosshair";

  function setTheme(dark) {
    setIsDark(dark);
    window.localStorage.setItem("board-theme", dark ? "dark" : "light");
    const bg = dark
      ? CANVAS_BACKGROUNDS.find((c) => c.name === "Slate").value
      : CANVAS_BACKGROUNDS.find((c) => c.name === "Paper").value;
    applyCanvasBackground(bg);
  }

  function toggleGrid(next) {
    setShowGrid(next);
    window.localStorage.setItem("board-grid", next ? "true" : "false");
  }

  const saveLabel = saveStatus === "saving" ? "Saving…" : saveStatus === "error" ? "Save failed" : saveStatus === "idle" ? "Unsaved" : "Saved";

  return (
    <div ref={containerRef} style={{ position: "fixed", inset: 0, background: theme.appBg, overflow: "hidden", fontFamily: "'Inter', -apple-system, sans-serif", userSelect: "none" }}>
      <style>{`
        * { box-sizing: border-box; }
        .tb-btn { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 10px; border: none; background: transparent; color: ${theme.ink}; cursor: pointer; transition: background 120ms ease, color 120ms ease, transform 100ms ease; }
        .tb-btn:hover { background: ${theme.hover}; }
        .tb-btn:active { transform: scale(0.94); }
        .tb-btn.active { background: #4C5FF7; color: white; }
        .tb-btn:disabled { opacity: 0.35; cursor: default; }
        .tb-btn:disabled:hover { background: transparent; }
        .swatch { width: 22px; height: 22px; border-radius: 7px; cursor: pointer; border: 2px solid transparent; transition: transform 100ms ease, border-color 100ms ease; }
        .swatch:hover { transform: scale(1.08); }
        .swatch.selected { border-color: ${theme.ink}; }
        .panel-label { font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase; color: ${theme.muted}; font-weight: 600; margin-bottom: 6px; }
        .seg-btn { flex: 1; padding: 6px 0; border-radius: 8px; border: 1px solid ${theme.panelBorder}; background: ${isDark ? "#242427" : "white"}; font-size: 12px; color: ${theme.ink}; cursor: pointer; font-family: inherit; }
        .seg-btn.on { background: ${theme.ink}; color: ${isDark ? "#1B1B1D" : "white"}; border-color: ${theme.ink}; }
        .proj-row { display: flex; align-items: center; gap: 6px; padding: 7px 8px; border-radius: 8px; cursor: pointer; }
        .proj-row:hover { background: ${theme.hover}; }
        .proj-row.active { background: ${isDark ? "rgba(76,95,247,0.18)" : "rgba(76,95,247,0.08)"}; }
        .icon-btn-sm { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; border: none; background: transparent; color: ${theme.muted}; cursor: pointer; }
        .icon-btn-sm:hover { background: ${theme.panelBorder}; color: ${theme.ink}; }
        input.proj-name-input { font: inherit; font-size: 13px; color: ${theme.ink}; background: transparent; border: none; border-bottom: 1px solid #4C5FF7; outline: none; padding: 1px 0; width: 100%; }
        .ctx-item { display: flex; align-items: center; width: 100%; padding: 7px 10px; border: none; background: transparent; color: ${theme.ink}; font-size: 13px; font-family: inherit; text-align: left; border-radius: 6px; cursor: pointer; }
        .ctx-item:hover { background: ${theme.hover}; }
        .ctx-item.danger { color: #E5484D; }
        .ctx-sep { height: 1px; background: ${theme.panelBorder}; margin: 4px 2px; }
        .export-preview { background-image: linear-gradient(45deg, ${theme.hover} 25%, transparent 25%), linear-gradient(-45deg, ${theme.hover} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${theme.hover} 75%), linear-gradient(-45deg, transparent 75%, ${theme.hover} 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0px; }
        .export-preview svg { display: block; width: 100%; height: 100%; max-height: 320px; }
        .export-action-btn { display: flex; align-items: center; justify-content: center; gap: 7px; flex: 1; padding: 10px 0; border-radius: 10px; border: 1px solid ${theme.panelBorder}; background: transparent; color: ${theme.ink}; font-size: 13px; font-family: inherit; cursor: pointer; transition: background 120ms ease; }
        .export-action-btn:hover { background: ${theme.hover}; }
        .export-action-btn:disabled { opacity: 0.4; cursor: default; }
        .export-action-btn:disabled:hover { background: transparent; }
      `}</style>

      <svg ref={svgRef} width="100%" height="100%" style={{ cursor: canvasCursor, display: "block" }} onPointerDown={handleCanvasPointerDown} onContextMenu={(e) => { e.preventDefault(); setContextMenu(null); }}>
        <defs>
          <pattern id="dotgrid" width={gridSize} height={gridSize} patternUnits="userSpaceOnUse" x={gridOffsetX} y={gridOffsetY}>
            <circle cx="1.2" cy="1.2" r="1.2" fill={gridDot} />
          </pattern>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill={canvasBg} />
        {showGrid && <rect x="0" y="0" width="100%" height="100%" fill="url(#dotgrid)" />}

        <g id="content-layer" transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
          {(elements || []).map((el) => {
            if (editingText && editingText.id === el.id) return null;
            let elbowStartSide, elbowEndSide;
            if (el.type === "arrow") {
              const startTarget = el.startBinding && elements.find((e) => e.id === el.startBinding.elementId);
              const endTarget = el.endBinding && elements.find((e) => e.id === el.endBinding.elementId);
              elbowStartSide = startTarget ? el.startBinding.side : undefined;
              elbowEndSide = endTarget ? el.endBinding.side : undefined;
            }
            return (
              <g
                key={el.id}
                data-el-id={el.id}
                opacity={el.opacity}
                onPointerDown={(e) => handleShapePointerDown(e, el)}
                onDoubleClick={(e) => handleShapeDoubleClick(e, el)}
                onContextMenu={(e) => handleShapeContextMenu(e, el)}
                onPointerEnter={() => { if (toolRef.current === "select") setHoveredElementId(el.id); }}
                onPointerLeave={() => setHoveredElementId((h) => (h === el.id ? null : h))}
                style={{ cursor: tool === "select" ? "move" : "inherit" }}
              >
                <ShapeSvg el={el} theme={theme} isEmbedInteracting={interactingEmbedId === el.id} hideLabel={editingLabel?.id === el.id} onLabelDoubleClick={(target) => { if (toolRef.current === "select") startLabelEdit(target); }} isSelected={selectedIds.includes(el.id)} elbowStartSide={elbowStartSide} elbowEndSide={elbowEndSide} canvasReady={canvasReady} />
              </g>
            );
          })}

          {/* Selection/hover/draft/guide UI only — never part of the exported
              output. Grouped under one marker so export can strip it in one
              step regardless of what's inside. */}
          <g data-ui-overlay="true">
          {(() => {
            const indicatorArrows = elements.filter(
              (el) =>
                (el.type === "arrow" || el.type === "line") &&
                (el.startBinding || el.endBinding) &&
                (selectedIds.includes(el.id) || hoveredElementId === el.id)
            );
            if (indicatorArrows.length === 0) return null;
            return (
              <g pointerEvents="none">
                {indicatorArrows.map((el) => (
                  <g key={el.id}>
                    {el.startBinding && <circle cx={el.points[0].x} cy={el.points[0].y} r={5.5 / zoom} stroke="#4C5FF7" strokeWidth={1.5 / zoom} fill="white" />}
                    {el.endBinding && <circle cx={el.points[1].x} cy={el.points[1].y} r={5.5 / zoom} stroke="#4C5FF7" strokeWidth={1.5 / zoom} fill="white" />}
                  </g>
                ))}
              </g>
            );
          })()}

          {linkDraft && <rect x={linkDraft.x} y={linkDraft.y} width={linkDraft.w} height={linkDraft.h} rx={12} fill="#EEF1FF" stroke="#4C5FF7" strokeWidth={1.5} strokeDasharray="4 3" opacity={0.5} />}
          {embedDraft && <rect x={embedDraft.x} y={embedDraft.y} width={embedDraft.w} height={embedDraft.h} rx={8} fill="none" stroke="#4C5FF7" strokeWidth={1.5} strokeDasharray="4 3" opacity={0.5} />}

          {selectedIds.length > 0 && (
            <g pointerEvents="none">
              {selectedElements.map((el) => {
                const b = getBBox(el);
                return (
                  <g key={el.id} transform={rotateTransform(el)}>
                    <rect x={b.x - 4} y={b.y - 4} width={b.w + 8} height={b.h + 8} fill="none" stroke="#4C5FF7" strokeWidth={1.5 / zoom} strokeDasharray={`${4 / zoom} ${3 / zoom}`} rx={4 / zoom} />
                    {el.locked && (
                      <svg x={b.x - 4} y={b.y - 4} width={16 / zoom} height={16 / zoom} viewBox="0 0 24 24" style={{ overflow: "visible" }}>
                        <rect x={-2} y={-2} width={20} height={20} rx={4} fill="#4C5FF7" />
                        <Lock x={2} y={2} size={12} color="white" strokeWidth={2.5} />
                      </svg>
                    )}
                  </g>
                );
              })}
              {multiBBox && <rect x={multiBBox.x - 8} y={multiBBox.y - 8} width={multiBBox.w + 16} height={multiBBox.h + 16} fill="none" stroke="#4C5FF7" strokeWidth={1 / zoom} rx={6 / zoom} />}
            </g>
          )}

          {hoverBindTargetId && (() => {
            const target = elements.find((e) => e.id === hoverBindTargetId);
            if (!target) return null;
            const b = getBBox(target);
            const mid = [
              { x: b.x + b.w / 2, y: b.y },
              { x: b.x + b.w, y: b.y + b.h / 2 },
              { x: b.x + b.w / 2, y: b.y + b.h },
              { x: b.x, y: b.y + b.h / 2 },
            ];
            return (
              <g pointerEvents="none" transform={rotateTransform(target)}>
                <rect x={b.x - 4} y={b.y - 4} width={b.w + 8} height={b.h + 8} fill="none" stroke="#4C5FF7" strokeWidth={1.5 / zoom} strokeDasharray={`${4 / zoom} ${3 / zoom}`} rx={4 / zoom} />
                {mid.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={6 / zoom} stroke="#4C5FF7" strokeWidth={1.5 / zoom} fill="white" />
                ))}
              </g>
            );
          })()}

          {alignmentGuides && (
            <g pointerEvents="none">
              {alignmentGuides.vertical.map((g, i) => (
                <line key={`v-${i}`} x1={g.pos} y1={g.y1} x2={g.pos} y2={g.y2} stroke="#FF4444" strokeWidth={1 / zoom} strokeDasharray={`${4 / zoom} ${3 / zoom}`} />
              ))}
              {alignmentGuides.horizontal.map((g, i) => (
                <line key={`h-${i}`} x1={g.x1} y1={g.pos} x2={g.x2} y2={g.pos} stroke="#FF4444" strokeWidth={1 / zoom} strokeDasharray={`${4 / zoom} ${3 / zoom}`} />
              ))}
              {alignmentGuides.rowGaps && alignmentGuides.rowGaps.map((g, i) =>
                g.regions.map((r, j) => (
                  <line key={`rg-${i}-${j}`} x1={r.from} y1={g.cross} x2={r.to} y2={g.cross} stroke="#FF4444" strokeWidth={2 / zoom} strokeDasharray={`${2 / zoom} ${2 / zoom}`} />
                ))
              )}
              {alignmentGuides.colGaps && alignmentGuides.colGaps.map((g, i) =>
                g.regions.map((r, j) => (
                  <line key={`cg-${i}-${j}`} x1={g.cross} y1={r.from} x2={g.cross} y2={r.to} stroke="#FF4444" strokeWidth={2 / zoom} strokeDasharray={`${2 / zoom} ${2 / zoom}`} />
                ))
              )}
            </g>
          )}
          </g>
        </g>
      </svg>

      {singleSelected &&
        !(editingText && editingText.id === singleSelected.id) &&
        handlePositions.map((h) => {
          const s = worldToScreen(h.wx, h.wy);
          const isWaypoint = typeof h.handle === "object";
          const isEndpoint = !isWaypoint && (singleSelected.type === "line" || singleSelected.type === "arrow");
          if (h.handle === "rotate") {
            return (
              <div key={h.key} title="Rotate (Shift: 15° steps)" onPointerDown={(e) => handleResizePointerDown(e, singleSelected, h.handle)}
                style={{ position: "absolute", left: s.x - 6, top: s.y - 6, width: 12, height: 12, borderRadius: "50%", background: "white", border: `2px solid #4C5FF7`, cursor: "grab", zIndex: 20 }} />
            );
          }
          const size = isWaypoint ? 8 : 12;
          return (
            <div key={h.key} onPointerDown={(e) => handleResizePointerDown(e, singleSelected, h.handle)}
              style={{ position: "absolute", left: s.x - size / 2, top: s.y - size / 2, width: size, height: size, borderRadius: isEndpoint || isWaypoint ? "50%" : 3, background: "white", border: `2px solid #4C5FF7`, cursor: isWaypoint || isEndpoint ? "pointer" : cursorForHandle[h.handle], zIndex: 20 }} />
          );
        })}

      {marquee && (
        <div style={{ position: "absolute", left: worldToScreen(marquee.x, marquee.y).x, top: worldToScreen(marquee.x, marquee.y).y, width: marquee.w * zoom, height: marquee.h * zoom, background: "rgba(76,95,247,0.08)", border: "1px solid #4C5FF7", pointerEvents: "none" }} />
      )}

      {editingText && (
        <textarea
          key={editingText.id}
          ref={textareaRef}
          autoFocus
          onFocus={(e) => e.target.select()}
          value={editingText.text}
          onChange={(e) => setEditingText((d) => ({ ...d, text: e.target.value }))}
          onBlur={() => finishTextEdit(true)}
          onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") { e.currentTarget.blur(); finishTextEdit(false); } }}
          style={(() => {
            // New text has no established box yet, so the textarea keeps
            // auto-sizing to fit exactly what's typed (unwrapped), as
            // before. An EXISTING element keeps its stored width fixed —
            // letting the textarea's native wrapping show the same
            // multi-line layout it renders on the canvas, instead of
            // reverting to one long unwrapped line — and only grows its
            // height to match the wrapped line count.
            const editWidth = editingText.isNew
              ? Math.max(120, measureText(editingText.text || " ", editingText.fontSize).width * zoom)
              : Math.max(60, editingText.width * zoom);
            const editHeight = editingText.isNew
              ? Math.max(40, measureText(editingText.text || " ", editingText.fontSize).height * zoom + 10)
              : Math.max(40, textWrappedHeight(editingText.text || " ", editingText.fontSize, editingText.width) * zoom + 10);
            return {
              position: "absolute", left: worldToScreen(editingText.x, editingText.y).x, top: worldToScreen(editingText.x, editingText.y).y,
              fontFamily: "'Kalam', cursive", fontSize: editingText.fontSize * zoom, lineHeight: 1.35, color: editingText.stroke,
              textAlign: (editingText.isNew ? editingText.align : elements.find((el) => el.id === editingText.id)?.align) || "left",
              background: "transparent", border: "none", outline: "1px dashed #4C5FF7", outlineOffset: 4, resize: "none", padding: 0,
              minWidth: 60, minHeight: editingText.fontSize * zoom * 1.4,
              width: editWidth, height: editHeight,
              overflow: "hidden",
              ...(() => {
                const a = editingText.isNew ? 0 : elAngle(elements.find((el) => el.id === editingText.id));
                if (!a) return {};
                const oh = textWrappedHeight(editingText.text || " ", editingText.fontSize, editingText.width) * zoom;
                return { transform: `rotate(${a}rad)`, transformOrigin: `${(editingText.width * zoom) / 2}px ${oh / 2}px` };
              })(),
            };
          })()}
        />
      )}

      {editingLabel && (() => {
        const liveAlign = elements.find((el) => el.id === editingLabel.id)?.labelAlign || "center";
        const wrapped = wrapLabelLines(editingLabel.text, editingLabel.fontSize, Math.max(1, editingLabel.w - LABEL_PADDING * 2));
        const lineHeightPx = editingLabel.fontSize * zoom * 1.35;
        return (
          <textarea
            ref={labelTextareaRef}
            value={editingLabel.text}
            onChange={(e) => onLabelTextChange(e.target.value)}
            onBlur={() => finishLabelEdit(true)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") { e.currentTarget.blur(); finishLabelEdit(false); }
              else if (editingLabel.frame && e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); }
            }}
            style={{
              position: "absolute", left: worldToScreen(editingLabel.x, editingLabel.y).x, top: worldToScreen(editingLabel.x, editingLabel.y).y,
              width: editingLabel.w * zoom, height: editingLabel.h * zoom, boxSizing: "border-box",
              fontFamily: "'Kalam', cursive", fontSize: editingLabel.fontSize * zoom, lineHeight: editingLabel.frame ? `${editingLabel.h * zoom - 2}px` : `${lineHeightPx}px`, color: editingLabel.stroke,
              textAlign: editingLabel.frame ? "left" : liveAlign, background: "transparent", border: "1px dashed #4C5FF7", resize: "none", outline: "none",
              wordBreak: "break-word", overflowWrap: "break-word", whiteSpace: editingLabel.frame ? "nowrap" : undefined,
              padding: editingLabel.frame ? `0 ${12 * zoom - 1}px` : `${Math.max(0, (editingLabel.h * zoom - wrapped.length * lineHeightPx) / 2)}px ${LABEL_PADDING * zoom}px`,
              overflow: "hidden",
              transform: editingLabel.frame ? undefined : `rotate(${elAngle(elements.find((el) => el.id === editingLabel.id))}rad)`,
              transformOrigin: "center",
            }}
          />
        );
      })()}

      {linkDraft && (
        <div onPointerDown={(e) => e.stopPropagation()}
          style={{ position: "absolute", left: worldToScreen(linkDraft.x, linkDraft.y).x, top: worldToScreen(linkDraft.x, linkDraft.y).y + linkDraft.h * zoom + 8, width: 220, maxHeight: 260, overflowY: "auto", background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 12, boxShadow: theme.shadow, padding: 8, zIndex: 30 }}>
          <div className="panel-label" style={{ padding: "2px 4px" }}>Link to board</div>
          {projects.filter((p) => p.id !== boardId).map((p) => (
            <div key={p.id} className="proj-row" onClick={() => {
              beginChange();
              setElements((prev) => [...prev, { id: genId(), type: "link", x: linkDraft.x, y: linkDraft.y, w: linkDraft.w, h: linkDraft.h, targetId: p.id, label: p.name, stroke: "#4C5FF7", fill: "#EEF1FF", opacity: 1 }]);
              endChange();
              setLinkDraft(null);
            }}>
              <Link2 size={13} color={theme.muted} />
              <span style={{ fontSize: 13, color: theme.ink }}>{p.name}</span>
            </div>
          ))}
          <div className="proj-row" onClick={async () => {
            const p = await addProject(`Untitled ${projects.length + 1}`);
            if (!p) return;
            // addProject navigates away, so store the pending link via query — simplest: just tell the user.
            setToast(`Created "${p.name}" — link it from here once you're back`);
          }}>
            <Plus size={13} color="#4C5FF7" />
            <span style={{ fontSize: 13, color: "#4C5FF7", fontWeight: 600 }}>New linked board</span>
          </div>
        </div>
      )}

      {embedDraft && (
        <div onPointerDown={(e) => e.stopPropagation()}
          style={{ position: "absolute", left: worldToScreen(embedDraft.x, embedDraft.y).x, top: worldToScreen(embedDraft.x, embedDraft.y).y + embedDraft.h * zoom + 8, width: 280, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 12, boxShadow: theme.shadow, padding: 12, zIndex: 30 }}>
          <div className="panel-label">Embed a web page</div>
          <input autoFocus value={embedUrlInput} onChange={(e) => setEmbedUrlInput(e.target.value)}
            onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") insertEmbed(); if (e.key === "Escape") setEmbedDraft(null); }}
            placeholder="https://example.com"
            style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${theme.panelBorder}`, fontSize: 13, fontFamily: "inherit", outline: "none", marginBottom: 8, background: isDark ? "#242427" : "white", color: theme.ink }} />
          <div style={{ fontSize: 11, color: theme.muted, marginBottom: 8, lineHeight: 1.4 }}>Some sites block embedding — if it stays blank, that site doesn't allow it.</div>
          <button className="seg-btn on" style={{ width: "100%" }} onClick={insertEmbed}>Insert embed</button>
        </div>
      )}

      <input ref={imageInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageFileChosen} />
      <input ref={jsonInputRef} type="file" accept="application/json,.json" style={{ display: "none" }} onChange={handleJSONFileChosen} />

      {!presentationMode && (
      <div style={{ position: "absolute", top: 20, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 2, padding: 5, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 16, boxShadow: theme.shadow }}>
        {TOOLS.map((t) => {
          const Icon = t.icon;
          return <button key={t.id} className={`tb-btn${tool === t.id ? " active" : ""}`} title={`${t.label} (${t.key})`} onClick={() => setTool(t.id)}><Icon size={18} strokeWidth={2} /></button>;
        })}
        <div style={{ width: 1, background: theme.panelBorder, margin: "4px 3px" }} />
        <button className="tb-btn" title="Insert image" onClick={() => imageInputRef.current?.click()}><ImageIcon size={18} /></button>
        <button className={`tb-btn${tool === "link" ? " active" : ""}`} title="Link to another board" onClick={() => setTool("link")}><Link2 size={18} /></button>
        <button className={`tb-btn${tool === "embed" ? " active" : ""}`} title="Embed a web page" onClick={() => setTool("embed")}><Globe size={18} /></button>
      </div>
      )}

      {!presentationMode && (
      <div data-projects-menu="1" style={{ position: "absolute", top: 20, left: 20, display: "flex", gap: 8, alignItems: "flex-start" }}>
        <button onClick={goHome} title="All boards" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 38, height: 38, flexShrink: 0, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 12, boxShadow: theme.shadow, cursor: "pointer" }}>
          <Home size={16} color={theme.muted} />
        </button>
        <div>
          <button onClick={(e) => { e.stopPropagation(); refreshProjects(); setConfirmDeleteId(null); setProjectsPanelOpen((v) => !v); }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 12, boxShadow: theme.shadow, cursor: "pointer", fontFamily: "inherit" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: theme.ink, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{boardName}</span>
            <ChevronDown size={14} color={theme.muted} />
          </button>

          {projectsPanelOpen && (
            <div onPointerDown={(e) => e.stopPropagation()} style={{ position: "relative", marginTop: 6, width: 260, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 14, boxShadow: theme.shadow, padding: 10, zIndex: 30 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 6 }}>
                {renamingId === boardId ? (
                  <input className="proj-name-input" autoFocus defaultValue={boardName} onClick={(e) => e.stopPropagation()}
                    onBlur={(e) => { renameProject(boardId, e.target.value.trim()); setRenamingId(null); }}
                    onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setRenamingId(null); }} />
                ) : (
                  <span style={{ fontSize: 13, fontWeight: 600, color: theme.ink, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{boardName}</span>
                )}
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  {confirmDeleteId === boardId ? (
                    <>
                      <span style={{ fontSize: 11, color: "#E5484D", fontWeight: 600, marginRight: 2 }}>Delete?</span>
                      <button className="icon-btn-sm" onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(null); deleteProject(boardId); }} title="Confirm delete" style={{ color: "#E5484D" }}><Check size={14} /></button>
                      <button className="icon-btn-sm" onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(null); }} title="Cancel"><X size={14} /></button>
                    </>
                  ) : (
                    <>
                      <button className="icon-btn-sm" onClick={(e) => { e.stopPropagation(); setRenamingId(boardId); }} title="Rename"><PencilIcon size={12} /></button>
                      <button className="icon-btn-sm" onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(boardId); }} title="Delete"><Trash2 size={12} /></button>
                      <button className="icon-btn-sm" onClick={() => addProject()} disabled={creatingBoard} title="New board"><Plus size={14} /></button>
                    </>
                  )}
                </div>
              </div>

              {createBoardError && (
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start", background: "#FCEAEA", border: "1px solid #F3C6C6", borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 12, color: "#8A2E32" }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>Couldn't create the board</div>
                    <div style={{ opacity: 0.85, marginBottom: 6 }}>{createBoardError}</div>
                    <button
                      onClick={() => addProject()}
                      disabled={creatingBoard}
                      style={{ fontSize: 11, fontWeight: 600, color: "#8A2E32", background: "white", border: "1px solid #F3C6C6", borderRadius: 8, padding: "4px 8px", cursor: creatingBoard ? "default" : "pointer", opacity: creatingBoard ? 0.6 : 1 }}
                    >
                      Try again
                    </button>
                  </div>
                  <button
                    onClick={() => setCreateBoardError(null)}
                    title="Dismiss"
                    style={{ flexShrink: 0, width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", border: "none", background: "transparent", borderRadius: 6, cursor: "pointer", color: "#8A2E32" }}
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              <button
                onClick={goHome}
                style={{ display: "block", background: "none", border: "none", padding: 0, marginBottom: 10, fontSize: 12, color: theme.muted, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 2 }}
              >
                See all boards
              </button>

              <div style={{ borderTop: `1px solid ${theme.panelBorder}`, paddingTop: 10 }}>
                <div className="panel-label">Background</div>
                <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                  {CANVAS_BACKGROUNDS.map((c) => (
                    <div key={c.value} className={`swatch${canvasBg === c.value ? " selected" : ""}`} style={{ background: c.value, border: c.value === "#FFFFFF" ? "1px solid #E6E6E1" : "2px solid transparent" }} title={c.name} onClick={() => applyCanvasBackground(c.value)} />
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div className="panel-label" style={{ marginBottom: 0 }}>Grid</div>
                  <button
                    onClick={() => toggleGrid(!showGrid)}
                    title="Toggle dot grid"
                    style={{ position: "relative", width: 34, height: 19, borderRadius: 10, border: "none", padding: 0, cursor: "pointer", background: showGrid ? "#4C5FF7" : theme.panelBorder, transition: "background 120ms ease" }}
                  >
                    <span style={{ position: "absolute", top: 2, left: showGrid ? 17 : 2, width: 15, height: 15, borderRadius: "50%", background: "white", transition: "left 120ms ease", boxShadow: "0 1px 2px rgba(0,0,0,0.25)" }} />
                  </button>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div className="panel-label" style={{ marginBottom: 0, display: "flex", alignItems: "center", gap: 4 }}><Magnet size={11} /> Snap to objects</div>
                  <button
                    onClick={toggleSnap}
                    title="Snap to nearby objects while moving/resizing (Alt+S). Hold Ctrl to temporarily flip it."
                    style={{ position: "relative", width: 34, height: 19, borderRadius: 10, border: "none", padding: 0, cursor: "pointer", background: snapEnabled ? "#4C5FF7" : theme.panelBorder, transition: "background 120ms ease" }}
                  >
                    <span style={{ position: "absolute", top: 2, left: snapEnabled ? 17 : 2, width: 15, height: 15, borderRadius: "50%", background: "white", transition: "left 120ms ease", boxShadow: "0 1px 2px rgba(0,0,0,0.25)" }} />
                  </button>
                </div>
                <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
                  <button className={`seg-btn${zenMode ? " on" : ""}`} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }} title="Hide the interface (Alt+Z)" onClick={() => { setZenMode((v) => !v); setProjectsPanelOpen(false); }}><Focus size={13} /> {zenMode ? "Exit zen" : "Zen"}</button>
                  <button className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }} title="Commands & shortcuts (Ctrl+/ or ?)" onClick={() => { setProjectsPanelOpen(false); setPaletteQuery(""); setPaletteIndex(0); setPaletteOpen(true); }}><CommandIcon size={13} /> Shortcuts</button>
                </div>
                <div className="panel-label">Theme</div>
                <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
                  <button className={`seg-btn${!isDark ? " on" : ""}`} onClick={() => setTheme(false)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}><Sun size={13} /> Light</button>
                  <button className={`seg-btn${isDark ? " on" : ""}`} onClick={() => setTheme(true)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}><Moon size={13} /> Dark</button>
                </div>
                <div className="panel-label">Share</div>
                <button className="seg-btn" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }} disabled={sharingBusy} onClick={toggleSharing}>
                  {isPublic ? "Make private" : "Make public"}
                </button>
                {isPublic && shareToken && (
                  <>
                    <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                      <button className={`seg-btn${shareLinkMode === "static" ? " on" : ""}`} style={{ flex: 1 }} onClick={() => setShareLinkMode("static")}>Static</button>
                      <button className={`seg-btn${shareLinkMode === "dynamic" ? " on" : ""}`} style={{ flex: 1 }} onClick={() => setShareLinkMode("dynamic")}>Dynamic</button>
                    </div>
                    <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                      <input
                        readOnly
                        value={typeof window !== "undefined" ? `${window.location.origin}/share/${shareToken}${shareLinkMode === "dynamic" ? "?mode=dynamic" : ""}` : ""}
                        onFocus={(e) => e.target.select()}
                        style={{ flex: 1, minWidth: 0, padding: "6px 8px", borderRadius: 8, border: `1px solid ${theme.panelBorder}`, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", background: isDark ? "#242427" : "white", color: theme.ink }}
                      />
                      <button className="icon-btn-sm" style={{ width: 28, height: 28, border: `1px solid ${theme.panelBorder}`, borderRadius: 8 }} title="Copy link" onClick={copyShareLink}><Clipboard size={13} /></button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {!presentationMode && !zenMode && (
      <div style={{ position: "absolute", top: 20, right: 20, display: "flex", gap: 2, padding: 5, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 16, boxShadow: theme.shadow }}>
        <button className="tb-btn" title="Undo (Ctrl+Z)" onClick={undo} disabled={past.length === 0}><Undo2 size={18} /></button>
        <button className="tb-btn" title="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={future.length === 0}><Redo2 size={18} /></button>
        <button className="tb-btn" title="Duplicate (Ctrl+D)" onClick={duplicateSelected} disabled={selectedIds.length === 0}><Copy size={18} /></button>
        <div style={{ width: 1, background: theme.panelBorder, margin: "4px 3px" }} />
        <button className="tb-btn" title="Save as… (.json)" onClick={exportJSON}><Save size={18} /></button>
        <button className="tb-btn" title="Import a board (.json)" onClick={() => jsonInputRef.current?.click()}><Upload size={18} /></button>
        <button className="tb-btn" title="Export image" onClick={() => { setExportSelectionOnly(selectedIds.length > 0); setExportDialogOpen(true); }}><ImageDown size={18} /></button>
        <div style={{ width: 1, background: theme.panelBorder, margin: "4px 3px" }} />
        <button className="tb-btn" title="Clear board" onClick={clearCanvas}><Trash2 size={18} /></button>
        <button className={`tb-btn${presentationMode ? " active" : ""}`} title="Presentation mode" onClick={() => setPresentationMode((v) => !v)}><Presentation size={18} /></button>
      </div>
      )}

      {!presentationMode && !zenMode && showPanel && (
        <div style={{ position: "absolute", top: 78, left: 20, width: 168, padding: 14, display: "flex", flexDirection: "column", gap: 14, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 16, boxShadow: theme.shadow }}>
          {selectedIds.length > 0 && (
            <div>
              <div className="panel-label">Layers</div>
              <div style={{ display: "flex", gap: 4 }}>
                <button className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }} title="Send to back" onClick={() => reorderSelected("back")}><ChevronsDown size={14} /></button>
                <button className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }} title="Send backward" onClick={() => reorderSelected("backward")}><ChevronDown size={14} /></button>
                <button className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }} title="Bring forward" onClick={() => reorderSelected("forward")}><ChevronUp size={14} /></button>
                <button className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }} title="Bring to front" onClick={() => reorderSelected("front")}><ChevronsUp size={14} /></button>
              </div>
            </div>
          )}

          {selectedIds.length >= 2 && (
            <div>
              <div className="panel-label">Align</div>
              <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                {ALIGN_ACTIONS.slice(0, 3).map((a) => (
                  <button key={a.mode} className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }} title={a.title} onClick={() => alignSelected(a.mode)}><a.icon size={14} /></button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {ALIGN_ACTIONS.slice(3, 6).map((a) => (
                  <button key={a.mode} className="seg-btn" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }} title={a.title} onClick={() => alignSelected(a.mode)}><a.icon size={14} /></button>
                ))}
              </div>
            </div>
          )}

          {strokeApplies && (
            <div>
              <div className="panel-label">Stroke</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {STROKE_COLORS.map((c) => (
                  <div key={c.value} className={`swatch${sharedStyle("stroke") === c.value ? " selected" : ""}`} style={{ background: c.value, border: c.value === "#F6F6F3" ? "1px solid #E6E6E1" : undefined }} title={c.name} onClick={() => updateSelectedStyle({ stroke: c.value })} />
                ))}
              </div>
            </div>
          )}

          {appliesTo(FILL_TYPES) && (
            <div>
              <div className="panel-label">Fill</div>
              <div style={{ display: "flex", gap: 6 }}>
                {FILL_COLORS.map((c) => (
                  <div key={c.value} className={`swatch${sharedStyle("fill") === c.value ? " selected" : ""}`}
                    style={{ background: c.value === "transparent" ? "white" : c.value, backgroundImage: c.value === "transparent" ? "linear-gradient(45deg, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%), linear-gradient(45deg, #ddd 25%, transparent 25%, transparent 75%, #ddd 75%)" : "none", backgroundSize: "8px 8px", backgroundPosition: "0 0, 4px 4px" }}
                    title={c.name} onClick={() => updateSelectedStyle({ fill: c.value })} />
                ))}
              </div>
            </div>
          )}

          {effectiveType === "text" && (
            <div>
              <div className="panel-label">Size</div>
              <div style={{ display: "flex", gap: 4 }}>
                {FONT_SIZES.map((f) => (
                  <button key={f.value} className={`seg-btn${(singleSelected ? singleSelected.fontSize : style.fontSize) === f.value ? " on" : ""}`} onClick={() => {
                    // Read `selectedIds` directly (fresh for this render) —
                    // not the ref, which a passive effect syncs after paint
                    // and could still be stale if this is clicked right
                    // after selecting a shape.
                    //
                    // Only touch the toolbar default (used for the NEXT new
                    // shape) when nothing's selected — editing an existing
                    // shape's font size shouldn't redefine that default, and
                    // since it isn't part of the undo history, undoing the
                    // shape's change previously left a stale default behind.
                    if (selectedIds.length === 0) {
                      setStyle((s) => ({ ...s, fontSize: f.value }));
                      return;
                    }
                    beginChange();
                    setElements((prev) => prev.map((el) => (selectedIds.includes(el.id) && el.type === "text" ? { ...el, fontSize: f.value, ...measureText(el.text, f.value) } : el)));
                    endChange();
                  }}>{f.label}</button>
                ))}
              </div>
            </div>
          )}

          {effectiveType === "text" && (
            <div>
              <div className="panel-label">Align</div>
              <div style={{ display: "flex", gap: 4 }}>
                {TEXT_ALIGNS.map((a) => (
                  <button key={a.value} className={`seg-btn${((singleSelected ? singleSelected.align : style.align) || "left") === a.value ? " on" : ""}`} onClick={() => {
                    // Same reasoning as the Size buttons above: use the
                    // fresh `selectedIds` state (not the lagging ref), and
                    // only touch the toolbar default when nothing's selected.
                    if (selectedIds.length === 0) {
                      setStyle((s) => ({ ...s, align: a.value }));
                      return;
                    }
                    beginChange();
                    setElements((prev) => prev.map((el) => (selectedIds.includes(el.id) && el.type === "text" ? { ...el, align: a.value } : el)));
                    endChange();
                  }}><a.icon size={14} /></button>
                ))}
              </div>
            </div>
          )}

          {singleSelected && ["rectangle", "diamond", "ellipse"].includes(singleSelected.type) && singleSelected.label && (
            <div>
              <div className="panel-label">Label size</div>
              <div style={{ display: "flex", gap: 4 }}>
                {FONT_SIZES.map((f) => (
                  <button key={f.value} className={`seg-btn${(singleSelected.labelFontSize || 16) === f.value ? " on" : ""}`} onClick={() => {
                    beginChange();
                    setElements((prev) =>
                      prev.map((el) => {
                        if (el.id !== singleSelected.id) return el;
                        const fitted = fitLabelBoxHeight({ x: el.x, y: el.y, w: el.w, h: el.h }, el.label, f.value);
                        return { ...el, labelFontSize: f.value, x: fitted.x, y: fitted.y, w: fitted.w, h: fitted.h };
                      })
                    );
                    endChange();
                  }}>{f.label}</button>
                ))}
              </div>
            </div>
          )}

          {singleSelected && ["rectangle", "diamond", "ellipse"].includes(singleSelected.type) && singleSelected.label && (
            <div>
              <div className="panel-label">Label align</div>
              <div style={{ display: "flex", gap: 4 }}>
                {TEXT_ALIGNS.map((a) => (
                  <button key={a.value} className={`seg-btn${(singleSelected.labelAlign || "center") === a.value ? " on" : ""}`} onClick={() => {
                    beginChange();
                    setElements((prev) => prev.map((el) => (el.id === singleSelected.id ? { ...el, labelAlign: a.value } : el)));
                    endChange();
                  }}><a.icon size={14} /></button>
                ))}
              </div>
            </div>
          )}

          {appliesTo(WEIGHT_TYPES) && (
            <div>
              <div className="panel-label">Weight</div>
              <div style={{ display: "flex", gap: 4 }}>
                {STROKE_WIDTHS.map((w) => (
                  <button key={w.value} className={`seg-btn${sharedStyle("strokeWidth") === w.value ? " on" : ""}`} onClick={() => updateSelectedStyle({ strokeWidth: w.value })}>{w.label}</button>
                ))}
              </div>
            </div>
          )}

          {appliesTo(SKETCH_TYPES) && (
            <div>
              <div className="panel-label">Sketch</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {ROUGHNESS.map((r) => (
                  <button key={r.value} className={`seg-btn${sharedStyle("roughness") === r.value ? " on" : ""}`} style={{ width: "100%" }} onClick={() => updateSelectedStyle({ roughness: r.value })}>{r.label}</button>
                ))}
              </div>
            </div>
          )}


          {appliesTo(EDGE_TYPES) && (
            <div>
              <div className="panel-label">Corners</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {EDGES.map((opt) => (
                  <button key={opt.value} className={`seg-btn${sharedStyle("edges") === opt.value ? " on" : ""}`} style={{ width: "100%" }} onClick={() => updateSelectedStyle({ edges: opt.value })}>{opt.label}</button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="panel-label">Opacity</div>
            <input
              type="range" min={0.1} max={1} step={0.05} value={(sharedStyle("opacity") as number) ?? 1}
              onPointerDown={() => {
                opacityDragRef.current = true;
                if (selectedIds.length > 0) beginChange();
              }}
              onPointerUp={() => {
                if (opacityDragRef.current) {
                  opacityDragRef.current = false;
                  if (selectedIds.length > 0) endChange();
                }
              }}
              onChange={(e) => {
                const opacity = parseFloat(e.target.value);
                // Only touch the toolbar default (used for the NEXT new
                // shape) when nothing's selected — see updateSelectedStyle
                // for why editing a selected shape shouldn't also redefine
                // that default.
                if (selectedIds.length === 0) {
                  setStyle((s) => ({ ...s, opacity }));
                  return;
                }
                // A mouse/touch drag brackets its own begin/endChange via
                // pointerdown/up above (one undo step for the whole drag);
                // a keyboard arrow-key press has no pointer events at all,
                // so it brackets its own single step here instead.
                const isKeyboardStep = !opacityDragRef.current;
                if (isKeyboardStep) beginChange();
                setElements((prev) => prev.map((el) => (selectedIds.includes(el.id) ? { ...el, opacity } : el)));
                if (isKeyboardStep) endChange();
              }}
              style={{ width: "100%", accentColor: "#4C5FF7" }}
            />
          </div>
        </div>
      )}

      {!presentationMode && !zenMode && (
      <div style={{ position: "absolute", bottom: 20, left: 20, display: "flex", alignItems: "center", gap: 2, padding: 5, background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 14, boxShadow: theme.shadow }}>
        <button className="tb-btn" style={{ width: 30, height: 30 }} onClick={() => {
          const rect = containerRef.current.getBoundingClientRect();
          zoomAtPoint(rect.width / 2, rect.height / 2, (z) => z - 0.1);
        }}><ZoomOut size={16} /></button>
        <button onClick={() => {
          const rect = containerRef.current.getBoundingClientRect();
          zoomAtPoint(rect.width / 2, rect.height / 2, () => 1);
        }} style={{ width: 52, textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: theme.muted, background: "none", border: "none", cursor: "pointer" }} title="Reset zoom">{Math.round(zoom * 100)}%</button>
        <button className="tb-btn" style={{ width: 30, height: 30 }} onClick={() => {
          const rect = containerRef.current.getBoundingClientRect();
          zoomAtPoint(rect.width / 2, rect.height / 2, (z) => z + 0.1);
        }}><ZoomIn size={16} /></button>
      </div>
      )}

      {!zenMode && (
      <div style={{ position: "absolute", bottom: 24, right: 24, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, pointerEvents: "none" }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: theme.hud, letterSpacing: "0.02em" }}>
          x {cursorWorld.x} · y {cursorWorld.y} · {elements.length} object{elements.length === 1 ? "" : "s"}
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: saveStatus === "error" ? "#E5484D" : theme.hud }}>{saveLabel}</div>
      </div>
      )}
      {zenMode && !presentationMode && (
        <button onClick={toggleZen} title="Exit zen mode (Alt+Z)" style={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", padding: "5px 12px", fontSize: 11, color: theme.muted, background: theme.panelBg, border: `1px solid ${theme.panelBorder}`, borderRadius: 999, cursor: "pointer", opacity: 0.55, fontFamily: "inherit" }}>
          Zen mode · Alt+Z to exit
        </button>
      )}

      {laserTrail.length > 1 && (
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
          {laserTrail.slice(0, -1).map((_, i) => {
            // A small sliding window around each consecutive pair, fed through
            // the same smoothing used for the freehand pen tool, so adjacent
            // segments overlap into one continuous curved trail instead of
            // discrete straight/circular dots.
            const window = laserTrail.slice(Math.max(0, i - 1), i + 3).map((pt) => [pt.x, pt.y]);
            const d = smoothFreehandPath(window);
            const age = Date.now() - laserTrail[i + 1].t;
            const opacity = Math.max(0, 1 - age / 700);
            if (opacity <= 0) return null;
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="#E5484D"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={opacity}
                style={{ filter: `drop-shadow(0 0 ${6 * opacity}px rgba(229,72,77,${opacity}))` }}
              />
            );
          })}
        </svg>
      )}

      {toast && (
        <div style={{ position: "absolute", bottom: 70, left: "50%", transform: "translateX(-50%)", background: theme.ink, color: theme.appBg, padding: "8px 16px", borderRadius: 10, fontSize: 13, zIndex: 40 }}>{toast}</div>
      )}

      {contextMenu && (
        <div
          ref={contextMenuRef}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: "fixed", left: contextMenu.x, top: contextMenu.y, zIndex: 60,
            background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`,
            borderRadius: 12, boxShadow: theme.shadow, padding: 6, minWidth: 190,
            display: "flex", flexDirection: "column", gap: 1,
          }}
        >
          <button className="ctx-item" onClick={() => { duplicateSelected(); setContextMenu(null); }}>Copy</button>
          <button className="ctx-item" onClick={() => { duplicateSelected(); setContextMenu(null); }}>Duplicate</button>
          <div className="ctx-sep" />
          <button className="ctx-item" onClick={() => { reorderSelected("front"); setContextMenu(null); }}>Bring to front</button>
          <button className="ctx-item" onClick={() => { reorderSelected("forward"); setContextMenu(null); }}>Bring forward</button>
          <button className="ctx-item" onClick={() => { reorderSelected("backward"); setContextMenu(null); }}>Send backward</button>
          <button className="ctx-item" onClick={() => { reorderSelected("back"); setContextMenu(null); }}>Send to back</button>
          {(isGroupedSelection || selectedElements.length > 1) && (
            <>
              <div className="ctx-sep" />
              <button className="ctx-item" onClick={() => { (isGroupedSelection ? ungroupSelected : groupSelected)(); setContextMenu(null); }}>
                {isGroupedSelection ? "Ungroup" : "Group selection"}
              </button>
            </>
          )}
          <div className="ctx-sep" />
          <button className="ctx-item" onClick={() => { toggleLockSelected(); setContextMenu(null); }}>{isLockedSelection ? "Unlock" : "Lock"}</button>
          <div className="ctx-sep" />
          <button className="ctx-item danger" onClick={() => { deleteSelected(); setContextMenu(null); }}>Delete</button>
        </div>
      )}

      {paletteOpen && (() => {
        const close = () => setPaletteOpen(false);
        const cmds: { label: string; hint?: string; run: () => void }[] = [
          ...TOOLS.map((t) => ({ label: `Tool: ${t.label}`, hint: t.key.toUpperCase(), run: () => setTool(t.id) })),
          { label: "Undo", hint: "Ctrl+Z", run: undo },
          { label: "Redo", hint: "Ctrl+Shift+Z", run: redo },
          { label: "Select all", hint: "Ctrl+A", run: () => setSelectedIds(elementsRef.current.map((el) => el.id)) },
          { label: "Duplicate selection", hint: "Ctrl+D  ·  Alt+drag", run: duplicateSelected },
          { label: "Group selection", hint: "Ctrl+G", run: groupSelected },
          { label: "Ungroup", hint: "Ctrl+Shift+G", run: ungroupSelected },
          { label: "Lock / unlock selection", hint: "Ctrl+L", run: toggleLockSelected },
          { label: "Delete selection", hint: "Del", run: deleteSelected },
          { label: "Nudge selection", hint: "Arrow keys (Shift = 10px)", run: () => {} },
          { label: "Toggle zen mode", hint: "Alt+Z", run: toggleZen },
          { label: "Toggle snap to objects", hint: "Alt+S  ·  Ctrl flips while dragging", run: toggleSnap },
          { label: "Toggle grid", run: () => toggleGrid(!showGrid) },
          { label: "Toggle dark / light theme", run: () => setTheme(!isDark) },
          { label: "Presentation mode", run: () => setPresentationMode(true) },
          { label: "Export image…", run: () => { setExportSelectionOnly(selectedIds.length > 0); setExportDialogOpen(true); } },
          { label: "Save as .json", hint: "Ctrl+S saves the board", run: exportJSON },
          { label: "Reset zoom to 100%", run: () => { const r = containerRef.current.getBoundingClientRect(); zoomAtPoint(r.width / 2, r.height / 2, () => 1); } },
          { label: "Zoom", hint: "Ctrl+scroll  ·  Shift+scroll pans sideways  ·  Alt+scroll pans up/down", run: () => {} },
          { label: "Draw straight / square / from center", hint: "Shift / Alt while drawing", run: () => {} },
        ];
        const q = paletteQuery.trim().toLowerCase();
        const shown = q ? cmds.filter((c) => c.label.toLowerCase().includes(q) || (c.hint || "").toLowerCase().includes(q)) : cmds;
        const idx = Math.min(paletteIndex, Math.max(0, shown.length - 1));
        const runAt = (i: number) => { const c = shown[i]; if (!c) return; close(); c.run(); };
        return (
          <div style={{ position: "fixed", inset: 0, zIndex: 110, background: "rgba(0,0,0,0.35)", display: "flex", justifyContent: "center", alignItems: "flex-start", paddingTop: "12vh" }} onPointerDown={close}>
            <div onPointerDown={(e) => e.stopPropagation()} style={{ width: 460, maxWidth: "92vw", background: theme.panelBg, border: `1px solid ${theme.panelBorder}`, borderRadius: 16, boxShadow: theme.shadow, overflow: "hidden" }}>
              <input
                autoFocus
                value={paletteQuery}
                placeholder="Type a command or shortcut…"
                onChange={(e) => { setPaletteQuery(e.target.value); setPaletteIndex(0); }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Escape") close();
                  else if (e.key === "ArrowDown") { e.preventDefault(); setPaletteIndex(Math.min(idx + 1, shown.length - 1)); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setPaletteIndex(Math.max(idx - 1, 0)); }
                  else if (e.key === "Enter") { e.preventDefault(); runAt(idx); }
                }}
                style={{ width: "100%", boxSizing: "border-box", padding: "14px 16px", fontSize: 14, border: "none", borderBottom: `1px solid ${theme.panelBorder}`, outline: "none", background: "transparent", color: theme.ink, fontFamily: "inherit" }}
              />
              <div style={{ maxHeight: "52vh", overflowY: "auto", padding: 6 }}>
                {shown.length === 0 && <div style={{ padding: 14, fontSize: 12, color: theme.muted }}>No matches</div>}
                {shown.map((c, i) => (
                  <div key={c.label} onClick={() => runAt(i)} onMouseEnter={() => setPaletteIndex(i)}
                    style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 10px", borderRadius: 8, cursor: "pointer", fontSize: 13, color: theme.ink, background: i === idx ? theme.hover : "transparent" }}>
                    <span>{c.label}</span>
                    {c.hint && <span style={{ fontSize: 11, color: theme.muted, fontFamily: "'JetBrains Mono', monospace", textAlign: "right" }}>{c.hint}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {exportDialogOpen && (() => {
        const hasSelection = selectedIds.length > 0;
        const selectionOnly = hasSelection && exportSelectionOnly;
        const elementIds = selectionOnly ? selectedIds : null;
        let previewSvg: string | null = null;
        try {
          previewSvg = buildBoardSvgString({ background: exportBackground, dark: exportDarkMode, elementIds });
        } catch {
          previewSvg = null;
        }
        const opts = { background: exportBackground, dark: exportDarkMode, scale: exportScale, elementIds };
        const outputSize = getExportOutputSize({ scale: exportScale, elementIds });
        return (
          <div
            style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}
            onPointerDown={() => setExportDialogOpen(false)}
          >
            <div
              onPointerDown={(e) => e.stopPropagation()}
              style={{ width: 420, maxWidth: "90vw", maxHeight: "88vh", overflowY: "auto", background: theme.panelBg, backdropFilter: "blur(8px)", border: `1px solid ${theme.panelBorder}`, borderRadius: 16, boxShadow: theme.shadow, padding: 18 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: theme.ink }}>Export image</span>
                <button className="icon-btn-sm" onClick={() => setExportDialogOpen(false)}><X size={16} /></button>
              </div>

              <div className="export-preview" style={{ width: "100%", height: 220, borderRadius: 12, border: `1px solid ${theme.panelBorder}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                {previewSvg ? (
                  <div className="export-preview-inner" style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: previewSvg.replace(/^<svg /, '<svg preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block" ') }} />
                ) : (
                  <span style={{ fontSize: 12, color: theme.muted }}>Nothing to export yet</span>
                )}
              </div>

              {hasSelection && (
                <div style={{ marginBottom: 16 }}>
                  <div className="panel-label">Content</div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className={`seg-btn${!exportSelectionOnly ? " on" : ""}`} onClick={() => setExportSelectionOnly(false)}>Whole board</button>
                    <button className={`seg-btn${exportSelectionOnly ? " on" : ""}`} onClick={() => setExportSelectionOnly(true)}>Selection only</button>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div className="panel-label" style={{ marginBottom: 0 }}>Background</div>
                <button
                  onClick={() => setExportBackground((v) => !v)}
                  title="Toggle background fill"
                  style={{ position: "relative", width: 34, height: 19, borderRadius: 10, border: "none", padding: 0, cursor: "pointer", background: exportBackground ? "#4C5FF7" : theme.panelBorder, transition: "background 120ms ease" }}
                >
                  <span style={{ position: "absolute", top: 2, left: exportBackground ? 17 : 2, width: 15, height: 15, borderRadius: "50%", background: "white", transition: "left 120ms ease", boxShadow: "0 1px 2px rgba(0,0,0,0.25)" }} />
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div className="panel-label" style={{ marginBottom: 0 }}>Dark mode</div>
                <button
                  onClick={() => setExportDarkMode((v) => !v)}
                  title="Export using dark theme colors"
                  style={{ position: "relative", width: 34, height: 19, borderRadius: 10, border: "none", padding: 0, cursor: "pointer", background: exportDarkMode ? "#4C5FF7" : theme.panelBorder, transition: "background 120ms ease" }}
                >
                  <span style={{ position: "absolute", top: 2, left: exportDarkMode ? 17 : 2, width: 15, height: 15, borderRadius: "50%", background: "white", transition: "left 120ms ease", boxShadow: "0 1px 2px rgba(0,0,0,0.25)" }} />
                </button>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div className="panel-label" style={{ marginBottom: 0 }}>Scale</div>
                  {outputSize && (
                    <span style={{ fontSize: 11, color: theme.muted, fontFamily: "monospace" }}>{outputSize.width} × {outputSize.height}px</span>
                  )}
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                  <button className={`seg-btn${exportScale === "fit" ? " on" : ""}`} onClick={() => setExportScale("fit")} title="Scale so the longer side is ~2000px, regardless of content size">Fit</button>
                  {[1, 2, 3].map((s) => (
                    <button key={s} className={`seg-btn${exportScale === s ? " on" : ""}`} onClick={() => setExportScale(s)}>{s}x</button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button className="export-action-btn" disabled={!previewSvg} onClick={() => exportPNG(opts)}><Download size={15} /> PNG</button>
                <button className="export-action-btn" disabled={!previewSvg} onClick={() => exportSVGFile(opts)}><Code2 size={15} /> SVG</button>
                <button className="export-action-btn" disabled={!previewSvg} onClick={() => copyPNG(opts)}><Clipboard size={15} /> Copy</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
