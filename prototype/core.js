/*
 * PetPals onboarding core: configuration and pure logic, no DOM.
 *
 * Everything a vet nutritionist, a pricing sheet or a product manager will want to
 * change lives in CONFIG, FIELDS, STEPS and FLOWS as plain data, so the real build can
 * load the same shapes from a database or a remote config service.
 *
 * Loaded by index.html as a classic script (window.PetPalsCore) and by Node for tests.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PetPalsCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Configuration (placeholders until costing and the nutritionist sign off)
   * ------------------------------------------------------------------ */
  var CONFIG = {
    flowDefault: 'v1',
    city: 'Bengaluru',
    areas: ['HSR Layout', 'Koramangala', 'Indiranagar', 'Bellandur', 'Sarjapur Road', 'Whitefield', 'JP Nagar', 'Jayanagar'],
    areaOther: 'other',
    whatsappDefault: false, // open decision: the designs show it on
    otp: { length: 4, demoCode: '1234', resendSeconds: 30, maxAttempts: 3 },
    calorie: {
      rerCoefficient: 70,
      rerExponent: 0.75,
      lifeStageFactor: { puppy: 2.0, kitten: 2.5, adult: 1.6, senior: 1.3 },
      bodyShapeFactor: { lean: 1.1, ideal: 1.0, chubby: 0.9 }, // phase 2, placeholder
      activityFactor: { low: 0.9, medium: 1.0, high: 1.2 }, // phase 2, placeholder
      roundKcalTo: 10,
      roundGramsTo: 50
    },
    weight: {
      minKg: 0.5,
      maxKg: 100,
      youngShareOfAdult: 0.4, // "Not sure" for a puppy or kitten: this share of the adult weight
      plausibleLow: 0.6, // below typical minimum x this: ask to confirm
      plausibleHigh: 1.5 // above typical maximum x this: ask to confirm
    },
    pricing: {
      freshPer100g: 60,
      ladderPer100g: [60, 65, 70],
      starterWeek: 499,
      starterWeekProductId: 'f6',
      voucher: { code: 'FIRSTORDER', percent: 50, cap: 500 },
      delivery: { fee: 49, freeAbove: 499 },
      daysPerMonth: 30
    },
    plans: [
      { key: 'full', label: 'Full fresh', share: 1, blurb: 'Every meal from the kitchen.' },
      { key: 'half', label: 'Half fresh', share: 0.5, blurb: 'A fresh bowl at night, the current food in the morning.' },
      { key: 'topper', label: 'Topper', share: 0.25, blurb: 'A quarter of the bowl, for taste and hydration.' }
    ],
    // First band whose maxKg is at or above the pet's weight wins. null means no upper limit.
    recommend: [
      { maxKg: 10, plan: 'full' },
      { maxKg: 30, plan: 'half' },
      { maxKg: null, plan: 'topper' }
    ]
  };

  /* Breed list and typical adult weights. Placeholder table: source not chosen yet. */
  function b(id, name, typical, min, max) { return { id: id, name: name, typical: typical, min: min, max: max }; }
  var BREEDS = {
    dog: [
      b('indie', 'Indie', 20, 12, 30), b('mixed', 'Mixed breed', 18, null, null),
      b('labrador', 'Labrador', 30, 25, 36), b('golden-retriever', 'Golden Retriever', 30, 25, 34),
      b('german-shepherd', 'German Shepherd', 32, 22, 40), b('beagle', 'Beagle', 11, 9, 14),
      b('shih-tzu', 'Shih Tzu', 6, 4, 8), b('pomeranian', 'Pomeranian', 2.5, 1.8, 3.5),
      b('pug', 'Pug', 7.5, 6, 9), b('husky', 'Husky', 22, 16, 27),
      b('rottweiler', 'Rottweiler', 45, 35, 60), b('cocker-spaniel', 'Cocker Spaniel', 13, 11, 15),
      b('dachshund', 'Dachshund', 9, 7, 14), b('doberman', 'Doberman', 35, 27, 45),
      b('boxer', 'Boxer', 29, 25, 32), b('great-dane', 'Great Dane', 60, 45, 80),
      b('lhasa-apso', 'Lhasa Apso', 6.5, 5, 8), b('chihuahua', 'Chihuahua', 2.2, 1.5, 3),
      b('unknown', 'Not sure', 15, null, null)
    ],
    cat: [
      b('indie', 'Indie', 4, 3, 5), b('mixed', 'Mixed breed', 4, null, null),
      b('persian', 'Persian', 4.5, 3, 6), b('siamese', 'Siamese', 4, 3, 5),
      b('maine-coon', 'Maine Coon', 6.5, 4.5, 9), b('bengal', 'Bengal', 5, 3.5, 7),
      b('british-shorthair', 'British Shorthair', 5.5, 4, 8), b('himalayan', 'Himalayan', 4.5, 3, 6),
      b('ragdoll', 'Ragdoll', 6, 4.5, 9), b('unknown', 'Not sure', 4, null, null)
    ]
  };
  var SPECIES_BAND = { dog: { min: 1, max: 90 }, cat: { min: 1, max: 12 } };
  var QUICK_BREEDS = ['indie', 'mixed', 'unknown'];

  /* Launch catalogue, trimmed from the website v1 prototype. allergens use the same keys as pet.avoid. */
  function p(id, cat, sp, name, tag, stage, goals, kcal, sizes, color, rating, allergens, trial) {
    return { id: id, cat: cat, sp: sp, name: name, tag: tag, stage: stage, goals: goals, kcal: kcal, sizes: sizes, color: color, rating: rating, allergens: allergens, trial: !!trial };
  }
  var CATALOGUE = [
    p('f1', 'fresh', 'dog', 'Classic Chicken, Rice & Pumpkin', 'Everyday adult', ['adult'], ['energy'], 130, [['250 g', 250, 159], ['500 g', 500, 299], ['1 kg', 1000, 579]], '#F2B84B', 4.7, ['chicken']),
    p('f2', 'fresh', 'dog', 'Coastal Sardine & Sweet Potato', 'Chicken-free · Joints', ['adult', 'senior'], ['joints', 'coat'], 125, [['250 g', 250, 169], ['500 g', 500, 325], ['1 kg', 1000, 629]], '#6FB5D8', 4.8, ['fish']),
    p('f3', 'fresh', 'dog', 'Puppy Growth Bowl: Chicken, Egg & Rice', 'Puppy · Small and medium', ['puppy'], ['energy'], 145, [['250 g', 250, 169], ['500 g', 500, 325], ['1 kg', 1000, 629]], '#F7D56A', 4.9, ['chicken', 'egg']),
    p('f4', 'fresh', 'dog', 'Senior Soft Bowl: Chicken, Fish & Pumpkin', 'Senior · Soft texture', ['senior'], ['joints', 'weight'], 115, [['250 g', 250, 169], ['500 g', 500, 325], ['1 kg', 1000, 629]], '#C9B8E8', 4.6, ['chicken', 'fish']),
    p('f5', 'fresh', 'dog', 'Gentle Bowl: Chicken & Rice Congee', 'Sensitive tummy · Low fat', ['adult', 'senior'], ['tummy'], 105, [['250 g', 250, 179], ['500 g', 500, 349], ['1 kg', 1000, 679]], '#E8D58A', 4.7, ['chicken']),
    p('f6', 'fresh', 'dog', 'Starter Week: 7 fresh bowls', 'Trial pack', ['puppy', 'adult', 'senior'], [], 130, [['7 × 250 g', 1750, 499]], '#D9A441', 4.8, ['chicken', 'fish'], true),
    p('z1', 'frozen', 'dog', 'Goat & Ragi Bowl (frozen)', 'Chicken-free', ['adult'], ['energy'], 135, [['1 kg', 1000, 599], ['2 kg', 2000, 1149]], '#B96B4A', 4.6, []),
    p('z2', 'frozen', 'dog', 'Trail Bowl: Lamb, Chicken & Sweet Potato (frozen)', 'High energy', ['adult'], ['energy'], 150, [['1 kg', 1000, 649], ['2 kg', 2000, 1249]], '#C98A4B', 4.7, ['chicken']),
    p('z3', 'frozen', 'cat', 'Chicken & Liver Cat Meal (frozen)', 'Cat · Adult', ['adult', 'senior'], ['coat'], 140, [['500 g', 500, 349], ['1 kg', 1000, 649]], '#F2B84B', 4.5, ['chicken']),
    p('k1', 'packaged', 'dog', 'Chicken & Rice Kibble', 'Dry · Adult', ['adult'], ['energy'], 360, [['3 kg', 3000, 1299], ['10 kg', 10000, 3699]], '#8DBF6A', 4.4, ['chicken']),
    p('k2', 'packaged', 'dog', 'Lamb & Pumpkin Wet Pouch ×6', 'Pouch · Chicken-free', ['adult', 'senior'], ['tummy'], 95, [['6 × 100 g', 600, 399], ['12 × 100 g', 1200, 749]], '#E07A5F', 4.5, []),
    p('k3', 'packaged', 'cat', 'Tuna & Pumpkin Wet Food ×6', 'Cat · Pouch', ['adult', 'senior'], ['coat'], 85, [['6 × 85 g', 510, 359], ['12 × 85 g', 1020, 679]], '#6FB5D8', 4.6, ['fish']),
    p('k4', 'packaged', 'cat', 'Chicken Pâté for Cats ×6', 'Cat · Pâté', ['kitten', 'adult'], ['energy'], 110, [['6 × 85 g', 510, 379], ['12 × 85 g', 1020, 719]], '#F7D56A', 4.4, ['chicken', 'egg']),
    p('t1', 'treats', 'dog', 'Chicken Bone Broth Topper', 'Topper · Hydration', ['puppy', 'adult', 'senior'], ['tummy', 'joints'], 12, [['200 ml', 200, 99], ['500 ml', 500, 219]], '#E3C79A', 4.8, ['chicken']),
    p('t2', 'treats', 'dog', 'Peanut Butter Oat Biscuits', 'Training treat', ['puppy', 'adult', 'senior'], [], 380, [['150 g', 150, 149], ['400 g', 400, 329]], '#C98A4B', 4.7, ['egg']),
    p('t3', 'treats', 'dog', 'Hip & Joint Soft Chews', 'Glucosamine', ['adult', 'senior'], ['joints'], 300, [['30 chews', 150, 449], ['60 chews', 300, 829]], '#8DBF6A', 4.6, ['chicken']),
    p('t4', 'treats', 'cat', 'Freeze-dried Chicken Bites (cat)', 'Cat · Single ingredient', ['kitten', 'adult', 'senior'], [], 390, [['40 g', 40, 199], ['100 g', 100, 399]], '#F2B84B', 4.9, ['chicken'])
  ];

  /* ------------------------------------------------------------------ *
   * Field registry. A step lists field ids; the screen engine renders by `type`.
   * target/key say where the answer is stored. `use` records why the field exists.
   * Copy tokens: {pet} {Pet} {pets} {Pets} {species} {Species}
   * ------------------------------------------------------------------ */
  var FIELDS = {
    ownerName: { target: 'owner', key: 'name', type: 'text', label: 'Your name', placeholder: 'e.g. Priya', required: true, autocomplete: 'given-name', use: 'greeting, delivery' },
    area: {
      target: 'owner', key: 'area', type: 'single', label: 'Where should the chilled box come?', required: true,
      options: CONFIG.areas.map(function (a) { return { value: a, label: a }; }).concat([{ value: CONFIG.areaOther, label: 'Somewhere else' }]),
      help: 'Bengaluru only for now. Tuesday and Saturday slots.', use: 'serviceability, slots'
    },
    whatsappOptIn: { target: 'owner', key: 'whatsappOptIn', type: 'toggle', label: 'Updates on WhatsApp', help: 'Delivery alerts and the 7-day switching guide.', requiresAccount: true, use: 'retention messaging consent' },
    species: { target: 'pet', key: 'species', type: 'species', label: 'Dog or cat?', required: true, options: [{ value: 'dog', label: 'Dog' }, { value: 'cat', label: 'Cat' }], use: 'catalogue, formulas' },
    petName: { target: 'pet', key: 'name', type: 'text', label: "{Species}'s name", placeholderBySpecies: { dog: 'e.g. Bruno', cat: 'e.g. Mishti' }, required: true, use: 'copy everywhere' },
    breed: { target: 'pet', key: 'breed', type: 'breed', label: 'Breed', optional: true, use: 'size band, typical weight hint' },
    lifeStage: {
      target: 'pet', key: 'lifeStage', type: 'single', label: 'Age', required: true,
      optionsBySpecies: {
        dog: [{ value: 'puppy', label: 'Puppy', sub: 'under 1 yr' }, { value: 'adult', label: 'Adult', sub: '1 to 7 yrs' }, { value: 'senior', label: 'Senior', sub: '7 yrs plus' }],
        cat: [{ value: 'kitten', label: 'Kitten', sub: 'under 1 yr' }, { value: 'adult', label: 'Adult', sub: '1 to 7 yrs' }, { value: 'senior', label: 'Senior', sub: '7 yrs plus' }]
      },
      use: 'calorie factor, recipe fit'
    },
    weightKg: { target: 'pet', key: 'weightKg', type: 'weight', label: 'Weight', required: true, use: 'calories, grams, price per day' },
    avoid: {
      target: 'pet', key: 'avoid', type: 'multi', label: 'Any food {pet} can’t have?', noneLabel: 'None', otherValue: 'other',
      options: [{ value: 'chicken', label: 'Chicken' }, { value: 'fish', label: 'Fish' }, { value: 'egg', label: 'Egg' }, { value: 'beef', label: 'Beef' }, { value: 'dairy', label: 'Dairy' }, { value: 'wheat', label: 'Wheat' }, { value: 'other', label: 'Other' }],
      use: 'hides products by allergen'
    },
    goals: {
      target: 'pet', key: 'goals', type: 'multi', label: 'What would you like to work on?',
      options: [{ value: 'energy', label: 'Energy' }, { value: 'joints', label: 'Joints' }, { value: 'coat', label: 'Skin and coat' }, { value: 'tummy', label: 'Sensitive tummy' }, { value: 'weight', label: 'Weight' }],
      use: 'ranks recommendations'
    },
    currentFood: {
      target: 'pet', key: 'currentFood', type: 'multi', label: 'What does {pet} eat today?',
      options: [{ value: 'kibble', label: 'Dry kibble' }, { value: 'home', label: 'Home-cooked' }, { value: 'fresh', label: 'Fresh or raw' }, { value: 'wet', label: 'Wet food' }],
      use: 'switching guide, plan suggestion'
    },
    /* Phase 2 preview fields */
    bodyShape: {
      target: 'pet', key: 'bodyShape', type: 'pictures', label: 'Looking from above, {pet} is',
      options: [{ value: 'lean', label: 'Lean', sub: 'Ribs and hips easy to see.' }, { value: 'ideal', label: 'Just right', sub: 'A visible waist, ribs easy to feel.' }, { value: 'chubby', label: 'Chubby', sub: 'No waist, ribs hard to feel.' }],
      use: 'calorie adjustment'
    },
    activity: {
      target: 'pet', key: 'activity', type: 'single', label: 'Daily activity',
      options: [{ value: 'low', label: 'Easygoing', sub: 'under 30 min' }, { value: 'medium', label: 'Active', sub: '30 to 90 min' }, { value: 'high', label: 'Athlete', sub: '90 min plus' }],
      use: 'calorie factor'
    }
  };

  /* Steps and flows. A flow is an ordered list of step ids: adding a step is a config change. */
  var STEPS = {
    parent: { id: 'parent', title: 'You', heading: 'First, a little about you.', sub: 'Just a name and an area today. Your pet is next, and the plan and price come at the end.', fields: ['ownerName', 'area', 'whatsappOptIn'], skippable: false },
    pet: { id: 'pet', title: 'Your pet', heading: 'Tell us about {pet}.', headingEmpty: 'Who are we cooking for?', sub: 'Weight and age set the portions. Breed only helps us suggest a weight.', fields: ['species', 'petName', 'breed', 'lifeStage', 'weightKg'], skippable: false },
    'food-health': { id: 'food-health', title: 'Food and health', heading: 'Anything {pet} should avoid?', sub: 'We hide food with those ingredients everywhere in the app.', fields: ['avoid', 'goals', 'currentFood'], skippable: true, cta: 'Show {pets} plan and price' },
    build: { id: 'build', title: 'Build', heading: '{Pets} build', sub: 'This fine-tunes the portions.', fields: ['bodyShape', 'activity'], skippable: true, appliesTo: ['dog'], phase: 2 }
  };
  var FLOWS = {
    v1: { id: 'v1', version: 'v1.0', label: 'v1: three steps', steps: ['parent', 'pet', 'food-health'] },
    'v1-build': { id: 'v1-build', version: 'v1.1-preview', label: 'v1 plus a phase 2 step', steps: ['parent', 'pet', 'build', 'food-health'] }
  };

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */
  function roundTo(n, step) { return Math.round(n / step) * step; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

  function fill(text, pet) {
    var name = pet && pet.name && pet.name.trim();
    var sp = (pet && pet.species) || 'pet';
    return String(text)
      .replace(/\{Pets\}/g, name ? name + '’s' : 'Your pet’s')
      .replace(/\{pets\}/g, name ? name + '’s' : 'your pet’s')
      .replace(/\{Pet\}/g, name || 'Your pet')
      .replace(/\{pet\}/g, name || 'your pet')
      .replace(/\{Species\}/g, cap(sp))
      .replace(/\{species\}/g, sp);
  }

  function newOwner(whatsappDefault) {
    return { id: 'own_' + Math.random().toString(36).slice(2, 10), mobile: '', name: '', area: '', whatsappOptIn: !!whatsappDefault, whatsappOptInAt: null, waitlist: null, onboarding: { status: 'not_started', lastStep: null, startedAt: null, completedAt: null, flowVersion: null, done: [], skipped: [] } };
  }
  function newPet(ownerId) {
    return { id: 'pet_' + Math.random().toString(36).slice(2, 10), ownerId: ownerId, species: 'dog', name: '', breed: '', lifeStage: '', weightKg: null, weightIsEstimate: false, avoid: [], avoidNone: false, avoidOther: '', goals: [], currentFood: [], planChoice: null };
  }

  /* ---------- Mobile number ---------- */
  function normalizeMobile(raw) { return String(raw || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').slice(0, 10); }
  function validateMobile(raw) {
    var d = normalizeMobile(raw);
    if (d.length !== 10) return { code: 'mobile_length', message: 'Enter a 10-digit mobile number.' };
    if (!/^[6-9]/.test(d)) return { code: 'mobile_prefix', message: 'Indian mobile numbers start with 6, 7, 8 or 9.' };
    return null;
  }
  function toE164(digits) { return '+91' + digits; }

  /* ---------- Breeds and weight ---------- */
  function breedInfo(species, breed) {
    if (!breed) return null;
    var q = String(breed).trim().toLowerCase();
    var list = BREEDS[species] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === q || list[i].name.toLowerCase() === q) return list[i];
    return null;
  }
  function breedLabel(species, breed) { var i = breedInfo(species, breed); return i ? i.name : (breed || ''); }
  function searchBreeds(species, query) {
    var q = String(query || '').trim().toLowerCase();
    var list = BREEDS[species] || [];
    if (!q) return list.slice();
    return list.filter(function (x) { return x.name.toLowerCase().indexOf(q) !== -1; });
  }
  function isYoung(pet) { return pet.lifeStage === 'puppy' || pet.lifeStage === 'kitten'; }

  /** Breed-typical weight for the "Not sure" path. Always flagged as an estimate by the caller. */
  function estimateWeightKg(pet, config) {
    config = config || CONFIG;
    var info = breedInfo(pet.species, pet.breed) || breedInfo(pet.species, 'unknown');
    var kg = info.typical * (isYoung(pet) ? config.weight.youngShareOfAdult : 1);
    return Math.round(kg * 10) / 10;
  }
  function parseWeight(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(',', '.');
    if (!s) return null;
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  }
  /** Returns null when the weight looks plausible, otherwise what to ask the owner to confirm. */
  function weightPlausibility(pet, config) {
    config = config || CONFIG;
    if (pet.weightIsEstimate || typeof pet.weightKg !== 'number') return null;
    var info = breedInfo(pet.species, pet.breed);
    var band = info && info.min != null ? { min: info.min, max: info.max, name: info.name } : { min: SPECIES_BAND[pet.species].min, max: SPECIES_BAND[pet.species].max, name: null };
    var low = isYoung(pet) ? 0 : band.min * (band.name ? config.weight.plausibleLow : 1);
    var high = band.max * (band.name ? config.weight.plausibleHigh : 1);
    if (pet.weightKg >= low && pet.weightKg <= high) return null;
    return { kg: pet.weightKg, typicalMin: band.min, typicalMax: band.max, breedName: band.name, direction: pet.weightKg < low ? 'low' : 'high' };
  }

  /* ---------- Calories (section 8 of the brief) ---------- */
  function rer(weightKg, config) { config = config || CONFIG; return config.calorie.rerCoefficient * Math.pow(weightKg, config.calorie.rerExponent); }
  /** Exact daily kcal, or null until weight and life stage are known. */
  function dailyKcal(pet, config) {
    config = config || CONFIG;
    var f = config.calorie.lifeStageFactor[pet.lifeStage];
    if (typeof pet.weightKg !== 'number' || !(pet.weightKg > 0) || !f) return null;
    var shape = config.calorie.bodyShapeFactor[pet.bodyShape] || 1;
    var act = config.calorie.activityFactor[pet.activity] || 1;
    return rer(pet.weightKg, config) * f * shape * act;
  }
  function gramsPerDay(kcal, kcalPer100g) { return kcal / (kcalPer100g / 100); }
  function displayKcal(kcal, config) { config = config || CONFIG; return roundTo(kcal, config.calorie.roundKcalTo); }
  function displayGrams(g, config) { config = config || CONFIG; return Math.max(config.calorie.roundGramsTo, roundTo(g, config.calorie.roundGramsTo)); }

  /* ---------- Personalisation: the one function the rest of the app calls ---------- */
  function suits(product, pet) {
    if (product.sp !== pet.species) return false;
    if (pet.lifeStage && product.stage.indexOf(pet.lifeStage) === -1) return false;
    return !product.allergens.some(function (a) { return (pet.avoid || []).indexOf(a) !== -1; });
  }
  /**
   * pickedFor(pet, catalogue, opts) -> { picks, hidden }
   *   picks:  products for this pet's species and life stage with none of pet.avoid, best match first
   *           (life-stage fit is a filter; fresh food and each matching goal rank higher). Drives "Picked for <pet>".
   *   hidden: [{ product, allergens }] for products removed only because of pet.avoid. Drives the allergen filter
   *           and the "hidden for <pet>" disclosure.
   * Compares product.allergens with pet.avoid directly, so both must use the same keys.
   */
  function pickedFor(pet, catalogue, opts) {
    catalogue = catalogue || CATALOGUE;
    var limit = opts && opts.limit;
    var avoid = pet.avoid || [];
    var inScope = catalogue.filter(function (x) { return x.sp === pet.species && !x.trial && (!pet.lifeStage || x.stage.indexOf(pet.lifeStage) !== -1); });
    var hidden = [], picks = [];
    inScope.forEach(function (x) {
      var hit = x.allergens.filter(function (a) { return avoid.indexOf(a) !== -1; });
      if (hit.length) hidden.push({ product: x, allergens: hit }); else picks.push(x);
    });
    function score(x) {
      var s = x.rating;
      if (x.cat === 'fresh') s += 1;
      x.goals.forEach(function (g) { if ((pet.goals || []).indexOf(g) !== -1) s += 1.5; });
      return s;
    }
    picks.sort(function (a, c) { return score(c) - score(a); });
    return { picks: limit ? picks.slice(0, limit) : picks, hidden: hidden };
  }

  /* ---------- Plan reveal ---------- */
  function recommendedPlanKey(weightKg, config) {
    config = config || CONFIG;
    for (var i = 0; i < config.recommend.length; i++) {
      var band = config.recommend[i];
      if (band.maxKg == null || weightKg <= band.maxKg) return band.plan;
    }
    return 'half';
  }
  /**
   * Everything the plan reveal shows. Returns null until calories can be worked out.
   * hasFreshPlan is false for cats (no fresh recipes yet) and for dogs no meal on the menu suits.
   */
  function buildPlan(pet, catalogue, config) {
    config = config || CONFIG; catalogue = catalogue || CATALOGUE;
    var kcal = dailyKcal(pet, config);
    if (kcal == null) return null;
    var res = pickedFor(pet, catalogue);
    var meals = res.picks.filter(function (x) { return x.cat !== 'treats'; });
    var lead = pet.species === 'dog' ? (meals.filter(function (x) { return x.cat === 'fresh'; })[0] || meals.filter(function (x) { return x.cat === 'frozen'; })[0] || null) : null;
    var out = {
      kcalExact: kcal, kcal: displayKcal(kcal, config), weightKg: pet.weightKg, weightIsEstimate: !!pet.weightIsEstimate,
      hasFreshPlan: !!lead, lead: lead, options: [], recommended: null, picks: res.picks, hidden: res.hidden,
      suggestions: res.picks.slice(0, 4).map(function (x) { return { product: x, grams: x.cat === 'treats' ? null : displayGrams(gramsPerDay(kcal, x.kcal), config) }; }),
      starterWeek: null
    };
    if (lead) {
      var gramsExact = gramsPerDay(kcal, lead.kcal);
      var big = lead.sizes[lead.sizes.length - 1];
      var rate = lead.cat === 'fresh' ? config.pricing.freshPer100g : big[2] / big[1] * 100;
      out.gramsExact = gramsExact; out.grams = displayGrams(gramsExact, config); out.ratePer100g = rate;
      out.options = config.plans.map(function (pl) {
        var perDay = gramsExact * pl.share * rate / 100;
        return { key: pl.key, label: pl.label, blurb: pl.blurb, share: pl.share, gramsExact: gramsExact * pl.share, grams: displayGrams(gramsExact * pl.share, config), perDay: Math.round(perDay), perMonth: roundTo(perDay * config.pricing.daysPerMonth, 10) };
      });
      out.recommended = recommendedPlanKey(pet.weightKg, config);
      var starter = catalogue.filter(function (x) { return x.id === config.pricing.starterWeekProductId; })[0];
      if (starter && starter.sp === pet.species && !starter.allergens.some(function (a) { return (pet.avoid || []).indexOf(a) !== -1; })) out.starterWeek = { product: starter, price: config.pricing.starterWeek };
    }
    return out;
  }

  /* ---------- Multi-select with a "None" chip ---------- */
  /** Choosing None clears the other chips; choosing any other chip clears None. */
  function toggleChoice(state, value) {
    var values = (state.values || []).slice();
    if (value === 'none') return { values: [], none: !state.none };
    var i = values.indexOf(value);
    if (i === -1) values.push(value); else values.splice(i, 1);
    return { values: values, none: false };
  }

  /* ---------- Flow engine ---------- */
  function stepsFor(flowId, pet) {
    var flow = FLOWS[flowId] || FLOWS[CONFIG.flowDefault];
    return flow.steps.map(function (id) { return STEPS[id]; }).filter(function (s) { return !s.appliesTo || !pet || s.appliesTo.indexOf(pet.species) !== -1; });
  }
  function fieldsFor(step, ctx) {
    return step.fields.filter(function (id) { return !(FIELDS[id].requiresAccount && ctx && ctx.guest); });
  }
  function firstIncompleteStep(steps, onboarding) {
    var seen = (onboarding.done || []).concat(onboarding.skipped || []);
    for (var i = 0; i < steps.length; i++) if (seen.indexOf(steps[i].id) === -1) return steps[i];
    return null;
  }
  /** Skipping stores empty arrays, never nulls, so the plan reveal still works. */
  function applySkip(step, profile) {
    step.fields.forEach(function (id) {
      var f = FIELDS[id], obj = profile[f.target];
      if (f.type === 'multi') { obj[f.key] = []; if (f.noneLabel) obj[f.key + 'None'] = false; if (f.otherValue) obj[f.key + 'Other'] = ''; }
    });
  }

  /* ---------- Validation: returns null or { code, message }. Codes go to analytics, values never do. ---------- */
  function validateField(id, profile, ctx) {
    var f = FIELDS[id], obj = profile[f.target], v = obj[f.key], pet = profile.pet, config = (ctx && ctx.config) || CONFIG;
    switch (id) {
      case 'ownerName': return String(v || '').trim() ? null : { code: 'required', message: 'Enter your name.' };
      case 'area': return v ? null : { code: 'required', message: 'Choose your area.' };
      case 'species': return v === 'dog' || v === 'cat' ? null : { code: 'required', message: 'Choose dog or cat.' };
      case 'petName': return String(v || '').trim() ? null : { code: 'required', message: 'Enter your ' + (pet.species || 'pet') + '’s name.' };
      case 'lifeStage': return v ? null : { code: 'required', message: 'Choose an age band.' };
      case 'weightKg': {
        if (pet.weightIsEstimate) return null;
        var parsed = ctx && ctx.weightRaw != null ? parseWeight(ctx.weightRaw) : v;
        if (parsed == null) return { code: 'required', message: 'Enter a weight, or choose Not sure.' };
        if (isNaN(parsed)) return { code: 'not_a_number', message: 'Use numbers only, for example 28 or 4.5.' };
        if (parsed < config.weight.minKg || parsed > config.weight.maxKg) return { code: 'out_of_range', message: 'Enter a weight between ' + config.weight.minKg + ' and ' + config.weight.maxKg + ' kg.' };
        return null;
      }
      default: return null;
    }
  }
  function validateStep(step, profile, ctx) {
    var errors = {};
    fieldsFor(step, ctx).forEach(function (id) { var e = validateField(id, profile, ctx); if (e) errors[id] = e; });
    return errors;
  }

  return {
    CONFIG: CONFIG, BREEDS: BREEDS, QUICK_BREEDS: QUICK_BREEDS, CATALOGUE: CATALOGUE, FIELDS: FIELDS, STEPS: STEPS, FLOWS: FLOWS,
    roundTo: roundTo, cap: cap, fill: fill, newOwner: newOwner, newPet: newPet,
    normalizeMobile: normalizeMobile, validateMobile: validateMobile, toE164: toE164,
    breedInfo: breedInfo, breedLabel: breedLabel, searchBreeds: searchBreeds, isYoung: isYoung,
    estimateWeightKg: estimateWeightKg, parseWeight: parseWeight, weightPlausibility: weightPlausibility,
    rer: rer, dailyKcal: dailyKcal, gramsPerDay: gramsPerDay, displayKcal: displayKcal, displayGrams: displayGrams,
    suits: suits, pickedFor: pickedFor, recommendedPlanKey: recommendedPlanKey, buildPlan: buildPlan,
    toggleChoice: toggleChoice, stepsFor: stepsFor, fieldsFor: fieldsFor, firstIncompleteStep: firstIncompleteStep, applySkip: applySkip,
    validateField: validateField, validateStep: validateStep
  };
});
