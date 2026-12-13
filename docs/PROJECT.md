# Scriblic — project overview

## What it is
Scriblic is a minimalist, Excalidraw-style whiteboard web app with unlimited named
boards saved to Postgres. It is a **single-user tool** built solo by Anthony
(real estate agent, Seaside/Monterey CA), who builds his own software tools.
Live site: https://scriblic.vercel.app — repo: `adiaz2738/Scriblic` (branch `main`,
Vercel auto-deploys every push).

## Why it exists
Excalidraw+ is paid and Anthony wanted his own version that does exactly what he
needs, looks cleaner, and stores boards in his own database.

Main uses:
- **Bible-study visuals** (diagrams, timelines, e.g. "Jesus' Miracles (John)")
- **Mind maps and process flows** (e.g. the Homebuying Process board, an English
  and a Spanish version; a DashTrackr migration plan; Client Activity)
- Quick sketches/handouts that can be exported as PNG/SVG or shared by link

## Goals
1. Feel as good as Excalidraw to use — predictable pan/zoom, snapping, undo,
   hand-drawn look — while staying visually minimal and uncluttered.
2. Never lose work: autosave must be reliable; navigation must never show stale data.
3. Make it more fun than Excalidraw where cheap: zen mode, command palette,
   dashboard thumbnails, Bible-specific tools (timeline, shape library) later.
4. Anthony should never have to touch git/VS Code: Claude commits and pushes.

## Non-goals
- Realtime collaboration, multi-user accounts, a mobile-first UI.
- Importing Excalidraw files directly (they are rejected by design; a one-off
  conversion script was used for the boards that were migrated).
- Introducing Tailwind or a component library (see STYLE.md).

## Stack at a glance
Next.js 14 (App Router) · React 18 · TypeScript (loosely typed engine in one big
component) · Neon Postgres via `@neondatabase/serverless` · Vercel hosting ·
Vercel Blob for images · lucide-react icons · inline styles only.

## Infrastructure
| Thing | Where |
|---|---|
| Hosting | Vercel project `scriblic` (team `ddevprojects`), auto-deploy from `main` |
| Database | Neon project `Scriblic` (id `wild-king-63724817`, us-east-1). Table `boards`. |
| Test DB branch | Neon branch `dev-test` (`br-restless-bonus-ato7kfx1`) — a throwaway copy of prod data, created for testing. Delete when no longer needed. |
| Images | Vercel Blob via `app/api/upload/route.ts` |
| Auth | One shared password (`APP_PASSWORD`) checked in `middleware.ts` via a cookie |

Env vars (see `.env.example`): `DATABASE_URL`, `APP_PASSWORD`, `BLOB_READ_WRITE_TOKEN`.
**Never commit secrets or connection strings.**

See also: `CLAUDE.md` (code map), `docs/WORKFLOW.md`, `docs/STYLE.md`,
`docs/FEATURES.md`, `docs/PROGRESS.md`, `docs/LESSONS.md`.
