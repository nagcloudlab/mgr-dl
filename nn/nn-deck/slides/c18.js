/* ===========================================================
   Chapter 18 — Slope                     (Part 4 · How a neuron learns · CORE)
   Story: Ravi can SEE his error curve (Chapter 17's loss curve; on screen: "error curve", as in c19). To walk downhill he needs a
   number that says which way the ground tilts and how steeply: the slope.
   Numbers: NN.ex.p04.ch18 (house line (5, 20)→(15, 40); error curve at b = 10).
   Sequence: why → where the error numbers come from (c18-16) → meaning → visual → manual → formula → experiment → connection.
   Display order = registration order: c18-16 (added later) is shown 4th, so on-screen "slide N" references count it.

   Also defines window.P4: small drawing helpers shared by the Part 4 chapter files
   (c18–c25 are loaded in order by index.html). UI only — every number comes from NN.*.
   =========================================================== */
(function () {
  const S = NN.scalar, Dv = NN.derivative, Gr = NN.gradient, H = NN.data.houses5, P4E = NN.ex.p04;

  /* ---------- shared Part 4 helpers ---------- */
  const P4 = window.P4 = window.P4 || {};
  P4.mse = (w, b) => Gr.linear(w, b, H.X, H.Y).loss;
  P4.tex = (el, tex) => Deck.tex(el, tex, false);
  P4.f = (v, d) => S.fmt(v, d == null ? 2 : d);
  /** text label in SVG (fs in viewBox units) */
  P4.text = (parent, x, y, text, o = {}) => Plot.el('text', Object.assign({ x, y, 'text-anchor': o.anchor || 'middle', 'font-size': o.fs || 24, 'font-weight': o.bold === false ? 400 : 700, fill: o.fill || Plot.C.navy[0], text },
    o.halo === false ? {} : { stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, o.attrs || {}), parent);
  P4.dot = (G, x, y, color, r, parent, hollow) => Plot.el('circle', { cx: G.sx(x), cy: G.sy(y), r: r || 10, fill: hollow ? '#fff' : color, stroke: hollow ? color : '#fff', 'stroke-width': hollow ? 3.5 : 2.5 }, parent || G.plot);
  P4.seg = (G, x1, y1, x2, y2, color, o = {}) => Plot.el('line', Object.assign({ x1: G.sx(x1), y1: G.sy(y1), x2: G.sx(x2), y2: G.sy(y2), stroke: color, 'stroke-width': o.w || 4, 'stroke-dasharray': o.dash || null, 'stroke-linecap': 'round' }, o.attrs || {}), o.parent || G.plot);
  /** the teaching loss L(w) = (w − 3)² on a fixed frame (same positions in every Part 4 chapter) */
  P4.qGraph = (svg, box, o = {}) => {
    const G = Plot.graph(svg, Object.assign({ x: [-3, 9], y: [0, 30], box: box || [100, 30, 640, 440], xticks: [-2, 0, 2, 4, 6, 8], yticks: [0, 10, 20, 30], xlabel: 'weight w', ylabel: 'loss L(w)', fs: 24 }, o));
    G.curve(P4E.q.f, { stroke: Plot.C.loss[0], 'stroke-width': 4 });
    return G;
  };
  /** Ravi's loss curve with b held at 10: L(w) = MSE(w, 10) = 275(w − 2)² */
  P4.raviGraph = (svg, box, o = {}) => {
    const G = Plot.graph(svg, Object.assign({ x: [-0.5, 4.5], y: [0, 1200], box: box || [130, 30, 620, 440], xticks: [0, 1, 2, 3, 4], yticks: [0, 300, 600, 900, 1200], xlabel: 'weight w  (b held at 10)', ylabel: 'loss L (MSE)', fs: 24 }, o));
    G.curve((w) => P4.mse(w, P4E.ch18.lossB), { stroke: Plot.C.loss[0], 'stroke-width': 4 });
    return G;
  };


  /* ---------- chapter ---------- */
  const E = P4E.ch18, A = E.line.A, B = E.line.B, LA = E.lossAt, CH = E.chords, PS = E.pointSlopes, CL = E.closer;
  const houseGraph = (svg, box) => Plot.graph(svg, { x: H.plot.x, y: H.plot.y, box: box || [100, 30, 640, 440], xticks: H.plot.xticks, yticks: H.plot.yticks, xlabel: `size x (${H.feature.unit})`, ylabel: `price y (${H.target.unit})`, fs: 24 });
  /** Ravi's error curve, labelled "error" on screen (Chapter 17 called it the loss curve; Chapter 19 says "error curve") */
  const errGraph = (svg, box) => P4.raviGraph(svg, box, { ylabel: 'error L (MSE)' });
  const sg = (v) => (v > 0 ? '+' : '') + S.fmt(v);          // signed number for text: +275, −825, 0
  const LW = LA[1], LB = H.trueRule;                          // Ravi's spot (w = 1, L = 275); the best rule (w = 2, b = 10)

  Deck.chapter({ id: 'c18', part: 4, num: 18, title: 'Slope', complete: true, question: 'Ravi can see his error curve. How can one number tell him which way is downhill — and how steep it is?' });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 18, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Slope', questionStep: 1,
    question: 'Ravi can see his error curve (Chapter 17’s loss curve). How can one number tell him which way is downhill — and how steep it is?',
    spec: {
      id: 'c18-01', objective: 'Pose the chapter question: how do we measure the direction and steepness of a curve?',
      read: `Chapter 17 drew Ravi’s <b>error curve</b> — it called it the loss curve: how big his error L is for each choice of weight w. The lowest point is the best weight. To reach it he walked downhill by trying neighbours, which took many error calculations and zig-zagged. A computer cannot look at a picture. It needs <b>a number</b> that says which way the ground tilts and how steeply. That number is the <b>slope</b>, and this chapter builds it from two points.`,
      notes: {
        prereq: 'Chapter 17: the loss as a curve over w (b held at 10) and as a landscape over (w, b); walking downhill by trying neighbours.',
        explain: 'Say: "Last chapter we SAW the error landscape and walked down it by trial and error — slow and zig-zagging. Today we get a number that tells us the downhill direction directly." Point at the question (step 1). Terminology: from here on the slides say "error curve"; it is the same thing as the loss curve of Chapters 15–17 (loss = error, symbol L).',
        why: 'A computer cannot "look" at a curve. Part 4 turns "downhill" into arithmetic. The first tool is the slope.',
        ask: '"If you were blindfolded on a hillside, how would you find the way down?"',
        expect: 'Feel the ground with your foot: which way does it tilt, and how much? That is exactly a slope.',
        mistakes: 'Thinking "error curve" and "loss curve" are two different things. They are the same curve; L is the error (loss).',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Rise over run', d: 'slope from any two points', c: 'weight' },
      { h: 'Read the sign', d: 'uphill +, downhill −, flat 0', c: 'grad' },
      { h: 'Read the size', d: 'ignore the sign: bigger = steeper', c: 'input' },
      { h: 'Slope of a curve', d: 'changes from place to place', c: 'loss' },
    ],
    footnote: 'Outcome: given two points on a line or on the error curve, you can say which way it heads and how steeply.',
    spec: {
      id: 'c18-02', objective: 'State what learners will be able to do by the end of the chapter.',
      read: `Here is the plan, in four skills. First, <b>rise over run</b>: the slope from any two points. Then two ways to read a slope: its <b>sign</b> says uphill or downhill, its <b>size</b> says how steep. Last, we use it on Ravi’s error curve and find that a curve’s slope <b>changes from place to place</b>. Together these tell Ravi which way to move his weight w — the first half of every learning step in this course.`,
      notes: {
        explain: 'Read the four cards left to right, top to bottom. The summary repeats them in the same order. Stress card 4: it is the cliff-hanger that Chapter 19 resolves.',
        prereq: 'Coordinates on a graph (Chapter 03), the error (loss) curve (Chapter 17).',
        ask: '"Which of these four do you think you already know from school?"',
        expect: 'Usually rise over run. Good — the new part is reading it on an error curve.',
        mistakes: 'Thinking this chapter is only school geometry. Every skill here is used on Ravi\'s error curve by the end of the chapter.',
        next: 'Ravi on his error curve.',
      },
    },
  }));

  /* 3 ─ problem: Ravi on the error curve (Layout B) */
  Deck.slide({
    id: 'c18-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi is standing on his error curve',
    subtitle: `Chapter 17’s curve: Ravi’s error L for each weight w, with the bias b kept at ${E.lossB}. His current guess is w = ${LW.w}.`,
    objective: 'See that improving w requires knowing the direction and steepness of the error curve where we stand.',
    concepts: ['Understanding change'],
    read: `We start where Chapter 17 left off. The red curve is Ravi’s <b>error curve</b>: read along to a weight w, then up to its error L (the bias b stays at ${E.lossB}). His current guess is w = ${LW.w} (purple dot), error ${LW.L}. The green dot is the best weight, w = ${LB.w}, where the error is 0. He must decide: step left or right, and how far? <b>Both answers will come from one number: the slope.</b> First, the next slide shows where his error ${LW.L} comes from.`,
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.15"><svg viewBox="0 0 780 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="small muted" style="margin:0 0 18px">Purple: Ravi’s guess now, price = ${LW.w} × size + ${E.lossB}.<br>Green: the best weight (error 0).</p>
        <p class="lead" data-step="1">Step <b>left</b> or <b>right</b>?</p>
        <p class="lead" data-step="2">A <b>big</b> step or a <b>small</b> one?</p>
        <div class="statement" data-step="3" style="margin-top:40px">Both answers come from one number: the <b>slope</b>.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = errGraph(svg, [130, 20, 620, 440]);
      P4.dot(G, LW.w, LW.L, Plot.C.weight[0], 13);
      P4.text(svg, G.sx(LW.w) + 22, G.sy(LW.L) - 18, `Ravi: w = ${LW.w}, error ${LW.L}`, { anchor: 'start', fill: Plot.C.weight[2], fs: 24 });
      P4.dot(G, LB.w, 0, Plot.C.pred[0], 9, G.over);
      P4.text(svg, G.sx(LB.w), G.sy(0) - 70, `best: w = ${LB.w}`, { fill: Plot.C.pred[2], fs: 22 });
      P4.text(svg, G.sx(LB.w), G.sy(0) - 44, 'error 0', { fill: Plot.C.pred[2], fs: 22 });
    },
    notes: {
      objective: 'Create the need for a measurement of steepness.',
      explain: `Say: "This is Chapter 17's error curve — same thing as the loss curve — with the bias fixed at ${E.lossB}, so only the weight w changes." Point at the axes: along = weight w, up = error L. Point at the purple dot: Ravi's current guess, price = ${LW.w} × size + ${E.lossB}, error ${LW.L}. Point at the green dot: the best weight w = ${LB.w}, error 0 (his sales follow 2 × size + 10 exactly). Step 1: which direction? Step 2: how far? Step 3: one number answers both.`,
      why: 'A computer cannot look at the picture. It can only work out L at numbers it chooses. We need arithmetic that tells it "downhill is to the right, and the ground is steep here".',
      math: 'L(w) = (1/5) Σ (w·xᵢ + 10 − yᵢ)². Because yᵢ = 2xᵢ + 10, each error is (w − 2)xᵢ, so L = (w − 2)² · (1/5)Σxᵢ² = (w − 2)² · 1375/5 = 275(w − 2)². (Derived on screen in Chapter 19.)',
      ask: 'Looking at the picture, which way should Ravi move? How would a computer know, without the picture?',
      expect: 'Right, towards w = 2. A computer would have to compare error values at nearby w — that comparison is the slope.',
      mistakes: 'Thinking the height (275) tells the direction. It does not: two points can have the same height and need opposite moves (slide 12).',
      next: 'Before we measure the tilt: where does the error 275 come from?',
    },
  });

  /* 3b ─ where the height 275 comes from (Layout B: table + working) — added later, so its id is c18-16 */
  const WK = E.worked, W1 = WK[1];
  Deck.slide({
    id: 'c18-16', type: 'numerical-example', scene: 'Scene 1', title: `Where Ravi’s error ${W1.L} comes from`,
    subtitle: `His guess price = ${W1.w} × size + ${E.lossB}, checked against his five sales (Chapter 15’s mean squared error).`,
    objective: 'Recompute one height of the error curve (the MSE at w = 1, b = 10) so every number on the curve has a visible source.',
    concepts: ['Understanding change'],
    read: `Last slide, Ravi stood at w = ${W1.w} with error ${W1.L}. Here is where that number comes from, the Chapter 15 way. Each row is one sale: his guess ${W1.w} × size + ${E.lossB}, the miss (price − guess), and the miss squared. Average the five squares: ${W1.sum} ÷ 5 = ${W1.L}. <b>Every point of the error curve is one calculation like this</b>, done with a different w: w = ${WK[0].w} gives ${WK[0].L}, w = ${WK[2].w} gives ${WK[2].L}. Next: how to measure which way the curve tilts.`,
    html: `
    <div class="row" style="gap:64px;align-items:center">
      <div style="flex:1.05">
        <table class="data" style="width:100%">
          <tr><th>Size \\(\\cx{x}\\)</th><th>Price \\(\\ct{y}\\)</th><th>Guess \\(\\cy{\\hat y}\\)</th><th>Miss \\(\\cl{r}\\)</th><th>Miss²</th></tr>
          ${W1.rows.map((r) => `<tr><td class="c-input">${r.x}</td><td class="c-target">${r.y}</td><td class="c-pred">${r.yhat}</td><td class="c-loss">${r.miss}</td><td class="b">${r.sq}</td></tr>`).join('')}
        </table>
        <p class="small muted" style="margin-top:12px">Guess = ${W1.w} × size + ${E.lossB}. Miss = price − guess.</p>
      </div>
      <div class="col">
        <div class="label" data-step="1">Average of the squared misses</div>
        <div class="math-md" data-step="1">\\[ \\frac{${W1.rows.map((r) => r.sq).join(' + ')}}{5} = \\frac{${W1.sum}}{5} = \\cl{${W1.L}} \\]</div>
        <div class="statement" data-step="2" style="margin-top:30px">Same recipe, other weights:<br>${[WK[0], WK[2], WK[3]].map((o) => `w = ${o.w} → error <span class="c-loss">${o.L}</span>`).join('<br>')}</div>
        <p class="small muted" data-step="2" style="margin-top:14px">Each is one point of the red error curve.</p>
      </div>
    </div>`,
    notes: {
      objective: 'No number without a source: the height 275 is an MSE the learner can redo.',
      explain: `Point at the table, one row at a time: size, price, Ravi's guess ${W1.w} × size + ${E.lossB}, the miss price − guess, the miss squared. Step 1: add the squares, ${W1.rows.map((r) => r.sq).join(' + ')} = ${W1.sum}, divide by 5 sales → ${W1.L}. Step 2: the same recipe at w = ${WK[0].w}, ${WK[2].w}, ${WK[3].w} gives ${WK[0].L}, ${WK[2].L}, ${WK[3].L} — the dots we will use on the error curve later in this chapter.`,
      why: 'Learners must trust the heights of the curve before they measure its tilt. This is exactly the MSE of Chapter 15; nothing new.',
      math: `w = ${WK[0].w}: misses ${WK[0].rows.map((r) => S.fmt(r.miss)).join(', ')}, squares sum ${WK[0].sum}, ÷ 5 = ${WK[0].L}. w = ${WK[2].w}: every miss 0, error 0. w = ${WK[3].w}: misses ${WK[3].rows.map((r) => S.fmt(r.miss)).join(', ')}, squares sum ${WK[3].sum}, ÷ 5 = ${WK[3].L}.`,
      ask: `Why is the error at w = ${WK[3].w} the same as at w = ${W1.w}?`,
      expect: `The misses are the same size, only negative (${WK[3].rows.map((r) => S.fmt(r.miss)).join(', ')}); squaring removes the sign.`,
      mistakes: 'Forgetting to square, or dividing by 4 instead of the number of sales (5).',
      next: 'Now the tilt. Start with something simpler than a curve: Ravi\'s straight price line.',
    },
  });

  /* 4 ─ understanding change (Layout A, open composition) */
  Deck.slide(T.concept({
    title: 'Change in output for each unit of input',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: `change in price: ${B.price} − ${A.price}`, val: `${B.price - A.price}`, c: 't' },
        { lbl: `change in size: ${B.size} − ${A.size}`, val: `${B.size - A.size}`, c: 'x', step: 1 },
        { lbl: 'price per 1 unit of size', val: S.fmt(E.lineSlope), c: 'w', step: 2 },
      ],
      ops: ['÷', '='],
      name: `A: size ${A.size}, ₹${A.price} lakh · B: size ${B.size}, ₹${B.price} lakh<br><span class="small muted">size in hundreds of sq. ft.</span>`,
    })}</div>`,
    takeaway: 'Slope = how much the output (price) changes for each 1 unit of the input (size).', takeawayStep: 3,
    spec: {
      id: 'c18-04', objective: 'Describe slope as the change in output per unit change in input.',
      subtitle: 'To measure a tilt, start with something simpler than a curve: two of Ravi’s sales, on his straight price line.',
      concepts: ['Understanding change'],
      read: `To learn to measure a tilt, we first use a straight line. Two of Ravi’s sales: sale A, size ${A.size}, sold for ₹${A.price} lakh; sale B, size ${B.size}, for ₹${B.price} lakh. Read the three numbers left to right: the price went up by ${B.price} − ${A.price} = ${B.price - A.price}, the size by ${B.size} − ${A.size} = ${B.size - A.size}. Divide: <b>₹${S.fmt(E.lineSlope)} lakh more for each 1 unit of size</b>. That “change in output per unit of input” is the <b>slope</b>. Next, the same on a graph.`,
      notes: {
        objective: 'Meaning before formula.',
        explain: `Say: "Before we measure the tilt of a curve, we practise on a straight line." Point at the caption: sale A (size ${A.size}, ₹${A.price} lakh) and sale B (size ${B.size}, ₹${B.price} lakh). Step 0: the change in price, ${B.price} − ${A.price} = ${B.price - A.price} (the small label shows the subtraction). Step 1: divide by the change in size, ${B.size} − ${A.size} = ${B.size - A.size}. Step 2: ${S.fmt(E.lineSlope)} lakh per unit of size. Step 3: the definition in words.`,
        why: 'Every learning rule in this course asks one question: if I nudge this number, how much does the error change? That is a "change per unit" question.',
        math: `Units matter: the slope here is ₹${S.fmt(E.lineSlope)} lakh per ${H.feature.unit} — exactly the weight w = ${H.trueRule.w} of Ravi's rule.`,
        ask: 'If size grows by 1 unit (100 sq. ft.), how much does price grow? By 3 units?',
        expect: `₹${S.fmt(E.lineSlope)} lakh and ₹${S.fmt(3 * E.lineSlope)} lakh: on a straight line the change per unit is the same everywhere.`,
        mistakes: `Dividing the other way round (size change ÷ price change = ${S.fmt((B.size - A.size) / (B.price - A.price))}). Output change goes on top.`,
        next: 'Draw it.',
      },
    },
  }));

  /* 5 ─ rise over run on the house line (Layout B: graph + reading) */
  Deck.slide({
    id: 'c18-05', type: 'graph-exploration', scene: 'Scene 2', title: 'Rise over run on Ravi’s price line',
    subtitle: 'The same two sales, A and B, now as points on Ravi’s price line. Dashed: the run. Orange: the rise.',
    objective: 'Read the run and the rise between two points of a line on a graph.',
    concepts: ['Rise over run', 'Slope of a straight line'],
    read: `Now the same two sales as points on a graph: A = (${A.size}, ${A.price}) and B = (${B.size}, ${B.price}), both on Ravi’s green price line. The dashed line is the <b>run</b>: how far we move along, ${B.size} − ${A.size} = ${B.size - A.size}. The orange line is the <b>rise</b>: how much the price changes, ${B.price} − ${A.price} = ${B.price - A.price} — the change, not the height of B. <b>Slope = rise ÷ run = ${S.fmt(E.lineSlope)}</b>, the same number as before. Next, a formula that works for any two points.`,
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 780 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b>Run</b>: how far along. \\(${B.size} - ${A.size} = ${B.size - A.size}\\)</p>
        <p class="lead" data-step="2"><b class="c-grad">Rise</b>: how much up. \\(${B.price} - ${A.price} = ${B.price - A.price}\\)</p>
        <div class="statement" data-step="3" style="margin-top:36px">Slope = rise ÷ run = <span class="c-weight">${S.fmt(E.lineSlope)}</span></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = houseGraph(svg, [100, 20, 640, 440]);
      G.line(H.trueRule.w, H.trueRule.b, { stroke: Plot.C.pred[0], 'stroke-width': 3, opacity: 0.55 });
      const xl = H.plot.x[1] - 4;
      P4.text(svg, G.sx(xl), G.sy(H.trueRule.w * xl + H.trueRule.b) + 40, 'price line', { anchor: 'end', fill: Plot.C.pred[2], fs: 22 });
      const run = Plot.el('g', {}, G.over), rise = Plot.el('g', {}, G.over);
      P4.seg(G, A.size, A.price, B.size, A.price, Plot.C.op[0], { dash: '9 7', parent: run });
      P4.text(run, G.sx((A.size + B.size) / 2), G.sy(A.price) + 34, `run = ${B.size - A.size}`, { fill: Plot.C.op[2] });
      P4.seg(G, B.size, A.price, B.size, B.price, Plot.C.grad[0], { parent: rise });
      P4.text(rise, G.sx(B.size) + 16, G.sy((A.price + B.price) / 2) + 8, `rise = ${B.price - A.price}`, { anchor: 'start', fill: Plot.C.grad[2] });
      [A, B].forEach((p, i) => { Plot.target(G, p.size, p.price, G.over, 11); P4.text(svg, G.sx(p.size) - 14, G.sy(p.price) - 18, `${i ? 'B' : 'A'} (${p.size}, ${p.price})`, { anchor: 'end', fs: 22 }); });
      ctx.onStep((s) => { run.style.opacity = s >= 1 ? 1 : 0; rise.style.opacity = s >= 2 ? 1 : 0; });
      if (ctx.print) { run.style.opacity = 1; rise.style.opacity = 1; }
    },
    notes: {
      objective: 'Rise and run as two measurable legs of a right-angled triangle.',
      explain: 'Point at A and B: the two sales from the last slide. Step 1: trace the dashed run with your finger, from A straight across. Step 2: trace the orange rise, straight up to B. (From now on the rise is always orange.) Step 3: divide.',
      math: `Run = ${B.size} − ${A.size} = ${B.size - A.size}; rise = ${B.price} − ${A.price} = ${B.price - A.price}. Slope = rise ÷ run = ${S.fmt(E.lineSlope)}.`,
      ask: 'Would the sales (10, 30) and (25, 60) give the same slope?',
      expect: 'Rise 30, run 15 → 2. Yes: a straight line has one slope, whichever two points you pick.',
      whiteboard: 'Draw the line, mark two points, draw the triangle, label rise and run, divide.',
      mistakes: `Reading the rise as the height of B (${B.price}) instead of the change (${B.price - A.price}).`,
      next: 'The same calculation, written as a formula.',
    },
  });

  /* 6 ─ the formula (Layout C walkthrough) */
  Deck.slide(T.derive({
    title: 'The slope formula',
    intro: 'The last slide’s sum, written once so it works for any two points.',
    rows: [
      { lhs: 'm', rhs: '\\dfrac{\\text{rise}}{\\text{run}} = \\dfrac{y_2 - y_1}{x_2 - x_1}', why: 'm: the usual letter for a slope. (x₁, y₁) = first point, (x₂, y₂) = second point' },
      { lhs: '', rhs: `\\dfrac{${B.price} - ${A.price}}{${B.size} - ${A.size}}`, why: `point 1 = A (${A.size}, ${A.price}), point 2 = B (${B.size}, ${B.price})` },
      { lhs: '', rhs: `\\dfrac{${B.price - A.price}}{${B.size - A.size}}`, why: `subtract: rise ${B.price - A.price}, run ${B.size - A.size}` },
      { lhs: '', rhs: `\\cw{${S.fmt(E.lineSlope)}}`, why: `₹ lakh per ${H.feature.unit}` },
    ],
    result: `Ravi’s rule: price = ${H.trueRule.w} × size + ${H.trueRule.b}. The ${H.trueRule.w} in front of size is the slope: the weight w.`,
    spec: {
      id: 'c18-06', objective: 'Compute a slope with m = (y₂ − y₁)/(x₂ − x₁).',
      concepts: ['Rise over run', 'Slope of a straight line'],
      read: `The last slide’s sums, written once for any two points. <b>m</b> is the usual letter for a slope. The small 1 and 2 just mean “first point” and “second point”, so \\(y_2 - y_1\\) is the rise and \\(x_2 - x_1\\) the run. Put in A and B, subtract, divide: m = ${S.fmt(E.lineSlope)}. Ravi’s rule is price = ${H.trueRule.w} × size + ${H.trueRule.b}, and the ${H.trueRule.w} in front of size is this slope: <b>on a straight line, the slope is the weight w</b>. Next: what the sign of m tells us.`,
      notes: {
        objective: 'General formula → substitution → intermediate → result.',
        prereq: 'Subtraction and division with negative numbers.',
        explain: 'One line per click. Point at the subscripts: "1 means first point, 2 means second point — nothing more." The final value is purple because, for the line ŷ = wx + b, the slope is the weight w.',
        math: `The order of the points does not matter as long as top and bottom use the same order: (${A.price} − ${B.price}) ÷ (${A.size} − ${B.size}) = (${A.price - B.price}) ÷ (${A.size - B.size}) = ${S.fmt(E.lineSlope)}.`,
        ask: 'Why can we not use A twice, as both point 1 and point 2?',
        expect: 'The run would be 0, and we cannot divide by 0.',
        mistakes: `Mixing orders: (${B.price} − ${A.price}) ÷ (${A.size} − ${B.size}) = ${S.fmt(-E.lineSlope)} is wrong. Two points with the same x have no slope (the run is zero).`,
        next: 'The sign of a slope.',
      },
    },
  }));

  /* 7 ─ sign of the slope (Layout A: three small graphs) */
  const SIGNS = [{ m: 2, c: 10, h: 'Positive', d: 'uphill to the right' }, { m: -2, c: 60, h: 'Negative', d: 'downhill to the right' }, { m: 0, c: 35, h: 'Zero', d: 'flat' }];
  const RUN7 = [8, 18], R7 = RUN7[1] - RUN7[0];              // where each small graph's run starts and ends; its length
  Deck.slide({
    id: 'c18-07', type: 'concept', title: 'The sign says which way the line heads',
    subtitle: `Our slope ${S.fmt(E.lineSlope)} went uphill. Slopes can also go down, or stay flat. Dashed: a run of ${R7}; orange: the rise.`,
    objective: 'Classify a slope as positive, negative or zero and relate the sign to direction.',
    concepts: ['Positive, negative and zero slope'],
    read: `Our slope, ${S.fmt(E.lineSlope)}, was positive. Slopes can also be negative or zero. Each graph shows a line, a dashed run of ${R7} to the right, and the orange rise. Left: the line climbs ${SIGNS[0].m * R7}, so m = ${SIGNS[0].m}: <b>positive means uphill</b>. Middle: it drops ${-SIGNS[1].m * R7}, so m = ${S.fmt(SIGNS[1].m)}: <b>negative means downhill</b>. Right: no change, m = 0: <b>flat</b>. Always read left to right. For Ravi this gives the direction: where his error curve slopes down, <b>making w bigger lowers the error</b>. Next: the size of a slope.`,
    html: `
    <div class="row" style="gap:40px">
      ${SIGNS.map((s, i) => `<div class="col" style="text-align:center" ${i ? `data-step="${i}"` : ''}><svg viewBox="0 0 440 370" style="width:100%"></svg>
        <div style="font-size:36px;font-weight:700;color:var(--navy)">${s.h}: \\(m = ${s.m < 0 ? '-' : ''}${Math.abs(s.m)}\\)</div>
        <div class="small muted">${s.d}</div></div>`).join('')}
    </div>
    <div class="takeaway" data-step="3">For Ravi: negative slope → make w bigger, and the error goes down.</div>`,
    mount(body) {
      body.querySelectorAll('svg').forEach((svg, i) => {
        const s = SIGNS[i];
        const G = Plot.graph(svg, { x: [0, 25], y: [0, 70], box: [80, 16, 340, 260], xticks: [0, 10, 20], yticks: [0, 35, 70], xlabel: 'input x', ylabel: 'output y', fs: 22 });
        G.line(s.m, s.c, { stroke: Plot.C.navy[0], 'stroke-width': 5 });
        const [xa, xb] = RUN7, y1 = s.m * xa + s.c, y2 = s.m * xb + s.c, rise = y2 - y1;
        P4.seg(G, xa, y1, xb, y1, Plot.C.op[0], { dash: '7 6', w: 3 });
        if (s.m) P4.seg(G, xb, y1, xb, y2, Plot.C.grad[0], { w: 4 });
        P4.text(G.over, G.sx((xa + xb) / 2), G.sy(y1) + (s.m > 0 ? 30 : s.m < 0 ? -12 : 34), `run ${xb - xa}`, { fill: Plot.C.op[2], fs: 20 });
        if (s.m) P4.text(G.over, G.sx(xb) + 10, G.sy((y1 + y2) / 2) + 7, `rise ${sg(rise)}`, { anchor: 'start', fill: Plot.C.grad[2], fs: 20 });
        else P4.text(G.over, G.sx((xa + xb) / 2), G.sy(y1) - 14, 'rise 0', { fill: Plot.C.grad[2], fs: 20 });
      });
    },
    notes: {
      objective: 'Sign = direction.',
      explain: `Three lines, each with a dashed run of ${R7}. Left: rise ${sg(SIGNS[0].m * R7)} → slope ${sg(SIGNS[0].m)}. Middle (step 1): rise ${sg(SIGNS[1].m * R7)} → slope ${sg(SIGNS[1].m)}. Right (step 2): rise 0 → slope 0. Step 3 links it to learning: move your hand left to right along each line and say "up", "down", "level".`,
      why: 'On an error curve, a negative slope means the error falls as w increases — so increase w. A positive slope means decrease w. Zero means we may be at the bottom.',
      math: 'Read left to right: positive m — y increases with x; negative m — y decreases; m = 0 — y does not change.',
      ask: `Ravi stands at w = ${LW.w} on his error curve (slide 3). Is the slope there positive or negative?`,
      expect: `Negative: the curve falls towards w = ${LB.w}. So he should move right.`,
      mistakes: 'Reading the line right-to-left, which flips the sign. Convention: always read graphs left to right (increasing x).',
      next: 'Same sign, different steepness.',
    },
  });

  /* 8 ─ steepness (Layout A): three uphill lines and one downhill, each with its "one step right" triangle */
  const STEEP = [
    { m: 0.5, c: 0, col: 'input', at: 6 },
    { m: 2, c: 0, col: 'weight', at: 4 },
    { m: 5, c: 0, col: 'grad', at: 2.5 },
    { m: -5, c: 50, col: 'grad', at: 7.5, dash: '12 8' },
  ];
  Deck.slide({
    id: 'c18-08', type: 'concept', title: 'The size says how steep',
    subtitle: 'The sign gave the direction. Now steepness: each small triangle is one step of 1 to the right.',
    objective: 'Relate the magnitude of the slope to steepness.',
    concepts: ['Steepness'],
    read: `The sign gives the direction; now the <b>steepness</b>. Each coloured line has a small triangle: one step of 1 to the right, then up (or down) by m. The blue line (m = ${S.fmt(STEEP[0].m)}) rises gently, purple (m = ${STEEP[1].m}) faster, orange (m = ${STEEP[2].m}) steeply. The dashed orange line, m = ${S.fmt(STEEP[3].m)}, falls ${-STEEP[3].m} per step: just as steep as m = ${STEEP[2].m}, only downhill. So steepness is the slope <b>without its sign</b>, written |m|. Next, rise over run on Ravi’s error curve.`,
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">One step to the right, and the line goes up by \\(m\\).</p>
        <p class="lead" data-step="2">Bigger \\(m\\): steeper line.</p>
        <p class="lead" data-step="3">\\(m = -5\\): just as steep as \\(m = 5\\), but going down.</p>
        <div class="statement" data-step="4" style="margin-top:30px">Steepness = the slope without its sign, written \\(|m|\\):<br>\\(|{-5}| = |5| = 5\\).</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 10], y: [0, 20], box: [80, 30, 560, 410], xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 5, 10, 15, 20], xlabel: 'input x', ylabel: 'output y', fs: 24 });
      const gs = STEEP.map((s) => {
        const g = Plot.el('g', {}, G.over), col = Plot.C[s.col];
        G.line(s.m, s.c, { stroke: col[0], 'stroke-width': 5, 'stroke-dasharray': s.dash || null, 'clip-path': G.plot.getAttribute('clip-path') }, g);
        const x1 = s.at, y1 = s.m * x1 + s.c, y2 = s.m * (x1 + 1) + s.c;
        P4.seg(G, x1, y1, x1 + 1, y1, Plot.C.op[0], { dash: '6 5', w: 3, parent: g });
        P4.seg(G, x1 + 1, y1, x1 + 1, y2, col[0], { w: 4, parent: g });
        const lab = s.m > 0 ? `up ${S.fmt(s.m)}` : `down ${S.fmt(-s.m)}`;
        if (Math.abs(s.m) < 1) P4.text(g, G.sx(x1 + 0.5), G.sy(y1) + 32, lab, { fill: col[2], fs: 22 });   // too small to label beside
        else P4.text(g, G.sx(x1 + 1) + 12, G.sy((y1 + y2) / 2) + 8, lab, { anchor: 'start', fill: col[2], fs: 22 });
        // line name at the point where it leaves the frame
        const xe = s.m > 0 ? Math.min(10, (20 - s.c) / s.m) : (0 - s.c) / s.m, ye = s.m * xe + s.c;
        P4.text(g, G.sx(xe) + (s.m < 0 ? 12 : 14), G.sy(ye) + (s.m < 0 ? -14 : xe < 10 ? 26 : 8), `m = ${S.fmt(s.m)}`, { anchor: 'start', fill: col[2] });
        return g;
      });
      ctx.onStep((k) => gs.forEach((g, i) => { g.style.opacity = ctx.print || k >= i ? 1 : 0; }));
    },
    notes: {
      objective: 'Magnitude = steepness; sign = direction.',
      explain: 'Step 0: the blue line m = 0.5 — point at its tiny triangle: one step right, up 0.5. Step 1: purple m = 2 (up 2). Step 2: orange m = 5 (up 5), the steepest so far. Step 3: the dashed orange line m = −5 goes DOWN 5 per step — same colour as m = 5 because it is exactly as steep, mirrored. Step 4: steepness is the slope with its sign removed, written |m| (read "the size of m").',
      why: 'On a smooth error curve the ground is usually steep far from the bottom and nearly flat close to it (slide 10 shows this on Ravi\'s curve). Later, gradient descent takes bigger steps where it is steep.',
      math: '|m| is the size of m, the same bars used for the size of a miss |r| in Chapter 14: |−5| = 5, |5| = 5, |0.5| = 0.5. Steepness = |m|; direction = sign of m.',
      ask: 'Which is steeper, a slope of −3 or +2?',
      expect: '−3, because |−3| = 3 is bigger than |2| = 2.',
      mistakes: 'Thinking −3 is "less steep" than 2 because −3 < 2. Compare sizes, not signed values.',
      next: 'Now apply rise over run to Ravi\'s error curve.',
    },
  });

  /* 9 ─ slope on the error curve (Layout B: table + graph) */
  const CH3 = CH.slice(0, 3);
  Deck.slide({
    id: 'c18-09', type: 'numerical-example', scene: 'Scene 3', title: 'Rise over run on the error curve',
    subtitle: 'Back to Ravi’s error curve, same rise ÷ run. Now along = the weight w, up = the error L.',
    objective: 'Compute the slope between two points of the error curve.',
    concepts: ['Slope of a curve', 'Rise over run'],
    read: `Now the same rise ÷ run on Ravi’s error curve. The graph is different: along is the weight w, up is the error L. The red dots are the errors worked out on slide 4. From w = ${CH3[0].a.w} to ${CH3[0].b.w} the error drops ${CH3[0].a.L} → ${CH3[0].b.L}: rise ${S.fmt(CH3[0].rise)}, run ${CH3[0].run}, slope ${S.fmt(CH3[0].slope)}. Then ${S.fmt(CH3[1].slope)}, then ${sg(CH3[2].slope)}. <b>On a curve the slope changes from place to place</b>: steep far from the bottom, gentler near it. So which two points should Ravi use?`,
    html: `
    <div class="row" style="gap:48px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 780 560" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%">
          <tr><th>\\(\\cw{w}\\): from → to</th><th>Rise: change in error \\(\\cl{L}\\)</th><th>Run</th><th>Slope</th></tr>
          ${CH3.map((c, i) => `<tr data-step="${i + 1}"><td class="c-weight">${c.a.w} → ${c.b.w}</td><td>${S.fmt(c.b.L)} − ${S.fmt(c.a.L)} = <b>${S.fmt(c.rise)}</b></td><td>${S.fmt(c.run)}</td><td class="b c-grad">${sg(c.slope)}</td></tr>`).join('')}
        </table>
        <p class="small muted" style="margin-top:12px">Red dots: the error at w = ${LA.map((p) => p.w).join(', ')}, worked out on slide 4.</p>
        <div class="statement" data-step="4" style="margin-top:28px">The slope changes: steep downhill far from the bottom, gentler near it, uphill past it.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = errGraph(svg, [130, 60, 620, 420]);
      Plot.legend(svg, 140, 22, [{ kind: 'line', color: Plot.C.grad[0], dash: '10 7', label: 'straight line joining two dots: its slope = rise ÷ run' }], 22);
      LA.forEach((p) => P4.dot(G, p.w, p.L, Plot.C.loss[0], 8, G.over));
      const gs = CH3.map((c) => {
        const g = Plot.el('g', {}, G.over);
        P4.seg(G, c.a.w, c.a.L, c.b.w, c.b.L, Plot.C.grad[0], { w: 4, dash: '10 7', parent: g });
        return g;
      });
      LA.forEach((p) => P4.text(svg, G.sx(p.w) + (p.w === 0 || p.w === 3 ? 18 : p.w === 1 ? -18 : 0), G.sy(p.L) + (p.L > 1000 ? 8 : p.L ? 6 : -18), S.fmt(p.L), { anchor: p.w === 0 || p.w === 3 ? 'start' : p.w === 1 ? 'end' : 'middle', fill: Plot.C.loss[2], fs: 22 }));
      ctx.onStep((s) => gs.forEach((g, i) => { g.style.opacity = ctx.print || s >= i + 1 ? 1 : 0; }));
    },
    notes: {
      objective: 'Transfer rise over run from a line to the error curve.',
      explain: `Say: "Same formula; only the names change — w goes along, the error L goes up. This is NOT the house graph any more." The red dots are the errors at w = ${LA.map((p) => p.w).join(', ')}: ${LA.map((p) => S.fmt(p.L)).join(', ')} (worked on slide 4). Each click adds one table row and draws its dashed orange joining line on the graph; point at the line, then at the row's subtraction. Step 4: steep far from the bottom, gentle near it — this is the first hint for "big step or small step" from slide 3.`,
      math: CH3.map((c) => `w ${c.a.w} → ${c.b.w}: rise ${S.fmt(c.b.L)} − ${S.fmt(c.a.L)} = ${S.fmt(c.rise)}, run ${c.run}, slope ${S.fmt(c.slope)}.`).join(' ') + ' Units: error (₹ lakh)² per unit of w.',
      ask: 'Between which two points is the curve steepest? Where is it uphill?',
      expect: `Steepest from w = ${CH3[0].a.w} to ${CH3[0].b.w} (size ${S.fmt(Math.abs(CH3[0].slope))}); uphill from ${CH3[2].a.w} to ${CH3[2].b.w}.`,
      whiteboard: 'Make the table; ask the class to compute the third row themselves before revealing it.',
      mistakes: `Using the error values as the slope. ${S.fmt(LW.L)} is a height; ${S.fmt(CH3[1].slope)} is a change per unit of w.`,
      next: 'So which two points? Try two far-apart ones.',
    },
  });

  /* 10 ─ a straight-line slope hides the curve (Layout B) */
  const C13 = CH[3];
  Deck.slide({
    id: 'c18-10', type: 'graph-exploration', title: 'Two far-apart points can hide the shape',
    subtitle: `Same error curve. Two far-apart dots: Ravi’s spot w = ${C13.a.w}, and w = ${C13.b.w}, where the error is also ${C13.b.L}.`,
    objective: 'Recognise that the slope between two points of a curve is only an average.',
    concepts: ['Slope of a curve'],
    read: [`The last slide raised a question: which two points should Ravi use? Try a far-apart pair: Ravi’s spot w = ${C13.a.w}, and w = ${C13.b.w}. Both have error ${C13.a.L}, so the rise is ${S.fmt(C13.rise)} and the slope between them is ${S.fmt(C13.rise)} ÷ ${S.fmt(C13.run)} = ${S.fmt(C13.slope)}: the dashed orange line is flat. Does “${S.fmt(C13.slope)}” mean the ground is flat there?`,
      `No. The arrows show what the curve itself does: at w = ${C13.a.w} it is <b>falling</b>, at w = ${C13.b.w} it is <b>rising</b>. The fall and the rise cancel out. So two far-apart points give only an <b>average</b> slope, and an average can hide the shape of the curve.`,
      `Two far-apart points gave a slope of ${S.fmt(C13.slope)}, yet the curve is falling at w = ${C13.a.w} and rising at w = ${C13.b.w}: an <b>average</b> slope hides the shape. To choose his step, <b>Ravi needs the slope at one point — where he stands</b>, not an average over a stretch. Next, try this yourself in the explorer.`],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.15"><svg viewBox="0 0 780 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="label">Slope between the two points</div>
        <div class="math-md">\\[ \\frac{${C13.b.L} - ${C13.a.L}}{${C13.b.w} - ${C13.a.w}} = \\frac{${S.fmt(C13.rise)}}{${S.fmt(C13.run)}} = \\cg{${S.fmt(C13.slope)}} \\]</div>
        <p class="lead" data-step="1">“${S.fmt(C13.slope)}” says flat. But at \\(w = ${C13.a.w}\\) the curve is <b>falling</b>, and at \\(w = ${C13.b.w}\\) it is <b>rising</b>.</p>
        <div class="statement" data-step="2" style="margin-top:30px">We need the slope <b>at one point</b>: where Ravi stands.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = errGraph(svg, [130, 20, 620, 440]);
      P4.seg(G, C13.a.w, C13.a.L, C13.b.w, C13.b.L, Plot.C.grad[0], { w: 4, dash: '10 7', parent: G.over });
      [C13.a, C13.b].forEach((p) => P4.dot(G, p.w, p.L, Plot.C.loss[0], 10, G.over));
      P4.text(svg, G.sx((C13.a.w + C13.b.w) / 2), G.sy(C13.a.L) - 18, `slope between them: ${S.fmt(C13.slope)}`, { fill: Plot.C.grad[2], fs: 22 });
      // step 1: what the curve really does at each point (short tangent arrows, slope from data: E.pointSlopes)
      const tg = Plot.el('g', {}, G.over), d = 0.3;
      [[C13.a, 'falling here', -1, PS[0].slope], [C13.b, 'rising here', 1, PS[1].slope]].forEach(([p, t, side, m]) => {
        const x1 = p.w - d, x2 = p.w + d, y1 = p.L - m * d, y2 = p.L + m * d;
        // draw in screen space, shifted just outside the bowl (below the curve) so the arrow sits beside it
        let X1 = G.sx(x1), Y1 = G.sy(y1), X2 = G.sx(x2), Y2 = G.sy(y2);
        const len = Math.hypot(X2 - X1, Y2 - Y1); let nx = -(Y2 - Y1) / len, ny = (X2 - X1) / len;
        if (ny < 0) { nx = -nx; ny = -ny; }
        const off = 30; X1 += nx * off; Y1 += ny * off; X2 += nx * off; Y2 += ny * off;
        Plot.el('line', { x1: X1, y1: Y1, x2: X2, y2: Y2, stroke: Plot.C.navy[0], 'stroke-width': 4, 'stroke-linecap': 'round' }, tg);
        const ang = Math.atan2(Y2 - Y1, X2 - X1), k = 18;
        Plot.el('path', { d: `M${X2},${Y2} L${X2 - k * Math.cos(ang - 0.45)},${Y2 - k * Math.sin(ang - 0.45)} L${X2 - k * Math.cos(ang + 0.45)},${Y2 - k * Math.sin(ang + 0.45)}Z`, fill: Plot.C.navy[0] }, tg);
        const mx = (X1 + X2) / 2 + nx * 44, my = (Y1 + Y2) / 2 + ny * 44;
        P4.text(tg, mx, my + 8, t, { fill: Plot.C.navy[0], fs: 22, anchor: side < 0 ? 'end' : 'start' });
      });
      ctx.onStep((k) => { tg.style.opacity = k >= 1 ? 1 : 0; });
    },
    notes: {
      objective: 'Motivate the derivative (Chapter 19).',
      explain: `Point at the two red dots: both at error ${C13.a.L}. The dashed orange line joining them is flat: rise ${S.fmt(C13.rise)}, slope ${S.fmt(C13.slope)} (mathematicians call this joining line a chord; no need to use the word). Step 1: point at the arrows — the curve itself is falling steeply at w = ${C13.a.w} (slope ${S.fmt(PS[0].slope)}) and rising steeply at w = ${C13.b.w} (slope ${sg(PS[1].slope)}). The fall and the rise cancel in the average. Step 2: the need.`,
      why: 'The two-point slope is the AVERAGE rate of change over the stretch between the points. On a curve it can mislead. To decide where to step, Ravi needs the slope right where he stands.',
      math: 'Average rate of change = (L(w₂) − L(w₁)) ÷ (w₂ − w₁). Chapter 19 shrinks the run towards 0 to get the slope at one point: the derivative.',
      ask: `How could we get a better answer for the slope at w = ${C13.a.w}?`,
      expect: `Pick the second point much closer to w = ${C13.a.w}. Exactly the idea of Chapter 19.`,
      mistakes: 'Concluding "slope 0, so we are at the bottom". Ravi at w = 1 is NOT at the bottom; the 0 is an average of a fall and a rise.',
      next: 'Try it: the slope explorer.',
    },
  });

  /* 11 ─ slope explorer (Layout D experiment) */
  const CURVES = {
    line: { name: 'Ravi’s price line', f: (x) => H.trueRule.w * x + H.trueRule.b, x: [0, 30], y: [0, 70], xt: H.plot.xticks, yt: H.plot.yticks, xl: `size x (${H.feature.unit})`, yl: `price y (${H.target.unit})`, p: { min: 0, max: 30, step: 1, a: 5, b: 15, dec: 2 }, col: 'weight' },
    loss: { name: `Error curve (b = ${E.lossB})`, f: (w) => P4.mse(w, E.lossB), x: [-0.5, 4.5], y: [0, 1200], xt: [0, 1, 2, 3, 4], yt: [0, 300, 600, 900, 1200], xl: 'weight w', yl: 'error L', p: { min: -0.5, max: 4.5, step: 0.1, a: 1, b: 2, dec: 2 }, col: 'grad' },
  };
  Deck.slide({
    id: 'c18-11', type: 'interactive-calculator', tag: 'Try it', title: 'Slope explorer',
    subtitle: `Try: error curve, first point ${LW.w}, then type ${CL.map((c) => c.w2).join(', ')} as the second point. Watch the slope.`,
    objective: 'Explore how the slope between two points depends on where they are on a line and on a curve.',
    concepts: ['Rise over run', 'Slope of a straight line', 'Slope of a curve'],
    read: `Now you measure. Move the two points with the sliders or type values in the boxes; the card shows rise ÷ run with its working. On the price line, put the points anywhere: the slope stays ${S.fmt(E.lineSlope)}. On the error curve, keep the first point at ${LW.w} and bring the second closer: ${CL.map((c) => c.w2).join(', ')}. The slope goes ${CL.map((c) => S.fmt(c.slope)).join(', ')}. <b>It settles towards one number</b>: the slope at w = ${LW.w} itself, the subject of Chapter 19.`,
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.12"><svg viewBox="0 0 780 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:20px 26px">
        <div class="btns no-print" style="margin-bottom:8px"><button class="btn" data-curve="line">Price line</button><button class="btn" data-curve="loss">Error curve</button></div>
        <div class="calc"></div>
        <div class="io-out" style="margin-top:12px"><div class="label">Slope = rise ÷ run</div><div class="mth" style="font-size:34px;min-height:96px"></div></div>
        <div class="row" style="gap:16px;justify-content:space-between;align-items:center;margin-top:10px"><p class="note msg" style="margin:0"></p><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.curve = st.curve || 'loss';
      const svg = body.querySelector('svg'), host = body.querySelector('.calc');
      let api = null;
      const build = () => {
        const c = CURVES[st.curve];
        svg.innerHTML = ''; host.innerHTML = '';
        body.querySelectorAll('[data-curve]').forEach((b) => b.classList.toggle('primary', b.dataset.curve === st.curve));
        const G = Plot.graph(svg, { x: c.x, y: c.y, box: [130, 60, 620, 420], xticks: c.xt, yticks: c.yt, xlabel: c.xl, ylabel: c.yl, fs: 24 });
        Plot.legend(svg, 140, 22, [{ color: Plot.C.op[0], dash: '8 6', label: 'run' }, { color: Plot.C.grad[0], label: 'rise' }, { color: Plot.C.navy[0], label: 'joins the two points' }], 22);
        G.curve(c.f, { stroke: st.curve === 'loss' ? Plot.C.loss[0] : Plot.C.pred[0], 'stroke-width': 4 });
        const lay = G.layer(G.over);
        st.vals = st.vals || {}; st.vals[st.curve] = st.vals[st.curve] || {}; ctx.state.values = st.vals[st.curve];
        api = UI.controls(host, [
          { key: 'a', name: 'First point', hint: st.curve === 'loss' ? 'w₁' : 'x₁', min: c.p.min, max: c.p.max, step: c.p.step, value: c.p.a, color: 'input', decimals: c.p.dec },
          { key: 'b', name: 'Second point', hint: st.curve === 'loss' ? 'w₂' : 'x₂', min: c.p.min, max: c.p.max, step: c.p.step, value: c.p.b, color: 'input', decimals: c.p.dec },
        ], ctx, ({ a, b }) => {
          lay.innerHTML = '';
          const ya = c.f(a), yb = c.f(b), out = body.querySelector('.mth'), msg = body.querySelector('.msg');
          [[a, ya], [b, yb]].forEach(([x, y]) => { if (G.inside(x, y)) P4.dot(G, x, y, Plot.C.navy[0], 9, lay); else Plot.offscreen(G, x, y, lay); });
          if (Math.abs(b - a) < 1e-12) { P4.tex(out, '\\text{run} = 0'); msg.textContent = 'Same point twice: the run is zero, so there is no slope. Move one point.'; return; }
          const m = Dv.slope(a, ya, b, yb);
          P4.seg(G, a, ya, b, ya, Plot.C.op[0], { dash: '8 6', w: 3, parent: lay });
          P4.seg(G, b, ya, b, yb, Plot.C.grad[0], { w: 4, parent: lay });
          P4.seg(G, a, ya, b, yb, Plot.C.navy[0], { w: 2.5, parent: lay });
          P4.tex(out, `m = \\dfrac{${P4.f(yb)} - ${S.paren(ya, 2)}}{${P4.f(b)} - ${S.paren(a, 2)}} ${Math.abs(m - S.round(m, 2)) > 1e-9 ? '\\approx' : '='} ${c.col === 'grad' ? '\\cg' : '\\cw'}{\\mathbf{${P4.f(m)}}}`);
          msg.textContent = Math.abs(m) < 1e-9 ? 'Zero: flat between these points.' : m > 0 ? 'Positive: uphill to the right.' : 'Negative: downhill to the right.';
        }, { resetButton: null });
      };
      ctx.on(body.querySelector('.reset'), 'click', () => api && api.reset());
      ctx.on(body, 'click', (e) => { const b = e.target.closest('[data-curve]'); if (b && b.dataset.curve !== st.curve) { st.curve = b.dataset.curve; build(); } });
      build();
    },
    notes: {
      objective: 'Experience: constant slope on a line, changing slope on a curve.',
      explain: 'Choose a curve with the two buttons, then move the two points with the sliders or type exact values in the boxes. Point at the three marks: dashed run, coloured rise, dark joining line. The card shows the slope with its working; the note under it says uphill / downhill / flat.',
      experiments: [
        `Price line, points 5 and 15 → slope ${S.fmt(E.lineSlope)}. Move both anywhere: always ${S.fmt(E.lineSlope)}.`,
        `Error curve, points ${CH[1].a.w} and ${CH[1].b.w} → ${S.fmt(CH[1].slope)}. Points ${CH[0].a.w} and ${CH[0].b.w} → ${S.fmt(CH[0].slope)}. Points ${CH[2].a.w} and ${CH[2].b.w} → ${S.fmt(CH[2].slope)}.`,
        `Error curve, points ${C13.a.w} and ${C13.b.w} → ${S.fmt(C13.slope)} (the misleading average).`,
        `Error curve, keep the first point at ${LW.w}, type the second as ${CL.map((c) => c.w2).join(', ')} → ${CL.map((c) => S.fmt(c.slope)).join(', ')}: the slope settles near ${S.fmt(PS[0].slope)}. That is the next chapter.`,
        'Set both points equal → "run is zero": no slope.',
      ],
      math: 'm = (f(b) − f(a)) ÷ (b − a). For the error curve f(w) = 275(w − 2)², so the slope between a and b is 275(a + b − 4).',
      ask: 'What happens to the slope as the second point moves towards the first on the error curve?',
      expect: `It closes in on one value (${S.fmt(PS[0].slope)} at w = ${LW.w}).`,
      mistakes: 'Dragging the two points to the same place and expecting a slope: the run is 0, so there is none.',
      next: 'A tempting confusion between height and slope.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'The error value does not tell the direction',
    myth: 'The error value alone tells Ravi which way to step.',
    fact: `At w = ${LA[1].w} and w = ${LA[3].w} the error is the same, ${LA[1].L}. Yet at w = ${LA[1].w} the curve is <b>falling</b> (step right), and at w = ${LA[3].w} it is <b>rising</b> (step left): the arrows on slide 11.`,
    why: 'The error value is the height of the curve. The slope is how that height changes. Only the slope tells Ravi which way to move.',
    spec: {
      id: 'c18-12', objective: 'Distinguish the value of a function from its slope.',
      subtitle: 'A tempting shortcut: just look at how big the error is.',
      read: [`So far we have used the slope to choose a direction. A tempting shortcut is to use the error value instead. Before revealing the answer, think back to slide 11: two dots on Ravi’s error curve with the same error, ${LA[1].L}. Did the curve tilt the same way at both?`,
        `No. At w = ${LA[1].w} and w = ${LA[3].w} the error is the same, ${LA[1].L}, yet the curve falls at w = ${LA[1].w} (so step right) and rises at w = ${LA[3].w} (so step left). <b>The error value is the height; the slope is how the height changes.</b> Only the slope tells Ravi which way to move. Next, check yourself.`],
      notes: {
        explain: 'Read the belief aloud and let the class agree or disagree. Step 1: point at the fact card — the counter-example from slide 11 (go back to its arrows if needed): same height 275, opposite tilts. Step 2: point at the last line — height versus change.',
        math: `L(${LA[1].w}) = L(${LA[3].w}) = ${LA[1].L}. At w = ${PS[0].w} the slope is ${S.fmt(PS[0].slope)}; at w = ${PS[1].w} it is ${sg(PS[1].slope)} (Chapter 19 shows how to get these).`,
        ask: 'Can a point with a huge error have zero slope? Can a point with a tiny error be steep?',
        expect: 'Yes to both: a flat plateau high up (Chapter 17) has zero slope; a narrow valley can be steep just beside its low bottom.',
        mistakes: 'Using the error value to decide the direction to step. Only the slope gives direction.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = E.check, KR = K.B.y - K.A.y, KX = K.B.x - K.A.x;
  Deck.slide(T.check({
    question: `A line passes through \\((${K.A.x},\\ ${K.A.y})\\) and \\((${K.B.x},\\ ${K.B.y})\\). What is its slope, and is it uphill or downhill?`,
    work: `\\(\\text{rise} = ${K.B.y} - ${K.A.y} = \\,?\\)<br>\\(\\text{run} = ${K.B.x} - ${K.A.x} = \\,?\\)`,
    answer: `<div class="math-md" style="line-height:1.7">\\(\\text{rise} = ${K.B.y} - ${K.A.y} = ${S.fmt(KR)}\\)<br>\\(\\text{run} = ${K.B.x} - ${K.A.x} = ${KX}\\)<br>\\(m = ${S.fmt(KR)} \\div ${KX} = \\cg{${S.fmt(K.slope)}}\\)</div><div class="small" style="margin-top:8px">Negative: downhill to the right, falling ${S.fmt(-K.slope)} per step of 1.</div>`,
    spec: {
      id: 'c18-13', objective: 'Compute a negative slope from two points and interpret its sign.',
      read: [`Your turn, on a plain line. Take the second point minus the first, on top and on the bottom: the rise is second y minus first y, the run is second x minus first x. Divide rise by run. Then use the sign: positive means uphill, negative downhill. Commit to an answer; the next step reveals it.`,
        `Rise = ${K.B.y} − ${K.A.y} = ${S.fmt(KR)}, run = ${K.B.x} − ${K.A.x} = ${KX}, so m = ${S.fmt(KR)} ÷ ${KX} = ${S.fmt(K.slope)}. <b>Negative: the line goes downhill</b>, falling ${S.fmt(-K.slope)} for every step of 1 to the right. If you got ${sg(-K.slope)}, you subtracted in different orders on top and bottom. Next, the chapter’s words in one table.`],
      notes: {
        explain: 'Give 30 seconds. Insist on the order: second minus first, top and bottom.',
        ask: 'Does it matter which point you call "first"?',
        expect: `${S.fmt(KR)} ÷ ${KX} = ${S.fmt(K.slope)}: downhill. Swapping BOTH points gives (${S.fmt(-KR)}) ÷ (${-KX}) = ${S.fmt(K.slope)} too — the order does not matter if it is the same on top and bottom.`,
        mistakes: `(${K.A.y} − ${K.B.y}) ÷ (${K.B.x} − ${K.A.x}) = ${sg(-K.slope)}: top and bottom taken in opposite orders.`,
        next: 'Words to symbols.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the error for each weight w', 'error curve (loss curve)', '\\(\\cl{L(w)}\\)', 'c-loss', 'Chapter 17'],
      ['how far along', 'run (Δ, “delta”, means “change in”)', '\\(\\Delta x = x_2 - x_1\\)', '', 'this chapter'],
      ['how much up or down', 'rise', '\\(\\Delta y = y_2 - y_1\\)', '', 'this chapter'],
      ['change per unit', 'slope', '\\(m = \\Delta y / \\Delta x\\)', 'c-grad', 'this chapter'],
      ['steepness', 'size of the slope', '\\(|m|\\)', '', 'this chapter'],
      ['price per unit of size', 'weight', '\\(w\\)', 'c-weight', 'Chapter 01'],
    ],
    spec: {
      id: 'c18-14', objective: 'Map everyday words about change to slope vocabulary and symbols.',
      read: `This table gathers the chapter’s words. Read each row left to right: the everyday phrase, the name we use, and its symbol. The first row is a reminder: the error curve is Chapter 17’s loss curve. Δ (the Greek capital “delta”) means “change in”, so Δx is the run and Δy the rise. |m| is the slope without its sign. The last row: on Ravi’s straight price line, the slope is his weight w.`,
      notes: {
        explain: 'One row per click. Say the story phrase first, then the course term, then point at the symbol. Δ (capital delta, a Greek letter) is new: read it "change in", so Δx is "change in x" = the run. It is only a short name for the subtraction we already did.',
        math: 'For a straight line y = wx + b the slope m equals w.',
        ask: 'Which row will matter most for learning?',
        expect: 'The slope row: its sign says which way to move w, its size how steep.',
        mistakes: 'Reading Δx as "Δ times x". Δx is one symbol: the change in x.',
        next: 'Summary: the chapter in four takeaways.',
      },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 18 in four takeaways',
    lines: [
      { h: 'Rise over run', d: 'm = (y₂ − y₁)/(x₂ − x₁)', c: 'weight' },
      { h: 'The sign', d: '+ uphill, − downhill, 0 flat', c: 'grad' },
      { h: 'The size', d: 'bigger |m| means steeper', c: 'input' },
      { h: 'Curves bend', d: 'two far-apart points give only an average; Ravi needs the slope at one point', c: 'loss' },
    ],
    next: { num: 19, title: 'Derivatives', text: 'Ravi needs the slope at one point — right where he stands. Bring the second point closer and closer to find it.' },
    spec: {
      id: 'c18-15', objective: 'Consolidate the chapter and preview Chapter 19.',
      read: `Chapter 18 turned “which way is downhill, and how steep?” into a number. The <b>slope</b> is rise ÷ run between two points. Its sign says uphill (+), downhill (−) or flat (0); its size |m| says how steep. On a straight line it is the same everywhere. On Ravi’s error curve it changes, and two far-apart points give only an <b>average</b> slope that can hide the shape. Ravi needs the slope <b>at one point</b>, where he stands. Chapter 19, <b>Derivatives</b>, finds it.`,
      notes: {
        explain: 'Same four outcomes as the objectives, in the same order. Point at card 4 and then the Next card: "An average is not good enough — next chapter we get the slope at one point."',
        ask: `"Ravi is at w = ${LW.w} on the error curve. Which way should he move, using only slopes?"`,
        expect: `Right: the slopes near w = ${LW.w} are negative (e.g. ${S.fmt(CH[1].slope)} from ${CH[1].a.w} to ${CH[1].b.w}).`,
        mistakes: 'Leaving with "the slope of a curve is rise over run between any two points". On a curve that is only an average.',
        next: 'Chapter 19: the derivative — the slope at one point, the tool behind every learning rule.',
      },
    },
  }));
})();
