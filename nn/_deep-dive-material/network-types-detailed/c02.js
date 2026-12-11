(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'MLP: learn from features' });
  Deck.slide(T.opener({ question: 'How does a bank decide on a loan from five numbers?', notes: { time: '15 s', say: 'Chapter 2: the multilayer perceptron, the network from Part 1.' } }));
  Deck.slide(T.define({
    title: 'The MLP: information flows one way',
    term: 'Multilayer perceptron (feedforward network)', icon: 'layers', def: 'Every neuron in a fully connected layer receives the outputs of all neurons in the previous layer.',
    points: ['<b>One layer:</b> a<sup>(l)</sup> = f(W<sup>(l)</sup> a<sup>(l−1)</sup> + b<sup>(l)</sup>): the neuron from Part 1, many at once', '<b>Many layers:</b> each layer transforms the previous layer’s output', '<b>One direction:</b> input → hidden → output, no loops'],
    caption: 'Also called a dense, fully connected or feedforward network. “Perceptron” is the 1958 name for one neuron.',
    notes: { time: '2 min', say: 'Deck 1’s 1 → 3 → 1 network was a tiny MLP.', explain: 'W is a matrix: one row of weights per neuron in layer l. Writing it as a matrix is just bookkeeping for many weighted sums at once.' },
  }));
  Deck.slide(side({
    title: 'Example: loan eligibility',
    hero: `<div class="duo" style="grid-template-columns:1fr 1.25fr">${tbl(['Customer feature', 'Value'], [['Age', 35], ['Monthly salary', '₹80,000'], ['Credit score', 780], ['Existing loans', 1], ['Experience', '8 years']], { num: [1] })}<div${st(1)}>${layered([5, 16, 8, 1], [['5 inputs', ''], ['16 hidden', 'ReLU'], ['8 hidden', 'ReLU'], ['1 output', 'sigmoid']], { W: 560, H: 520, r: 14, title: '5 → 16 → 8 → 1 MLP' })}</div></div>`,
    points: [{ t: 'One row = one customer', kind: 'data' }, { t: '5 → 16 → 8 → 1', sub: 'two hidden layers', kind: 'ai', step: 1 }, { t: 'Sigmoid output', sub: 'estimated probability of approval', kind: 'ok', step: 2 }, { t: '96 + 136 + 9 = 241 parameters', sub: '(5×16+16) + (16×8+8) + (8×1+1)', kind: 'ctl', step: 3 }],
    sideW: 460,
    notes: { time: '2 min', say: 'The input is a fixed-size vector of features. That is exactly what an MLP expects.', explain: 'Scale features first: salary in rupees and age in years are on very different scales. The column order does not matter, as long as it is the same for every customer.' },
  }));
  Deck.slide(grid({
    title: 'Where MLPs are commonly used',
    items: [{ t: 'Regression', sub: 'house prices, sales forecasts from features', kind: 'data', step: 1 }, { t: 'Credit risk', sub: 'approve or decline', kind: 'ai', step: 2 }, { t: 'Customer churn', sub: 'will this customer leave?', kind: 'ctl', step: 3 }, { t: 'Fraud from transaction features', sub: 'amount, time, merchant type', kind: 'fail', step: 4 }, { t: 'Medical risk', sub: 'from structured test results', kind: 'ok', step: 5 }, { t: 'Inside other networks', sub: 'the head of a CNN, the feed-forward block of a Transformer', step: 6 }],
    notes: { time: '1 min', say: 'The common thread: each example is a fixed row of numbers.', explain: 'MLPs also live inside nearly every other architecture: CNN classification heads, Transformer blocks, GNN update functions.' },
  }));
  {
    const M = [[0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0], [0, 0, 0, 0.9, 0, 0], [0, 0, 0.9, 0, 0, 0], [0, 0, 0.9, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
    const flat = M.flat(), W = 1700, H = 560, s = 64;
    let g = pixels(M, 40, 60, s) + txt(40 + 3 * s, 40, 'a 6 × 6 image of “7”', { size: 24, fill: C.muted });
    g += arr(440, 250, 540, 250, 'data', 1) + `<g${st(1)}>${flat.map((v, i) => `<rect x="${560 + i * 30}" y="215" width="28" height="70" style="fill:${grey(v)}"/>`).join('')}${txt(560 + 18 * 30, 320, 'flattened: 36 numbers in a row', { size: 24, fill: C.muted })}</g>`;
    const perm = flat.map((_, i) => (i * 7) % 36);
    g += `<g${st(2)}>${perm.map((p, i) => `<rect x="${560 + i * 30}" y="400" width="28" height="70" style="fill:${grey(flat[p])}"/>`).join('')}${txt(560 + 18 * 30, 510, 'shuffle the columns the same way for every image: the MLP learns just as well', { size: 24, w: 600, fill: C.fail })}</g>`;
    Deck.slide(T.diagram({
      title: 'Flattening throws away which pixels are neighbours',
      svg: SVG(W, H, g, 'Flattening and shuffling pixels'),
      notes: { time: '2 min', say: 'Click 1: flatten the picture into a row. Click 2: scramble the order the same way for every image.', explain: 'An MLP can still learn relationships between pixels, but nothing in its wiring says pixel 5 and pixel 6 are neighbours. Shuffle consistently and it scores the same. It must learn spatial structure from data, which costs a lot of data. CNNs build it in.' },
    }));
  }
  Deck.slide(side({
    title: 'On images, the weights explode',
    hero: calc([
      { v: '224 × 224 × 3', k: 'one colour image', step: 0 }, { op: '=', v: '150,528', k: 'inputs after flattening', cls: 'data', step: 0 },
      { v: '150,528 × 128 + 128', k: 'a first hidden layer of 128', step: 1 }, { op: '=', v: '19,267,712', k: 'parameters in layer 1 alone', cls: 'fail', tot: true, step: 1 },
      { v: '(3 × 3 × 3 + 1) × 64', k: 'a CNN layer with 64 filters', step: 2 }, { op: '=', v: '1,792', k: 'parameters', cls: 'ok', tot: true, step: 2 },
    ], 'sm'),
    points: [{ t: 'Dense: one weight per input per neuron', kind: 'fail', step: 1 }, { t: 'Over 19 million, before learning anything useful', step: 1 }, { t: 'A CNN reuses small filters everywhere', sub: 'chapter 3', kind: 'ok', step: 2 }],
    notes: { time: '2 min', say: 'Same image, two designs. More than ten thousand times fewer parameters.', explain: '19,267,712 = 150,528 × 128 weights + 128 biases. The CNN layer: each filter has 3 × 3 × 3 = 27 weights + 1 bias, times 64 filters = 1,792.' },
  }));
  Deck.slide(T.versus({
    title: 'On tables, trees are a strong rival',
    left: { title: 'MLP', sub: 'neural network', icon: 'layers', kind: 'ai', items: ['Shines with lots of data', 'Learns embeddings for categories', 'Combines with images or text', 'Needs scaling and tuning'] },
    right: { title: 'Gradient-boosted trees', sub: 'XGBoost, LightGBM', icon: 'flow', kind: 'ok', items: ['Often win on small or medium tables', 'Little preprocessing', 'Fast to train', 'Easier to explain'] },
    statement: 'For a spreadsheet of loan applications, try trees first. Reach for an MLP when data is large or mixed.',
    statementIcon: 'target',
    notes: { time: '2 min', say: 'An honest expert view: deep learning is not always the answer.', explain: 'Benchmarks repeatedly find tree ensembles beat or match neural networks on typical tabular data. MLPs earn their place when tables are huge, when features include text or images, or as the final layers of bigger networks.' },
  }));
  Deck.slide(ua({
    title: 'MLP: when to use it',
    use: ['Each example is a fixed row of numbers', 'Final layers of CNNs and Transformers', 'Lots of tabular data, or mixed inputs'],
    avoid: ['Images, audio or text as raw input', 'Small tables where trees do better', 'Order or neighbourhood matters'],
    famous: ['Loan and credit scoring', 'Churn prediction', 'The feed-forward block inside every Transformer'],
    notes: { time: '1 min', say: 'The MLP is everywhere, but mostly as a part of bigger networks.', explain: 'Key intuition: an MLP learns combinations of features.', next: 'Images need a different wiring.' },
  }));
})();
