/* ===========================================================
   Chapter 32 — ReLU variants                         (Part 5 · DEEP_DIVE)
   Story: Ravi's dead neuron (Ch 31) cannot recover because ReLU′ = 0 for z < 0. Variants keep a
   little signal on the negative side: leaky ReLU, PReLU (learned slope), ELU, GELU, SiLU, softplus.
   Each: why → graph pair (f, f′ separate) → hand values → formula and derivative → explorer.
   Numbers: NN.ex.p05.ch32.
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch32, S = NN.scalar, A = NN.activation, C = Plot.C, f2 = P5.f2, f3 = P5.f3;
  const VARS = ['relu', 'leakyRelu', 'elu', 'gelu', 'silu', 'softplus'];

  Deck.chapter({ id: 'c32', part: 5, num: 32, title: 'ReLU variants', complete: true });

  /** one variant on one slide: f and f′ on separate graphs (left), formula + hand values + derivative (right) */
  const variant = (o) => ({
    id: o.id, type: 'concept', title: o.title, subtitle: o.subtitle,
    objective: o.objective, concepts: o.concepts,
    html: `
    <div class="row" style="gap:48px;align-items:flex-start">
      <div style="flex:1.05;min-width:0"><svg class="vf" viewBox="0 0 680 270" style="width:100%"></svg><svg class="vd" viewBox="0 0 680 290" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(${o.texF || P5.texF[o.name]}\\)</div>
        <div style="margin-top:14px;font-size:30px;line-height:1.75">${o.lines.map((l, i) => `<div data-step="${i + 1}">${l}</div>`).join('')}</div>
        <div class="math-sm" data-step="${o.lines.length + 1}" style="margin-top:16px;font-size:30px">\\(${o.texD || P5.texD[o.name]}\\)</div>
        <div class="statement" data-step="${o.lines.length + 2}" style="margin-top:20px">${o.takeaway}</div>
      </div>
    </div>`,
    mount(body) {
      const Gf = P5.graph(body.querySelector('.vf'), o.name, 'f', { box: [96, 46, 560, 180], xlabel: false });
      const Gd = P5.graph(body.querySelector('.vd'), o.name, 'df', { box: [96, 46, 560, 160] });
      (o.pts || []).forEach(([z, s]) => Plot.el('circle', { cx: Gf.sx(z), cy: Gf.sy(A[o.name].f(z)), r: 8, fill: C.act[0], stroke: '#fff', 'stroke-width': 3, 'data-step': s }, Gf.plot));
      if (o.annot) o.annot(Gf, Gd);
    },
    notes: o.notes,
  });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 32, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'ReLU variants', questionStep: 1,
    question: 'A dead ReLU never recovers. Can we keep ReLU’s speed and still let negative inputs learn?',
    spec: {
      id: 'c32-01', objective: 'Pose the chapter question: how can an activation keep a gradient for negative inputs?',
      notes: {
        explain: 'Deep-dive chapter. Six variants of ReLU, each a different answer to "what should happen for z < 0?".',
        ask: '"What is the smallest change to ReLU that gives negative inputs a non-zero slope?"',
        expect: 'A small tilt on the negative side — exactly leaky ReLU.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Leaky ReLU and PReLU', d: 'a small (or learned) negative slope', c: 'act' },
      { h: 'ELU', d: 'a smooth curve down to −1', c: 'act' },
      { h: 'GELU and SiLU', d: 'z times a smooth “gate”', c: 'act' },
      { h: 'Softplus', d: 'a smooth ReLU whose slope is σ(z)', c: 'grad' },
    ],
    spec: {
      id: 'c32-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'For each variant learners should be able to compute one value by hand and say what happens for negative z.', prereq: 'Ch 29 σ(z); Ch 31 ReLU and dead neurons.', next: 'The problem again.' },
    },
  }));

  /* 3 ─ problem */
  const LK = E.leaky;
  Deck.slide({
    id: 'c32-03', type: 'problem-statement', title: 'For z < 0, ReLU passes no gradient',
    objective: 'Compare the gradient factor of ReLU and leaky ReLU for a negative input.',
    concepts: ['Leaky ReLU'],
    html: `
    <div class="row" style="gap:56px">
      <div class="col card"><div class="label">ReLU at z = ${LK.z}</div>
        <div class="math-md">\\(f = ${A.relu.f(LK.z)},\\quad f' = \\cg{${A.relu.df(LK.z)}}\\)</div><p class="small muted" style="margin-top:10px">weight updates multiplied by 0</p></div>
      <div class="col card" data-step="1"><div class="label">Leaky ReLU at z = ${LK.z}</div>
        <div class="math-md">\\(f = ${S.fmt(LK.f)},\\quad f' = \\cg{${S.fmt(LK.df)}}\\)</div><p class="small muted" style="margin-top:10px">a small signal still flows</p></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">A small negative slope lets a “dead” neuron come back.</div>`,
    notes: {
      objective: 'The single idea behind most variants.',
      explain: 'Ch 31’s dead neuron had z < 0 for every house. With ReLU the gradient factor is 0; with leaky ReLU it is 0.01 — tiny, but enough for gradient descent to push b back up over many steps.',
      math: `leakyRelu(−5) = 0.01 × (−5) = ${S.fmt(LK.f)}; slope ${S.fmt(LK.df)}.`,
      next: 'Leaky ReLU in full.',
    },
  });

  /* 4 ─ leaky ReLU */
  Deck.slide(variant({
    id: 'c32-04', name: 'leakyRelu', title: 'Leaky ReLU: a small slope for z < 0',
    objective: 'Compute leaky ReLU and its derivative and explain how it prevents dead neurons.',
    concepts: ['Leaky ReLU'],
    lines: [`\\(f(3) = 3\\)`, `\\(f(${S.fmt(LK.z)}) = 0.01 \\times (${S.fmt(LK.z)}) = ${S.fmt(LK.f)}\\)`],
    pts: [[3, 1]],
    takeaway: 'Negative inputs leak through, 100 times weaker.',
    annot(Gf, Gd) { Plot.el('text', { x: Gd.sx(-2), y: Gd.sy(0.01) - 16, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.grad[0], text: 'slope 0.01, not 0' }, Gd.plot); },
    notes: {
      objective: 'First variant.',
      explain: 'On these axes the 0.01 slope looks flat — it is very small. The derivative graph shows 0.01 for z < 0 (just above the axis) and 1 for z > 0. Like ReLU, it has a corner at 0: undefined there, code uses a convention.',
      math: 'f(z) = z for z > 0, 0.01·z for z ≤ 0. f′ = 1 (z > 0), 0.01 (z < 0), undefined at 0.',
      why: 'Proposed by Maas, Hannun & Ng (2013). Never fully dead: the gradient factor is at least 0.01.',
      next: 'What if the network chose the slope itself?',
    },
  }));

  /* 5 ─ PReLU */
  const PR = E.prelu;
  Deck.slide(T.derive({
    title: 'PReLU: the network learns the slope α',
    intro: `\\(f(z;\\ \\alpha) = \\max(\\alpha z,\\ z)\\) for \\(\\alpha < 1\\). Take \\(z = ${PR.z}\\), \\(\\alpha = ${PR.alpha}\\).`,
    rows: [
      { lhs: 'f', rhs: `\\alpha z = ${PR.alpha} \\times (${PR.z}) = \\ca{${S.fmt(PR.f)}}`, why: 'z < 0: use αz' },
      { lhs: '\\dfrac{\\partial f}{\\partial z}', rhs: `\\alpha = \\cg{${S.fmt(PR.dz)}}`, why: 'slope in z' },
      { lhs: '\\dfrac{\\partial f}{\\partial \\alpha}', rhs: `z = \\cg{${S.fmt(PR.dalpha)}}`, why: 'slope in α: α is a parameter too' },
    ],
    result: 'α is trained by gradient descent, exactly like a weight.',
    spec: {
      id: 'c32-05', objective: 'Compute PReLU and both its partial derivatives, and explain that α is learned.',
      concepts: ['PReLU'],
      notes: {
        objective: 'A learnable activation.',
        explain: 'PReLU (He et al., 2015) = leaky ReLU with α learned per channel. The partial derivative with respect to α is z for z < 0 (and 0 for z > 0), so gradient descent can adjust α.',
        math: `NN.part05.prelu(−4, 0.25) → f = ${S.fmt(PR.f)}, ∂f/∂z = ${S.fmt(PR.dz)}, ∂f/∂α = ${S.fmt(PR.dalpha)}. Corner at 0: undefined there, as for ReLU.`,
        mistakes: 'Treating α as a fixed hyperparameter (that is leaky ReLU).',
        next: 'A smooth alternative: ELU.',
      },
    },
  }));

  /* 6 ─ ELU */
  const [EL1, EL5] = E.elu;
  Deck.slide(variant({
    id: 'c32-06', name: 'elu', title: 'ELU: a smooth curve down to −1',
    objective: 'Compute ELU for negative inputs and see that it levels off at −1.',
    concepts: ['ELU'],
    lines: [`\\(f(${S.fmt(EL1.z)}) = e^{${S.fmt(EL1.z)}} - 1 \\approx ${f3(EL1.f)}\\)`, `\\(f(${S.fmt(EL5.z)}) = e^{${S.fmt(EL5.z)}} - 1 \\approx ${f3(EL5.f)}\\)`],
    pts: [[EL1.z, 1]],
    takeaway: 'No corner at 0, and outputs can be negative (never below −1).',
    notes: {
      objective: 'Exponential Linear Unit (Clevert et al., 2015).',
      explain: 'For z > 0 it is z; for z ≤ 0 it is eᶻ − 1, which approaches −1 for very negative z. f(−5) is off the left edge of this graph.',
      math: `ELU(−1) = ${S.fmt(EL1.f, 4)}, ELU′(−1) = e⁻¹ ≈ ${f3(EL1.df)}; ELU(−5) ≈ ${S.fmt(EL5.f, 4)}, ELU′(−5) ≈ ${S.fmt(EL5.df, 4)}. With α = 1 both one-sided slopes at 0 equal 1, so ELU is differentiable everywhere (no "undefined").`,
      why: 'Negative outputs pull the mean activation towards 0 (the tanh argument from Ch 30) while keeping ReLU’s slope 1 for z > 0. Cost: one exponential for negative inputs.',
      next: 'GELU: the transformer default.',
    },
  }));

  /* 7 ─ GELU */
  const [G1, Gm1] = E.gelu, GM = E.geluMin;
  Deck.slide(variant({
    id: 'c32-07', name: 'gelu', title: 'GELU: z gated by a probability',
    subtitle: 'Φ(z) is a smooth S-curve from 0 to 1, much like σ(z); it comes from the bell curve φ.',
    objective: 'Compute GELU at ±1 and describe its small negative dip.',
    concepts: ['GELU'],
    lines: [`\\(f(1) = 1 \\times \\Phi(1) \\approx ${f3(G1.f)}\\)`, `\\(f(-1) = -1 \\times \\Phi(-1) \\approx ${f3(Gm1.f)}\\)`],
    pts: [[1, 1], [-1, 2]],
    takeaway: `Smooth everywhere; lowest value ≈ ${S.fmt(GM.f, 2)} near z = ${S.fmt(GM.z, 2)}.`,
    notes: {
      objective: 'Gaussian Error Linear Unit (Hendrycks & Gimpel, 2016), used in BERT and GPT (Part 15).',
      explain: 'Φ(z) is between 0 and 1: near 1 for large z (pass z through), near 0 for very negative z (block it). So GELU is "z, kept with probability-like weight Φ(z)".',
      math: `Φ(1) ≈ ${S.fmt(G1.Phi, 4)}, Φ(−1) ≈ ${S.fmt(Gm1.Phi, 4)}. GELU(1) ≈ ${S.fmt(G1.f, 4)}, GELU(−1) ≈ ${S.fmt(Gm1.f, 4)}. Minimum ≈ ${S.fmt(GM.f, 4)} at z ≈ ${S.fmt(GM.z, 3)} (grid search). f′ = Φ(z) + z·φ(z), where φ is the normal density.`,
      why: 'Smooth (no corner), and slightly negative for moderate negative z, so neurons are not completely silenced.',
      next: 'SiLU: the same idea with σ.',
    },
  }));

  /* 8 ─ SiLU */
  const [S1, Sm1] = E.silu, SM = E.siluMin;
  Deck.slide(variant({
    id: 'c32-08', name: 'silu', title: 'SiLU (Swish): z times σ(z)',
    objective: 'Compute SiLU at ±1 using the sigmoid and compare it with GELU.',
    concepts: ['SiLU / Swish'],
    lines: [`\\(f(1) = 1 \\times \\sigma(1) \\approx ${f3(S1.f)}\\)`, `\\(f(-1) = -1 \\times \\sigma(-1) \\approx ${f3(Sm1.f)}\\)`],
    pts: [[1, 1], [-1, 2]],
    takeaway: `Like GELU with σ as the gate; lowest ≈ ${S.fmt(SM.f, 2)} near z = ${S.fmt(SM.z, 2)}.`,
    notes: {
      objective: 'Sigmoid Linear Unit (also "Swish", Ramachandran et al., 2017).',
      explain: 'σ(z) from Ch 29 acts as a soft gate: σ(1) ≈ 0.731, σ(−1) ≈ 0.269.',
      math: `SiLU(1) = ${S.fmt(S1.s, 4)}; SiLU(−1) = −${S.fmt(Sm1.s, 4)}. f′ = σ(z) + z·σ(z)(1 − σ(z)). Minimum ≈ ${S.fmt(SM.f, 4)} at z ≈ ${S.fmt(SM.z, 3)}. SiLU(0) = 0.`,
      why: 'Used in EfficientNet, YOLO-family models and LLaMA-style feed-forward layers (as SwiGLU).',
      next: 'A smooth ReLU: softplus.',
    },
  }));

  /* 9 ─ softplus */
  Deck.slide(variant({
    id: 'c32-09', name: 'softplus', title: 'Softplus: a smooth ReLU',
    objective: 'Compute softplus at 0 and recognise that its derivative is the sigmoid.',
    concepts: ['Softplus'],
    subtitle: 'ln is the natural logarithm, the reverse of e: ln(eᶻ) = z.',
    lines: [`\\(f(0) = \\ln(1 + e^{0}) = \\ln 2 \\approx ${f3(E.softplus0)}\\)`, 'Large z: \\(f(z) \\approx z\\). Very negative z: \\(f(z) \\approx 0\\).'],
    pts: [[0, 1]],
    takeaway: 'Always positive, never flat: its slope is σ(z).',
    notes: {
      objective: 'The smooth version of ReLU.',
      explain: 'ln(1 + eᶻ): for large z, eᶻ dominates and ln(eᶻ) = z. For very negative z, ln(1 + tiny) ≈ tiny.',
      math: `softplus(0) = ln 2 ≈ ${S.fmt(E.softplus0, 4)}. Derivative: d/dz ln(1 + eᶻ) = eᶻ/(1 + eᶻ) = σ(z). Range (0, ∞).`,
      why: 'Rare as a hidden activation (slower, and saturates on the left like σ), but common where an output must be strictly positive — e.g. a predicted standard deviation (Part 9).',
      next: 'All six together.',
    },
  }));

  /* 10 ─ overlay */
  const OC = { relu: C.op[0], leakyRelu: C.weight[0], elu: C.bias[0], gelu: C.act[0], silu: C.grad[0], softplus: C.input[0] };
  Deck.slide({
    id: 'c32-10', type: 'graph-exploration', title: 'Six answers to “what happens for z < 0?”',
    objective: 'Compare ReLU and its variants on one graph, especially on the negative side.',
    concepts: ['Leaky ReLU', 'ELU', 'GELU', 'SiLU / Swish', 'Softplus'],
    html: `
    <div class="row" style="gap:48px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">For z &gt; 2 they all look like <b>z</b>.</p>
        <p class="lead" data-step="1">They differ for z &lt; 0: zero, small slope, curve to −1, a dip, or a smooth tail.</p>
        <div class="statement" data-step="2" style="margin-top:22px">Same idea, different negative side.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-4, 3], y: [-1.2, 3], box: [100, 110, 720, 380], xticks: [-4, -3, -2, -1, 0, 1, 2, 3], yticks: [-1, 0, 1, 2, 3], xlabel: 'Input z', ylabel: 'f(z)' });
      VARS.forEach((k, i) => P5.draw(G, k, 'f', OC[k], Plot.el('g', {}, G.plot)).setAttribute('stroke-dasharray', i % 2 ? '12 6' : ''));
      P5.legend(svg, 110, 20, VARS.slice(0, 3).map((k, i) => ({ kind: 'line', color: OC[k], dash: i % 2 ? '12 6' : null, label: P5.short[k] })), 21);
      P5.legend(svg, 110, 58, VARS.slice(3).map((k, i) => ({ kind: 'line', color: OC[k], dash: (i + 3) % 2 ? '12 6' : null, label: P5.short[k] })), 21);
    },
    notes: {
      objective: 'Overview picture.',
      explain: 'Dashed lines alternate so overlapping curves stay distinguishable. On the right all curves nearly coincide with y = z (softplus is slightly above). On the left: ReLU = 0; leaky ≈ 0 (slope 0.01); ELU heads to −1; GELU and SiLU dip and return to 0; softplus stays just above 0.',
      ask: 'Which are smooth at 0? (ELU with α = 1, GELU, SiLU, softplus. ReLU and leaky have corners.)',
      next: 'Explore any of them.',
    },
  });

  /* 11 ─ explorer */
  Deck.slide({
    id: 'c32-11', type: 'interactive-calculator', tag: 'Try it', title: 'Variant explorer',
    objective: 'Explore each ReLU variant and its derivative at negative, zero and positive inputs.',
    concepts: ['Leaky ReLU', 'ELU', 'GELU', 'SiLU / Swish', 'Softplus'],
    html: P5.explorerHtml({ id: 'c32-11', acts: VARS }),
    mount(body, ctx) { P5.explorerMount(body, ctx, { acts: VARS, act: 'gelu', z: -1, zmin: -4, zmax: 4 }); },
    notes: {
      objective: 'Compare slopes on the negative side.',
      explain: 'Choose a function; move z. The derivative graph shows the gradient factor that flows backwards.',
      experiments: [`GELU at z = −1: f ≈ ${f3(Gm1.f)}, f′ ≈ ${f3(A.gelu.df(-1))} (negative slope!).`, `ELU at z = −1: f ≈ ${f3(EL1.f)}, f′ ≈ ${f3(EL1.df)}.`, 'ReLU at z = −1: f = 0, f′ = 0 — the dead side.', 'Leaky ReLU at z = 0: undefined, code uses a convention.', 'Softplus at z = 0: f ≈ 0.693, f′ = 0.5 = σ(0).'],
      ask: 'Which variant gives the largest slope at z = −1? (ELU, 0.368.)',
      next: 'Summary table.',
    },
  });

  /* 12 ─ comparison table */
  Deck.slide(((s) => Object.assign(s, { html: s.html + `<style>[data-id="c32-12"] table.data th{text-align:left}</style>` }))(T.compare({
    title: 'Which variant, where?',
    cols: ['Function', 'For z < 0', 'Smooth at 0?', 'Typical use'],
    rows: [
      ['ReLU', 'exactly 0', 'no (corner)', 'the usual first choice for hidden layers'],
      ['Leaky / PReLU', 'small slope α', 'no (corner)', 'when many ReLU neurons die'],
      ['ELU', 'curve to −1', 'yes', 'some deep networks; averages nearer 0'],
      ['GELU', 'small dip, then 0', 'yes', 'large language models (Part 15)'],
      ['SiLU / Swish', 'small dip, then 0', 'yes', 'modern image and language models'],
      ['Softplus', 'small positive tail', 'yes', 'an output that must stay above 0'],
    ],
    reveal: true,
    statement: 'ReLU stays a strong, cheap default.',
    spec: {
      id: 'c32-12', objective: 'Summarise the behaviour and typical use of each ReLU variant.',
      concepts: ['Leaky ReLU', 'PReLU', 'ELU', 'GELU', 'SiLU / Swish', 'Softplus'],
      notes: {
        explain: 'One row per click.',
        why: 'Differences in accuracy between these are usually small; ReLU remains a strong, cheap default. Transformers standardised on GELU (and SwiGLU) empirically.',
        next: 'A tempting conclusion.',
      },
    },
  })));

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is the newest variant always best?',
    myth: 'GELU or SiLU is newer and smoother, so it always beats ReLU.',
    fact: 'Gains are usually small and depend on the kind of network. ReLU is cheaper and remains a strong default.',
    why: 'Choose by evidence: start with what is standard for your kind of network (often ReLU; GELU in language models) and change only if experiments show a benefit.',
    spec: {
      id: 'c32-13', objective: 'Correct the belief that newer activation functions are always better.',
      notes: {
        explain: 'Belief, fact (step 1), advice (step 2).',
        math: 'Cost per evaluation: ReLU one comparison; ELU/SiLU one exponential; GELU an erf or tanh approximation.',
        next: 'Check.',
      },
    },
  }));

  /* 14 ─ check */
  const K = E.check;
  Deck.slide(T.check({
    question: 'Compute leaky ReLU (α = 0.01) and its slope at z = −20, and SiLU(0).',
    prompt: 'Leaky ReLU: f(z) = 0.01·z when z < 0, slope 0.01 there. SiLU: f(z) = z·σ(z), with σ(0) = 0.5.',
    answer: `<div class="math-md" style="line-height:1.75;font-size:31px">\\(f(-20) = 0.01 \\times (-20) = \\ca{${S.fmt(K.leaky)}}\\)<br>\\(f'(-20) = \\cg{${S.fmt(K.dleaky)}}\\)<br>\\(\\text{SiLU}(0) = 0 \\times \\sigma(0) = 0 \\times 0.5 = \\ca{${S.fmt(K.silu0)}}\\)</div>`,
    spec: {
      id: 'c32-14', objective: 'Compute values of leaky ReLU and SiLU by hand.',
      notes: {
        expect: `${S.fmt(K.leaky)}, ${S.fmt(K.dleaky)}, ${S.fmt(K.silu0)}.`,
        mistakes: 'SiLU(0) = 0.5 (forgetting to multiply by z = 0).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['let negatives leak a little', 'leaky ReLU', 'max(0.01z, z)', 'c-act', 'this chapter'],
      ['learn how much leaks', 'PReLU', 'max(\\(\\alpha\\)z, z), \\(\\alpha\\) learned', 'c-weight', 'this chapter'],
      ['smooth floor at −1', 'ELU', 'eᶻ − 1 (z ≤ 0)', 'c-act', 'this chapter'],
      ['z times a soft gate', 'GELU, SiLU', 'z·Φ(z), z·σ(z)', 'c-act', 'this chapter, Part 15'],
      ['smooth ReLU', 'softplus', 'ln(1 + eᶻ)', 'c-act', 'this chapter'],
    ],
    spec: {
      id: 'c32-15', objective: 'Map story phrases to the names of ReLU variants.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 32 in four takeaways',
    lines: [
      { h: 'Leaky / PReLU', d: `slope α for z < 0: leaky(−5) = ${S.fmt(LK.f)}`, c: 'act' },
      { h: 'ELU', d: `eᶻ − 1 for z ≤ 0: ELU(−1) ≈ ${f3(EL1.f)}`, c: 'act' },
      { h: 'GELU, SiLU', d: `z × gate: GELU(1) ≈ ${f3(G1.f)}, SiLU(1) ≈ ${f3(S1.f)}`, c: 'act' },
      { h: 'Softplus', d: 'smooth ReLU, slope σ(z)', c: 'grad' },
    ],
    next: { num: 33, title: 'Softmax', text: 'From scores for several classes to probabilities that add up to 1.' },
    spec: {
      id: 'c32-16', objective: 'Consolidate the chapter and preview Chapter 33.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Which would you try first in a new MLP?" (ReLU; switch if many neurons die.)', next: 'Chapter 33: softmax for multi-class outputs.' },
    },
  }));
})();
