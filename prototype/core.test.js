// Run with: node --test prototype/
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./core.js');

const pet = (over) => Object.assign(C.newPet('own_test'), over);

test('calories: 28 kg adult dog is about 1,360 kcal and 1,050 g on a 130 kcal recipe', () => {
  const kcal = C.dailyKcal(pet({ weightKg: 28, lifeStage: 'adult' }));
  assert.ok(Math.abs(kcal - 1363) < 1, `exact value kept in storage, got ${kcal}`);
  assert.equal(C.displayKcal(kcal), 1360);
  assert.equal(C.displayGrams(C.gramsPerDay(kcal, 130)), 1050);
});

test('calories: 4 kg adult cat and 1.5 kg kitten', () => {
  const adult = C.dailyKcal(pet({ species: 'cat', weightKg: 4, lifeStage: 'adult' }));
  assert.equal(C.displayKcal(adult), 320);
  const kitten = C.dailyKcal(pet({ species: 'cat', weightKg: 1.5, lifeStage: 'kitten' }));
  assert.equal(C.displayKcal(kitten), 240); // 70 x 1.5^0.75 x 2.5 = 237
});

test('calories: life-stage factors come from config, and nothing is returned until weight and stage are known', () => {
  const custom = JSON.parse(JSON.stringify(C.CONFIG));
  custom.calorie.lifeStageFactor.adult = 1.4;
  const p = pet({ weightKg: 28, lifeStage: 'adult' });
  assert.ok(C.dailyKcal(p, custom) < C.dailyKcal(p));
  assert.equal(C.dailyKcal(pet({ weightKg: 28 })), null);
  assert.equal(C.dailyKcal(pet({ lifeStage: 'adult' })), null);
});

test('calories: phase 2 body shape and activity adjust the figure only when present', () => {
  const base = C.dailyKcal(pet({ weightKg: 20, lifeStage: 'adult' }));
  assert.ok(C.dailyKcal(pet({ weightKg: 20, lifeStage: 'adult', bodyShape: 'chubby' })) < base);
  assert.ok(C.dailyKcal(pet({ weightKg: 20, lifeStage: 'adult', activity: 'high' })) > base);
});

test('weight: Not sure falls back to a breed-typical value, smaller for a puppy', () => {
  assert.equal(C.estimateWeightKg(pet({ breed: 'labrador', lifeStage: 'adult' })), 30);
  assert.equal(C.estimateWeightKg(pet({ breed: 'Labrador', lifeStage: 'puppy' })), 12);
  assert.equal(C.estimateWeightKg(pet({ breed: '', lifeStage: 'adult' })), 15);
  assert.equal(C.estimateWeightKg(pet({ species: 'cat', breed: 'A cat nobody listed', lifeStage: 'adult' })), 4);
});

test('weight: 0.5 to 100 kg is accepted, anything else is an inline error', () => {
  const profile = () => ({ owner: C.newOwner(), pet: pet({ lifeStage: 'adult' }) });
  const check = (raw) => C.validateField('weightKg', profile(), { weightRaw: raw });
  assert.equal(check('0.5'), null);
  assert.equal(check('100'), null);
  assert.equal(check('4,5'), null);
  assert.equal(check('').code, 'required');
  assert.equal(check('heavy').code, 'not_a_number');
  assert.equal(check('0.2').code, 'out_of_range');
  assert.equal(check('140').code, 'out_of_range');
  const estimated = { owner: C.newOwner(), pet: pet({ weightIsEstimate: true }) };
  assert.equal(C.validateField('weightKg', estimated, { weightRaw: '' }), null);
});

test('weight: implausible for the breed asks for confirmation instead of rejecting', () => {
  assert.equal(C.weightPlausibility(pet({ breed: 'labrador', lifeStage: 'adult', weightKg: 28 })), null);
  const heavyPom = C.weightPlausibility(pet({ breed: 'pomeranian', lifeStage: 'adult', weightKg: 28 }));
  assert.equal(heavyPom.direction, 'high');
  assert.equal(heavyPom.breedName, 'Pomeranian');
  assert.equal(C.weightPlausibility(pet({ breed: 'labrador', lifeStage: 'adult', weightKg: 8 })).direction, 'low');
  assert.equal(C.weightPlausibility(pet({ breed: 'labrador', lifeStage: 'puppy', weightKg: 8 })), null, 'a light puppy is normal');
  assert.equal(C.weightPlausibility(pet({ species: 'cat', breed: '', lifeStage: 'adult', weightKg: 30 })).direction, 'high');
});

test('plan: large dogs are steered away from full fresh; a 20 kg dog on full is about Rs 14,700 a month', () => {
  const classicOnly = C.CATALOGUE.filter((x) => x.id === 'f1'); // the brief's figure uses the 130 kcal recipe
  const plan20 = C.buildPlan(pet({ weightKg: 20, lifeStage: 'adult' }), classicOnly);
  const full = plan20.options.find((o) => o.key === 'full');
  assert.ok(Math.abs(full.perMonth - 14700) <= 100, `got ${full.perMonth}`);
  assert.equal(plan20.recommended, 'half');
  assert.equal(C.buildPlan(pet({ weightKg: 6, lifeStage: 'adult' })).recommended, 'full');
  assert.equal(C.buildPlan(pet({ weightKg: 45, lifeStage: 'adult' })).recommended, 'topper');
  const half = plan20.options.find((o) => o.key === 'half');
  assert.ok(Math.abs(half.perDay * 2 - full.perDay) <= 1);
});

test('plan: the lead recipe respects allergies and the starter week is only offered when it suits', () => {
  const noChicken = C.buildPlan(pet({ weightKg: 12, lifeStage: 'adult', avoid: ['chicken'] }));
  assert.equal(noChicken.lead.id, 'f2');
  assert.equal(noChicken.starterWeek, null);
  const plain = C.buildPlan(pet({ weightKg: 12, lifeStage: 'adult' }));
  assert.equal(plain.starterWeek.price, 499);
  const noChickenNoFish = C.buildPlan(pet({ weightKg: 12, lifeStage: 'adult', avoid: ['chicken', 'fish'] }));
  assert.equal(noChickenNoFish.lead.id, 'z1', 'falls back to the frozen goat bowl');
});

test('plan: cats get calories and suitable products, no fresh plan', () => {
  const plan = C.buildPlan(pet({ species: 'cat', weightKg: 4, lifeStage: 'adult' }));
  assert.equal(plan.hasFreshPlan, false);
  assert.equal(plan.options.length, 0);
  assert.equal(plan.kcal, 320);
  assert.ok(plan.suggestions.length > 0);
  assert.ok(plan.suggestions.every((s) => s.product.sp === 'cat' && s.product.cat !== 'fresh'));
});

test('plan: still works after the food and health step is skipped', () => {
  const profile = { owner: C.newOwner(), pet: pet({ weightKg: 28, lifeStage: 'adult', avoid: ['egg'], avoidNone: false, goals: ['joints'] }) };
  C.applySkip(C.STEPS['food-health'], profile);
  assert.deepEqual(profile.pet.avoid, []);
  assert.deepEqual(profile.pet.goals, []);
  assert.deepEqual(profile.pet.currentFood, []);
  assert.ok(C.buildPlan(profile.pet).options.length === 3);
});

test('pickedFor: hides products by allergen and ranks goal matches first', () => {
  const bruno = pet({ weightKg: 28, lifeStage: 'adult', avoid: ['egg'], goals: ['joints'] });
  const { picks, hidden } = C.pickedFor(bruno);
  assert.ok(picks.every((x) => x.sp === 'dog' && !x.allergens.includes('egg') && x.stage.includes('adult') && !x.trial));
  assert.equal(picks[0].id, 'f2', 'the joints recipe leads');
  assert.deepEqual(hidden.map((h) => h.product.id), ['t2']);
  assert.deepEqual(hidden[0].allergens, ['egg']);
  const none = C.pickedFor(pet({ lifeStage: 'puppy', avoid: ['chicken', 'egg'] }));
  assert.equal(none.picks.length, 0, 'a menu gap is reported, not papered over');
});

test('pickedFor: every avoid key the form offers is a key the catalogue can carry', () => {
  const offered = C.FIELDS.avoid.options.map((o) => o.value).filter((v) => v !== 'other');
  const used = new Set(C.CATALOGUE.flatMap((x) => x.allergens));
  used.forEach((k) => assert.ok(offered.includes(k), `catalogue allergen "${k}" is not offered in onboarding`));
});

test('None chip clears the others, and the reverse', () => {
  let s = { values: ['chicken', 'egg'], none: false };
  s = C.toggleChoice(s, 'none');
  assert.deepEqual(s, { values: [], none: true });
  s = C.toggleChoice(s, 'fish');
  assert.deepEqual(s, { values: ['fish'], none: false });
  s = C.toggleChoice(s, 'fish');
  assert.deepEqual(s, { values: [], none: false });
});

test('flow engine: v1 is three steps; a phase 2 step is one more id in the list', () => {
  assert.deepEqual(C.stepsFor('v1', pet({})).map((s) => s.id), ['parent', 'pet', 'food-health']);
  assert.deepEqual(C.stepsFor('v1-build', pet({})).map((s) => s.id), ['parent', 'pet', 'build', 'food-health']);
  assert.deepEqual(C.stepsFor('v1-build', pet({ species: 'cat' })).map((s) => s.id), ['parent', 'pet', 'food-health'], 'appliesTo filters by species');
  C.FLOWS.v1.steps.concat(C.FLOWS['v1-build'].steps).forEach((id) => C.STEPS[id].fields.forEach((f) => assert.ok(C.FIELDS[f], `${id}.${f} is in the registry`)));
});

test('flow engine: resume lands on the first step that is neither done nor skipped', () => {
  const steps = C.stepsFor('v1', pet({}));
  assert.equal(C.firstIncompleteStep(steps, { done: [], skipped: [] }).id, 'parent');
  assert.equal(C.firstIncompleteStep(steps, { done: ['parent'], skipped: [] }).id, 'pet');
  assert.equal(C.firstIncompleteStep(steps, { done: ['parent', 'pet'], skipped: ['food-health'] }), null);
});

test('flow engine: guests are not asked for WhatsApp consent before they have a number', () => {
  assert.ok(!C.fieldsFor(C.STEPS.parent, { guest: true }).includes('whatsappOptIn'));
  assert.ok(C.fieldsFor(C.STEPS.parent, { guest: false }).includes('whatsappOptIn'));
});

test('validation: required fields on each step', () => {
  const profile = { owner: C.newOwner(), pet: pet({}) };
  assert.deepEqual(Object.keys(C.validateStep(C.STEPS.parent, profile, {})).sort(), ['area', 'ownerName']);
  assert.deepEqual(Object.keys(C.validateStep(C.STEPS.pet, profile, { weightRaw: '' })).sort(), ['lifeStage', 'petName', 'weightKg']);
  assert.deepEqual(C.validateStep(C.STEPS['food-health'], profile, {}), {});
});

test('mobile numbers: ten digits, Indian prefixes, stored as E.164', () => {
  assert.equal(C.validateMobile('98765 43210'), null);
  assert.equal(C.validateMobile('+91 98765 43210'), null);
  assert.equal(C.validateMobile('98765').code, 'mobile_length');
  assert.equal(C.validateMobile('1234567890').code, 'mobile_prefix');
  assert.equal(C.toE164(C.normalizeMobile('98765 43210')), '+919876543210');
});

test('copy tokens use the pet name once it exists', () => {
  assert.equal(C.fill('Anything {pet} should avoid?', { name: 'Bruno' }), 'Anything Bruno should avoid?');
  assert.equal(C.fill('{Pets} build', { name: '' }), 'Your pet’s build');
  assert.equal(C.fill("{Species}'s name", { species: 'cat' }), "Cat's name");
});
