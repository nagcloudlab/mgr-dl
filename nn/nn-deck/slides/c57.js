/* ===========================================================
   Chapter 57 — Adaptive optimizers                   (Part 8 · DEEP_DIVE)
   Story: Ravi's weights see gradients of very different sizes. Instead of one
   step size for all, each weight scales its step by the size of its own recent
   gradients: AdaGrad → RMSProp → Adam → AdamW.
   Numbers: NN.ex.p08.ch57 (hand calculations on L(w) = (w − 3)² from w₀ = −2; the ravine race).
   Maths: NN.optimizer.adagrad / rmsprop / adam / adamw via NN.part08.trace; bias correction NN.part08.biasCorrect.
   =========================================================== */
(function () {
  const E = NN.ex.p08, C = E.ch57, RV = E.ravine, B = E.bowl, S = NN.scalar, P8 = NN.part08;
  const Q = P8.quad2(RV.c1, RV.c2);
  const f1 = (v) => S.fmt(v, 1), f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  const run = (name, o, n) => P8.trace(name, o, B.fv, B.gv, [B.w0], n);
  const AG = run('adagrad', C.adagrad, 2), RM = run('rmsprop', C.rmsprop, 2), AD = run('adam', C.adam, 2), AW = run('adam', C.adamw, 1), SG = run('sgd', { lr: B.lr }, 2);
  const mhat = (t) => P8.biasCorrect(AD[t].state.m[0], C.adam.beta1, t), vhat = (t) => P8.biasCorrect(AD[t].state.v[0], C.adam.beta2, t);
  const noCorr = C.adam.lr * AD[1].state.m[0] / (Math.sqrt(AD[1].state.v[0]) + C.adam.eps);   // the step WITHOUT bias correction (for contrast)
  const sci = (v) => {
    if (v === 0 || (Math.abs(v) >= 1e-3 && Math.abs(v) < 1e4)) return f3(v);
    const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e;
    return `${S.fmt(m, 1)} × 10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
  };

  Deck.chapter({ id: 'c57', part: 8, num: 57, title: 'Adaptive optimizers', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 57, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Adaptive optimizers', questionStep: 1,
    question: 'Every weight has been taking steps with the same learning rate. What if each weight chose its own step size?',
    spec: {
      id: 'c57-01', objective: 'Pose the chapter question: can each weight get its own, automatically chosen step size?',
      notes: {
        prereq: 'Chapter 56: momentum, v = βv + g, and the two-weight valley L = ½(w₁² + 20w₂²).',
        explain: 'This is a deep-dive chapter. The essential idea fits on one slide (divide each step by the size of that weight’s recent gradients); the rest builds Adam, the most widely used optimizer, piece by piece.',
        ask: '"In the valley, which weight needed small steps and which needed big ones?"',
        expect: 'w₂ (steep, big gradients) needed small steps; w₁ (gentle, small gradients) needed big ones.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'One step size per weight', d: 'divide by the size of recent gradients', c: 'grad' },
      { h: 'AdaGrad and RMSProp', d: 'a running sum versus a moving average of g²', c: 'weight' },
      { h: 'Adam, with bias correction', d: 'compute two steps by hand', c: 'pred' },
      { h: 'AdamW and trade-offs', d: 'decoupled weight decay; strengths and limits', c: 'loss' },
    ],
    footnote: 'All of these only change the update step. Backpropagation is unchanged.',
    spec: {
      id: 'c57-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes. Essential path: slides 3–4 and the race. Deep path: every hand calculation.', next: 'The problem in numbers.' },
    },
  }));

  /* 3 ─ problem: gradient sizes differ (Layout B) */
  const g0 = Q.grad(RV.start), eta = 0.1;
  const rowsP = [['w₁ (gentle)', g0[0]], ['w₂ (steep)', g0[1]]];
  Deck.slide({
    id: 'c57-03', type: 'problem-statement', scene: 'Scene 1', title: 'Big gradients take big steps, small gradients crawl',
    subtitle: `The valley from Chapter 56 at its start (${RV.start.map((v) => S.fmt(v)).join(', ')}). Learning rate η = ${eta}.`,
    objective: 'See that a single learning rate turns unequal gradient sizes into unequal steps.',
    concepts: ['Internal state', 'Advantages and limitations'],
    html: `<style>[data-id="c57-03"] table.data th{text-transform:none;letter-spacing:.02em;font-size:22px}</style>
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">Weight</th><th>Gradient g</th><th>Plain step η·g</th><th data-step="2">Step if g is divided by its size</th></tr>
      ${rowsP.map(([n, g]) => `<tr><td style="text-align:left">${n}</td><td class="c-grad b">${f2(g)}</td><td data-step="1">${f2(eta * g)}</td><td data-step="2" class="b">${f2(eta * g / Math.abs(g))}</td></tr>`).join('')}
    </table>
    <p class="lead" data-step="1" style="margin-top:36px">Plain steps differ by a factor of ${f1(Math.abs(g0[1] / g0[0]))}.</p>
    <p class="lead" data-step="2" style="margin-top:12px">Size of g = g without its sign: 9 and 20. Then η × (−9 ÷ 9) = −0.1.</p>
    <div class="statement" data-step="3" style="margin-top:24px">Dividing by each gradient’s own size gives every weight a similar step.</div>`,
    notes: {
      objective: 'Motivate per-weight step sizes.',
      explain: 'Step 1: with one η, the steep weight jumps 2 while the gentle one moves 0.9. Step 2: divide each gradient by its own size (its value without the sign, written |g| in books): both steps become 0.1 in the right direction. Step 3: that is the whole idea of adaptive optimizers.',
      math: 'η·g/|g| = η·sign(g). Dividing by the CURRENT gradient alone would throw away all size information; real optimizers divide by a running measure of past gradient sizes, as the next slides show.',
      ask: 'What is lost if every step is exactly η? (Near the minimum the gradient is small but the step is not: we would bounce around it.)',
      expect: 'Plain steps 0.9 and 2; scaled steps 0.1 and 0.1 (signs follow the gradients: −0.1 and 0.1).',
      next: 'The first adaptive optimizer: AdaGrad.',
    },
  });

  /* 4 ─ AdaGrad formula */
  Deck.slide(T.formula({
    title: 'AdaGrad: divide by the root of all past g²',
    tex: '\\cg{G_t} = \\cg{G_{t-1}} + \\cg{g_t}^2 \\qquad \\cw{w_t} = \\cw{w_{t-1}} - \\eta\\,\\dfrac{\\cg{g_t}}{\\sqrt{\\cg{G_t}} + \\varepsilon}',
    legend: [
      { tex: '\\cg{G_t}', meaning: 'running SUM of squared gradients, G₀ = 0 (one per weight)' },
      { tex: '\\sqrt{\\cg{G_t}}', meaning: 'typical gradient size so far (same units as g)' },
      { tex: '\\varepsilon', meaning: 'tiny constant (10⁻⁸) that prevents division by 0' },
      { tex: '\\eta', meaning: 'base learning rate' },
    ],
    reveal: true,
    spec: {
      id: 'c57-04', objective: 'Write the AdaGrad update and name every symbol.',
      concepts: ['AdaGrad', 'Internal state', 'Update equations'],
      notes: {
        objective: 'AdaGrad = "adaptive gradient" (Duchi, Hazan and Singer, 2011).',
        explain: 'Every weight keeps its own G: the sum of all its squared gradients. The step is the gradient divided by √G. A weight that has seen big gradients takes smaller steps; a weight with small gradients gets relatively larger steps.',
        math: 'Squaring removes the sign, so G measures size only. √G has the units of g, so g/√G is a pure number near ±1 at the start; the step is then about η. The operations are element-wise: each weight has its own G.',
        mistakes: 'Forgetting the square root (dividing by G makes the step shrink like 1/g).',
        ask: 'Can G ever decrease? (No: we only add squares.)',
        next: 'Two AdaGrad steps by hand.',
      },
    },
  }));

  /* 5 ─ AdaGrad by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'AdaGrad by hand: the steps shrink',
    intro: `One weight on the bowl L(w) = (w − 3)² from Chapter 21: w₀ = ${S.fmt(B.w0)}, η = ${C.adagrad.lr}.`,
    rows: [
      { lhs: '\\cg{G_1}', rhs: `0 + (${f2(AG[1].g[0]).replace('−', '-')})^2 = ${f2(AG[1].state.G[0])}`, why: `g₁ = 2(−2 − 3) = ${f2(AG[1].g[0])}` },
      { lhs: '\\cw{w_1}', rhs: `-2 - ${C.adagrad.lr}\\cdot\\dfrac{-10}{\\sqrt{${f2(AG[1].state.G[0])}}} = ${f2(AG[1].w[0]).replace('−', '-')}`, why: 'step 0.1' },
      { lhs: '\\cg{G_2}', rhs: `${f2(AG[1].state.G[0])} + (${f2(AG[2].g[0]).replace('−', '-')})^2 = ${f2(AG[2].state.G[0])}`, why: `g₂ = 2(−1.9 − 3) = ${f2(AG[2].g[0])}` },
      { lhs: '\\cw{w_2}', rel: '\\approx', rhs: `-1.9 - ${C.adagrad.lr}\\cdot\\dfrac{${f2(AG[2].g[0]).replace('−', '-')}}{${f2(Math.sqrt(AG[2].state.G[0]))}} \\approx ${f3(AG[2].w[0]).replace('−', '-')}`, why: `step only ${f3(AG[2].w[0] - AG[1].w[0])}` },
    ],
    result: 'G only grows, so AdaGrad’s steps keep shrinking — eventually too small to learn.',
    spec: {
      id: 'c57-05', objective: 'Compute two AdaGrad steps and see its limitation: ever-shrinking steps.',
      concepts: ['AdaGrad', 'Advantages and limitations'],
      notes: {
        objective: 'Hand calculation, two steps.',
        explain: 'Step 1: G = 100, √G = 10, step = 0.1 × (−10)/10 = −0.1, so w = −1.9. Step 2: the gradient is almost the same (−9.8) but G has nearly doubled to 196.04, so the step falls to 0.07.',
        math: `Exact: w₁ = ${f4(AG[1].w[0])} (ε shifts it by 10⁻¹⁰), √196.04 = ${f4(Math.sqrt(AG[2].state.G[0]))}, w₂ = ${f4(AG[2].w[0])}. After k steps with similar gradients, √G grows like √k, so steps shrink like 1/√k.`,
        mistakes: 'Using only the newest g² in G (that is RMSProp with ρ = 0, not AdaGrad).',
        expect: 'w₁ = −1.9, w₂ ≈ −1.83. Plain gradient descent: −1 then −0.2.',
        ask: 'Why might shrinking steps be good for rare features? (A weight that rarely gets a gradient keeps a small G and so a large step when it finally does — AdaGrad’s original purpose, e.g. rare words.)',
        next: 'Fix the shrinking: forget old gradients.',
      },
    },
  }));

  /* 6 ─ RMSProp (formula) */
  Deck.slide(T.formula({
    title: 'RMSProp: a moving average instead of a sum',
    tex: '\\cg{s_t} = \\rho\\,\\cg{s_{t-1}} + (1-\\rho)\\,\\cg{g_t}^2 \\qquad \\cw{w_t} = \\cw{w_{t-1}} - \\eta\\,\\dfrac{\\cg{g_t}}{\\sqrt{\\cg{s_t}} + \\varepsilon}',
    legend: [
      { tex: '\\cg{s_t}', meaning: 'moving average of g², s₀ = 0 (one per weight)' },
      { tex: '\\rho', meaning: 'decay rate, e.g. 0.9: keep 90% of the old average' },
      { tex: '1-\\rho', meaning: 'weight given to the newest g² (here 10%)' },
      { tex: '\\sqrt{\\cg{s_t}}', meaning: 'root mean square (RMS) of recent gradients' },
    ],
    reveal: true,
    spec: {
      id: 'c57-06', objective: 'Write the RMSProp update and explain the moving average.',
      concepts: ['RMSprop', 'Update equations', 'Internal state'],
      notes: {
        objective: 'One change from AdaGrad: old squared gradients fade away.',
        explain: 'Same shape as momentum’s running sum, but of g² and with weights (1 − ρ): an exponential moving average. With ρ = 0.9 it averages roughly the last 10 squared gradients.',
        math: 'Unrolled: s_t = (1 − ρ)(g_t² + ρ g_{t−1}² + ρ² g_{t−2}² + …). The weights add up to 1 − ρᵗ, which approaches 1, so s is a true average after a while. RMS = root mean square: √(average of squares). Proposed by Hinton in a 2012 lecture.',
        mistakes: 'Writing ρ on the new term and (1 − ρ) on the old one.',
        ask: 'If gradients suddenly become small, what happens to s? (It falls within about 10 steps, so the steps grow again — unlike AdaGrad.)',
        next: 'Two RMSProp steps by hand.',
      },
    },
  }));

  /* 7 ─ RMSProp by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'RMSProp by hand',
    intro: `Same start: w₀ = ${S.fmt(B.w0)}, η = ${C.rmsprop.lr}, ρ = ${C.rmsprop.rho}.`,
    rows: [
      { lhs: '\\cg{s_1}', rhs: `0.9\\cdot 0 + 0.1\\cdot(-10)^2 = ${f2(RM[1].state.s[0])}`, why: 'g₁ = −10' },
      { lhs: '\\cw{w_1}', rel: '\\approx', rhs: `-2 - 0.1\\cdot\\dfrac{-10}{\\sqrt{${f2(RM[1].state.s[0])}}} \\approx ${f3(RM[1].w[0]).replace('−', '-')}`, why: `step ${f3(RM[1].w[0] - B.w0)}: bigger than AdaGrad’s 0.1` },
      { lhs: '\\cg{s_2}', rel: '\\approx', rhs: `0.9\\cdot ${f2(RM[1].state.s[0])} + 0.1\\cdot(${f2(RM[2].g[0]).replace('−', '-')})^2 \\approx ${f2(RM[2].state.s[0])}`, why: `g₂ ≈ ${f2(RM[2].g[0])}` },
      { lhs: '\\cw{w_2}', rel: '\\approx', rhs: `${f3(RM[1].w[0]).replace('−', '-')} - 0.1\\cdot\\dfrac{${f2(RM[2].g[0]).replace('−', '-')}}{\\sqrt{${f2(RM[2].state.s[0])}}} \\approx ${f3(RM[2].w[0]).replace('−', '-')}`, why: `step ${f3(RM[2].w[0] - RM[1].w[0])}` },
    ],
    result: 's₁ = 10, yet g₁² = 100: the zero start drags the average down, so the first step is too big.',
    spec: {
      id: 'c57-07', objective: 'Compute two RMSProp steps and notice the start-up effect of s₀ = 0.',
      concepts: ['RMSprop', 'Update equations'],
      notes: {
        objective: 'Hand calculation; sets up bias correction.',
        explain: 'Step 1: s = 0.1 × 100 = 10, √10 ≈ 3.162, step = 0.1 × 10/3.162 ≈ 0.316. The average 10 is far below the true squared gradient 100, because 90% of the "average" is the made-up starting value 0. Step 2 uses s ≈ 17.78.',
        math: `Exact: w₁ = ${f4(RM[1].w[0])}, g₂ = ${f4(RM[2].g[0])}, s₂ = ${f4(RM[2].state.s[0])}, w₂ = ${f4(RM[2].w[0])}.`,
        mistakes: 'Squaring after averaging (averaging g, then squaring) — that is a different quantity.',
        expect: 'w₁ ≈ −1.684, w₂ ≈ −1.462.',
        ask: 'How would you fix the start-up bias? (Divide by the total weight 1 − ρᵗ: Adam’s bias correction.)',
        next: 'Adam combines momentum and RMSProp.',
      },
    },
  }));

  /* 8 ─ Adam idea (Layout A) */
  Deck.slide(T.concept({
    title: 'Adam = momentum + RMSProp',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'direction: average g', val: '<span style="font-size:96px">m</span>', c: 'g' },
        { lbl: 'size: RMS of g', val: '<span style="font-size:96px">√v</span>', c: 'g', step: 1 },
        { lbl: 'so step ≈ η × (±1)', val: '<span style="font-size:96px">±1</span>', c: 'w', step: 2 },
      ],
      ops: ['÷', '≈'],
      name: 'Adam (adaptive moment estimation). Hats: a start-up fix, two slides on.', tex: '\\cw{w} \\leftarrow \\cw{w} - \\eta\\,\\dfrac{\\cg{\\hat m}}{\\sqrt{\\cg{\\hat v}} + \\varepsilon}', capStep: 3,
    })}</div>`,
    takeaway: 'Momentum chooses the direction; RMSProp chooses the size.', takeawayStep: 4,
    spec: {
      id: 'c57-08', objective: 'Describe Adam as a momentum average of g divided by an RMSProp average of g².',
      concepts: ['Adam', 'Internal state'],
      notes: {
        objective: 'The structure of Adam before its equations.',
        explain: 'm is a moving average of gradients (momentum’s velocity, rescaled). v is a moving average of squared gradients (RMSProp’s s). Their ratio is close to ±1 when gradients are consistent, so each step is about η long; when gradients disagree, m shrinks and so does the step.',
        math: 'Adam (Kingma and Ba, 2015). "Moment": m estimates the first moment (mean) of g, v the second moment (mean of g²). The hats are bias corrections (two slides on). Note: this v is NOT momentum’s velocity v from Chapter 56; the letter is reused by convention.',
        mistakes: 'Confusing Adam’s v (squared gradients) with momentum’s v (velocity).',
        ask: 'If m = 0.5 and v̂ = 4 (so √v̂ = 2), how long is the step for η = 0.1? (0.1 × 0.5/2 = 0.025.)',
        next: 'The equations, one line at a time.',
      },
    },
  }));

  /* 9 ─ Adam equations (Layout C, revealed line by line) */
  Deck.slide(T.derive({
    title: 'The Adam update, line by line',
    rows: [
      { lhs: '\\cg{m_t}', rhs: '\\beta_1\\,\\cg{m_{t-1}} + (1-\\beta_1)\\,\\cg{g_t}', why: 'average gradient (β₁ = 0.9)' },
      { lhs: '\\cg{v_t}', rhs: '\\beta_2\\,\\cg{v_{t-1}} + (1-\\beta_2)\\,\\cg{g_t}^2', why: 'average squared gradient (β₂ = 0.999); not momentum’s velocity' },
      { lhs: '\\cg{\\hat m_t}', rhs: '\\dfrac{\\cg{m_t}}{1-\\beta_1^{\\,t}} \\qquad \\cg{\\hat v_t} = \\dfrac{\\cg{v_t}}{1-\\beta_2^{\\,t}}', why: 'bias correction (t = step number)' },
      { lhs: '\\cw{w_t}', rhs: '\\cw{w_{t-1}} - \\eta\\,\\dfrac{\\cg{\\hat m_t}}{\\sqrt{\\cg{\\hat v_t}} + \\varepsilon}', why: 'step ≈ η in the direction of m' },
    ],
    result: 'Each weight stores two numbers, m and v; one step counter t is shared.',
    spec: {
      id: 'c57-09', objective: 'Write the four Adam update lines and name every symbol.',
      concepts: ['Adam', 'Update equations', 'Internal state'],
      notes: {
        objective: 'Every symbol of Adam.',
        explain: 'Reveal one line per click. Line 1 is momentum in averaging form. Line 2 is RMSProp. Line 3 corrects both averages for their zero start. Line 4 is the step.',
        math: 'm₀ = v₀ = 0, t counts steps from 1. Defaults: β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸, η often 0.001 (we use 0.1 on our toy bowl so the movement is visible). All operations are element-wise: every weight has its own m and v; t is shared.',
        mistakes: 'Using the corrected m̂ inside the next step’s average (the recursion uses the uncorrected m). Forgetting that t is the step number in βᵗ.',
        ask: 'Why is β₂ so close to 1? (To average g² over about 1,000 steps: a stable size estimate.)',
        next: 'Why the hats?',
      },
    },
  }));

  /* 10 ─ bias correction (Layout C) */
  Deck.slide(T.derive({
    title: 'Bias correction: undoing the zero start',
    intro: `First step on our bowl: g₁ = ${f2(AD[1].g[0])}, m₀ = v₀ = 0.`,
    rows: [
      { lhs: '\\cg{m_1}', rhs: `0.9\\cdot 0 + 0.1\\cdot(-10) = ${f2(AD[1].state.m[0]).replace('−', '-')}`, why: 'ten times too small' },
      { lhs: '\\cg{\\hat m_1}', rhs: `\\dfrac{-1}{1-0.9} = ${f2(mhat(1)).replace('−', '-')}`, why: 'corrected: equals g₁' },
      { lhs: '\\cg{v_1}', rhs: `0.001\\cdot 100 = ${f2(AD[1].state.v[0])} \\qquad \\cg{\\hat v_1} = \\dfrac{0.1}{0.001} = ${f2(vhat(1))}`, why: 'corrected: equals g₁²' },
      { lhs: '\\cw{w_1}', rhs: `-2 - 0.1\\cdot\\dfrac{-10}{\\sqrt{100}} = ${f2(AD[1].w[0]).replace('−', '-')}`, why: `without correction the step would be ${f3(-noCorr)}` },
    ],
    result: 'With the correction, Adam’s first step is exactly η long: here 0.1.',
    spec: {
      id: 'c57-10', objective: 'Compute the bias-corrected first moments and explain why the correction is needed.',
      concepts: ['Adam', 'Update equations'],
      notes: {
        objective: 'Understand the hats.',
        explain: 'Averages that start at 0 are pulled towards 0 for the first few steps. The weights in an average of t gradients add up to 1 − βᵗ, not 1; dividing by that total fixes it. At t = 1: 1 − 0.9 = 0.1 and 1 − 0.999 = 0.001.',
        math: `Without correction: step = 0.1 × (−1)/√0.1 = ${f4(noCorr)} — and because 1 − β₂ is so much smaller than 1 − β₁, it would stay distorted for hundreds of steps. With correction: m̂₁/√v̂₁ = −10/10 = −1 exactly, step η. (ε changes it by 10⁻¹⁰.) As t grows, βᵗ → 0 and the correction disappears.`,
        mistakes: 'Applying the correction with the wrong t, or to the stored m (the stored m stays uncorrected).',
        expect: 'm̂₁ = −10, v̂₁ = 100, w₁ = −1.9.',
        ask: 'What is 1 − 0.9ᵗ at t = 20? (≈ 0.88: the correction is almost gone.)',
        next: 'Two full Adam steps, operation by operation.',
      },
    },
  }));

  /* 11 ─ Adam two steps (step player, Layout D) */
  const opsA = [];
  for (let t = 1; t <= 2; t++) {
    const r = AD[t], p = AD[t - 1], mP = p.state.m ? p.state.m[0] : 0, vP = p.state.v ? p.state.v[0] : 0;
    const mh = mhat(t), vh = vhat(t), dec = t === 1 ? 2 : 4;
    const tx = (v) => String(v).replace(/−/g, '-'), eq = t === 1 ? '=' : '\\approx';
    opsA.push(`\\(\\cg{g_${t}} = 2(${tx(S.paren(p.w[0], 3))} - 3) = ${tx(S.fmt(r.g[0], 4))}\\)`);
    opsA.push(`\\(\\cg{m_${t}} = 0.9 \\times ${tx(S.paren(mP, 4))} + 0.1 \\times ${tx(S.paren(r.g[0], 4))} = ${tx(S.fmt(r.state.m[0], 4))}\\)`);
    opsA.push(`\\(\\cg{v_${t}} = 0.999 \\times ${tx(S.fmt(vP, 4))} + 0.001 \\times ${tx(S.fmt(r.g[0] ** 2, 4))} = ${tx(S.fmt(r.state.v[0], 5))}\\)`);
    opsA.push(`\\(\\cg{\\hat m_${t}} = ${tx(S.paren(r.state.m[0], 4))} \\div ${tx(S.fmt(1 - 0.9 ** t, 3))} ${eq} ${tx(S.fmt(mh, dec))}\\)`);
    opsA.push(`\\(\\cg{\\hat v_${t}} = ${tx(S.fmt(r.state.v[0], 5))} \\div ${tx(S.fmt(1 - 0.999 ** t, 6))} ${eq} ${tx(S.fmt(vh, dec))}\\)`);
    opsA.push(`\\(\\cw{w_${t}} = ${tx(S.paren(p.w[0], 3))} - 0.1 \\times ${tx(S.paren(mh, dec))} \\div ${tx(S.fmt(Math.sqrt(vh), dec))} \\approx \\cw{${tx(S.fmt(r.w[0], 4))}}\\)`);
  }
  Deck.slide({
    id: 'c57-11', type: 'animation', tag: 'Step through', title: 'Two Adam steps, one operation at a time',
    subtitle: `The bowl L(w) = (w − 3)², w₀ = ${S.fmt(B.w0)}, η = 0.1, β₁ = 0.9, β₂ = 0.999. Six operations per step.`,
    objective: 'Compute two complete Adam steps by hand, operation by operation.',
    concepts: ['Adam', 'Update equations', 'Internal state'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1"><svg viewBox="0 0 760 480" style="width:100%"></svg><div class="pl" style="margin-top:8px"></div></div>
      <div class="col" style="flex:1.12"><div class="oplist ops" style="font-size:19px;font-family:var(--font);line-height:1.3"></div>
        <p class="lead" style="margin-top:16px">Adam steps: <span class="st c-grad b"></span> <span class="small muted">(gradient descent: ${f2(SG[1].w[0] - SG[0].w[0])}, then ${f2(SG[2].w[0] - SG[1].w[0])})</span></p></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-2.5, 1], y: [0, 30], box: [90, 60, 630, 340], xticks: [-2, -1.5, -1, -0.5, 0, 0.5, 1], yticks: [0, 10, 20, 30], xlabel: 'weight w', ylabel: 'loss L(w)' });
      G.curve(B.f, { stroke: Plot.C.loss[0] });
      Plot.legend(svg, 90, 22, [{ kind: 'line', color: Plot.C.op[0], dash: '9 6', label: 'gradient descent' }, { kind: 'swatch', color: Plot.C.grad[0], label: 'Adam (dots)' }, { kind: 'line', color: Plot.C.loss[0], label: 'loss L(w)' }], 22);
      const gP = G.layer();
      const list = body.querySelector('.ops');
      list.innerHTML = opsA.map((o) => `<div>${o}</div>`).join('');
      const items = list.querySelectorAll('div');
      const render = (k) => {
        items.forEach((d, i) => { d.className = i < k - 1 ? 'done' : i === k - 1 ? 'cur' : ''; });
        const t = Math.floor(k / 6);
        gP.innerHTML = '';
        for (let s = 0; s <= t; s++) {
          if (s) Plot.el('line', { x1: G.sx(SG[s - 1].w[0]), y1: G.sy(SG[s - 1].loss), x2: G.sx(SG[s].w[0]), y2: G.sy(SG[s].loss), stroke: Plot.C.op[0], 'stroke-width': 2.5, 'stroke-dasharray': '9 6' }, gP);
          Plot.el('circle', { cx: G.sx(SG[s].w[0]), cy: G.sy(SG[s].loss), r: 9, fill: '#fff', stroke: Plot.C.op[0], 'stroke-width': 2.5 }, gP);
        }
        for (let s = 0; s <= t; s++) Plot.el('circle', { cx: G.sx(AD[s].w[0]), cy: G.sy(AD[s].loss), r: s === t ? 11 : 7, fill: Plot.C.grad[0], stroke: '#fff', 'stroke-width': 2 }, gP);
        body.querySelector('.st').textContent = t ? `${f3(AD[1].w[0] - AD[0].w[0])}${t > 1 ? `, then ${f3(AD[2].w[0] - AD[1].w[0])}` : ''}` : '—';
      };
      UI.player(body.querySelector('.pl'), opsA.length, render, ctx);
    },
    notes: {
      objective: 'The deep-dive hand calculation: two complete Adam steps.',
      explain: 'Six operations per step: gradient, m, v, m̂, v̂, update. Orange dots are Adam (orange as in the race later); the grey dashed line with hollow circles is plain gradient descent with the same η: it jumps to −1, then −0.2, far beyond Adam’s small steps.',
      math: `Step 2 in full: g₂ = 2(−1.9 − 3) = −9.8; m₂ = 0.9(−1) + 0.1(−9.8) = −1.88; v₂ = 0.999(0.1) + 0.001(96.04) = 0.19594; m̂₂ = −1.88/0.19 ≈ ${f4(mhat(2))}; v̂₂ = 0.19594/0.001999 ≈ ${f4(vhat(2))}; √v̂₂ ≈ ${f4(Math.sqrt(vhat(2)))}; w₂ ≈ −1.9 + 0.1 × ${f4(-mhat(2) / Math.sqrt(vhat(2)))} ≈ ${f4(AD[2].w[0])}.`,
      expect: `w₁ = −1.9, w₂ ≈ ${f4(AD[2].w[0])}: both steps about 0.1 = η, although the gradient is ≈ 10.`,
      mistakes: 'Dividing by v̂ instead of √v̂; using 1 − 0.9 for the second step’s correction (it is 1 − 0.9² = 0.19).',
      ask: 'Adam took steps of 0.1 while gradient descent took a step of 1. Is Adam slower here? (Yes, on this easy bowl. Its strength is equal step sizes across weights with very different gradients, not raw speed.)',
      whiteboard: 'A six-column table t | g | m | v | m̂ | v̂ | w, filled row by row.',
      next: 'A detail that matters for regularisation: weight decay.',
    },
  });

  /* 12 ─ AdamW (Layout C) */
  Deck.slide(T.derive({
    title: 'AdamW: weight decay applied as a separate step',
    intro: `Weight decay pulls every weight towards 0 by a fraction λ. Here λ = ${C.adamw.weightDecay}.`,
    rows: [
      { lhs: '\\cw{w_t}', rhs: '\\cw{w_{t-1}} - \\eta\\,\\dfrac{\\cg{\\hat m_t}}{\\sqrt{\\cg{\\hat v_t}} + \\varepsilon} - \\eta\\,\\lambda\\,\\cw{w_{t-1}}', why: 'AdamW: decay applied directly' },
      { lhs: '', rhs: `${f2(AD[1].w[0]).replace('−', '-')} - 0.1\\cdot 0.1\\cdot(-2)`, why: '−1.9 = Adam’s step from −2 (bias-correction slide); decay uses the old w = −2' },
      { lhs: '', rhs: `${f2(AW[1].w[0]).replace('−', '-')}`, why: 'pulled 0.02 towards 0' },
    ],
    result: 'Decoupled decay shrinks every weight by the same fraction, whatever its gradient history.',
    spec: {
      id: 'c57-12', objective: 'Compute one AdamW step and explain why its weight decay is decoupled.',
      concepts: ['AdamW', 'Update equations'],
      notes: {
        objective: 'AdamW (Loshchilov and Hutter, 2019).',
        explain: 'Weight decay keeps weights small, which helps generalisation (regularisation, Chapter 71). The older way adds λw to the gradient (L2 regularisation). Inside Adam that term is then divided by √v̂, so weights with big gradients barely decay. AdamW subtracts ηλw separately, after the adaptive step: every weight decays by the same fraction.',
        math: `Library: NN.optimizer.adamw. Numbers: Adam step −2 → −1.9; decay −η λ w = −0.1 × 0.1 × (−2) = +0.02; result ${f2(AW[1].w[0])}. The decay uses the weight BEFORE the step. With L2-in-Adam the first step would instead use g + λw = −10 − 0.2 = −10.2, and m̂/√v̂ = −1 again: the decay would vanish completely in step 1.`,
        mistakes: 'Thinking AdamW and "Adam with L2" are the same thing. They coincide only for plain gradient descent.',
        expect: 'w₁ = −1.88.',
        ask: 'Why does the decay push −2 upwards? (Towards 0: the term −ηλw is positive when w is negative.)',
        next: 'All the optimizers side by side.',
      },
    },
  }));

  /* 13 ─ comparison table (headers aligned with the left-aligned cells) */
  const leftHead = (spec) => Object.assign(spec, { html: `<style>[data-id="${spec.id}"] table.data th{text-align:left}</style>` + spec.html });
  Deck.slide(leftHead(T.compare({
    title: 'What each optimizer remembers, and the price',
    cols: ['Optimizer', 'State per weight', 'Strength', 'Limitation'],
    rows: [
      ['<b>Gradient descent</b>', 'none', 'simple, predictable', 'one η for all weights'],
      ['<b>Momentum</b>', 'velocity v', 'damps zigzags, accelerates', 'can overshoot'],
      ['<b>AdaGrad</b>', 'sum G of g²', 'big steps for rare gradients', 'steps shrink forever'],
      ['<b>RMSProp</b>', 'average s of g²', 'a step size for each weight', 'no momentum; biased at the start'],
      ['<b>Adam / AdamW</b>', 'm, v (and t)', 'robust default, little tuning', 'extra memory; sometimes worse on new data'],
    ],
    reveal: true,
    statement: 'Adaptive optimizers store extra numbers for every single weight.',
    spec: {
      id: 'c57-13', objective: 'Compare optimizers by their internal state, strengths and limitations.',
      concepts: ['Internal state', 'Advantages and limitations'],
      notes: {
        objective: 'Consolidate the family.',
        explain: 'One row per click. Memory: Adam keeps two extra numbers per weight, so a network with 1 million weights needs 2 million more numbers of optimizer state.',
        math: 'A model with P parameters needs 0 (SGD), P (momentum, AdaGrad, RMSProp) or 2P (Adam) extra stored values.',
        mistakes: '"Adaptive" does not mean the base learning rate η is chosen automatically. It still has to be set.',
        ask: 'Which optimizer would you try first on a new problem? (Adam/AdamW is the usual default; SGD with momentum is often used when the best final accuracy matters.)',
        next: 'Race them on the valley.',
      },
    },
  })));

  /* 14 ─ the optimizer race (step player, Layout D) */
  const R = C.race, races = R.runners.map((r) => Object.assign({ rows: P8.trace(r.key, r.opts, Q.f, Q.grad, RV.start, R.steps) }, r));
  Deck.slide({
    id: 'c57-14', type: 'animation', tag: 'Try it', title: 'The optimizer race',
    subtitle: 'Same start, same loss. Press Play: one step of every optimizer per tick.',
    objective: 'Compare the paths of gradient descent, momentum, RMSProp and Adam on the same loss from the same start.',
    concepts: ['Advantages and limitations', 'Adam', 'RMSprop'],
    html: `
    <div class="row" style="gap:36px">
      <div style="flex:1.5"><svg viewBox="0 0 900 560" style="width:100%"></svg><div class="pl" style="margin-top:6px"></div></div>
      <div class="col card" style="padding:16px 22px">
        <div class="label">Loss after <span class="kk"></span> steps</div>
        <table class="data compact lt" style="width:100%;font-size:26px"></table>
        <p class="small muted" style="margin-top:14px">Each optimizer uses its own typical η, so compare the shapes of the paths, not the winner.</p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: RV.plot.x, y: RV.plot.y, box: [110, 100, 760, 380], xticks: RV.plot.xticks, yticks: RV.plot.yticks, xlabel: 'weight w₁ (gentle direction)', ylabel: 'weight w₂ (steep)' });
      RV.levels.forEach((c) => Plot.el('path', { d: Q.level(c).map((p, i) => `${i ? 'L' : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join('') + 'Z', fill: 'none', stroke: Plot.C.loss[0], 'stroke-opacity': 0.25, 'stroke-width': 2 }, G.plot));
      Plot.el('path', { d: `M${G.sx(0) - 9},${G.sy(0)} L${G.sx(0) + 9},${G.sy(0)} M${G.sx(0)},${G.sy(0) - 9} L${G.sx(0)},${G.sy(0) + 9}`, stroke: Plot.C.target[0], 'stroke-width': 3 }, G.plot);
      Plot.el('text', { x: G.sx(0) + 14, y: G.sy(0) + 32, 'font-size': 22, 'font-weight': 700, fill: Plot.C.target[0], text: 'minimum' }, svg);
      Plot.el('text', { x: G.sx(RV.start[0]) + 14, y: G.sy(RV.start[1]) - 10, 'font-size': 22, 'font-weight': 700, fill: Plot.C.target[0], text: 'start' }, svg);
      Plot.legend(svg, 110, 22, races.slice(0, 2).map((r) => ({ kind: 'line', color: Plot.C[r.color][0], dash: r.dash, label: r.name })), 22);
      Plot.legend(svg, 110, 58, races.slice(2).map((r) => ({ kind: 'line', color: Plot.C[r.color][0], dash: r.dash, label: r.name })), 22);
      const gl = G.layer();
      const tab = body.querySelector('.lt');
      tab.innerHTML = `<tr><th>Optimizer</th><th style="text-transform:none;font-size:24px">η</th><th>Loss</th></tr>` + races.map((r) => `<tr><td style="color:${Plot.C[r.color][2]};font-weight:700">${r.name}</td><td>${r.opts.lr}</td><td class="c-loss b"></td></tr>`).join('');
      const cells = tab.querySelectorAll('td.c-loss');
      const render = (k) => {
        gl.innerHTML = '';
        races.forEach((r, i) => {
          const pts = r.rows.slice(0, k + 1);
          Plot.el('path', { d: pts.map((p, j) => `${j ? 'L' : 'M'}${G.sx(p.w[0]).toFixed(1)},${G.sy(p.w[1]).toFixed(1)}`).join(''), fill: 'none', stroke: Plot.C[r.color][0], 'stroke-width': 3.5, 'stroke-dasharray': r.dash || null, 'stroke-linejoin': 'round' }, gl);
          const e = pts[pts.length - 1];
          Plot.el('circle', { cx: G.sx(e.w[0]), cy: G.sy(e.w[1]), r: 8, fill: Plot.C[r.color][0], stroke: '#fff', 'stroke-width': 2 }, gl);
          cells[i].textContent = sci(e.loss);
        });
        body.querySelector('.kk').textContent = k;
      };
      UI.player(body.querySelector('.pl'), R.steps, render, ctx);
    },
    notes: {
      objective: 'See the characteristic path of each optimizer.',
      explain: 'Gradient descent zig-zags. Momentum damps the zig-zag and races along. RMSProp and Adam first move diagonally — both coordinates take steps of about η, whatever their gradients — so they reach the valley floor in a straight line, then travel along it.',
      experiments: [
        `Step 1: gradient descent jumps 1.8 in w₂; RMSProp and Adam move about η in BOTH weights.`,
        `After 30 steps: ${races.map((r) => `${r.name} ${sci(r.rows[R.steps].loss)}`).join(', ')}.`,
        'Pause around step 10 and ask learners to predict each path’s next step.',
      ],
      math: 'Learning rates: gradient descent 0.09 and momentum 0.09 (β = 0.5); RMSProp 0.3 (ρ = 0.9); Adam 0.3 (β₁ = 0.9, β₂ = 0.999). Each is a reasonable choice for this loss; none is tuned to win.',
      misconception: 'The race does not prove one optimizer is best. On this tiny, perfectly quadratic valley, momentum is excellent. Adam shines on large networks whose weights see gradients of wildly different sizes, and with noisy mini-batch gradients.',
      ask: 'Why is Adam’s first segment diagonal? (m̂/√v̂ = ±1 for every weight at t = 1.)',
      next: 'A belief worth correcting.',
    },
  });

  /* 15 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does Adam make learning rates irrelevant?',
    myth: 'Adam adapts the step size, so η no longer matters and Adam always wins.',
    fact: 'Adam adapts the <b>ratio</b> between weights. Every step is still about <b>η</b> long, so η must still be chosen.',
    why: 'In the race, momentum beat Adam on the valley. On our bowl Adam moved 0.1 per step while gradient descent moved 1. The best optimizer depends on the problem.',
    spec: {
      id: 'c57-15', objective: 'Correct the belief that adaptive optimizers need no learning rate and always win.',
      notes: {
        explain: 'Belief, fact (step 1), evidence from this chapter (step 2).',
        ask: 'What happens if Adam’s η is 10× too large? (Steps of about 10η: it bounces around the minimum and may never settle — Chapter 61’s schedules help.)',
        mistakes: 'Comparing optimizers with the same η: their η values mean different things.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 16 ─ knowledge check */
  const KC = { w: 1, g: 4, lr: 0.01 };
  const kc = P8.trace('adam', { lr: KC.lr }, () => 0, () => [KC.g], [KC.w], 1)[1];
  Deck.slide(T.check({
    question: `A weight w = ${KC.w} has its very first gradient g = ${KC.g}. Adam uses η = ${KC.lr}, β₁ = 0.9, β₂ = 0.999. What is the new weight? Would the answer change if g were 400?`,
    work: `<span class="math-sm" style="font-family:var(--font)">After bias correction, at step 1:<br>\\(\\cg{\\hat m_1} = \\cg{g},\\ \\cg{\\hat v_1} = \\cg{g}^2\\)<br>\\(\\cw{w} \\leftarrow \\cw{w} - \\eta\\,\\dfrac{\\cg{\\hat m_1}}{\\sqrt{\\cg{\\hat v_1}}}\\)</span>`,
    answer: `\\(\\cg{\\hat m_1} = ${KC.g},\\ \\cg{\\hat v_1} = ${KC.g ** 2}\\)<br>\\(\\text{step} = ${KC.lr} \\times \\dfrac{${KC.g}}{\\sqrt{${KC.g ** 2}}} = ${KC.lr}\\)<br>\\(\\cw{w} = ${KC.w} - ${KC.lr} = \\mathbf{\\cw{${S.fmt(kc.w[0], 4)}}}\\)<br>No: 400 ÷ √160000 = 1 too. The first step is always η long.`,
    spec: {
      id: 'c57-16', objective: 'Compute a first Adam step and recognise that it is independent of the gradient’s size.',
      notes: {
        explain: 'Give learners time; insist on the bias-corrected values.',
        expect: `w = ${S.fmt(kc.w[0], 4)}. With g = 400 also ${S.fmt(kc.w[0], 4)} (up to ε).`,
        mistakes: 'Forgetting bias correction: m₁ = 0.4, v₁ = 0.016, √v₁ ≈ 0.126, step ≈ 0.032 — wrong.',
        ask: 'Is this independence good or bad? (Good for weights with very different scales; bad if a huge gradient signals something important.)',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 17 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'Adaptive optimizer vocabulary',
    rows: [
      ['average gradient', 'first moment estimate', 'm, m̂', 'c-grad', 'this chapter'],
      ['average squared gradient', 'second moment estimate', 'v, v̂', 'c-grad', 'this chapter'],
      ['fixing the zero start', 'bias correction', '1 − βᵗ', '', 'this chapter'],
      ['how fast averages forget', 'decay rates', 'ρ, β₁, β₂', '', 'this chapter'],
      ['pull weights towards 0', 'weight decay', 'λ', 'c-weight', 'this chapter'],
    ],
    spec: {
      id: 'c57-17', objective: 'Map the chapter’s ideas to their standard names and symbols.',
      notes: { explain: 'One row per click. Warn again: Adam’s v is not momentum’s v. ε (epsilon) only prevents division by zero.', next: 'Summary.' },
    },
  }));

  /* 18 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 57 in four takeaways',
    lines: [
      { h: 'One step size per weight', d: 'divide g by the RMS of its recent gradients', c: 'grad' },
      { h: 'AdaGrad → RMSProp', d: 'a sum that only grows → a moving average', c: 'weight' },
      { h: 'Adam = m / √v', d: 'with bias correction, first step exactly η', c: 'pred' },
      { h: 'AdamW decouples decay', d: 'and no optimizer wins everywhere', c: 'loss' },
    ],
    next: { num: 58, title: 'Weight initialization', text: 'Every optimizer needs a starting point. Which starting weights let a network learn at all?' },
    spec: {
      id: 'c57-18', objective: 'Consolidate the chapter and preview Chapter 58.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"All our races started at (−9, 1). What if all weights started at 0?"',
        next: 'Chapter 58: weight initialization — zero, symmetric and random starts; Xavier and He.',
      },
    },
  }));
})();
