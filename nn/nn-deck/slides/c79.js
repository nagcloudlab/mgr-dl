/* ===========================================================
   Chapter 79 — Attention and Transformers      (Part 11 · OPTIONAL)
   Story: Ravi's listings are text: "big garden house". To understand "house", the model should look at
   the words that describe it. Self-attention lets every word look at every other word at once.
   softmax(QKᵀ/√d)V by hand for three tokens with d = 2, using NN.activation.softmax.
   Numbers: NN.ex.p11.ch79; maths NN.part11.attention / attend / positional.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part11, X = NN.ex.p11.ch79, U = window.U11;
  const A = X.att, TK = X.tokens, F = X.focus, d = A.d;
  const f3 = (v) => S.fmt(v, 3), mat = (M) => `\\begin{pmatrix} ${M.map((r) => r.map((v) => (v < 0 ? `{-${Math.abs(v)}}` : v)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
  const vec = (v, dd) => `(${v.map((x) => S.fmt(x, dd == null ? 3 : dd)).join(',\\ ')})`;
  const q = A.Q[F], K = A.K, V = A.V, W = A.weights[F];

  Deck.chapter({ id: 'c79', part: 11, num: 79, title: 'Attention and Transformers', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 79, part: 11, partTitle: 'Advanced architectures', chapterTitle: 'Attention and Transformers', questionStep: 1,
    question: 'A listing says “big garden house”. To understand “house”, which words should the model look at — and could it look at all of them at once?',
    spec: {
      id: 'c79-01', objective: 'Pose the chapter question: how can a model relate every word of a sequence to every other word directly?',
      notes: {
        prereq: 'Dot product (Ch 06), matrix multiplication (Ch 39), softmax (Ch 33), RNNs (Ch 77–78).',
        explain: 'Text is a sequence of tokens (words or word pieces). Each token is represented by a vector of numbers (an embedding), learned like any other weights. Here: three tokens, two numbers each, small enough to compute by hand.',
        ask: '"In ‘big garden house’, which word tells you most about the house?"',
        expect: 'Both adjectives describe it; a model should decide how much to weigh each.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Query, key, value', d: 'what I look for, what I offer, what I pass on', c: 'input' },
      { h: 'Scores → weights', d: 'dot products, ÷ √d, softmax', c: 'act' },
      { h: 'Weighted sum', d: 'one new vector per word', c: 'pred' },
      { h: 'Transformer', d: 'many heads, positions, stacked blocks', c: 'weight' },
    ],
    footnote: 'Optional chapter. Three tokens, d = 2: every number by hand.',
    spec: { id: 'c79-02', objective: 'State what learners will be able to do by the end of the chapter.', notes: { explain: 'Four outcomes.', next: 'Why not an RNN?' } },
  }));

  /* 3 ─ limits of sequential processing */
  Deck.slide(T.compare({
    title: 'Limits of reading one word at a time',
    cols: ['', 'RNN / LSTM', 'Self-attention'],
    rows: [
      ['word 1 reaches word 40 after', '39 steps (signal fades)', '1 step (direct)'],
      ['computation', 'step after step', 'all words in parallel'],
      ['cost for n words', 'n steps in sequence', 'n × n scores at once'],
    ],
    reveal: true,
    statement: 'Attention: every word looks at every other word directly.',
    spec: {
      id: 'c79-03', objective: 'Explain why sequential processing limits RNNs and what attention changes.',
      concepts: ['Limits of sequential processing'],
      notes: {
        explain: 'One row per click. RNNs must pass information through every intermediate step (Chapter 77) and cannot compute step 10 before step 9, which is slow on modern parallel hardware. Attention connects every pair directly; the price is n² scores.',
        why: 'This is why Transformers (2017) replaced RNNs for language and are now used for images, audio and tabular data too.',
        next: 'The three roles every word plays.',
      },
    },
  }));

  /* 4 ─ query, key, value */
  Deck.slide({
    id: 'c79-04', type: 'concept', title: 'Query, key, value: three roles for each word',
    subtitle: 'x = the word’s embedding (its list of numbers). W_Q, W_K, W_V: weight matrices the network learns.',
    objective: 'Describe the query, key and value vectors and how they are computed from a token embedding.',
    concepts: ['Query, key, value'],
    html: `
    <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">Vector</th><th style="text-align:left">Role</th><th style="text-align:left">Computed as</th></tr>
      <tr><td style="text-align:left" class="b c-input">query q</td><td style="text-align:left">what this word is looking for</td><td style="text-align:left" class="math-sm">\\(q = x\\,\\cw{W_Q}\\)</td></tr>
      <tr data-step="1"><td style="text-align:left" class="b c-weight">key k</td><td style="text-align:left">what this word offers (its label)</td><td style="text-align:left" class="math-sm">\\(k = x\\,\\cw{W_K}\\)</td></tr>
      <tr data-step="2"><td style="text-align:left" class="b c-pred">value v</td><td style="text-align:left">what this word passes on if chosen</td><td style="text-align:left" class="math-sm">\\(v = x\\,\\cw{W_V}\\)</td></tr></table>
    <div class="statement" data-step="3" style="margin-top:44px">Match a query against every key; collect the matching values.</div>`,
    notes: {
      objective: 'The vocabulary of attention.',
      explain: 'Analogy: searching listings. Your query ("garden"), each listing’s key (its tags), each listing’s value (the listing itself). Attention scores how well the query matches each key, then mixes the values in proportion.',
      math: 'x is the token’s embedding (a row vector). W_Q, W_K, W_V are weight matrices learned by backpropagation. Here all are 2 × 2.',
      next: 'Compute Q, K and V.',
    },
  });

  /* 5 ─ projections */
  Deck.slide({
    id: 'c79-05', type: 'step-calculation', title: 'From embeddings to queries, keys and values',
    subtitle: 'Each word = two numbers, its embedding (size, outdoors): the rows of X. Products: rows × columns.',
    objective: 'Compute the query, key and value matrices from token embeddings with matrix multiplication.',
    concepts: ['Query, key, value'],
    html: `
    <div class="math-md" style="margin:8px 0 18px">\\(X = ${mat(X.X)}\\ \\begin{matrix} \\text{${TK[0]}} \\\\ \\text{${TK[1]}} \\\\ \\text{${TK[2]}} \\end{matrix} \\qquad \\cw{W_Q} = ${mat(X.WQ)},\\ \\cw{W_K} = ${mat(X.WK)},\\ \\cw{W_V} = ${mat(X.WV)}\\)</div>
    <div class="math-md" data-step="1" style="margin:0 0 18px">\\(q_{\\text{house}} = (1,\\ 1)\\,${mat(X.WQ)} = (1\\cdot1 + 1\\cdot1,\\ 1\\cdot0 + 1\\cdot1) = \\cx{(${q.join(',\\ ')})}\\)</div>
    <div class="math-md" data-step="2">\\(Q = \\cx{${mat(A.Q)}},\\quad K = \\cw{${mat(K)}},\\quad V = \\cy{${mat(V)}}\\)</div>`,
    notes: {
      objective: 'Show that Q, K, V are ordinary matrix products (Chapter 39).',
      explain: 'Rows of X are the embeddings of big = (1, 0), garden = (0, 1), house = (1, 1) — invented, interpretable numbers: first component "size", second "outdoors". Step 1: one row by hand, products before sums: house’s query (1·1 + 1·1, 1·0 + 1·1) = (2, 1). Step 2: all three matrices.',
      math: 'Q = X W_Q, K = X W_K, V = X W_V (NN.part11.attention). Rows of Q, K, V belong to the tokens in order.',
      expect: 'q_house = (2, 1).',
      next: 'The formula that uses them.',
    },
  });

  /* 6 ─ formula */
  Deck.slide(T.formula({
    title: 'Scaled dot-product attention',
    tex: '\\text{Attention}(Q, K, V) = \\ca{\\text{softmax}}\\!\\left(\\dfrac{\\cx{Q}\\cw{K}^{\\top}}{\\sqrt{d}}\\right)\\cy{V}',
    legend: [
      { tex: '\\cx{Q}\\cw{K}^{\\top}', meaning: 'every query · every key: an n × n score table (n words; ᵀ = transpose)' },
      { tex: '\\sqrt{d}', meaning: `divide by the square root of the vector length (here √${d} ≈ ${S.fmt(Math.sqrt(d), 3)})` },
      { tex: '\\ca{\\text{softmax}}', meaning: 'per row: turn scores into weights that are positive and sum to 1' },
      { tex: '\\cy{V}', meaning: 'mix the values with those weights' },
    ],
    reveal: true,
    spec: {
      id: 'c79-06', objective: 'Read the scaled dot-product attention formula step by step.',
      concepts: ['Scaled dot-product attention', 'Similarity scores', 'Softmax attention weights', 'Weighted aggregation'],
      notes: {
        explain: 'Three operations you already know: dot products (Chapter 06), softmax (Chapter 33), and a weighted sum. Reveal one part per click.',
        math: 'Kᵀ is K transposed, so (QKᵀ)ᵢⱼ = qᵢ · kⱼ. d is the number of components of q and k (d = 2 here; 64 or 128 in real models).',
        next: 'Do it for “house”.',
      },
    },
  }));

  /* 7 ─ scores for "house" */
  Deck.slide(T.derive({
    title: '“house” scores every word: dot products, then ÷ √d',
    intro: `Query \\(\\cx{q_{\\text{house}}} = ${vec(q, 0)}\\); keys: big (${K[0].join(', ')}), garden (${K[1].join(', ')}), house (${K[2].join(', ')}).`,
    rows: K.map((k, j) => ({ lhs: `\\cx{q}\\cdot\\cw{k_{\\text{${TK[j]}}}}`, rhs: `${q[0]}\\cdot${k[0]} + ${q[1]}\\cdot${k[1]} = ${A.scores[F][j]}`, why: `÷ √2 → ${f3(A.scaled[F][j])}` }))
      .concat([{ lhs: '\\text{scaled}', rhs: `\\dfrac{${vec(A.scores[F], 0)}}{\\sqrt{2}} \\approx ${vec(A.scaled[F])}`, why: 'one row of QKᵀ/√d' }]),
    result: '“house” matches itself (4) and “big” (3) more than “garden” (1).',
    spec: {
      id: 'c79-07', objective: 'Compute attention scores as dot products of a query with every key and scale them by √d.',
      concepts: ['Similarity scores', 'Scaled dot-product attention'],
      notes: {
        explain: 'Products before sums: 2·1 + 1·1 = 3 (big); 2·0 + 1·1 = 1 (garden); 2·1 + 1·2 = 4 (house). Divide by √2 ≈ 1.414: 2.121, 0.707, 2.828.',
        math: 'A dot product is large when the two vectors point the same way (Chapter 06): similarity.',
        expect: 'Scores 3, 1, 4; scaled ≈ 2.121, 0.707, 2.828.',
        next: 'Turn scores into weights.',
      },
    },
  }));

  /* 8 ─ softmax */
  Deck.slide(T.derive({
    title: 'Softmax: scores become attention weights',
    intro: `s = the three scaled scores of “house” from the last slide.`,
    rows: [
      { lhs: 'e^{s}', rhs: `e^{${f3(A.scaled[F][0])}},\\ e^{${f3(A.scaled[F][1])}},\\ e^{${f3(A.scaled[F][2])}} \\approx ${X.exps.map((v) => S.fmt(v, 2)).join(',\\ ')}`, why: 'exponentiate: all positive' },
      { lhs: '\\text{total}', rhs: `${X.exps.map((v) => S.fmt(v, 2)).join(' + ')} \\approx ${S.fmt(X.expTotal, 2)}`, why: 'add them up' },
      { lhs: '\\ca{a}', rhs: `${X.exps.map((v) => `\\dfrac{${S.fmt(v, 2)}}{${S.fmt(X.expTotal, 2)}}`).join(',\\ ')} \\approx \\ca{${vec(W)}}`, why: 'divide: weights sum to 1' },
    ],
    result: `“house” takes ${S.fmt(W[2] * 100, 0)} % from itself, ${S.fmt(W[0] * 100, 0)} % from “big”, ${S.fmt(W[1] * 100, 0)} % from “garden”.`,
    spec: {
      id: 'c79-08', objective: 'Apply softmax to scaled scores to obtain attention weights that sum to one.',
      concepts: ['Softmax attention weights'],
      notes: {
        explain: 'Exactly the softmax of Chapter 33, applied to one row: e^2.121 ≈ 8.34, e^0.707 ≈ 2.03, e^2.828 ≈ 16.92; total ≈ 27.29; weights ≈ 0.306, 0.074, 0.620.',
        math: 'Computed with NN.activation.softmax, which first subtracts the largest score (2.828) for numerical safety; the weights are identical.',
        expect: '(0.306, 0.074, 0.620).',
        next: 'Use the weights to mix the values.',
      },
    },
  }));

  /* 9 ─ weighted sum of values */
  Deck.slide(T.derive({
    title: 'Weighted sum: the new vector for “house”',
    intro: `Values (rows of V): big \\(\\cy{${vec(V[0], 0)}}\\), garden \\(\\cy{${vec(V[1], 0)}}\\), house \\(\\cy{${vec(V[2], 0)}}\\). Weights from the last slide.`,
    rows: [
      { lhs: '\\text{out}_{\\text{house}}', rhs: `\\ca{${f3(W[0])}}\\,\\cy{${vec(V[0], 0)}} + \\ca{${f3(W[1])}}\\,\\cy{${vec(V[1], 0)}} + \\ca{${f3(W[2])}}\\,\\cy{${vec(V[2], 0)}}`, why: 'weights × values' },
      { lhs: '', rhs: `${vec(V[0].map((v) => W[0] * v))} + ${vec(V[1].map((v) => W[1] * v))} + ${vec(V[2].map((v) => W[2] * v))}`, why: 'the three products' },
      { lhs: '', rel: '\\approx', rhs: `\\cy{${vec(A.out[F])}}`, why: 'add component by component' },
    ],
    result: '“house” now carries a blend of “big” and itself — context mixed in.',
    spec: {
      id: 'c79-09', objective: 'Compute the attention output as the weighted sum of value vectors.',
      concepts: ['Weighted aggregation'],
      notes: {
        explain: '0.306 × (2, 0) = (0.611, 0); 0.074 × (0, 1) = (0, 0.074); 0.620 × (2, 1) = (1.240, 0.620). Sum ≈ (1.851, 0.694).',
        math: 'out = Σⱼ aⱼ vⱼ: a convex combination (weights ≥ 0, sum 1) of the value vectors, so it lies "between" them.',
        expect: '(1.851, 0.694).',
        next: 'All three words at once.',
      },
    },
  }));

  /* 10 ─ full self-attention matrix */
  Deck.slide({
    id: 'c79-10', type: 'numerical-example', title: 'Self-attention: every word is a query',
    objective: 'Read the full attention weight matrix of self-attention and its outputs.',
    concepts: ['Self-attention', 'Softmax attention weights'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.3"><svg viewBox="0 0 1000 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Row = the word asking. Column = the word it looks at. Darker = larger. Orange: “house”, done by hand.</p>
        <p class="lead" data-step="1">Each row sums to 1.</p>
        <div class="statement" data-step="2" style="margin-top:20px">Three words in, three context-aware vectors out.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), x0 = 200, y0 = 100, cs = 130;
      const g = U.grid(svg, { x: x0, y: y0, M: A.weights, cell: cs, kind: 'act', fmt: f3, fs: 32, label: 'attention weights' });
      A.weights.forEach((row, r) => row.forEach((v, c) => { g.cells[r][c].rect.setAttribute('fill-opacity', 0.25 + v); }));
      TK.forEach((t, i) => {
        Plot.el('text', { x: x0 - 16, y: y0 + i * cs + cs / 2 + 10, 'text-anchor': 'end', 'font-size': 28, 'font-weight': 700, fill: Plot.C.input[2], text: t }, svg);
        Plot.el('text', { x: x0 + i * cs + cs / 2, y: y0 + 3 * cs + 40, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: Plot.C.weight[2], text: t }, svg);
      });
      U.grid(svg, { x: 720, y: y0, M: A.out, cell: 120, kind: 'pred', fmt: f3, fs: 28, label: 'outputs', step: 2 });
      g.box(F, 0, 1, 3, Plot.C.grad[0]);
    },
    notes: {
      objective: 'The whole layer at once.',
      explain: 'Self-attention: queries, keys and values all come from the same sequence. Each row is one word’s weights (the orange row is the one computed by hand). Darker = larger weight. Right: each word’s output vector.',
      math: 'In matrix form all rows are computed at once: softmax(QKᵀ/√d)V — three matrix products and a row-wise softmax, ideal for parallel hardware.',
      ask: 'Which word does “big” attend to least? (garden, 0.198.)',
      next: 'Your turn: change the query.',
    },
  });

  /* 11 ─ self-attention calculator */
  Deck.slide({
    id: 'c79-11', type: 'interactive-calculator', tag: 'Try it', title: 'Self-attention calculator',
    subtitle: 'Change the query of “house”; the keys and values stay fixed.',
    objective: 'Explore how the query vector changes attention scores, weights and the output.',
    concepts: ['Query, key, value', 'Softmax attention weights', 'Weighted aggregation'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.3"><svg viewBox="0 0 900 520" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:14px 22px"><div class="calc"></div>
          <table class="data compact" style="width:100%;font-size:26px;margin-top:4px"><tr><th style="text-align:left">Word</th><th>Score</th><th>÷ √2</th><th>Weight</th></tr><tbody class="tb"></tbody></table>
          <div class="readout" style="margin-top:6px"><div class="label">Output for “house”</div><div class="v out" style="font-size:40px;color:var(--pred)"></div></div>
          <div class="btns" style="margin-top:6px"><button class="btn reset">Reset</button></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 3], y: [0, 1], box: [110, 40, 740, 400], xticks: [], yticks: [0, 0.25, 0.5, 0.75, 1], ylabel: 'attention weight', fs: 24 });
      const bars = TK.map((t, j) => {
        Plot.el('text', { x: G.sx(j + 0.5), y: G.T + G.H + 36, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: Plot.C.weight[2], text: t }, svg);
        return { r: Plot.el('rect', { x: G.sx(j + 0.2), width: G.sx(0.6) - G.sx(0), fill: Plot.C.act[0] }, G.plot), t: Plot.el('text', { x: G.sx(j + 0.5), 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: Plot.C.act[2] }, G.over) };
      });
      const S0 = X.slider;
      UI.controls(body.querySelector('.calc'), [
        { key: 'a', name: 'Query component 1', min: S0.min, max: S0.max, step: S0.step, value: q[0], color: 'input', decimals: 1 },
        { key: 'b', name: 'Query component 2', min: S0.min, max: S0.max, step: S0.step, value: q[1], color: 'input', decimals: 1 },
      ], ctx, ({ a, b }) => {
        const r = X.withQuery([a, b]), w = r.weights[0];
        bars.forEach((br, j) => { br.r.setAttribute('y', G.sy(w[j])); br.r.setAttribute('height', G.sy(0) - G.sy(w[j])); br.t.setAttribute('y', G.sy(w[j]) - 12); br.t.textContent = f3(w[j]); });
        body.querySelector('.tb').innerHTML = TK.map((t, j) => `<tr><td style="text-align:left">${t}</td><td>${S.fmt(r.scores[0][j], 2)}</td><td>${f3(r.scaled[0][j])}</td><td class="b c-act">${f3(w[j])}</td></tr>`).join('');
        body.querySelector('.out').textContent = `(${r.out[0].map(f3).join(', ')})`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See the query steer attention.',
      explain: 'The scores are q · k for the three fixed keys; the bars are the softmax weights; the output mixes the fixed values. All computed live with NN.part11.attend.',
      experiments: [
        'Default (2, 1): 0.306, 0.074, 0.620.',
        '(0, 0): all scores 0 → equal weights 1/3 each.',
        '(−3, 3): looks for "outdoors, not size": garden gets the most weight.',
        '(3, 3): scores 6, 3, 9 → almost all weight on house (0.88).',
      ],
      why: 'Training adjusts W_Q (and W_K, W_V) so that each word’s query finds the words it needs.',
      next: 'Why divide by √d?',
    },
  });

  /* 12 ─ why √d */
  Deck.slide({
    id: 'c79-12', type: 'numerical-example', title: 'Why divide by √d?',
    objective: 'Explain that scaling by √d keeps scores moderate so softmax does not saturate.',
    concepts: ['Scaled dot-product attention'],
    html: `
    <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">Weights for “house”</th><th>big</th><th>garden</th><th>house</th></tr>
      <tr><td style="text-align:left">softmax of raw scores (3, 1, 4)</td>${X.unscaled.map((v) => `<td>${f3(v)}</td>`).join('')}</tr>
      <tr data-step="1"><td style="text-align:left">softmax of scores ÷ √2</td>${W.map((v) => `<td class="c-act b">${f3(v)}</td>`).join('')}</tr></table>
    <p class="lead" data-step="2" style="margin-top:36px">A dot product adds d products: with d = 128, scores grow large and softmax puts almost all weight on one word.</p>
    <div class="statement" data-step="3" style="margin-top:20px">÷ √d keeps the scores on a scale where softmax still spreads weight — and gradients still flow.</div>`,
    notes: {
      objective: 'The "scaled" in scaled dot-product attention.',
      explain: 'Raw scores give (0.259, 0.035, 0.705); scaled ones (0.306, 0.074, 0.620) — softer. With d = 2 the effect is mild; with d = 128 it is dramatic.',
      math: 'If the components of q and k are independent with mean 0 and variance 1, q·k has variance d, so its typical size is √d. Dividing by √d gives variance 1. When softmax saturates (one weight ≈ 1), its gradient is ≈ 0 — the vanishing problem again.',
      next: 'Attention ignores word order. How do we put it back?',
    },
  });

  /* 13 ─ positional encoding */
  Deck.slide({
    id: 'c79-13', type: 'concept', title: 'Positional information: attention has no sense of order',
    subtitle: 'pos = position (0, 1, 2); i = 0, 1 picks a pair of components; this table uses d = 4 components.',
    objective: 'Explain why positional encodings are added to token embeddings and read a sinusoidal encoding table.',
    concepts: ['Positional information'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <div class="col">
        <p class="lead">Shuffle the words: every weight is the same, just reordered.</p>
        <p class="lead" data-step="1">Fix: add a <b>position vector</b> to each embedding.</p>
        <div class="math-md" data-step="1" style="margin-top:10px">\\(PE_{\\text{pos},\\,2i} = \\sin\\!\\big(\\text{pos}/10000^{2i/d}\\big)\\)<br>\\(PE_{\\text{pos},\\,2i+1} = \\cos\\!\\big(\\text{pos}/10000^{2i/d}\\big)\\)</div>
      </div>
      <table class="data" data-step="2" style="flex:1;font-size:28px"><tr><th style="text-align:left">Position</th>${X.peTable[0].map((_, j) => `<th>PE<sub style="font-size:inherit">${j}</sub></th>`).join('')}</tr>
        ${X.peTable.map((r, p) => `<tr><td style="text-align:left">${p} · ${TK[p]}</td>${r.map((v) => `<td>${f3(v)}</td>`).join('')}</tr>`).join('')}</table>
    </div>
    <div class="statement" data-step="3" style="margin-top:30px">Now “big garden house” and “house garden big” look different.</div>`,
    notes: {
      objective: 'Order must be injected explicitly.',
      explain: 'Self-attention treats its input as a set: permuting the tokens permutes the outputs in the same way and nothing else changes. Step 1: add a position-dependent vector to each embedding before attention. Step 2: the classic sinusoidal encoding for d = 4, positions 0–2: fast-changing sine/cosine in the first two components, slow ones in the last two.',
      math: 'PE(pos, 2i) = sin(pos/10000^(2i/d)), PE(pos, 2i+1) = cos(pos/10000^(2i/d)) (NN.part11.positional). Position 1, component 0: sin(1) ≈ 0.841. Many models instead learn the position vectors as weights.',
      mistakes: 'Thinking positions are given as a single number (1, 2, 3) appended to the input: a vector of sines and cosines at several frequencies works better because every position gets a distinct, bounded pattern.',
      next: 'Several attentions at once.',
    },
  });

  /* 14 ─ multi-head attention */
  Deck.slide({
    id: 'c79-14', type: 'architecture-diagram', title: 'Multi-head attention: several ways to look',
    objective: 'Describe multi-head attention as several attention computations with their own weights, concatenated and projected.',
    concepts: ['Multi-head attention'],
    html: `<svg viewBox="0 0 1500 440" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:10px">One head may track “which noun does this adjective describe”, another “where is the location”.</div>`,
    mount(body) {
      const heads = [1, 2, 3].map((h, i) => ({ id: 'h' + h, x: 640, y: 80 + i * 140, w: 380, h: 100, label: `head ${h}`, sub: 'own query, key, value weights', color: 'act', step: i ? 1 : 0, fs: 28, sfs: 22 }));
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'x', x: 170, y: 220, w: 260, h: 110, label: 'tokens X', sub: 'embeddings + positions', color: 'input', fs: 28, sfs: 22 },
          ...heads,
          { id: 'c', x: 1060, y: 220, w: 220, h: 110, label: 'concatenate', color: 'op', step: 2, fs: 28 },
          { id: 'o', x: 1360, y: 220, w: 210, h: 110, label: '× Wₒ', sub: 'mix the heads', color: 'weight', step: 2, fs: 28, sfs: 22 },
        ],
        edges: [...heads.map((h) => ({ from: 'x', to: h.id, step: h.step })), ...heads.map((h) => ({ from: h.id, to: 'c', step: 2 })), { from: 'c', to: 'o', step: 2 }],
      });
    },
    notes: {
      objective: 'Why one attention is not enough.',
      explain: 'Step 0–1: run attention several times in parallel ("heads"), each with its own W_Q, W_K, W_V, usually with smaller d per head. Step 2: concatenate the heads’ outputs and multiply by one more weight matrix W_O.',
      math: 'MultiHead(X) = [head₁, …, head_h] W_O, headᵢ = softmax(QᵢKᵢᵀ/√dₖ)Vᵢ. With model width 512 and 8 heads, each head uses dₖ = 64.',
      why: 'A single softmax row must spread one unit of attention; several heads can attend to different words for different reasons at the same time.',
      next: 'The full Transformer block.',
    },
  });

  /* 15 ─ Transformer architecture */
  Deck.slide({
    id: 'c79-15', type: 'architecture-diagram', title: 'The Transformer block',
    subtitle: 'Residual = add the step’s input back to its output. Norm = normalization (Chapter 60).',
    objective: 'Describe the Transformer architecture as stacked blocks of multi-head self-attention and a feed-forward network with residual connections and normalization.',
    concepts: ['Transformer architecture'],
    html: `<svg viewBox="0 0 1600 420" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:10px">Everything inside is Parts 1–10: weighted sums, softmax, ReLU, normalization, backpropagation, Adam.</div>`,
    mount(body) {
      const svg = body.querySelector('svg'), y = 170;
      Plot.flow(svg, {
        nodes: [
          { id: 'e', x: 140, y, w: 220, h: 120, label: 'embeddings', sub: '+ positions', color: 'input', fs: 26, sfs: 22 },
          { id: 'a', x: 450, y, w: 260, h: 120, label: 'multi-head', sub: 'self-attention', color: 'act', step: 1, fs: 26, sfs: 22 },
          { id: 'n1', x: 730, y, w: 190, h: 120, label: 'add & norm', sub: 'residual', color: 'op', step: 1, fs: 26, sfs: 22 },
          { id: 'f', x: 1000, y, w: 240, h: 120, label: 'feed-forward', sub: 'dense + ReLU', color: 'weight', step: 2, fs: 26, sfs: 22 },
          { id: 'n2', x: 1270, y, w: 190, h: 120, label: 'add & norm', sub: 'residual', color: 'op', step: 2, fs: 26, sfs: 22 },
          { id: 'o', x: 1500, y, w: 170, h: 120, label: 'output', sub: 'per token', color: 'pred', step: 2, fs: 26, sfs: 22 },
        ],
        edges: [{ from: 'e', to: 'a', step: 1 }, { from: 'a', to: 'n1', step: 1 }, { from: 'n1', to: 'f', step: 2 }, { from: 'f', to: 'n2', step: 2 }, { from: 'n2', to: 'o', step: 2 }],
      });
      const g = Plot.el('g', { 'data-step': 2 }, svg);
      Plot.el('path', { d: `M330,${y + 75} L330,${y + 110} L1375,${y + 110} L1375,${y + 75}`, fill: 'none', stroke: Plot.MUTED, 'stroke-width': 2, 'stroke-dasharray': '8 6' }, g);
      Plot.el('text', { x: 850, y: y + 150, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600, fill: Plot.MUTED, text: 'one block — stacked N times (e.g. 6, 12, 96)' }, g);
    },
    notes: {
      objective: 'The architecture behind modern language models.',
      explain: 'Step 1: multi-head self-attention, then "add & norm": add the block’s input back (a residual connection — the gradient highway idea of Chapter 78) and normalize (Chapter 60). Step 2: a small dense network applied to each token separately (Parts 5–6), again with add & norm. The block is repeated many times.',
      why: 'Residual connections let gradients pass through dozens of blocks without vanishing (Chapter 75’s remedy).',
      math: 'Block: Y = Norm(X + MHA(X)); Z = Norm(Y + FFN(Y)), FFN(y) = ReLU(y W₁ + b₁) W₂ + b₂.',
      next: 'A common misunderstanding.',
    },
  });

  /* 16 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does a Transformer read word by word?',
    myth: 'Like an RNN, a Transformer reads the listing one word at a time, left to right.',
    fact: 'All words go through each block <b>at the same time</b>: one big matrix product computes every query–key score.',
    why: 'Order comes only from the positional encodings. (Text generators produce output one word at a time, but each step still processes all previous words in parallel, with a mask that hides future words.)',
    spec: { id: 'c79-16', objective: 'Recognise that self-attention processes all positions in parallel.', notes: { explain: 'Belief, fact, nuance about generation and causal masks.', next: 'Check.' } },
  }));

  /* 17 ─ check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `One query gives scaled scores (${CK.scores.join(', ')}) against three keys.<br>Compute the attention weights (use e² ≈ 7.39).`,
    prompt: 'Softmax: raise e to each score, add them up, then divide each by the total.',
    answer: `<div class="math-sm" style="line-height:1.8">\\(e^2,\\ e^0,\\ e^0 = 7.39,\\ 1,\\ 1\\); total \\(= 9.39\\)<br>\\(\\ca{a} = (7.39,\\ 1,\\ 1) \\div 9.39\\)<br>\\(\\phantom{a} \\approx \\ca{(\\mathbf{${f3(CK.w[0])}},\\ \\mathbf{${f3(CK.w[1])}},\\ \\mathbf{${f3(CK.w[2])}})}\\)</div><div style="margin-top:8px">They sum to 1; the matching key gets most of the attention.</div>`,
    spec: {
      id: 'c79-17', objective: 'Compute softmax attention weights from scores independently.',
      notes: { expect: '≈ (0.787, 0.107, 0.107).', mistakes: 'Dividing the scores by their sum (2/2 = 1, 0, 0) instead of exponentiating first.', next: 'Vocabulary.' },
    },
  }));

  /* 18 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['what a word looks for / offers / passes on', 'query, key, value', '\\(q,\\ k,\\ v\\)', 'c-input', 'this chapter'],
      ['how well they match', 'similarity score', '\\(q \\cdot k / \\sqrt{d}\\)', '', 'this chapter'],
      ['how much to take from each word', 'attention weights', '\\(\\text{softmax}(\\dots)\\)', 'c-act', 'Ch 33, this chapter'],
      ['the blend', 'weighted aggregation', '\\(\\sum_j a_j v_j\\)', 'c-pred', 'this chapter'],
      ['several ways to look', 'multi-head attention', '<span style="font-family:var(--font)">heads 1 … h</span>', 'c-act', 'this chapter'],
      ['where the word is', 'positional encoding', '\\(PE(\\text{pos})\\)', '', 'this chapter'],
    ],
    spec: { id: 'c79-18', objective: 'Map story words to attention terminology and symbols.', notes: { explain: 'One row per click.', next: 'Summary.' } },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 79 in four takeaways',
    lines: [
      { h: 'Scores = q · k / √d', d: '“house”: 3, 1, 4 → ÷ √2', c: 'input' },
      { h: 'Softmax → weights', d: `${f3(W[0])}, ${f3(W[1])}, ${f3(W[2])}`, c: 'act' },
      { h: 'Output = Σ a v', d: `≈ (${f3(A.out[F][0])}, ${f3(A.out[F][1])})`, c: 'pred' },
      { h: 'Heads, positions, blocks', d: 'the Transformer', c: 'weight' },
    ],
    next: { num: 80, title: 'Final conceptual integration', text: 'Back to Ravi’s five sales: the whole journey in one walk-through, and a playground to train your own network.' },
    spec: {
      id: 'c79-19', objective: 'Consolidate the chapter and preview Chapter 80.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Which three operations from earlier chapters make up attention?" (Dot products, softmax, weighted sum.)', next: 'Chapter 80: the final integration.' },
    },
  }));
})();
