/* NN.ex.p06 — worked examples for Part 6 (From neurons to layered networks). The ONE source of numbers for its slides and tests.
   Every result shown on a slide is COMPUTED by NN.* from the inputs below and pinned in tests/part06.test.cjs.
   Orientation (whole course): X is samples × features, W is inputs × neurons, Z = X·W + b (b broadcast to every row).
   Weight index wᵢⱼ: input i → neuron j (row i, column j of W). */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p06 = NN.ex.p06 || {};
  const EX = NN.data && NN.data.examples, CS = NN.caseStudy;

  /* Chapter 36 — Multiple neurons: three neurons read the SAME house (size 12 = 1,200 sq. ft., 3 bedrooms).
     Neuron 1 is the two-input neuron of Part 2 (2·12 + 4·3 + 6 = 42); neurons 2 and 3 weigh the same facts differently. */
  E.ch36 = {
    features: [{ name: 'Size', unit: '100 sq. ft.', sym: 'x_1' }, { name: 'Bedrooms', unit: 'count', sym: 'x_2' }],
    x: EX.twoInput.x.slice(),                               // [12, 3]
    neurons: [
      { name: 'Neuron 1', w: EX.twoInput.w.slice(), b: EX.twoInput.b },   // z = 42
      { name: 'Neuron 2', w: [1, -5], b: 2 },                             // z = −1 → ReLU 0
      { name: 'Neuron 3', w: [0.5, 2], b: -4 },                           // z = 8
    ],
    act: 'relu',
    // knowledge check: a different house through the same three neurons
    check: { x: [10, 2] },                                  // z = [34, 2, 5]
    // calculator ranges
    range: { x1: [1, 30], x2: [1, 6] },
  };

  /* Chapter 37 — Matrices: the three weight vectors become the COLUMNS of W (inputs × neurons). */
  E.ch37 = {
    // W column j = weights of neuron j (from ch36)
    W: [[2, 1, 0.5], [4, -5, 2]],
    b: [6, 2, -4],
    rowNames: ['size x₁', 'bedrooms x₂'], colNames: ['neuron 1', 'neuron 2', 'neuron 3'],
    // a data matrix X: four stage-3 houses × three features (size, bedrooms, age)
    houses: CS.byId['cs3-features'].rows.slice(0, 4).map((r) => ({ size: r.size, bedrooms: r.bedrooms, age: r.age })),
    // matrix addition: one adjustment to every weight (e.g. one training step)
    dW: [[0.5, 0, -0.5], [-1, 1, 0]],
    // knowledge check: 3 features feeding 4 neurons
    check: { inputs: 3, neurons: 4 },
  };
  E.ch37.X = E.ch37.houses.map((h) => [h.size, h.bedrooms, h.age]);

  /* Chapter 38 — Matrix multiplication: the shared example (3 houses × 2 features) · (2 inputs × 2 neurons). */
  E.ch38 = {
    X: EX.matmul.X.map((r) => r.slice()), W: EX.matmul.W.map((r) => r.slice()),
    rowNames: EX.matmul.rowNames.slice(), colNames: EX.matmul.colNames.slice(), neuronNames: EX.matmul.neuronNames.slice(),
    scalar: { k: 2, v: [5, 1] },                             // 2 · [5, 1] = [10, 2]
    // non-commutativity: AB ≠ BA
    A: [[1, 2], [0, 1]], B: [[1, 0], [3, 1]],
    // shape-rule check pairs [rowsA, colsA, rowsB, colsB]
    shapes: [[3, 2, 2, 2], [4, 3, 3, 5], [2, 3, 2, 3], [1, 2, 2, 1]],
    range: [-5, 5],
  };

  /* Chapter 39 — Dense layer: chapter 37's W and b, ReLU; one house, then two houses at once. */
  E.ch39 = {
    x: E.ch36.x.slice(),
    X: [E.ch36.x.slice(), E.ch36.check.x.slice()],          // [[12, 3], [10, 2]]
    layer: { W: E.ch37.W.map((r) => r.slice()), b: E.ch37.b.slice(), act: 'relu' },
  };

  /* Chapter 40 — Architecture: Ravi's networks. */
  E.ch40 = {
    ravi: [3, 4, 1],                    // size, bedrooms, age → 4 hidden → price
    deep: [3, 4, 4, 1],
    xor: [2, 2, 1],
    builder: { inputs: 3, hidden: [4, 0, 0], outputs: 1 },
  };

  /* Chapter 41 — Parameter counting */
  E.ch41 = {
    neuron: { inputs: 3 },                                  // 3 weights + 1 bias = 4
    layer: [3, 4],                                          // 12 + 4 = 16
    nets: [[2, 2, 1], [3, 4, 1], [3, 4, 4, 1], [3, 8, 1]],  // 9, 21, 41, 41
    widths: [2, 4, 8, 16, 32],                              // 3-h-h-1: h² + 6h + 1
    digits: [784, 128, 10],                                 // a classic image network (notes only)
    check: [4, 5, 3, 1],                                    // (20+5) + (15+3) + (3+1) = 47
  };

  /* Chapter 42 — Hidden layer representations */
  E.ch42 = {
    xor: {
      X: [[0, 0], [0, 1], [1, 0], [1, 1]], y: [0, 1, 1, 0],
      net: { layers: [{ W: [[1, 1], [1, 1]], b: [0, -1], act: 'relu' }, { W: [[1], [-2]], b: [0], act: 'identity' }] },
      threshold: 0.5,
    },
    // stage 5: one hidden ReLU neuron builds the "size in a premium area" feature
    interaction: {
      net: { layers: [{ W: [[1, 1], [0, 30]], b: [0, -30], act: 'relu' }, { W: [[1.5], [1.2]], b: [10], act: 'identity' }] },
      rows: CS.byId['cs5-interaction'].rows.slice(0, 4),
    },
    // stage 4: hidden "hinge" neurons hⱼ = ReLU(kⱼ − d) combined by a fitted linear output
    curve: { maxHidden: 6, defaultHidden: 3, span: 25 },
  };

  /* Chapter 43 — Forward propagation: the shared 2-2-1 network, exactly (also used in Part 7). */
  E.ch43 = {
    x: EX.net221.x.slice(), y: EX.net221.y.slice(), net: EX.net221.net,
    names: { W1: [['w_{11}', 'w_{12}'], ['w_{21}', 'w_{22}']], b1: ['b_1', 'b_2'], W2: ['v_1', 'v_2'], b2: 'c' },
    check: { x: [3, 1] },                                   // z = [1.9, −0.2] → a = [1.9, 0] → ŷ = 1.53
    range: { x1: [0, 4], x2: [0, 5], y: [0, 6] },
  };

  /* Chapter 44 — Tensors and shapes */
  E.ch44 = {
    scalar: 1.4,                                            // ŷ from chapter 43
    vector: EX.net221.x.slice(),                            // [1.0, 2.0]
    // rank 3: 3 houses × 4 quarters × 2 features (asking price in ₹10 lakh, enquiries in tens)
    history: [
      [[3.2, 1.1], [3.1, 0.9], [3.0, 1.4], [3.0, 1.6]],
      [[4.8, 0.6], [4.7, 0.8], [4.6, 0.7], [4.5, 1.2]],
      [[5.5, 0.4], [5.3, 0.5], [5.2, 0.9], [5.0, 1.0]],
    ],
    explorer: { n: 3, d: 2, q: 0 },
  };

  /* Chapter 45 — Batch forward propagation: three houses through the SAME 2-2-1 network. Row 1 is chapter 43's house. */
  E.ch45 = {
    X: [EX.net221.x.slice(), [1.5, 3.0], [2.5, 1.0]],
    Y: [EX.net221.y.slice(), [4.5], [5.0]],
    net: EX.net221.net,
    houseNames: ['House 1', 'House 2', 'House 3'],
    range: { x1: [0, 4], x2: [0, 5] },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
