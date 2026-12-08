/* ===========================================================
   Chapter 80 — Final conceptual integration    (Part 11 · CORE)
   Story: Ravi looks back. From five sales and a straight line to deep networks that read photos and text.
   One integrated walk-through on the shared 2-2-1 network (NN.data.examples.net221, Chapters 43 and 52):
   data → forward → loss → gradients → update → better prediction. Then a playground on case-study stage 4.
   Numbers: NN.ex.p11.ch80 (NN.network.trainStep, NN.part11.playground).
   =========================================================== */
(function () {
  const S = NN.scalar, X = NN.ex.p11.ch80, N = X.net221, STEP = X.step, U = window.U10b;
  const L0 = N.net.layers[0], L1 = N.net.layers[1], G0 = STEP.grads[0], G1 = STEP.grads[1], NX = STEP.next.layers;
  const z1 = STEP.cache.Z ? STEP.cache.Z[0][0] : null; void z1;
  const yhat = STEP.cache.output[0][0], y = N.y[0], x = N.x, eta = N.lr;
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3);
  const tx = (v) => (v < 0 ? `{-${S.fmt(Math.abs(v), 3)}}` : S.fmt(v, 3));
  const H = [0, 1].map((j) => x[0] * L0.W[0][j] + x[1] * L0.W[1][j] + L0.b[j]);     // hidden pre-activations
  const A = H.map((v) => Math.max(0, v));
  const H5 = NN.data.houses5;
  const PG = X.pg;

  Deck.chapter({ id: 'c80', part: 11, num: 80, title: 'Final conceptual integration', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 80, part: 11, partTitle: 'Advanced architectures', chapterTitle: 'Final conceptual integration', questionStep: 1,
    question: 'Eighty chapters ago Ravi had five sales and a guess. Can you now explain, step by step, how a neural network learns to price a house?',
    spec: {
      id: 'c80-01', objective: 'Pose the course’s final question: explain end to end how a neural network learns.',
      notes: {
        prereq: 'The whole course. This chapter introduces nothing new: it connects.',
        explain: 'The last chapter is a single walk-through: data, model, prediction, loss, gradient, update, generalization, inference — all on numbers learners have seen before (the 2-2-1 network of Chapters 43 and 52). Then they train a network themselves.',
        ask: '"In one sentence: how does a neural network learn?"',
        expect: 'It adjusts its weights in the direction that reduces its loss on the training data, using gradients computed by backpropagation — and we check on new data that it generalizes.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Retell the journey', d: 'from five sales to Transformers', c: 'input' },
      { h: 'One full training step', d: 'forward, loss, backward, update', c: 'grad' },
      { h: 'Train your own network', d: 'the playground', c: 'pred' },
      { h: 'Know what comes next', d: 'where to keep learning', c: 'weight' },
    ],
    footnote: 'Core chapter: everything here was computed earlier in the course.',
    spec: { id: 'c80-02', objective: 'State what learners will be able to do by the end of the course.', notes: { explain: 'Four outcomes.', next: 'The journey map.' } },
  }));

  /* 3 ─ the journey */
  Deck.slide(T.compare({
    title: 'The journey in eleven parts',
    cols: ['Part', 'Question Ravi asked', 'Answer we built'],
    rows: [
      ['1–2', 'Can a rule predict a price?', 'a neuron: ŷ = w·x + b'],
      ['3–4', 'How wrong is it, and how do we fix it?', 'loss, derivative, gradient descent'],
      ['5–6', 'What if the pattern is curved?', 'activations, layers, forward propagation'],
      ['7–8', 'How do all weights learn together, stably?', 'backpropagation, Adam, scaling'],
      ['9–10', 'Prices or yes/no? Will it work on new houses?', 'output layers, validation, regularization'],
      ['11', 'Photos, sequences, text?', 'CNN, RNN, LSTM, attention'],
    ],
    reveal: true,
    statement: 'Same building blocks every time: weighted sums, activations, a loss and gradient steps.',
    spec: {
      id: 'c80-03', objective: 'Summarise the course as a sequence of questions and the concepts that answered them.',
      concepts: ['Data and mathematics'],
      notes: {
        explain: 'One row per click. Ask learners to name a chapter or a picture they remember for each row.',
        why: 'The architectures of Part 11 are new wiring, not new principles.',
        next: 'Back to the very beginning: the data.',
      },
    },
  }));

  /* 4 ─ data and mathematics */
  Deck.slide({
    id: 'c80-04', type: 'data-table', scene: 'Scene 1', title: 'It starts with data and a little mathematics',
    objective: 'Recall that learning starts from examples with features and targets, and that a model is a function with parameters.',
    concepts: ['Data and mathematics'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <table class="data" style="flex:1;font-size:34px"><tr><th style="text-align:left">Sale</th><th>Size x<span class="unit">100 sq. ft.</span></th><th>Price y<span class="unit">₹ lakh</span></th></tr>
        ${H5.rows.map((r, i) => `<tr><td style="text-align:left">${i + 1}</td><td class="c-input">${r.size}</td><td class="c-target b">${r.price}</td></tr>`).join('')}</table>
      <div class="col">
        <p class="lead">Features x in, target y out.</p>
        <p class="lead" data-step="1">Model: a function with adjustable numbers (parameters).</p>
        <div class="statement" data-step="2" style="margin-top:24px">Learning = choosing the parameters from examples.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Return to Chapter 01.',
      explain: 'Ravi’s five sales (synthetic, noise-free): every price is 2 × size + 10. Step 1: in Chapter 05 the model was ŷ = w·x + b with two parameters. Step 2: the whole course is about choosing parameters well — automatically, for millions of them.',
      math: 'A dataset {(xᵢ, yᵢ)}, i = 1 … n. A model f(x; θ) with parameters θ. Learning: find θ that makes f(xᵢ; θ) close to yᵢ — and to new y’s.',
      next: 'One network, all ideas.',
    },
  });

  /* 5 ─ neurons, weights, biases, activations: the 2-2-1 network */
  Deck.slide({
    id: 'c80-05', type: 'architecture-diagram', title: 'One network holds every idea',
    subtitle: 'The 2-2-1 network from Chapters 43 and 52: sale 2: size 1.0 (thousand sq. ft.), 2 bedrooms; true price 3.0 (₹10 lakh), i.e. ₹30 lakh.',
    objective: 'Identify inputs, weights, biases, activations and outputs in a small layered network.',
    concepts: ['Neurons, weights, biases, activations', 'Layers and forward propagation'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.3"><svg viewBox="0 0 900 470" style="width:100%"></svg></div>
      <table class="data" style="flex:1;font-size:28px"><tr><th style="text-align:left">Part</th><th style="text-align:left">Here</th></tr>
        <tr><td style="text-align:left" class="c-input b">inputs</td><td style="text-align:left">x = (${x.join(', ')})</td></tr>
        <tr data-step="1"><td style="text-align:left" class="c-weight b">weights</td><td style="text-align:left">6 numbers on the lines</td></tr>
        <tr data-step="1"><td style="text-align:left" class="c-bias b">biases</td><td style="text-align:left">hidden ${L0.b.map(f2).join(', ')}; output ${f2(L1.b[0])}</td></tr>
        <tr data-step="2"><td style="text-align:left" class="c-act b">activation</td><td style="text-align:left">ReLU in the hidden layer</td></tr>
        <tr data-step="2"><td style="text-align:left" class="c-pred b">output</td><td style="text-align:left">ŷ, identity (a price)</td></tr></table>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const net = UI.network(svg, [2, 2, 1], { width: 900, height: 420, x0: 110, y0: 20, r: 40, gap: 190, fs: 28, names: [['x₁', 'x₂'], ['a₁', 'a₂'], ['ŷ']] });
      [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 1, 0]].forEach(([l, i, j]) => {
        const e = net.edges[l][i][j], w = N.net.layers[l].W[i][j];
        const t = 0.3 + 0.12 * j - 0.06 * i, px = e.a.x + (e.b.x - e.a.x) * t, py = e.a.y + (e.b.y - e.a.y) * t;
        Plot.el('text', { x: px, y: py - 10, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: Plot.C.weight[2], text: f2(w), 'data-step': 1 }, svg);
      });
    },
    notes: {
      objective: 'Name every part on one picture.',
      explain: 'Two inputs (size in thousand sq. ft., bedrooms), two ReLU hidden neurons, one linear output. Step 1: the six weights (labelled on the lines) and three biases are the parameters θ. Step 2: activations make the network nonlinear (Part 5); the output activation fits the task (Part 9).',
      math: 'Parameters: W⁽¹⁾ (2 × 2), b⁽¹⁾ (2), W⁽²⁾ (2 × 1), b⁽²⁾ (1): 9 numbers.',
      next: 'Run it forward.',
    },
  });

  /* 6 ─ forward propagation */
  Deck.slide(T.derive({
    title: 'Forward propagation: from inputs to a prediction',
    rows: [
      { lhs: 'z_1', rhs: `\\cx{${x[0]}}\\cdot\\cw{${f2(L0.W[0][0])}} + \\cx{${x[1]}}\\cdot\\cw{${f2(L0.W[1][0])}} + \\cb{${f2(L0.b[0])}} = ${f2(x[0] * L0.W[0][0])} + ${f2(x[1] * L0.W[1][0])} + ${f2(L0.b[0])} = ${f2(H[0])}`, why: 'products, then the sum' },
      { lhs: 'z_2', rhs: `\\cx{${x[0]}}\\cdot(\\cw{${tx(L0.W[0][1])}}) + \\cx{${x[1]}}\\cdot\\cw{${f2(L0.W[1][1])}} + \\cb{${f2(L0.b[1])}} = ${tx(x[0] * L0.W[0][1])} + ${f2(x[1] * L0.W[1][1])} + 0 = ${f2(H[1])}`, why: '' },
      { lhs: '\\ca{a}', rhs: `\\text{ReLU}(${f2(H[0])},\\ ${f2(H[1])}) = \\ca{(${f2(A[0])},\\ ${f2(A[1])})}`, why: 'both positive: unchanged' },
      { lhs: '\\cy{\\hat y}', rhs: `\\ca{${f2(A[0])}}\\cdot\\cw{${f2(L1.W[0][0])}} + \\ca{${f2(A[1])}}\\cdot\\cw{${f2(L1.W[1][0])}} + \\cb{${f2(L1.b[0])}} = ${f2(A[0] * L1.W[0][0])} + ${f2(A[1] * L1.W[1][0])} + ${f2(L1.b[0])} = \\cy{${f2(yhat)}}`, why: 'output neuron' },
    ],
    result: `Prediction ₹${S.fmt(yhat * 10, 0)} lakh; true price ₹${S.fmt(y * 10, 0)} lakh. Too low.`,
    spec: {
      id: 'c80-06', objective: 'Compute a forward pass through a two-layer network by hand.',
      concepts: ['Layers and forward propagation', 'Neurons, weights, biases, activations'],
      notes: {
        explain: 'Every neuron does the same thing: weighted sum + bias, then activation (Chapters 07–09, 43). z₁ = 0.5 + 0.6 + 0.1 = 1.2; z₂ = −0.2 + 0.8 + 0 = 0.6; ReLU keeps both; ŷ = 0.84 + 0.36 + 0.2 = 1.4.',
        math: 'Matrix form: a = ReLU(x W⁽¹⁾ + b⁽¹⁾); ŷ = a W⁽²⁾ + b⁽²⁾ (Chapter 41).',
        expect: 'ŷ = 1.4 (₹14 lakh).',
        next: 'How wrong is it?',
      },
    },
  }));

  /* 7 ─ loss and its derivative */
  Deck.slide(T.derive({
    title: 'Loss and its slope: how wrong, and which way to move',
    rows: [
      { lhs: '\\cl{L}', rhs: `(\\cy{\\hat y} - \\ct{y})^2 = (${f2(yhat)} - ${f2(y)})^2 = ({-${f2(y - yhat)}})^2 = \\cl{${f2(STEP.loss)}}`, why: 'squared error (Chapter 15)' },
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial \\hat y}}', rhs: `2(\\cy{\\hat y} - \\ct{y}) = 2({-${f2(y - yhat)}}) = \\cg{{-${f2(2 * (y - yhat))}}}`, why: 'derivative (Chapter 19)' },
    ],
    result: 'Negative slope: increasing ŷ would reduce the loss.',
    spec: {
      id: 'c80-07', objective: 'Compute the loss and its derivative with respect to the prediction.',
      concepts: ['Loss, derivatives, gradients'],
      notes: {
        explain: 'L = (1.4 − 3)² = 2.56. Its derivative with respect to ŷ is 2(ŷ − y) = −3.2: the loss falls if ŷ rises.',
        math: 'One sample, so MSE = squared error. With n samples, both are averaged over the batch.',
        next: 'Pass the blame back to every weight.',
      },
    },
  }));

  /* 8 ─ backpropagation */
  Deck.slide(T.derive({
    title: 'Backpropagation: a gradient for every weight',
    intro: '\\(w^{(2)}_1\\): weight from \\(a_1\\) to \\(\\hat y\\). \\(w^{(1)}_{11}\\): weight from \\(x_1\\) to \\(a_1\\). Start from \\(\\partial L/\\partial \\hat y = -3.2\\).',
    rows: [
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial w^{(2)}_1}}', rhs: `\\cg{{-3.2}} \\cdot \\ca{${f2(A[0])}} = \\cg{${tx(G1.dW[0][0])}}`, why: 'slope at ŷ × a₁ (what this weight multiplies)' },
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial b^{(2)}}}', rhs: `\\cg{${tx(G1.db[0])}}`, why: 'local slope 1' },
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial a_1}}', rhs: `\\cg{{-3.2}} \\cdot \\cw{${f2(L1.W[0][0])}} = \\cg{${tx(G1.dA_in[0][0])}}`, why: 'send back through the weight 0.7' },
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial w^{(1)}_{11}}}', rhs: `\\cg{${tx(G1.dA_in[0][0])}} \\cdot \\underbrace{1}_{\\text{ReLU}'} \\cdot \\cx{${x[0]}} = \\cg{${tx(G0.dW[0][0])}}`, why: 'ReLU slope 1 (z₁ > 0), then × x₁ (Chapter 47)' },
    ],
    result: 'One backward sweep gives all 9 gradients — the chain rule, reused layer by layer.',
    spec: {
      id: 'c80-08', objective: 'Apply the chain rule backward through the network to obtain weight gradients.',
      concepts: ['Backpropagation and optimization', 'Loss, derivatives, gradients'],
      notes: {
        explain: '∂L/∂w⁽²⁾₁ = −3.2 × 1.2 = −3.84 (and −3.2 × 0.6 = −1.92 for the second). Bias: −3.2. Back to the hidden layer: −3.2 × 0.7 = −2.24; ReLU′ = 1 (z₁ > 0); times x₁ = 1 → −2.24. All nine values come from NN.network.backward.',
        math: 'Full list: dW⁽²⁾ = (−3.84, −1.92), db⁽²⁾ = −3.2; dW⁽¹⁾ = [[−2.24, −1.92], [−4.48, −3.84]], db⁽¹⁾ = (−2.24, −1.92).',
        next: 'Take the step.',
      },
    },
  }));

  /* 9 ─ update and the improvement */
  Deck.slide({
    id: 'c80-09', type: 'step-calculation', title: 'Update: one small step against the gradient',
    objective: 'Update weights with gradient descent and verify that the loss decreases.',
    concepts: ['Backpropagation and optimization'],
    html: `
    <div class="math-md" style="margin:4px 0 26px">\\(\\cw{w} \\leftarrow \\cw{w} - \\eta\\,\\cg{\\dfrac{\\partial L}{\\partial w}},\\quad \\eta = ${eta}\\)</div>
    <table class="data" style="width:100%;font-size:30px"><tr><th style="text-align:left">Parameter (4 of 9)</th><th>Before</th><th>Gradient</th><th>After</th></tr>
      <tr><td style="text-align:left">w⁽²⁾₁</td><td>${f2(L1.W[0][0])}</td><td class="c-grad">${f2(G1.dW[0][0])}</td><td class="c-weight b">${f3(NX[1].W[0][0])}</td></tr>
      <tr><td style="text-align:left">w⁽²⁾₂</td><td>${f2(L1.W[1][0])}</td><td class="c-grad">${f2(G1.dW[1][0])}</td><td class="c-weight b">${f3(NX[1].W[1][0])}</td></tr>
      <tr><td style="text-align:left">b⁽²⁾</td><td>${f2(L1.b[0])}</td><td class="c-grad">${f2(G1.db[0])}</td><td class="c-bias b">${f3(NX[1].b[0])}</td></tr>
      <tr><td style="text-align:left">w⁽¹⁾₁₁</td><td>${f2(L0.W[0][0])}</td><td class="c-grad">${f2(G0.dW[0][0])}</td><td class="c-weight b">${f3(NX[0].W[0][0])}</td></tr></table>
    <div class="row" data-step="1" style="gap:30px;margin-top:30px;align-items:center">
      <div class="readout"><div class="label">Loss before</div><div class="v" style="font-size:52px;color:var(--loss)">${f2(STEP.loss)}</div></div>
      <div style="font-size:48px;color:var(--muted)">→</div>
      <div class="readout"><div class="label">Loss after one step</div><div class="v" style="font-size:52px;color:var(--loss)">${f3(STEP.newLoss)}</div></div>
      <div class="statement" style="flex:1;margin-left:30px">Repeat for every batch and epoch: that is training.</div>
    </div>`,
    notes: {
      objective: 'Close the loop.',
      explain: 'Each weight moves opposite to its gradient, scaled by η = 0.05: 0.7 − 0.05 × (−3.84) = 0.892, and so on for all nine parameters (four shown). Step 1: the new prediction is about 2.85; the loss drops from 2.56 to 0.023 in one step.',
      math: 'NN.network.trainStep(net221, x, y, 0.05). In practice the update is computed on mini-batches and refined by an optimizer such as Adam (Chapter 57).',
      next: 'The whole training loop.',
    },
  });

  /* 10 ─ the training loop */
  Deck.slide({
    id: 'c80-10', type: 'architecture-diagram', title: 'The training loop, with everything we added to it',
    objective: 'Describe the full training loop and where initialization, scaling, optimizers and regularization enter.',
    concepts: ['Backpropagation and optimization', 'Regularization and generalization'],
    html: `<svg viewBox="0 0 1500 470" style="width:100%"></svg>`,
    mount(body) {
      const y = 150;
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'd', x: 140, y, w: 220, h: 110, label: 'batch of data', sub: 'scaled (Ch 59)', color: 'input', fs: 26, sfs: 22 },
          { id: 'f', x: 450, y, w: 220, h: 110, label: 'forward', sub: 'prediction ŷ', color: 'pred', step: 1, fs: 26, sfs: 22 },
          { id: 'l', x: 760, y, w: 220, h: 110, label: 'loss', sub: '+ λ·penalty (Ch 71)', color: 'loss', step: 1, fs: 26, sfs: 22 },
          { id: 'b', x: 1070, y, w: 220, h: 110, label: 'backward', sub: 'gradients', color: 'grad', step: 2, fs: 26, sfs: 22 },
          { id: 'u', x: 1370, y, w: 220, h: 110, label: 'update', sub: 'Adam (Ch 57)', color: 'weight', step: 2, fs: 26, sfs: 22 },
          { id: 'v', x: 760, y: 380, w: 380, h: 100, label: 'validation check', sub: 'early stopping (Ch 73)', color: 'act', step: 3, fs: 26, sfs: 22 },
        ],
        edges: [
          { from: 'd', to: 'f', step: 1 }, { from: 'f', to: 'l', step: 1 }, { from: 'l', to: 'b', step: 2 }, { from: 'b', to: 'u', step: 2 },
          { from: 'u', to: 'd', step: 2, d: 'M1370,95 C1370,20 140,20 140,95', label: 'next batch', lx: 755, ly: 52, animate: true, dur: 4 },
          { from: 'u', to: 'v', step: 3, d: 'M1370,205 C1370,380 1000,380 953,380', label: 'each epoch', lx: 1250, ly: 360 },
        ],
      });
    },
    notes: {
      objective: 'Place every Part on the loop.',
      explain: 'Step 1: forward and loss. Step 2: backward and update, then the next batch (the moving dot marks the loop). Step 3: after each epoch, check the validation loss and keep the best weights.',
      why: 'Initialization (Chapter 58) sets the starting point of the loop; learning-rate schedules and clipping (61–62) shape the update; dropout (72) changes the forward pass during training only.',
      next: 'Learning is not the goal; generalizing is.',
    },
  });

  /* 11 ─ generalization */
  Deck.slide(T.compare({
    title: 'Regularization and generalization: learning that transfers',
    cols: ['Idea', 'What it guards against', 'Chapter'],
    rows: [
      ['train / validation / test split', 'fooling ourselves', '68'],
      ['compare training and validation curves', 'under- and overfitting', '69–70'],
      ['L2 / L1 penalty, dropout', 'memorising the training houses', '71–72'],
      ['early stopping with patience', 'training past the best point', '73'],
      ['MAE, RMSE, R², precision, recall', 'reporting the wrong number', '74'],
    ],
    reveal: true,
    statement: 'A model is only as good as its performance on houses it has never seen.',
    spec: {
      id: 'c80-11', objective: 'Summarise the tools that make a trained network generalize and how its quality is measured.',
      concepts: ['Regularization and generalization'],
      notes: { explain: 'One row per click; Part 10 in one table.', next: 'Using the model: inference.' },
    },
  }));

  /* 12 ─ inference */
  const INF = X.infer();
  Deck.slide({
    id: 'c80-12', type: 'concept', title: 'Inference: using the trained network',
    subtitle: 'The network trained in the playground (next slide), which predicts price from distance to the centre.',
    objective: 'Distinguish inference (a forward pass with fixed weights) from training.',
    concepts: ['Inference'],
    html: `
    ${T.compose({ terms: [
      { lbl: 'new house', val: `${INF.x} km`, c: 'x' },
      { lbl: 'trained network', val: 'forward', c: 'a', step: 1 },
      { lbl: 'predicted price (₹ lakh)', val: S.fmt(INF.pred, 1), c: 'y', step: 2 },
    ], ops: ['→', '='], scale: 0.8 })}
    <p class="lead" data-step="3" style="text-align:center;margin-top:34px">No loss, no gradient, no update. Dropout off. Same scaling as in training.</p>
    <div class="takeaway" data-step="4">Training is slow and happens once; inference is one fast forward pass, every time a customer asks.</div>`,
    notes: {
      objective: 'The model in use.',
      explain: 'The 1-3-1 tanh network trained in the playground’s default setting (next slide) on case-study stage 4. Step 2: for a house 5 km from the centre it predicts ₹48.5 lakh; the (synthetic) true rule gives 15 + 80e^(−5/6) ≈ ₹49.8 lakh. Step 3: inference uses the training-set mean and spread to scale the input, and dropout is off (Chapter 72).',
      mistakes: 'Re-fitting the scaler on new data at prediction time; leaving dropout on; reporting the training loss as the expected error.',
      next: 'Your turn: train one.',
    },
  });

  /* 13 ─ neural network playground */
  Deck.slide({
    id: 'c80-13', type: 'interactive-calculator', tag: 'Try it', title: 'Neural network playground',
    subtitle: 'Case-study stage 4: price falls off with distance. 20 training houses, 10 validation houses.',
    objective: 'Train a small neural network and explore how width, activation, learning rate and epochs affect fit and generalization.',
    concepts: ['Layers and forward propagation', 'Backpropagation and optimization', 'Regularization and generalization', 'Inference'],
    html: `
    <div class="row" style="gap:30px">
      <div class="col" style="flex:1.25">
        <svg class="fit" viewBox="0 0 900 440" style="width:100%"></svg>
        <svg class="lc" viewBox="0 0 900 250" style="width:100%;margin-top:4px"></svg>
      </div>
      <div class="col">
        <div class="card" style="padding:12px 20px"><div class="calc"></div>
          <div class="row" style="gap:24px;margin-top:2px">
            <div class="readout"><div class="label">Activation</div><div class="an b" style="font-size:28px;color:var(--act)"></div></div>
            <div class="readout"><div class="label">Learning rate</div><div class="lr b" style="font-size:28px;color:var(--grad)"></div></div>
          </div>
          <div class="row" style="gap:24px;margin-top:4px">
            <div class="readout"><div class="label">Train MSE (lakh²)</div><div class="v tr" style="font-size:40px;color:var(--loss)"></div></div>
            <div class="readout"><div class="label">Validation MSE (lakh²)</div><div class="v va" style="font-size:40px;color:var(--loss)"></div></div>
          </div>
          <p class="small muted fb" style="margin:2px 0 0"></p>
          <div class="btns" style="margin-top:4px"><button class="btn reset">Reset</button></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.fit'), lc = body.querySelector('.lc'), D = PG.defaults;
      const G = Plot.graph(svg, { x: PG.plot.x, y: PG.plot.y, box: [100, 50, 760, 310], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 25, 50, 75, 100], xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)', fs: 24 });
      U.legend(svg, 110, 22, [{ kind: 'target', label: 'training' }, { kind: 'val', label: 'validation' }, { kind: 'line', color: Plot.C.pred[0], label: 'network' }]);
      const gc = G.layer(), gp = G.layer();
      PG.train.forEach((r) => Plot.target(G, r.x, r.y, gp, 8));
      PG.val.forEach((r) => U.valMark(G, r.x, r.y, gp));
      const curve = Plot.el('path', { fill: 'none', stroke: Plot.C.pred[0], 'stroke-width': 4 }, gc);
      const xs = Array.from({ length: 101 }, (_, i) => PG.plot.x[0] + (i / 100) * (PG.plot.x[1] - PG.plot.x[0]));
      const LG = Plot.graph(lc, { x: [0, 600], y: [0, 3], box: [100, 15, 760, 160], xticks: [0, 200, 400, 600], yticks: [], xlabel: 'epoch', fs: 22 });
      ['1', '10', '100', '1000'].forEach((t, k) => Plot.el('text', { x: LG.L - 10, y: LG.sy(k) + 7, 'text-anchor': 'end', 'font-size': 22, fill: Plot.MUTED, text: t }, lc));
      Plot.el('text', { x: 30, y: LG.T + LG.H / 2, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 600, fill: Plot.INK, transform: `rotate(-90 30 ${LG.T + LG.H / 2})`, text: 'MSE (lakh²)' }, lc);
      U.legend(lc, 560, 14, [{ kind: 'dash', color: Plot.C.op[0], label: 'training' }, { kind: 'line', color: Plot.C.loss[0], label: 'validation' }], 20);
      const lT = Plot.el('path', { fill: 'none', stroke: Plot.C.op[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, LG.plot);
      const lV = Plot.el('path', { fill: 'none', stroke: Plot.C.loss[0], 'stroke-width': 3 }, LG.plot);
      const lg = (v) => Math.max(0, Math.min(3, Math.log10(Math.max(v, 1e-9))));
      UI.controls(body.querySelector('.calc'), [
        { key: 'H', name: 'Hidden neurons', min: 1, max: 8, step: 1, value: D.H, color: 'act', decimals: 0 },
        { key: 'a', name: 'Activation', hint: '1 tanh · 2 ReLU · 3 none', min: 1, max: 3, step: 1, value: D.a, color: 'act', decimals: 0 },
        { key: 'k', name: 'Learning rate η: power of 10', min: -3, max: -0.5, step: 0.25, value: D.k, color: 'grad', decimals: 2 },
        { key: 'e', name: 'Epochs', min: 0, max: 600, step: 50, value: D.epochs, color: 'op', decimals: 0 },
      ], ctx, ({ H, a, k, e }) => {
        H = Math.round(H); a = Math.round(a); e = Math.round(e);
        const r = X.run(H, a, k, e), ys = r.predict(xs);
        curve.setAttribute('d', xs.map((xx, i) => `${i ? 'L' : 'M'}${G.sx(xx)},${G.sy(Math.max(PG.plot.y[0] - 20, Math.min(PG.plot.y[1] + 20, ys[i])))}`).join(' '));
        const ep = r.train.map((_, i) => i);
        lT.setAttribute('d', ep.map((i) => `${i ? 'L' : 'M'}${LG.sx(i)},${LG.sy(lg(r.train[i]))}`).join(' '));
        lV.setAttribute('d', ep.map((i) => `${i ? 'L' : 'M'}${LG.sx(i)},${LG.sy(lg(r.val[i]))}`).join(' '));
        const tr = r.train[e], va = r.val[e];
        body.querySelector('.an').textContent = PG.actNames[a - 1];
        body.querySelector('.lr').textContent = S.fmt(10 ** k, 4);
        body.querySelector('.tr').textContent = S.fmt(tr, 1); body.querySelector('.va').textContent = S.fmt(va, 1);
        body.querySelector('.fb').textContent = e === 0 ? 'Untrained: random weights.' : a === 3 ? 'No activation: a straight line, whatever the width — underfitting.' : tr > 50 ? 'Stuck high: dead units or too small a rate (Chapter 75).' : va > 2 * tr + 10 ? 'Validation much worse than training: overfitting.' : 'A good fit: validation close to the noise level (about 9 lakh²).';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Use everything at once, safely.',
      explain: 'A 1-H-1 network trained with Adam (Chapter 57) on standardized distance and price, seeded so every run is reproducible. Top: data (dots training, squares validation) and the network’s curve. Bottom: training (dashed) and validation (solid) MSE per epoch, log scale. All computed live with NN.part11.playground; the data are synthetic (stage 4: 15 + 80e^(−d/6) + noise, σ = 3).',
      experiments: [
        'Default (3 tanh neurons, η ≈ 0.03, 300 epochs): train ≈ 5.3, validation ≈ 9.8 — near the noise variance 9.',
        'Epochs 0: random weights, MSE ≈ 459.',
        'Activation 3 (none): a straight line — train ≈ 86.5 at any width (Chapter 28: stacking linear layers stays linear).',
        'Activation 2 (ReLU) with 3 neurons: the units die and the fit freezes at the same straight-line loss (Chapter 75); with 8 ReLU neurons it fits well.',
        '8 tanh neurons, 600 epochs, k = −1: training ≈ 1.3, validation ≈ 12 — beginning to overfit.',
      ],
      why: 'Every knob here is a chapter of the course: width (Part 6), activation (Part 5), learning rate (Part 4, 8), epochs and validation (Part 10).',
      next: 'The same blocks build every architecture.',
    },
  });

  /* 14 ─ architectures as recombinations */
  Deck.slide(T.compare({
    title: 'Every architecture reuses the same blocks',
    cols: ['Architecture', 'Weighted sums arranged as', 'Good for'],
    rows: [
      ['dense network (Parts 5–9)', 'every input to every neuron', 'tables: Ravi’s features'],
      ['CNN (Ch 76)', 'a small shared kernel sliding over a grid', 'photos'],
      ['RNN / LSTM / GRU (Ch 77–78)', 'one shared cell applied step by step', 'sequences, time series'],
      ['Transformer (Ch 79)', 'dot-product attention between all tokens', 'text, and now almost everything'],
    ],
    reveal: true,
    statement: 'Learned the same way: a loss, backpropagation, and gradient steps.',
    spec: {
      id: 'c80-14', objective: 'Relate dense, convolutional, recurrent and attention architectures to the same underlying mechanics.',
      concepts: ['Neurons, weights, biases, activations', 'Backpropagation and optimization'],
      notes: { explain: 'One row per click. The difference is which weights are shared and which inputs each neuron sees.', next: 'Where to go from here.' },
    },
  }));

  /* 15 ─ what to learn next */
  Deck.slide({
    id: 'c80-15', type: 'concept', title: 'What to learn next',
    objective: 'Identify concrete next steps for continued learning after the course.',
    concepts: ['Inference'],
    html: `${T.points([
      { h: 'Use a framework', d: 'PyTorch or JAX: the same forward, loss, backward, step — written in a few lines', c: 'input' },
      { h: 'Work with real data', d: 'cleaning, leakage, imbalance, honest test sets', c: 'loss' },
      { h: 'Strengthen the maths', d: 'linear algebra, probability, a little calculus in many variables', c: 'weight' },
      { h: 'Go deeper in one area', d: 'vision, language, time series, or tabular models', c: 'act' },
      { h: 'Reproduce a result', d: 're-implement one small paper or tutorial end to end', c: 'pred' },
      { h: 'Think about impact', d: 'fairness, privacy, and when not to use a model', c: 'grad' },
    ], { cols: 3, reveal: true })}`,
    notes: {
      objective: 'Leave with a plan.',
      explain: 'One card per click. Suggest starting with a framework re-implementation of Ravi’s 2-2-1 network and checking that its gradients match the ones on slide 8.',
      why: 'Frameworks automate backpropagation (automatic differentiation) — the hand calculations of this course are what they compute.',
      next: 'One last misconception.',
    },
  });

  /* 16 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is a neural network a black box nobody can explain?',
    myth: 'Neural networks are magic: nobody knows what they compute.',
    fact: 'Every step is arithmetic you have done by hand: <b>weighted sums</b>, <b>activations</b>, a <b>loss</b>, <b>gradients</b>, an <b>update</b>.',
    why: 'What is hard is interpreting millions of learned weights at once — an active research field. The mechanism itself is fully known, and you can now compute it.',
    spec: { id: 'c80-16', objective: 'Recognise that neural network computation is fully specified arithmetic even when large models are hard to interpret.', notes: { explain: 'Belief, fact, nuance (interpretability).', next: 'The final check.' } },
  }));

  /* 17 ─ check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `An output neuron predicts ŷ = ${CK.yhat}; the true price is y = ${CK.y}. Its input is a = ${CK.a} through weight w = ${CK.w}.<br>With squared error, compute ∂L/∂w and the new w for η = ${CK.lr}.`,
    prompt: 'Chain rule: ∂L/∂w = 2(ŷ − y) × a. Update: w ← w − η × ∂L/∂w.',
    answer: `<div class="math-sm" style="line-height:1.8">\\(\\cg{\\dfrac{\\partial L}{\\partial w}} = 2(${CK.yhat} - ${CK.y})(${CK.a}) = \\cg{\\mathbf{${S.fmt(CK.grad, 2).replace('−', '-')}}}\\)<br>\\(\\cw{w} \\leftarrow ${CK.w} - ${CK.lr} \\times (${S.fmt(CK.grad, 2).replace('−', '-')}) = \\cw{\\mathbf{${S.fmt(CK.wNew, 3)}}}\\)</div><div style="margin-top:8px">The weight grows, so ŷ rises toward 3 — exactly slide 9.</div>`,
    spec: {
      id: 'c80-17', objective: 'Combine loss derivative, chain rule and update rule in one calculation independently.',
      notes: { expect: '−3.84; 0.892.', mistakes: 'Sign errors: w − η·(−3.84) = w + 0.192.', next: 'The vocabulary of the course.' },
    },
  }));

  /* 18 ─ bridge: the whole course */
  Deck.slide(T.bridge({
    title: 'The course in six symbols',
    rows: [
      ['the examples', 'data: features and targets', '\\(x_i,\\ y_i\\)', 'c-input', 'Ch 01'],
      ['the adjustable numbers', 'weights and biases', '\\(w,\\ b\\)', 'c-weight', 'Ch 05'],
      ['the shape bender', 'activation', '\\(f(z)\\)', 'c-act', 'Ch 26'],
      ['how wrong', 'loss', '\\(L(\\hat y, y)\\)', 'c-loss', 'Ch 14'],
      ['which way and how much', 'gradient', '\\(\\partial L / \\partial w\\)', 'c-grad', 'Ch 20'],
      ['the step', 'update', '\\(w \\leftarrow w - \\eta\\, \\partial L / \\partial w\\)', 'c-weight', 'Ch 21'],
    ],
    spec: { id: 'c80-18', objective: 'Map the course’s central story words to their technical terms and symbols.', notes: { explain: 'One row per click; the six symbols that carry the whole course.', next: 'Final summary.' } },
  }));

  /* 19 ─ final summary: no next chapter */
  const SUM = T.summary({
    title: 'The course in four takeaways',
    lines: [
      { h: 'Predict', d: 'weighted sums + activations, layer by layer', c: 'pred' },
      { h: 'Measure', d: 'a loss says how wrong', c: 'loss' },
      { h: 'Improve', d: 'gradients by backpropagation, then a step', c: 'grad' },
      { h: 'Check', d: 'on houses the model has never seen', c: 'act' },
    ],
    next: { num: 80, title: 'Keep building', text: 'Re-build Ravi’s network in a framework, then train it on real data. Every number it prints, you can now explain.' },
    spec: {
      id: 'c80-19', objective: 'Consolidate the whole course in four ideas and point to continued learning.',
      notes: {
        explain: 'Reveal the takeaways, then the closing card. Thank the learners.',
        ask: '"Explain to a friend, in four sentences, how Ravi’s network learned to price a house."',
        expect: 'It predicts with weighted sums and activations; measures its error with a loss; computes gradients with backpropagation and steps downhill; and is checked on new houses.',
        next: 'End of the course.',
      },
    },
  });
  SUM.html = SUM.html.replace(/Next · Chapter 80/, 'Where to go next');
  Deck.slide(SUM);
})();
