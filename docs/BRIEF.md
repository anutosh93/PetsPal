# PetPals onboarding: original brief

The founder's brief of 9 December 2026, unchanged apart from this heading, this note and the list of later requests at the end. For where the work stands now, read [CONTEXT.md](CONTEXT.md).


Written 9 December 2026. Read this fully before writing code. It gives the product context, the objective, the onboarding flow to build, the data it must capture, and what is still undecided.

## 1. What PetPals is

PetPals is an early-stage pet-care start-up in Bengaluru, India, for dogs and cats. The full idea has five service lines:

1. Home food delivery: fresh meals, frozen packs, packaged food, treats and toppers
2. Pet sitter: boarding and a day sitter at home
3. Pet walker: daily or pre-booked walks, minimum 30 minutes
4. Pet spa at the doorstep: bath, trim, cleaning, massage
5. Training and vet consultation at home, including blood tests, check-ups and dressings

The founder is a product manager whose background is retention and CRM. Retention matters more than acquisition in every decision: week-8 retention is the main business metric in the go-to-market plan.

## 2. Decisions already made

- **Version 1 is a food-only website**, with a desktop site and a mobile site (msite). The other four service lines are out of v1 and must not appear in the UI.
- The site should feel like a **premium gourmet dog-food kitchen**, not a discount store. Offers are stated once, quietly.
- Launch is in Bengaluru only, in eight areas: HSR Layout, Koramangala, Indiranagar, Bellandur, Sarjapur Road, Whitefield, JP Nagar, Jayanagar.
- Chilled food is delivered on scheduled slots (Tuesday and Saturday, morning or evening), not in 30 minutes.
- Fresh recipes exist for dogs only. Cats get frozen, packaged and treats until cat recipes exist.
- Sign-in is mobile number plus one-time code. No passwords.

A wider six-service app flow was designed earlier (four onboarding steps plus a plan reveal). It is the reference for phase 2, not for v1.

## 3. Objective of this build

Build the **onboarding structure**: everything from sign-in to the personalised plan reveal, plus the pet profile it produces. Concretely:

1. Capture a pet profile and an owner profile with as little effort as possible.
2. Turn the profile into a visible result at the end (daily calories, grams of food, price per day).
3. Store the profile so the rest of the site can personalise: allergen filtering, "picked for <pet>", portion cards on product pages.
4. Make the step list **configuration-driven**, so the v1 three-step flow and the later wider flow run on the same engine without a rewrite.

Success measures (instrument these, see section 9): step-by-step completion rate, time to complete, share of users reaching the plan reveal, share adding to cart within the first session.

## 4. Design principles

- Ask only what changes what the user is shown. Every field below lists what it is used for; if a field has no use, do not add it.
- Use the pet's name in all copy after it is entered ("Bruno's build", "What does Bruno eat today?").
- Chips and pickers instead of typing wherever the answer is a known set.
- Offer an "I'm not sure" path for breed and weight. Never block on them.
- Show progress on every step: step name, position, and a way back.
- Pay the user back early: show the calorie estimate as soon as weight and life stage are known.
- Nothing is added to a cart on the user's behalf. Subscriptions are offered, never preselected.
- Touch targets at least 44 px. Real buttons, inputs and labels. Text contrast at least 4.5:1.

## 5. The v1 flow (build this first)

Entry points: a login sheet on the landing page, the "Log in" link, and "Add to cart" when signed out. All lead to the same flow.

| # | Screen | Purpose |
|---|--------|---------|
| 0 | Mobile number and code | Create or resume an account |
| 1 | Pet parent | Who and where |
| 2 | Pet | The animal's basics |
| 3 | Food and health | What to filter and recommend |
| 4 | Plan reveal | Show the result, hand over to home |

### Fields

| Step | Field | Type | Required | Options or rule | Used for |
|------|-------|------|----------|-----------------|----------|
| 0 | mobile | tel | yes | 10 digits, +91 | account, order updates |
| 0 | code | 4 digits | yes | prototype accepts 1234 | sign-in |
| 1 | owner name | text | yes | | greeting, delivery |
| 1 | area | single select | yes | the eight areas above, plus "Somewhere else" | serviceability, slots |
| 1 | WhatsApp updates | toggle | no | default state undecided, see section 12 | retention messaging consent |
| 2 | species | dog / cat | yes | | catalogue, formulas |
| 2 | pet name | text | yes | | copy everywhere |
| 2 | breed | searchable select | no | include Indie, Mixed breed, Not sure | size band, typical weight hint |
| 2 | life stage / age | band or date | yes | dog: puppy, adult, senior. cat: kitten, adult, senior | calorie factor, recipe fit |
| 2 | weight (kg) | number | yes, with "Not sure" | fall back to a breed-typical value, flagged as an estimate | calories, grams, price per day |
| 3 | foods to avoid | multi select | no | None, Chicken, Fish, Egg, Beef, Dairy, Wheat, Other | hides products by allergen |
| 3 | goals | multi select | no | Energy, Joints, Skin and coat, Sensitive tummy, Weight | ranks recommendations |
| 3 | current food | multi select | no | Dry kibble, Home-cooked, Fresh or raw, Wet food | switching guide, plan suggestion |

"Somewhere else" as an area should end in a waitlist capture, not a dead end.

### Plan reveal

Show, for this pet:

- Daily calories and grams of fresh food per day
- Three plan options with rupees per day: Full (all fresh), Half, Topper
- A recommended option. Large dogs should be steered to Half or Topper, because full fresh for a 20 kg dog is about Rs 14,700 a month.
- The welcome voucher FIRSTORDER, stated once beneath the plan
- One primary action into the personalised home, one secondary action to the starter week (Rs 499)

For cats, there is no fresh plan yet: show calories and the suitable frozen, packaged and treat products instead.

## 6. Phase 2 extensions (design for, do not build yet)

These come from the wider app flow. The step engine and data model should accept them as extra configured steps and optional fields.

| Field | Options | Used for |
|-------|---------|----------|
| sex, neutered | male / female, yes / no | calorie factor refinement |
| body shape | lean, just right, chubby (picked from pictures) | calorie adjustment |
| daily activity | under 30 min, 30 to 90 min, 90 min plus | calorie factor, walk length |
| birthday | date | birthday rewards, exact age |
| pet photo | image | profile |
| health watch-list | joints, skin and coat, sensitive tummy, weight, anxiety | briefing vets and groomers |
| vaccinations | up to date, due soon, not sure, card photo | reminders |
| full address | flat, landmark, pin | home visits |
| hours home alone on weekdays | hardly ever, 2 to 5, 6 plus | walker and sitter suggestions |
| services wanted | food, walks, day sitter, spa, training, vet at home | ordering of the home page |
| more than one pet | list | pet switcher |

## 7. Data model

Shape, not a schema to copy verbatim. Use the project's own conventions once a stack is chosen.

```ts
type Species = 'dog' | 'cat';
type LifeStage = 'puppy' | 'kitten' | 'adult' | 'senior';
type Goal = 'energy' | 'joints' | 'coat' | 'tummy' | 'weight';

interface Owner {
  id: string;
  mobile: string;            // E.164, unique
  name: string;
  area: string;              // one of the launch areas, or 'other'
  whatsappOptIn: boolean;
  whatsappOptInAt?: string;  // timestamp of consent
  onboarding: { status: 'not_started' | 'in_progress' | 'complete'; lastStep?: string; completedAt?: string; flowVersion: string };
}

interface Pet {
  id: string;
  ownerId: string;           // one owner, many pets, even though v1 UI shows one
  species: Species;
  name: string;
  breed?: string;            // free text or catalogue id; 'indie' | 'mixed' | 'unknown' allowed
  lifeStage: LifeStage;
  birthDate?: string;
  weightKg?: number;
  weightIsEstimate: boolean;
  avoid: string[];           // allergen keys matching product.allergens
  goals: Goal[];
  currentFood: string[];
  // phase 2, all optional
  sex?: 'male' | 'female'; neutered?: boolean;
  bodyShape?: 'lean' | 'ideal' | 'chubby';
  activity?: 'low' | 'medium' | 'high';
}

interface OnboardingStep {     // the flow is an ordered list of these
  id: string;                  // 'parent' | 'pet' | 'food-health' | ...
  title: string;
  fields: string[];            // keys into the field registry
  skippable: boolean;
  appliesTo?: Species[];
}
```

Allergen keys must be the same strings the product catalogue uses, because the listing filter compares them directly.

## 8. Calculations

- Resting energy: `RER = 70 x weightKg^0.75`
- Daily calories: `RER x factor`, with factor puppy 2.0, kitten 2.5, adult 1.6, senior 1.3
- Grams per day: `kcal / (recipe kcal per 100 g / 100)`
- Worked check: a 28 kg adult dog gives about 1,360 kcal a day; on a 130 kcal per 100 g recipe that is about 1,050 g.
- Round calories to the nearest 10 and grams to the nearest 50 for display. Keep exact values in storage.

Put these in one pure, unit-tested module. The factors are configuration, not constants in UI code: a veterinary nutritionist will adjust them.

## 9. Behaviour rules

- **Resume:** save after every step. A returning user lands on the first incomplete step. A completed user never sees onboarding again, but can edit everything from the pet profile page.
- **Back and edit:** going back keeps answers. "Edit answers" on the plan reveal returns to step 1 with data intact.
- **Skip:** only steps marked skippable (in v1, food and health). Skipping stores empty arrays, not nulls, and the plan reveal still works.
- **Validation:** inline, on blur and on continue. Weight accepts 0.5 to 100 kg; outside a plausible range for the breed, ask for confirmation instead of rejecting.
- **"None" chips:** choosing None clears the other chips in that group, and the reverse.
- **Returning sign-in:** if the mobile number has a completed profile, go straight to home.
- **Analytics events,** each with flow version and step id: `onboarding_started`, `onboarding_step_viewed`, `onboarding_step_completed`, `onboarding_step_skipped`, `onboarding_field_error`, `onboarding_abandoned` (derived), `plan_revealed`, `plan_cta_clicked`. Capture time on each step.
- **Privacy:** mobile numbers and pet health answers are personal data. Collect only the fields listed, record when WhatsApp consent was given, and do not log field values in analytics.

## 10. Look and feel for v1

Fraunces serif for headings, Inter for body. Cream ground, forest green, clay for the main action. Small-caps eyebrow labels instead of badges. Plated-bowl illustrations stand in for photography. Take exact colours, spacing and components from the v1 prototype file, not from memory.

The earlier app canvas uses a different look (deep green with a lime accent, Space Grotesk). Use that canvas for flow and field logic only, never for v1 styling.

## 11. Reference material

- `../website-v1/petpals-website-v1-prototype.html` (earlier file) and `../Claude outputs/petpals-website-v1-prototype.html` (later, premium restyle): working single-file prototype of the whole v1 site, including the three onboarding steps, the calorie function `petKcal()`, the area list and the product catalogue with allergen keys. This is the primary reference.
- `../website-v1/README.md`: v1 scope, flow and assumptions.
- `../Claude outputs/ux-research-premium-fresh-food-sites.md`: review of The Farmer's Dog, Ollie, Butternut Box, Lyka and Smalls.
- Live v1 prototype: https://claude.ai/artifact/ScMggxGvwCagYqcR3FnECn
- Wider app flow with a reasoning note under each screen (phase 2 reference): https://claude.ai/artifact/XnJ11ppsRbH2c5ufZGCJRB

Patterns the flow borrows: The Farmer's Dog quiz (owner, dog, plan; the dog's name carried through; price shown before sign-up), visible quiz progress, Vetic-style care reminders, WhatsApp updates modelled on Rover's walk report cards.

## 12. Not decided: ask before assuming

1. **Tech stack.** No codebase exists yet. Do not scaffold until the founder confirms. A reasonable proposal to put to him: Next.js with TypeScript, a Postgres database with phone-code sign-in, hosted on a managed platform. This is a suggestion, not a decision.
2. **Code delivery:** SMS, WhatsApp or both, and which provider.
3. **WhatsApp toggle default:** on or off. The designs show it on; confirm before shipping.
4. **Life stage input:** bands only (as in the v1 prototype) or years and months with a birthday option (as in the app flow).
5. **Breed list** and typical-weight table: source not chosen.
6. **Prices:** roughly Rs 60, 65 and 70 per 100 g for fresh, starter week Rs 499, FIRSTORDER at 50% off capped at Rs 500, delivery Rs 49 and free above Rs 499. All are placeholders until recipe costing. Keep them in configuration.
7. **Calorie factors** for cats beyond kitten, and adjustments for neutering, body shape and activity.
8. **Multi-pet** in the UI: the data model supports it; v1 screens show one pet.

## 13. Out of scope for this build

Catalogue, cart, payment, order tracking, blog, search, the four non-food services, real food photography, and any marketing banner logic beyond the single voucher line on the plan reveal.

## 14. Done means

- A new user can go from mobile number to plan reveal on a 390 px phone and on desktop, with keyboard only.
- Closing the tab mid-flow and returning resumes at the right step with answers intact.
- The stored pet profile drives an allergen filter and a "picked for <pet>" list through one documented function or query.
- The calorie module has unit tests, including the 28 kg check above and a cat case.
- Adding a phase 2 step is a configuration change plus its fields, with no change to the engine.
- Every event in section 9 fires once, with flow version and step id.

---

## Requests made in the session after this brief

1. "Create end to end onboarding step for android and IOS app starting from Login, Guest user, otp verification, onboarding details"
2. "Create a end to end prototype for onboarding which can be tested first and then we create actual code with DB configs and service configurability"
3. "Create the simulation of the app view in simulator or with xcode"

The brief above says "website" for v1. Request 1 moved the onboarding to Android and iOS apps.
