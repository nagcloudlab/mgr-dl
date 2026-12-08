/* ===========================================================
   Chapter 19 — Derivatives                 (Part 4 · How a neuron learns · CORE)
   Story: Ravi stands on his error curve and needs the slope RIGHT WHERE HE STANDS.
   ONE teaching curve throughout: the practice bowl L(w) = (w − 3)², start w = −2 (L = 25).
   Intuition first: zoom in → a smooth curve looks straight → one slope at a point.
   Then measure it with a very close second point, name it (dL/dw), use the shortcut
   2(w − 3), read its sign and size, and only then return to Ravi's curve 275(w − 2)².
   Optional: c19-16 (why w² → 2w) and c19-21 (algebra of 275(w − 2)²); c19-17 (five rules) is needed for Chapter 20.
   Ravi’s curve is shown with numbers first: c19-12 (house by house at w = 1), c19-20 (275 × (w − 2)² vs Chapter 18).
   Numbers: NN.ex.p04.ch19 and NN.ex.p04.q (from NN.data.examples.gd1d).
   =========================================================== */
(function () {
  const S = NN.scalar, Dv = NN.derivative, H = NN.data.houses5, P4E = NN.ex.p04, E = P4E.ch19, Q = P4E.q, P4 = window.P4;
  const W0 = E.w0, L0 = E.L0, RV = E.ravi;
  const f = (v) => S.fmt(v, 4);
  const tm = (v) => S.fmt(v).replace('−', '-');           // number for TeX (KaTeX renders "-" as a real minus)
  // Chapter 18's closing puzzle: on Ravi's error curve the slope between w = 1 and its mirror point w = 3 is 0
  const err = (w) => NN.gradient.linear(w, RV.b, H.X, H.Y).loss;
  const MIR = 2 * H.trueRule.w - RV.w, AVG = Dv.slope(RV.w, err(RV.w), MIR, err(MIR));   // 3, 0

  /** short straight segment through (w, L) with slope m, of fixed SCREEN length (so steep and gentle look comparable) */
  const tick = (G, w, L, m, len, parent, col, width) => {
    const ux = G.W / (G.o.x[1] - G.o.x[0]), uy = -G.H / (G.o.y[1] - G.o.y[0]);
    const dx = ux, dy = m * uy, n = Math.hypot(dx, dy), hx = dx / n * len / 2, hy = dy / n * len / 2, X = G.sx(w), Y = G.sy(L);
    return Plot.el('line', { x1: X - hx, y1: Y - hy, x2: X + hx, y2: Y + hy, stroke: col || Plot.C.navy[0], 'stroke-width': width || 4, 'stroke-linecap': 'round' }, parent || G.over);
  };
  /** horizontal arrow in screen space (dir = +1 right, −1 left) */
  const harrow = (parent, x, y, dir, len, col) => {
    const x2 = x + dir * len, k = 14;
    Plot.el('line', { x1: x, y1: y, x2: x2 - dir * 6, y2: y, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }, parent);
    Plot.el('path', { d: `M${x2},${y} L${x2 - dir * k},${y - 9} L${x2 - dir * k},${y + 9}Z`, fill: col }, parent);
  };

  Deck.chapter({ id: 'c19', part: 4, num: 19, title: 'Derivatives', complete: true, question: 'Standing at one spot on the error curve, which way is downhill — and how steep is it?' });

  /* 1 ─ opening: picks up Chapter 18's closing puzzle (the average slope between w = 1 and w = 3 is 0) */
  const OP = T.opener({
    num: 19, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Derivatives', questionStep: 1,
    question: 'Ravi stands on the error curve. Which way is downhill, and how steep is it — right where he stands?',
    spec: {
      id: 'c19-01',
      read: `Chapter 18 gave us the <b>slope</b>, rise ÷ run between two points. It ended with a puzzle, drawn on the right. Ravi’s error is ${RV.L} at both \\(w = ${RV.w}\\) and \\(w = ${MIR}\\), so the dashed line between them has slope ${S.fmt(AVG)}: “flat”. Yet the short dark line shows the curve <i>falling</i> at \\(w = ${RV.w}\\), where Ravi stands. Two far-apart points give only an average. <b>Ravi needs the slope right under his feet</b>, like a speedometer showing your speed now, not the trip’s average. This chapter builds it.`,
      objective: 'Pose the chapter question: how steep is a curve at one single point, and which way is downhill?',
      notes: {
        objective: 'Create the need: one slope, at one point, on a curve.',
        prereq: 'Chapter 18: slope = rise ÷ run; its sign says uphill/downhill, its size says how steep; on a curve two far-apart points give only an average.',
        explain: `Point at the graph on the right first: it is Chapter 18's last puzzle. On Ravi's error curve (b held at ${RV.b}) the error is ${RV.L} at both w = ${RV.w} (purple dot) and w = ${MIR} (hollow dot), so the dashed line between them has slope ${S.fmt(AVG)}, "flat". Now point at the short dark line at w = ${RV.w}: the curve is clearly falling there. Click: the chapter question. Ravi does not want an average over a stretch of the curve; he wants what the ground does under his feet.`,
        why: 'Every learning step in this course (Chapter 21 onwards) uses exactly this number: the slope where the model is now.',
        ask: '"A car drove 100 km in 2 hours. Was the speedometer showing 50 the whole time?"',
        expect: 'No. 50 km/h is the average; the speedometer shows the speed at one moment. Today we build the "speedometer" for a curve.',
        mistakes: `Believing an average slope of ${S.fmt(AVG)} means the ground is flat everywhere between the two points.`,
        next: 'What you will be able to do by the end.',
      },
    },
  });
  OP.html = `<div class="row" style="gap:50px;align-items:center"><div class="col" style="flex:1.15">${OP.html.replace('<div class="op-q"', `<p class="lead muted" style="margin:0 0 26px;max-width:1150px">Chapter 18 ended with a puzzle (right): on Ravi’s error curve the slope between w = ${RV.w} and w = ${MIR} is ${S.fmt(AVG)} (“flat”), yet at w = ${RV.w} the curve is falling.</p><div class="op-q"`)}</div>
    <div class="col" style="flex:0.85"><svg viewBox="0 0 640 500" style="width:100%"></svg></div></div>`;
  OP.mount = (body) => {
    // Chapter 18's puzzle as a picture: two points at the same height (slope 0 between them), but the curve falls at w = 1
    const G = P4.raviGraph(body.querySelector('svg'), [120, 20, 610, 400], { ylabel: 'error L (MSE)' });
    P4.seg(G, RV.w, RV.L, MIR, err(MIR), Plot.C.op[0], { dash: '10 7', w: 3, parent: G.over });
    P4.text(G.over, G.sx((RV.w + MIR) / 2), G.sy(RV.L) - 16, `slope between: ${S.fmt(AVG)}`, { fill: Plot.C.op[0], fs: 22 });
    tick(G, RV.w, RV.L, RV.rule, 150, G.over, Plot.C.navy[0], 4);
    P4.dot(G, RV.w, RV.L, Plot.C.weight[0], 10, G.over); P4.dot(G, MIR, err(MIR), Plot.C.weight[0], 10, G.over, true);
    P4.text(G.over, G.sx(RV.w) + 44, G.sy(RV.L) + 70, 'falling here', { anchor: 'start', fill: Plot.C.navy[0], fs: 22 });
    P4.text(G.over, G.sx(RV.w) - 18, G.sy(RV.L) + 34, `Ravi, w = ${RV.w}`, { anchor: 'end', fill: Plot.C.weight[2], fs: 22 });
  };
  Deck.slide(OP);

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Slope at one point', d: 'zoom in until the curve looks straight', c: 'grad' },
      { h: 'Read the sign', d: 'which way is downhill', c: 'loss' },
      { h: 'Read the size', d: 'how steep it is there', c: 'weight' },
      { h: 'Use a shortcut', d: 'one quick formula instead of zooming', c: 'input' },
    ],
    footnote: 'Outcome: at any point of a simple error curve, you can find the slope and say which way to move.',
    spec: {
      id: 'c19-02',
      read: `Here is the plan, in four skills. First the key idea: zoom in on a curve until it looks straight, so it has <b>one slope at each point</b>. Then read that slope two ways: its <b>sign</b> tells Ravi which way is downhill, its <b>size</b> how steep the ground is. Last, a <b>shortcut</b> formula, so we never have to zoom by hand. With these, Ravi can stand anywhere on a simple error curve and say which way to move his weight w.`,
      objective: 'State what learners will be able to do by the end of the chapter.',
      notes: {
        explain: 'Read the four cards left to right; the summary repeats them in the same order. The word "derivative" (slide 7) is the name we will give to the slope at one point.',
        prereq: 'Slope as rise over run (Chapter 18). Squaring a negative number gives a positive number.',
        ask: 'Which of the four tells Ravi which way to move w? (Reading the sign.)',
        expect: 'The sign. The size only says how steep.',
        mistakes: 'Expecting heavy calculus. Everything in this chapter is rise ÷ run with a very small run, plus one shortcut.',
        next: 'Why a curve is harder than a line.',
      },
    },
  }));

  /* 3 ─ problem: a line has one slope; a curve does not (Layout B, two pictures) */
  const LN = E.line, FEEL = E.feel;
  Deck.slide({
    id: 'c19-03', type: 'problem-statement', scene: 'Scene 1', title: 'On a line the slope never changes. On a curve it does.',
    read: `Why was Chapter 18’s puzzle possible? Compare a line with a curve. Left: Ravi’s price line. Each small triangle rises ${LN.rise} over a run of ${LN.run}, so ${LN.rise} ÷ ${LN.run} = ${S.fmt(LN.w)} wherever you measure: a line has <b>one slope</b>. Right: a bowl-shaped error curve (a practice one; the next slide explains it). Each short dark line shows how the curve tilts at that spot: steep down, gentle, steep up. <b>On a curve the slope depends on where you stand.</b> Ravi needs it at his exact spot.`,
    subtitle: 'Why the puzzle happens. Left: Ravi’s price line from Chapter 18. Right: a practice error curve shaped like Ravi’s (next slide).',
    objective: 'See that a line has one slope everywhere while a curve’s slope changes from point to point.',
    concepts: ['Why derivatives are needed'],
    html: `
    <div class="row" style="gap:40px;align-items:flex-start">
      <div class="col" style="text-align:center"><svg class="ln" viewBox="0 0 700 470" style="width:100%"></svg>
        <div class="lead" style="margin-top:4px">A line: rise ${LN.rise} ÷ run ${LN.run} = <b class="c-pred">${S.fmt(LN.slopes[0], 3)}</b> everywhere</div></div>
      <div class="col" style="text-align:center" data-step="1"><svg class="cv" viewBox="0 0 700 470" style="width:100%"></svg>
        <div class="lead" style="margin-top:4px">A curve: the tilt (short dark lines) <b>changes</b></div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:26px">So on a curve, “the slope” only makes sense <b>at one point</b>.</div>`,
    mount(body) {
      const svgL = body.querySelector('.ln');
      const GL = Plot.graph(svgL, { x: H.plot.x, y: H.plot.y, box: [100, 20, 560, 340], xticks: [0, 10, 20, 30], yticks: [0, 35, 70], xlabel: `size x (${H.feature.unit})`, ylabel: 'price y (₹ lakh)', fs: 24 });
      GL.line(LN.w, LN.b, { stroke: Plot.C.pred[0], 'stroke-width': 4 });
      LN.at.forEach((x) => {
        const y = LN.w * x + LN.b, run = LN.run;
        P4.seg(GL, x, y, x + run, y, Plot.C.op[0], { dash: '7 6', w: 3, parent: GL.over });
        P4.seg(GL, x + run, y, x + run, y + LN.w * run, Plot.C.pred[0], { w: 4, parent: GL.over });
        P4.text(GL.over, GL.sx(x + run) + 10, GL.sy(y + LN.w * run / 2) + 8, `${LN.rise} ÷ ${LN.run} = ${S.fmt(LN.w)}`, { anchor: 'start', fill: Plot.C.pred[2], fs: 22 });
      });
      const svgC = body.querySelector('.cv'), GC = P4.qGraph(svgC, [100, 20, 560, 340], { ylabel: 'error L(w)' });
      FEEL.forEach((p) => {
        tick(GC, p.w, p.L, p.slope, 120, GC.over, Plot.C.navy[0], 4);
        P4.dot(GC, p.w, p.L, Plot.C.weight[0], 8, GC.over);
        const left = p.w < 0, right = p.w > 5;
        P4.text(GC.over, GC.sx(p.w) + (left ? 26 : right ? -26 : 0), GC.sy(p.L) + (left || right ? 6 : -30), p.label, { anchor: left ? 'start' : right ? 'end' : 'middle', fill: Plot.C.navy[0], fs: 24 });
      });
    },
    notes: {
      objective: 'The problem in one picture: a curve has no single slope.',
      explain: 'Link back: this is why the opener puzzle can happen. Left: Ravi\'s price line y = 2x + 10. Point at the small triangles at three places: each rises 8 over a run of 4, 8 ÷ 4 = 2 everywhere. Step 1, right: a made-up practice error curve with the same bowl shape as Ravi\'s (the next slide says where it comes from). The short dark lines show how the curve tilts at three points: steeply down on the left, gently down near the bottom, steeply up on the right. Step 2: so for a curve we must say WHERE we measure.',
      why: 'Ravi\'s error curve is a bowl, not a line. Chapter 18\'s "rise over run between two points" gives a different answer for every pair of points.',
      math: 'Line: slope = 2 at x = 5, 12, 20 (NN.derivative.numeric). Bowl L(w) = (w − 3)² at w = −2, 2, 8: slopes −10, −2, +10 (computed, not drawn by hand).',
      ask: 'Where on the bowl is the ground flat? (At the very bottom.)',
      expect: 'At the bottom, w = 3.',
      mistakes: 'Thinking a curve has "a" slope like a line does.',
      next: 'Meet the bowl we will use: a small practice curve shaped like Ravi\'s.',
    },
  });

  /* 4 ─ the practice bowl (Layout B): the recipe in words, five values, then the start and the bottom */
  const BW = E.bowl;
  Deck.slide({
    id: 'c19-04', type: 'graph-exploration', title: 'Our practice curve: the bowl L(w) = (w − 3)²',
    read: `To study “the slope at one point” we use a small practice curve. <b>We made it up</b>: the same bowl shape as Ravi’s error curve, with small numbers. \\(L(w) = (w - 3)^2\\) is a recipe: take w, subtract ${Q.c}, square. The table runs it for five values of w; each answer is a dot on the curve. A square is never below 0, so the bottom is where \\(w - ${Q.c} = 0\\): <b>the ${Q.c} only says where the bottom is</b>. We start at a guess, \\(w = ${tm(W0)}\\) (error ${L0}). What is the slope there?`,
    subtitle: 'Made up: the bowl shape of Ravi’s error curve, with small numbers. His real curve returns later.',
    objective: 'Read the practice error curve L(w) = (w − 3)² as a recipe, compute its values, and find its start (w = −2) and bottom (w = 3).',
    concepts: ['Why derivatives are needed'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 740 470" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md" style="margin:0">\\( \\cl{L(w)} = (\\cw{w} - 3)^2 \\)</div>
        <p class="lead" style="margin:4px 0 10px">In words: <b>take \\(\\cw{w}\\), subtract 3, square</b>. The answer is the error \\(\\cl{L}\\).</p>
        <table class="data" data-step="1" style="width:100%;font-size:24px">
          <tr><th>Weight \\(\\cw{w}\\)</th><th>subtract 3</th><th>square: error \\(\\cl{L}\\)</th></tr>
          ${BW.map((r) => `<tr><td class="c-weight">${S.fmt(r.w)}</td><td>${S.fmt(r.d)}</td><td class="c-loss b">(${S.fmt(r.d)})² = ${S.fmt(r.L)}</td></tr>`).join('')}
        </table>
        <p class="lead" data-step="2" style="margin:10px 0 0">Bottom: \\(\\cw{w} = ${Q.c}\\). Start: a guess far from it, \\(\\cw{w} = ${tm(W0)}\\).</p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 690, 380], { ylabel: 'error L(w)' });
      const s1 = Plot.el('g', {}, G.over), s2 = Plot.el('g', {}, G.over);
      BW.forEach((r) => P4.dot(G, r.w, r.L, Plot.C.loss[0], 8, s1));
      P4.dot(G, W0, L0, Plot.C.weight[0], 11, s2);
      P4.text(s2, G.sx(W0) + 20, G.sy(L0) + 6, `start: w = ${S.fmt(W0)}, L = ${L0}`, { anchor: 'start', fill: Plot.C.weight[2], fs: 24 });
      P4.dot(G, Q.c, 0, Plot.C.pred[0], 10, s2);
      P4.text(s2, G.sx(Q.c) + 14, G.sy(0) - 26, `bottom: w = ${Q.c}, L = 0`, { anchor: 'start', fill: Plot.C.pred[2], fs: 24 });
      ctx.onStep((s) => { s1.style.opacity = ctx.print || s >= 1 ? 1 : 0; s2.style.opacity = ctx.print || s >= 2 ? 1 : 0; });
    },
    notes: {
      objective: 'One curve for the whole chapter, with numbers small enough for mental arithmetic — and no mystery about the 3.',
      explain: 'Say first: we made this curve up. Read the formula as a recipe: take w, subtract 3, square. Step 1: run the recipe on five weights, row by row (−2 → −5 → 25; 0 → −3 → 9; 3 → 0 → 0; 5 → 2 → 4; 8 → 5 → 25). Point at the red dots: each row is one dot, and together they trace the bowl. Step 2: the bottom is where "subtract 3" gives 0, i.e. w = 3, because a square is never negative. So the 3 only chooses where the bottom sits; it keeps it apart from Ravi\'s bottom at 2. The start w = −2 is simply a guess far from the bottom, so the slope there is clearly not 0. Ravi\'s real curve (values in the hundreds) returns later in the chapter. The same bowl and start return in Chapters 21–23.',
      why: 'Small numbers keep attention on the idea, not the arithmetic.',
      math: 'L is the error (loss), w the weight. At w = −2: w − 3 = −5, and (−5)² = 25. At w = 3: (3 − 3)² = 0, the lowest possible value because a square is never negative.',
      ask: 'Run the recipe at w = 4. (4 − 3 = 1, 1² = 1.)',
      expect: '1.',
      mistakes: '(−5)² = −25: a negative number squared is positive. Thinking the bottom is at w = −3 because of the minus sign: (w − 3)² is 0 when w = +3.',
      next: 'What is the slope at the start, w = −2? The key idea: zoom in.',
    },
  });

  /* 5 ─ zoom in (Layout A: three zoom levels of the same point) */
  const ZM = E.zoom;
  Deck.slide({
    id: 'c19-05', type: 'concept', scene: 'Scene 2', title: 'Zoom in: the curve straightens out',
    read: `How do we find the slope at the start, \\(w = ${tm(W0)}\\)? Look closer. We see that point three times, each time zoomed in; the orange box marks what the next picture shows. Under each picture: the curve’s biggest gap from the dashed straight line, divided by the picture’s height. ${ZM.map((z) => S.fmt(z.bend * 100, 1) + ' %').join(', then ')}: the bend almost vanishes. <b>Zoom in far enough and a smooth curve looks straight</b>, and a straight line has one slope. Next, we measure it.`,
    subtitle: `To find the slope at the start w = ${S.fmt(W0)}, look closer. Orange box: what the next picture shows. Dashed: a straight line joining each picture’s ends. Gap: how far the curve bends away from it.`,
    objective: 'See that a smooth curve looks straight when you zoom in far enough, so it has one slope at a point.',
    concepts: ['Instantaneous rate of change', 'Secant and tangent lines'],
    html: `
    <div class="row" style="gap:26px;align-items:flex-start">
      ${ZM.map((z, i) => `<div class="col" style="text-align:center" ${i ? `data-step="${i}"` : ''}>
        <svg viewBox="0 0 500 420" style="width:100%"></svg>
        <div class="lead" style="font-size:28px;margin-top:0">${i ? 'zoom: ' : ''}w from ${S.fmt(z.a)} to ${S.fmt(z.b)}</div>
        <div class="small muted">bend: gap ${S.fmt(z.gap, 2)} ÷ height ${S.fmt(z.height, 2)} = <b class="c-loss">${S.fmt(z.bend * 100, 1)} %</b></div></div>`).join('')}
    </div>
    <div class="takeaway" data-step="${ZM.length}">Zoom in far enough and a smooth curve looks straight — and a straight line has one slope.</div>`,
    mount(body) {
      body.querySelectorAll('svg').forEach((svg, i) => {
        const z = ZM[i];
        const G = Plot.graph(svg, { x: [z.a, z.b], y: [z.lo, z.hi], box: [92, 16, 380, 300], xticks: [z.a, z.x0, z.b], yticks: [z.lo, z.f0, z.hi], noZero: true, xlabel: 'weight w', ylabel: 'error L', fs: 24 });
        P4.seg(G, z.a, z.fa, z.b, z.fb, Plot.C.op[0], { dash: '9 7', w: 3 });
        G.curve(Q.f, { stroke: Plot.C.loss[0], 'stroke-width': 4 });
        const nx = ZM[i + 1];
        if (nx) Plot.el('rect', { x: G.sx(nx.a), y: G.sy(nx.hi), width: G.sx(nx.b) - G.sx(nx.a), height: G.sy(nx.lo) - G.sy(nx.hi), fill: 'none', stroke: Plot.C.grad[0], 'stroke-width': 2.5 }, G.over);
        P4.dot(G, z.x0, z.f0, Plot.C.weight[0], 8, G.over);
      });
    },
    notes: {
      objective: 'The picture behind every derivative: locally, a smooth curve is a straight line.',
      explain: 'Link back: slide 4 asked for the slope at w = −2; we answer by looking closer. Left: w from −7 to 3 (a stretch 10 wide) around w = −2. Under each picture: the biggest gap between curve and dashed line, divided by the picture height (25 ÷ 100 = 25 %, 1 ÷ 20 = 5 %, 0.01 ÷ 2 = 0.5 %). Point at the gap between the red curve and the dashed straight line. Point at the small orange box: it is the next picture. Step 1: w from −3 to −1 (2 wide), much straighter. Step 2: −2.1 to −1.9 (0.2 wide), the curve and the dashed line are almost the same. Step 3: the takeaway.',
      why: 'A straight line has ONE slope. If the curve looks straight up close, then "the slope at this point" has a single, sensible answer: the slope of that straight-looking piece.',
      math: 'The gap is the largest vertical distance between the curve and the straight line through the window\'s ends (NN.part04.zoomView). Widths 10, 2, 0.2 give gaps 25, 1, 0.01; the window heights are 100, 20, 2. So the bend is 25 %, 5 %, 0.5 % of the picture. Each time the window shrinks 5×, 10×, the bend shrinks even faster (it goes with the square of the width).',
      ask: 'What would a window 0.02 wide look like? (Even straighter: 0.05 % bend.)',
      expect: 'Indistinguishable from a line.',
      mistakes: 'Thinking a curve with a corner (like |w| at 0) also straightens: it does not. Our error curves are smooth bowls, so they do.',
      next: 'Measure the slope of that straight-looking piece with numbers.',
    },
  });

  /* 6 ─ measure with a very close second point (Layout B: table + graph) */
  const SEC = E.secants, S0 = SEC[0];
  Deck.slide({
    id: 'c19-06', type: 'numerical-example', title: 'Measure it: put a second point very close',
    read: [`We just saw that, zoomed in, the curve is almost straight. So Chapter 18’s rise ÷ run works, as long as the second point is <b>very close</b> to the first. The table tries smaller and smaller gaps to the right of \\(w = ${tm(W0)}\\), where the error is ${L0}.`,
      `Gap 1: the second point is \\(w = ${tm(S0.w1)}\\), where the error is \\((${tm(S0.w1)} - ${Q.c})^2 = ${S.fmt(S0.L1)}\\). Rise ÷ run \\(= (${S.fmt(S0.L1)} - ${L0}) \\div 1 = ${tm(S0.slope)}\\).`,
      `Gap ${S.fmt(SEC[1].h)}: the second point is \\(w = ${tm(SEC[1].w1)}\\), error \\((${tm(SEC[1].w1)} - ${Q.c})^2 = ${S.fmt(SEC[1].L1)}\\), slope \\((${S.fmt(SEC[1].L1)} - ${L0}) \\div ${S.fmt(SEC[1].h)} = ${tm(SEC[1].slope)}\\). Keep clicking: the gap keeps shrinking and the orange point slides towards the purple one.`, null, null,
      `Each row works the same way: the error column is \\((w - 3)^2\\), the slope column is (error − ${L0}) ÷ gap. Smaller gaps, ${SEC.slice(1).map((r) => S.fmt(r.h, 3)).join(', ')}, give ${SEC.slice(1).map((r) => S.fmt(r.slope, 4)).join(', ')}. Spot the pattern: each slope is ${S.fmt(E.dL)} plus the gap. Shrink the gap to nothing and <b>the slope at \\(w = ${tm(W0)}\\) is exactly ${S.fmt(E.dL)}</b>. The next slide gives this number a name.`],
    subtitle: `Zoomed in, the curve is almost straight, so rise ÷ run works if the second point is very close to w = ${S.fmt(W0)}.`,
    objective: 'Compute the slope between two ever-closer points and see it head to one value, −10.',
    concepts: ['Average rate of change', 'Instantaneous rate of change'],
    html: `
    <div class="row" style="gap:44px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 700 520" style="width:100%"></svg></div>
      <div class="col" style="flex:1.1">
        <div class="math-sm" data-step="1" style="margin:0 0 14px">\\(\\text{gap } 1: \\ \\dfrac{\\cl{L(${tm(S0.w1)})} - \\cl{L(${tm(W0)})}}{1} = \\dfrac{${S.fmt(S0.L1)} - ${L0}}{1} = \\cg{${tm(S0.slope)}}\\)</div>
        <table class="data" style="width:100%;font-size:26px">
          <tr><th>Gap</th><th>Second point \\(\\cw{w}\\)<br><span class="muted small">−2 + gap</span></th><th>Error there<br><span class="muted small">\\((\\cw{w} - 3)^2\\)</span></th><th>Slope<br><span class="muted small">(error − ${L0}) ÷ gap</span></th></tr>
          ${SEC.map((r, i) => `<tr data-step="${i + 1}"><td>${S.fmt(r.h, 3)}</td><td class="c-weight">${S.fmt(r.w1, 3)}</td><td class="c-loss">${f(r.L1)}</td><td class="b c-grad">${S.fmt(r.slope, 4)}</td></tr>`).join('')}
        </table>
        <div class="statement" data-step="${SEC.length + 1}" style="margin-top:16px">Each slope = <span class="c-grad">${S.fmt(E.dL)}</span> + gap. No gap: exactly <span class="c-grad">${S.fmt(E.dL)}</span>.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = P4.qGraph(svg, [100, 56, 560, 360], { x: [-2.6, -0.4], y: [10, 32], xticks: [-2.5, -2, -1.5, -1, -0.5], yticks: [10, 15, 20, 25, 30], ylabel: 'error L(w)' });
      Plot.legend(svg, 110, 18, [{ kind: 'line', color: Plot.C.grad[0], label: 'secant: line through the two points' }], 22);
      const cp = G.plot.getAttribute('clip-path');
      const lineThrough = (m, g, col, w) => { const c = L0 - m * W0; return Plot.el('line', { x1: G.sx(-3), y1: G.sy(-3 * m + c), x2: G.sx(0), y2: G.sy(0 * m + c), stroke: col, 'stroke-width': w, 'clip-path': cp }, g); };
      const gs = SEC.map((r, i) => {
        const g = Plot.el('g', {}, G.over); lineThrough(r.slope, g, Plot.C.grad[0], 3);
        P4.dot(G, r.w1, r.L1, Plot.C.grad[0], 8, g);
        return g;
      });
      P4.dot(G, W0, L0, Plot.C.weight[0], 10, G.over);
      P4.text(G.over, G.sx(W0) - 16, G.sy(L0) - 14, `w = ${S.fmt(W0)}`, { anchor: 'end', fill: Plot.C.weight[2], fs: 22 });
      ctx.onStep((s) => gs.forEach((g, i) => { g.style.opacity = ctx.print ? (i === SEC.length - 1 ? 1 : 0.25) : s >= i + 1 ? (s === i + 1 || (s > SEC.length && i === SEC.length - 1) ? 1 : 0.25) : 0; }));
    },
    notes: {
      objective: 'See the slope at a point emerge from plain arithmetic.',
      explain: 'Step 0: only the start point w = −2 (error 25). Step 1 works the first row in full: the second point is at w = −1, where L = (−1 − 3)² = 16. Rise 16 − 25 = −9, run 1, slope −9. Each further click halves or shrinks the gap: 0.5, 0.1, 0.01, 0.001. On the graph the orange second point slides towards the purple one and the orange line (a secant: a line through two points of a curve) settles. Last click: point at the pattern, each slope is −10 + the gap (−9 = −10 + 1, −9.5 = −10 + 0.5, …), so with no gap left it is exactly −10.',
      why: 'This is "zoom in" done with numbers: a tiny gap means we only look at a tiny piece of the curve, which is almost straight.',
      math: 'Slope = (L(−2 + h) − L(−2)) ÷ h, where h is the gap. Values: (20.25 − 25) ÷ 0.5 = −9.5; (24.01 − 25) ÷ 0.1 = −9.9; (24.9001 − 25) ÷ 0.01 = −9.99; (24.990001 − 25) ÷ 0.001 = −9.999. The pattern is −10 + h, so as h shrinks the answer closes in on −10.',
      ask: 'Predict the slope for a gap of 0.0001. (−9.9999.)',
      expect: 'Closer and closer to −10, never quite reaching it while the gap is bigger than 0.',
      mistakes: 'Forgetting to divide by the gap. Using the error value (e.g. 24.01) as the slope. Getting the sign wrong: the second minus the first, on top AND bottom.',
      whiteboard: 'Write the first row on the board as (16 − 25) ÷ 1 = −9 before revealing the rest.',
      next: 'Give this number its name.',
    },
  });

  /* 7 ─ name it: the derivative (Layout A) */
  Deck.slide(T.concept({
    title: 'The slope at one point is called the derivative',
    hero: `<div class="row" style="gap:90px;align-items:center;justify-content:center;width:100%">
      <div class="col" style="text-align:center;flex:0 0 auto">
        <div class="math-lg" style="font-size:64px">\\[ \\cg{\\frac{dL}{dw}} \\]</div>
        <p class="lead" style="margin:0">read: “how much <span class="c-loss">L</span> changes<br>per tiny change in <span class="c-weight">w</span>”</p>
        <p class="small muted" style="margin:8px 0 0">d = short for “a tiny change in”</p>
      </div>
      <div class="col" style="text-align:center;flex:0 0 auto" data-step="1">
        <div class="label">At \\(\\cw{w} = ${tm(W0)}\\) on our bowl</div>
        <div class="math-lg">\\[ \\cg{\\frac{dL}{dw}} = \\cg{${tm(E.dL)}} \\]</div>
        <p class="lead" style="margin:0">the number the table was heading to</p>
        <p class="small muted" style="margin:8px 0 0">Last table row: w moves ${S.fmt(E.tinyStep.h, 3)} → L changes by ${S.fmt(E.tinyStep.dL, 6)},<br>about ${S.fmt(E.dL)} × ${S.fmt(E.tinyStep.h, 3)}: ${S.fmt(-E.dL)} times as much, downward</p>
      </div>
    </div>`,
    line: 'The straight line you see when you zoom in is the <b>tangent</b> line; its slope is the derivative.', lineStep: 2,
    takeaway: 'Derivative = slope at one point. One symbol: do not cancel the d’s.', takeawayStep: 3,
    spec: {
      id: 'c19-07',
      read: [`The gap table on the last slide was heading to ${S.fmt(E.dL)}. That number — the slope of the curve at one single point — has a name: the <b>derivative</b>. We write it \\(\\frac{dL}{dw}\\) and read it “how much L changes per tiny change in w”; the letter d is short for “a tiny change in”.`,
        `At our start point \\(w = ${tm(W0)}\\) on the bowl, \\(\\frac{dL}{dw} = ${tm(E.dL)}\\): exactly the number the table was heading to. What does ${S.fmt(E.dL)} mean? In the table’s last row, w moved ${S.fmt(E.tinyStep.h, 3)} and L changed by ${S.fmt(E.tinyStep.dL, 6)}, about ${S.fmt(-E.dL)} times as much, downward. <b>A slope of ${S.fmt(E.dL)} means: L falls about ${S.fmt(-E.dL)} times as fast as w rises.</b>`,
        `Remember the zoomed-in pictures, where the curve looked like a straight line? That straight line has a name too: the <b>tangent</b> line. Its slope is the derivative.`,
        `So: <b>derivative = slope at one point</b>, and the tangent is the line with that slope. One warning: \\(\\frac{dL}{dw}\\) is one symbol, not a fraction — never cancel the d’s. Next, you try it at other points of the bowl.`],
      objective: 'Name the slope at one point “the derivative” and read the notation dL/dw aloud.',
      concepts: ['Derivative notation dL/dw', 'Secant and tangent lines'],
      notes: {
        objective: 'Learners can say what dL/dw means in plain words and give its value at w = −2.',
        explain: 'Link back: the table was heading to −10; now it gets a name. Left: the symbol and how to read it; d is short for "a tiny change in". Step 1: its value at our start point, −10. Point at the small line under it: in the last table row w moved 0.001 and L dropped 0.009999, about 10 × 0.001 — that is what "−10 per tiny change" means. Step 2: the name of the zoomed-in straight line: the tangent. Step 3: the takeaway.',
        why: 'From here on, every learning rule in the course is written with derivatives. Learners must be able to read the symbol as a sentence.',
        math: 'd is short for "a tiny change in". dL/dw is read "d L by d w" or "d L d w". It is ONE symbol for a slope, not a fraction of two numbers. Another common way to write it: L′(w), "L prime of w". It gives a slope for every w, so it is itself a function of w.',
        ask: 'What would dL/dw be at the bottom of the bowl, w = 3? (0: flat.)',
        expect: '0.',
        mistakes: 'Cancelling the d\'s to get L/w. Reading dL/dw as "the error divided by the weight": at w = −2 that would be 25 ÷ (−2) = −12.5, which is not the slope.',
        next: 'Try it at any point.',
      },
    },
  }));

  /* 8 ─ derivative explorer (Layout D) */
  Deck.slide({
    id: 'c19-08', type: 'interactive-calculator', tag: 'Try it', title: 'Derivative explorer',
    subtitle: 'Your turn, on the practice bowl: move Ravi along it and shrink the gap. The two-point slope closes in on the derivative.',
    read: `Now try it yourself on the practice bowl. Purple: Ravi’s position w. Orange: a second point a gap h to its right, and the dashed line through both. Dark: the tangent, whose slope is the derivative. At \\(w = ${tm(W0)}\\) with gap 1 the card shows ${S.fmt(S0.slope)} next to ${S.fmt(E.dL)}; shrink the gap to 0.001 and watch them meet. Then move Ravi to 3 (the bottom), 5 and 8. <b>Wherever Ravi stands, a tiny gap gives the slope there.</b> Watch the values: the next slide finds their pattern.`,
    objective: 'Explore how the slope between two points approaches the derivative as the gap shrinks, at any point of the bowl.',
    concepts: ['Secant and tangent lines', 'Instantaneous rate of change'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.12"><svg viewBox="0 0 780 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:20px 26px">
        <div class="calc"></div>
        <div class="io-out" style="margin-top:12px">
          <div class="row" style="gap:20px"><div class="readout col"><div class="label">Slope between the two points</div><div class="v sec c-grad"></div></div>
          <div class="readout col"><div class="label">Slope at the point (derivative)</div><div class="v tan"></div></div></div>
          <div class="mth" style="font-size:28px;margin-top:6px"></div>
        </div>
        <div class="row" style="gap:16px;justify-content:space-between;align-items:center;margin-top:10px"><p class="note msg" style="margin:0"></p><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 40, 640, 420], { ylabel: 'error L(w)' });
      const cp = G.plot.getAttribute('clip-path'), lay = G.layer(G.over);
      Plot.legend(svg, 110, 12, [{ kind: 'line', color: Plot.C.grad[0], label: 'line through the two points' }, { kind: 'line', color: Plot.C.navy[0], label: 'tangent (slope at the point)' }], 22);
      const full = (m, x0, y0, col, w, dash) => { const c = y0 - m * x0; Plot.el('line', { x1: G.sx(-3), y1: G.sy(-3 * m + c), x2: G.sx(9), y2: G.sy(9 * m + c), stroke: col, 'stroke-width': w, 'stroke-dasharray': dash || null, 'clip-path': cp }, lay); };
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Ravi’s position', hint: 'w', min: -2, max: 8, step: 0.5, value: W0, color: 'weight', decimals: 3 },
        { key: 'h', name: 'Gap to the second point', hint: 'h', min: 0.001, max: 4, step: 0.001, value: 1, color: 'op', decimals: 3 },
      ], ctx, ({ w, h }) => {
        lay.innerHTML = '';
        const y = Q.f(w), sec = Dv.secant(Q.f, w, h), tg = Dv.tangent(Q.f, Q.df, w);
        full(tg.slope, w, y, Plot.C.navy[0], 3);
        full(sec, w, y, Plot.C.grad[0], 3, '10 6');
        if (G.inside(w + h, Q.f(w + h))) P4.dot(G, w + h, Q.f(w + h), Plot.C.grad[0], 8, lay); else Plot.offscreen(G, w + h, Q.f(w + h), lay);
        P4.dot(G, w, y, Plot.C.weight[0], 10, lay);
        body.querySelector('.sec').textContent = S.fmt(sec, 3);
        body.querySelector('.tan').textContent = S.fmt(tg.slope, 3);
        P4.tex(body.querySelector('.mth'), `\\dfrac{L(${S.fmt(w + h, 3)}) - L(${S.fmt(w, 3)})}{${S.fmt(h, 3)}} ${Math.abs(sec - S.round(sec, 3)) > 1e-9 ? '\\approx' : '='} ${S.fmt(sec, 3)}`);
        body.querySelector('.msg').textContent = `The two slopes differ by ${S.fmt(Math.abs(sec - tg.slope), 3)}. ${tg.slope < 0 ? 'Downhill is to the right.' : tg.slope > 0 ? 'Downhill is to the left.' : 'Flat: the bottom.'}`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel the slope at a point, everywhere on the bowl.',
      explain: 'Purple: Ravi\'s position w. Orange: the second point, a gap h to the right, and the dashed line through both points. Dark: the tangent, the straight line the curve looks like when zoomed in at w. The card shows both slopes and the rise-over-run sum; the line under it says how far apart the two slopes are and which way is downhill. For this bowl they differ by exactly the gap h.',
      experiments: [
        'w = −2, gap 1 → −9 versus −10. Type gap 0.001 → −9.999.',
        'w = 3 (bottom): slope at the point 0 — flat.',
        'w = 5: slope +4 — uphill to the right, so downhill is to the LEFT.',
        'w = 8: +10 — as steep as at −2, but the other way.',
        'w = −2, gap 4: two-point slope −6, a poor estimate. Big gaps mislead.',
      ],
      math: 'Two-point slope = NN.derivative.secant(L, w, h) = (L(w + h) − L(w)) ÷ h. Slope at the point = 2(w − 3), the shortcut of the next slide (checked against NN.derivative.numeric in the unit tests).',
      ask: 'Where is the slope at the point zero? What is special there? (w = 3, the bottom.)',
      expect: 'w = 3.',
      mistakes: 'Leaving the gap large and trusting the two-point slope.',
      next: 'A shortcut, so we do not have to zoom every time.',
    },
  });

  /* 9 ─ the shortcut 2(w − 3) (Layout B) */
  const SC = E.shortcut;
  Deck.slide({
    id: 'c19-09', type: 'numerical-example', title: 'A shortcut instead of zooming every time',
    subtitle: 'Measuring with a tiny gap (as in the gap table) works, but is slow. Put the measured slopes next to Ravi’s distance from the bottom.',
    read: `Measuring with a tiny gap works, but it is slow. Look for a pattern instead. Each row puts Ravi at a different w. Column 2 is his distance from the bottom, \\(w - ${Q.c}\\) (negative when he is left of it). Column 3 is the slope measured with a tiny gap, as in the gap table. Compare them: −5 and −10, −3 and −6, … <b>The slope is always double the distance: \\(2(w - 3)\\).</b> Subtract 3, then double: no zooming. (Why: optional slides at the end.) Next: what the sign tells Ravi.`,
    objective: 'Discover that for the bowl (w − 3)² the slope at w is 2(w − 3).',
    concepts: ['Derivative of x²'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div class="col" style="flex:2">
        <table class="data" style="width:100%;font-size:26px;white-space:nowrap">
          <tr><th>Ravi at</th><th>Distance from the bottom<br>\\(\\cw{w} - 3\\)</th><th>Slope measured<br>with a tiny gap</th><th>Double the distance<br>\\(2(\\cw{w} - 3)\\)</th></tr>
          ${SC.map((r, i) => `<tr ${i ? `data-step="${i}"` : ''}><td class="c-weight">w = ${S.fmt(r.w)}</td><td>${S.fmt(r.w - Q.c)}</td><td class="b c-grad">${S.fmt(r.measured, 3)}</td><td class="math-sm">\\(2 \\times (${tm(r.w - Q.c)}) = \\cg{${tm(r.rule)}}\\)</td></tr>`).join('')}
        </table>
      </div>
      <div class="col">
        <p class="lead" data-step="${SC.length}">The last two columns match, every time.</p>
        <div class="statement" data-step="${SC.length + 1}" style="margin-top:30px">For this bowl:<br>slope at \\(\\cw{w}\\) \\(=\\ \\cg{2(\\cw{w} - 3)}\\)<br><span class="small muted">subtract 3, then double</span></div>
      </div>
    </div>`,
    notes: {
      objective: 'A formula for the slope, discovered from numbers.',
      explain: 'Link back: the gap table measured one slope; doing that at every w is slow. Point at column 2, w − 3: how far Ravi is from the bottom (negative on the left). Point at column 3: the slope measured with a tiny gap. Let the class find the pattern: column 3 is always double column 2. First row: −5 and −10. One more row per click: w = 0, 1, 3, 5. Then: the last two columns match. Then the shortcut in words: subtract 3, then double. Why it works: the two optional slides near the end.',
      why: 'Zooming (or a tiny gap) works anywhere but is slow. A formula gives the slope at any w in one multiplication. Gradient descent will use it thousands of times.',
      math: 'Measured = NN.derivative.numeric(L, w, 0.0001): the rise over run across a tiny gap on both sides of w, rounded to 3 decimals. Rule: 2(w − 3). w = 0: 2 × (−3) = −6. w = 1: −4. w = 3: 0. w = 5: 4. (Why: the optional slides near the end.)',
      ask: 'Use the shortcut at w = 4. (2 × 1 = 2.)',
      expect: '2.',
      mistakes: '2(w − 3) = 2w − 3. The 2 multiplies both: 2w − 6. Putting w into (w − 3)² instead (that is the error, not the slope).',
      next: 'What the sign of the slope tells Ravi.',
    },
  });

  /* 10 ─ the sign says which way (Layout B: loss and slope side by side) */
  const SA = E.slopesAt;
  const RULES = [
    { t: 'slope negative', d: 'downhill is to the right → <b>increase w</b>', c: 'grad' },
    { t: 'slope zero', d: 'flat: <b>the bottom</b>', c: 'pred' },
    { t: 'slope positive', d: 'downhill is to the left → <b>decrease w</b>', c: 'grad' },
  ];
  Deck.slide({
    id: 'c19-10', type: 'graph-exploration', title: 'The sign says which way is downhill',
    subtitle: 'The shortcut 2(w − 3) at four spots on the practice bowl. Left: the tilt there and a green arrow pointing downhill. Right: the numbers.',
    read: `The shortcut gives the slope anywhere. What does it <i>tell</i> Ravi? Each click adds one spot: on the left its tilt (dark line) and a green arrow pointing downhill; on the right the slope worked out with \\(2(w - 3)\\). Left of the bottom the slope is negative and downhill is to the right; right of the bottom it is positive and downhill is to the left. At the bottom it is 0. <b>The sign says which way to move w: against the sign.</b> Next: what the size says.`,
    objective: 'Read the sign of dL/dw as the direction in which to move w.',
    concepts: ['Derivative notation dL/dw', 'Instantaneous rate of change'],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div class="col" style="flex:0.85"><svg class="l" viewBox="0 0 700 470" style="width:100%"></svg></div>
      <div class="col" style="flex:1.15">
        <table class="data" style="width:100%;font-size:24px;white-space:nowrap">
          <tr><th>Ravi at</th><th>Slope \\(2(\\cw{w} - 3)\\)</th><th>Sign</th><th>Downhill is</th></tr>
          ${SA.map((p, i) => `<tr data-step="${i + 1}"><td class="c-weight">w = ${S.fmt(p.w)}</td><td class="math-sm">\\(2 \\times (${tm(p.w - Q.c)}) = \\cg{${tm(p.d)}}\\)</td><td>${p.d < 0 ? 'negative' : p.d > 0 ? 'positive' : 'zero'}</td><td class="b c-pred">${p.d < 0 ? 'right →' : p.d > 0 ? '← left' : 'here: bottom'}</td></tr>`).join('')}
        </table>
      </div>
    </div>
    <div class="row" data-step="${SA.length + 1}" style="gap:30px;margin-top:14px">
      ${RULES.map((r) => `<div class="col" style="text-align:center;font-size:28px;line-height:1.3"><div class="b c-${r.c}">${r.t}</div><div>${r.d}</div></div>`).join('')}
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.l'), GL = P4.qGraph(svg, [100, 56, 660, 356], { ylabel: 'error L(w)' });
      Plot.legend(svg, 110, 16, [{ kind: 'line', color: Plot.C.navy[0], label: 'tilt at the spot' }, { kind: 'line', color: Plot.C.pred[0], label: 'arrow: downhill' }], 22);
      const gs = SA.map((p) => {
        const g = Plot.el('g', {}, GL.over);
        tick(GL, p.w, p.L, p.d, 130, g, Plot.C.navy[0], 3.5);
        P4.dot(GL, p.w, p.L, Plot.C.weight[0], 9, g);
        if (p.d) harrow(g, GL.sx(p.w) + (p.d < 0 ? 14 : -14), GL.sy(p.L) - 34, p.d < 0 ? 1 : -1, 56, Plot.C.pred[0]);
        else P4.text(g, GL.sx(p.w), GL.sy(p.L) - 22, 'bottom', { fill: Plot.C.pred[2], fs: 22 });
        return g;
      });
      ctx.onStep((s) => gs.forEach((g, i) => { g.style.opacity = ctx.print || s >= i + 1 ? 1 : 0; }));
    },
    notes: {
      objective: 'Sign of the derivative = direction to move.',
      explain: 'Link back: the shortcut gives a number; now we read it. One spot per click: w = −2, 0, 3, 5. Left: point at the dark tilt line and the green arrow (downhill). Right: work the row aloud, e.g. 2 × (−5) = −10, negative, downhill to the right. At w = 5: 2 × 2 = 4, positive, downhill to the left. Last click: the three rules.',
      why: 'This is the whole reason we want the derivative: its sign tells the learning rule which way to move w. A computer cannot look at the picture; it can compute 2(w − 3).',
      math: 'dL/dw = 2(w − 3) is negative for w < 3 (the bowl falls to the right), zero at w = 3, positive for w > 3 (the bowl rises to the right). Downhill is always the opposite of the sign: move w by a step with the opposite sign of dL/dw.',
      ask: 'At w = 5, which way is downhill? (Left: the slope is +4, so decrease w.)',
      expect: 'Left, towards 3.',
      mistakes: 'Moving in the direction of the slope. A positive slope means uphill to the right, so go LEFT. Confusing the slope (−10) with the error (25) at the same spot.',
      next: 'What the size of the slope tells Ravi.',
    },
  });

  /* 11 ─ the size says how steep (Layout B) */
  const SZ = E.size;
  Deck.slide({
    id: 'c19-11', type: 'graph-exploration', title: 'The size says how steep',
    subtitle: 'The sign gave the direction. Now the size = the slope without its sign (Chapter 18), on the same practice bowl.',
    read: `The sign gives the direction; the size gives the steepness (the slope without its sign, as in Chapter 18). At \\(w = ${tm(SZ[0].w)}\\), far from the bottom, the slope is ${S.fmt(SZ[0].slope)}: size ${SZ[0].steep}, steep. At \\(w = ${tm(SZ[1].w)}\\), one step from the bottom, it is ${S.fmt(SZ[1].slope)}: size ${SZ[1].steep}, gentle. Both say “go right”, but one is ${S.fmt(SZ[0].steep / SZ[1].steep)} times steeper. <b>Far from the bottom the slope is big; near it, small.</b> In Chapter 21 this makes Ravi’s steps shrink by themselves near the bottom. Now, back to Ravi’s own curve.`,
    objective: 'Read the size of dL/dw as steepness: large far from the bottom, small near it.',
    concepts: ['Instantaneous rate of change'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.15"><svg viewBox="0 0 780 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Far from the bottom, \\(\\cw{w} = ${tm(SZ[0].w)}\\):<br>slope \\(\\cg{${tm(SZ[0].slope)}}\\), size <b>${SZ[0].steep}</b> — steep</p>
        <p class="lead" data-step="1">Near the bottom, \\(\\cw{w} = ${tm(SZ[1].w)}\\):<br>slope \\(\\cg{${tm(SZ[1].slope)}}\\), size <b>${SZ[1].steep}</b> — gentle</p>
        <div class="statement" data-step="2" style="margin-top:30px">Steep far away, gentle near the bottom. In Chapter 21 Ravi’s steps follow the slope, so they shrink as he gets close.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 640, 420], { ylabel: 'error L(w)' });
      const gs = SZ.map((p, i) => {
        const g = Plot.el('g', {}, G.over);
        tick(G, p.w, p.L, p.slope, 190, g, Plot.C.navy[0], 4);
        P4.dot(G, p.w, p.L, Plot.C.weight[0], 10, g);
        P4.text(g, i ? G.sx(p.w) + 8 : G.sx(0) + 14, G.sy(p.L) + (i ? -46 : -18), `slope ${S.fmt(p.slope)}`, { anchor: 'start', fill: Plot.C.grad[2], fs: 24 });
        return g;
      });
      ctx.onStep((s) => gs.forEach((g, i) => { g.style.opacity = ctx.print || s >= i ? 1 : 0; }));
    },
    notes: {
      objective: 'Size of the derivative = steepness, and it shrinks near the bottom.',
      explain: 'At w = −2 the slope is −10: steep. Step 1: at w = 2, one step from the bottom, the slope is −2: gentle. Same sign (both downhill to the right), very different size. Step 2: the bridge to gradient descent.',
      why: 'Chapter 21 moves w by a fixed fraction of the slope. Where the bowl is steep the steps are big; near the bottom the slope is small, so the steps become small automatically. That is why learning slows down and settles instead of overshooting forever.',
      math: 'Size = the slope with its sign removed, written |slope| in Chapter 18: |−10| = 10, |−2| = 2. For this bowl the size is 2 × (distance from the bottom): w = −2 is 5 away → 10; w = 2 is 1 away → 2.',
      ask: 'Where on the bowl is the size biggest between w = −2 and w = 8? (At the ends: size 10.)',
      expect: 'w = −2 and w = 8.',
      mistakes: 'Thinking −10 is "smaller" than −2 because it is more negative. Steepness compares sizes: 10 > 2.',
      next: 'Back to Ravi\'s real curve. First: where does its 275 come from?',
    },
  });

  /* 12 ─ back to Ravi, with numbers only: his error at w = 1, house by house; where 275 comes from (Layout B) */
  const PT = RV.pattern;
  Deck.slide({
    id: 'c19-12', type: 'numerical-example', scene: 'Scene 3', title: 'Back to Ravi: his error at w = 1, house by house',
    subtitle: `Now Ravi’s real numbers: rule ŷ = w × size + ${RV.b} at w = ${RV.w} (b held at ${RV.b}, as in Chapter 18).`,
    objective: 'Recompute Ravi’s error 275 at w = 1 house by house and see that it is the average of size².',
    read: [`We practised on the made-up bowl; now back to Ravi’s real error curve. He stands at \\(w = ${RV.w}\\), with b held at ${RV.b}. Each row is one sale: his rule predicts \\(1 \\times \\text{size} + ${RV.b}\\), the miss is prediction − price, and we square it. Look at the miss column: each miss is exactly the size, with a minus sign.`,
      `Average the five squared misses: ${RV.sumE2} ÷ ${RV.rows.length} = ${S.fmt(RV.coef)}, the same error Ravi had in Chapter 18. Because each miss is minus the size, each squared miss is size × size.`,
      `So <b>${S.fmt(RV.coef)} is simply the average of size × size</b> over Ravi’s five houses. Keep this number: next we see it hiding inside his whole error curve.`],
    concepts: ['Why derivatives are needed'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div class="col" style="flex:1.4">
        <table class="data" style="width:100%;font-size:26px;white-space:nowrap">
          <tr><th>Size \\(\\cx{x}\\)</th><th>Price \\(\\ct{y}\\)</th><th>Prediction<br><span class="muted small">1 × size + ${RV.b}</span></th><th>Miss<br><span class="muted small">prediction − price</span></th><th>Miss²</th></tr>
          ${RV.rows.map((r) => `<tr><td class="c-input">${r.x}</td><td>${r.y}</td><td class="c-pred">${r.yhat}</td><td class="c-loss">${S.fmt(r.e)}</td><td class="c-loss">(${S.fmt(r.e)})² = ${S.fmt(r.e2)}</td></tr>`).join('')}
          <tr data-step="1"><td colspan="4" class="b">average of miss²</td><td class="b c-loss">${RV.sumE2} ÷ ${RV.rows.length} = ${S.fmt(RV.coef)}</td></tr>
        </table>
      </div>
      <div class="col">
        <p class="lead" style="margin:0">Each miss is the size with a minus sign: ${RV.rows[0].yhat} − ${RV.rows[0].y} = ${S.fmt(RV.rows[0].e)}, size ${RV.rows[0].x}.</p>
        <p class="lead" data-step="1" style="margin:18px 0 0">Error at \\(\\cw{w} = ${RV.w}\\): <b class="c-loss">${S.fmt(RV.coef)}</b>, as in Chapter 18.</p>
        <div class="statement" data-step="2" style="margin-top:24px">${S.fmt(RV.coef)} = the average of size × size.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Remove the mystery of the 275 with plain arithmetic before it is used.',
      explain: 'Link back: the practice bowl had small numbers; Ravi\'s curve has big ones. Point at one row at a time: size 5, price 20; his rule with w = 1 predicts 1 × 5 + 10 = 15; miss 15 − 20 = −5; squared 25. Ask the class to spot the pattern in the miss column: −5, −10, −15, −20, −25, exactly minus the size. Step 1: average the squared misses, 1375 ÷ 5 = 275, the error Chapter 18 showed for w = 1. Step 2: so 275 is the average of size × size.',
      why: 'Without this, "275" appears from nowhere on the next slides. With it, it is just an average of five squares the learner computed.',
      math: 'Prices are exactly 2 × size + 10, so at w = 1 the miss is (1 − 2) × size = −size. Squared misses = size²: 25, 100, 225, 400, 625; sum 1375; mean 275. Units: (₹ lakh)².',
      ask: 'At w = 1, what is the miss on a house of size 30 that sold for 2 × 30 + 10 = 70? (40 − 70 = −30.)',
      expect: '−30: minus the size again.',
      mistakes: 'Averaging the sizes first and then squaring: 15 × 15 = 225, not 275. Square first, then average.',
      next: 'The same 275 inside Ravi\'s whole error curve.',
    },
  });

  /* 12b (id c19-20) ─ the pattern: Chapter 18's errors at w = 0..3 are 275 × (w − 2)² (Layout B: graph + table) */
  Deck.slide({
    id: 'c19-20', type: 'numerical-example', title: 'Ravi’s whole error curve is 275 × (w − 2)²',
    subtitle: `Chapter 18’s errors at w = ${PT.map((r) => r.w).join(', ')}, next to ${S.fmt(RV.coef)} × (w − 2)² (275: the last slide).`,
    objective: 'Check with numbers that Ravi’s error curve (b = 10) is 275(w − 2)²: a bowl with its bottom at w = 2.',
    read: [`The last slide found ${S.fmt(RV.coef)} at \\(w = ${RV.w}\\). What about other weights? Each click adds one weight w. Column 2 is \\(w - 2\\): how far w is from the true rule’s 2. Column 3 is house 1’s miss (size ${H.X[0]}): it is always \\((w - 2) \\times ${H.X[0]}\\). Column 4 squares \\(w - 2\\) and multiplies by ${S.fmt(RV.coef)}. The last column is Ravi’s error from Chapter 18.`, null, null, null,
      `Columns 4 and 5 match in every row. That is because every miss is \\((w - 2)\\) × size, so the error is \\((w - 2)^2\\) times the average of size × size, ${S.fmt(RV.coef)}.`,
      `So <b>Ravi’s error curve is \\(${S.fmt(RV.coef)}(w - 2)^2\\)</b>: the same bowl shape as our practice bowl, with its bottom at \\(w = 2\\) instead of 3, and ${S.fmt(RV.coef)} times taller. Next: its slope where Ravi stands. (Optional algebra for this: near the end.)`],
    concepts: ['Why derivatives are needed'],
    html: `
    <div class="row" style="gap:44px;align-items:center">
      <div style="flex:0.8"><svg viewBox="0 0 640 470" style="width:100%"></svg></div>
      <div class="col" style="flex:1.3">
        <table class="data" style="width:100%;font-size:24px;white-space:nowrap">
          <tr><th>\\(\\cw{w}\\)</th><th>\\(\\cw{w} - 2\\)</th><th>House 1 miss<br><span class="muted small">size ${H.X[0]}</span></th><th>\\(${S.fmt(RV.coef)} \\times (\\cw{w} - 2)^2\\)</th><th>Error<br><span class="muted small">Chapter 18</span></th></tr>
          ${PT.map((r, i) => `<tr data-step="${i + 1}"><td class="c-weight">${r.w}</td><td>${S.fmt(r.d)}</td><td>${S.fmt(r.miss1)} = ${S.fmt(r.d)} × ${H.X[0]}</td><td>${S.fmt(RV.coef)} × ${S.fmt(r.d2)} = <b>${S.fmt(r.rule)}</b></td><td class="b c-loss">${S.fmt(r.L)}</td></tr>`).join('')}
        </table>
        <p class="lead" data-step="${PT.length + 1}" style="margin:12px 0 0">The last two columns match.</p>
        <div class="statement" data-step="${PT.length + 2}" style="margin-top:12px">\\(\\cl{L(w)} = ${S.fmt(RV.coef)}(\\cw{w} - 2)^2\\): our bowl shape, bottom at \\(\\cw{w} = 2\\), ${S.fmt(RV.coef)} times taller.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const G = P4.raviGraph(body.querySelector('svg'), [130, 20, 600, 380], { ylabel: 'error L (MSE)' });
      const gs = PT.map((r) => {
        const g = Plot.el('g', {}, G.over);
        P4.dot(G, r.w, r.L, r.w === RV.w ? Plot.C.weight[0] : Plot.C.loss[0], 10, g);
        P4.text(g, G.sx(r.w) + (r.w ? 14 : 18), G.sy(r.L) + (r.L ? 8 : -20), S.fmt(r.L), { anchor: r.L ? 'start' : 'middle', fill: Plot.C.loss[2], fs: 22 });
        return g;
      });
      ctx.onStep((s) => gs.forEach((g, i) => { g.style.opacity = ctx.print || s >= i + 1 ? 1 : 0; }));
    },
    notes: {
      objective: 'See, with Chapter 18\'s own numbers, that Ravi\'s error curve is 275(w − 2)².',
      explain: 'Link back: the last slide found 275 at w = 1. One row per click: w = 0, 1, 2, 3. For each row read across: w − 2; house 1\'s miss is (w − 2) × 5 (e.g. at w = 0, prediction 10, price 20, miss −10 = −2 × 5); 275 × (w − 2)²; and Chapter 18\'s error. Point at the dot appearing on the curve. Then: the last two columns match. Then the formula and the shape: our bowl moved to bottom 2 and stretched 275 times.',
      why: 'Ravi\'s curve now has a formula of the same shape as the practice bowl, so the same shortcut idea will give its slope.',
      math: 'L(w) = (1/5) Σ (w·xᵢ + 10 − yᵢ)² with yᵢ = 2xᵢ + 10, so each miss is (w − 2)xᵢ and L = (w − 2)² × 1375 ÷ 5 = 275(w − 2)². The algebra is on the optional slide "why every miss is (w − 2) × size".',
      ask: 'Use the formula at w = 4. (275 × 2² = 1100.)',
      expect: '1100 — the same as at w = 0, two steps on the other side of the bottom.',
      mistakes: 'Squaring after multiplying: 275 × (−2) = −550, then squaring. Square (w − 2) first, then multiply by 275.',
      next: 'Ravi\'s slope at w = 1.',
    },
  });

  /* 13 ─ Ravi's slope at w = 1, with numbers (Layout B: graph + working) */
  const STR = RV.stretch;
  Deck.slide({
    id: 'c19-13', type: 'step-calculation', title: 'Ravi’s slope at w = 1',
    subtitle: `His curve ${S.fmt(RV.coef)} × (w − 2)² from the last slide, in two small steps.`,
    read: [`Now the chapter question, on Ravi’s curve. Step 1 ignores the ${S.fmt(RV.coef)}. The bowl \\((w - 2)^2\\) is our practice bowl with its bottom at 2 instead of 3, so the same shortcut works: subtract 2, then double. At \\(w = ${RV.w}\\): \\(2 \\times (${RV.w} - 2) = ${tm(RV.unit)}\\).`,
      `Step 2 puts the ${S.fmt(RV.coef)} back. Every height is ${S.fmt(RV.coef)} times bigger, so every rise is too, while the run stays the same. From \\(w = 1\\) to \\(w = 2\\): the small bowl drops ${S.fmt(-STR.small)}, Ravi’s drops ${S.fmt(-STR.big)}. So his slope is \\(${S.fmt(RV.coef)} \\times (${tm(RV.unit)}) = ${tm(RV.rule)}\\).`,
      `A check the slow way: Chapter 18’s two-point slopes from \\(w = ${RV.w}\\), with the second point ever closer: ${RV.secants.map((r) => S.fmt(r.slope)).join(', ')} (faint orange lines), heading to ${S.fmt(RV.rule)}.`,
      `<b>This answers the chapter question.</b> Right where Ravi stands the slope is ${S.fmt(RV.rule)}. Negative: downhill is to the right, so he should <b>increase w</b>. Size ${S.fmt(-RV.rule)}: very steep ground. Next, one tempting mistake about slopes.`],
    objective: 'Compute the derivative of Ravi’s error curve at w = 1 and read its sign and size.',
    concepts: ['Derivative notation dL/dw'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 740 520" style="width:100%"></svg></div>
      <div class="col" style="flex:1.15">
        <p class="lead" style="margin:0"><b>1.</b> Slope of \\((\\cw{w} - 2)^2\\): subtract 2, then double.<br>At \\(\\cw{w} = ${RV.w}\\): \\(2 \\times (${RV.w} - 2) = \\cg{${tm(RV.unit)}}\\)</p>
        <p class="lead" data-step="1" style="margin:16px 0 0"><b>2.</b> ${S.fmt(RV.coef)} times taller → every rise ${S.fmt(RV.coef)} times bigger, same run.<br>\\(\\cg{\\dfrac{dL}{dw}} = ${S.fmt(RV.coef)} \\times (${tm(RV.unit)}) = \\cg{${tm(RV.rule)}}\\)</p>
        <p class="lead" data-step="2" style="margin:16px 0 0">Check, Chapter 18’s closer and closer points:<br>${RV.secants.map((r) => `<span class="c-grad">${S.fmt(r.slope)}</span>`).join(', ')} → heading to ${S.fmt(RV.rule)}</p>
        <div class="statement" data-step="3" style="margin-top:20px">Negative: downhill is to the right → Ravi should <b>increase w</b>.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.raviGraph(svg, [130, 20, 580, 420], { ylabel: 'error L (MSE)' });
      const sg = Plot.el('g', {}, G.over), cp = G.plot.getAttribute('clip-path');
      RV.secants.forEach((r) => {
        const a = RV.w, m = r.slope, c = P4.mse(a, RV.b) - m * a;
        Plot.el('line', { x1: G.sx(-0.5), y1: G.sy(m * -0.5 + c), x2: G.sx(4.5), y2: G.sy(m * 4.5 + c), stroke: Plot.C.grad[0], 'stroke-width': 2, opacity: 0.45, 'clip-path': cp }, sg);
      });
      tick(G, RV.w, RV.L, RV.rule, 200, G.over, Plot.C.navy[0], 4);
      P4.dot(G, RV.w, RV.L, Plot.C.weight[0], 11, G.over);
      P4.text(G.over, G.sx(RV.w) + 16, G.sy(RV.L) - 26, `Ravi: w = ${RV.w}, error ${S.fmt(RV.L)}`, { anchor: 'start', fill: Plot.C.weight[2], fs: 24 });
      ctx.onStep((s) => { sg.style.opacity = ctx.print || s >= 2 ? 1 : 0; });
    },
    notes: {
      objective: 'Close the loop with the opening question, on Ravi\'s real numbers.',
      explain: 'Link back: the last slide gave Ravi\'s curve, 275 × (w − 2)². Step 0: ignore the 275; (w − 2)² is our bowl moved to bottom 2, so subtract 2 and double: at w = 1, 2 × (−1) = −2. Step 1: put the 275 back. Every height is 275 times bigger, so every rise is too and the run is unchanged: from w = 1 to 2 the small bowl drops 1, Ravi\'s curve drops 275. So the slope is 275 × (−2) = −550. Step 2: point at the faint orange lines: Chapter 18\'s explorer slopes −275, −412.5, −522.5, −547.25, closing in on −550. Step 3: the decision.',
      why: 'This answers the chapter question: at w = 1, downhill is to the right, and it is very steep (size 550).',
      math: 'dL/dw = 275 × 2(w − 2) = 550(w − 2) (constant-multiple rule: scaling a curve scales its slopes). At w = 1: −550, in (₹ lakh)² per unit of w. Numerical check: NN.derivative.numeric gives −550.000.',
      ask: 'Where on Ravi\'s curve is the slope zero? (w = 2, the true price rule.)',
      expect: 'w = 2: subtract 2 gives 0, and 275 × 0 = 0.',
      mistakes: 'Forgetting the 275 and answering −2. The 275 multiplies the slope too.',
      next: 'A tempting wrong conclusion about zero slope.',
    },
  });

  /* 14 ─ misconception, with a picture: the practice bowl and the same bowl lifted by 4 (both flat at w = 3) */
  const LF = E.lifted;
  const MC = T.misconception({
    title: 'Zero slope does not mean zero error',
    myth: 'When dL/dw = 0, the error is 0 — the model is perfect.',
    fact: 'dL/dw = 0 only means the curve is <b>flat</b> there: the bottom of the bowl.',
    spec: {
      id: 'c19-14',
      read: `Ravi’s slope was ${S.fmt(RV.rule)}; at his bottom, \\(w = ${H.trueRule.w}\\), it is 0, and so is his error. That makes a tempting belief easy: “zero slope means zero error”. It is false. Zero slope only says the curve is <b>flat</b> there. The picture shows our practice bowl and the same bowl lifted by ${LF.lift} (made up). Both are flat at \\(w = ${LF.w}\\), but the lifted one still has error ${LF.L} there, as real noisy sales would. <b>Zero slope means “lowest point”, not “perfect”.</b> Now check yourself.`,
      objective: 'Separate “the slope is zero” from “the error is zero”.',
      notes: {
        explain: 'Link back: Ravi\'s slope is 0 at w = 2, where his error is also 0 — that coincidence breeds the belief. Belief, then fact (step 1), then the picture (step 2): point at the lower red bowl (bottom error 0) and the upper made-up bowl, the same bowl lifted by 4. Point at both flat dark lines at w = 3: same zero slope, different error (0 and 4). Ravi\'s five sales lie exactly on a line, so his bottom reaches 0; real, noisy sales give a bottom above 0, like the upper bowl.',
        math: 'For L(w) = (w − 3)² + 4 the slope is still 2(w − 3): zero at w = 3, where L = 4. Adding a constant lifts the curve but leaves every slope unchanged. Flat points can also be plateaus or saddles (Chapter 17).',
        ask: 'Does adding 4 to every error change where the bottom is? (No — the slopes are unchanged.)',
        expect: 'No: the bottom stays at w = 3, but the error there is 4, not 0.',
        mistakes: 'Training "until the error is 0". Training stops when the slopes are (nearly) zero.',
        next: 'Check yourself.',
      },
    },
  });
  MC.html += `<div class="row" data-step="2" style="gap:40px;align-items:center;margin-top:20px">
      <div style="flex:1.3"><svg viewBox="0 0 760 330" style="width:100%"></svg></div>
      <p class="note" style="flex:1;margin:0">Ravi’s five sales lie exactly on a line, so his bottom is at error 0. Real sales are noisy: even the best line misses a little, so the bottom sits above 0, like the upper (made-up) bowl.</p></div>`;
  MC.mount = (body) => {
    const G = Plot.graph(body.querySelector('svg'), { x: [-1, 9], y: [0, 16], box: [100, 16, 740, 250], xticks: [0, 2, 4, 6, 8], yticks: [0, 4, 8, 12, 16], xlabel: 'weight w', ylabel: 'error L', fs: 22 });
    G.curve(Q.f, { stroke: Plot.C.loss[0], 'stroke-width': 4 });
    G.curve((w) => Q.f(w) + LF.lift, { stroke: Plot.C.loss[0], 'stroke-width': 4, 'stroke-dasharray': '10 7' });
    // labels sit in the empty corner right of the bowls, joined to their flat spots by thin leader lines
    [[0, 0.8, 'flat, error 0'], [LF.L, 3.4, `flat, error ${LF.L} (lifted)`]].forEach(([L, ly, t]) => {
      tick(G, LF.w, L, LF.slope, 110, G.over, Plot.C.navy[0], 4);
      P4.seg(G, LF.w + 0.75, L, 5.4, ly, Plot.C.op[0], { w: 1.5, parent: G.over });
      P4.dot(G, LF.w, L, Plot.C.weight[0], 8, G.over);
      P4.text(G.over, G.sx(5.5), G.sy(ly) + 7, t, { anchor: 'start', fill: Plot.C.navy[0], fs: 22 });
    });
  };
  Deck.slide(MC);

  /* 15 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `The bowl \\(\\cl{L(w)} = (\\cw{w} - 3)^2\\) has slope \\(\\cg{dL/dw} = 2(\\cw{w} - 3)\\).<br>Ravi stands at \\(\\cw{w} = ${K.w}\\).<br>(a) What is the slope there?<br>(b) Should w increase or decrease?`,
    work: `<span class="muted">Hint: put ${K.w} in place of w. Then use the sign: negative → increase, positive → decrease.</span>`,
    answer: `<div class="math-md">\\(2(${K.w} - 3) = 2 \\times ${K.w - Q.c} = \\cg{${S.fmt(K.d)}}\\)</div><div class="small" style="margin-top:10px">Positive: the bowl rises to the right, so downhill is to the left → <b>decrease w</b> (towards 3).</div>`,
    spec: {
      id: 'c19-15',
      read: [`Your turn, on the practice bowl. You are given the shortcut \\(2(w - 3)\\) and Ravi’s position, \\(w = ${K.w}\\). For (a), put ${K.w} in place of w and work it out. For (b), use the sign: negative means downhill is to the right (increase w); positive means downhill is to the left (decrease w). Commit to both answers; the next step reveals them.`,
        `\\(2(${K.w} - 3) = 2 \\times ${K.w - Q.c} = ${S.fmt(K.d)}\\). The slope is positive, so the bowl rises to the right and downhill is to the left: <b>decrease w</b>, towards the bottom at 3. A common slip is to move <i>with</i> the sign — that walks uphill. Next, an optional look at where the shortcut comes from.`],
      objective: 'Evaluate the slope with the shortcut and turn its sign into a direction.',
      notes: {
        explain: 'Give 30 seconds. Part (b) is the one that matters for learning.',
        expect: '(a) 2(7 − 3) = 2 × 4 = 8. (b) Positive → decrease w. (The error there is (7 − 3)² = 16, for anyone who computes it — not needed.)',
        mistakes: 'Increasing w because the slope is positive (moving uphill). Computing (7 − 3)² = 16 and calling it the slope.',
        ask: 'Is w = 7 steeper or gentler than w = −2? (Gentler: size 8 versus 10.)',
        next: 'For the curious: where the shortcut comes from.',
      },
    },
  }));

  /* 16 ─ optional: where 2w comes from (Layout C) */
  Deck.slide(T.derive({
    title: 'For the curious: why w² has slope 2w',
    intro: 'Optional. Rise over run between \\(\\cw{w}\\) and \\(\\cw{w} + h\\) on the curve \\(\\cw{w}^2\\), then shrink the gap \\(h\\).',
    rows: [
      { lhs: '\\dfrac{(w+h)^2 - w^2}{h}', rhs: '\\dfrac{w^2 + 2wh + h^2 - w^2}{h}', why: 'expand (w + h)²' },
      { lhs: '', rhs: '\\dfrac{2wh + h^2}{h}', why: 'w² − w² = 0' },
      { lhs: '', rhs: '2w + h', why: 'divide each term by h' },
      { lhs: '', rel: '\\xrightarrow{\\;h \\to 0\\;}', rhs: '\\cg{2w}', why: 'shrink the gap: h vanishes' },
    ],
    result: `Written \\(\\dfrac{d}{dw}w^2 = \\lim\\limits_{h \\to 0} \\dfrac{(w+h)^2 - w^2}{h} = \\cg{2w}\\). At \\(w = ${tm(E.sq.w)}\\): \\(\\cg{${tm(E.sq.d)}}\\).`,
    spec: {
      id: 'c19-16', tag: 'Optional',
      read: `Optional: why the shortcut is not magic. We do what the gap table did, rise ÷ run with a small gap h, but with letters, on the simplest bowl, \\(w^2\\). Each line does one thing: expand \\((w + h)^2\\), cancel the two \\(w^2\\), divide by h. That leaves \\(2w + h\\). Now shrink the gap: h vanishes, so <b>the slope of \\(w^2\\) is \\(2w\\)</b>. The symbol lim (“limit”) means “the value it heads to as h shrinks”, like ${SEC.slice(1, 4).map((r) => S.fmt(r.slope, 4)).join(', ')}, … heading to ${S.fmt(E.dL)}.`,
      objective: 'For the curious: derive the slope of w² from two close points.',
      concepts: ['Derivative of x²'],
      notes: {
        objective: 'One derivation, so the shortcut is not magic. Skip if time is short.',
        prereq: 'Expanding (a + b)² = a² + 2ab + b².',
        explain: 'Exactly what the table on slide 6 did, but with letters: rise over run with gap h, expand, cancel, divide, then let h shrink to 0. One line per click. The result line shows the formal notation.',
        math: 'lim (read "the limit as h goes to 0") means "the value the expression heads to as h shrinks towards 0", like −9, −9.9, −9.99 heading to −10. We cannot simply set h = 0 at the start: that would be 0 ÷ 0. At w = −5: 2 × (−5) = −10.',
        ask: 'At w = −5 with gap h = 0.1, what does 2w + h give? (−9.9.) And as h shrinks? (−10, the same pattern as the gap table.)',
        expect: 'd/dw w² = 2w; at w = −5, 2w + h = −10 + h → −10.',
        mistakes: '(w + h)² = w² + h² (forgetting the middle term 2wh). That middle term IS the slope.',
        next: 'A second optional slide: the algebra behind Ravi\'s 275(w − 2)².',
      },
    },
  }));

  /* 16b (id c19-21) ─ optional: the algebra behind slide "275 × (w − 2)²" (moved off the main path) */
  Deck.slide(T.derive({
    title: 'For the curious: why every miss is (w − 2) × size',
    intro: `Optional: the “275 × (w − 2)²” table, with letters. Price \\(2\\cx{x} + ${RV.b}\\), prediction \\(\\cw{w}\\cx{x} + ${RV.b}\\).`,
    rows: [
      { lhs: '\\text{miss}', rhs: `(\\cw{w}\\cx{x} + ${RV.b}) - (2\\cx{x} + ${RV.b})`, why: 'prediction − price' },
      { lhs: '', rhs: '\\cw{w}\\cx{x} - 2\\cx{x} = (\\cw{w} - 2)\\,\\cx{x}', why: `the two ${RV.b}s cancel` },
      { lhs: '\\text{miss}^2', rhs: '(\\cw{w} - 2)^2 \\times \\cx{x}^2', why: 'square both parts' },
      { lhs: '\\cl{L(w)}', rel: '=', rhs: `(\\cw{w} - 2)^2 \\times \\dfrac{${RV.sq.join(' + ')}}{${RV.sizes.length}} = \\cl{${S.fmt(RV.coef)}(\\cw{w} - 2)^2}`, why: 'average over the houses' },
    ],
    result: `Check at \\(\\cw{w} = ${RV.w}\\): \\(${S.fmt(RV.coef)} \\times (${RV.w} - 2)^2 = \\cl{${S.fmt(RV.L)}}\\), as in the house-by-house table.`,
    spec: {
      id: 'c19-21', tag: 'Optional',
      read: `Optional, like the last slide. Earlier, a table showed with numbers that Ravi’s error is \\(${S.fmt(RV.coef)}(w - 2)^2\\). Here is why, with letters. Each line does one thing: write the miss, cancel the two ${RV.b}s, square, then average over the five houses. <b>Every miss is \\((w - 2)\\) × size</b>, so \\((w - 2)^2\\) is shared by all five houses and the average of size × size, ${S.fmt(RV.coef)}, is what remains. The check at the bottom gives ${S.fmt(RV.L)}, as before. Next: the five slope rules.`,
      objective: 'For the curious: derive L(w) = 275(w − 2)² for Ravi’s data with b = 10.',
      concepts: ['Why derivatives are needed'],
      notes: {
        objective: 'Show the algebra behind the 275(w − 2)² table. Skip if time is short: the table already convinced the class.',
        explain: 'One line per click. Point at the two 10s cancelling, then at (w − 2) pulled out of each miss. Squaring gives (w − 2)² × size²; averaging, the (w − 2)² is the same for every house, so it stays in front and the average of the size² values, 1375 ÷ 5 = 275, is left. The result line checks w = 1.',
        math: 'L(w) = (1/5) Σ (w·xᵢ + 10 − yᵢ)² with yᵢ = 2xᵢ + 10 = (w − 2)² · (1/5) Σ xᵢ² = 275(w − 2)².',
        ask: 'Why does the 10 not matter here? (Ravi\'s rule and the true prices use the same b = 10, so it cancels.)',
        expect: 'Both have + 10, so the difference has none.',
        mistakes: 'Writing (w − 2)² × x instead of × x²: both parts of the miss are squared.',
        next: 'The five rules that give the shortcut.',
      },
    },
  }));

  /* 17 ─ optional: the five rules the course uses, applied to (w − 3)² */
  const RULES5 = [
    ['A constant', '9', '0', 'it is 9 at every w: it never rises'],
    ['A number times w', '-6w', '-6', `w = ${E.lin.map((r) => r.w).join(', ')} gives ${E.lin.map((r) => S.fmt(r.v)).join(', ')}: down 6 per step`],
    ['A square (power rule)', 'w^2', '2w', 'the “why w² has slope 2w” slide'],
    ['A number times a curve', '275\\,(w-2)^2', '275 \\times 2(w-2)', `${S.fmt(RV.coef)} times taller, ${S.fmt(RV.coef)} times steeper (Ravi’s slope)`],
    ['A sum', '9 - 6w + w^2', '0 - 6 + 2w', 'add the slopes of the pieces'],
  ];
  Deck.slide({
    id: 'c19-17', type: 'formula', title: 'Five rules give the shortcut (used again in Chapter 20)',
    subtitle: `Why the shortcut works, and the only slope rules this course needs (Chapter 20 uses them). (w − 3)² multiplied out is 9 − 6w + w²: at w = ${E.expand.w}, (${E.expand.w} − 3)² = ${E.expand.square} and 9 − ${6 * E.expand.w} + ${E.expand.w ** 2} = ${E.expand.parts}.`,
    read: `Now the toolbox: five small rules give every slope we need. A constant is flat: slope 0. A number times w is a line: its slope is that number. A square: \\(w^2\\) has slope \\(2w\\) (the “why w²” slide). A number times a curve multiplies the slope too: that is why Ravi’s slope was ${S.fmt(RV.coef)} × 2(w − 2). A sum: add the slopes of the pieces. Multiply out \\((w - 3)^2 = 9 - 6w + w^2\\): its slope is \\(0 - 6 + 2w = 2(w - 3)\\), <b>our shortcut, explained</b>.`,
    objective: 'Use the constant, number-times-w, square, constant-multiple and sum rules to get 2(w − 3).',
    concepts: ['Derivative of a constant', 'Derivative of a linear function', 'Derivative of x²', 'Power rule'],
    html: `
    <table class="data" style="width:100%">
      <tr><th>Rule</th><th style="text-align:center">Curve</th><th style="text-align:center">Slope</th><th style="text-align:left">Why</th></tr>
      ${RULES5.map((r, i) => `<tr ${i ? `data-step="${i}"` : ''}><td class="b">${r[0]}</td><td style="text-align:center" class="math-sm">\\(${r[1]}\\)</td><td style="text-align:center" class="math-sm">\\(\\cg{${r[2]}}\\)</td><td style="text-align:left" class="muted small">${r[3]}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="${RULES5.length}" style="margin-top:34px">\\((\\cw{w} - 3)^2 = 9 - 6\\cw{w} + \\cw{w}^2\\) has slope \\(0 - 6 + 2\\cw{w} = \\cg{2(\\cw{w} - 3)}\\).</div>`,
    notes: {
      objective: 'A small toolbox: enough for every derivative in Part 4. Chapter 20 uses it — present this slide.',
      explain: 'Link back: the optional slides showed where 2w and 275 come from; now the toolbox. Point at the subtitle check at w = 5 first, so 9 − 6w + w² is not a leap. One rule per click; read the Why column aloud with its numbers. The examples are not random: 9, −6w and w² are the three pieces of (w − 3)² = 9 − 6w + w², and 275(w − 2)² is Ravi\'s curve. The last click puts the pieces together.',
      math: 'Constant: d/dw 9 = 0. Number times w: d/dw (aw) = a. Square: d/dw w² = 2w; this is the power rule wᵏ → k·wᵏ⁻¹ with k = 2 (the only power this course uses here). Constant multiple: d/dw (c·f) = c × (slope of f). Sum: d/dw (f + g) = slope of f + slope of g. Chapter 20 uses exactly these rules to find the slopes of (wx + b − y)².',
      ask: 'Slope of 4w + 1? (4.) Of 7? (0.) Of 3w²? (6w.)',
      expect: '4, 0, 6w.',
      mistakes: 'Slope of a constant = the constant (d/dw 9 = 9). Constants have slope 0. Writing 2(w − 3) = 2w − 3 instead of 2w − 6.',
      next: 'Words to symbols.',
    },
  });

  /* 18 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['slope right here, at one point', 'derivative', '\\(\\cg{\\dfrac{dL}{dw}},\\ \\ L\'(w)\\)', 'c-grad', 'this chapter'],
      ['the straight line seen when zoomed in', 'tangent line', '\\(\\text{slope} = \\cg{dL/dw}\\)', '', 'this chapter'],
      ['line through two points of a curve', 'secant line', '\\(\\dfrac{L(w+h) - L(w)}{h}\\)', '', 'this chapter'],
      ['the shortcut for our bowl', 'derivative of (w − 3)²', '\\(\\cg{2(w - 3)}\\)', 'c-grad', 'this chapter'],
      ['slope between two far-apart points', 'average slope', '\\(\\Delta y / \\Delta x\\)', '', 'Chapter 18'],
    ],
    spec: {
      id: 'c19-18',
      read: `This table gathers the chapter’s new words. Read each row left to right: the plain phrase from Ravi’s story, the name mathematicians use, and its symbol. The derivative \\(\\frac{dL}{dw}\\) is also written \\(L'(w)\\), read “L prime of w”. In the secant row, h is the gap between the two points. The last row is Chapter 18’s average slope, so you can see what changed: the two points moved together into one. The orange entries will become <i>gradients</i> in Chapter 20.`,
      objective: 'Map story words to derivative vocabulary and notation.',
      notes: {
        explain: 'One row per click. Say each story phrase first, then the course term, then point at the symbol.',
        ask: 'What changes between the last row (average slope) and the first (derivative)? (The two points move together until they are one.)',
        expect: 'The gap h shrinks towards 0: the average slope over a stretch becomes the slope at one point.',
        mistakes: 'Using "tangent" and "secant" the wrong way round. Secant: through two points. Tangent: touches at one point.',
        math: 'h is the gap between the two points. L′(w), read "L prime of w", is another way to write dL/dw. Orange marks quantities that will become gradients (Chapter 20).',
        next: 'Summary.',
      },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 19 in four takeaways',
    lines: [
      { h: 'Zoom in', d: 'a smooth curve looks straight: one slope at each point', c: 'grad' },
      { h: 'Derivative dL/dw', d: `the slope at one point: ${S.fmt(E.dL)} at w = ${S.fmt(W0)} on the practice bowl`, c: 'loss' },
      { h: 'Sign and size', d: 'sign: which way is downhill; size: how steep', c: 'weight' },
      { h: 'Shortcut', d: `(w − 3)² → 2(w − 3): subtract 3, double. Ravi at w = ${RV.w}: ${S.fmt(RV.coef)} × 2 × (${RV.w} − 2) = ${S.fmt(RV.rule)}, so go right`, c: 'input' },
    ],
    next: { num: 20, title: 'Partial derivatives and the gradient', text: 'Ravi tunes two numbers, w and b. Hold one still and take the slope for the other: two partial derivatives, together called the gradient.' },
    spec: {
      id: 'c19-19',
      read: `Chapter 19 answered its question. Zoomed in, a smooth curve looks straight, so it has one slope at each point: the <b>derivative</b> \\(\\frac{dL}{dw}\\). Its sign says which way is downhill (move w against it); its size, how steep. A shortcut gives it at once: \\(2(w - 3)\\) on the practice bowl; on Ravi’s curve \\(${S.fmt(RV.coef)}(w - 2)^2\\), ${S.fmt(RV.coef)} × 2 × (${RV.w} − 2) = ${S.fmt(RV.rule)} where he stands: go right. But we held b at ${RV.b}. Chapter 20, <b>Partial derivatives and the gradient</b>, gives one slope for w and one for b.`,
      objective: 'Consolidate the chapter and preview Chapter 20.',
      notes: {
        explain: 'Same four outcomes as the objectives, in the same order. Then point at the "Next" column: holding b at 10 was a simplification.',
        ask: '"At w = 0 on (w − 3)², what is the slope and which way should w move?"',
        expect: '2(0 − 3) = −6: negative, so increase w (go right).',
        mistakes: 'Moving with the sign of the slope (uphill). Treating dL/dw as a fraction.',
        next: 'Chapter 20: holding b at 10 was a simplification. Next we find a slope for w and a slope for b separately — partial derivatives — and put them together as the gradient.',
      },
    },
  }));
})();
