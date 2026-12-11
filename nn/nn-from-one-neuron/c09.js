(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Forward pass' });
  Deck.slide(T.opener({ question: 'How does a network make a prediction?', notes: { time: '15 s', say: 'Chapter 9: forward propagation, with a deliberately wrong weight.' } }));
  Deck.slide(side({
    title: 'Plant one wrong weight, then watch it learn',
    hero: tbl(['Connection', 'Correct weight', 'Current weight'], [['H1 → output', '2', '2'], ['H2 → output', '−1', '<b class="c-fail">−2</b>'], ['H3 → output', '−1', '−1']], { num: [1, 2] }),
    points: [{ t: 'Imagine training is almost done' }, { t: 'All weights right except one', kind: 'ai', step: 1 }, { t: 'We plant one mistake: v₂ = −2', kind: 'fail', step: 2 }, { t: 'Training example: x = 3, y = 5', kind: 'data', step: 3 }],
    notes: { time: '1 min', say: 'Everything else stays correct. One wrong weight keeps the arithmetic small enough to follow by hand.', next: 'Pass x = 3 through the network.' },
  }));
  Deck.slide(T.diagram({
    title: 'Pass x = 3 through the network',
    svg: net({ p: WRONG, weights: true, bias: true, vals: { x: 3, steps: { x: 1, z: 2, h: 3, y: 4 } } }),
    notes: { time: '3 min', say: 'Click 1: the input. Click 2: each hidden neuron’s weighted sum z. Click 3: ReLU. Click 4: the output.', explain: 'Information flows left to right only. H3’s sum is −1, so ReLU switches it off: it contributes nothing to this prediction.' },
  }));
  {
    const f = fwd(3, WRONG);
    Deck.slide(side({
      title: 'The forward pass, line by line',
      hero: calc([
        { v: 'H1 = ReLU(1·3 + 0)', k: '= ' + f.h[0], cls: 'ai', step: 1 },
        { v: 'H2 = ReLU(1·3 − 2)', k: '= ' + f.h[1], cls: 'ai', step: 2 },
        { v: 'H3 = ReLU(1·3 − 4)', k: '= ' + f.h[2], cls: 'ai', step: 3 },
        { v: 'ŷ = 2·3 + (−2)·1 + (−1)·0 + 0', k: '', step: 4 },
        { op: '=', v: String(f.y), k: 'predicted', tot: true, step: 5 },
      ], 'sm'),
      points: [{ t: 'Expected 5, predicted 4', kind: 'fail', step: 5 }, { t: 'This whole calculation is the forward pass', kind: 'ai', step: 6 }, { t: 'No weight has changed yet', step: 7 }],
      notes: { time: '2 min', say: 'Same numbers as the diagram, written out.', explain: 'Forward propagation: input layer → hidden layers → output layer, computing every activation on the way. With the correct v₂ = −1 we would get 6 − 1 = 5.' },
    }));
  }
})();
