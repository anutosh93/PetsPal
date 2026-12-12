# Prompts for the next steps

Paste one of these into Claude Code, run from the project folder on your Mac:

```bash
cd ~/Desktop/PetPals && claude
```

Claude Code reads `CLAUDE.md` on its own. That file points it to `docs/CONTEXT.md` and `docs/BRIEF.md`, so each prompt below can stay short. Replace anything in [square brackets] before sending.

---

## 1. Get up to speed

```
Read CLAUDE.md, docs/CONTEXT.md and docs/BRIEF.md, then skim prototype/core.js and
ios/PetPals/PrototypeViewController.swift. Summarise in ten lines what is built, what is
mocked, what is unverified and what is still undecided. Do not change any files.
```

## 2. Run the iOS prototype in the Simulator and fix build errors

```
Run ios/run-simulator.sh. If the build fails, read the full xcodebuild output, fix the cause
in ios/ (project file, Swift or build settings), and run it again until the PetPals app
launches in the Simulator. Do not change prototype/ for this. Then take a screenshot of the
welcome screen (xcrun simctl io booted screenshot welcome.png) and check that the status bar
and home indicator do not overlap the content. Commit the fixes with a clear message, and tell
me when to press ⌃⌘Z in the Simulator (Test tools > Bruno) so I can check the plan reveal.
```

## 3. Apply feedback to the prototype

```
I tested the onboarding prototype. Here is my feedback:
[paste your notes, one per line, with the screen each is about]

Change prototype/index.html and prototype/core.js to match. Keep numbers, options and
copy rules in CONFIG/FIELDS/STEPS rather than in screen code. Update prototype/core.test.js
for any logic change and run: node --test prototype/core.test.js. Check the change at
390 px wide and on desktop, and in the iOS Simulator with ios/run-simulator.sh.
Update docs/CONTEXT.md (choices made, open decisions) and commit.
```

## 4. Android emulator version of the prototype

```
Create an android/ folder: a minimal Android Studio project (Kotlin, one activity, a WebView,
min SDK 26) that runs prototype/index.html and prototype/core.js full screen, the same way
ios/ does for iOS. Copy the two files into the app's assets at build time with a Gradle task.
Inject window.PetPalsShell = { platform: 'android', native: true } before the page loads, and
add a JavaScript interface named "petpals" so the page's shellPost() messages reach the app.
To make that work, extend shellPost() in prototype/index.html so it also calls
window.petpals.postMessage(JSON.stringify(msg)) when that exists. Handle edge-to-edge
insets, light or dark status bar icons from the "screen" message, and haptics. Open test
tools from a shake (SensorManager) and from the emulator's extended controls. Add
android/README.md and a run-emulator.sh that builds, installs and launches on the first
running emulator. Build it with ./gradlew assembleDebug and fix any errors before committing.
```

## 5. Start the real app (after the stack is decided)

```
Stack decision: [for example "Expo (React Native) with TypeScript for iOS and Android,
Supabase Postgres for data, SMS codes via [provider]"].
Code delivery: [SMS / WhatsApp / both], provider [name].
Decisions on the open items in docs/CONTEXT.md: [list your answers, e.g. WhatsApp default
off, life stage as bands, guest allowed until Add].

Plan first, no code yet: propose the folder layout, how prototype/core.js becomes a typed
shared package with its tests, the database schema for owners, pets, onboarding progress,
consents and analytics events, and the screen list with navigation. Follow the brief's
"Done means" (section 14). Wait for my approval before scaffolding.
```

## 6. Database configuration and configurable services

```
Using the approved plan, build the backend layer:
- Migrations for owners, pets, onboarding_progress, consents (with timestamp and channel),
  waitlist and events. Mobile numbers are unique and stored as E.164, and field values are
  never stored in events.
- Configuration in the database (or a config service) for everything now in CONFIG in
  core.js: areas, calorie factors, prices, voucher, plan shares, recommendation bands,
  flows and steps. Give it a versioned schema so a flow version can be pinned per user.
- Service interfaces with swappable providers chosen by environment variables:
  OtpSender (mock that accepts 1234, SMS provider, WhatsApp provider), AnalyticsSink
  (console, real provider), and Storage. The mock providers must keep local development
  working with no accounts.
- Row-level security so a user can read and write only their own owner and pet rows.
Add tests for the providers, the config loader and the security rules. Document each
environment variable in .env.example without real values.
```

## 7. Wire analytics end to end

```
Send the onboarding events from docs/BRIEF.md section 9 through the AnalyticsSink
interface, each exactly once, with flowVersion, stepId and ms on step, and never a field
value. Add a server-side job or SQL view that derives onboarding_abandoned (started, no
step completed for 24 hours, not complete). Add a test that walks the flow and asserts the
exact event sequence.
```
