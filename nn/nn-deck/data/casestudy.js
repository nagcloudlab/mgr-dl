/* NN.caseStudy — Ravi's house-price case study, in seven stages (§15).
   EVERY dataset here is SYNTHETIC: generated from a stated rule plus seeded noise, so every slide,
   test and trainer sees exactly the same numbers on every machine. Never present these as real prices.

   Stage 1  linear            one feature, exact rule (Chapter 01's five sales)
   Stage 2  noise             one feature, same rule + measurement noise
   Stage 3  multiple features size, bedrooms, age
   Stage 4  nonlinear         price falls off with distance to the city centre (a curve, not a line)
   Stage 5  interactions      a premium area changes the price PER unit of size (effect of size depends on area)
   Stage 6  train/val/test    the stage-3 population split 60 / 20 / 20 by a seeded shuffle
   Stage 7  overfitting       few noisy training points from a curve + a separate validation set

   Units: size in 100 sq. ft., distance in km, age in years, price in ₹ lakh.            */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};

  /** mulberry32: small, fast, deterministic PRNG. Same seed → same sequence everywhere. */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return {
      uniform: (lo, hi) => lo + (hi - lo) * next(),
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      /** standard normal via Box–Muller */
      normal: (sd = 1) => { let u = 0; while (u === 0) u = next(); return sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next()); },
      shuffle: (arr) => { const a2 = arr.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; },
    };
  }
  const r1 = (v) => Math.round(v * 10) / 10;      // one decimal: readable on a slide, exact in tests

  const FEATURES = {
    size: { key: 'size', name: 'House size', unit: '100 sq. ft.', symbol: 'x' },
    bedrooms: { key: 'bedrooms', name: 'Bedrooms', unit: 'count', symbol: 'x₂' },
    age: { key: 'age', name: 'Age', unit: 'years', symbol: 'x₃' },
    distance: { key: 'distance', name: 'Distance to centre', unit: 'km', symbol: 'd' },
    premium: { key: 'premium', name: 'Premium area', unit: '0 = no, 1 = yes', symbol: 'p' },
  };
  const TARGET = { key: 'price', name: 'Price', unit: '₹ lakh', symbol: 'y' };
  const make = (o) => Object.assign({ synthetic: true, target: TARGET, label: 'Synthetic teaching data — generated from the rule shown, not real prices.' }, o);

  /* Stage 1 — linear, exact */
  const stage1 = make({
    id: 'cs1-linear', stage: 1, title: 'Stage 1 · A perfect line', seed: null, noise: 0,
    features: [FEATURES.size], rule: 'price = 2 × size + 10 (exact)', truth: { w: 2, b: 10 },
    rows: [5, 10, 15, 20, 25].map((size) => ({ size, price: 2 * size + 10 })),
  });

  /* Stage 2 — same rule + noise */
  const stage2 = (() => {
    const R = rng(2024);
    const rows = Array.from({ length: 20 }, () => { const size = r1(R.uniform(4, 30)); return { size, price: r1(2 * size + 10 + R.normal(4)) }; });
    return make({ id: 'cs2-noise', stage: 2, title: 'Stage 2 · Real sales are noisy', seed: 2024, noise: 4, features: [FEATURES.size], rule: 'price = 2 × size + 10 + noise (σ = 4)', truth: { w: 2, b: 10 }, rows });
  })();

  /* Stage 3 — several features */
  const rule3 = (h) => 1.6 * h.size + 4 * h.bedrooms - 0.3 * h.age + 12;
  const population3 = (n, seed) => {
    const R = rng(seed);
    return Array.from({ length: n }, () => {
      const size = r1(R.uniform(5, 30)), bedrooms = Math.max(1, Math.min(5, Math.round(size / 7 + R.normal(0.6)))), age = R.int(0, 40);
      const h = { size, bedrooms, age }; h.price = r1(rule3(h) + R.normal(3)); return h;
    });
  };
  const stage3 = make({
    id: 'cs3-features', stage: 3, title: 'Stage 3 · More than one feature', seed: 3031, noise: 3,
    features: [FEATURES.size, FEATURES.bedrooms, FEATURES.age], rule: 'price = 1.6 × size + 4 × bedrooms − 0.3 × age + 12 + noise (σ = 3)',
    truth: { w: [1.6, 4, -0.3], b: 12 }, rows: population3(30, 3031),
  });

  /* Stage 4 — nonlinear: a curve no straight line can follow */
  const rule4 = (d) => 15 + 80 * Math.exp(-d / 6);
  const stage4 = (() => {
    const R = rng(4049);
    const rows = Array.from({ length: 30 }, () => { const distance = r1(R.uniform(0, 25)); return { distance, price: r1(rule4(distance) + R.normal(3)) }; }).sort((a, b) => a.distance - b.distance);
    return make({ id: 'cs4-nonlinear', stage: 4, title: 'Stage 4 · When a line is not enough', seed: 4049, noise: 3, features: [FEATURES.distance], rule: 'price = 15 + 80 · e^(−distance / 6) + noise (σ = 3)', truthFn: rule4, rows });
  })();

  /* Stage 5 — interaction: the value of size depends on the area */
  const rule5 = (h) => (1.5 + 1.2 * h.premium) * h.size + 10;
  const stage5 = (() => {
    const R = rng(5051);
    const rows = Array.from({ length: 30 }, (_, i) => { const premium = i % 2, size = r1(R.uniform(5, 28)); const h = { size, premium }; h.price = r1(rule5(h) + R.normal(3)); return h; });
    return make({ id: 'cs5-interaction', stage: 5, title: 'Stage 5 · Features that interact', seed: 5051, noise: 3, features: [FEATURES.size, FEATURES.premium], rule: 'price = (1.5 + 1.2 × premium) × size + 10 + noise (σ = 3)', truthFn: rule5, rows });
  })();

  /* Stage 6 — one population, three disjoint sets */
  const stage6 = (() => {
    const all = population3(60, 6067).map((h, i) => Object.assign({ id: i + 1 }, h));
    const order = rng(6068).shuffle(all);
    const split = { train: order.slice(0, 36), validation: order.slice(36, 48), test: order.slice(48) };
    return make({
      id: 'cs6-split', stage: 6, title: 'Stage 6 · Training, validation and test', seed: 6067, noise: 3,
      features: [FEATURES.size, FEATURES.bedrooms, FEATURES.age], rule: 'same rule as stage 3', truth: stage3.truth,
      rows: all, split, splitNote: '60 houses shuffled with seed 6068: 36 train (60%), 12 validation (20%), 12 test (20%). The test set is opened once, at the end.',
    });
  })();

  /* Stage 7 — overfitting: few noisy points from a gentle curve */
  const rule7 = (x) => 20 + 2.2 * x - 0.035 * x * x;
  const stage7 = (() => {
    const R = rng(7079);
    const train = Array.from({ length: 10 }, (_, i) => { const size = r1(4 + i * 2.6 + R.uniform(-0.6, 0.6)); return { size, price: r1(rule7(size) + R.normal(4)) }; });
    const validation = Array.from({ length: 10 }, () => { const size = r1(R.uniform(4, 28)); return { size, price: r1(rule7(size) + R.normal(4)) }; }).sort((a, b) => a.size - b.size);
    return make({ id: 'cs7-overfit', stage: 7, title: 'Stage 7 · Memorising versus learning', seed: 7079, noise: 4, features: [FEATURES.size], rule: 'price = 20 + 2.2 × size − 0.035 × size² + noise (σ = 4)', truthFn: rule7, rows: train, split: { train, validation } });
  })();

  NN.caseStudy = { rng, stages: [stage1, stage2, stage3, stage4, stage5, stage6, stage7], byId: {}, features: FEATURES };
  NN.caseStudy.stages.forEach((s) => { NN.caseStudy.byId[s.id] = s; });
  if (typeof module !== 'undefined' && module.exports) module.exports = NN.caseStudy;
})(typeof window !== 'undefined' ? window : globalThis);
