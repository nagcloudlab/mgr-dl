/* ===========================================================
   Chapter 13 — Parameters and hyperparameters   (Part 2 · CORE)
   Story: Ravi's neuron ŷ = w · x + b (x = [12, 3], w = [2, 4], b = 6 → 42).
   x comes from the house. w and b are LEARNED (parameters). The learning rate, the number of
   epochs and the shape of the model are CHOSEN by Ravi before training (hyperparameters).
   Numbers: NN.ex.p02b.ch13. Maths: NN.part02b (neuron, paramCount). Shared diagram: window.P02B_neuron (c11.js).
   =========================================================== */
(function () {
  const E = NN.ex.p02b.ch13, S = NN.scalar, M = NN.part02b;
  const X = E.x, W = E.w, B = E.b, I = E.init, HY = E.hyper;
  const f = (v) => S.fmt(v, 2);
  const neuron = (svg, o) => window.P02B_neuron(svg, Object.assign({ x: X, w: W, b: B, names: ['Size', 'Bedrooms'] }, o));

  Deck.chapter({ id: 'c13', part: 2, num: 13, title: 'Parameters and hyperparameters', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 13, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Parameters and hyperparameters', questionStep: 1,
    question: 'Some numbers come from the house, some the machine learns, and some Ravi must choose. Which are which?',
    spec: {
      id: 'c13-01', objective: 'Pose the chapter question: which numbers are given, learned or chosen?',
      notes: {
        prereq: 'Chapter 12: ŷ = w · x + b; Chapter 01: Ravi turned two knobs by hand.',
        explain: 'Before any learning algorithm, we must know which numbers it is allowed to change. That is today’s vocabulary — and it is used in every later chapter.',
        ask: '"In ŷ = w · x + b with 12, 3, 2, 4 and 6, which numbers did the customer give us?"',
        expect: '12 and 3 (the house). 2, 4 and 6 belong to the neuron.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Parameters are learned', d: 'weights and biases, changed by training', c: 'weight' },
      { h: 'They need starting values', d: 'initialisation: a first guess', c: 'bias' },
      { h: 'Count them', d: 'one neuron with n inputs has n + 1', c: 'input' },
      { h: 'Hyperparameters are chosen', d: 'learning rate, epochs, architecture', c: 'act' },
    ],
    footnote: 'Outcome: you can label any number in a model as input, parameter or hyperparameter.',
    spec: {
      id: 'c13-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapters 10–12.', next: 'Where do 2, 4 and 6 come from?' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c13-03', type: 'problem-statement', title: 'Where do 2, 4 and 6 come from?',
    subtitle: 'The customer gives us the house. Nobody gives us the weights.',
    objective: 'Recognise that the weights and the bias must come from somewhere other than the input.',
    concepts: ['what is a parameter'],
    html: `<svg class="nv" viewBox="0 0 1420 520" style="width:100%"></svg>
      <div class="statement" data-step="2" style="margin-top:10px">In Chapter 01 Ravi adjusted these numbers by hand. Training must adjust them for him.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nv');
      const draw = (s) => { svg.innerHTML = ''; neuron(svg, { hl: s === 1 ? 'x' : s >= 2 ? 'knobs' : null }); };
      ctx.onStep(draw); draw(ctx.print ? 2 : 0);
      return { steps: 2 };
    },
    steps: 2,
    notes: {
      objective: 'Separate "given" numbers from "learned" numbers.',
      explain: 'Step 1 highlights the inputs: they arrive with the house. Step 2 highlights the weights and the bias: they are the neuron’s own numbers. Chapter 01’s two knobs were exactly these.',
      why: 'Learning is nothing more than finding good values for these highlighted numbers.',
      ask: 'If a new customer walks in with a different house, which boxes change? (Only the blue ones.)',
      next: 'The name for the highlighted numbers.',
    },
  });

  /* 4 ─ concept: parameters (Layout A) */
  Deck.slide(T.concept({
    title: 'Parameters: the numbers training adjusts',
    hero: `<div style="width:100%"><svg class="nv" viewBox="0 0 1420 520" style="width:100%;max-height:450px"></svg>
      <div class="row" style="justify-content:center;gap:70px" data-step="1">
        <div class="math-md">\\(\\text{parameters} = \\{\\cw{w_1},\\ \\cw{w_2},\\ \\cb{b}\\}\\)</div>
        <div class="math-md">\\(\\text{inputs} = \\{\\cx{x_1},\\ \\cx{x_2}\\}\\)</div></div></div>`,
    takeaway: 'Weights and biases are trainable parameters. Inputs are data, never parameters.', takeawayStep: 2,
    spec: {
      id: 'c13-04', objective: 'Define a parameter and identify the trainable parameters of a neuron.',
      concepts: ['what is a parameter', 'trainable parameters: weights and biases'],
      mount(body) { neuron(body.querySelector('.nv'), { hl: 'knobs' }); },
      notes: {
        objective: 'Learners can point at every parameter.',
        explain: 'Parameters are the numbers inside the model that training is allowed to change. For one neuron: one weight per input, plus the bias.',
        why: 'Every chapter from Part 4 on computes how to change these numbers. A large language model has billions of them — same idea.',
        math: 'We often collect all parameters into one list θ (theta). For Ravi’s neuron θ = (w₁, w₂, b) = (2, 4, 6).',
        misconception: '"Bias" here is a parameter, not prejudice or statistical bias (Chapter 70).',
        ask: 'Is the prediction ŷ = 42 a parameter? (No — it is an output computed from inputs and parameters.)',
        next: 'Parameters are shared by every house.',
      },
    },
  }));

  /* 5 ─ inputs change, parameters are shared (Layout B, data table) */
  Deck.slide({
    id: 'c13-05', type: 'data-table', title: 'Inputs change; parameters are shared',
    subtitle: 'Three houses through the same neuron.',
    objective: 'Observe that the same parameters are applied to every sample while the inputs differ.',
    concepts: ['trainable parameters: weights and biases'],
    html: `
    <style>[data-id="c13-05"] table.data th{text-transform:none;letter-spacing:0;font-size:24px}
      [data-id="c13-05"] td.sh{background:var(--weight-l)} [data-id="c13-05"] td.shb{background:var(--bias-l)}</style>
    <table class="data" style="width:100%">
      <tr><th>House</th><th>Size <i>x</i>₁</th><th>Bedrooms <i>x</i>₂</th><th><i>w</i>₁</th><th><i>w</i>₂</th><th><i>b</i></th><th>Prediction <i>ŷ</i></th></tr>
      ${E.houses.map((h) => `<tr><td>${h.id}</td><td class="c-input">${f(h.x[0])}</td><td class="c-input">${f(h.x[1])}</td><td class="c-weight sh">${f(W[0])}</td><td class="c-weight sh">${f(W[1])}</td><td class="c-bias shb">${f(B)}</td><td class="c-pred b">${f(h.yhat)}</td></tr>`).join('')}
    </table>
    <p class="lead" data-step="1" style="margin-top:36px">Blue columns differ in every row. The shaded columns never do.</p>
    <div class="statement" data-step="2" style="margin-top:20px">One set of parameters serves every house.</div>`,
    notes: {
      objective: 'See the difference between per-sample inputs and shared parameters in a table.',
      explain: `House A is Ravi’s house (42). B: 2·10 + 4·2 + 6 = 34. C: 2·20 + 4·4 + 6 = 62. The weight and bias columns repeat; only the inputs move.`,
      why: 'Because parameters are shared, every house in the training data has a say in what they should be. That is what lets the neuron generalise to new houses.',
      math: 'For sample i: ŷ⁽ⁱ⁾ = w · x⁽ⁱ⁾ + b. The superscript is on x and ŷ only — never on w or b.',
      ask: 'How many numbers must training find for these three houses? (Still 3: w₁, w₂, b — not 9.)',
      expect: '42, 34, 62.',
      next: 'Before training: starting values.',
    },
  });

  /* 6 ─ initialisation (comparison) */
  Deck.slide({
    id: 'c13-06', type: 'comparison-table', title: 'Before training: the parameters need a first guess',
    subtitle: 'Initialisation sets starting values; training improves them.',
    objective: 'Explain parameter initialisation and compute the prediction of an untrained neuron.',
    concepts: ['parameter initialization'],
    html: `
    <div class="row" style="gap:56px;align-items:stretch">
      <div class="col card">
        <div class="label">All zeros</div>
        <div class="math-md" style="margin:18px 0">\\(\\cw{\\mathbf{w}} = \\begin{bmatrix}0 & 0\\end{bmatrix},\\ \\cb{b} = 0\\)</div>
        <div class="math-sm">\\(\\cy{\\hat y} = 0 \\times 12 + 0 \\times 3 + 0 = \\cy{0}\\)</div>
        <p class="small muted" style="margin-top:20px">Every house is predicted at ₹0.</p>
      </div>
      <div class="col card" data-step="1">
        <div class="label">Small random numbers</div>
        <div class="math-md" style="margin:18px 0">\\(\\cw{\\mathbf{w}} = \\begin{bmatrix}${f(I.w[0])} & ${f(I.w[1])}\\end{bmatrix},\\ \\cb{b} = ${f(I.b)}\\)</div>
        <div class="math-sm">\\(\\cy{\\hat y} = ${f(I.w[0])} \\times 12 + (${f(I.w[1])}) \\times 3 + 0 = \\cy{${f(I.yhat)}}\\)</div>
        <p class="small muted" style="margin-top:20px">Picked at random between −1 and 1, kept to 2 decimals.</p>
      </div>
    </div>
    <div class="statement" data-step="2" style="margin-top:44px">An untrained neuron is far off: ₹${f(I.yhat)} lakh, where the Chapter 10 neuron said ₹42 lakh.</div>`,
    notes: {
      objective: 'Initial values are arbitrary — so the first predictions are wrong.',
      explain: 'Left: start everything at zero. Step 1: the usual choice — small random numbers from a seeded generator (so this slide shows the same numbers every time). Step 2: either way, the first prediction is far from any sensible price.',
      why: 'Training needs somewhere to start. Part 3 measures how wrong the start is; Part 4 improves it step by step.',
      math: `Seed ${I.seed}, uniform on (−1, 1), rounded: w = [${I.w.join(', ')}], b = 0 → ŷ = 1.56 − 0.84 = ${f(I.yhat)}.`,
      mistakes: 'Thinking initial values are "the answer from last time". They are a guess with no knowledge of the data.',
      misconception: 'For one neuron, zeros work fine. For networks with many neurons, starting every weight at the same value makes the neurons identical forever (Chapter 58, weight initialisation).',
      ask: 'Why random rather than all equal? (Preview: so that different neurons can learn different things.)',
      next: 'How many parameters are there to learn?',
    },
  });

  /* 7 ─ parameter count (Layout C + table) */
  Deck.slide({
    id: 'c13-07', type: 'step-calculation', title: 'Counting the parameters of one neuron',
    objective: 'Count the parameters of a neuron with n inputs: n weights plus one bias.',
    concepts: ['parameter count of one neuron'],
    html: `
    <style>[data-id="c13-07"] table.data th{text-transform:none;letter-spacing:0;font-size:24px}</style>
    <div class="row" style="gap:90px;align-items:center">
      <div class="col">
        <div class="derive math-md" style="font-size:40px">
          <div class="lhs">\\(\\text{count}\\)</div><div class="rel">\\(=\\)</div><div class="rhs">\\(\\underbrace{\\cw{n}}_{\\text{weights}} + \\underbrace{\\cb{1}}_{\\text{bias}}\\)</div><div class="why"></div>
          <div class="lhs" data-step="1"></div><div class="rel" data-step="1">\\(=\\)</div><div class="rhs" data-step="1">\\(\\cw{2} + \\cb{1}\\)</div><div class="why" data-step="1">Ravi: size, bedrooms</div>
          <div class="lhs final" data-step="2"></div><div class="rel" data-step="2">\\(=\\)</div><div class="rhs final" data-step="2">\\(3\\)</div><div class="why" data-step="2">\\(w_1, w_2, b\\)</div>
        </div>
      </div>
      <div class="col" data-step="3">
        <table class="data" style="width:100%"><tr><th>Inputs <i>n</i></th><th>Parameters <i>n</i> + 1</th></tr>
          ${E.counts.map((c) => `<tr><td>${c.n}</td><td class="b">${c.total}</td></tr>`).join('')}</table>
      </div>
    </div>
    <div class="statement" data-step="4" style="margin-top:40px">Every new feature adds exactly one parameter.</div>`,
    notes: {
      objective: 'A counting rule learners can apply anywhere.',
      explain: 'General rule, then Ravi’s neuron (3), then the table for 1, 2, 3, 10 and 100 inputs.',
      why: 'Parameter counts measure model size: they drive memory, training time and the risk of overfitting (Part 10).',
      math: 'One neuron with n inputs: w ∈ ℝⁿ and b ∈ ℝ, so n + 1 parameters. A layer of k such neurons has k(n + 1) — next slide.',
      expect: '2, 3, 4, 11, 101.',
      mistakes: 'Forgetting the bias (answering n). Counting inputs as parameters (2n + 1).',
      next: 'Count them for bigger models.',
    },
  });

  /* 8 ─ parameter counter (Layout D) */
  Deck.slide({
    id: 'c13-08', type: 'interactive-calculator', tag: 'Try it', title: 'Parameter counter',
    subtitle: 'Every line is one weight; every neuron brings one bias.',
    objective: 'Count weights and biases as the number of inputs and neurons changes.',
    concepts: ['parameter count of one neuron'],
    html: `
    <style>[data-id="c13-08"] .big{font:700 60px var(--font);font-variant-numeric:tabular-nums;line-height:1.1}</style>
    <div class="row" style="gap:50px">
      <div style="flex:1.25"><svg viewBox="0 0 820 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:16px">
          <div class="row" style="gap:30px">
            <div><div class="label">Weights</div><div class="big c-weight wn"></div></div>
            <div><div class="label">Biases</div><div class="big c-bias bn"></div></div>
            <div><div class="label">Total</div><div class="big tn" style="color:var(--navy)"></div></div>
          </div>
          <div class="small muted fm" style="margin-top:8px"></div>
        </div>
        <div class="btns no-print" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), C = Plot.C;
      UI.controls(body.querySelector('.calc'), [
        { key: 'n', name: 'Inputs <span class="mono c-input">n</span>', hint: 'features', min: 1, max: 12, step: 1, value: 2, color: 'input', decimals: 0 },
        { key: 'k', name: 'Neurons <span class="mono">k</span>', hint: 'side by side', min: 1, max: 6, step: 1, value: 1, color: 'op', decimals: 0 },
      ], ctx, (v) => {
        const n = Math.round(v.n), k = Math.round(v.k), pc = M.paramCount(n, k);
        svg.innerHTML = '';
        const yIn = (i) => 320 + (i - (n - 1) / 2) * Math.min(150, 520 / n), yN = (j) => 320 + (j - (k - 1) / 2) * Math.min(160, 500 / k);
        for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) Plot.el('line', { x1: 150, y1: yIn(i), x2: 520, y2: yN(j), stroke: C.weight[0], 'stroke-width': 2, opacity: 0.75 }, svg);
        for (let i = 0; i < n; i++) Plot.el('circle', { cx: 150, cy: yIn(i), r: Math.min(30, 220 / n), fill: '#fff', stroke: C.input[0], 'stroke-width': 3 }, svg);
        for (let j = 0; j < k; j++) {
          Plot.el('circle', { cx: 520, cy: yN(j), r: Math.min(56, 200 / k), fill: '#fff', stroke: C.op[0], 'stroke-width': 3 }, svg);
          Plot.el('text', { x: 520 + Math.min(56, 200 / k) + 14, y: yN(j) + 8, 'font-size': 24, 'font-weight': 700, fill: C.bias[2], text: '+ b' }, svg);
        }
        Plot.el('text', { x: 150, y: 28, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: C.input[2], text: 'inputs' }, svg);
        Plot.el('text', { x: 520, y: 28, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: C.op[2], text: k === 1 ? 'neuron' : 'neurons' }, svg);
        body.querySelector('.wn').textContent = pc.weights;
        body.querySelector('.bn').textContent = pc.biases;
        body.querySelector('.tn').textContent = pc.total;
        body.querySelector('.fm').textContent = `${k} × (${n} + 1) = ${pc.total}`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Make the counting rule visible: lines = weights, neurons = biases.',
      explain: 'Defaults show Ravi’s neuron: 2 inputs, 1 neuron, 2 lines + 1 bias = 3. Increase the inputs: one more line per neuron each time. Increase the neurons: a whole new fan of lines plus a bias.',
      experiments: ['n = 2, k = 1: 3 parameters (Ravi).', 'n = 3, k = 1: 4 (add age).', 'n = 12, k = 1: 13.', 'n = 2, k = 2: 6 — the hidden layer of the 2–2–1 network in Part 6.', 'n = 12, k = 6: 78. Parameters grow as n × k.'],
      math: 'Computed by NN.part02b.paramCount(n, k) = k(n + 1). Several neurons side by side form a layer (Part 6).',
      ask: 'A layer reads 784 pixels with 100 neurons. How many parameters? (100 × 785 = 78,500.)',
      next: 'Not every number in training is a parameter.',
    },
  });

  /* 9 ─ hyperparameters (Layout B table, Ravi's decisions) */
  Deck.slide({
    id: 'c13-09', type: 'concept', title: 'Hyperparameters: the choices Ravi makes',
    subtitle: 'Settings fixed before training begins. Training never changes them.',
    objective: 'Define a hyperparameter and give the three main kinds: learning rate, epochs and architecture.',
    concepts: ['what is a hyperparameter'],
    html: `
    <style>[data-id="c13-09"] table.data th{text-transform:none;letter-spacing:0;font-size:24px}[data-id="c13-09"] td{vertical-align:baseline}</style>
    <table class="data" style="width:100%">
      <tr><th>Hyperparameter</th><th style="text-align:left">Ravi’s question</th><th>Example</th></tr>
      <tr data-step="1"><td class="b">Learning rate \\(\\eta\\)</td><td style="text-align:left">How boldly do I adjust after each mistake?</td><td>\\(\\eta = ${HY.lr}\\)</td></tr>
      <tr data-step="2"><td class="b">Epochs</td><td style="text-align:left">How many times do I study all the sales?</td><td>${HY.epochs}</td></tr>
      <tr data-step="3"><td class="b">Architecture</td><td style="text-align:left">Which facts, how many neurons, which activation?</td><td>${HY.inputs} inputs · ${HY.neurons} neuron · ${HY.activation} activation</td></tr>
    </table>
    <div class="statement" data-step="4" style="margin-top:48px">Parameters are learned. Hyperparameters are chosen.</div>`,
    notes: {
      objective: 'Three concrete hyperparameters, each tied to a decision Ravi recognises.',
      explain: 'Row 1: the learning rate (Greek eta, η) scales each correction — Chapter 21. Row 2: one epoch is one pass through all the training sales — Chapter 24. Row 3: the architecture — which inputs, how many neurons and layers, which activation (Parts 5–6).',
      why: 'Hyperparameters control how learning happens; they are chosen by trying values and checking results on validation data (Chapter 68).',
      math: 'The prefix "hyper" means "above": these settings sit above the parameters and govern how the parameters are found.',
      ask: 'Is "use size and bedrooms, not age" a parameter or a hyperparameter? (Hyperparameter: part of the architecture, chosen by Ravi.)',
      mistakes: 'Calling the number of inputs a parameter because it is "a number in the model".',
      next: 'Where each kind sits in the training process.',
    },
  });

  /* 10 ─ where each lives: a training diagram (architecture) */
  Deck.slide({
    id: 'c13-10', type: 'architecture-diagram', title: 'Chosen once, learned repeatedly',
    objective: 'Place hyperparameters (set before training) and parameters (changed by training) in the training process.',
    concepts: ['parameters versus hyperparameters'],
    html: `<svg viewBox="0 0 1440 470" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:10px">Ravi sets the hyperparameters once. Training adjusts 𝐰 and b thousands of times.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      Plot.flow(svg, {
        nodes: [
          { id: 'h', x: 190, y: 110, w: 330, h: 140, label: 'Hyperparameters', sub: `η = ${HY.lr} · ${HY.epochs} epochs`, color: 'act', step: 1 },
          { id: 'd', x: 190, y: 370, w: 330, h: 110, label: 'Training data', sub: 'Ravi’s past sales', color: 'input' },
          { id: 't', x: 740, y: 240, w: 290, h: 130, label: 'Training', sub: 'adjust, check, repeat', color: 'op' },
          { id: 'p', x: 1240, y: 240, w: 330, h: 140, label: 'Learned parameters', sub: '𝐰 and b', color: 'weight', step: 2 },
        ],
        edges: [{ from: 'h', to: 't', step: 1, label: 'fixed settings', lx: 470, ly: 92, fs: 22 }, { from: 'd', to: 't' }, { from: 't', to: 'p', step: 2, label: 'produces', lx: 990, ly: 222, fs: 22 }],
      });
    },
    notes: {
      objective: 'A mental map of the training process.',
      explain: 'Data always flows into training. Step 1: hyperparameters are set before training starts and stay fixed. Step 2: training produces the parameters.',
      why: 'Changing a hyperparameter means re-running training; changing a parameter is what training does at every step.',
      ask: 'If Ravi is unhappy with the result, what can he change? (The hyperparameters or the data — then train again.)',
      next: 'Side by side.',
    },
  });

  /* 11 ─ comparison table */
  Deck.slide(T.compare({
    title: 'Parameters versus hyperparameters',
    cols: ['', 'Parameters', 'Hyperparameters'],
    rows: [
      ['Who sets them?', '<span class="c-weight b">training</span>, automatically', '<span class="b">you</span>, before training'],
      ['Change during training?', 'yes, at every step', 'no (fixed settings)'],
      ['Examples', '\\(\\cw{w_1},\\ \\cw{w_2},\\ \\cb{b}\\)', '\\(\\eta\\), epochs, number of inputs, neurons, layers'],
      ['How many in Ravi’s model?', '3', 'a handful'],
      ['Chosen by', 'making prediction errors small (Parts 3–4)', 'training several times and comparing (Ch 68)'],
    ],
    reveal: true,
    statement: 'Inputs come from the data; parameters from training; hyperparameters from you.',
    spec: {
      id: 'c13-11', objective: 'Compare parameters and hyperparameters on who sets them, when, and how.',
      concepts: ['parameters versus hyperparameters'],
      notes: {
        explain: 'Reveal one row at a time. The last row previews Part 3: parameters are chosen by making a loss small.',
        math: 'η (eta) is a Greek letter; it is the course’s symbol for the learning rate.',
        ask: 'Who sets the number of layers in a deep network? (You — it is a hyperparameter.)',
        next: 'Sort them yourself.',
      },
    },
  }));

  /* 12 ─ sorting exercise (interactive) */
  const ROLES = ['?', 'input', 'parameter', 'hyperparameter'];
  const RC = { input: 'var(--input)', parameter: 'var(--weight)', hyperparameter: 'var(--act-t)', '?': 'var(--muted)' };
  Deck.slide({
    id: 'c13-12', type: 'interactive-calculator', tag: 'Try it', title: 'Input, parameter or hyperparameter?',
    subtitle: 'Press a button to cycle through the three roles.',
    objective: 'Classify quantities in Ravi’s model as inputs, parameters or hyperparameters.',
    concepts: ['parameters versus hyperparameters'],
    html: `
    <style>[data-id="c13-12"] .it{display:grid;grid-template-columns:1fr 260px;align-items:center;padding:8px 0;border-bottom:1px solid var(--rule);font-size:30px}
      [data-id="c13-12"] .it .btn{font-size:22px}</style>
    <div class="row" style="gap:56px">
      <div class="col card" style="flex:1.6;padding:14px 30px">${E.items.map((it, j) => `<div class="it"><div>${it.label}</div><button class="btn role" data-j="${j}" aria-label="Role of item ${j + 1}">?</button></div>`).join('')}</div>
      <div class="col">
        <div class="readout"><div class="label">Correct</div><div class="v score">0 of ${E.items.length}</div></div>
        <p class="lead fb" style="margin-top:20px"></p>
        <div class="btns no-print"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.r = st.r || E.items.map(() => 0);
      const btns = body.querySelectorAll('.role');
      const draw = () => {
        let ok = 0;
        btns.forEach((b, j) => { const r = ROLES[st.r[j]]; b.textContent = r; b.style.color = RC[r]; if (r === E.items[j].role) ok++; });
        body.querySelector('.score').textContent = `${ok} of ${E.items.length}`;
        const lrWrong = ROLES[st.r[3]] === 'parameter';
        body.querySelector('.fb').innerHTML = ok === E.items.length ? '<span class="c-pred b">All correct.</span> Data in, parameters learned, settings chosen.'
          : lrWrong ? 'Does training change the learning rate? You set it before training starts.'
            : st.r.every((v) => v) ? 'Not yet. Ask: does it come from the house, from training, or from you?' : '';
      };
      btns.forEach((b, j) => ctx.on(b, 'click', () => { st.r[j] = (st.r[j] % 3) + 1; draw(); }));
      ctx.on(body.querySelector('.reset'), 'click', () => { st.r = E.items.map(() => 0); draw(); });
      if (ctx.print) st.r = E.items.map((it) => ROLES.indexOf(it.role));
      draw();
    },
    notes: {
      objective: 'Apply the three-way distinction.',
      explain: 'Each press cycles input → parameter → hyperparameter. The score counts correct roles; the feedback targets the most common confusion (learning rate as a parameter).',
      action: 'Ask a volunteer to say the reason aloud before each press: "from the house", "from training", "from me".',
      expect: 'Inputs: size, bedrooms. Parameters: w₁, b. Hyperparameters: learning rate, epochs, number of inputs.',
      mistakes: 'Labelling the number of inputs as an input. The values x₁, x₂ are inputs; HOW MANY inputs to use is a design choice.',
      next: 'A tempting belief.',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does training learn the learning rate too?',
    myth: 'Training finds the best value of every number in the model, including the learning rate and the number of epochs.',
    fact: 'Training only changes the <b>parameters</b>. Hyperparameters are fixed while it runs; you choose them by training several times and comparing.',
    why: 'A learning rate that is too large makes training diverge before it could “learn” anything about itself (Chapter 23). Choosing hyperparameters is a separate, outer search.',
    spec: {
      id: 'c13-13', objective: 'Recognise that hyperparameters are not learned by the training they control.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: 'Outer loop: pick η, train, measure validation loss; repeat with another η. Inner loop: training adjusts w and b.',
        misconception: 'Some optimisers (Adam, Chapter 57) adapt the effective step size per parameter — but they still have a learning-rate hyperparameter you choose.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 14 ─ knowledge check */
  Deck.slide(T.check({
    question: `Label each as input, parameter or hyperparameter:<br><span class="math-sm">\\(\\eta = 0.01 \\quad \\cw{w_2} = 4 \\quad \\cx{x_2} = 3 \\quad 100\\ \\text{epochs} \\quad \\cb{b} = 6\\)</span><br>Then: how many parameters does a neuron with ${E.check.n} inputs have?`,
    answer: `Hyperparameters: \\(\\eta\\), 100 epochs <span class="small muted">(chosen by you)</span>.<br>Parameters: \\(\\cw{w_2}\\), \\(\\cb{b}\\) <span class="small muted">(learned)</span>.<br>Input: \\(\\cx{x_2}\\) <span class="small muted">(from the house)</span>.<br>${E.check.n} weights + 1 bias = <b>${E.check.total}</b> parameters.`,
    spec: {
      id: 'c13-14', objective: 'Classify quantities and count the parameters of a three-input neuron.',
      notes: {
        action: '45 seconds; vote on each item.',
        expect: `η and epochs: hyperparameters; w₂ and b: parameters; x₂: input; ${E.check.total} parameters.`,
        mistakes: 'Answering 3 for the count (forgot the bias).',
        next: 'Vocabulary of the chapter.',
      },
    },
  }));

  /* 15 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the numbers training adjusts', 'parameters', '\\(\\cw{\\mathbf{w}},\\ \\cb{b}\\)', 'c-weight', 'this chapter'],
      ['their first, guessed (random) values', 'initialisation', '', '', 'this chapter'],
      ['how many numbers to learn', 'parameter count', '\\(n + 1\\)', '', 'this chapter'],
      ['how boldly to adjust', 'learning rate', '\\(\\eta\\)', '', 'Chapter 21'],
      ['one pass through all sales', 'epoch', '', '', 'Chapter 24'],
      ['the shape of the model', 'architecture', '', '', 'Parts 5–6'],
    ],
    spec: {
      id: 'c13-15', objective: 'Map story words to the terms and symbols for parameters and hyperparameters.',
      notes: { explain: 'One row per click. The last three are hyperparameters, defined properly in the chapters shown.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 13 in four takeaways',
    lines: [
      { h: 'Parameters are learned', d: '𝐰 and b; shared by every house', c: 'weight' },
      { h: 'They start as a guess', d: `random start → ŷ = ${f(I.yhat)}, far from 42`, c: 'bias' },
      { h: 'n inputs → n + 1', d: 'one weight per input, one bias', c: 'input' },
      { h: 'Hyperparameters are chosen', d: 'η, epochs, architecture — by you', c: 'act' },
    ],
    next: { num: 14, title: 'Prediction errors', text: 'Part 3 begins: a neuron with guessed parameters is wrong. Learning starts by measuring how wrong, house by house.' },
    spec: {
      id: 'c13-16', objective: 'Consolidate the chapter and open Part 3 with Chapter 14.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives. This closes Part 2: the single neuron is complete (identity activation until Part 5).',
        ask: '"The untrained neuron says ₹0.72 lakh. How would you score how wrong it is?"',
        next: 'Chapter 14: residuals r = y − ŷ.',
      },
    },
  }));
})();
