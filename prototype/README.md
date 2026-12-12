# PetPals app onboarding prototype

A clickable prototype of the Android and iOS onboarding: welcome, mobile number and code, guest path, three profile steps, plan reveal, a personalised home stub and the pet profile. It exists to be tested before the real app is built. Nothing is sent anywhere; data stays in the browser's local storage.

## Open it

Open `index.html` in a browser (it loads `core.js` from the same folder). On a phone-width screen the app fills the screen; on a wider screen it sits in a phone frame beside a **Test tools** panel with scenarios, the analytics event log and the stored profile.

The sign-in code is `1234`. The number 98765 43210 already has a finished profile, for testing a returning sign-in.

To run it as an app in the iOS Simulator, see [`../ios/README.md`](../ios/README.md). Inside the app the page drops the phone frame and toolbar, and test tools open on shake.

## Run the tests

```bash
node --test prototype/core.test.js
```

## Files

| File | What it holds |
|------|---------------|
| `core.js` | Configuration and pure logic, no DOM: calorie maths, pricing, plan options, breed table, catalogue, field registry, steps, flows, validation. |
| `index.html` | Screens, the step engine, storage, analytics log and the test panel. |
| `core.test.js` | Unit tests, including the 28 kg dog check and a cat case. |

## What carries over to the real build

- **Personalisation is one function.** `pickedFor(pet, catalogue)` returns `{ picks, hidden }`: `picks` drives "Picked for <pet>", `hidden` drives the allergen filter. It compares `product.allergens` with `pet.avoid` directly, so both use the same keys.
- **Steps are configuration.** A flow in `FLOWS` is an ordered list of step ids; a step in `STEPS` lists field ids from `FIELDS`. The `v1-build` flow adds a phase 2 step this way, with no change to the engine. Switch flows in the test panel.
- **Numbers are configuration.** Calorie factors, rounding, prices, the voucher, plan shares and the recommendation bands are all in `CONFIG`.
- **Events** carry the flow version and step id, and never a field value. `onboarding_abandoned` is derived on the server, so the app does not send it.

## Mocked or placeholder

- Code delivery (any number works; the code is always 1234) and accounts (local storage).
- Breed list and typical weights, prices, calorie factors for cats and for body shape and activity.
- Cart, checkout, catalogue pages and the Terms and Privacy pages are out of scope; "Add" shows a message.

## Choices made here that are still the founder's to confirm

- A guest can finish onboarding and see the plan without a number; the number is asked for on "Add" or "Save this plan".
- WhatsApp updates default to off. The test panel can switch the default to on to compare.
- Life stage is asked as bands, not a birthday.
- The filled main button uses a slightly deeper clay (#B8552F) than the website's #C9623B, so white text on it meets 4.5:1 contrast.
