/* ===========================================================
   Chapter 05 — Scalars: numbers as inputs and parameters   (Part 2 · CORE)
   Story: Ravi's rule price = 2 × size + 10 contains four single numbers with different jobs.
   We name them (x, w, b, ŷ), compute with them, and separate inputs from parameters.
   Numbers: NN.ex.p02.ch05. Maths: NN.part02 (neuron, scale).
   =========================================================== */
(function () {
  const E = NN.ex.p02.ch05, S = NN.scalar, P2 = NN.part02, C = Plot.C;
  const R = E.rule, X = E.customer, EV = E.eval;

  Deck.chapter({ id: 'c05', part: 2, num: 5, title: 'Scalars', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 5, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Scalars', questionStep: 1,
    question: 'In “price = 2 × size + 10”, every number has a job. What are the jobs?',
    spec: {
      id: 'c05-01', objective: 'Pose the chapter question: which numbers in a prediction rule play which roles?',
      notes: {
        explain: 'Part 2 builds one artificial neuron. Before building it we name its raw material: single numbers, called scalars, each with a job.',
        ask: '"In Ravi’s rule, which number changes from customer to customer, and which stay fixed?"',
        expect: 'The size changes; the 2 and the 10 stay the same for every house.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'A scalar is one number', d: 'a size, a price, a multiplier', c: 'input' },
      { h: 'Name them: x, w, b, ŷ', d: 'italic letters, one colour per job', c: 'weight' },
      { h: 'Compute in the right order', d: 'multiply before you add', c: 'bias' },
      { h: 'Inputs vs parameters', d: 'the house changes; the rule stays', c: 'pred' },
    ],
    footnote: 'Outcome: you can label and compute every number in a one-input prediction.',
    spec: {
      id: 'c05-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapter 04: functions, f(x) = 2x + 10, order of operations.', next: 'The four numbers in Ravi’s rule.' },
    },
  }));

  /* 3 ─ problem: four numbers, four jobs */
  Deck.slide({
    id: 'c05-03', type: 'problem-statement', scene: 'Scene 1', title: 'Four numbers, four different jobs',
    subtitle: `Ravi prices the customer’s house: size ${X}.`,
    objective: 'Notice that the numbers in a prediction rule play different roles.',
    concepts: ['What is a scalar', 'Scalars as inputs (x) and parameters (w, b)'],
    html: `
    <div style="margin-top:40px">${T.compose({ terms: [{ lbl: 'multiplier', val: R.w, c: 'w' }, { lbl: 'size', val: X, c: 'x' }, { lbl: 'starting price', val: R.b, c: 'b' }, { lbl: 'price', val: EV.yhat, c: 'y' }], ops: ['×', '+', '='] })}</div>
    <div class="row" style="gap:60px;margin-top:56px">
      <p class="lead col" data-step="1"><b class="c-input">${X}</b> belongs to this customer’s house.</p>
      <p class="lead col" data-step="2"><b class="c-weight">${R.w}</b> and <b class="c-bias">${R.b}</b> belong to Ravi’s rule.</p>
      <p class="lead col" data-step="3"><b class="c-pred">${EV.yhat}</b> is the answer the rule gives.</p>
    </div>`,
    notes: {
      objective: 'Every number has a job.',
      explain: 'The calculation is from Chapter 01. Steps 1–3 sort the four numbers by where they come from: the house, the rule, or the result.',
      why: 'A neural network is full of numbers. Knowing which come from the data and which are learned is the first step to understanding training.',
      ask: 'If the next customer’s house has size 20, which numbers change? (12 → 20 and 34 → 50. The 2 and 10 stay.)',
      next: 'One word for all four: scalar.',
    },
  });

  /* 4 ─ what is a scalar (Layout A) */
  Deck.slide(T.concept({
    title: 'A scalar is a single number',
    hero: `<div style="width:100%">${T.compose({ terms: E.examples.map((v, i) => ({ lbl: ['size', 'multiplier', 'start', 'price', 'lakh per year of age'][i], val: S.fmt(v), c: ['x', 'w', 'b', 'y', 'w'][i] })), ops: [' ', ' ', ' ', ' '] })}
      <p class="lead" data-step="1" style="text-align:center;margin-top:46px">Not a scalar: a list such as <span class="mono">(12, 3)</span> — size <i>and</i> bedrooms. That is a vector (Chapter 11).</p></div>`,
    takeaway: 'A scalar is one number — positive, negative or zero. Nothing more.', takeawayStep: 2,
    spec: {
      id: 'c05-04', objective: 'Define a scalar as one number and distinguish it from a list of numbers.',
      concepts: ['What is a scalar'],
      notes: {
        objective: 'Definition by example.',
        explain: 'Five scalars from the story: a size, a multiplier, a starting price, a price, and −0.3 — the price change per year of age in the case study. Step 1: a list of two numbers is not a scalar. Step 2: definition.',
        math: 'Scalars are the real numbers: positive, negative, zero, whole or decimal. The word comes from "scale": multiplying by a scalar scales things (slide 8).',
        ask: 'Is −0.3 a scalar? Is 0? (Yes and yes.)',
        mistakes: 'Thinking scalars must be positive or whole.',
        next: 'Short names for scalars.',
      },
    },
  }));

  /* 5 ─ notation */
  Deck.slide(T.formula({
    title: 'Scalars get short names',
    tex: '\\cy{\\hat{y}} = \\cw{w}\\,\\cx{x} + \\cb{b} \\qquad \\cy{34} = \\cw{2} \\times \\cx{12} + \\cb{10}',
    legend: [
      { tex: '\\cx{x}', meaning: 'input: the house size (blue)' },
      { tex: '\\cw{w}', meaning: 'weight: the multiplier, price per unit of size (purple)' },
      { tex: '\\cb{b}', meaning: 'bias: the starting price (amber)' },
      { tex: '\\cy{\\hat{y}}', meaning: 'prediction, read “y-hat” (green)' },
    ],
    reveal: true,
    spec: {
      id: 'c05-05', objective: 'Read the scalar symbols x, w, b and ŷ and match each to its job.',
      concepts: ['Scalar notation'],
      notes: {
        objective: 'Learners can name each symbol and its colour.',
        explain: 'One symbol per click. These four letters and colours are used for the rest of the course.',
        math: 'Scalars are written in italic lower case (x, w, b). Later, bold lower case means a vector (𝐱) and bold upper case a matrix (𝐖). wx means w × x. The hat on ŷ means "estimated": y is the actual price, ŷ our prediction of it.',
        ask: 'Which symbol is the price Ravi predicts, and which is the price the house actually sold for? (ŷ and y.)',
        mistakes: 'Reading wx as a two-letter name. It is w times x.',
        next: 'Compute with them — in the right order.',
      },
    },
  }));

  /* 6 ─ scalar arithmetic: order of operations (Layout C) */
  Deck.slide(T.derive({
    title: 'Scalar arithmetic: multiply, then add',
    intro: `With \\(\\cw{w} = ${R.w}\\), \\(\\cx{x} = ${X}\\), \\(\\cb{b} = ${R.b}\\):`,
    rows: [
      { lhs: '\\cy{\\hat{y}}', rhs: '\\cw{w}\\,\\cx{x} + \\cb{b}', why: 'the rule' },
      { lhs: '', rhs: `\\cw{${R.w}} \\times \\cx{${X}} + \\cb{${R.b}}`, why: 'substitute the scalars' },
      { lhs: '', rhs: `${EV.wx} + \\cb{${R.b}}`, why: 'multiplication first' },
      { lhs: '', rhs: `\\cy{${EV.yhat}}`, why: 'then addition' },
    ],
    result: `Adding first gives ${R.w} × (${X} + ${R.b}) = ${E.wrongOrder}: a different, wrong price.`,
    spec: {
      id: 'c05-06', objective: 'Evaluate wx + b with multiplication before addition.',
      concepts: ['Scalar arithmetic'],
      notes: {
        objective: 'Order of operations with scalars.',
        explain: 'General → substitute → multiply → add. The last line (step 4) shows what goes wrong when the order is ignored.',
        math: 'Convention: × and ÷ before + and −, unless brackets say otherwise. wx + b means (w × x) + b.',
        mistakes: `Calculators typed left to right: "2 × 12 + 10" is fine, but "10 + 2 × 12" typed into a simple calculator can give ${(10 + 2) * 12}.`,
        expect: `${EV.wx}, then ${EV.yhat}.`,
        whiteboard: 'Circle the multiplication, compute it, then do the addition.',
        next: 'What multiplication by a scalar does.',
      },
    },
  }));

  /* 7 ─ scalar multiplication on a number line (concept, static) */
  const SC = E.scaling;
  const NL = { lo: -45, hi: 45 };
  const numberLine = (svg, x, k, o = {}) => {
    const L = 60, Wd = 1380, Y = o.y || 170, sx = (v) => L + (v - NL.lo) / (NL.hi - NL.lo) * Wd;
    const showX = o.showX !== false, showK = o.showK !== false, labels = o.labels !== false;
    const g = Plot.el('g', {}, svg);
    Plot.el('line', { x1: L, x2: L + Wd, y1: Y, y2: Y, stroke: C.navy[0], 'stroke-width': 2 }, g);
    for (let v = NL.lo; v <= NL.hi; v += 5) {
      Plot.el('line', { x1: sx(v), x2: sx(v), y1: Y - (v % 10 ? 6 : 12), y2: Y + (v % 10 ? 6 : 12), stroke: C.navy[0], 'stroke-width': v ? 1.5 : 3 }, g);
      if (labels && !(v % 10)) Plot.el('text', { x: sx(v), y: Y + 42, 'text-anchor': 'middle', 'font-size': 22, fill: Plot.MUTED, text: S.fmt(v) }, g);
    }
    const ax = Plot.arrowMarker(svg, C.input[0]), ak = Plot.arrowMarker(svg, C.weight[0]);
    const yx = showK ? Y - 28 : Y - 30, yk = showX ? Y - 88 : Y - 30;
    const xl = Plot.el('line', { x1: sx(0), y1: yx, x2: sx(x), y2: yx, stroke: C.input[0], 'stroke-width': 6, 'marker-end': `url(#${ax})` }, g);
    const xt = Plot.el('text', { x: sx(x), y: yx - 26, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: C.input[0] }, g);
    const kl = Plot.el('line', { x1: sx(0), y1: yk, x2: sx(k * x), y2: yk, stroke: C.weight[0], 'stroke-width': 6, 'marker-end': `url(#${ak})` }, g);
    const kt = Plot.el('text', { x: sx(k * x), y: yk - 26, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: C.weight[0] }, g);
    if (!showX) { xl.remove(); xt.remove(); }
    if (!showK) { kl.remove(); kt.remove(); }
    const set = (x2, k2) => {
      const v = P2.scale(k2, x2).value;
      xl.setAttribute('x2', sx(x2)); xt.setAttribute('x', sx(x2)); xt.textContent = `x = ${S.fmt(x2, 2)}`;
      kl.setAttribute('x2', sx(v)); kt.setAttribute('x', sx(v)); kt.textContent = `${S.paren(k2, 2)} × ${S.paren(x2, 2)} = ${S.fmt(v, 2)}`;
      kl.style.display = Math.abs(v) < 1e-12 ? 'none' : ''; xl.style.display = Math.abs(x2) < 1e-12 ? 'none' : '';
    };
    set(x, k);
    return { set, sx };
  };
  const kindText = { stretch: 'stretched', shrink: 'shrunk', flip: 'flipped', 'flip-stretch': 'flipped and stretched', 'flip-shrink': 'flipped and shrunk', collapse: 'collapsed to 0', same: 'unchanged' };
  Deck.slide({
    id: 'c05-07', type: 'concept', title: 'Multiplying by a scalar scales',
    objective: 'Describe scalar multiplication as stretching, shrinking, flipping or collapsing a number.',
    concepts: ['Scalar multiplication'],
    html: `
    <svg viewBox="0 0 1500 600" style="width:100%"></svg>
    <div class="statement" data-step="4" style="margin-top:6px">Bigger than 1 stretches, between 0 and 1 shrinks, negative flips, 0 erases.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      numberLine(svg, SC.x, 1, { y: 90, showK: false, labels: false });
      SC.ks.forEach((r, i) => {
        const Y = 205 + i * 112;
        const g = Plot.el('g', i ? { 'data-step': i } : {}, svg);
        numberLine(g, SC.x, r.k, { y: Y, showX: false, labels: i === SC.ks.length - 1 });
        Plot.el('text', { x: 1440, y: Y - 22, 'text-anchor': 'end', 'font-size': 26, 'font-weight': 700, fill: C.weight[0], text: kindText[r.kind] }, g);
      });
    },
    notes: {
      objective: 'Feel what a multiplier does.',
      explain: `Same input x = ${SC.x} (blue arrow) every row. Purple arrow: k × x. Row by row: × 2 → 24 (stretch), × 0.5 → 6 (shrink), × (−1) → −12 (flip), × 0 → 0 (collapse).`,
      why: 'The weight of a neuron is exactly such a multiplier: it decides how strongly — and in which direction — an input pushes the prediction (Chapter 07).',
      ask: 'What would × (−2) do? (Flip and stretch: −24.)',
      mistakes: 'Believing multiplication always makes numbers bigger.',
      next: 'Try any multiplier.',
    },
  });

  /* 8 ─ scalar multiplication explorer (Layout D) */
  Deck.slide({
    id: 'c05-08', type: 'interactive-calculator', tag: 'Try it', title: 'Scalar multiplication explorer',
    subtitle: 'Choose a number and a multiplier; watch the purple arrow.',
    objective: 'Predict and check the effect of any scalar multiplier on any number.',
    concepts: ['Scalar multiplication', 'Scalar arithmetic'],
    html: `
    <svg viewBox="0 0 1500 260" style="width:100%"></svg>
    <div class="row" style="gap:44px;margin-top:20px;align-items:stretch">
      <div class="col card calc" style="flex:1.2;padding:16px 26px"></div>
      <div class="col card" style="padding:16px 26px">
        <div class="small muted">Result</div>
        <div class="out" style="font-size:64px;font-weight:700;color:var(--weight);line-height:1.1"></div>
        <div class="kind lead" style="margin:8px 0 10px;font-weight:600"></div>
        <button class="btn reset no-print">Reset</button>
      </div>
    </div>`,
    mount(body, ctx) {
      const nl = numberLine(body.querySelector('svg'), SC.x, 2, { y: 190 });
      UI.controls(body.querySelector('.calc'), [
        { key: 'x', name: 'Number x', min: SC.xRange[0], max: SC.xRange[1], step: 0.5, value: SC.x, color: 'input', decimals: 2 },
        { key: 'k', name: 'Multiplier k', min: SC.kRange[0], max: SC.kRange[1], step: 0.1, value: 2, color: 'weight', decimals: 2 },
      ], ctx, ({ x, k }) => {
        const r = P2.scale(k, x);
        nl.set(x, k);
        body.querySelector('.out').textContent = `${S.paren(k, 2)} × ${S.paren(x, 2)} = ${S.fmt(r.value, 2)}`;
        body.querySelector('.kind').textContent = `x is ${kindText[r.kind]}.`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Explore multiplication freely.',
      explain: 'Blue: the number x. Purple: k × x. The sentence names what happened.',
      experiments: ['k = 2, x = 12 → 24 (stretched).', 'k = 0.5 → 6 (shrunk).', 'k = −1 → −12 (flipped).', 'k = 0 → 0 whatever x is (collapsed).', 'x = −10, k = −3 → 30: two negatives give a positive.', 'k = 1 → unchanged.'],
      math: 'Signs: (+)(+) = +, (+)(−) = −, (−)(−) = +. Negative numbers in a substitution are bracketed: (−3) × (−10) = 30.',
      next: 'Negatives in additions too.',
    },
  });

  /* 9 ─ negative scalars and the minus convention (Layout C) */
  const SG = E.signs;
  Deck.slide(T.derive({
    title: 'Negative scalars: how we write them',
    intro: 'Weights and biases can be negative. Two rules keep the arithmetic readable:',
    rows: [
      { lhs: '\\cw{(-2)} \\times \\cx{10}', rhs: `${S.fmt(SG.neg)}`, why: 'bracket a negative you substitute' },
      { lhs: `\\cw{2} \\times \\cx{12} + \\cb{(-10)}`, rhs: `${SG.sub.wx} - \\cb{10}`, why: 'adding a negative is subtracting' },
      { lhs: '', rhs: `\\cy{${SG.sub.yhat}}`, why: 'result' },
    ],
    result: 'We always write “− 10”, never “+ −10”.',
    spec: {
      id: 'c05-09', objective: 'Compute with negative scalars using brackets and the subtraction convention.',
      concepts: ['Scalar arithmetic'],
      notes: {
        objective: 'Sign conventions used on every slide of the course.',
        explain: 'Line 1: substituting w = −2 — brackets stop "× −" from looking like a typo. Line 2: b = −10 is written as subtracting 10. Line 3: result 14.',
        math: 'a + (−b) = a − b. The course uses the true minus sign "−", not a hyphen.',
        mistakes: 'Dropping the sign: 2 × 12 + 10 = 34 instead of 14. Double negatives: 24 − (−10) = 34.',
        expect: '−20; 24 − 10 = 14.',
        next: 'Which scalars come from the house, which from the rule?',
      },
    },
  }));

  /* 10 ─ inputs vs parameters (Layout B) */
  const IP = E.inputsVsParams;
  Deck.slide({
    id: 'c05-10', type: 'numerical-example', title: 'Inputs change; parameters stay',
    objective: 'Distinguish inputs (data, change per house) from parameters (belong to the rule).',
    concepts: ['Scalars as inputs (x) and parameters (w, b)'],
    html: `
    <table class="data" style="width:100%;font-size:34px">
      <tr><th>House</th><th class="c-input">Input <span style="text-transform:none">\\(\\cx{x}\\)</span></th><th class="c-weight">Weight <span style="text-transform:none">\\(\\cw{w}\\)</span></th><th class="c-bias">Bias <span style="text-transform:none">\\(\\cb{b}\\)</span></th><th class="c-pred">Prediction <span style="text-transform:none">\\(\\cy{\\hat{y}}\\)</span></th></tr>
      ${IP.map((r, i) => `<tr><td>${i + 1}</td><td class="c-input b">${r.x}</td><td class="c-weight">${r.w}</td><td class="c-bias">${r.b}</td><td class="c-pred b">${r.yhat}</td></tr>`).join('')}
    </table>
    <div class="row" style="gap:60px;margin-top:40px">
      <p class="lead col" data-step="1"><b class="c-input">Input</b>: comes with each house.</p>
      <p class="lead col" data-step="2"><b class="c-weight">Parameters</b> <b class="c-bias">w, b</b>: the same for every house — learned once.</p>
    </div>
    <div class="statement" data-step="3" style="margin-top:20px">Training changes parameters. Inputs are never “learned”.</div>`,
    notes: {
      objective: 'Input vs parameter — a distinction the course must never blur.',
      explain: 'Three of Ravi’s houses. Read down each column: x changes, w and b never do. Step 1–2: the names. Step 3: the consequence.',
      math: 'A parameter is a number that defines the rule; learning means choosing parameters. The prediction ŷ is computed, neither input nor parameter.',
      ask: 'In Chapter 01’s "turn the knobs" experiment, which numbers were you turning? (Parameters: price per unit and starting price.)',
      mistakes: 'Calling the house size a parameter "because it is in the formula".',
      next: 'Units turn the formula into a sentence.',
    },
  });

  /* 11 ─ units of each scalar (Layout C) */
  Deck.slide(T.derive({
    title: 'Every scalar carries a unit',
    intro: 'Units must work out, just like the numbers:',
    rows: [
      { lhs: '\\cw{w}\\,\\cx{x}', rhs: '\\cw{2\\ \\dfrac{\\text{lakh}}{100\\text{ sq. ft.}}} \\times \\cx{12 \\text{ (100 sq. ft.)}}', why: 'weight: price per unit of size' },
      { lhs: '', rhs: '24\\ \\text{lakh}', why: 'the size units cancel' },
      { lhs: '\\cy{\\hat{y}}', rhs: '24\\ \\text{lakh} + \\cb{10\\ \\text{lakh}} = \\cy{34\\ \\text{lakh}}', why: 'bias: same unit as the price' },
    ],
    result: 'Only quantities with the same unit can be added.',
    spec: {
      id: 'c05-11', objective: 'Check that units in ŷ = wx + b combine to a price.',
      concepts: ['Scalars as inputs (x) and parameters (w, b)'],
      notes: {
        objective: 'Unit check as an error detector.',
        explain: 'x is in units of 100 sq. ft.; w in ₹ lakh per unit of size; their product in ₹ lakh; b must also be in ₹ lakh, so ŷ is in ₹ lakh.',
        why: 'Units explain why a weight’s size depends on how the input is measured (Chapter 07 misconception) and why features get rescaled (Chapter 59).',
        ask: 'If size were measured in sq. ft. instead, what would w become? (0.02 lakh per sq. ft.)',
        mistakes: 'Adding a size to a price. If units do not match, the formula is wrong.',
        next: 'The classic slip.',
      },
    },
  }));

  /* 12 ─ misconception: order of operations */
  Deck.slide(T.misconception({
    title: 'Work left to right?',
    myth: `\\(2 \\times 12 + 10\\): add first, \\(2 \\times 22 = ${E.wrongOrder}\\).`,
    fact: `Multiply first: \\(24 + 10 = ${EV.yhat}\\). In \\(\\cw{w}\\cx{x} + \\cb{b}\\) the input is scaled <b>before</b> the bias is added.`,
    why: 'The order is not a school convention only: it is what the neuron does — multiply each input by its weight, then add the bias.',
    spec: {
      id: 'c05-12', objective: 'Avoid the add-first error in wx + b.',
      notes: {
        explain: 'Belief, fact (step 1), why it matters (step 2).',
        ask: 'Write the wrong version with brackets. (w × (x + b).) Is that ever a sensible rule? (It would mean the starting price is also multiplied — a different model.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `\\(\\cw{w} = ${K.w},\\; \\cx{x} = ${K.x},\\; \\cb{b} = ${S.fmt(K.b)}\\).<br>1. Which are parameters?<br>2. Compute \\(\\cy{\\hat{y}} = \\cw{w}\\cx{x} + \\cb{b}\\).`,
    answer: `1. <b class="c-weight">w</b> and <b class="c-bias">b</b> (the input is x).<br>2. \\(\\cy{\\hat{y}} = ${K.w} \\times ${K.x} + (${S.fmt(K.b)}) = ${K.wx} − ${-K.b} = \\mathbf{${K.yhat}}\\)`,
    spec: {
      id: 'c05-13', objective: 'Classify scalars as input or parameter and compute wx + b with a negative bias.',
      notes: {
        explain: 'Give 45 seconds.',
        expect: `${K.wx} − 4 = ${K.yhat}.`,
        mistakes: '3 × (8 − 4) = 12; 24 + 4 = 28 (sign dropped).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From Ravi’s numbers to scalar names',
    rows: [
      ['one single number', 'scalar', '\\(x, w, b\\)', '', 'this chapter'],
      ['the size of this house', 'input (feature)', '\\(x\\)', 'c-input', 'Ch 02, now named'],
      ['price per unit of size', 'weight', '\\(w\\)', 'c-weight', 'Ch 07'],
      ['starting price', 'bias', '\\(b\\)', 'c-bias', 'Ch 08'],
      ['numbers the rule learns', 'parameters', '\\(w, b\\)', '', 'Part 4'],
      ['the price the rule gives', 'prediction', '\\(\\hat{y}\\)', 'c-pred', 'Ch 06'],
    ],
    spec: {
      id: 'c05-14', objective: 'Map story numbers to scalar terminology and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 05 in four takeaways',
    lines: [
      { h: 'A scalar is one number', d: 'with a size and a sign', c: 'input' },
      { h: 'x, w, b, ŷ', d: 'input, weight, bias, prediction', c: 'weight' },
      { h: 'Multiply, then add', d: 'negatives in brackets; “− 10” not “+ −10”', c: 'bias' },
      { h: 'Inputs vs parameters', d: 'data changes; training changes w and b', c: 'pred' },
    ],
    next: { num: 6, title: 'The artificial neuron', text: 'Put x, w and b into one small machine — the artificial neuron — built one piece at a time.' },
    spec: {
      id: 'c05-15', objective: 'Consolidate the chapter and preview Chapter 06.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"Name the two parameters of Ravi’s rule and their units."', next: 'Chapter 06: the artificial neuron.' },
    },
  }));
})();
