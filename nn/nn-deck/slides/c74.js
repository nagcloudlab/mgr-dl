/* ===========================================================
   Chapter 74 — Evaluating predictions         (Part 10 · CORE)
   Story: Ravi's manager asks two questions about the finished models.
   (1) "How many lakh is your price model off, on houses it never saw?"  → MAE, MSE, RMSE, R².
   (2) "Can your sell-in-30-days model be trusted?"                     → confusion matrix,
       accuracy, precision, recall, F1, ROC and AUC.
   Numbers: NN.ex.p10b.ch74 (small hand-made test sets, stated as such); maths NN.part10b + NN.loss + NN.statistics.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part10b, X = NN.ex.p10b.ch74, U = window.U10b;
  const RG = X.reg, M = RG.m, CL = X.cls, CM = CL.cm, CMm = CL.m;
  const f2 = (v) => (v == null ? '—' : S.fmt(v, 2)), f3 = (v) => (v == null ? 'undefined (0/0)' : S.fmt(v, 3));
  const unit = (u) => `<span class="unit">${u}</span>`;

  /** confusion-matrix block (rows: actual, columns: predicted) */
  const cmHtml = (c, big) => {
    const cell = (n, name, ok) => `<td style="text-align:center;padding:14px 20px;border:2px solid ${ok ? 'var(--pred)' : 'var(--loss)'};background:${ok ? 'var(--pred-l)' : 'var(--loss-l)'}"><div style="font:700 ${big ? 60 : 44}px var(--font);color:${ok ? 'var(--pred-t)' : 'var(--loss-t)'};line-height:1.1">${n}</div><div style="font-size:${big ? 22 : 20}px;color:var(--ink)">${name}</div></td>`;
    return `<table class="cmx" style="border-collapse:separate;border-spacing:8px;font-variant-numeric:tabular-nums">
      <tr><td></td><td></td><td colspan="2" style="text-align:center;font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700">Predicted</td></tr>
      <tr><td></td><td></td><td style="text-align:center;font-size:24px;font-weight:700">sells</td><td style="text-align:center;font-size:24px;font-weight:700">does not</td></tr>
      <tr><td rowspan="2" style="writing-mode:vertical-rl;transform:rotate(180deg);font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;text-align:center">Actual</td>
        <td style="font-size:24px;font-weight:700;padding-right:8px">sold</td>${cell(c.tp, 'true positive', 1)}${cell(c.fn, 'false negative', 0)}</tr>
      <tr><td style="font-size:24px;font-weight:700;padding-right:8px">did not</td>${cell(c.fp, 'false positive', 0)}${cell(c.tn, 'true negative', 1)}</tr></table>`;
  };

  Deck.chapter({ id: 'c74', part: 10, num: 74, title: 'Evaluating predictions', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 74, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Evaluating predictions', questionStep: 1,
    question: 'Ravi’s manager asks: “How far off is your model, in lakh — and can I trust its yes/no answers?” Which numbers should Ravi show?',
    spec: {
      id: 'c74-01', objective: 'Pose the chapter question: how do we report the quality of a model on unseen data?',
      notes: {
        prereq: 'Residuals and losses (Ch 14–15), test sets (Ch 68), binary classification with a threshold (Ch 64).',
        explain: 'Losses are designed for training (smooth, differentiable). Metrics are designed for people: in the units of the problem, or answering a business question. This chapter builds both kinds, on held-out data.',
        ask: '"Your model has MSE 6.8. Is that good?"',
        expect: 'Nobody can tell yet: 6.8 what? Compared with what? That is the chapter.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'MAE, MSE, RMSE', d: 'average miss, in lakh or lakh²', c: 'loss' },
      { h: 'R²', d: 'how much better than guessing the average', c: 'pred' },
      { h: 'Confusion matrix', d: 'TP, FP, TN, FN for yes/no answers', c: 'input' },
      { h: 'Accuracy, precision, recall, F1, AUC', d: 'and when each one misleads', c: 'weight' },
    ],
    footnote: 'Small hand-made test sets, so every number can be checked by hand.',
    spec: {
      id: 'c74-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Two halves: regression metrics (slides 3–9) and classification metrics (slides 10–18).', next: 'Five test houses.' },
    },
  }));

  /* 3 ─ problem: five test houses */
  Deck.slide({
    id: 'c74-03', type: 'data-table', scene: 'Scene 1', title: 'Five test houses the model never saw',
    subtitle: 'A small hand-made test set, so every number can be checked by hand.',
    objective: 'Compute the residuals of a regression model on a held-out test set.',
    concepts: ['MAE, MSE, RMSE, R²'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.2">
        <table class="data" style="width:100%;font-size:34px"><tr><th style="text-align:left">House</th><th>Actual y${unit('₹ lakh')}</th><th>Predicted ŷ${unit('₹ lakh')}</th><th data-step="1">Residual y − ŷ${unit('₹ lakh')}</th></tr>
          ${RG.y.map((y, i) => `<tr><td style="text-align:left">T${i + 1}</td><td>${y}</td><td class="c-pred">${RG.yhat[i]}</td><td data-step="1" class="c-loss b">${S.fmt(M.residuals[i], 2)}</td></tr>`).join('')}</table>
      </div>
      <div class="col">
        <p class="lead" data-step="2">Some misses are positive, some negative.</p>
        <div class="statement" data-step="3" style="margin-top:30px">We need one honest number for “how far off”.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Start from the raw evidence: residuals on test data.',
      explain: 'A small hand-made test set: five houses the model never trained on, with actual and predicted prices. Step 1: residuals r = y − ŷ: −2, 4, −1, −3, 2. Step 2: signs differ. Step 3: summarise them in one number.',
      math: 'Residual rᵢ = yᵢ − ŷᵢ (actual minus predicted, MATHEMATICS-STANDARDS.md). The actual prices average exactly 50, which keeps R² mental later.',
      mistakes: 'Averaging the signed residuals: (−2 + 4 − 1 − 3 + 2)/5 = 0 — "perfect"? Signed errors cancel (Chapter 15).',
      next: 'First summary: the mean absolute error.',
    },
  });

  /* 4 ─ MAE */
  Deck.slide(T.derive({
    title: 'Mean absolute error: the average miss',
    rows: [
      { lhs: '\\cl{\\text{MAE}}', rhs: '\\dfrac{1}{n}\\textstyle\\sum_i |\\ct{y_i} - \\cy{\\hat y_i}|', why: 'drop the signs, then average (n = 5 houses)' },
      { lhs: '', rhs: `(${M.residuals.map((r) => `|{${r}}|`).join(' + ')}) \\div 5`, why: 'the five residuals' },
      { lhs: '', rhs: `(${M.residuals.map((r) => Math.abs(r)).join(' + ')}) \\div 5 = ${M.residuals.reduce((s, r) => s + Math.abs(r), 0)} \\div 5`, why: 'absolute values' },
      { lhs: '', rhs: `\\cl{${S.fmt(M.mae, 2)}}\\ \\text{lakh}`, why: 'same unit as the price' },
    ],
    result: `On a typical test house the model is off by about ₹${S.fmt(M.mae, 1)} lakh.`,
    spec: {
      id: 'c74-04', objective: 'Compute the mean absolute error by hand and read it in the units of the target.',
      concepts: ['MAE, MSE, RMSE, R²'],
      notes: {
        explain: 'Absolute values 2, 4, 1, 3, 2; total 12; divided by 5 → 2.4 lakh. MAE is the easiest metric to explain to a non-specialist: "on average, ₹2.4 lakh off".',
        math: 'MAE = (1/n) Σ |yᵢ − ŷᵢ|, mean over the n test samples (NN.loss.mae). It is Chapter 01’s total miss divided by n.',
        expect: '2.4 lakh.',
        mistakes: 'Dividing by 4 (n − 1). MAE divides by n.',
        next: 'The squared version, and how to get back to lakh.',
      },
    },
  }));

  /* 5 ─ MSE and RMSE */
  Deck.slide(T.derive({
    title: 'MSE, then its square root: RMSE',
    rows: [
      { lhs: '\\cl{\\text{MSE}}', rhs: `(${M.residuals.map((r) => `${S.paren(r)}^2`).join(' + ')}) \\div 5`, why: 'square each residual' },
      { lhs: '', rhs: `(${M.residuals.map((r) => r * r).join(' + ')}) \\div 5 = ${S.fmt(M.sse, 0)} \\div 5 = \\cl{${S.fmt(M.mse, 2)}}\\ \\text{lakh}^2`, why: 'mean of the squares' },
      { lhs: '\\cl{\\text{RMSE}}', rhs: `\\sqrt{${S.fmt(M.mse, 2)}}`, why: 'undo the square in the unit' },
      { lhs: '', rel: '\\approx', rhs: `\\cl{${S.fmt(M.rmse, 2)}}\\ \\text{lakh}`, why: `exactly √6.8 = ${S.fmt(M.rmse, 5)}…` },
    ],
    result: `RMSE (${S.fmt(M.rmse, 2)}) ≥ MAE (${S.fmt(M.mae, 2)}): squaring gives the big miss of 4 extra weight.`,
    spec: {
      id: 'c74-05', objective: 'Compute MSE and RMSE by hand and explain why RMSE is reported in the target’s units.',
      concepts: ['MAE, MSE, RMSE, R²'],
      notes: {
        explain: 'Squares 4, 16, 1, 9, 4 sum to 34; MSE = 6.8 lakh² — a squared unit nobody can picture. RMSE = √6.8 ≈ 2.61 lakh brings it back to lakh.',
        math: 'MSE = (1/n) Σ (yᵢ − ŷᵢ)² (NN.loss.mse) — the training loss of Parts 3–4, now used as a metric. RMSE = √MSE. Always RMSE ≥ MAE, with equality only when every miss has the same size.',
        mistakes: 'Taking the root of each residual and averaging (that is not RMSE). Reporting MSE in lakh.',
        expect: 'MSE 6.8 lakh²; RMSE ≈ 2.61 lakh.',
        ask: 'Which residual contributes most to MSE? (The 4: it is 16 of the 34.)',
        next: 'Feel the difference between MAE and RMSE.',
      },
    },
  }));

  /* 6 ─ MAE vs RMSE experiment */
  Deck.slide({
    id: 'c74-06', type: 'interactive-calculator', tag: 'Try it', title: 'One bad prediction: MAE versus RMSE',
    subtitle: 'Move the prediction for house T5 (actual price 70).',
    objective: 'Explore how a single large miss affects MAE and RMSE differently.',
    concepts: ['MAE, MSE, RMSE, R²'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.3"><svg viewBox="0 0 900 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:16px 24px">
          <div class="calc"></div>
          <div class="row" style="gap:30px;margin-top:4px">
            <div class="readout"><div class="label">MAE</div><div class="v mae" style="font-size:46px;color:var(--loss)"></div></div>
            <div class="readout"><div class="label">RMSE</div><div class="v rmse" style="font-size:46px;color:var(--loss)"></div></div>
          </div>
          <div class="small muted" style="margin-top:4px">MAE and RMSE in ₹ lakh</div>
          <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
        </div>
        <p class="note fb" style="margin-top:12px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0.4, 5.6], y: [20, 100], box: [100, 56, 770, 440], xticks: [], yticks: [20, 40, 60, 80, 100], ylabel: 'Price (₹ lakh)', fs: 24 });
      RG.y.forEach((_, i) => Plot.el('text', { x: G.sx(i + 1), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 24, fill: Plot.MUTED, text: `T${i + 1}` }, svg));
      U.legend(svg, 110, 20, [{ kind: 'target', label: 'actual y' }, { kind: 'pred', label: 'prediction ŷ' }, { kind: 'dash', color: Plot.C.loss[0], label: 'residual', w: 3, dash: '6 5' }]);
      const gr = G.layer(), gt = G.layer(), gp = G.layer(), off = G.layer(G.over);
      const res = RG.y.map((y, i) => Plot.residual(G, i + 1, y, RG.yhat[i], gr));
      RG.y.forEach((y, i) => Plot.target(G, i + 1, y, gt, 11));
      const pr = RG.yhat.map((v, i) => Plot.pred(G, i + 1, v, gp, 12));
      const k = X.slider.index;
      UI.controls(body.querySelector('.calc'), [
        { key: 'v', name: 'Prediction for T5', unit: '₹ lakh', min: X.slider.min, max: X.slider.max, step: X.slider.step, value: RG.yhat[k], color: 'pred', decimals: 1 },
      ], ctx, ({ v }) => {
        const m = X.regWith(v);
        Plot.movePred(pr[k], G, k + 1, v, 12); res[k].setAttribute('y2', G.sy(v));
        off.innerHTML = ''; if (!G.inside(k + 1, v)) Plot.offscreen(G, k + 1, v, off);
        body.querySelector('.mae').textContent = S.fmt(m.mae, 2); body.querySelector('.rmse').textContent = S.fmt(m.rmse, 2);
        const miss = Math.abs(RG.y[k] - v);
        body.querySelector('.fb').textContent = miss >= 15 ? `A ${S.fmt(miss, 1)}-lakh miss: RMSE jumps much more than MAE.` : miss < 1e-9 ? 'T5 predicted exactly: its residual is 0.' : 'Small misses: MAE and RMSE stay close.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Experience outlier sensitivity.',
      explain: 'Only T5’s prediction moves; the other four stay fixed. All three metrics are recomputed with NN.loss and NN.statistics.r2.',
      experiments: [
        'Start (68): MAE 2.4, RMSE ≈ 2.61.',
        'Set 70 (exact): MAE 2.0, RMSE ≈ 2.45.',
        'Set 90 (a 20-lakh miss): MAE 6.0, RMSE ≈ 9.06 — RMSE more than triples, MAE only 2.5×. (After the next slide: R² drops from 0.963 to about 0.537.)',
        'Set 100: the diamond still shows its true position; MAE 8.0, RMSE ≈ 13.6.',
      ],
      why: 'Choose the metric that matches the cost: if one huge mistake is much worse than several small ones (a ₹20 lakh mispricing loses the client), watch RMSE; if every lakh costs the same, MAE.',
      next: 'A number without a reference is hard to judge. Enter R².',
    },
  });

  /* 7 ─ R² */
  Deck.slide(T.derive({
    title: 'R²: better than always guessing the average?',
    intro: `Baseline: predict the average price \\(\\bar y = ${S.fmt(M.mean, 2)}\\) for every house.`,
    rows: [
      { lhs: '\\text{SST}', rhs: `\\textstyle\\sum_i (\\ct{y_i} - \\bar y)^2 = ${RG.y.map((y) => `${S.paren(y - M.mean)}^2`).join(' + ')} = ${S.fmt(M.sst, 0)}`, why: 'baseline’s squared misses' },
      { lhs: '\\text{SSE}', rhs: `\\textstyle\\sum_i (\\ct{y_i} - \\cy{\\hat y_i})^2 = ${S.fmt(M.sse, 0)}`, why: 'model’s squared misses' },
      { lhs: 'R^2', rhs: '1 - \\dfrac{\\text{SSE}}{\\text{SST}}', why: 'share of the spread explained' },
      { lhs: '', rhs: `1 - \\dfrac{${S.fmt(M.sse, 0)}}{${S.fmt(M.sst, 0)}}`, why: 'substitute' },
      { lhs: '', rel: '\\approx', rhs: `\\cy{${S.fmt(M.r2, 3)}}`, why: `exactly 1 − 34/928` },
    ],
    result: `The model removes about ${S.fmt(M.r2 * 100, 0)} % of the squared error of the “average” guess.`,
    spec: {
      id: 'c74-07', objective: 'Compute R² as one minus the ratio of the model’s squared error to the mean baseline’s.',
      concepts: ['MAE, MSE, RMSE, R²'],
      notes: {
        explain: 'SST: what you lose by always saying "₹50 lakh": (−20)² + (−8)² + 0² + 8² + 20² = 928. SSE: the model’s 34. R² = 1 − 34/928 ≈ 0.963.',
        math: 'R² = 1 − SSE/SST (NN.statistics.r2). ȳ is the mean of the actual test prices. R² = 1: perfect. R² = 0: no better than the average. R² < 0: worse than the average — possible on test data.',
        mistakes: 'Reading R² as "96 % of predictions are correct". It is a ratio of squared errors, not a count. Unitless: it cannot tell Ravi how many lakh he is off — report it next to RMSE or MAE.',
        expect: 'SST 928, SSE 34, R² ≈ 0.963.',
        ask: 'What is R² of the baseline itself? (0: SSE = SST.)',
        next: 'All four regression metrics side by side.',
      },
    },
  }));

  /* 8 ─ regression metrics compared */
  Deck.slide(T.compare({
    title: 'Four regression metrics, four questions',
    cols: ['Metric', 'Value here', 'Unit', 'Answers'],
    rows: [
      ['MAE', `<b class="c-loss">${S.fmt(M.mae, 2)}</b>`, '₹ lakh', 'typical size of a miss'],
      ['MSE', `<b class="c-loss">${S.fmt(M.mse, 2)}</b>`, 'lakh²', 'the training loss; punishes big misses'],
      ['RMSE', `<b class="c-loss">≈ ${S.fmt(M.rmse, 2)}</b>`, '₹ lakh', 'big-miss-sensitive, in lakh'],
      ['R²', `<b class="c-pred">≈ ${S.fmt(M.r2, 3)}</b>`, 'none', 'how much better than the average guess'],
    ],
    reveal: true,
    statement: 'Report a metric in lakh, plus R², on the test set only.',
    spec: {
      id: 'c74-08', objective: 'Choose among MAE, MSE, RMSE and R² according to the question being asked.',
      concepts: ['MAE, MSE, RMSE, R²'],
      notes: {
        explain: 'One row per click. Smaller is better for the first three; larger is better for R².',
        mistakes: 'Comparing an MAE with an RMSE. Comparing metrics computed on different test sets.',
        next: 'Second question from the manager: yes/no predictions.',
      },
    },
  }));

  /* 9 ─ classification problem */
  Deck.slide({
    id: 'c74-09', type: 'data-table', scene: 'Scene 2', title: 'Will the house sell within 30 days?',
    subtitle: `Twelve test houses: the model’s probability score and what really happened. Threshold ${CL.threshold}.`,
    objective: 'Turn probability scores into yes/no predictions with a threshold and compare them with the actual outcomes.',
    concepts: ['TP, TN, FP, FN'],
    html: `
    <table class="data" style="width:100%;font-size:28px">
      <tr><th style="text-align:left">House</th>${CL.scores.map((_, i) => `<th style="text-transform:none">${i + 1}</th>`).join('')}</tr>
      <tr><td style="text-align:left" class="b">Score p̂ <span class="muted" style="font-size:22px;font-weight:400">(chance of selling)</span></td>${CL.scores.map((v) => `<td class="c-pred">${S.fmt(v, 2)}</td>`).join('')}</tr>
      <tr data-step="1"><td style="text-align:left" class="b">Predicted (p̂ ≥ ${CL.threshold})</td>${CL.scores.map((v) => `<td class="b">${v >= CL.threshold ? 'yes' : 'no'}</td>`).join('')}</tr>
      <tr data-step="2"><td style="text-align:left" class="b">Actually sold</td>${CL.labels.map((v) => `<td>${v ? 'yes' : 'no'}</td>`).join('')}</tr>
      <tr data-step="3"><td style="text-align:left" class="b">Right?</td>${CL.labels.map((v, i) => `<td class="${(CL.scores[i] >= CL.threshold ? 1 : 0) === v ? 'c-pred' : 'c-loss b'}">${(CL.scores[i] >= CL.threshold ? 1 : 0) === v ? '✓' : '✗'}</td>`).join('')}</tr>
    </table>
    <div class="statement" data-step="4" style="margin-top:44px">Three mistakes — but of two different kinds.</div>`,
    notes: {
      objective: 'Set up the classification data.',
      explain: 'A synthetic classification test set (a binary model like Chapter 64’s, scores are σ of the logits). Step 1: threshold 0.5 → seven "yes" predictions. Step 2: the actual outcomes: six houses sold. Step 3: houses 3 and 6 were predicted to sell and did not; house 9 sold although predicted not to. Step 4: those are different kinds of mistake.',
      math: 'Prediction = 1 if p̂ ≥ threshold, else 0 (NN.part10b.confusion uses ≥).',
      ask: 'Which mistake costs Ravi more: promising a quick sale that does not happen, or missing a house that would have sold fast?',
      next: 'Sort the twelve into four boxes.',
    },
  });

  /* 10 ─ confusion matrix */
  Deck.slide({
    id: 'c74-10', type: 'concept', title: 'The confusion matrix',
    objective: 'Build a confusion matrix: count true positives, false positives, true negatives and false negatives.',
    concepts: ['Confusion matrix', 'TP, TN, FP, FN'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.1;display:flex;justify-content:center">${cmHtml(CM, true)}</div>
      <div class="col">
        <p class="lead" data-step="1"><b class="c-pred">True</b> = the prediction was right.<br><b class="c-loss">False</b> = it was wrong.</p>
        <p class="lead" data-step="2"><b>Positive / negative</b> = what the model <b>said</b>.</p>
        <div class="statement" data-step="3" style="margin-top:26px">${CM.tp} + ${CM.fn} + ${CM.fp} + ${CM.tn} = ${CMm.n} houses.</div>
      </div>
    </div>`,
    notes: {
      objective: 'The four counts every classification metric is built from.',
      explain: 'Rows: what actually happened. Columns: what the model predicted. TP = 5 (said sells, sold). FN = 1 (said no, but sold: house 9). FP = 2 (said sells, did not: houses 3 and 6). TN = 4. Green cells are right, red cells wrong; the words say which is which.',
      math: 'Positive = the class we are looking for ("sells within 30 days" = 1). Counts from NN.part10b.confusion at threshold 0.5.',
      mistakes: 'Reading "false positive" as "a positive that is false (an actual 0 labelled 1)" — correct — versus "a false thing that was positive" — confusing. Read it as: false (wrong) + positive (the prediction was yes).',
      whiteboard: 'Draw the 2 × 2 grid; walk through the 12 houses and tally.',
      next: 'The simplest summary: accuracy.',
    },
  });

  /* 11 ─ accuracy */
  Deck.slide(T.derive({
    title: 'Accuracy: the share of right answers',
    rows: [
      { lhs: '\\text{accuracy}', rhs: '\\dfrac{TP + TN}{TP + TN + FP + FN}', why: 'right answers ÷ all answers' },
      { lhs: '', rhs: `\\dfrac{${CM.tp} + ${CM.tn}}{${CMm.n}} = \\dfrac{${CM.tp + CM.tn}}{${CMm.n}}`, why: 'the diagonal of the matrix' },
      { lhs: '', rhs: `\\cy{${S.fmt(CMm.accuracy, 2)}}`, why: '75 %' },
    ],
    result: 'Accuracy treats both kinds of mistake as equally bad — and can be fooled.',
    spec: {
      id: 'c74-11', objective: 'Compute accuracy from a confusion matrix.',
      concepts: ['Accuracy'],
      notes: {
        explain: '(5 + 4)/12 = 9/12 = 0.75.',
        math: 'Accuracy = (TP + TN)/n.',
        expect: '0.75.',
        next: 'How accuracy is fooled.',
      },
    },
  }));

  /* 12 ─ accuracy trap (misconception) */
  const RA = X.rare;
  Deck.slide(T.misconception({
    title: 'Is 95 % accuracy a good model?',
    myth: `A model that is right on ${S.fmt(RA.m.accuracy * 100, 0)} of ${RA.n} houses must be good.`,
    fact: `If only ${RA.pos} of ${RA.n} houses sell fast, the model that <b>always says “no”</b> scores ${S.fmt(RA.m.accuracy * 100, 0)} % — and finds none of them.`,
    why: 'With rare positives, accuracy rewards ignoring them. We need metrics that look at the positive class directly: precision and recall.',
    spec: {
      id: 'c74-12', objective: 'Recognise that accuracy is misleading when one class is rare.',
      concepts: ['Accuracy'],
      notes: {
        explain: 'Always-no on 100 houses with 5 quick sellers: TP 0, FN 5, FP 0, TN 95. Accuracy 95/100 = 0.95. Recall 0/5 = 0. Precision 0/0 — undefined, because it never says yes.',
        math: 'Class imbalance: P(positive) = 0.05. Any metric must be compared with the trivial model: here 95 % accuracy is the floor, not an achievement.',
        ask: 'Name a real problem with rare positives. (Fraud, disease screening, equipment failure.)',
        next: 'Precision and recall.',
      },
    },
  }));

  /* 13 ─ precision and recall */
  Deck.slide(T.derive({
    title: 'Precision and recall: two questions about “yes”',
    rows: [
      { lhs: '\\text{precision}', rhs: '\\dfrac{TP}{TP + FP}', why: 'when it says “sells”, how often is it right?' },
      { lhs: '', rhs: `\\dfrac{${CM.tp}}{${CM.tp} + ${CM.fp}} = \\dfrac{${CM.tp}}{${CM.tp + CM.fp}} \\approx \\cy{${S.fmt(CMm.precision, 3)}}`, why: 'column “predicted sells”' },
      { lhs: '\\text{recall}', rhs: '\\dfrac{TP}{TP + FN}', why: 'of the houses that sold, how many did it find?' },
      { lhs: '', rhs: `\\dfrac{${CM.tp}}{${CM.tp} + ${CM.fn}} = \\dfrac{${CM.tp}}{${CM.tp + CM.fn}} \\approx \\cy{${S.fmt(CMm.recall, 3)}}`, why: 'row “actually sold”' },
    ],
    result: 'Precision counts false alarms. Recall counts missed houses.',
    spec: {
      id: 'c74-13', objective: 'Compute precision and recall from a confusion matrix and state the question each answers.',
      concepts: ['Precision, recall, F1'],
      notes: {
        explain: 'Precision looks down the "predicted sells" column: 5 right out of 7 yes-answers. Recall looks along the "actually sold" row: 5 found out of 6 that sold.',
        math: 'Precision = TP/(TP + FP); recall (also called sensitivity or true-positive rate) = TP/(TP + FN). Both ignore TN — which is why the always-no model cannot hide.',
        mistakes: 'Swapping FP and FN in the denominators. Tip: precision’s denominator is everything the model called positive; recall’s is everything that truly is positive.',
        expect: 'Precision 5/7 ≈ 0.714; recall 5/6 ≈ 0.833.',
        ask: 'Which matters more to Ravi when promising quick sales to sellers? (Precision: a broken promise is costly.)',
        next: 'One number that balances both.',
      },
    },
  }));

  /* 14 ─ F1 */
  Deck.slide(T.derive({
    title: 'F1: one number that needs both',
    rows: [
      { lhs: 'F_1', rhs: '\\dfrac{2 \\times \\text{precision} \\times \\text{recall}}{\\text{precision} + \\text{recall}}', why: 'a mean pulled towards the smaller of the two' },
      { lhs: '', rel: '\\approx', rhs: `\\dfrac{2 \\times ${S.fmt(CMm.precision, 3)} \\times ${S.fmt(CMm.recall, 3)}}{${S.fmt(CMm.precision, 3)} + ${S.fmt(CMm.recall, 3)}}`, why: 'substitute (from the last slide)' },
      { lhs: '', rhs: `\\dfrac{2\\,TP}{2\\,TP + FP + FN} = \\dfrac{${2 * CM.tp}}{${2 * CM.tp} + ${CM.fp} + ${CM.fn}} = \\dfrac{${2 * CM.tp}}{${2 * CM.tp + CM.fp + CM.fn}}`, why: 'exact shortcut, same value' },
      { lhs: '', rel: '\\approx', rhs: `\\cy{${S.fmt(CMm.f1, 3)}}`, why: 'between 0.714 and 0.833, nearer the lower' },
    ],
    result: 'F1 is high only when precision and recall are both high.',
    spec: {
      id: 'c74-14', objective: 'Compute F1 as the harmonic mean of precision and recall.',
      concepts: ['Precision, recall, F1'],
      notes: {
        explain: 'Harmonic mean of 5/7 and 5/6 = 10/13 ≈ 0.769. The shortcut 2TP/(2TP + FP + FN) avoids fractions.',
        math: 'The harmonic mean is pulled towards the smaller value: if precision were 1 and recall 0.1, the ordinary average would be 0.55 but F1 ≈ 0.18. For the always-no model F1 = 0.',
        expect: '10/13 ≈ 0.769.',
        mistakes: 'Using the ordinary average (0.774 here — close by luck, very different in lopsided cases).',
        next: 'Everything so far used threshold 0.5. Move it.',
      },
    },
  }));

  /* 15 ─ threshold experiment */
  Deck.slide({
    id: 'c74-15', type: 'interactive-calculator', tag: 'Try it', title: 'Move the threshold',
    subtitle: 'Same twelve houses, same scores — only the cut-off changes.',
    objective: 'Explore how the decision threshold trades precision against recall and moves along the ROC curve.',
    concepts: ['Confusion matrix', 'Precision, recall, F1', 'ROC curve and AUC'],
    html: `
    <div class="row" style="gap:36px">
      <div class="col" style="flex:1.05">
        <div class="cmhost" style="display:flex;justify-content:center"></div>
        <table class="data compact" style="width:100%;margin-top:14px;font-size:28px"><tr><th style="text-align:left">Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th></tr><tr class="mt"></tr></table>
      </div>
      <div class="col">
        <div class="card" style="padding:14px 22px"><div class="calc"></div><div class="btns"><button class="btn reset">Reset</button></div></div>
        <svg viewBox="0 0 560 330" style="width:86%;margin-top:0"></svg>
        <div class="small muted" style="margin-top:-6px">Dot = this threshold. False-positive rate = FP ÷ (FP + TN).</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 1], y: [0, 1], box: [86, 14, 430, 236], xticks: [0, 0.5, 1], yticks: [0, 0.5, 1], xlabel: 'false-positive rate', ylabel: 'recall', fs: 22 });
      U.path(G, CL.roc.map((p) => p.fpr), CL.roc.map((p) => p.tpr), { stroke: Plot.C.pred[0], 'stroke-width': 3 });
      const dot = Plot.el('circle', { r: 11, fill: Plot.C.pred[0], stroke: '#fff', 'stroke-width': 3 }, G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 't', name: 'Threshold', hint: 'say “sells” if p̂ ≥ threshold', min: 0, max: 1, step: 0.05, value: CL.threshold, color: 'pred', decimals: 2 },
      ], ctx, ({ t }) => {
        const c = P.confusion(CL.labels, CL.scores, t), m = P.classMetrics(c);
        body.querySelector('.cmhost').innerHTML = cmHtml(c, false);
        body.querySelector('.mt').innerHTML = [m.accuracy, m.precision, m.recall, m.f1].map((v, i) => `<td style="${i ? '' : 'text-align:left'}" class="b">${f2(v)}</td>`).join('');
        dot.setAttribute('cx', G.sx(m.fpr)); dot.setAttribute('cy', G.sy(m.recall));
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See that precision and recall are two ends of one dial.',
      explain: 'The scores never change; only the cut-off does. The matrix and metrics are recomputed (NN.part10b.confusion, classMetrics); the dot shows the current (false-positive rate, recall) on the ROC curve of the next slide.',
      experiments: [
        'Threshold 0.5: TP 5, FN 1, FP 2, TN 4 — precision 0.71, recall 0.83.',
        'Threshold 0.85: says yes only for 0.95 and 0.9 — precision 1.00, recall 0.33.',
        'Threshold 0.35: TP 6, FP 3 — recall 1.00, precision 0.67.',
        'Threshold 1: never says yes — precision shows "—" (0/0, undefined), recall 0.',
        'Threshold 0: always yes — recall 1, precision 0.5, the dot at (1, 1).',
      ],
      why: 'The threshold is a business decision, not a property of the model: Ravi picks it by the cost of each mistake.',
      math: 'False-positive rate = FP/(FP + TN): the share of slow sellers wrongly called quick.',
      next: 'Summarise every threshold at once.',
    },
  });

  /* 16 ─ ROC and AUC */
  Deck.slide({
    id: 'c74-16', type: 'graph-exploration', title: 'The ROC curve and the area under it',
    subtitle: 'The twelve houses again. False-positive rate = share of slow sellers wrongly called quick.',
    objective: 'Read a ROC curve as all thresholds at once and interpret AUC as the probability of ranking a positive above a negative.',
    concepts: ['ROC curve and AUC'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:0.9"><svg viewBox="0 0 640 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Each threshold is one point.</p>
        <p class="lead" data-step="2">AUC = shaded area = <b class="c-pred">${S.fmt(CL.auc, 3)}</b>.</p>
        <p class="note" data-step="2">Pair each of the 6 houses that sold with each of the 6 that did not: ${CL.pairs.pairs} pairs. In ${CL.pairs.correct} of them the sold house has the higher score: ${CL.pairs.correct} ÷ ${CL.pairs.pairs} ≈ ${S.fmt(CL.auc, 3)}.</p>
        <div class="statement" data-step="3" style="margin-top:26px">AUC: how often a quick seller scores above a slow one.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 1], y: [0, 1], box: [120, 30, 480, 440], xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'false-positive rate', ylabel: 'recall (true-positive rate)', fs: 24 });
      const xs = CL.roc.map((p) => p.fpr), ys = CL.roc.map((p) => p.tpr);
      const area = Plot.el('path', { d: `M${G.sx(0)},${G.sy(0)} ` + xs.map((x, i) => `L${G.sx(x)},${G.sy(ys[i])}`).join(' ') + ` L${G.sx(1)},${G.sy(0)} Z`, fill: Plot.C.pred[1], 'data-step': 2 }, G.plot);
      void area;
      Plot.el('line', { x1: G.sx(0), y1: G.sy(0), x2: G.sx(1), y2: G.sy(1), stroke: '#9AA3AF', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, G.plot);
      Plot.el('text', { x: G.sx(0.62), y: G.sy(0.5), 'font-size': 22, fill: Plot.MUTED, text: 'random guessing', transform: `rotate(-41 ${G.sx(0.62)} ${G.sy(0.5)})` }, G.over);
      U.path(G, xs, ys, { stroke: Plot.C.pred[0] });
      const g = Plot.el('g', { 'data-step': 1 }, G.over);
      CL.roc.forEach((p) => Plot.el('circle', { cx: G.sx(p.fpr), cy: G.sy(p.tpr), r: 7, fill: Plot.C.pred[0] }, g));
      const m = CMm; Plot.el('text', { x: G.sx(m.fpr) + 14, y: G.sy(m.recall) + 30, 'font-size': 22, 'font-weight': 700, fill: Plot.C.pred[0], text: `threshold ${CL.threshold}` }, g);
    },
    notes: {
      objective: 'One curve for all thresholds; one number for the curve.',
      explain: 'Step 1: each dot is one threshold from the previous slide, from "never yes" at (0, 0) to "always yes" at (1, 1); threshold 0.5 is at (0.33, 0.83). Step 2: the shaded area is the AUC ≈ 0.806.',
      math: 'AUC by trapezoids over the ROC points (NN.part10b.auc) equals the share of (sold, not sold) pairs where the sold house has the higher score: 29 of 6 × 6 = 36 pairs (NN.part10b.aucPairs) — e.g. the pair (0.75 sold, 0.8 not sold) is ranked wrongly. AUC = 0.5: random ranking (the diagonal). AUC = 1: every quick seller outscores every slow one.',
      ask: 'Does AUC depend on the threshold? (No — it summarises all thresholds. Precision and recall do.)',
      mistakes: 'Treating a high AUC as proof of well-calibrated probabilities. AUC only measures ranking.',
      next: 'Check: compute metrics from a new matrix.',
    },
  });

  /* 17 ─ knowledge check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `Another model on 100 houses: TP = ${CK.cm.tp}, FP = ${CK.cm.fp}, FN = ${CK.cm.fn}, TN = ${CK.cm.tn}.<br>Compute its accuracy, precision and recall.`,
    prompt: 'Accuracy = right ÷ all. Precision = TP ÷ (all said “sells”). Recall = TP ÷ (all that sold).',
    answer: `<div class="math-sm" style="line-height:1.8">\\(\\text{accuracy} = (${CK.cm.tp} + ${CK.cm.tn}) \\div 100 = \\mathbf{${S.fmt(CK.m.accuracy, 2)}}\\)<br>\\(\\text{precision} = ${CK.cm.tp} \\div (${CK.cm.tp} + ${CK.cm.fp}) = \\mathbf{${S.fmt(CK.m.precision, 2)}}\\)<br>\\(\\text{recall} = ${CK.cm.tp} \\div (${CK.cm.tp} + ${CK.cm.fn}) \\approx \\mathbf{${S.fmt(CK.m.recall, 2)}}\\)</div><div class="small" style="margin-top:8px">High accuracy, but a third of the quick sellers are missed.</div>`,
    spec: {
      id: 'c74-17', objective: 'Compute accuracy, precision and recall from a confusion matrix independently.',
      notes: {
        action: 'One minute; then reveal.',
        expect: 'Accuracy 0.94, precision 0.8, recall 8/12 ≈ 0.67. F1 = 16/22 ≈ 0.73 for the fast finishers.',
        mistakes: 'Precision 8/12 (used FN instead of FP).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 18 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['typical miss in lakh', 'mean absolute error', '\\(\\text{MAE} = \\text{mean of } |y - \\hat y|\\)', 'c-loss', 'this chapter'],
      ['miss in lakh, big ones weigh more', 'root mean squared error', '\\(\\text{RMSE} = \\sqrt{\\text{MSE}}\\)', 'c-loss', 'this chapter'],
      ['better than the average guess', 'coefficient of determination', '\\(R^2 = 1 - \\text{SSE}/\\text{SST}\\)', 'c-pred', 'this chapter'],
      ['four kinds of answer', 'confusion matrix', 'TP FP FN TN', '', 'this chapter'],
      ['right when it says yes / finds the yeses', 'precision / recall', '\\(TP/(TP+FP),\\ TP/(TP+FN)\\)', '', 'this chapter'],
      ['ranking quality', 'area under the ROC curve', 'AUC', 'c-pred', 'this chapter'],
    ],
    spec: {
      id: 'c74-18', objective: 'Map story words to evaluation metrics and their formulas.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 74 in four takeaways',
    lines: [
      { h: 'MAE and RMSE in lakh', d: `${S.fmt(M.mae, 1)} and ≈ ${S.fmt(M.rmse, 2)}; RMSE feels big misses`, c: 'loss' },
      { h: 'R² against the average', d: `1 − 34/928 ≈ ${S.fmt(M.r2, 2)}`, c: 'pred' },
      { h: 'Count four boxes', d: 'TP, FP, FN, TN', c: 'input' },
      { h: 'Accuracy can lie', d: 'check precision, recall, F1, AUC', c: 'weight' },
    ],
    next: { num: 75, title: 'Diagnosing learning problems', text: 'When the numbers are bad, what went wrong? Reading loss curves like a doctor reads symptoms.' },
    spec: {
      id: 'c74-19', objective: 'Consolidate the chapter and preview Chapter 75.',
      notes: {
        explain: 'Reveal the takeaways.',
        ask: '"Your manager only wants one number for the price model. Which one, and why?" (MAE or RMSE in lakh — understandable — computed on the test set.)',
        next: 'Chapter 75: symptom → cause → remedy for training that goes wrong.',
      },
    },
  }));
})();
