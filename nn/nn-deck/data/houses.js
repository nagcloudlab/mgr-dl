/* NN.data — the ONE source of truth for the course's case study and worked examples.
   Every slide and test reads numbers from here; nothing is re-typed in chapter files. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};

  /** Ravi's five sales. SYNTHETIC, NOISE-FREE teaching data: price = 2 × size + 10 exactly.
      Use only for linear introductory chapters. Nonlinear chapters get their own datasets. */
  const houses5 = {
    id: 'houses-5',
    title: "Ravi's five sales",
    synthetic: true,
    noiseFree: true,
    note: 'Synthetic, noise-free teaching data. Real house prices are noisy and depend on many features.',
    feature: { key: 'size', name: 'House size', unit: '100 sq. ft.', symbol: 'x', example: '5 = 500 sq. ft.' },
    target: { key: 'price', name: 'Price', unit: '₹ lakh', symbol: 'y', example: '20 = ₹20,00,000' },
    rows: [{ size: 5, price: 20 }, { size: 10, price: 30 }, { size: 15, price: 40 }, { size: 20, price: 50 }, { size: 25, price: 60 }],
    trueRule: { w: 2, b: 10 },          // the rule that generated the data
    initial: { w: 1, b: 0 },            // default starting knobs in Chapter 01
    customer: { size: 12 },             // the unseen house in Chapter 01 (2·12 + 10 = 34)
    plot: { x: [0, 30], y: [0, 70], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 10, 20, 30, 40, 50, 60, 70] },
  };
  houses5.X = houses5.rows.map((r) => r.size);
  houses5.Y = houses5.rows.map((r) => r.price);

  /** Deterministic worked examples, shared by slides and tests. */
  const examples = {
    // knowledge check: predict before reveal
    neuronCheck: { x: 5, w: 2, b: 3 },                       // 13
    // neuron build-up (Ch 06–09 samples): house #2
    neuronBuild: { x: 10, w: 2, b: 10, act: 'relu' },        // 20 → 30 → 30
    // two-input neuron / dot product (Ch 10–12): size and bedrooms
    twoInput: {
      features: [{ name: 'Size', unit: '100 sq. ft.', symbol: 'x₁' }, { name: 'Bedrooms', unit: 'count', symbol: 'x₂' }],
      x: [12, 3], w: [2, 4], b: 6,                           // 24 + 12 + 6 = 42
    },
    // matrix multiplication (Ch 38): 3 houses × 2 features times 2 inputs × 2 neurons
    matmul: {
      X: [[5, 1], [10, 2], [15, 3]], rowNames: ['House A', 'House B', 'House C'], colNames: ['size', 'bedrooms'],
      W: [[2, 1], [4, 3]], neuronNames: ['n₁', 'n₂'],
    },
    // gradient descent on a simple loss (Ch 21–23): L(w) = (w − 3)²
    gd1d: { w0: -2, lr: 0.1, target: 3, rates: [0.01, 0.1, 0.5, 1.0] },
    // 2-2-1 network used for forward propagation AND backpropagation (Ch 43, 52)
    // Inputs are scaled: x1 = size in 1,000 sq. ft. (house #2 → 1.0), x2 = bedrooms (2);
    // target y = price in ₹10 lakh (₹30 lakh → 3.0). Hidden: ReLU. Output: linear.
    net221: {
      x: [1.0, 2.0], y: [3.0], lr: 0.05,
      inputNames: ['x₁ size (1,000 sq. ft.)', 'x₂ bedrooms'],
      net: {
        layers: [
          { W: [[0.5, -0.2], [0.3, 0.4]], b: [0.1, 0.0], act: 'relu' },
          { W: [[0.7], [0.6]], b: [0.2], act: 'identity' },
        ],
      },
    },
  };

  NN.data = { houses5, examples };
  if (typeof module !== 'undefined' && module.exports) module.exports = NN.data;
})(typeof window !== 'undefined' ? window : globalThis);
