/* ===========================================================
   Chapter 41 — Parameter counting                (Part 6 · CORE)
   Story: before training, Ravi asks how many numbers the network must learn.
   One neuron → one layer → the rule n_in·n_out + n_out per layer → whole networks.
   Width grows the count quadratically. Same count, different shapes (3-4-4-1 vs 3-8-1).
   Numbers: NN.ex.p06.ch41, all counts from NN.network.paramCount.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch41, N = NN.network, P6 = window.P6, C = Plot.C;
  const pc = (s) => N.paramCount(s);
  const nIn = E.neuron.inputs, L = E.layer, Lp = pc(L).layers[0];
  const nets = E.nets.map((s) => ({ s, p: pc(s) }));
  const ex = (s) => pc(s).layers.map((l) => `(${l.inputs} × ${l.neurons} + ${l.neurons})`).join(' + ');
  const names = (sizes) => sizes.map((n, l) => Array.from({ length: n }, (_, k) => (l === 0 ? `x${P6.sub(k + 1)}` : l === sizes.length - 1 ? (n > 1 ? `ŷ${P6.sub(k + 1)}` : 'ŷ') : `h${P6.sub(k + 1)}`)));
  const K = E.check, KP = pc(K);

  Deck.chapter({ id: 'c41', part: 6, num: 41, title: 'Parameter counting', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 41, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Parameter counting', questionStep: 1,
    question: 'Before training starts, how many numbers will the network have to learn?',
    spec: {
      id: 'c41-01', objective: 'Pose the chapter question: how many trainable parameters does a network have?',
      notes: {
        prereq: 'Dense layer W (n_in × n_out) and b (1 × n_out) (Ch 39); architecture strings such as 3–4–1 (Ch 40).',
        explain: 'Every weight and every bias is a number that gradient descent must adjust. Counting them tells us the size of the search, the memory needed and the risk of overfitting.',
        ask: '"Guess: how many parameters in the 2–2–1 XOR network?"',
        expect: 'Many will count only the 6 arrows; the answer is 9.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'One neuron', d: 'one weight per input, plus one bias', c: 'weight' },
      { h: 'One layer', d: 'inputs × neurons weights, plus one bias per neuron', c: 'bias' },
      { h: 'Whole network', d: 'add the layers', c: 'act' },
      { h: 'Why it matters', d: 'width grows the count fast', c: 'loss' },
    ],
    footnote: 'Outcome: you can count the parameters of any MLP by hand.',
    spec: {
      id: 'c41-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 39–40.', next: 'Start with one neuron.' },
    },
  }));

  /* 3 ─ one neuron */
  Deck.slide({
    id: 'c41-03', type: 'concept', title: 'One neuron: one weight per input, plus a bias',
    objective: 'Count the parameters of a single neuron.',
    concepts: ['Weights and bias of one neuron'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.3"><svg viewBox="0 0 800 470" style="width:100%"></svg></div>
      <div class="col" style="text-align:center">
        <div style="font-size:40px;line-height:1.6"><div><span class="c-weight">${nIn} weights</span></div><div data-step="1"><span class="c-bias">+ 1 bias</span></div><div data-step="2" style="border-top:3px solid var(--navy);margin-top:10px;padding-top:10px"><b>= ${nIn + 1} parameters</b></div></div>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:10px">A neuron with n inputs has n + 1 parameters.</div>`,
    mount(body) {
      P6.net(body.querySelector('svg'), {
        sizes: [nIn, 1], cols: [150, 600], cy: 220, gap: [150, 0], r: 48, capY: 455,
        names: [['size', 'beds', 'age'], ['a']], colors: ['input', 'act'], caps: ['Inputs', 'Neuron'],
        edge: (l, i) => ({ label: `w${P6.sub(i + 1)}` }),
        tops: [null, ['+ bias b']], topFill: () => C.bias[2], fsTop: 28,
      });
    },
    notes: {
      objective: 'The atom of counting.',
      explain: 'Ravi’s stage-3 features: size, bedrooms, age. Each arrow carries one weight (purple). Step 1: the bias (brown) is one more number. Step 2: total 4.',
      math: 'z = w₁x₁ + w₂x₂ + w₃x₃ + b: 3 weights + 1 bias = 4 trainable parameters.',
      mistakes: 'Forgetting the bias. Counting the inputs as parameters: inputs are data, not learned.',
      ask: 'A neuron reading 10 features? (11 parameters.)',
      next: 'A whole layer.',
    },
  });

  /* 4 ─ one layer */
  Deck.slide({
    id: 'c41-04', type: 'concept', title: 'One layer: count W and b',
    objective: 'Count the parameters of a dense layer from the shapes of W and b.',
    concepts: ['Weights and biases of one layer'],
    valign: 'center',
    html: `<div class="row" style="gap:80px;align-items:center;justify-content:center">
      <div style="text-align:center"><div class="math-lg" style="font-size:54px">\\(\\cw{\\mW} \\in \\mathbb{R}^{${L[0]} \\times ${L[1]}}\\)</div><div class="lead" style="margin-top:14px"><span class="c-weight b">${Lp.weights}</span> weights</div></div>
      <div style="font-size:60px" data-step="1">+</div>
      <div style="text-align:center" data-step="1"><div class="math-lg" style="font-size:54px">\\(\\cb{\\vb} \\in \\mathbb{R}^{1 \\times ${L[1]}}\\)</div><div class="lead" style="margin-top:14px"><span class="c-bias b">${Lp.biases}</span> biases</div></div>
      <div style="font-size:60px" data-step="2">=</div>
      <div style="text-align:center" data-step="2"><div style="font-size:72px;font-weight:800;color:var(--navy)">${Lp.total}</div><div class="lead">parameters</div></div>
    </div>
    <div class="statement" data-step="3" style="margin-top:60px">A layer from ${L[0]} inputs to ${L[1]} neurons: ${L[0]} × ${L[1]} + ${L[1]} = ${Lp.total}.</div>`,
    notes: {
      objective: 'Counting by shapes is faster than counting arrows.',
      explain: 'Four neurons, each reading the same 3 inputs. W holds one column per neuron: 3 × 4 = 12 weights. b holds one bias per neuron: 4. Total 16.',
      math: 'Same as 4 neurons × (3 + 1) = 16. Both views agree: per neuron (n_in + 1), times n_out neurons.',
      ask: 'Check by neurons: 4 neurons × 4 parameters each? (16.)',
      next: 'The general rule.',
    },
  });

  /* 5 ─ the rule */
  Deck.slide(T.formula({
    title: 'The parameter rule for a dense layer',
    tex: `\\text{params} = \\underbrace{\\cw{n_{\\text{in}} \\times n_{\\text{out}}}}_{\\text{weights}} + \\underbrace{\\cb{n_{\\text{out}}}}_{\\text{biases}} = (n_{\\text{in}} + 1)\\, n_{\\text{out}}`,
    legend: [
      { tex: 'n_{\\text{in}}', meaning: 'number of inputs to the layer (size of the previous layer)' },
      { tex: 'n_{\\text{out}}', meaning: 'number of neurons in the layer' },
      { tex: '\\text{network}', meaning: 'add this over every layer with weights' },
    ],
    reveal: true,
    spec: {
      id: 'c41-05', objective: 'State the parameter-count rule n_in·n_out + n_out per layer and sum it over layers.',
      concepts: ['(inputs × neurons) + neurons'],
      notes: {
        objective: 'One rule for every dense layer.',
        explain: 'Weights: one per connection. Biases: one per neuron. For a network, apply it to each pair of consecutive layer sizes and add.',
        math: 'For sizes (n₀, n₁, …, n_L): total = Σₗ (n_{l−1} n_l + n_l). The input layer has no parameters of its own.',
        mistakes: 'Adding biases for the input layer. Using n_in × n_in.',
        ask: 'Layer from 5 inputs to 2 neurons? (5·2 + 2 = 12.)',
        next: 'Apply it to two networks.',
      },
    },
  }));

  /* 6 ─ derive 2-2-1 and 3-4-1 */
  const [n221, n341] = nets;
  Deck.slide(T.derive({
    title: 'Counting two networks layer by layer',
    rows: [
      { lhs: '2\\text{–}2\\text{–}1', rhs: `(\\cw{2 \\times 2} + \\cb{2}) + (\\cw{2 \\times 1} + \\cb{1})`, why: 'hidden, then output' },
      { lhs: '', rhs: `${n221.p.layers[0].total} + ${n221.p.layers[1].total} = \\mathbf{${n221.p.total}}`, why: 'the XOR network' },
      { lhs: '3\\text{–}4\\text{–}1', rhs: `(\\cw{3 \\times 4} + \\cb{4}) + (\\cw{4 \\times 1} + \\cb{1})`, why: 'Ravi’s network: size, bedrooms, age' },
      { lhs: '', rhs: `${n341.p.layers[0].total} + ${n341.p.layers[1].total} = \\mathbf{${n341.p.total}}`, why: '' },
    ],
    result: 'Each pair of neighbouring sizes gives one layer: left × right weights + right biases.',
    spec: {
      id: 'c41-06', objective: 'Count the parameters of the 2–2–1 and 3–4–1 networks.',
      concepts: ['Total network parameters', '(inputs × neurons) + neurons'],
      notes: {
        objective: 'Two worked counts.',
        explain: 'Pairs of consecutive sizes: (2, 2) and (2, 1) for 2–2–1; (3, 4) and (4, 1) for 3–4–1.',
        math: `2–2–1: 6 + 3 = ${n221.p.total}. 3–4–1: 16 + 5 = ${n341.p.total}. (NN.network.paramCount agrees.)`,
        expect: `${n221.p.total} and ${n341.p.total}.`,
        whiteboard: 'Write the sizes 3 – 4 – 1, draw a bracket under each consecutive pair, write n_in·n_out + n_out under each bracket.',
        ask: 'In Chapter 43 the 2–2–1 network has weights w₁₁ … w₂₂, b₁, b₂, v₁, v₂, c. Count them. (4 + 2 + 2 + 1 = 9.)',
        next: 'Build networks and watch the count.',
      },
    },
  }));

  /* 7 ─ parameter counter (Layout D) */
  Deck.slide({
    id: 'c41-07', type: 'interactive-calculator', tag: 'Try it', title: 'Parameter counter',
    objective: 'Change the architecture and see how the parameter count of each layer changes.',
    concepts: ['Total network parameters', 'Weights and biases of one layer'],
    html: `<style>[data-id="c41-07"] .calc{gap:2px} [data-id="c41-07"] input[type=range]{margin:6px 0} [data-id="c41-07"] .ctl input[type=number]{padding:3px 10px;font-size:26px}</style>
    <div class="row" style="gap:36px;align-items:flex-start">
      <div style="flex:1.35">
        <div class="arch" style="font-size:38px;font-weight:800;color:var(--navy)"></div>
        <table class="data per" style="width:100%;margin-top:14px"></table>
        <div class="tot statement" style="margin-top:20px;font-size:34px"></div>
      </div>
      <div class="col card" style="padding:14px 22px">
        <div class="calc io-in"></div>
        <div class="btns no-print" style="margin-top:10px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      UI.controls(body.querySelector('.calc'), [
        { key: 'i', name: 'Inputs', hint: 'features', min: 1, max: 10, step: 1, value: 3, color: 'input', decimals: 0 },
        { key: 'h1', name: 'Hidden layer 1', hint: 'neurons', min: 1, max: 32, step: 1, value: 4, color: 'act', decimals: 0 },
        { key: 'h2', name: 'Hidden layer 2', hint: 'neurons, 0 = none', min: 0, max: 32, step: 1, value: 0, color: 'act', decimals: 0 },
        { key: 'o', name: 'Outputs', hint: 'neurons', min: 1, max: 5, step: 1, value: 1, color: 'pred', decimals: 0 },
      ], ctx, (v) => {
        const sizes = [v.i, v.h1, ...(v.h2 > 0 ? [v.h2] : []), v.o].map(Math.round), p = pc(sizes);
        const nm = sizes.length === 3 ? ['Hidden', 'Output'] : ['Hidden 1', 'Hidden 2', 'Output'];
        body.querySelector('.arch').textContent = sizes.join('–');
        body.querySelector('.per').innerHTML = '<tr><th>Layer</th><th>Weights</th><th>Biases</th><th>Total</th></tr>' +
          p.layers.map((l, k) => `<tr><td>${nm[k]}</td><td class="c-weight">${l.inputs} × ${l.neurons} = ${l.weights}</td><td class="c-bias">${l.biases}</td><td class="b">${l.total}</td></tr>`).join('');
        body.querySelector('.tot').innerHTML = `Total: ${p.layers.map((l) => l.total).join(' + ')} = <b>${p.total.toLocaleString('en')}</b>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel how each size affects the count.',
      explain: 'Each row is one layer with weights. The table always has one row fewer than the architecture has numbers: the input layer has no parameters.',
      experiments: ['Default 3–4–1: 16 + 5 = 21.', 'Inputs 2, hidden 2: 2–2–1 = 6 + 3 = 9.', 'Hidden 1 = 8: 3–8–1 = 32 + 9 = 41.', 'Hidden 1 = 4, Hidden 2 = 4: 3–4–4–1 = 16 + 20 + 5 = 41 — same as 3–8–1.', 'Hidden 1 = 32, Hidden 2 = 32: 128 + 1,056 + 33 = 1,217.'],
      math: 'All counts from NN.network.paramCount.',
      ask: 'Which grows the total faster: doubling the inputs or doubling a hidden layer? (A hidden layer between two others is multiplied on both sides.)',
      next: 'Width in a deep network.',
    },
  });

  /* 8 ─ width grows the count quadratically */
  const W5 = E.widths.map((h) => ({ h, t: pc([3, h, h, 1]).total })), tMax = W5[W5.length - 1].t;
  Deck.slide({
    id: 'c41-08', type: 'concept', title: 'Doubling the width multiplies the count by 3 to 4',
    subtitle: 'Network 3–h–h–1: two hidden layers of width h.',
    objective: 'See that the hidden-to-hidden weight matrix makes the count grow with the square of the width.',
    concepts: ['Width versus parameter count'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <table class="data" style="flex:1.2">
        <tr><th>Width h</th><th style="text-align:left">Parameters</th><th></th></tr>
        ${W5.map((r, k) => `<tr ${k > 1 ? `data-step="${k - 1}"` : ''}><td>${r.h}</td><td style="width:55%"><div style="height:26px;border-radius:6px;background:${C.weight[0]};width:${Math.max(1, 100 * r.t / tMax).toFixed(1)}%"></div></td><td class="b">${r.t.toLocaleString('en')}</td></tr>`).join('')}
      </table>
      <div class="col" data-step="4"><div class="math-lg" style="font-size:46px">\\(h^2 + 6h + 1\\)</div><p class="small muted" style="margin-top:8px">\\((3h + h) + (h^2 + h) + (h + 1)\\)</p><p class="lead" style="margin-top:16px">The \\(h \\times h\\) matrix between the hidden layers dominates.</p></div>
    </div>
    <div class="statement" data-step="5" style="margin-top:24px">More parameters: more flexible, but more to learn and more data needed (Chapter 69).</div>`,
    notes: {
      objective: 'Width is expensive.',
      explain: 'Rows appear one by one. From h = 16 to h = 32 the count goes 353 → 1,217: about 3.4×, tending to 4× as h grows.',
      math: '3–h–h–1: (3h + h) + (h² + h) + (h + 1) = h² + 6h + 1. h = 2: 17; 4: 41; 8: 113; 16: 353; 32: 1,217.',
      why: 'More parameters = more capacity (more functions the network can represent), more memory and computation, and more risk of fitting noise when data are few (Part 8). A classic digit classifier 784–128–10 has 100,480 + 1,290 = 101,770 parameters.',
      ask: 'Ravi has 30 houses. Is a 1,217-parameter network sensible? (Probably not: far more parameters than data points invites overfitting.)',
      next: 'Same count, different networks.',
    },
  });

  /* 9 ─ same count, different shape */
  const [, , d441, w81] = nets;
  Deck.slide({
    id: 'c41-09', type: 'comparison', title: 'Same count, different networks',
    objective: 'Recognise that networks with equal parameter counts can have different structures.',
    concepts: ['Total network parameters'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      ${[d441, w81].map((n, k) => `<div class="col" style="text-align:center" ${k ? 'data-step="1"' : ''}><svg class="s${k}" viewBox="0 0 680 420" style="width:100%"></svg>
        <div class="lead" style="margin-top:-4px"><b>${n.s.join('–')}</b>: ${n.p.layers.map((l) => l.total).join(' + ')} = <b>${n.p.total}</b></div></div>`).join('')}
    </div>
    <div class="statement" data-step="2" style="margin-top:20px">The count measures size, not how the neurons are arranged.</div>`,
    mount(body) {
      [d441, w81].forEach((n, k) => {
        const s = n.s, mx = Math.max(...s), gap = Math.min(80, 330 / (mx - 1)), r = Math.min(26, gap * 0.44);
        P6.net(body.querySelector(`.s${k}`), {
          sizes: s, cols: s.map((_, l) => 80 + l * 520 / (s.length - 1)), cy: 190, gap: s.map((n) => (n === mx ? gap : 80)), r, capY: 410,
          names: names(s), fsIn: Math.max(18, Math.min(20, r * 0.8)), fsCap: 22,
          caps: s.map((_, l) => (l === 0 ? 'Input' : l === s.length - 1 ? 'Output' : s.length > 3 ? `Hidden ${l}` : 'Hidden')),
        });
      });
    },
    notes: {
      objective: 'Equal size does not mean equal behaviour.',
      explain: `Left: deep 3–4–4–1 (${d441.p.total}). Right: shallow but wider 3–8–1 (${w81.p.total}).`,
      math: '3–4–4–1: 16 + 20 + 5 = 41. 3–8–1: 32 + 9 = 41.',
      why: 'The deep one builds features of features; the wide one builds 8 features from the inputs directly. Which works better depends on the problem (Part 8 experiments).',
      ask: 'Find another architecture with 41 parameters. (E.g. 1–… is hard; 3–4–4–1 and 3–8–1 are the neat ones; 4–7–1 has 35 + 8 = 43 — close but not equal.)',
      next: 'A tempting but wrong belief.',
    },
  });

  /* 10 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does more data mean more parameters?',
    myth: 'Training on 1,000 houses gives the network more parameters than training on 30.',
    fact: 'The count depends only on the <b>architecture</b>. The data never change it.',
    why: 'W and b have shapes n<sub>in</sub> × n<sub>out</sub> and 1 × n<sub>out</sub>: no sample count appears. More houses means a taller X, not a bigger network.',
    spec: {
      id: 'c41-10', objective: 'Recognise that the number of parameters is independent of the number of samples.',
      notes: {
        explain: 'Belief, fact, why.',
        math: 'Z = XW + b: X is n × n_in, but W is n_in × n_out whatever n is.',
        ask: 'What DOES change with more houses? (The size of X, Z, A and the cost of each forward pass.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 11 ─ knowledge check */
  Deck.slide(T.check({
    question: `How many trainable parameters (weights and biases) does a <b style="white-space:nowrap">${K.join('–')}</b> network have? Show each layer.`,
    answer: `${KP.layers.map((l, k) => `${k === KP.layers.length - 1 ? 'output' : `hidden ${k + 1}`}: ${l.inputs} × ${l.neurons} weights + ${l.neurons} = ${l.total}`).join('<br>')}<br><b>Total ${KP.layers.map((l) => l.total).join(' + ')} = ${KP.total}</b>`,
    spec: {
      id: 'c41-11', objective: 'Count the parameters of a three-layer MLP.',
      notes: {
        explain: 'Three layers with weights: pairs (4, 5), (5, 3), (3, 1).',
        expect: `${KP.layers.map((l) => l.total).join(' + ')} = ${KP.total}.`,
        mistakes: 'Forgetting the output bias (giving 46), or counting 4 input biases (giving 51).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 12 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the numbers training will tune', 'trainable parameters', '<span style="font-family:Inter,sans-serif">every </span>\\(\\cw{\\mW}\\)<span style="font-family:Inter,sans-serif"> and </span>\\(\\cb{\\vb}\\)', '', 'this chapter'],
      ['one per arrow', 'weights per layer', '\\(\\cw{n_{\\text{in}} \\times n_{\\text{out}}}\\)', 'c-weight', 'this chapter'],
      ['one per neuron', 'biases per layer', '\\(\\cb{n_{\\text{out}}}\\)', 'c-bias', 'this chapter'],
      ['how much the network can represent', 'capacity', '<span style="font-family:Inter,sans-serif">grows with the count</span>', '', 'Chapter 69'],
    ],
    spec: {
      id: 'c41-12', objective: 'Map the story words to parameter-counting terms.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 13 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 41 in four takeaways',
    lines: [
      { h: 'One neuron', d: 'n inputs → n + 1 parameters', c: 'weight' },
      { h: 'One layer', d: 'inputs × neurons + neurons', c: 'bias' },
      { h: 'Network', d: 'add the layers: 2–2–1 has 9', c: 'act' },
      { h: 'Width is costly', d: 'hidden × hidden grows like h²', c: 'loss' },
    ],
    next: { num: 42, title: 'Hidden layer representations', text: 'What do those hidden parameters build? Look inside the hidden layer.' },
    spec: {
      id: 'c41-13', objective: 'Consolidate the chapter and preview Chapter 42.',
      notes: {
        explain: 'Reveal the takeaways.',
        ask: '"What does a hidden neuron actually compute for Ravi?" (Chapter 42: new features.)',
        next: 'Chapter 42: hidden layer representations.',
      },
    },
  }));
})();
