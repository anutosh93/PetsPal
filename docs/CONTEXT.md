# PetPals onboarding: where the work stands

Updated 12 December 2026. Read this first, then [BRIEF.md](BRIEF.md) for the product brief. Copy-ready prompts for the next steps are in [PROMPTS.md](PROMPTS.md).

## In one paragraph

PetPals is a fresh pet-food start-up in Bengaluru for dogs and cats. The task is the app onboarding for Android and iOS: sign-in or guest, mobile number and one-time code, three profile steps, and a personalised plan reveal. The founder asked for a testable prototype first, and for the real app "with DB configs and service configurability" after that. The prototype is built and tested in a browser, and it can also run as an iPhone app in the iOS Simulator. The real app has not been started, because the stack has not been chosen.

## Timeline

| Date | What happened | Commit |
|---|---|---|
| 9 Dec | Brief received. The ask was the full onboarding flow for Android and iOS. | |
| 9–11 Dec | Clickable prototype built (`prototype/`), unit tested, and published as a claude.ai artifact. | `53be92d` |
| 12 Dec | iOS Simulator shell added (`ios/`): an Xcode project that runs the prototype full screen. | `1d9e1e1` |
| 12 Dec | These context documents added. | |

Branch: `claude/amazing-ramanujan-aq551l` on `github.com/anutosh93/PetsPal`.

## Repository map

```
PetPals/
├── CLAUDE.md              rules for Claude Code in this repo
├── docs/
│   ├── CONTEXT.md         this file
│   ├── BRIEF.md           the founder's original brief
│   └── PROMPTS.md         prompts for the next steps
├── prototype/             the clickable prototype (browser)
│   ├── index.html         screens, step engine, storage, analytics log, test panel
│   ├── core.js            configuration and pure logic, no DOM (carries over to the real app)
│   ├── core.test.js       20 unit tests (node --test)
│   └── README.md
└── ios/                   iPhone app that runs the prototype in the Simulator
    ├── PetPals.xcodeproj
    ├── PetPals/           AppDelegate.swift, PrototypeViewController.swift, Assets.xcassets
    ├── Info.plist
    ├── run-simulator.sh   build and launch from Terminal
    └── README.md
```

## How to run things on a Mac

```bash
cd ~/Desktop/PetPals
```

- **Browser prototype:** open `prototype/index.html` in Safari or Chrome. Use a wide window to see the test panel.
- **Unit tests** (needs Node 18 or later):

```bash
node --test prototype/core.test.js
```

- **iOS Simulator** (needs Xcode 16 or later):

```bash
cd ios && ./run-simulator.sh
```

Or open `ios/PetPals.xcodeproj` in Xcode and press ⌘R.

- **Live browser version:** https://claude.ai/artifact/GW6H7Nn6iz2k1Tv11n2boT (private to the founder's account).

Test data: the sign-in code is always `1234`. The number 98765 43210 is a returning customer with a finished profile (Priya, with Bruno the 28 kg Labrador).

## What the prototype covers

**Screens:** welcome (continue with mobile number, or as a guest), mobile number, one-time code, three steps (Pet parent, Pet, Food and health), waitlist for areas outside the launch list, plan reveal, a small personalised home, and the pet profile with "Edit" for each step.

**Sign-in:** four code boxes with SMS one-time-code autofill and paste. Three wrong attempts lock the code, and resend is allowed after 30 seconds. A fake "From Messages" chip shows how autofill will look.

**Guest path:** a guest completes all three steps and sees the plan without giving a number. The number is asked for on "Add" or "Save this plan to my number". If that number already has a finished profile, a sheet asks which profile to keep. WhatsApp consent is asked for only once a number is given, and its time is recorded.

**Behaviour from the brief:**
- Answers are saved after every step.
- Resume lands on the first incomplete step.
- A completed user goes straight to home.
- Back keeps answers, and "Edit answers" returns to step 1.
- A skipped step stores empty lists.
- Fields are checked on blur and on continue.
- A weight implausible for the breed asks for confirmation rather than being rejected.
- The "None" chip clears the others, and the reverse.
- Keyboard-only use works.
- Layouts work at 390 px and on desktop.

**Calculations (`core.js`):**
- Calories: RER = 70 × kg^0.75, multiplied by a life-stage factor (puppy 2.0, kitten 2.5, adult 1.6, senior 1.3).
- Grams: calories divided by (recipe kcal per 100 g ÷ 100).
- Display rounds calories to 10 and grams to 50; exact values are stored.
- Check: a 28 kg adult dog gives 1,360 kcal, which is 1,050 g on a 130 kcal recipe.

**Personalisation:** `pickedFor(pet, catalogue)` returns `{ picks, hidden }`. Picks are ranked by rating, fresh food and the pet's goals. Hidden are the products with an allergen the pet avoids. `buildPlan` returns Full, Half and Topper with rupees per day and per month, and a recommendation by weight. Cats get no fresh plan.

**Configuration:** the following are plain configuration in `core.js`:
- `CONFIG`: areas, code rules, calorie factors, weight limits, prices, the voucher, plan shares and recommendation bands
- `FIELDS`: a field registry
- `STEPS`
- `FLOWS`

The `v1-build` flow adds a phase 2 "Build" step (body shape, activity) by configuration alone.

**Analytics** (logged locally, viewable in the test panel):
- Events: `onboarding_started`, `onboarding_step_viewed`, `onboarding_step_completed`, `onboarding_step_skipped`, `onboarding_field_error`, `plan_revealed` and `plan_cta_clicked`.
- Every event carries the flow version and step id, plus time on step.
- Field values are never logged.
- `onboarding_abandoned` is meant to be derived on the server.

**Test panel:**
- Scenarios: new install, returning customer, close and reopen.
- Plan presets: Bruno, Coco, Rocky, Mishti.
- Switches: flow, and the WhatsApp default.
- Views: event log, stored data.
- In the iOS app, shake the phone to open it (⌃⌘Z in the Simulator).

## What is mocked

- Sign-in: any valid Indian mobile works and no SMS is sent.
- Storage: everything stays in local storage on the device, which stands in for the database.
- Cart: "Add" only shows a message.
- Placeholders: breed list and typical weights, prices, cat calorie factors and the phase 2 factors.

## Choices made in the prototype that the founder still needs to confirm

1. **Guest:** a guest can finish onboarding without a number, and the number is asked for at Add or Save.
2. **WhatsApp updates:** off by default, so that consent is an explicit tap (the designs show it on).
3. **Age:** asked as bands (puppy, adult, senior), not as a birthday.
4. **Plan recommendation:** up to 10 kg suggests full fresh, up to 30 kg half, and above that a topper. Nothing is preselected.
5. **Menu gap:** only recipes matching the pet's life stage are used. A puppy that avoids chicken has no match on the launch menu, and the app says so.
6. **Main button colour:** a deeper clay (#B8552F) than the website's, for 4.5:1 contrast with white text.

## Still undecided (from the brief, section 12)

1. **Tech stack.** The recommendation is React Native with Expo and TypeScript for both apps, plus Postgres. Do not scaffold until the founder confirms.
2. **Code delivery:** SMS, WhatsApp or both, and which provider.
3. WhatsApp toggle default.
4. Life stage as bands or as a birthday.
5. Source of the breed list and typical weights.
6. Prices (all placeholders until recipe costing).
7. Cat calorie factors and the phase 2 adjustments.
8. Multi-pet UI.

## Not verified

- The iOS project was written on Linux without Xcode. The project file was checked with two parsers, but it has not been built yet. The first build on a Mac is its real test.
- Nothing has been run on a physical Android or iPhone.
- There is no Android emulator build. The browser version has an Android toggle that changes wording and icons.

## Next steps, in order

1. Build and run `ios/` in the Simulator, and fix any build errors (prompt 2 in PROMPTS.md).
2. Test the flow and collect feedback; apply it to the prototype (prompt 3).
3. Optional: an Android Studio wrapper to run the same prototype in the Android emulator (prompt 4).
4. The founder decides the stack and code delivery.
5. Real app: a backend with database and configurable services, then the app screens (prompts 5 and 6). `core.js` (configuration, calculations, `pickedFor`, the step engine helpers) and its tests carry over almost unchanged.

## Rules that stay in force

- **Privacy:** collect only the fields in the brief. Record when WhatsApp consent was given. Never put field values in analytics.
- **No defaults on purchases:** nothing is added to a cart for the user, and subscriptions are offered, never preselected.
- **Scope:** v1 is food only. The other four services must not appear.
- **Look:** Fraunces and Inter; cream #F7F2EA, forest green #24433A, clay #C9623B. Take styling from the v1 website prototype, not from the app canvas.
- **Allergens:** allergen keys on pets and products are the same strings.

## Reference links (claude.ai, private to the founder's account)

- Onboarding prototype (this work): https://claude.ai/artifact/GW6H7Nn6iz2k1Tv11n2boT
- v1 website prototype (styling and catalogue source): https://claude.ai/artifact/ScMggxGvwCagYqcR3FnECn
- Wider app flow, the phase 2 reference: https://claude.ai/artifact/XnJ11ppsRbH2c5ufZGCJRB
