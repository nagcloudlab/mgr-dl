/* Course introduction: title + revised roadmap (parts come from curriculum data) */
(function () {
  const C = (window.NN && NN.curriculum) || { parts: [] };
  C.parts.forEach((p) => Deck.part(p.part, p.title));

  Deck.chapter({ id: 'c00', part: 0, num: 0, title: 'Welcome' });

  Deck.slide({
    id: 'c00-01', type: 'chapter-opening', layout: 'title', title: 'Artificial Neural Networks — From Zero to Hero',
    objective: 'Set expectations: no prior maths needed; every calculation will be done by hand first.',
    html: `
    <div style="position:absolute;left:0;top:70px;width:860px">
      <div class="t-kicker">A course in intuition, numbers and mathematics</div>
      <div class="t-h1">Artificial Neural Networks</div>
      <div class="t-h1b">From Zero to Hero</div>
      <div class="t-rule"></div>
      <div class="t-desc">Understand the intuition, mathematics and internal working of neural networks — one calculation at a time.</div>
    </div>
    <svg class="netart" viewBox="0 0 560 560" style="position:absolute;right:10px;top:40px;width:560px;height:560px"></svg>`,
    mount(body) {
      const svg = body.querySelector('.netart');
      const layers = [2, 3, 3, 1], X = [60, 210, 360, 500];
      const pos = layers.map((n, l) => Array.from({ length: n }, (_, i) => [X[l], 280 + (i - (n - 1) / 2) * 130]));
      for (let l = 0; l < layers.length - 1; l++) pos[l].forEach((a) => pos[l + 1].forEach((b) => Plot.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#D5D9DF', 'stroke-width': 1.5 }, svg)));
      const col = ['#2563EB', '#087477', '#087477', '#15803D'];
      pos.forEach((L, l) => L.forEach(([x, y]) => Plot.el('circle', { cx: x, cy: y, r: 24, fill: '#fff', stroke: col[l], 'stroke-width': 3 }, svg)));
    },
    notes: {
      explain: 'Welcome. If you can multiply and add, you can follow every step of this course.',
      why: 'Beginners often believe neural networks are magic or need advanced maths. We will compute every number by hand before any automation.',
      action: 'Show the keys: → next, M course map, / search, G glossary, S speaker window, ? all shortcuts.',
      next: 'Show the map of the journey.',
    },
  });

  /* The journey: 11 stops, maths named beside the problem that needs it. The full 80-chapter
     curriculum stays one key away (M) — learners never read a curriculum table here. */
  const STOPS = [
    { t: 'Understand data', m: 'examples, features, targets', parts: [1] },
    { t: 'Build one neuron', m: 'weights, bias · vectors · dot product', parts: [2], core: 1 },
    { t: 'Measure mistakes', m: 'errors · loss functions', parts: [3], core: 1 },
    { t: 'Learn from errors', m: 'slopes · derivatives · gradient descent', parts: [4], core: 1 },
    { t: 'Introduce nonlinearity', m: 'activation functions', parts: [5], core: 1 },
    { t: 'Connect neurons', m: 'matrices · layers', parts: [6], core: 1 },
    { t: 'Propagate predictions', m: 'forward propagation', parts: [6], core: 1 },
    { t: 'Propagate gradients', m: 'chain rule · backpropagation', parts: [7], core: 1 },
    { t: 'Optimize learning', m: 'optimizers · output layers', parts: [8, 9] },
    { t: 'Generalize', m: 'validation · regularization', parts: [10] },
    { t: 'Explore advanced architectures', m: 'CNNs · RNNs · attention', parts: [11] },
  ];
  Deck.slide({
    id: 'c00-02', type: 'concept', title: 'Your learning journey',
    objective: 'Show the route in eleven steps, and that each piece of maths arrives when a problem needs it.',
    html: `
    <div class="journey">${STOPS.map((x, i) => `<div class="stop${x.core ? ' core' : ''}" data-core="${x.core ? 1 : 0}"><div class="track"><div class="dot"></div></div>
      <div class="n">${String(i + 1).padStart(2, '0')}</div><div class="t">${x.t}</div><div class="m">${x.m}</div></div>`).join('')}</div>
    <div class="row" style="margin-top:58px;gap:80px;align-items:baseline">
      <div class="statement" style="flex:1.4">One story throughout: Ravi prices houses — from one number to a deep network.</div>
      <div class="note" style="flex:1" data-step="1"><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--navy);margin-right:10px"></span>Filled stops are the core — about 70% of the course time. Press <b>M</b> for all 80 chapters.</div>
    </div>`,
    notes: {
      objective: 'Learners see the whole route in one glance and know they will not be buried in maths up front.',
      explain: 'We do not start with a maths course. Vectors arrive when the neuron gets a second input; derivatives arrive when we need to know which way to turn the knobs; the chain rule arrives right before backpropagation.',
      why: 'Maths learned "for later" is forgotten. Maths learned to solve a problem you already feel sticks.',
      action: 'Walk the line left to right, top row then bottom row. Read the grey line under each step: that is the maths that arrives there.',
      ask: '"Which step do you think is hardest?" (Most say backpropagation — we will build it from tiny pieces.)',
      expect: 'Relief that there is no wall of formulas up front.',
      next: 'Chapter 01 — how does a machine learn at all?',
    },
  });
})();
