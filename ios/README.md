# PetPals onboarding prototype: iOS Simulator

This is a small iPhone app that runs the clickable onboarding prototype (`../prototype`) full screen.
It shows real iOS safe areas, the status bar, the keyboard and the one-time-code field. It is a test
shell, not the production app.

## Run it

You need a Mac with Xcode 16 or later. The repository must be checked out whole, because the app
copies `prototype/index.html` and `prototype/core.js` in at build time.

**From Xcode**
1. Open `ios/PetPals.xcodeproj`.
2. Pick an iPhone simulator in the toolbar, for example iPhone 16.
3. Press Run (⌘R).

**From Terminal**

```bash
cd ios && ./run-simulator.sh
```

To choose a simulator, or to start from a fresh install:

```bash
./run-simulator.sh "iPhone 16 Pro" --fresh
```

**On your own iPhone:** in Xcode, open target PetPals › Signing & Capabilities, choose your Apple
ID team, plug in the phone and press Run.

## Testing in the Simulator

| To do this | Do this |
|---|---|
| Open or close test tools (scenarios, event log, stored data) | Shake: **Device › Shake** or **⌃⌘Z** |
| Sign in | Any Indian mobile starting 6–9. The code is **1234**; you can also tap the “From Messages” chip |
| Test a returning customer | Use 98765 43210, or Test tools › Returning customer |
| Test resume | Quit the app partway through (swipe it away in the app switcher), then open it again |
| Start again as a new install | Test tools › Wipe all test data, or `./run-simulator.sh --fresh` |
| Inspect the page | Safari › Develop › Simulator › index.html |

Answers are kept on the simulated phone and survive quitting the app. Fonts load from Google Fonts,
so without a network connection the app falls back to system fonts.

## How it is put together

- `PetPals/PrototypeViewController.swift` shows the page in a web view. It also sets the status
  bar colour per screen, plays haptics on errors and on the plan reveal, and opens test tools on
  shake.
- The build phase **Bundle web prototype** copies the prototype into the app on every build. Edit
  the files in `prototype/` (shown in Xcode under “Prototype (web)”) and run again.
- The page detects the app through `window.PetPalsShell`. Inside the app it drops the browser
  version's phone frame and toolbar. The browser version is unchanged.

## Not covered yet

- It has not been built here: it was written on Linux without Xcode, and the project file was only
  checked with parsers. If the first build fails, send me the error.
- There is no Android emulator build yet. The browser version's Android toggle shows the Android
  wording and icons.
- Sign-in is the same mock as the browser version. No SMS is sent.
