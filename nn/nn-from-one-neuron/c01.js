(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Why a neural network?' });
  Deck.slide(T.title({
    title: 'From one neuron<br>to deep learning',
    notes: { time: '1 min', say: 'No TensorFlow, no PyTorch, no Python for now. Just maths, pictures and calculations you can do on paper.', explain: 'One numerical example runs through every chapter, so each new idea plugs into something already familiar.' },
  }));
  Deck.slide(T.agenda({
    title: 'The learning roadmap',
    items: [
      { h: 'Why a network?', d: 'data with two bends', now: true },
      { h: 'One neuron', d: 'only a straight line' },
      { h: 'Bending a line', d: 'ReLU and where it bends' },
      { h: 'Neurons combine', d: 'bends add up to a curve' },
      { h: 'Same input, different neurons', d: 'independent parameters' },
      { h: 'Width and depth', d: 'why more layers help' },
      { h: 'Choosing the architecture', d: 'inputs, outputs, sizes' },
      { h: 'Choosing activations', d: 'which one, where' },
      { h: 'Forward pass', d: 'how a prediction is made' },
      { h: 'Loss', d: 'measuring the mistake' },
      { h: 'Gradient', d: 'which way to change a weight' },
      { h: 'Backpropagation', d: 'feedback for every neuron' },
      { h: 'Gradient descent', d: 'correcting the weights' },
      { h: 'Vanishing gradients', d: 'why deep nets struggle' },
      { h: 'Put it together', d: 'the full training loop' },
    ],
    notes: { time: '1 min', say: 'Fifteen short chapters. Chapters 1 to 8 build the network; 9 to 14 teach it to learn; 15 ties it all together.', explain: 'If you master chapter 4 (how neurons combine) and chapter 12 (how backpropagation spreads the blame), everything else connects.' },
  }));
  Deck.slide(T.opener({ question: 'Why would we need more than a formula?', notes: { time: '15 s', say: 'Chapter 1: the problem that motivates everything.' } }));
  Deck.slide(side({
    title: 'Study hours and learning score',
    hero: tbl(['Study hours x', 'Learning score y'], XS.map((x, i) => [x, `<b>${YS[i]}</b>`]), { num: [0, 1] }),
    points: [{ t: '0 → 2 hours: score rises fast', sub: '+2 per hour', kind: 'ok', step: 1 }, { t: '2 → 4 hours: rises slowly', sub: '+1 per hour', kind: 'ctl', step: 2 }, { t: 'After 4 hours: saturates', sub: '+0 per hour', kind: 'fail', step: 3 }],
    notes: { time: '2 min', say: 'Seven students, one feature, one target. Deliberately simple data — not a real model of learning.', ask: 'What happens to the gain per extra hour?', expect: 'It drops: 2, then 1, then 0.' },
  }));
  {
    const p = dataPlot();
    const seg = (a, b, colr, step, lab) => `<g${st(step)}><path d="M${p.X(a[0])} ${p.Y(a[1])}L${p.X(b[0])} ${p.Y(b[1])}" style="stroke:${colr};stroke-width:7;stroke-linecap:round"/>${p.label((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, lab, { color: colr, dy: -22, dx: -10 })}</g>`;
    const s = seg([0, 0], [2, 4], C.ok, 1, 'slope 2') + seg([2, 4], [4, 6], C.ctl, 2, 'slope 1') + seg([4, 6], [6, 6], C.fail, 3, 'slope 0') +
      p.dots(DATA) + `<g${st(4)}>${[2, 4].map((x) => `<circle cx="${p.X(x)}" cy="${p.Y(YS[x])}" r="22" style="fill:none;stroke:${C.ai};stroke-width:4"/>`).join('')}${p.label(2, 4, 'bend 1', { color: C.ai, dy: 52, dx: 30 })}${p.label(4, 6, 'bend 2', { color: C.ai, dy: 52 })}</g>`;
    Deck.slide(side({
      title: 'The pattern has two bends',
      hero: p.svg(s, 'Learning score against study hours'),
      points: [{ t: 'Three straight pieces', step: 3 }, { t: 'Two bending points: x = 2 and x = 4', kind: 'ai', step: 4 }, { t: 'Goal: a network that discovers this shape from the data', kind: 'ok', step: 5 }],
      notes: { time: '2 min', say: 'One click per segment, then the two bends.', explain: 'The whole deck is about one question: what kind of model can produce bends, and how does it find where they go?', next: 'Start with the simplest model: one neuron.' },
    }));
  }
  Deck.slide(T.statement({
    title: 'The problem this course solves',
    big: 'A straight line cannot bend. <span class="c-ai">Our data bends twice.</span>',
    sub: 'Everything in this course is about how a network creates bends — and how it learns where to put them.', subStep: 1,
    notes: { time: '30 s', say: 'Hold this picture in your head: a line, two bends, a flat top.', next: 'What can one neuron do?' },
  }));
})();
