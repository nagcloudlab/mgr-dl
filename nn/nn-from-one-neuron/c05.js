(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Same input, different neurons' });
  Deck.slide(T.opener({ question: 'If every neuron gets the same input, why do they differ?', notes: { time: '15 s', say: 'Chapter 5: independent parameters.' } }));
  Deck.slide(T.analogy({
    title: 'Three students, one lecture',
    from: { label: 'In a classroom', icon: 'users', t: 'Three students hear the same lecture. One notices the examples, one the formulas, one the warnings.' },
    to: { label: 'In a hidden layer', icon: 'layers', t: 'Three neurons receive the same x. Each has its own weight and bias, so each responds differently.' },
    points: ['Same input', 'Independent parameters', 'Different outputs'],
    notes: { time: '2 min', say: 'Same information in, different responses out.', explain: 'In a dense layer every hidden neuron sees every input. What makes them different is only their parameters.' },
  }));
  Deck.slide(side({
    title: 'x = 3 enters all three neurons',
    hero: net({ p: GOOD, weights: true, bias: true, vals: { x: 3, steps: { x: 0, z: 1, h: 2, y: false } }, off: [2] }),
    sideW: 460,
    points: [{ t: 'Same x = 3 goes to every neuron', kind: 'data' }, { t: 'Each adds its own bias: z = 3, 1, −1', kind: 'ai', step: 1 }, { t: 'ReLU: H1 on, H2 on, H3 off', sub: 'h = 3, 1, 0', kind: 'ctl', step: 2 }, { t: 'In real networks the weights differ too', step: 3 }],
    notes: { time: '2 min', say: 'Our example is hand-built: same weights, different biases. A trained network learns different weights and biases for every neuron.', ask: 'What would happen if all three neurons had identical w and b?', expect: 'They would output the same value — three copies of one neuron.' },
  }));
  Deck.slide(grid({
    title: 'Random starts break the symmetry',
    items: [
      { t: 'Identical start', sub: 'identical outputs, identical updates: the neurons stay copies forever', kind: 'fail', step: 1 },
      { t: 'Random start', sub: 'Xavier or He initialisation: small random values, scaled to the layer size', kind: 'ok', step: 2 },
      { t: 'Nobody assigns roles', sub: 'no neuron is told “learn the first bend”', kind: 'ai', step: 3 },
      { t: 'Roles emerge in training', sub: 'and need not have a clean human meaning', kind: 'ctl', step: 4 },
    ],
    notes: { time: '3 min', say: 'Before training, weights are set to small random values.', explain: 'If two hidden neurons start identical and see identical downstream conditions, they receive identical gradients and stay identical: wasted capacity. Randomness breaks this symmetry. Xavier suits sigmoid/tanh; He suits ReLU.' },
  }));
  Deck.slide(T.misconception({
    title: 'Myth: each neuron is given a job',
    myth: 'The designer tells each neuron which pattern to detect.',
    fact: 'Behaviours emerge together during training. Individual neurons often have no clean, human-readable purpose.',
    notes: { time: '1 min', say: 'Our “bend at 2” and “bend at 4” neurons are a teaching construction.', explain: 'In trained networks, a pattern is often spread across many neurons, and one neuron can take part in many patterns.' },
  }));
})();
