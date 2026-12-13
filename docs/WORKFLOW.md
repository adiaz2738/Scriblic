# How to work with Anthony on Scriblic

## The workflow (current)
- All work happens in a Claude conversation/project. **No VS Code, no pasted prompts.**
- Claude edits the repo, **commits and pushes to `main` directly**. Anthony does not
  commit. If he wants it locally he runs `git pull`.
- Vercel deploys each push automatically; Anthony tests on scriblic.vercel.app.
- Claude has access to GitHub, Neon and Vercel and to the in-app browser, where
  Anthony is already logged into Scriblic.

## Communication
- **Short and direct.** No essays, no long preambles. Lead with the result.
- Plain language; he is practical and efficiency-minded, not a career developer.
- When something is done, say what changed and what to check — a few lines.
- Offer the next step as a short list when asked "what's next"; don't pad.
- Test steps for him should be exact click-through steps.
- Commit messages: **single line**, `fix: message` or `feat: message`. No long bodies.
- Don't narrate every step while working; he reads the result.

## Verification (important)
- **Look at visual changes** (screenshot / in-app browser), don't only trust that the
  code compiles. Run `npx tsc --noEmit` and `npx next build` before pushing.
- **Do not create junk boards or edit real boards on the production site while
  testing.** Test on localhost against a Neon *branch* (`dev-test`) or with a
  temporary in-memory stub of `lib/boards.ts` (never commit the stub). Reading the
  live site read-only is fine.
- Playwright works for local checks (wheel zoom, keyboard nudge, export dialog).
- If a bug has been "fixed" twice and keeps coming back: **stop guessing.**
  Diagnose with real evidence first (console logs, traces, DB queries), report the
  root cause, then fix.
- Reproduce, then fix, then re-check the same steps.

## Decisions
- Make the call on small things; ask one short question only when a wrong guess is
  expensive. He likes to drill from options down to specifics before committing, so
  when proposing features give a short ordered list and a recommendation.
- He reports glitches by screenshot plus a plain description ("it jumps", "it's
  behind the menu"). Treat each as a real bug: find the root cause in code.
- Spanish text (Spanish board, real estate/legal terms) must be used **verbatim**
  from what he supplies — do not re-translate.

## Git hygiene
- Work on `main`. `git pull` before editing (he may have changed things).
- Stage only intended files; remember to restore any local test stubs
  (`lib/boards.ts`) and delete `.env.local` before committing.
- Never commit `.env*`, tokens or connection strings.
