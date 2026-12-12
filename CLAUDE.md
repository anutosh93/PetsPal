# PetPals

Fresh pet-food start-up in Bengaluru. This repository holds the app onboarding (Android and iOS)
as a clickable prototype, plus an iOS Simulator shell for it. The real app is not started yet.

Before any task, read `docs/CONTEXT.md` (current state, decisions, what is unverified) and
`docs/BRIEF.md` (the founder's brief). Prompts for planned next steps are in `docs/PROMPTS.md`.

## Commands

- Unit tests: `node --test prototype/core.test.js`
- Browser prototype: open `prototype/index.html`
- iOS Simulator: `cd ios && ./run-simulator.sh` (add `--fresh` for a clean install)

## Rules

- Do not scaffold the production app or choose a stack until the founder confirms it. The open
  decisions are listed in `docs/CONTEXT.md`.
- `prototype/core.js` is pure logic and configuration, with no DOM. Numbers, options, steps and
  flows belong in `CONFIG`, `FIELDS`, `STEPS` and `FLOWS`, not in screen code. Change its tests
  whenever its logic changes.
- The iOS app copies `prototype/index.html` and `prototype/core.js` in at build time. Keep the
  page working both in a browser and inside the app (`window.PetPalsShell` is set in the app).
- Privacy: collect only the fields in the brief, record when WhatsApp consent was given, and
  never put field values in analytics events.
- Nothing is added to a cart for the user, and subscriptions are never preselected.
- v1 is food only: the other four services do not appear in the UI.
- Styling comes from the v1 website prototype: Fraunces and Inter, cream #F7F2EA, forest
  green #24433A, clay #C9623B (main button #B8552F).
- Update `docs/CONTEXT.md` when a decision is made or something new is built.
