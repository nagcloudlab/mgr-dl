/* ===========================================================
   Chapter 36 — Multiple neurons                  (Part 6 · CORE)
   Story: one neuron gives Ravi one opinion about a house. XOR (Ch 35) already
   needed two hidden neurons; now several neurons read the SAME house, each with
   its own weights and bias, and produce several different numbers.
   Numbers: NN.ex.p06.ch36 (house [12, 3]; neuron 1 is Part 2's two-input neuron).
   Also defines window.P6: drawing helpers shared by the Part 6 chapter files (c36–c45).
   =========================================================== */
(function () {
  const S = NN.scalar, C = Plot.C;
  const f2 = (v) => S.fmt(v, 2);

  /* ---------------- Part 6 helpers (DOM only; all maths comes from NN.*) ---------------- */
  const P6 = window.P6 = {};
  P6.f2 = f2;
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  /** inline maths safe inside uppercase table headers */
  P6.tx = (tex) => `<span style="text-transform:none;letter-spacing:0">\\(${tex}\\)</span>`;
  P6.sub = (n) => String(n).split('').map((d) => SUB[+d]).join('');

  /** Layered diagram. o: { sizes, cols:[x per layer], cy, gap:[per layer], r, names[l][i] (inside when no value),
      tops[l][i] (label above), topFill(l,i), vals[l][i] (value inside), colors[l], caps[l], capY, edge(l,i,j) → {show, label, hi, t, dy, step},
      nodeStep(l,i), hi(l,i) }. Returns { pos, g }. Re-call after svg.innerHTML = '' to redraw. */
  P6.net = function (svg, o) {
    const r = o.r || 44, colors = o.colors || o.sizes.map((_, l) => (l === 0 ? 'input' : l === o.sizes.length - 1 ? 'pred' : 'act'));
    const gap = (l) => (Array.isArray(o.gap) ? o.gap[l] : o.gap || 170);
    const pos = o.sizes.map((n, l) => Array.from({ length: n }, (_, i) => ({ x: o.cols[l], y: o.cy + (i - (n - 1) / 2) * gap(l) })));
    const arrow = Plot.arrowMarker(svg, '#475569'), arrowHi = Plot.arrowMarker(svg, C.op[0]);
    const gE = Plot.el('g', {}, svg), gL = Plot.el('g', {}, svg), gN = Plot.el('g', {}, svg);
    for (let l = 0; l < o.sizes.length - 1; l++) {
      pos[l].forEach((a, i) => pos[l + 1].forEach((b, j) => {
        const e = (o.edge && o.edge(l, i, j)) || {};
        if (e.show === false) return;
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
        const g = Plot.el('g', e.step != null ? { 'data-step': e.step } : {}, gE);
        Plot.el('line', { x1: a.x + ux * r, y1: a.y + uy * r, x2: b.x - ux * (r + 6), y2: b.y - uy * (r + 6), stroke: e.hi ? (e.color || C.op[0]) : '#94A3B8', 'stroke-width': e.hi ? 3.5 : 2, 'marker-end': `url(#${e.hi ? arrowHi : arrow})` }, g);
        if (e.label) {
          const t = e.t == null ? 0.5 : e.t;
          const lg = Plot.el('g', e.step != null ? { 'data-step': e.step } : {}, gL);
          Plot.el('text', { x: a.x + dx * t, y: a.y + dy * t + (e.dy == null ? -12 : e.dy), 'text-anchor': 'middle', 'font-size': e.fs || 24, 'font-weight': 700, fill: C.weight[2], stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', text: e.label }, lg);
        }
      }));
    }
    pos.forEach((col, l) => col.forEach((p, i) => {
      const c = C[colors[l]];
      const g = Plot.el('g', o.nodeStep && o.nodeStep(l, i) != null ? { 'data-step': o.nodeStep(l, i) } : {}, gN);
      const hi = o.hi && o.hi(l, i);
      Plot.el('circle', { cx: p.x, cy: p.y, r, fill: hi ? c[1] : '#fff', stroke: c[0], 'stroke-width': hi ? 5 : 3 }, g);
      const val = o.vals && o.vals[l] && o.vals[l][i];
      const name = o.names && o.names[l] && o.names[l][i];
      const inside = val != null && val !== '' ? val : name || '';
      Plot.el('text', { x: p.x, y: p.y + (o.fsIn || 28) * 0.36, 'text-anchor': 'middle', 'font-size': o.fsIn || 28, 'font-weight': 700, fill: c[2], text: inside }, g);
      const top = o.tops && o.tops[l] && o.tops[l][i];
      if (top) Plot.el('text', { x: p.x + (o.topDx ? o.topDx(l, i) : 0), y: p.y - r - 14, 'text-anchor': o.topAnchor ? o.topAnchor(l, i) : 'middle', 'font-size': o.fsTop || 24, 'font-weight': 600, fill: o.topFill ? o.topFill(l, i) : c[2], text: top }, g);
    }));
    if (o.caps) o.caps.forEach((t, l) => t && Plot.el('text', { x: o.cols[l], y: o.capY, 'text-anchor': 'middle', 'font-size': o.fsCap || 26, 'font-weight': 700, fill: C.navy[0], text: t }, svg));
    return { pos, r };
  };

  /** p10-style table: one row per input, products shown before the sum. rows: [{ name, x, w, p }] */
  P6.productTable = (rows, o = {}) => `<table class="data" style="width:100%;font-size:${o.fs || 32}px">
      <tr><th>Feature</th><th>Input ${P6.tx('\\cx{x_i}')}</th><th>Weight ${P6.tx(`\\cw{${o.wsym || 'w_i'}}`)}</th><th ${o.pStep ? `data-step="${o.pStep}"` : ''}>Product</th></tr>
      ${rows.map((r) => `<tr><td>${r.name}</td><td class="c-input">${(o.fx || f2)(r.x)}</td><td class="c-weight">${f2(r.w)}</td><td class="b" ${o.pStep ? `data-step="${o.pStep}"` : ''}>${f2(r.p)}</td></tr>`).join('')}</table>`;

  /** numbers inside TeX: real minus handled by KaTeX */
  P6.tn = (v, d = 2) => S.fmt(v, d).replace('−', '-');
  /** TeX bmatrix of a matrix (array of rows) or a row vector (array of numbers); wrap(i,j,txt) can colour entries */
  P6.bm = (A, o = {}) => {
    const R = Array.isArray(A[0]) ? A : [A];
    return `\\begin{bmatrix} ${R.map((r, i) => r.map((v, j) => { const t = v == null ? '\\cdot' : o.fmt ? o.fmt(v) : P6.tn(v, o.d); return o.wrap ? o.wrap(i, j, t) : t; }).join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;
  };

  /** HTML matrix with brackets. o: { rows (labels left), cols (labels above), cls(i,j,v), fmt, fs, id, cellW, color } */
  P6.mat = (A, o = {}) => {
    const fs = o.fs || 30, fmt = o.fmt || f2, cw = o.cellW || 90;
    const br = (side) => `<div style="width:12px;border:3px solid var(--navy);border-${side}:0;border-radius:${side === 'right' ? '6px 0 0 6px' : '0 6px 6px 0'}"></div>`;
    const head = o.cols ? `<tr>${o.rows ? '<td></td>' : ''}<td></td>${o.cols.map((c) => `<td style="font-size:${o.lfs || 20}px;color:var(--muted);font-weight:700;text-align:center;padding:0 4px 4px">${c}</td>`).join('')}<td></td></tr>` : '';
    const body = A.map((r, i) => `<tr>${o.rows ? `<td style="font-size:${o.lfs || 20}px;color:var(--muted);font-weight:700;text-align:right;padding-right:12px;white-space:nowrap">${o.rows[i]}</td>` : ''}${i === 0 ? `<td rowspan="${A.length}" style="padding:0;height:1px"><div style="display:flex;height:100%">${br('right')}</div></td>` : ''}${r.map((v, j) => `<td data-ij="${i}-${j}" class="${o.cls ? o.cls(i, j, v) : ''}" style="min-width:${cw}px;text-align:center;padding:6px 10px;font-size:${fs}px;font-variant-numeric:tabular-nums;border-radius:6px">${fmt(v)}</td>`).join('')}${i === 0 ? `<td rowspan="${A.length}" style="padding:0;height:1px"><div style="display:flex;height:100%">${br('left')}</div></td>` : ''}</tr>`).join('');
    return `<table class="p6m" ${o.id ? `data-m="${o.id}"` : ''} style="border-collapse:separate;border-spacing:0 2px;display:inline-table;vertical-align:middle;height:1px">${head}${body}</table>`;
  };
  /** highlight cells of an HTML matrix: list of [i, j] */
  P6.hlCells = (table, cells, bg) => {
    table.querySelectorAll('td[data-ij]').forEach((td) => { td.style.background = ''; td.style.outline = ''; });
    cells.forEach(([i, j]) => { const td = table.querySelector(`td[data-ij="${i}-${j}"]`); if (td) { td.style.background = bg || 'var(--bias-l)'; td.style.outline = '2px solid var(--bias)'; } });
  };

  /* ===================== Chapter 36 ===================== */
  const E = NN.ex.p06.ch36, X = E.x, NS = E.neurons, ACT = E.act;
  const steps = NS.map((n) => NN.part06.neuronSteps(X, n.w, n.b, ACT));
  const W = NS[0].w.map((_, i) => NS.map((n) => n.w[i]));           // inputs × neurons (for the layer helpers)
  const B = NS.map((n) => n.b);
  const layerNet = { layers: [{ W, b: B, act: ACT }] };
  const F = E.features;
  const relu = NN.activation.relu.f;

  Deck.chapter({ id: 'c36', part: 6, num: 36, title: 'Multiple neurons', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 36, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Multiple neurons', questionStep: 1,
    question: 'One neuron gives Ravi one number about a house. What do several neurons, reading the same house, give him?',
    spec: {
      id: 'c36-01', objective: 'Pose the chapter question: what happens when several neurons read the same inputs?',
      notes: {
        prereq: 'The single neuron (Part 2: z = w₁x₁ + w₂x₂ + b), activations (Part 5: ReLU), and XOR (Ch 35), which needed two hidden neurons.',
        explain: 'Part 6 builds networks. The first step is the smallest one: put several neurons side by side, all looking at the same house.',
        ask: '"If you asked three valuers about the same flat, would they give the same number?"',
        expect: 'No — each weighs size and bedrooms differently. Keep that answer: it is exactly what different weights do.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Shared inputs', d: 'every neuron reads every feature', c: 'input' },
      { h: 'Own weights and bias', d: 'each neuron has its own wᵢⱼ and bⱼ', c: 'weight' },
      { h: 'Compute every output', d: 'products → sum → bias → activation, per neuron', c: 'act' },
      { h: 'Different views of one house', d: 'several neurons = several new features', c: 'pred' },
    ],
    footnote: 'Outcome: you can compute the outputs of several neurons that share the same inputs.',
    spec: {
      id: 'c36-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in the same order.', prereq: 'Chapter 35: XOR needed a hidden layer of two neurons.', next: 'Start from the one neuron Ravi already has.' },
    },
  }));

  /* 3 ─ problem: one neuron, one number */
  const s1 = steps[0];
  Deck.slide({
    id: 'c36-03', type: 'problem-statement', scene: 'Scene 1', title: 'One neuron gives one number',
    objective: 'Recall the two-input neuron and see that it summarises a house in a single number.',
    concepts: ['Independent neurons'],
    html: `
    <div style="margin-top:20px">${T.compose({
      terms: [
        { lbl: `${F[0].name} × <span class="c-weight">weight</span>`, val: `${f2(X[0])}×<span class="c-weight">${f2(NS[0].w[0])}</span>`, c: 'x' },
        { lbl: `${F[1].name} × <span class="c-weight">weight</span>`, val: `${f2(X[1])}×<span class="c-weight">${f2(NS[0].w[1])}</span>`, c: 'x' },
        { lbl: 'bias', val: f2(NS[0].b), c: 'b' },
        { lbl: 'one number', val: f2(s1.z), c: 'y', step: 1 },
      ],
      ops: ['+', '+', '='],
      scale: 0.8, name: 'Part 2’s neuron: 1,200 sq. ft., 3 bedrooms', tex: `\\cw{2}\\cx{x_1} + \\cw{4}\\cx{x_2} + \\cb{6}`,
    })}</div>
    <div class="statement" data-step="2" style="margin-top:56px">One neuron = one summary of the house. XOR already needed two.</div>`,
    notes: {
      objective: 'Recall the single neuron with the exact numbers from Part 2.',
      prereq: 'Weighted sum and bias: z = w₁x₁ + w₂x₂ + b.',
      explain: `Same house as Chapter 12: size x₁ = 12 (1,200 sq. ft.), bedrooms x₂ = 3. Weights 2 and 4, bias 6. Step 1 shows the result 24 + 12 + 6 = 42. Step 2: one neuron squeezes everything it knows about the house into ONE number.`,
      why: 'Chapter 35 showed one neuron cannot draw a bent boundary (XOR). Several neurons can each produce a different number, and a later neuron can combine them.',
      math: 'z = w₁x₁ + w₂x₂ + b = 2·12 + 4·3 + 6 = 24 + 12 + 6 = 42. Identity output here: the value is 42.',
      ask: 'What other "summary" of a house might be useful, besides a price estimate? (Space per bedroom, how family-friendly it is …)',
      expect: '42.',
      next: 'Add more neurons that read the same house.',
    },
  });

  /* 4 ─ several neurons share the inputs (connections progressively) */
  const diagram = (svg, o = {}) => P6.net(svg, Object.assign({
    sizes: [2, 3], cols: [260, 1060], cy: 250, gap: [230, 170], r: 50, capY: 520,
    tops: [[`${F[0].name} x₁`, `${F[1].name} x₂`], NS.map((n) => n.name)],
    names: [['x₁', 'x₂'], ['n₁', 'n₂', 'n₃']],
    colors: ['input', 'act'], caps: ['Input features', 'Neurons'],
  }, o));
  Deck.slide({
    id: 'c36-04', type: 'architecture-diagram', title: 'Several neurons read the same inputs',
    subtitle: 'Connections appear one neuron at a time.',
    objective: 'See that every neuron receives every input feature.',
    concepts: ['Shared inputs', 'Independent neurons'],
    html: `<svg viewBox="0 0 1400 540" style="width:100%;max-height:540px"></svg>
      <div class="statement" data-step="4" style="margin-top:4px">Every neuron reads every input.</div>`,
    mount(body) {
      diagram(body.querySelector('svg'), { edge: (l, i, j) => ({ step: j + 1 }), nodeStep: (l, i) => (l === 1 && i > 0 ? i + 1 : null) });
    },
    notes: {
      objective: 'Picture several neurons attached to the same inputs.',
      explain: 'Step 1: neuron 1 gets both inputs (the neuron from Part 2). Step 2: neuron 2 appears and also gets both inputs. Step 3: neuron 3. Step 4: the rule.',
      why: 'The inputs are not used up: every neuron gets its own copy of x₁ and x₂. That is why one input has several outgoing arrows.',
      math: 'With 2 inputs and 3 neurons there are 2 × 3 = 6 connections, each with its own weight (Chapter 41 counts them).',
      ask: 'How many arrows would 3 inputs and 4 neurons need? (12.)',
      whiteboard: 'Draw two input circles; add neurons one by one, each with two arrows. Count arrows as you go.',
      next: 'If they all read the same inputs, what makes them different?',
    },
  });

  /* 5 ─ each neuron has its own weights and bias (Layout B) */
  Deck.slide({
    id: 'c36-05', type: 'data-table', valign: 'center', title: 'Each neuron has its own weights and bias',
    objective: 'Recognise that different neurons have different weights and biases.',
    concepts: ['Different weights and biases'],
    html: `
    <div class="row" style="gap:70px;align-items:center;margin-top:10px">
      <div style="flex:1.7">
        <table class="data" style="width:100%;font-size:34px">
          <tr><th>Neuron</th><th>Size weight ${P6.tx('\\cw{w_{1j}}')}</th><th>Bedrooms weight ${P6.tx('\\cw{w_{2j}}')}</th><th>Bias ${P6.tx('\\cb{b_j}')}</th></tr>
          ${NS.map((n, j) => `<tr data-step="${j + 1}"><td style="white-space:nowrap">${n.name}</td><td class="c-weight b">${f2(n.w[0])}</td><td class="c-weight b">${f2(n.w[1])}</td><td class="c-bias b">${f2(n.b)}</td></tr>`).join('')}
        </table>
        <p class="small muted" style="margin-top:14px">\\(j\\) = the neuron’s number (1, 2 or 3). So \\(\\cw{w_{22}} = ${P6.tn(NS[1].w[1])}\\) is the bedrooms weight of neuron 2.</p>
      </div>
      <div class="col">
        <p class="lead" data-step="4">Same house, same inputs.</p>
        <p class="lead" data-step="4">Different weights → <b>different outputs</b>.</p>
      </div>
    </div>
    <div class="statement" data-step="5" style="margin-top:50px">A neuron is defined by its weights and its bias.</div>`,
    notes: {
      objective: 'Each neuron owns its parameters.',
      explain: 'One row per click. Neuron 1 is the Part-2 neuron. Neuron 2 likes size but strongly dislikes bedrooms (weight −5). Neuron 3 uses small weights and a negative bias.',
      why: 'Inputs are shared; parameters are not. That is the only thing that makes the neurons differ — and training will choose these numbers (Part 7).',
      math: 'We now need two indices: w_{ij} is the weight from input i to neuron j. So w₂₂ = −5 is "bedrooms → neuron 2". b_j is the bias of neuron j.',
      mistakes: 'Reading w₁₂ as "weight 12". It is w with index 1 (input) and index 2 (neuron), read "w one-two".',
      ask: 'Which neuron cares most about bedrooms? (Neuron 2 — weight −5, the largest in size, and negative.)',
      next: 'Compute neuron 1 by hand.',
    },
  });

  /* 6, 7 ─ manual calculation per neuron (products before the sum) */
  const neuronSlide = (j, id, title, extra) => {
    const n = NS[j], s = steps[j];
    const rows = F.map((f, i) => ({ name: f.name, x: X[i], w: n.w[i], p: s.products[i] }));
    const negZ = s.z < 0;
    return {
      id, type: 'step-calculation', title, valign: 'center',
      objective: `Compute neuron ${j + 1}'s output: products, sum, bias, then ReLU.`,
      concepts: ['Different outputs'],
      html: `
      <div class="row" style="gap:70px;align-items:flex-start">
        <div style="flex:1.15">${P6.productTable(rows, { wsym: `w_{i${j + 1}}`, pStep: 1, fs: 38 })}</div>
        <div class="col calc-steps" style="font-size:46px;line-height:1.8;padding-top:10px">
          <div data-step="2">${s.products.map((p, k) => (k ? S.fmtTerm(p) : f2(p))).join(' ')} = ${f2(s.sum)}</div>
          <div data-step="3">${f2(s.sum)} <span class="c-bias">${S.fmtTerm(n.b)}</span> = <b>${f2(s.z)}</b> <span class="small muted">= z${P6.sub(j + 1)}</span></div>
          <div data-step="4"><span class="c-act">ReLU</span>(${f2(s.z)}) = <b class="c-act">${f2(s.a)}</b> <span class="small muted">= a${P6.sub(j + 1)}</span></div>
        </div>
      </div>
      <div class="statement" data-step="5" style="margin-top:46px">${extra}</div>`,
      notes: {
        objective: `One neuron by hand: neuron ${j + 1}.`,
        prereq: 'Weighted sum (Part 2) and ReLU(z) = max(0, z) (Part 5).',
        explain: `Step 1 fills the products column (p10 rule: products before the sum). Step 2 adds them. Step 3 adds the bias b${P6.sub(j + 1)}. Step 4 applies ReLU.`,
        math: `z${P6.sub(j + 1)} = w₁${P6.sub(j + 1)}x₁ + w₂${P6.sub(j + 1)}x₂ + b${P6.sub(j + 1)} = ${f2(n.w[0])}·${f2(X[0])} + ${S.paren(n.w[1])}·${f2(X[1])} ${S.fmtTerm(n.b)} = ${s.products.map((p, k) => (k ? S.fmtTerm(p) : f2(p))).join(' ')} ${S.fmtTerm(n.b)} = ${f2(s.z)}. a${P6.sub(j + 1)} = ReLU(${f2(s.z)}) = ${f2(s.a)}.`,
        mistakes: negZ ? 'Writing 12 + −15. Subtracting a negative product is shown as "12 − 15". And ReLU of a negative number is 0, not the positive version (it is not an absolute value).' : 'Forgetting the bias, or adding it before multiplying.',
        expect: `Products ${s.products.map(f2).join(' and ')}; sum ${f2(s.sum)}; z = ${f2(s.z)}; a = ${f2(s.a)}.`,
        ask: negZ ? 'Why is the output 0 when z is −1? (ReLU passes only positive values.)' : 'Have we seen 42 before? (Yes — Part 2. Same neuron.)',
        whiteboard: 'Write the four-column table; fill the products, then the sum, then the bias, then the activation.',
        next: j === 0 ? 'Neuron 2: same inputs, different weights.' : 'Now all three neurons, operation by operation.',
      },
    };
  };
  Deck.slide(neuronSlide(0, 'c36-06', 'Neuron 1, by hand', 'Neuron 1 gives 42 — the same neuron as in Part 2.'));
  Deck.slide(neuronSlide(1, 'c36-07', 'Neuron 2: same inputs, different weights', 'Same house, different weights: neuron 2 outputs 0.'));

  /* 8 ─ all neurons, operation by operation (UI.player) */
  const ops = NN.part06.forwardOps(layerNet, X);
  Deck.slide({
    id: 'c36-08', type: 'animation', title: 'All three neurons, one operation at a time',
    objective: 'Follow every multiplication, sum, bias and activation for three neurons reading the same house.',
    concepts: ['Parallel computations', 'Different outputs'],
    html: `
    <div class="row" style="gap:40px;align-items:flex-start">
      <div style="flex:1"><svg viewBox="0 0 700 600" style="width:100%"></svg></div>
      <div class="col" style="flex:1.2;padding-top:20px">
        <table class="data optab" style="width:100%;font-size:34px"></table>
        <p class="now" style="font-size:28px;margin:22px 0 0;min-height:44px;color:var(--navy)"></p>
        <div class="pl" style="margin-top:18px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), tab = body.querySelector('.optab'), now = body.querySelector('.now');
      const cols = ['product', 'product', 'sum', 'bias', 'act'];
      const render = (k) => {
        const done = ops.slice(0, k), cur = k ? ops[k - 1] : null;
        svg.innerHTML = '';
        const outVal = (j) => { const o = done.find((d) => d.neuron === j && d.kind === 'act'); return o ? f2(o.value) : null; };
        P6.net(svg, {
          sizes: [2, 3], cols: [110, 580], cy: 280, gap: [260, 185], r: 54, capY: 590,
          tops: [['x₁', 'x₂'], ['neuron 1', 'neuron 2', 'neuron 3']], vals: [X.map(f2), [0, 1, 2].map(outVal)], names: [[], ['n₁', 'n₂', 'n₃']],
          colors: ['input', 'act'], caps: ['Inputs', 'Outputs'],
          edge: (l, i, j) => ({ hi: cur && cur.neuron === j && (cur.kind !== 'product' || cur.i === i) }),
          hi: (l, i) => l === 1 && cur && cur.neuron === i,
        });
        tab.innerHTML = `<tr><th>Neuron</th><th>${P6.tx('\\cx{x_1}\\cw{w_{1j}}')}</th><th>${P6.tx('\\cx{x_2}\\cw{w_{2j}}')}</th><th>Sum</th><th>${P6.tx('z_j')}</th><th>${P6.tx('\\ca{a_j}')}</th></tr>` +
          NS.map((n, j) => `<tr><td>${j + 1}</td>${cols.map((kind, c) => {
            const idx = ops.findIndex((o) => o.neuron === j && o.kind === kind && (kind !== 'product' || o.i === c));
            const on = idx < k, isCur = idx === k - 1;
            return `<td class="${kind === 'act' ? 'c-act b' : ''}" style="${isCur ? 'background:var(--bias-l);font-weight:700' : ''}">${on ? f2(ops[idx].value) : '·'}</td>`;
          }).join('')}</tr>`).join('');
        if (window.renderMathInElement) renderMathInElement(tab, Deck.KATEX_OPTS);
        if (!cur) now.innerHTML = '<span class="muted">Press Next: neuron 1 multiplies first.</span>';
        else {
          const j = cur.neuron + 1;
          now.innerHTML = cur.kind === 'product' ? `Neuron ${j}: ${f2(cur.input)} × ${S.paren(cur.weight)} = <b>${f2(cur.value)}</b>`
            : cur.kind === 'sum' ? `Neuron ${j}: add the products → <b>${f2(cur.value)}</b>`
              : cur.kind === 'bias' ? `Neuron ${j}: add the bias <span class="c-bias">${S.fmtTerm(cur.bias)}</span> → z = <b>${f2(cur.value)}</b>`
                : `Neuron ${j}: <span class="c-act">ReLU</span>(${f2(cur.z)}) = <b class="c-act">${f2(cur.value)}</b>`;
        }
      };
      UI.player(body.querySelector('.pl'), ops.length, render, ctx);
    },
    notes: {
      objective: 'See every elementary operation for all three neurons.',
      explain: `${ops.length} operations: for each neuron two products, a sum, the bias, the activation. The current cell is highlighted; the diagram highlights the edge being used.`,
      why: 'The table is the honest picture of the work: 6 multiplications, 3 sums, 3 bias additions, 3 activations. Chapter 38 will do all the multiplications and sums in one matrix product.',
      math: `Results: z = (${steps.map((s) => f2(s.z)).join(', ')}), a = (${steps.map((s) => f2(s.a)).join(', ')}).`,
      expect: 'Neuron 3: 6 + 6 − 4 = 8, ReLU 8.',
      ask: 'Pause before neuron 3\'s bias: what will z₃ be? (12 − 4 = 8.)',
      experiments: ['Play at 0.5× for a first pass; then use Prev/Next to revisit neuron 2’s negative product.'],
      next: 'Write the rule once for any neuron j.',
    },
  });

  /* 9 ─ formula for neuron j */
  Deck.slide(T.formula({
    title: 'One rule for every neuron j',
    tex: `\\ca{a_j} = f\\big(\\cw{w_{1j}}\\cx{x_1} + \\cw{w_{2j}}\\cx{x_2} + \\cb{b_j}\\big)`,
    legend: [
      { tex: 'j', meaning: `which neuron: 1, 2 or 3` },
      { tex: '\\cw{w_{ij}}', meaning: `weight from input i to neuron j, e.g. \\(\\cw{w_{22}} = ${f2(NS[1].w[1])}\\)` },
      { tex: '\\cb{b_j}', meaning: `bias of neuron j, e.g. \\(\\cb{b_3} = ${f2(NS[2].b)}\\)` },
      { tex: '\\ca{f}', meaning: 'the activation (here ReLU), the same for the three neurons' },
    ],
    reveal: true,
    spec: {
      id: 'c36-09', objective: 'Write the output of neuron j with double-indexed weights wᵢⱼ.',
      concepts: ['Different weights and biases'],
      notes: {
        objective: 'Introduce the index convention used for the rest of the course.',
        explain: 'Reveal one symbol per click. The inputs have no j: they are shared. Everything with a j belongs to one neuron.',
        math: 'wᵢⱼ: first index = input i (where the arrow starts), second index = neuron j (where it ends). This matches MATHEMATICS-STANDARDS: W is inputs × neurons, so wᵢⱼ sits in row i, column j (Chapter 37).',
        mistakes: 'Swapping the indices. Some textbooks write w_{ji}; in this course the first index is always the input.',
        ask: 'Which weight connects bedrooms to neuron 3? (w₂₃ = 2.)',
        whiteboard: 'Draw one arrow from x₂ to neuron 3 and label it w₂₃: "from 2, to 3".',
        next: 'Do the neurons need each other?',
      },
    },
  }));

  /* 10 ─ parallel computations */
  Deck.slide(T.concept({
    title: 'The neurons do not wait for each other',
    hero: `<div class="row" style="gap:56px;align-items:flex-start;justify-content:center;width:100%">
      ${NS.map((n, j) => `<div style="text-align:center" data-step="${j === 0 ? 0 : 1}">
        <div class="label c-act" style="font-size:22px">${n.name}</div>
        <div class="math-md">\\(${f2(n.w[0])}\\cdot${f2(X[0])} ${n.w[1] < 0 ? '-' : '+'} ${f2(Math.abs(n.w[1]))}\\cdot${f2(X[1])} ${n.b < 0 ? '-' : '+'} ${f2(Math.abs(n.b))}\\)</div>
        <div style="font-size:72px;font-weight:700;color:var(--navy);margin-top:12px">${f2(steps[j].z)}</div>
        <div class="small muted">weighted sum \\(z_${j + 1}\\), before ReLU</div>
      </div>`).join('')}</div>`,
    line: 'Each calculation uses only the inputs and its own parameters.', lineStep: 2,
    takeaway: 'Several neurons can be computed at the same time: in parallel.', takeawayStep: 3,
    spec: {
      id: 'c36-10', objective: 'Recognise that neurons in the same group can be computed independently, in parallel.',
      concepts: ['Parallel computations'],
      notes: {
        objective: 'Independence → parallelism.',
        explain: 'Step 1 shows the other two neurons beside the first. Nothing in neuron 2 uses neuron 1\'s result. Step 2 says why. Step 3: they can run at the same time.',
        why: 'This is why graphics processors (GPUs) are so fast for neural networks: thousands of independent multiply-adds at once. In maths, the same independence lets us write all neurons as one matrix product (Chapter 38).',
        math: 'z₁, z₂, z₃ each depend on x₁, x₂ and their own wᵢⱼ, bⱼ only.',
        ask: 'Would the order 3, 1, 2 change any result? (No.)',
        next: 'Try it with your own house.',
      },
    },
  }));

  /* 11 ─ multiple neuron calculator (Layout D) */
  Deck.slide({
    id: 'c36-11', type: 'interactive-calculator', tag: 'Try it', title: 'Multiple neuron calculator',
    objective: 'Change the shared inputs and watch every neuron’s output change at once.',
    concepts: ['Shared inputs', 'Different outputs'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.05"><svg viewBox="0 0 760 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc io-in"></div>
        <table class="data compact out" style="width:100%;margin-top:14px"></table>
        <div class="btns no-print" style="margin-top:14px;justify-content:space-between"><span class="small muted">ReLU on every neuron</span><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), out = body.querySelector('.out');
      UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: 'Size x₁', unit: '100 sq. ft.', min: E.range.x1[0], max: E.range.x1[1], step: 0.5, value: X[0], color: 'input' },
        { key: 'x2', name: 'Bedrooms x₂', min: E.range.x2[0], max: E.range.x2[1], step: 1, value: X[1], color: 'input' },
      ], ctx, (v) => {
        const x = [v.x1, v.x2], st = NN.part06.layerSteps(x, W, B, ACT);
        svg.innerHTML = '';
        P6.net(svg, {
          sizes: [2, 3], cols: [130, 600], cy: 260, gap: [240, 170], r: 52, capY: 545,
          tops: [['size', 'bedrooms'], NS.map((n) => n.name)], vals: [x.map(f2), st.map((s) => f2(s.a))],
          colors: ['input', 'act'], caps: ['Inputs', 'Outputs'], fsIn: 28,
        });
        out.innerHTML = `<tr><th>Neuron</th><th>z</th><th>a = ReLU(z)</th></tr>` + st.map((s, j) => `<tr><td>${j + 1}</td><td>${f2(s.z)}</td><td class="c-act b">${f2(s.a)}</td></tr>`).join('');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel that one change of input moves every neuron, each in its own way.',
      explain: 'Two shared inputs, three neurons with fixed weights. The table shows z before and a after ReLU.',
      experiments: ['Default (12, 3): a = (42, 0, 8).', 'Bedrooms 2: neuron 2 becomes 12 − 10 + 2 = 4 — it switches on.', 'Size 30, bedrooms 3: neuron 2 = 30 − 15 + 2 = 17.', 'Size 1, bedrooms 6: neuron 3 = 0.5 + 12 − 4 = 8.5 while neuron 2 stays 0.', 'Type 12.5 into the size field: exact entry; an out-of-range 50 is rejected.'],
      math: 'All values come from NN.part06.layerSteps (NN.vector.dot + bias + NN.activation.relu).',
      ask: 'Can you find a house where neuron 2 is the largest output? (Large size, one bedroom: 30, 1 → 27.)',
      next: 'Look at each neuron as a function of size.',
    },
  });

  /* 12 ─ different transformations (graph) */
  Deck.slide({
    id: 'c36-12', type: 'graph-exploration', title: 'Three neurons, three different views of size',
    subtitle: 'Bedrooms fixed at 3; each line is one neuron’s output as size changes.',
    objective: 'See that neurons with different weights transform the same input into different features.',
    concepts: ['Learning different transformations'],
    html: `<div class="row" style="gap:44px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col"><p class="lead" style="font-size:32px">One input, three outputs, three shapes: steep, late, gentle.</p>
      <div class="statement" data-step="1" style="margin-top:30px;font-size:34px">Each neuron builds a new feature from the same house.</div></div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [0, 80], box: [100, 50, 760, 400], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 20, 40, 60, 80], xlabel: 'Size x₁ (100 sq. ft.)', ylabel: 'Neuron output a', fs: 22 });
      const dash = [null, '14 8', '4 6'];
      NS.forEach((n, j) => G.curve((s) => NN.part06.neuronSteps([s, X[1]], n.w, n.b, ACT).a, { stroke: [C.act[0], C.weight[0], C.input[0]][j], 'stroke-dasharray': dash[j], 'stroke-width': 4.5 }));
      Plot.legend(svg, 110, 18, NS.map((n, j) => ({ kind: 'line', color: [C.act[0], C.weight[0], C.input[0]][j], dash: dash[j], label: n.name })), 22);
      const cols = [C.act[0], C.weight[0], C.input[0]];
      const mark = (j) => { const a = steps[j].a; Plot.el('circle', { cx: G.sx(X[0]), cy: G.sy(a), r: 8, fill: '#fff', stroke: C.navy[0], 'stroke-width': 3 }, G.plot); };
      [0, 1, 2].forEach(mark);
      Plot.el('line', { x1: G.sx(X[0]), x2: G.sx(X[0]), y1: G.T, y2: G.T + G.H, stroke: '#6B7280', 'stroke-dasharray': '4 5', 'stroke-width': 1.5 }, G.plot);
      Plot.el('text', { x: G.sx(X[0]) + 10, y: G.T + 26, 'font-size': 22, fill: C.navy[0], text: 'size 12' }, svg);
      // values at size 12 and a direct label for each line's shape
      const txt = (x, y, t, fill, anchor) => Plot.el('text', { x, y, 'font-size': 22, 'font-weight': 700, fill, 'text-anchor': anchor || 'start', stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', text: t }, svg);
      txt(G.sx(X[0]) - 14, G.sy(steps[0].a) - 4, f2(steps[0].a), cols[0], 'end');
      txt(G.sx(X[0]) - 14, G.sy(steps[2].a) - 10, f2(steps[2].a), cols[2], 'end');
      txt(G.sx(X[0]) - 14, G.sy(0) - 10, f2(steps[1].a), cols[1], 'end');
      txt(G.sx(18), G.sy(66), 'neuron 1: steep', cols[0], 'end');
      const k2 = -(NS[1].w[1] * X[1] + NS[1].b) / NS[1].w[0];                        // where neuron 2 switches on (13)
      txt(G.sx(k2) + 30, G.sy(30), `neuron 2: 0 until size ${f2(k2)}, then rises`, cols[1]);
      Plot.el('line', { x1: G.sx(k2) + 40, y1: G.sy(27), x2: G.sx(k2) + 4, y2: G.sy(2.5), stroke: cols[1], 'stroke-width': 2, 'marker-end': `url(#${Plot.arrowMarker(svg, cols[1])})` }, svg);
      txt(G.sx(1), G.sy(12), 'neuron 3: gentle', cols[2]);
    },
    notes: {
      objective: 'Neurons are transformations: same input, different output curves.',
      explain: 'With bedrooms fixed at 3, each neuron is a function of size only. Neuron 1 = ReLU(2s + 18): steep. Neuron 2 = ReLU(s − 13): zero until size 13, then rises. Neuron 3 = ReLU(0.5s + 2): gentle. Circles mark size 12: 42, 0 and 8.',
      why: 'This is the key idea of hidden layers (Chapter 42): the neurons turn the raw features into new features. A later neuron can combine "late" and "steep" curves into shapes no single neuron can make — exactly how XOR was solved.',
      math: `With x₂ = 3: z₁ = 2s + 12 + 6 = 2s + 18; z₂ = s − 15 + 2 = s − 13; z₃ = 0.5s + 6 − 4 = 0.5s + 2.`,
      ask: 'Where does neuron 2 switch on? (Size 13: s − 13 = 0.)',
      mistakes: 'Assuming the lines are different only in steepness. Their kinks (where ReLU switches on) are at different places too.',
      next: 'A tempting but wrong belief.',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Are neurons that share inputs redundant?',
    myth: 'They read the same inputs, so they must produce the same answer.',
    fact: 'Each neuron has its <b>own weights and bias</b>, so each computes a different number.',
    why: 'Only if two neurons had identical weights and biases would they be copies. Training starts from different random weights so they can learn different things (Chapter 57).',
    spec: {
      id: 'c36-13', objective: 'Correct the belief that neurons with shared inputs are redundant.',
      notes: {
        explain: 'Belief, then fact (step 1), then why (step 2).',
        why: 'If all neurons started with equal weights, gradient descent would update them equally forever ("symmetry"). Random initialisation breaks the symmetry.',
        ask: 'What would happen if neurons 1 and 3 had exactly the same weights and bias? (Same output: one of them is wasted.)',
        next: 'Check yourself with a new house.',
      },
    },
  }));

  /* 14 ─ knowledge check */
  const K = E.check.x, kst = NN.part06.layerSteps(K, W, B, ACT);
  Deck.slide(T.check({
    question: `A house of ${f2(K[0] * 100).replace(/(\d)(\d{3})$/, '$1,$2')} sq. ft. with ${K[1]} bedrooms: \\(\\cx{x_1} = ${f2(K[0])},\\ \\cx{x_2} = ${f2(K[1])}\\).<p style="margin-top:18px">Compute \\(z_j\\) and \\(\\ca{a_j}\\) for the three neurons.</p>`,
    work: `<div style="font-family:Inter,sans-serif;font-size:30px;line-height:1.9">${NS.map((n, j) => `Neuron ${j + 1}: \\(z_${j + 1} = \\cw{${P6.tn(n.w[0])}}\\cdot\\cx{${P6.tn(K[0])}} ${n.w[1] < 0 ? '-' : '+'} \\cw{${P6.tn(Math.abs(n.w[1]))}}\\cdot\\cx{${P6.tn(K[1])}} ${n.b < 0 ? '-' : '+'} \\cb{${P6.tn(Math.abs(n.b))}}\\)`).join('<br>')}<div class="small muted">then \\(\\ca{a_j} = \\text{ReLU}(z_j)\\): negative becomes 0</div></div>`,
    answer: `<div style="font-size:30px;line-height:1.9">${kst.map((s, j) => `\\(z_${j + 1} = ${s.products.map((p, k) => (k ? (p < 0 ? '- ' : '+ ') + P6.tn(Math.abs(p)) : P6.tn(p))).join(' ')} ${NS[j].b < 0 ? '-' : '+'} ${P6.tn(Math.abs(NS[j].b))} = \\mathbf{${P6.tn(s.z)}}\\), \\(\\ca{a_${j + 1} = ${P6.tn(s.a)}}\\)`).join('<br>')}<div class="small muted">All three \\(z\\) are positive, so ReLU keeps them.</div></div>`,
    spec: {
      id: 'c36-14', objective: 'Compute the outputs of three neurons for a new house.',
      notes: {
        explain: 'Same three neurons, new inputs. Give 60 seconds, then reveal.',
        expect: `z = (${kst.map((s) => f2(s.z)).join(', ')}); all positive, so a = z.`,
        mistakes: 'Neuron 2: 10 − 10 + 2 = 2, not −2 (the bias is +2). Neuron 3: 0.5 × 10 = 5, then 5 + 4 − 4 = 5.',
        next: 'Name what we have used.',
      },
    },
  }));

  /* 15 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the facts about the house', 'shared inputs', '\\(\\cx{x_1}, \\cx{x_2}\\)', 'c-input', 'Chapter 11'],
      ['one valuer', 'neuron j', '\\(j = 1, 2, 3\\)', '', 'this chapter'],
      ['how much valuer j cares about fact i', 'weight', '\\(\\cw{w_{ij}}\\)', 'c-weight', 'this chapter'],
      ['valuer j’s starting point', 'bias', '\\(\\cb{b_j}\\)', 'c-bias', 'this chapter'],
      ['valuer j’s verdict', 'activation (output)', '\\(\\ca{a_j} = \\ca{f}(z_j)\\)', 'c-act', 'this chapter'],
    ],
    spec: {
      id: 'c36-15', objective: 'Map the story words to the symbols for several neurons.',
      notes: { explain: 'One row per click. The new thing is the second index j on everything that belongs to one neuron.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 36 in four takeaways',
    lines: [
      { h: 'Shared inputs', d: 'every neuron reads x₁ and x₂', c: 'input' },
      { h: 'Own parameters', d: 'wᵢⱼ: input i → neuron j; bias bⱼ', c: 'weight' },
      { h: 'Same recipe, per neuron', d: 'products → sum → bias → ReLU', c: 'act' },
      { h: 'Several new features', d: `(${steps.map((s) => f2(s.a)).join(', ')}) for one house`, c: 'pred' },
    ],
    next: { num: 37, title: 'Matrices', text: 'Six weights in three neurons: one table of numbers, written as a matrix W.' },
    spec: {
      id: 'c36-16', objective: 'Consolidate the chapter and preview Chapter 37.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"How would you store all six weights neatly?" (A table with one row per input and one column per neuron — Chapter 37.)',
        next: 'Chapter 37: the weights of a layer as a matrix.',
      },
    },
  }));
})();
