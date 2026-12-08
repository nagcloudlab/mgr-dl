/* ===========================================================
   Chapter 40 — Neural network architecture       (Part 6 · CORE)
   Story: a layer gives Ravi several new features, but he needs ONE price.
   An output neuron reads the layer: input layer → hidden layer → output layer.
   Width, depth, shallow vs deep, multilayer perceptron. Network builder.
   Numbers: NN.ex.p06.ch40 (2-2-1, Ravi's 3-4-1, deep 3-4-4-1), NN.network.paramCount.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch40, S = NN.scalar, N = NN.network, P6 = window.P6, C = Plot.C;
  const pc221 = N.paramCount(E.xor);

  /** names inside the nodes for a network of any size */
  const names = (sizes) => sizes.map((n, l) => Array.from({ length: n }, (_, k) => (l === 0 ? `x${P6.sub(k + 1)}` : l === sizes.length - 1 ? (n > 1 ? `ŷ${P6.sub(k + 1)}` : 'ŷ') : `h${P6.sub(k + 1)}`)));
  const caps = (sizes) => sizes.map((_, l) => (l === 0 ? 'Input' : l === sizes.length - 1 ? 'Output' : sizes.length > 3 ? `Hidden ${l}` : 'Hidden'));
  /** draw any architecture into a box [x0, x1] × height H */
  const drawArch = (svg, sizes, o = {}) => {
    const W = o.W || 1400, H = o.H || 520, top = o.top || 30, capH = o.capH == null ? 50 : o.capH;
    const maxN = Math.max(...sizes), span = H - top - capH - 40;
    const r = Math.max(20, Math.min(o.rMax || 46, span / (maxN * 2.6)));
    const gap = maxN > 1 ? Math.min(o.gapMax || 170, (span - 2 * r) / (maxN - 1)) : 0;
    const x0 = o.x0 || 140, x1 = W - (o.x0 || 140);
    const cols = sizes.map((_, l) => x0 + (sizes.length > 1 ? l * (x1 - x0) / (sizes.length - 1) : 0));
    return P6.net(svg, Object.assign({
      sizes, cols, cy: top + 20 + span / 2, gap, r, capY: H - 12, names: names(sizes), caps: o.noCaps ? null : caps(sizes),
      fsIn: Math.max(20, Math.min(28, r * 0.62)), fsCap: o.fsCap || 26,
    }, o.net || {}));
  };

  Deck.chapter({ id: 'c40', part: 6, num: 40, title: 'Neural network architecture', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 40, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Neural network architecture', questionStep: 1,
    question: 'A layer gives Ravi several new numbers, but he wants one price. What reads the layer?',
    spec: {
      id: 'c40-01', objective: 'Pose the chapter question: how are layers connected into a network?',
      notes: {
        prereq: 'Dense layer: Z = XW + b, A = f(Z) (Ch 39). XOR solved with two hidden neurons and an output neuron (Ch 35).',
        explain: 'The outputs of one layer can be the inputs of the next. That single idea creates every network in this course.',
        ask: '"How would you turn three numbers about a house into one price?"',
        expect: 'A weighted sum of them plus a bias — another neuron.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Three kinds of layer', d: 'input, hidden, output', c: 'act' },
      { h: 'Width and depth', d: 'neurons per layer; layers with weights', c: 'weight' },
      { h: 'Shallow or deep', d: 'one hidden layer or several', c: 'input' },
      { h: 'Read any network', d: 'e.g. 3–4–4–1, a multilayer perceptron (MLP)', c: 'pred' },
    ],
    footnote: 'Outcome: you can label the layers of an MLP and describe its width and depth.',
    spec: {
      id: 'c40-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 39.', next: 'The smallest interesting network.' },
    },
  }));

  /* 3 ─ the 2-2-1 network, connections progressively (design reference p12) */
  Deck.slide({
    id: 'c40-03', type: 'architecture-diagram', title: 'From individual neurons to a layered network',
    subtitle: 'Two inputs, two hidden neurons, one output.',
    objective: 'Build a 2–2–1 network by connecting a hidden layer to an output neuron.',
    concepts: ['Input layer', 'Hidden layer', 'Output layer'],
    html: `<svg viewBox="0 0 1400 470" style="width:100%;max-height:470px"></svg>
      <div class="statement" data-step="4" style="margin-top:6px;font-size:34px">Numbers to learn: hidden (${E.xor[0] * E.xor[1]} weights + ${E.xor[1]} biases) + output (${E.xor[1] * E.xor[2]} weights + ${E.xor[2]} bias) = ${pc221.total}.</div>`,
    mount(body) {
      P6.net(body.querySelector('svg'), {
        sizes: E.xor, cols: [220, 700, 1180], cy: 200, gap: [220, 220, 0], r: 50, capY: 455,
        names: [['x₁', 'x₂'], ['h₁', 'h₂'], ['ŷ']], caps: ['Input features', 'Hidden layer', 'Output'],
        edge: (l, i, j) => ({ step: l === 0 ? j + 1 : 3 }), nodeStep: (l) => (l === 2 ? 3 : null),
      });
    },
    notes: {
      objective: 'The 2–2–1 network: the architecture of XOR (Ch 35) and of the worked example in Ch 43 and Part 7.',
      explain: 'Step 1: both inputs connect to h₁. Step 2: both inputs connect to h₂ — together a dense hidden layer (Ch 39). Step 3: an output neuron ŷ reads h₁ and h₂. Step 4: count the parameters.',
      why: 'The hidden layer creates new features; the output neuron combines them into one prediction. This is how XOR was solved.',
      math: 'Hidden: 2 × 2 weights + 2 biases = 6. Output: 2 × 1 weights + 1 bias = 3. Total 9. Chapter 41 turns this into a rule.',
      ask: 'Which arrows belong to the hidden layer’s W? (The four from x to h.) Which to the output’s? (The two from h to ŷ.)',
      whiteboard: 'Draw the three columns; add arrows in the same order as the reveal; label the columns.',
      next: 'Look at each layer in turn.',
    },
  });

  /* 4–6 ─ the three kinds of layer */
  const layerSlide = (id, title, which, line, notes) => ({
    id, type: 'architecture-diagram', title,
    objective: notes.objectiveFull,
    concepts: [['Input layer', 'Hidden layer', 'Output layer'][which]],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 900 470" style="width:100%"></svg></div>
      <div class="col"><p class="lead">${line[0]}</p><div class="statement" data-step="1" style="margin-top:30px">${line[1]}</div></div></div>`,
    mount(body) {
      P6.net(body.querySelector('svg'), {
        sizes: E.xor, cols: [110, 450, 790], cy: 210, gap: [220, 220, 0], r: 50, capY: 455,
        names: [['x₁', 'x₂'], ['h₁', 'h₂'], ['ŷ']], caps: ['Input', 'Hidden', 'Output'],
        hi: (l) => l === which, edge: (l) => ({ hi: l === which || l === which - 1 }),
      });
    },
    notes: { objective: notes.objective, explain: notes.explain, why: notes.why, math: notes.math, ask: notes.ask, mistakes: notes.mistakes, next: notes.next },
  });
  Deck.slide(layerSlide('c40-04', 'The input layer: the features themselves', 0,
    ['The input layer holds the features of one house: size, bedrooms …', 'No weights, no bias, no activation: it only passes the numbers on.'],
    {
      objectiveFull: 'Describe the input layer as the features, with no computation.',
      objective: 'Input layer = data.', explain: 'Highlighted: the two input nodes and the arrows that leave them.',
      why: 'Because it computes nothing, it is usually NOT counted in the number of layers.',
      math: 'For a batch, the input layer is the matrix X (samples × features), also written A⁽⁰⁾.',
      ask: 'How many input nodes for Ravi’s stage-3 data? (3: size, bedrooms, age.)',
      mistakes: 'Drawing weights inside the input nodes.', next: 'The layer in the middle.',
    }));
  Deck.slide(layerSlide('c40-05', 'The hidden layer: features we never observe', 1,
    ['Hidden neurons compute new numbers from the inputs.', '“Hidden”: their values are neither in the data nor the target.'],
    {
      objectiveFull: 'Describe a hidden layer and why it is called hidden.',
      objective: 'Hidden = internal.', explain: 'Highlighted: h₁, h₂ and the arrows into them.',
      why: 'Nobody tells the network what h₁ and h₂ should be. Training chooses their weights so that the OUTPUT is good (Chapter 42 looks inside).',
      math: 'A⁽¹⁾ = f(XW⁽¹⁾ + b⁽¹⁾): exactly the dense layer of Ch 39, here with ReLU.',
      ask: 'Can we check h₁ against a column in Ravi’s notebook? (No — that is why it is hidden.)',
      mistakes: '"Hidden" does not mean secret or inaccessible: we can print every hidden value — it simply has no target.', next: 'The last layer.',
    }));
  Deck.slide(layerSlide('c40-06', 'The output layer: the prediction', 2,
    ['The output neuron reads the hidden layer and gives ŷ.', 'For a price, its activation is the identity: any value is allowed.'],
    {
      objectiveFull: 'Describe the output layer and its activation for regression.',
      objective: 'Output = prediction.', explain: 'Highlighted: ŷ and the arrows into it.',
      why: 'A price can be any number, so no ReLU or sigmoid squeezes it (identity output, as in Part 2). Classification outputs come in Part 9.',
      math: 'ŷ = A⁽¹⁾W⁽²⁾ + b⁽²⁾ with W⁽²⁾ of shape 2 × 1. In the worked example its weights are called v₁, v₂ and its bias c (Ch 43).',
      ask: 'How many output neurons to predict price AND days-to-sell? (2.)',
      mistakes: 'Putting ReLU on a regression output: it could never predict a negative change, and its gradient vanishes for negative z.', next: 'How big is a network?',
    }));

  /* 7 ─ width and depth */
  Deck.slide({
    id: 'c40-07', type: 'concept', title: 'Width and depth',
    objective: 'Measure a network’s width (neurons per layer) and depth (layers with weights).',
    concepts: ['Width and depth'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div class="col" style="text-align:center"><svg class="a" viewBox="0 0 680 440" style="width:100%"></svg><div class="lead" style="margin-top:-6px">${E.ravi.join('–')}: width ${E.ravi[1]}, depth ${E.ravi.length - 1}</div></div>
      <div class="col" style="text-align:center" data-step="1"><svg class="b" viewBox="0 0 680 440" style="width:100%"></svg><div class="lead" style="margin-top:-6px">${E.deep.join('–')}: width ${E.deep[1]}, depth ${E.deep.length - 1}</div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:18px">“${E.ravi.join('–')}” lists the layer sizes. Width = neurons in a layer. Depth = layers with weights.</div>`,
    mount(body) {
      drawArch(body.querySelector('svg.a'), E.ravi, { W: 680, H: 440, x0: 90, rMax: 34, gapMax: 86, fsCap: 24 });
      drawArch(body.querySelector('svg.b'), E.deep, { W: 680, H: 440, x0: 80, rMax: 34, gapMax: 86, fsCap: 24 });
    },
    notes: {
      objective: 'Two numbers describe the size of an MLP.',
      explain: 'Left: Ravi’s network for size, bedrooms and age: 3 inputs, one hidden layer of 4, one output. Step 1: add a second hidden layer of 4. Step 2: the definitions.',
      math: 'We write an architecture as the list of layer sizes: 3–4–1. Depth counts the arrows-with-weights stages: 3–4–1 has 2 (hidden + output); 3–4–4–1 has 3.',
      mistakes: 'Counting the input layer in the depth. Conventions vary in books; this course counts layers with weights.',
      ask: 'Width and depth of 2–2–1? (Width 2, depth 2.)',
      next: 'Shallow versus deep.',
    },
  });

  /* 8 ─ shallow vs deep */
  Deck.slide(T.compare({
    title: 'Shallow versus deep networks',
    cols: ['', 'Shallow', 'Deep'],
    rows: [
      ['Hidden layers', 'one', 'two or more'],
      ['Example', `${E.ravi.join('–')}`, `${E.deep.join('–')}`],
      ['Builds features', 'from the inputs directly', 'from earlier features (features of features)'],
      ['Main cost', 'may need very many neurons', 'harder to train (Part 8)'],
    ],
    reveal: true,
    statement: '“Deep learning” means networks with several hidden layers.',
    spec: {
      id: 'c40-08', objective: 'Distinguish shallow and deep networks.',
      concepts: ['Shallow versus deep networks'],
      notes: {
        objective: 'Vocabulary and the trade-off.',
        explain: 'Reveal row by row.',
        why: 'With enough hidden neurons, even one hidden layer can approximate any reasonable function (universal approximation), but depth often achieves the same with far fewer neurons by re-using features.',
        math: 'Depth composes functions: ŷ = f₃(f₂(f₁(x))). Each layer works on the previous layer’s output.',
        ask: 'Is a 3–100–1 network deep? (No — wide but shallow: one hidden layer.)',
        next: 'The name of these networks.',
      },
    },
  }));

  /* 9 ─ MLP in formulas */
  Deck.slide(T.derive({
    title: 'A multilayer perceptron, layer after layer',
    intro: 'MLP: dense layers in a chain. Each layer reads the previous layer’s output.',
    rows: [
      { lhs: '\\ca{\\mathbf{A}^{(1)}}', rhs: '\\ca{f}\\big(\\cx{\\mX}\\cw{\\mW^{(1)}} + \\cb{\\vb^{(1)}}\\big)', why: 'hidden layer 1' },
      { lhs: '\\ca{\\mathbf{A}^{(2)}}', rhs: '\\ca{f}\\big(\\ca{\\mathbf{A}^{(1)}}\\cw{\\mW^{(2)}} + \\cb{\\vb^{(2)}}\\big)', why: 'hidden layer 2 (deep networks)' },
      { lhs: '\\cy{\\hat{\\mathbf{y}}}', rhs: '\\ca{\\mathbf{A}^{(2)}}\\cw{\\mW^{(3)}} + \\cb{\\vb^{(3)}}', why: 'output layer, identity' },
    ],
    result: 'The small (1), (2), (3) number the layers. They are not powers.',
    spec: {
      id: 'c40-09', objective: 'Write an MLP as a chain of dense layers with layer superscripts.',
      concepts: ['Multilayer perceptron'],
      notes: {
        objective: 'The name and the formula.',
        explain: 'An MLP (multilayer perceptron) is a stack of dense layers. "Perceptron" is the historical name of a single neuron (Ch 34). Reveal one layer per click.',
        math: 'For 3–4–4–1: W⁽¹⁾ is 3 × 4, W⁽²⁾ is 4 × 4, W⁽³⁾ is 4 × 1. The input of layer l is A⁽ˡ⁻¹⁾, with A⁽⁰⁾ = X.',
        mistakes: 'Reading W⁽²⁾ as W squared. Brackets mark an index, like x⁽ⁱ⁾ for samples in Ch 02.',
        ask: 'For a 2–2–1 network, which lines remain? (Hidden layer 1 and the output: A⁽¹⁾ and ŷ.)',
        next: 'Build your own architecture.',
      },
    },
  }));

  /* 10 ─ network builder (Layout D) */
  Deck.slide({
    id: 'c40-10', type: 'interactive-calculator', tag: 'Try it', title: 'Network builder',
    objective: 'Build MLP architectures and read off their width, depth and number of connections.',
    concepts: ['Width and depth', 'Shallow versus deep networks', 'Multilayer perceptron'],
    html: `<style>[data-id="c40-10"] .calc{gap:2px} [data-id="c40-10"] input[type=range]{margin:6px 0} [data-id="c40-10"] .ctl input[type=number]{padding:3px 10px;font-size:26px}</style>
    <div class="row" style="gap:34px;align-items:flex-start">
      <div style="flex:1.45"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:14px 22px">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:12px"><div class="arch" style="font-size:34px;font-weight:700;color:var(--navy)"></div><div class="wd small" style="margin-top:4px"></div></div>
        <div class="btns no-print" style="margin-top:10px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), B = E.builder;
      UI.controls(body.querySelector('.calc'), [
        { key: 'i', name: 'Inputs', hint: 'features', min: 1, max: 6, step: 1, value: B.inputs, color: 'input', decimals: 0 },
        { key: 'h1', name: 'Hidden layer 1', hint: 'neurons', min: 1, max: 8, step: 1, value: B.hidden[0], color: 'act', decimals: 0 },
        { key: 'h2', name: 'Hidden layer 2', hint: 'neurons, 0 = none', min: 0, max: 8, step: 1, value: B.hidden[1], color: 'act', decimals: 0 },
        { key: 'h3', name: 'Hidden layer 3', hint: 'neurons, 0 = none', min: 0, max: 8, step: 1, value: B.hidden[2], color: 'act', decimals: 0 },
        { key: 'o', name: 'Outputs', hint: 'neurons', min: 1, max: 3, step: 1, value: B.outputs, color: 'pred', decimals: 0 },
      ], ctx, (v) => {
        const hid = [v.h1, v.h2, v.h3].map(Math.round);
        const cut = hid.indexOf(0), used = cut < 0 ? hid : hid.slice(0, cut);
        const sizes = [Math.round(v.i), ...used, Math.round(v.o)];
        svg.innerHTML = '';
        drawArch(svg, sizes, { W: 900, H: 540, x0: 80, rMax: 34, gapMax: 70, fsCap: 22 });
        const conns = sizes.slice(1).reduce((s, k, l) => s + sizes[l] * k, 0);
        body.querySelector('.arch').textContent = sizes.join('–');
        body.querySelector('.wd').innerHTML = `depth <b>${sizes.length - 1}</b> · widest hidden layer <b>${Math.max(...used)}</b> · ${sizes.length - 2 > 1 ? 'deep' : 'shallow'} · ${conns} connections` + (cut >= 0 && hid.slice(cut).some((h) => h > 0) ? '<br><span class="c-loss">A layer after an empty one is ignored.</span>' : '');
        void N.paramCount(sizes);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Make architecture vocabulary concrete.',
      explain: 'Choose the number of inputs, up to three hidden layers (0 = none) and outputs. The readout gives the architecture string, depth, width and connections (= weights).',
      experiments: ['Default 3–4–1: depth 2, shallow, 3·4 + 4·1 = 16 connections.', 'Hidden 2 = 4 → 3–4–4–1: depth 3, deep, 12 + 16 + 4 = 32 connections.', '2–2–1 (inputs 2, hidden 2): the XOR network, 6 connections.', 'Hidden 2 = 0 but Hidden 3 = 5: the builder ignores layer 3 and says so.'],
      math: 'Connections between consecutive layers = n_{l−1} × n_l (a dense layer). Chapter 41 adds the biases to count every parameter.',
      ask: 'Which change adds more connections: one more input, or one more neuron in hidden 1? (Try both.)',
      next: 'Watch a prediction travel through the layers.',
    },
  });

  /* 11 ─ information flows forward (UI.player, layer by layer) */
  const FS = E.deep;
  Deck.slide({
    id: 'c40-11', type: 'animation', title: 'Information flows one layer at a time',
    objective: 'Follow the order in which the layers of an MLP are computed.',
    concepts: ['Input layer', 'Hidden layer', 'Output layer'],
    html: `<svg viewBox="0 0 1400 470" style="width:100%;max-height:470px"></svg>
      <div class="row" style="align-items:center;gap:30px;margin-top:4px"><p class="now lead" style="flex:1;margin:0;font-size:32px"></p><div class="pl"></div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const say = ['Press Next: the house enters at the input layer.', 'Input layer: the 3 features of one house.', 'Hidden 1: 4 neurons read the 3 inputs.', 'Hidden 2: 4 neurons read hidden 1’s outputs.', 'Output: ŷ reads hidden 2. One forward pass done.'];
      const render = (k) => {
        svg.innerHTML = '';
        drawArch(svg, FS, { W: 1400, H: 470, x0: 170, rMax: 34, gapMax: 84, net: {
          hi: (l) => l === k - 1, edge: (l) => ({ hi: l === k - 2 }),
        } });
        body.querySelector('.now').textContent = say[k];
      };
      UI.player(body.querySelector('.pl'), FS.length, render, ctx);
    },
    notes: {
      objective: 'Order of computation: left to right, one layer at a time.',
      explain: 'Each step highlights the layer being computed and the connections it reads. A layer can start only when the previous one is finished.',
      why: 'This is forward propagation (Ch 43): within a layer all neurons are independent (parallel); between layers there is a strict order.',
      ask: 'Can hidden 2 start before hidden 1 finishes? (No — its inputs are hidden 1’s outputs.)',
      next: 'A common confusion when counting layers.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is the input layer a layer of neurons?',
    myth: 'A 2–2–1 network has three layers of neurons.',
    fact: 'The input “layer” only holds the features. 2–2–1 has <b>two</b> layers with weights: hidden and output.',
    why: 'That is why it is often called a two-layer network, with depth 2. Some books count three; always check what is counted.',
    spec: {
      id: 'c40-12', objective: 'Count layers correctly: the input layer has no parameters.',
      concepts: ['Input layer'],
      notes: {
        explain: 'Belief, fact, why.',
        ask: 'How many layers with weights does 3–4–4–1 have? (3.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = [3, 5, 5, 2];
  Deck.slide(T.check({
    question: `An MLP is written <b>${K.join('–')}</b>.<p style="margin-top:16px">1. Inputs and outputs?<br>2. How many hidden layers, and their width?<br>3. Depth? Shallow or deep?</p>`,
    answer: `<div class="small muted" style="margin-bottom:8px">First number = inputs, last = outputs, the ones between = hidden layers.</div>1. ${K[0]} inputs, ${K[K.length - 1]} outputs<br>2. ${K.length - 2} hidden layers of ${K[1]} neurons each<br>3. depth ${K.length - 1} (${K.length - 2} hidden + 1 output layer with weights): deep, because there is more than one hidden layer`,
    spec: {
      id: 'c40-13', objective: 'Read an architecture string and state its layers, width and depth.',
      notes: {
        explain: 'Read the string left to right.',
        expect: '3 in, 2 out; two hidden layers of 5; depth 3; deep.',
        mistakes: 'Saying depth 4 (counting the input).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the facts about the house', 'input layer', '\\(\\cx{\\mX} = \\mathbf{A}^{(0)}\\)', 'c-input', 'this chapter'],
      ['Ravi’s intermediate judgements', 'hidden layer', '\\(\\ca{\\mathbf{A}^{(1)}}, \\ca{\\mathbf{A}^{(2)}}, \\dots\\)', 'c-act', 'this chapter'],
      ['the quoted price', 'output layer', '\\(\\cy{\\hat{y}}\\)', 'c-pred', 'this chapter'],
      ['how many judgements per stage', 'width', '<span style="font-family:Inter,sans-serif">neurons in a layer</span>', '', 'this chapter'],
      ['how many stages', 'depth', '<span style="font-family:Inter,sans-serif">layers with weights</span>', '', 'this chapter'],
      ['the whole chain of dense layers', 'multilayer perceptron (MLP)', '<span style="font-family:Inter,sans-serif">3–4–4–1</span>', '', 'this chapter'],
    ],
    spec: {
      id: 'c40-14', objective: 'Map the story words to architecture terms.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 40 in four takeaways',
    lines: [
      { h: 'Input → hidden → output', d: 'features, new features, prediction', c: 'act' },
      { h: 'Width and depth', d: 'neurons per layer; layers with weights', c: 'weight' },
      { h: 'Shallow or deep', d: 'one hidden layer or several', c: 'input' },
      { h: 'MLP', d: 'a chain of dense layers, e.g. <span style="white-space:nowrap">3–4–4–1</span>', c: 'pred' },
    ],
    next: { num: 41, title: 'Parameter counting', text: 'How many numbers must training learn? Count weights and biases layer by layer.' },
    spec: {
      id: 'c40-15', objective: 'Consolidate the chapter and preview Chapter 41.',
      notes: {
        explain: 'Reveal the takeaways.',
        ask: '"The 2–2–1 network had 9 parameters. How many for 3–4–1?" (Chapter 41: 21.)',
        next: 'Chapter 41: parameter counting.',
      },
    },
  }));
})();
