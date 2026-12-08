/* ===========================================================
   Chapter 06 — The artificial neuron                (Part 2 · CORE)
   Story: Ravi's rule price = 2 × size + 10 is exactly one artificial neuron.
   We build it one element per slide (§13), with every element at a FIXED position.

   window.NeuronSeq — the shared incremental neuron diagram used by Chapters 06–10.
   One chain of boxes (design reference p03–p06): label ABOVE each box in its concept
   colour, value large INSIDE, thin arrows. Slots never move; later stages only add.
     stages: input · weight · multiply · weighted · bias · add · prediction        (Ch 06, one input)
             inputs2 · weights2 · contrib · sum · activation · complete            (Ch 10, two inputs)
   The activation is the IDENTITY until Part 5 (§11): f(z) = z.
   Numbers: NN.ex.p02.ch06. Maths: NN.part02.neuron / neuronMulti.
   =========================================================== */
(function () {
  const S = NN.scalar, P2 = NN.part02, C = Plot.C;

  /* ───────────── NeuronSeq: the one drawing helper for the whole sequence ───────────── */
  const ORDER = ['input', 'weight', 'multiply', 'weighted', 'bias', 'add', 'prediction', 'inputs2', 'weights2', 'contrib', 'sum', 'activation', 'complete'];
  const NEW = {
    input: ['inA'], weight: ['wA'], multiply: ['wA', 'arrIn'], weighted: ['wxA'], bias: ['bias'], add: ['bias', 'z'], prediction: ['pred'],
    inputs2: ['inB'], weights2: ['wB'], contrib: ['wxA', 'wxB'], sum: ['bias', 'z', 'pred'], activation: ['act'], complete: ['frame'],
  };
  const COL = [110, 430, 750, 1070, 1390], BW = 200, BH = 104, RA = 150, RB = 316;
  const SUB = ['₁', '₂'];
  const NeuronSeq = window.NeuronSeq = {
    ORDER,
    index: (stage) => ORDER.indexOf(stage),
    multi: (stage) => ORDER.indexOf(stage) >= ORDER.indexOf('inputs2'),
    /** viewBox: same width and top for every stage, so every element keeps its screen position */
    viewBox: (stage) => `0 0 1500 ${NeuronSeq.multi(stage) ? 420 : 232}`,
    /** draw the neuron at a stage.
        v: { x: [..], w: [..], b }   o: { hl: [keys] (default: the stage's new elements), upto: 'input'|'weighted'|'all' } */
    draw(svg, stage, v, o = {}) {
      svg.innerHTML = '';
      const k = ORDER.indexOf(stage), at = (s) => k >= ORDER.indexOf(s), multi = at('inputs2');
      const hl = new Set(o.hl || NEW[stage] || []);
      const r = multi ? P2.neuronMulti(v.x, v.w, v.b) : P2.neuron(v.x[0], v.w[0], v.b);
      const wxA = multi ? r.contributions[0] : r.wx, wxB = multi ? r.contributions[1] : null;
      const pending = multi && !at('sum');                     // before the weighted sum, a 2-input output is not known yet
      const upto = o.upto || 'all', showWx = upto !== 'input', showZ = upto === 'all';
      const f2 = (n) => S.fmt(n, 2);
      const arrow = Plot.arrowMarker(svg, '#6B7280');
      const gE = Plot.el('g', {}, svg), gN = Plot.el('g', {}, svg);
      const line = (d) => Plot.el('path', { d, fill: 'none', stroke: '#6B7280', 'stroke-width': 2.5, 'marker-end': `url(#${arrow})` }, gE);
      const box = (key, cx, cy, label, val, col, vfs) => {
        const on = hl.has(key);
        const g = Plot.el('g', { 'data-k': key }, gN);
        Plot.el('rect', { x: cx - BW / 2, y: cy - BH / 2, width: BW, height: BH, rx: 12, fill: on ? C[col][1] : '#fff', stroke: C[col][0], 'stroke-width': on ? 5 : 2.5 }, g);
        Plot.el('text', { x: cx, y: cy - BH / 2 - 16, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: C[col][2], text: label }, g);
        Plot.el('text', { x: cx, y: cy + (vfs ? vfs * 0.36 : 16), 'text-anchor': 'middle', 'font-size': vfs || 46, 'font-weight': 700, fill: C[col][2], text: val }, g);
        return g;
      };
      const tag = (key, x, y, val, sym) => {
        const on = hl.has(key), g = Plot.el('g', { 'data-k': key }, gN);
        if (on) Plot.el('rect', { x: x - 50, y: y - 50, width: 100, height: 98, rx: 10, fill: C.op[1], stroke: C.op[0], 'stroke-width': 2 }, g);
        Plot.el('text', { x, y: y - 14, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: C.navy[0], text: val }, g);
        Plot.el('text', { x, y: y + 34, 'text-anchor': 'middle', 'font-size': 26, 'font-style': 'italic', fill: Plot.MUTED, text: sym }, g);
      };
      const n = (i) => (multi ? SUB[i] : '');
      // edges (drawn first, under the boxes)
      if (at('multiply')) line(`M${COL[0] + BW / 2},${RA} L${COL[1] - BW / 2 - 4},${RA}`);
      if (at('weighted')) line(`M${COL[1] + BW / 2},${RA} L${COL[2] - BW / 2 - 4},${RA}`);
      if (at('add')) {
        if (at('activation')) { line(`M${COL[2] + BW / 2},${RA} L${COL[3] - BW / 2 - 4},${RA}`); line(`M${COL[3] + BW / 2},${RA} L${COL[4] - BW / 2 - 4},${RA}`); }
        else if (at('prediction')) line(`M${COL[2] + BW / 2},${RA} L${COL[4] - BW / 2 - 4},${RA}`);
        else line(`M${COL[2] + BW / 2},${RA} L${COL[3] - BW / 2 - 4},${RA}`);
      }
      if (at('weights2')) line(`M${COL[0] + BW / 2},${RB} L${COL[1] - BW / 2 - 4},${RB}`);
      if (at('contrib')) line(`M${COL[1] + BW / 2},${RB} L${COL[2]},${RB} L${COL[2]},${RA + BH / 2 + 4}`);
      // boxes
      box('inA', COL[0], RA, `Input x${n(0)}`, f2(v.x[0]), 'input');
      if (at('weight')) box('wA', COL[1], RA, `Weight w${n(0)}`, (at('multiply') ? '× ' : '') + S.paren(v.w[0], 2), 'weight');
      if (at('bias')) box('bias', COL[2], RA, at('sum') ? 'Sum + bias' : `Bias b`, at('sum') ? `Σ ${S.fmtTerm(v.b, 2)}` : at('add') ? S.fmtTerm(v.b, 2) : f2(v.b), 'bias', at('sum') && Math.abs(v.b) >= 100 ? 36 : 44);
      if (at('activation')) box('act', COL[3], RA, 'Activation f', 'Identity', 'act', 36);
      if (at('prediction')) box('pred', COL[4], RA, 'Prediction ŷ', pending || !showZ ? '?' : f2(r.yhat), 'pred');
      if (at('inputs2')) box('inB', COL[0], RB, 'Input x₂', f2(v.x[1]), 'input');
      if (at('weights2')) box('wB', COL[1], RB, 'Weight w₂', '× ' + S.paren(v.w[1], 2), 'weight');
      // values on the arrows
      if (at('weighted')) tag('wxA', 590, RA, showWx ? f2(wxA) : '?', `w${n(0)}x${n(0)}`);
      if (at('contrib')) tag('wxB', 600, RB, showWx ? f2(wxB) : '?', 'w₂x₂');
      if (at('add')) tag('z', 908, RA, pending || !showZ ? '?' : f2(r.z), 'z');
      if (at('complete')) {
        const on = hl.has('frame');
        Plot.el('rect', { x: COL[1] - BW / 2 - 26, y: 34, width: COL[3] - COL[1] + BW + 52, height: 350, rx: 18, fill: 'none', stroke: C.navy[0], 'stroke-width': on ? 3.5 : 2, 'stroke-dasharray': '12 9' }, gE);
        Plot.el('text', { x: (COL[1] + COL[3]) / 2, y: 412, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: C.navy[0], text: 'one artificial neuron' }, gN);
      }
      return r;
    },
    /** a standard sequence slide: diagram, one large equation, one bold takeaway (design reference p03–p06) */
    slide(o) {
      return {
        id: o.id, type: 'architecture-diagram', title: o.title, scene: o.scene,
        subtitle: o.subtitle,
        objective: o.objective, concepts: o.concepts, bodyClass: 'lay-a',
        html: `<svg class="nseq" viewBox="${NeuronSeq.viewBox(o.stage)}" style="width:100%;margin-top:24px"></svg>
          <style>[data-id="${o.id}"] .nseq-eq .katex{font-size:${o.eqFs || (NeuronSeq.multi(o.stage) ? 44 : 62)}px}${NeuronSeq.multi(o.stage) ? `[data-id="${o.id}"] .statement{font-size:32px}` : ''}</style>
          <div class="nseq-eq" style="flex:1;display:flex;align-items:center;justify-content:center" ${o.eqStep ? `data-step="${o.eqStep}"` : ''}>\\[${o.eq}\\]</div>
          <div class="statement" ${o.takeawayStep ? `data-step="${o.takeawayStep}"` : ''}>${o.takeaway}</div>`,
        mount(body) { NeuronSeq.draw(body.querySelector('.nseq'), o.stage, o.v, { hl: o.hl }); },
        notes: o.notes,
      };
    },
  };

  /* ───────────── Chapter 06 ───────────── */
  const E = NN.ex.p02.ch06, H = NN.data.houses5, ONE = E.one;
  const V1 = { x: [ONE.x], w: [ONE.w], b: ONE.b };

  Deck.chapter({ id: 'c06', part: 2, num: 6, title: 'The artificial neuron', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 6, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'The artificial neuron', questionStep: 1,
    question: 'What is the smallest machine that could learn Ravi’s rule by itself?',
    spec: {
      id: 'c06-01', objective: 'Pose the chapter question: what is an artificial neuron?',
      notes: {
        explain: 'Chapter 05 named the scalars x, w, b and ŷ. Today they become the parts of one artificial neuron — the building block of every neural network in this course.',
        ask: '"What would a machine need in order to turn a house size into a price?"',
        expect: 'Somewhere to put the size, a multiplier, a starting amount, an answer.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Name the parts', d: 'input, weight, bias, prediction', c: 'input' },
      { h: 'Trace a number through', d: 'multiply by w, then add b', c: 'weight' },
      { h: 'Write it as z = wx + b', d: 'and ŷ = z for a price', c: 'bias' },
      { h: 'Parameters are learned', d: 'w and b are the numbers training adjusts', c: 'pred' },
    ],
    footnote: 'Outcome: you can compute what one neuron outputs for any input.',
    spec: {
      id: 'c06-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapter 05: scalars x, w, b, ŷ; multiply before adding. Chapter 04: a function maps an input to one output.', next: 'Why Ravi needs a machine at all.' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c06-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi’s rule, as a machine that can learn',
    objective: 'Motivate the artificial neuron as a calculating unit whose numbers can be learned.',
    concepts: ['Trainable parameters'],
    html: `
    <div class="quote" style="max-width:1250px">“Your rule works for this suburb. Next month you start in a new city — work out its rule from the sales.”<cite>— Ravi’s manager</cite></div>
    <p class="lead" data-step="1" style="margin-top:50px">Ravi cannot redo Chapter 01 by hand for every city.</p>
    <p class="lead" data-step="2">He needs a machine with the <b>same shape</b> as his rule, whose <b class="c-weight">2</b> and <b class="c-bias">10</b> can be <b>adjusted</b>.</p>
    <div class="statement" data-step="3" style="margin-top:30px">That machine is an artificial neuron. We build it piece by piece.</div>`,
    notes: {
      objective: 'Why build a neuron at all.',
      explain: 'The quote sets the need. Step 1: by hand it does not scale. Step 2: keep the shape "multiply, then add", let the numbers change. Step 3: the plan for the next seven slides.',
      why: 'Learning (Part 4) means adjusting w and b automatically. That only makes sense once the machine and its knobs are clear.',
      next: 'Where the name "neuron" comes from — and why not to take it too literally.',
    },
  });

  /* 4 ─ biological analogy (limited) */
  Deck.slide({
    id: 'c06-04', type: 'concept', title: 'Why “neuron”? A loose analogy',
    objective: 'Relate the artificial neuron to a biological neuron and state the limits of the analogy.',
    concepts: ['Biological neuron as a limited analogy'],
    html: `
    <svg viewBox="0 0 1500 340" style="width:100%"></svg>
    <div class="row" style="gap:60px;margin-top:20px">
      <p class="lead col" data-step="1">Brain cell: many signals in, one signal out.</p>
      <p class="lead col" data-step="2">Artificial neuron: numbers in, <b>multiply, add</b>, one number out.</p>
    </div>
    <div class="statement" data-step="3" style="margin-top:16px">The name is borrowed. The neuron is arithmetic, not biology.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const g = Plot.el('g', {}, svg), ink = C.op[0];
      // a schematic brain cell: dendrites → cell body → axon → terminals
      [[-70, -60], [-90, 0], [-70, 60], [-40, -90], [-40, 90]].forEach(([dx, dy]) => {
        Plot.el('path', { d: `M330,160 Q${330 + dx * 1.2},${160 + dy * 0.6} ${330 + dx * 2.6},${160 + dy * 1.4}`, fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      });
      Plot.el('circle', { cx: 330, cy: 160, r: 54, fill: C.op[1], stroke: ink, 'stroke-width': 4 }, g);
      Plot.el('path', { d: 'M384,160 C520,160 560,160 690,160', fill: 'none', stroke: ink, 'stroke-width': 6 }, g);
      [[-40], [0], [40]].forEach(([dy]) => Plot.el('path', { d: `M690,160 L750,${160 + dy}`, fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, g));
      [['dendrites (inputs)', 180, 326], ['cell body', 330, 250], ['axon (output)', 560, 130]].forEach(([t, x, y]) => Plot.el('text', { x, y, 'text-anchor': 'middle', 'font-size': 26, fill: Plot.MUTED, text: t }, g));
      // the artificial counterpart (preview, no values)
      const g2 = Plot.el('g', { 'data-step': 2 }, svg);
      Plot.flow(g2, {
        nodes: [
          { id: 'i', x: 960, y: 160, w: 150, h: 92, label: 'x', color: 'input', fs: 40 },
          { id: 'n', x: 1180, y: 160, w: 160, h: 92, label: '× w  + b', color: 'navy', fs: 32 },
          { id: 'o', x: 1400, y: 160, w: 150, h: 92, label: 'ŷ', color: 'pred', fs: 40 },
        ],
        edges: [{ from: 'i', to: 'n' }, { from: 'n', to: 'o' }],
      });
    },
    notes: {
      objective: 'Use the analogy, then put it aside.',
      explain: 'Left: a schematic brain cell — dendrites receive signals, the cell body combines them, the axon sends one signal on. Step 1: that is the borrowed idea. Step 2: the artificial version is just "multiply, then add". Step 3: the honest summary.',
      why: 'The analogy explains the name and the many-in, one-out shape. Pushing it further misleads: real neurons fire in spikes, change chemically, and are far more complex.',
      misconception: '"Neural networks work like the brain." They are mathematical functions inspired by a cartoon of a brain cell.',
      ask: 'What does the cell body do in the analogy? (Combines the incoming signals — the "add" step.)',
      next: 'Build the artificial one, one piece per slide.',
    },
  });

  /* 5–11 ─ the incremental sequence (§13), one element per slide */
  const seq = [
    {
      id: 'c06-05', stage: 'input', title: 'Start with one input', eq: `\\cx{x} = \\cx{${ONE.x}}`,
      takeaway: 'An input is one number about the house: its size.',
      objective: 'Identify the input of a neuron as one feature value.', concepts: ['Input'],
      notes: { explain: `House 2 of Ravi’s five: size ${ONE.x} (1,000 sq. ft.). That number is all the neuron receives.`, math: 'x is a scalar input (blue). In Chapter 10 a neuron receives several inputs x₁, x₂, …', ask: 'Is x something the neuron learns? (No — it comes with the house.)', next: 'The first number the neuron owns: a weight.' },
    },
    {
      id: 'c06-06', stage: 'weight', title: 'Add one weight', eq: `\\cw{w} = \\cw{${ONE.w}}`,
      takeaway: 'The weight belongs to the neuron, not to the house.',
      objective: 'Introduce the weight as a number stored in the neuron.', concepts: ['Weight as multiplier', 'Trainable parameters'],
      notes: { explain: `The weight box appears beside the input. Its value, ${ONE.w}, is Ravi’s "price per unit of size". The house brought x; the neuron brings w.`, math: 'w is a parameter (purple). The same w is used for every house.', ask: 'If a different house arrives, does w change? (No.)', next: 'What the neuron does with x and w.' },
    },
    {
      id: 'c06-07', stage: 'multiply', title: 'The weight multiplies the input', eq: `\\cw{w} \\times \\cx{x} = \\cw{${ONE.w}} \\times \\cx{${ONE.x}}`,
      takeaway: 'The input flows into the weight, which multiplies it.',
      objective: 'Connect input and weight by multiplication.', concepts: ['Weight as multiplier'],
      notes: { explain: 'An arrow now carries x into the weight box, which reads "× 2": the weight acts as a multiplier (Chapter 05: scalar multiplication scales).', math: 'Multiplication by w stretches (w > 1), shrinks (0 < w < 1), flips (w < 0) or erases (w = 0) the input.', ask: 'What would a weight of 0 do? (Ignore the size completely.)', next: 'The result of the multiplication.' },
    },
    {
      id: 'c06-08', stage: 'weighted', title: 'The weighted input', eq: `\\cw{w}\\cx{x} = \\cw{${ONE.w}} \\times \\cx{${ONE.x}} = ${ONE.wx}`,
      takeaway: 'The weighted input wx is the size, converted into lakh.',
      objective: 'Compute the weighted input wx.', concepts: ['Weight as multiplier'],
      notes: { explain: `The value on the outgoing arrow: ${ONE.w} × ${ONE.x} = ${ONE.wx}. It is called the weighted input.`, math: 'Units: (lakh per unit of size) × (units of size) = lakh. The weighted input is already a price-like quantity.', expect: `${ONE.wx}.`, mistakes: 'Writing w + x = 12 — the operation is multiplication.', next: 'A second number the neuron owns.' },
    },
    {
      id: 'c06-09', stage: 'bias', title: 'Add a bias', eq: `\\cb{b} = \\cb{${ONE.b}}`,
      takeaway: 'The bias is a starting amount that does not depend on the input.',
      objective: 'Introduce the bias as a second number stored in the neuron.', concepts: ['Bias as addition', 'Trainable parameters'],
      notes: { explain: `The bias box appears where the weighted input arrives. Its value ${ONE.b} is Ravi’s "starting price".`, math: 'b is a parameter (amber), like w. A neuron with one input has exactly two parameters: w and b.', ask: 'Does the bias care how big the house is? (No — it is the same for every house.)', next: 'What the neuron does with the bias.' },
    },
    {
      id: 'c06-10', stage: 'add', title: 'The bias is added', eq: `z = \\cw{w}\\cx{x} + \\cb{b} = ${ONE.wx} + \\cb{${ONE.b}} = ${ONE.z}`,
      takeaway: 'Multiply by the weight, then add the bias: z = wx + b.',
      objective: 'Compute z = wx + b by adding the bias to the weighted input.', concepts: ['Bias as addition', 'Weighted sum z = wx + b'],
      notes: { explain: `The bias box now reads "+ ${ONE.b}": it adds. The arrow leaving it carries z = ${ONE.wx} + ${ONE.b} = ${ONE.z}.`, math: 'z is the weighted sum plus bias — with one input simply wx + b. The letter z is used for this intermediate value throughout the course.', mistakes: 'Adding before multiplying: 2 × (10 + 10) = 40.', expect: `${ONE.z}.`, next: 'Where z goes.' },
    },
    {
      id: 'c06-11', stage: 'prediction', title: 'The prediction', subtitle: 'For a price, the neuron passes z straight out as its prediction: ŷ = z.', eq: `\\cy{\\hat{y}} = z = \\cy{${ONE.yhat}}`,
      takeaway: `The neuron predicts ₹${ONE.yhat} lakh — this house actually sold for ₹${E.target} lakh.`,
      objective: 'Read the neuron’s output as the prediction ŷ.', concepts: ['Building y = x → y = wx → y = wx + b'],
      notes: { explain: `The output box is the prediction ŷ = ${ONE.yhat}. For a price we pass z straight through: ŷ = z. The actual sale was ₹${E.target} lakh, so this prediction is exact (the data are synthetic and noise-free).`, math: 'In general a neuron applies an activation function f to z: ŷ = f(z). For a price, the activation is the identity, f(z) = z. Chapter 10 adds the activation box; Part 5 explains when f must bend.', ask: 'Point to every number on the diagram and say whether it is an input, a parameter or a computed value.', expect: 'Input 10; parameters 2 and 10; computed 20, 30, 30.', next: 'The whole neuron as one formula.' },
    },
  ];
  const SUB6 = `Ravi’s house 2: size ${ONE.x} (1,000 sq. ft.), sold for ₹${E.target} lakh.`;
  seq.forEach((s) => Deck.slide(NeuronSeq.slide(Object.assign({ v: V1, subtitle: SUB6 }, s))));

  /* 12 ─ formula */
  Deck.slide(T.formula({
    title: 'The one-input neuron in two lines',
    tex: 'z = \\cw{w}\\,\\cx{x} + \\cb{b} \\qquad \\cy{\\hat{y}} = z',
    legend: [
      { tex: '\\cx{x}', meaning: `input: the house size (here ${ONE.x})` },
      { tex: '\\cw{w}', meaning: `weight: multiplies the input (here ${ONE.w})` },
      { tex: '\\cb{b}', meaning: `bias: added after multiplying (here ${ONE.b})` },
      { tex: 'z', meaning: `weighted input plus bias (here ${ONE.z})` },
      { tex: '\\cy{\\hat{y}}', meaning: 'prediction; for a price, simply \\(\\cy{\\hat{y}} = z\\)' },
    ],
    reveal: true,
    spec: {
      id: 'c06-12', objective: 'Write the one-input neuron as z = wx + b and ŷ = z.',
      concepts: ['Weighted sum z = wx + b', 'Activation a = f(z)'],
      notes: {
        objective: 'Diagram → formula.',
        explain: 'Every box of the last seven slides is one symbol here. Reveal one symbol per click.',
        math: 'General neuron: z = wx + b, a = f(z), ŷ = a. We use the identity f(z) = z for prices, so ŷ = z. Activation functions that bend (ReLU, sigmoid) appear in Part 5 — they are needed when one straight line is not enough (Chapter 03’s distance curve).',
        mistakes: 'Thinking ŷ and z are always equal — only with the identity activation.',
        next: 'How this formula grew from simpler ones.',
      },
    },
  }));

  /* 13 ─ building y = x → y = wx → y = wx + b (graph) */
  const MD = E.models;
  Deck.slide({
    id: 'c06-13', type: 'graph-exploration', title: 'From ŷ = x to ŷ = wx + b',
    subtitle: 'Three neurons tried on Ravi’s five sales.',
    objective: 'See how adding a weight and then a bias turns y = x into a line that fits Ravi’s sales.',
    concepts: ['Building y = x → y = wx → y = wx + b'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%">
          <tr><th>Neuron</th><th>Total miss<span class="unit">₹ lakh, 5 sales</span></th></tr>
          ${MD.map((m, i) => `<tr ${i ? `data-step="${i}"` : ''}><td class="math-sm">\\(${m.tex.replace('x', '\\cx{x}').replace('2', '\\cw{2}').replace('10', '\\cb{10}')}\\)</td><td class="${m.sae ? 'c-loss' : 'c-pred'} b">${m.sae}</td></tr>`).join('')}
        </table>
        <div class="statement" data-step="3" style="margin-top:36px">The weight sets the steepness; the bias lifts the line.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: H.plot.x, y: H.plot.y, box: [100, 60, 740, 410], xticks: H.plot.xticks, yticks: H.plot.yticks, xlabel: 'Size x (100 sq. ft.)', ylabel: 'Price (₹ lakh)' });
      const cols = [C.op[0], C.weight[0], C.pred[0]];
      MD.forEach((m, i) => G.line(m.w, m.b, { stroke: cols[i], 'stroke-width': 4, 'stroke-dasharray': i < 2 ? '10 7' : null, 'data-step': i || null }));
      const g = G.layer(); H.rows.forEach((r) => Plot.target(G, r.size, r.price, g, 10));
      Plot.legend(svg, 110, 24, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: cols[0], dash: '10 7', label: 'ŷ = x' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 1 }, svg), 360, 24, [{ kind: 'line', color: cols[1], dash: '10 7', label: 'ŷ = 2x' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 2 }, svg), 530, 24, [{ kind: 'line', color: cols[2], label: 'ŷ = 2x + 10' }], 22);
    },
    notes: {
      objective: 'Weight and bias each fix a different failure.',
      explain: 'Grey: y = x — no weight (w = 1), no bias; far too low, total miss 125 (Chapter 01). Step 1: weight 2 — the right steepness, but every house 10 short: miss 50. Step 2: bias 10 lifts the line onto every sale: miss 0. Step 3: takeaway.',
      math: 'Total miss = SAE = Σ|y − ŷ| (Chapter 01). Values: 125, 50, 0 — pinned by tests.',
      ask: 'Which part fixed the steepness, which the height?',
      next: 'Which numbers does the neuron learn?',
    },
  });

  /* 14 ─ trainable parameters (comparison) */
  Deck.slide(T.compare({
    title: 'What the neuron learns, and what it is given',
    cols: ['', 'Input x', 'Weight w', 'Bias b', 'Prediction ŷ'],
    rows: [
      ['Comes from', 'the house', 'the neuron', 'the neuron', 'the calculation'],
      ['Changes per house?', '<b>yes</b>', 'no', 'no', '<b>yes</b>'],
      ['Changed by training?', 'no', '<b class="c-weight">yes</b>', '<b class="c-bias">yes</b>', 'indirectly'],
    ],
    reveal: true,
    statement: 'Only w and b are trainable parameters. Learning means finding good values for them.',
    spec: {
      id: 'c06-14', objective: 'Identify w and b as the trainable parameters of a neuron.',
      concepts: ['Trainable parameters'],
      notes: {
        explain: 'Reveal one row at a time. Inputs are data; parameters are what training adjusts; the prediction is computed from both.',
        why: 'Every training algorithm in this course (gradient descent, Part 4) changes parameters only. Never the data.',
        ask: 'How many trainable parameters does a one-input neuron have? (Two.)',
        next: 'Watch numbers flow through the neuron, house by house.',
      },
    },
  }));

  /* 15 ─ step player: five houses through the neuron (Layout D) */
  const HS = E.houses, OPS = 3;
  Deck.slide({
    id: 'c06-15', type: 'animation', tag: 'Try it', title: 'Five houses through one neuron',
    subtitle: 'Step through each operation: input, multiply by w, add b.',
    objective: 'Trace each of Ravi’s five houses through the neuron, one operation at a time.',
    concepts: ['Weighted sum z = wx + b', 'Input', 'Weight as multiplier', 'Bias as addition'],
    html: `
    <svg class="nseq" viewBox="${NeuronSeq.viewBox('prediction')}" style="width:100%"></svg>
    <div class="row" style="gap:44px;margin-top:14px;align-items:flex-start">
      <div class="col" style="flex:1.1">
        <div class="pl"></div>
        <div class="now calc-steps" style="margin-top:16px;font-size:34px;min-height:58px"></div>
      </div>
      <table class="data compact tb" style="flex:1"><tr><th style="text-transform:none;font-size:24px">\\(\\cx{x}\\)</th><th style="text-transform:none;font-size:24px">\\(\\cw{w}\\cx{x}\\)</th><th style="text-transform:none;font-size:24px">\\(\\cy{\\hat{y}}\\)</th><th style="text-transform:none;font-size:24px">actual \\(y\\)</th></tr>
        ${HS.map((h, i) => `<tr data-i="${i}"><td class="c-input">${h.x}</td><td class="wx"></td><td class="yh c-pred b"></td><td>${h.y}</td></tr>`).join('')}</table>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nseq'), tb = body.querySelector('.tb'), now = body.querySelector('.now');
      const render = (k) => {
        const hi = k === 0 ? 0 : Math.floor((k - 1) / OPS), op = k === 0 ? -1 : (k - 1) % OPS, h = HS[hi];
        const upto = op <= 0 ? 'input' : op === 1 ? 'weighted' : 'all';
        NeuronSeq.draw(svg, 'prediction', { x: [h.x], w: [h.w], b: h.b }, { hl: k === 0 ? [] : [['inA'], ['wA', 'wxA'], ['bias', 'z', 'pred']][op], upto });
        HS.forEach((r, i) => {
          const done = i < hi ? 2 : i === hi ? op : -1, tr = tb.querySelector(`tr[data-i="${i}"]`);
          tr.querySelector('.wx').textContent = done >= 1 ? S.fmt(r.wx) : '';
          tr.querySelector('.yh').textContent = done >= 2 ? S.fmt(r.yhat) : '';
          tr.classList.toggle('hl', k > 0 && i === hi);
        });
        now.innerHTML = k === 0 ? '<span class="muted">Press Next to send house 1 in.</span>'
          : op === 0 ? `house ${hi + 1}: <span class="c-input">x = ${h.x}</span>`
            : op === 1 ? `<span class="c-weight">${h.w}</span> × <span class="c-input">${h.x}</span> = ${h.wx}`
              : `${h.wx} <span class="c-bias">${S.fmtTerm(h.b)}</span> = <b class="c-pred">${h.yhat}</b>`;
      };
      UI.player(body.querySelector('.pl'), HS.length * OPS, render, ctx);
    },
    notes: {
      objective: 'Repeat the neuron calculation until it is automatic.',
      explain: 'Each house takes three operations: the input arrives, the weight multiplies, the bias is added. The table fills in as you go; the highlighted elements are the ones working at that moment.',
      expect: 'wx: 10, 20, 30, 40, 50. ŷ: 20, 30, 40, 50, 60 — equal to the actual prices (synthetic, noise-free data).',
      experiments: ['Pause before each "add b" step and ask the class for the answer.', 'Play at 2× to show that the neuron does the same thing every time.'],
      ask: 'Which numbers in the diagram never change from house to house? (2 and 10.)',
      next: 'A popular but misleading belief.',
    },
  });

  /* 16 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does an artificial neuron think?',
    myth: 'An artificial neuron works like a brain cell: it understands houses.',
    fact: 'It computes \\(z = \\cw{w}\\cx{x} + \\cb{b}\\): one multiplication and one addition. Nothing else.',
    why: 'Its power comes from learning good w and b from data, and later from connecting many neurons — not from any understanding.',
    spec: {
      id: 'c06-16', objective: 'Replace the "thinking neuron" belief with the arithmetic it actually performs.',
      notes: {
        explain: 'Belief, fact (step 1), where the power really comes from (step 2).',
        ask: 'Could this neuron price a house by its colour? (Only if colour were turned into a number and given its own weight — Chapter 10.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 17 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A neuron has \\(\\cw{w} = ${K.w}\\) and \\(\\cb{b} = ${K.b}\\). The input is \\(\\cx{x} = ${K.x}\\).<br>Find the weighted input, then \\(z\\) and \\(\\cy{\\hat{y}}\\).`,
    answer: `\\(\\cw{w}\\cx{x} = ${K.w} \\times ${K.x} = ${K.wx}\\)<br>\\(z = ${K.wx} + ${K.b} = ${K.z}\\)<br>\\(\\cy{\\hat{y}} = z = \\mathbf{${K.yhat}}\\)`,
    spec: {
      id: 'c06-17', objective: 'Compute a neuron’s weighted input, sum and prediction for new values.',
      notes: { explain: 'Give 30 seconds; ask for the intermediate value first.', expect: `${K.wx}, then ${K.z}; ŷ = ${K.yhat} (identity activation).`, mistakes: '5 + 2 = 7, then × 3; or 2 × (5 + 3) = 16.', next: 'Vocabulary.' },
    },
  }));

  /* 18 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From Ravi’s rule to the parts of a neuron',
    rows: [
      ['the size of the house', 'input', '\\(x\\)', 'c-input', 'this chapter'],
      ['price per unit of size', 'weight', '\\(w\\)', 'c-weight', 'Ch 07 in depth'],
      ['size converted to lakh', 'weighted input', '\\(wx\\)', '', 'this chapter'],
      ['starting price', 'bias', '\\(b\\)', 'c-bias', 'Ch 08 in depth'],
      ['before the output', 'weighted sum plus bias', '\\(z = wx + b\\)', '', 'this chapter'],
      ['Ravi’s quote', 'prediction', '\\(\\hat{y} = z\\)', 'c-pred', 'this chapter'],
    ],
    spec: {
      id: 'c06-18', objective: 'Map story words to the names and symbols of the neuron’s parts.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 06 in four takeaways',
    lines: [
      { h: 'Input, weight, bias, prediction', d: 'the four parts, always in the same places', c: 'input' },
      { h: 'Multiply, then add', d: `${ONE.w} × ${ONE.x} = ${ONE.wx}; ${ONE.wx} + ${ONE.b} = ${ONE.z}`, c: 'weight' },
      { h: 'z = wx + b, ŷ = z', d: 'for a price the output is z itself', c: 'bias' },
      { h: 'w and b are learned', d: 'the two trainable parameters', c: 'pred' },
    ],
    next: { num: 7, title: 'Understanding weights', text: 'Turn the weight up, down, to zero, below zero — and watch what happens to every prediction.' },
    spec: {
      id: 'c06-19', objective: 'Consolidate the chapter and preview Chapter 07.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"Draw the neuron from memory and put 5, 2 and 3 into it."', next: 'Chapter 07: the weight in depth.' },
    },
  }));
})();
