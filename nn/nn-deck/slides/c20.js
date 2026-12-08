/* ===========================================================
   Chapter 20 — Partial derivatives and the gradient   (Part 4 · CORE)
   Story: Ravi's error depends on two knobs, w and b. Freeze one, move the other: an ordinary
   Chapter-19 slope for each knob (two partial derivatives). Together they form the gradient.
   Numbers first: house 1 alone gives the bowls 25(w − 3)² and (b − 15)², whose slopes −100 and −20
   reveal the pattern 2 × miss × size and 2 × miss; averaging over five houses gives (−700, −40).
   The general algebra (expanding the square) is on two OPTIONAL slides (c20-06, c20-07).
   Display order ≠ id order: 01 02 03 04 05 20 21 08 06 07 09 10 11 12 13 14 15 16 17 18 19.
   Numbers: NN.ex.p04.ch20 — the point (w, b) = (1, 5) with error 450 on the five sales.
   =========================================================== */
(function () {
  const S = NN.scalar, Gr = NN.gradient, P = NN.part04, H = NN.data.houses5, P4E = NN.ex.p04, E = P4E.ch20, P4 = window.P4;
  const PT = E.pt, ONE = E.one, R = E.rows, n = E.n, H1 = H.rows[0], BW = E.bowl, NU = E.nudge, RV19 = P4E.ch19.ravi;
  const LEVELS = [25, 100, 450, 1000];
  const fmt = (v, d = 2) => S.fmt(v, d);
  const tm = (v) => S.fmt(v).replace('−', '-');           // number for TeX
  const BEST = H.trueRule;                                  // (2, 10)

  /** map of Ravi's error over (w, b) with exact equal-error rings */
  const contourMap = (svg, box, o = {}) => {
    const G = Plot.graph(svg, { x: [0, 4], y: [-20, 40], box: box || [110, 30, 620, 420], xticks: [0, 1, 2, 3, 4], yticks: [-20, -10, 0, 10, 20, 30, 40], xlabel: 'weight w', ylabel: 'bias b', fs: 24 });
    LEVELS.forEach((lv) => {
      const pts = P.contour(H.X, H.Y, lv, 240);
      Plot.el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${G.sx(p.w).toFixed(1)},${G.sy(p.b).toFixed(1)}`).join('') + 'Z', fill: 'none', stroke: Plot.C.loss[0], 'stroke-width': lv === E.loss ? 3.5 : 2, opacity: lv === E.loss ? 1 : 0.55 }, G.plot);
      const vis = pts.filter((p) => p.w > 0.25 && p.w < 3.75 && p.b > -17 && p.b < 33);
      if (vis.length && !(o.skip || []).includes(lv)) { const top = vis.reduce((a, p) => (p.b > a.b ? p : a)); halo(G.over, G.sx(top.w), G.sy(top.b) - 8, `L = ${lv}`, Plot.C.loss[2]); }
    });
    Plot.el('path', { d: `M${G.sx(BEST.w) - 9},${G.sy(BEST.b)} L${G.sx(BEST.w) + 9},${G.sy(BEST.b)} M${G.sx(BEST.w)},${G.sy(BEST.b) - 9} L${G.sx(BEST.w)},${G.sy(BEST.b) + 9}`, stroke: Plot.C.pred[0], 'stroke-width': 3 }, G.plot);
    P4.text(G.over, G.sx(BEST.w) + 14, G.sy(BEST.b) + 34, `lowest error (${BEST.w}, ${BEST.b})`, { anchor: 'start', fill: Plot.C.pred[2], fs: 22 });
    return G;
  };

  /** label with a white halo, readable on top of the rings */
  const halo = (parent, x, y, text, fill, anchor) => Plot.el('text', { x, y, 'text-anchor': anchor || 'middle', 'font-size': 22, 'font-weight': 700, fill, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', text }, parent);

  /** one house's error as ONE knob moves: a bowl with Ravi's dot and the tangent there */
  const bowlGraph = (svg, o) => {
    const G = Plot.graph(svg, { x: o.x, y: [0, 250], box: [110, 50, 520, 330], xticks: o.xt, yticks: [0, 100, 200], xlabel: o.xl, ylabel: 'error of house 1, ℓ', fs: 24 });
    G.curve(o.f, { stroke: Plot.C.loss[0], 'stroke-width': 4 });
    const L0 = o.f(o.at), m = o.m, x1 = o.at - o.span, x2 = o.at + o.span;
    Plot.el('line', { x1: G.sx(x1), y1: G.sy(L0 + m * (x1 - o.at)), x2: G.sx(x2), y2: G.sy(L0 + m * (x2 - o.at)), stroke: Plot.C.grad[0], 'stroke-width': 3.5 }, G.plot);
    P4.dot(G, o.at, L0, Plot.C[o.col][0], 10, G.over);
    P4.text(G.over, G.sx(o.at) + 22, G.sy(L0) - 30, `${o.name} = ${o.at}: ℓ = ${fmt(L0)}`, { anchor: 'start', fill: Plot.C[o.col][2], fs: 22 });
    P4.text(G.over, G.sx(o.at) + 22, G.sy(L0) - 2, `slope here ${fmt(m)}`, { anchor: 'start', fill: Plot.C.grad[2], fs: 22 });
    P4.text(svg, 110, 30, o.title, { anchor: 'start', fill: Plot.C[o.col][2] });
    return G;
  };

  Deck.chapter({ id: 'c20', part: 4, num: 20, title: 'Partial derivatives and the gradient', complete: true,
    question: 'Ravi has two knobs, w and b. How do we find a slope for each one, and which way should each move?' });

  /* 1 ─ opening */
  const OP = T.opener({
    num: 20, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Partial derivatives and the gradient', questionStep: 1,
    question: 'Ravi has two knobs, w and b. How do we find a slope for each one, and which way should each move?',
    spec: {
      id: 'c20-01', objective: 'Pose the chapter question: how do we measure a slope for each knob when the error depends on two knobs?',
      read: `Chapter 19 gave Ravi the slope right where he stands: at \\(w = ${RV19.w}\\) it was <b>${fmt(RV19.rule)}</b>, so he should increase w. But there was a catch: we <b>held the bias b at ${RV19.b}</b>, so only one knob could move. In real life both knobs are wrong and both can move. Moving w changes the error one way, moving b another. So Ravi needs <b>one slope for each knob</b>. This chapter finds both, and puts them together into one object called the gradient.`,
      notes: {
        prereq: 'Chapter 19: the derivative dL/dw = slope at one point; the shortcut 2(w − 3) on the practice bowl; Ravi\'s slope −550 at w = 1 with b held at 10. Chapter 17: the error map over (w, b).',
        explain: 'Point at the grey line: Chapter 19\'s answer, −550, but only because b was frozen at 10. Click: the chapter question. Today both knobs are free, so we need two slopes.',
        why: 'A neuron has a weight AND a bias (and real networks have millions of knobs). Learning needs a slope for every one of them.',
        ask: '"Walking on a hillside, is the slope the same going north as going east?"',
        expect: 'No. A hillside has a different steepness in each direction. We will measure two directions: along w and along b.',
        mistakes: 'Thinking the −550 from Chapter 19 is still Ravi\'s slope. It was measured with b fixed at 10; at a different b the slope is different.',
        next: 'What you will be able to do by the end.',
      },
    },
  });
  OP.html = OP.html.replace('<div class="op-q"', `<p class="lead muted" style="margin:0 0 26px;max-width:1150px">Chapter 19: with b held at ${RV19.b}, Ravi’s slope at w = ${RV19.w} was ${fmt(RV19.rule)}. But b is a knob too.</p><div class="op-q"`);
  Deck.slide(OP);

  /* 2 ─ objectives (plain words; symbols come later) */
  Deck.slide(T.objectives({
    items: [
      { h: 'Freeze one, move one', d: 'each knob gets an ordinary Chapter-19 slope', c: 'weight' },
      { h: 'A shortcut for both slopes', d: 'from each house’s miss and size', c: 'bias' },
      { h: 'The gradient', d: 'both slopes written as one pair', c: 'grad' },
      { h: 'It points uphill', d: 'so Ravi will walk the other way', c: 'loss' },
    ],
    footnote: 'Outcome: at any w and b, you can find the slope for w and the slope for b, and say which way each knob should move.',
    spec: {
      id: 'c20-02', objective: 'State what learners will be able to do by the end of the chapter.',
      read: `Here is the plan in four steps. First, a trick that turns the two-knob problem back into Chapter 19: <b>freeze one knob and move only the other</b>. Then a shortcut that gives both slopes from simple numbers about each house, without measuring. Then we write the two slopes together as one pair, the <b>gradient</b>. Last, what the gradient tells Ravi: it points <b>uphill</b>, so he must walk the other way. That is exactly what Chapter 21 needs.`,
      notes: {
        explain: 'Read the four cards left to right; the summary repeats them in the same order. No new symbols yet: the curly ∂ and ∇ arrive only once their meaning is clear.',
        prereq: 'Derivative = slope at one point (Chapter 19). The error L = average of squared misses (Chapter 15).',
        ask: 'Which card tells Ravi which way to move? (The last: the gradient points uphill, so he goes the other way.)',
        expect: 'Card 4.',
        mistakes: 'Expecting brand-new mathematics. Every slope in this chapter is an ordinary Chapter-19 slope; only the bookkeeping is new.',
        next: 'Ravi\'s new starting point on the error map.',
      },
    },
  }));

  /* 3 ─ problem: the map, a new start, two different nudges (Layout B) */
  Deck.slide({
    id: 'c20-03', type: 'problem-statement', scene: 'Scene 1', title: 'Two knobs: the error depends on both',
    subtitle: 'New start: both knobs wrong. The map (Chapter 17) shows Ravi’s error for every w and b; each ring joins points with equal error.',
    read: [`A fresh start for Ravi: <b>both</b> knobs are wrong now, \\(w = ${PT.w}\\) and \\(b = ${PT.b}\\) (purple dot). The map is Chapter 17’s, seen from above: across is w, up is b, and each red ring joins spots with the same error. With these knobs his prices are ${R.map((r) => fmt(r.yhat)).join(', ')}, all too low; the misses squared and averaged give the error, <b>${fmt(E.loss)}</b> (also called the loss). The green cross is the lowest error, at \\(w = ${BEST.w}\\), \\(b = ${BEST.b}\\).`,
      `Now nudge one knob by ${NU.h} and keep the other still. Raise w from ${PT.w} to ${fmt(PT.w + NU.h)}: the error falls from ${fmt(E.loss)} to ${fmt(NU.w)}, a drop of ${fmt(E.loss - NU.w)}.`,
      `Raise b instead, from ${PT.b} to ${fmt(PT.b + NU.h)}: the error falls only to ${fmt(NU.b)}, a drop of ${fmt(E.loss - NU.b)}.`,
      `Same nudge, very different effect. <b>The error reacts to each knob in its own way, so Ravi needs one slope for w and one for b.</b> Next: how to measure each one with what we already know.`],
    objective: 'Recognise that with two knobs the error changes differently along w and along b.',
    concepts: ['Functions with several inputs'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 780 530" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" style="margin:0">Ravi’s guess: \\(\\cw{w} = ${PT.w},\\ \\cb{b} = ${PT.b}\\)</p>
        <p class="small muted" style="margin:6px 0 0">error \\(\\cl{L} = (${E.sq.join(' + ')}) \\div ${n} = \\cl{${fmt(E.loss)}}\\)</p>
        <p class="lead" data-step="1" style="margin:22px 0 0">Nudge <b class="c-weight">w</b> to ${fmt(PT.w + NU.h)}: error <b class="c-loss">${fmt(NU.w)}</b></p>
        <p class="lead" data-step="2" style="margin:12px 0 0">Nudge <b class="c-bias">b</b> to ${fmt(PT.b + NU.h)}: error <b class="c-loss">${fmt(NU.b)}</b></p>
        <div class="statement" data-step="3" style="margin-top:28px">Same nudge, different change: one slope for <b class="c-weight">w</b>, one for <b class="c-bias">b</b>.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = contourMap(svg, [110, 20, 620, 420], { skip: [E.loss] });
      P4.dot(G, PT.w, PT.b, Plot.C.weight[0], 11, G.over);
      halo(G.over, G.sx(PT.w) - 16, G.sy(PT.b) + 40, `L = ${fmt(E.loss, 0)}`, Plot.C.loss[2], 'end');
      halo(G.over, G.sx(PT.w) + 16, G.sy(PT.b) - 16, 'Ravi', Plot.C.weight[2], 'start');
    },
    notes: {
      objective: 'From one knob to two: the error depends on both, and differently.',
      explain: `Point at the purple dot: Ravi's new guess w = 1, b = 5 (in Chapter 19 b was frozen at its right value 10; now both are wrong). Prices x + 5 are 10, 15, 20, 25, 30; the misses −10 … −30 squared are 100, 225, 400, 625, 900; average 2250 ÷ 5 = 450 (the small line). The rings: error 25, 100, 450 (thick, through Ravi), 1000; the cross is the lowest error at (2, 10). Step 1: w + 0.1 → ${fmt(NU.w)}. Step 2: b + 0.1 → ${fmt(NU.b)}. Step 3: two knobs, two different reactions.`,
      why: 'To improve, Ravi must decide how to change EACH knob. That needs a separate slope for each.',
      math: `Nudges are computed with the MSE on the five sales: drop ${fmt(E.loss - NU.w)} for w, ${fmt(E.loss - NU.b)} for b. Per unit that is about ${fmt((NU.w - E.loss) / NU.h, 1)} and ${fmt((NU.b - E.loss) / NU.h, 1)} — rough versions of the slopes −700 and −40 on the next slide. The rings are long and thin because w multiplies sizes up to 25 while b just adds.`,
      ask: 'Why does nudging w change the error so much more than nudging b? ',
      expect: 'w is multiplied by the size (5 to 25), so a 0.1 nudge moves the prices by 0.5 to 2.5; a 0.1 nudge of b moves every price by only 0.1.',
      mistakes: 'Reading the map as a picture of a hill from the side. It is seen from above: position = (w, b), rings = equal error.',
      next: 'Freeze one knob and we are back in Chapter 19.',
    },
  });

  /* 4 ─ hold one, vary one (two slices) — the lead's rewrite, kept */
  Deck.slide({
    id: 'c20-04', type: 'graph-exploration', title: 'Freeze one knob, move the other: back to a single curve',
    subtitle: `Ravi stands at w = ${PT.w}, b = ${PT.b} (error ${fmt(E.loss, 0)}, the dot on the map). Two knobs is new — but if we move only one, we are back to Chapter 19.`,
    read: [`On the last slide Ravi stood at \\(w = ${PT.w}\\), \\(b = ${PT.b}\\) on a map with <b>two</b> knobs. Chapter 19 only taught us the slope of a curve with <b>one</b> knob. The trick: <b>freeze one knob and move only the other</b>. Left: \\(b\\) stays at ${PT.b}; we slide only \\(w\\) and draw the error at each \\(w\\): an ordinary bowl, like Chapter 19’s. The dot is Ravi (error ${fmt(E.loss, 0)}); the orange tangent’s slope, measured with a tiny gap as in Chapter 19, is <b>${fmt(E.slices.dwNum, 0)}</b>.`,
      `Now the other way round (right): \\(w\\) stays at ${PT.w}; we slide only \\(b\\). Another ordinary curve through the same dot (error ${fmt(E.loss, 0)}), with its own slope: <b>${fmt(E.slices.dbNum, 0)}</b>. Same point, two directions, two slopes. (Neither bowl reaches the best rule: with one knob stuck at a wrong value, the other cannot fix everything.)`,
      `Both slopes are negative, so — exactly as in Chapter 19 — downhill is towards <b>bigger</b> values: Ravi should increase \\(w\\) <i>and</i> increase \\(b\\). The \\(w\\) slope is much steeper (${fmt(Math.abs(E.slices.dwNum), 0)} vs ${fmt(Math.abs(E.slices.dbNum), 0)}), just as the nudges suggested. Next: a name for “slope when only one knob moves”.`],
    objective: 'Interpret a partial derivative as the slope of a one-knob slice of the error map.',
    concepts: ['Change one variable, hold the others'],
    html: `
    <div class="row" style="gap:30px">
      <div class="col"><svg class="sw" viewBox="0 0 700 480" style="width:100%"></svg></div>
      <div class="col" data-step="1"><svg class="sb" viewBox="0 0 700 480" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:6px">Both slopes negative → increase <span class="c-weight">w</span> and <span class="c-bias">b</span>. The <span class="c-weight">w</span> slope is far steeper.</div>`,
    mount(body) {
      const slice = (svg, o) => {
        const G = Plot.graph(svg, { x: o.x, y: [0, 1200], box: [110, 50, 550, 330], xticks: o.xt, yticks: [0, 400, 800, 1200], xlabel: o.xl, ylabel: 'error L', fs: 24 });
        G.curve(o.f, { stroke: Plot.C.loss[0], 'stroke-width': 4 });
        const m = o.m, c = E.loss - m * o.at, x2 = o.at + o.span;
        Plot.el('line', { x1: G.sx(o.at - o.span), y1: G.sy(m * (o.at - o.span) + c), x2: G.sx(x2), y2: G.sy(m * x2 + c), stroke: Plot.C.grad[0], 'stroke-width': 3.5 }, G.plot);
        P4.dot(G, o.at, E.loss, Plot.C[o.col][0], 10, G.over);
        P4.text(G.over, G.sx(o.at) + 22, G.sy(E.loss) - 40, `Ravi: error ${fmt(E.loss, 0)}`, { anchor: 'start', fill: Plot.C[o.col][2], fs: 22 });
        P4.text(G.over, G.sx(o.at) + 22, G.sy(E.loss) - 12, `slope here ${fmt(m, 0)}`, { anchor: 'start', fill: Plot.C.grad[2], fs: 22 });
        P4.text(svg, 110, 30, o.title, { anchor: 'start', fill: Plot.C[o.col][2] });
      };
      slice(body.querySelector('.sw'), { title: `b frozen at ${PT.b}, move only w`, f: (w) => P4.mse(w, PT.b), x: [0, 3], xt: [0, 1, 2, 3], xl: 'weight w', at: PT.w, m: E.slices.dwNum, span: 0.45, col: 'weight' });
      slice(body.querySelector('.sb'), { title: `w frozen at ${PT.w}, move only b`, f: (b) => P4.mse(PT.w, b), x: [-20, 40], xt: [-20, 0, 20, 40], xl: 'bias b', at: PT.b, m: E.slices.dbNum, span: 9, col: 'bias' });
    },
    notes: {
      objective: 'A slope with one knob frozen is nothing new: the slope of an ordinary curve.',
      explain: 'Link back: on the map Ravi stands at (1, 5), error 450. Freezing one knob turns the map into an ordinary one-knob curve — Chapter 19 again. Left: freeze b at 5, slide w: a bowl in w; point at the dot (Ravi, error 450) and the orange tangent, slope −700. Step 1, right: freeze w at 1, slide b: another bowl through the same dot, slope −40. Step 2: both negative → increase both; w matters far more. (The left bowl bottoms out near w = 2.3, not 2, and the right bowl never reaches 0: with the other knob stuck at a wrong value, no single knob can fit all five houses.)',
      why: 'Freezing all but one knob turns a many-knob problem into the one-knob problem we already solved in Chapter 19.',
      math: 'Both values are tiny-gap slopes on the MSE (NN.derivative.numeric), exactly the Chapter 19 measurement. The w slope is steeper (−700 vs −40): the error reacts far more to w.',
      ask: 'Both slopes are negative. Which way should each knob move?',
      expect: 'Increase w and increase b (move against the sign, as in Chapter 19).',
      mistakes: 'Moving WITH the sign (decreasing both) — that walks uphill. Also: thinking the two curves are two different error measures; they are the same error, sliced two ways.',
      next: 'A name and a symbol for "slope when only one knob moves".',
    },
  });

  /* 5 ─ notation */
  Deck.slide(T.formula({
    title: 'Its name: the partial derivative',
    tex: `\\cg{\\frac{\\partial L}{\\partial w}} = ${tm(E.dw)} \\qquad \\cg{\\frac{\\partial L}{\\partial b}} = ${tm(E.db)}`,
    legend: [
      { tex: '\\partial', meaning: '“partial”: a curly d. It warns that the other knob is frozen.' },
      { tex: '\\cg{\\dfrac{\\partial L}{\\partial w}}', meaning: 'slope of the error when only w moves (b frozen)' },
      { tex: '\\cg{\\dfrac{\\partial L}{\\partial b}}', meaning: 'slope of the error when only b moves (w frozen)' },
      { tex: '\\dfrac{dL}{dw}', meaning: 'Chapter 19’s straight d: only one knob exists' },
    ],
    reveal: true,
    spec: {
      id: 'c20-05', objective: 'Read the partial derivative notation ∂L/∂w and ∂L/∂b.',
      subtitle: 'The two slopes from the last slide get a name and a symbol.',
      concepts: ['Partial derivative notation ∂L/∂w'],
      read: `The two slopes we just measured, ${fmt(E.dw)} and ${fmt(E.db)}, need a name. A slope taken while the other knobs are frozen is called a <b>partial derivative</b>: “partial” because only part of the knobs move. Its symbol uses a curly \\(\\partial\\) instead of Chapter 19’s straight d. Read \\(\\frac{\\partial L}{\\partial w}\\) as “the slope of L along w, with b frozen”. <b>It is the same slope as in Chapter 19; the curly d only reminds us something is frozen.</b> Next, a shortcut to compute both.`,
      notes: {
        objective: 'Read ∂L/∂w aloud: "partial L by partial w", meaning "slope of the error along w, b frozen".',
        explain: 'Point at the top line: the two slopes from slide 4 with their new names. Reveal one row per click. The curly ∂ is only a reminder: other knobs are frozen.',
        math: 'Computing ∂L/∂w: treat b (and all house data) as fixed numbers and use the ordinary Chapter 19 rules.',
        ask: 'Which symbol is −40, and what does it say in words?',
        expect: '∂L/∂b: the slope of the error when only b moves, with w frozen at 1.',
        mistakes: 'Thinking ∂ is a different, harder operation. It is the same slope; only the bookkeeping (what is frozen) is new.',
        next: 'Measuring needs tiny gaps; like Chapter 19 we want a shortcut. Start with one house.',
      },
    },
  }));

  /* 6 (id c20-20) ─ one house, only w moves: the practice bowl, 25 times taller */
  Deck.slide({
    id: 'c20-20', type: 'step-calculation', title: 'One house, only w moves: the practice bowl again',
    subtitle: `Measuring −700 needed tiny gaps. Like Chapter 19, we want a shortcut. Start with house 1 alone (size ${H1.size}, price ${H1.price}); freeze b at ${PT.b}.`,
    objective: 'Find the slope along w for one house from Chapter 19’s bowl shortcut, with numbers only.',
    concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
    read: [`Measuring a slope with tiny gaps works but is slow, so, as in Chapter 19, we look for a shortcut. Ravi’s error is an average over five houses, so start with <b>one house</b>: house 1, size ${H1.size}, price ${H1.price}. Its own error, written \\(\\ell\\) (a small curly l), is its miss squared: (prediction − price)². With b frozen at ${PT.b}, the prediction is \\(${H1.size}w + ${PT.b}\\).`,
      `Tidy the bracket: \\(${H1.size}w + ${PT.b} - ${H1.price} = ${H1.size}w - ${BW.y - PT.b}\\), and that is \\(${H1.size} \\times (w - ${BW.cw})\\). Squaring the ${H1.size} gives ${BW.k}. Check at \\(w = 1\\): \\((${H1.size} - ${BW.y - PT.b})^2 = 100\\) and \\(${BW.k} \\times (1 - ${BW.cw})^2 = ${BW.k} \\times 4 = 100\\).`,
      `Surprise: \\((w - ${BW.cw})^2\\) is Chapter 19’s practice bowl! Ours is ${BW.k} times taller, so every slope is ${BW.k} times bigger: \\(${BW.k} \\times 2(w - ${BW.cw})\\), the same move as Ravi’s 275 × 2(w − 2) in Chapter 19.`,
      `At \\(w = ${PT.w}\\): \\(${BW.k} \\times 2 \\times (${PT.w} - ${BW.cw}) = ${tm(BW.dw)}\\), the orange tangent on the graph. <b>For house 1, the slope along w is ${fmt(BW.dw)}.</b> Next, the same for b.`],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div class="col calc-steps" style="flex:1.1">
        <div>\\(\\ell = (\\cy{\\text{prediction}} - \\ct{\\text{price}})^2 = (${H1.size}\\cw{w} + ${PT.b} - ${H1.price})^2\\)</div>
        <div data-step="1">\\(\\phantom{\\ell} = (${H1.size}\\cw{w} - ${BW.y - PT.b})^2 = ${BW.k}\\,(\\cw{w} - ${BW.cw})^2\\)</div>
        <div data-step="2" class="lead" style="margin:6px 0">the practice bowl, ${BW.k} times taller → slope \\(${BW.k} \\times 2(\\cw{w} - ${BW.cw})\\)</div>
        <div data-step="3">at \\(\\cw{w} = ${PT.w}\\): \\(${BW.k} \\times 2 \\times (${PT.w} - ${BW.cw}) = \\cg{${tm(BW.dw)}}\\)</div>
      </div>
      <div class="col" data-step="3"><svg viewBox="0 0 640 420" style="width:100%"></svg></div>
    </div>`,
    mount(body) {
      bowlGraph(body.querySelector('svg'), { title: `house 1, b frozen at ${PT.b}`, f: (w) => BW.k * (w - BW.cw) ** 2, x: [0, 5], xt: [0, 1, 2, 3, 4, 5], xl: 'weight w', at: PT.w, m: BW.dw, span: 0.7, col: 'weight', name: 'w' });
    },
    notes: {
      objective: 'The slope along w for ONE house, by numbers and Chapter 19\'s shortcut — no new rules.',
      explain: `Line 1: house 1's own error ℓ = (prediction − price)², with b frozen at 5 so the prediction is 5w + 5. Step 1: 5w + 5 − 20 = 5w − 15 = 5(w − 3); squared: 25(w − 3)². Check at w = 1: (−10)² = 100 = 25 × 4. Step 2: point out it is the practice bowl (w − 3)² from Chapter 19, 25 times taller, so the slope is 25 × 2(w − 3). Step 3: at w = 1 that is −100; point at the orange tangent on the graph.`,
      why: 'One house first keeps the numbers small; the whole data set is just the average of five such houses (two slides on).',
      math: 'ℓ (script l) = error of one house; L = average over all five. The 3 here is (price − b) ÷ size = (20 − 5) ÷ 5: a coincidence that it equals the practice bowl\'s 3.',
      ask: 'Why is this slope 25 times the practice bowl\'s slope at w = 1 (which was −4)?',
      expect: 'Because the curve is 25 times taller; a number times a curve multiplies its slope (Chapter 19 rule).',
      mistakes: 'Forgetting to square the 5 when taking it out of the bracket (writing 5(w − 3)²).',
      next: 'Same house, now only b moves.',
    },
  });

  /* 7 (id c20-21) ─ one house, only b moves */
  Deck.slide({
    id: 'c20-21', type: 'step-calculation', title: 'Same house, only b moves',
    subtitle: `Still house 1 (size ${H1.size}, price ${H1.price}). Now freeze w at ${PT.w} and move only b.`,
    objective: 'Find the slope along b for one house from Chapter 19’s bowl shortcut, with numbers only.',
    concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
    read: [`The last slide gave house 1’s slope along w: ${fmt(BW.dw)}. Now the other knob. Freeze w at ${PT.w}, so the prediction is \\(${PT.w} \\times ${H1.size} + b\\), and house 1’s error is \\((${PT.w * H1.size} + b - ${H1.price})^2\\).`,
      `Tidy the bracket: \\(${PT.w * H1.size} + b - ${H1.price} = b - ${BW.cb}\\). So the error is \\((b - ${BW.cb})^2\\): a bowl just like \\((w - 3)^2\\), with b in place of w and its bottom at ${BW.cb}.`,
      `Same bowl shape, same shortcut: subtract ${BW.cb}, then double, so the slope is \\(2(b - ${BW.cb})\\).`,
      `At \\(b = ${PT.b}\\): \\(2 \\times (${PT.b} - ${BW.cb}) = ${tm(BW.db)}\\). <b>For house 1, the slope along b is ${fmt(BW.db)}.</b> Two numbers for one house, ${fmt(BW.dw)} and ${fmt(BW.db)}. Is there a simple pattern behind them? Next slide.`],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div class="col calc-steps" style="flex:1.1">
        <div>\\(\\ell = (${PT.w} \\times ${H1.size} + \\cb{b} - ${H1.price})^2\\)</div>
        <div data-step="1">\\(\\phantom{\\ell} = (\\cb{b} - ${BW.cb})^2\\)</div>
        <div data-step="2" class="lead" style="margin:6px 0">same bowl shape → slope \\(2(\\cb{b} - ${BW.cb})\\)</div>
        <div data-step="3">at \\(\\cb{b} = ${PT.b}\\): \\(2 \\times (${PT.b} - ${BW.cb}) = \\cg{${tm(BW.db)}}\\)</div>
      </div>
      <div class="col" data-step="3"><svg viewBox="0 0 640 420" style="width:100%"></svg></div>
    </div>`,
    mount(body) {
      bowlGraph(body.querySelector('svg'), { title: `house 1, w frozen at ${PT.w}`, f: (b) => (b - BW.cb) ** 2, x: [0, 30], xt: [0, 10, 20, 30], xl: 'bias b', at: PT.b, m: BW.db, span: 4, col: 'bias', name: 'b' });
    },
    notes: {
      objective: 'The slope along b for one house, by the same shortcut.',
      explain: 'Line 1: freeze w at 1, so the prediction is 5 + b. Step 1: 5 + b − 20 = b − 15. Step 2: (b − 15)² is the same bowl shape as (w − 3)², so its slope is 2(b − 15). Step 3: at b = 5, 2 × (−10) = −20; point at the tangent.',
      why: 'Together with the last slide this gives both slopes for one house — ready to spot the pattern.',
      math: 'No 25 in front this time: b is added to the prediction, not multiplied by the size, so the bracket has no factor 5 to take out.',
      ask: 'Where is the bottom of this bowl, and what would the prediction be there?',
      expect: 'At b = 15: prediction 5 + 15 = 20, exactly house 1\'s price — zero miss.',
      mistakes: 'Writing the bottom at b = −15 (sign slip when tidying 5 + b − 20).',
      next: 'Both slopes come from the same number: the miss.',
    },
  });

  /* 8 ─ the pattern for house 1 (Layout A composition) */
  Deck.slide(T.concept({
    title: 'The pattern: both slopes come from the miss',
    hero: `<div style="width:100%">
      <div class="math-md" style="text-align:center">\\(\\text{house 1: prediction } ${PT.w}\\times${H1.size} + ${PT.b} = \\cy{${fmt(ONE.yhat)}}\\qquad \\text{miss} = \\cy{${fmt(ONE.yhat)}} - \\ct{${H1.price}} = ${tm(ONE.error)}\\)</div>
      <div style="margin-top:46px">${T.compose({
        terms: [
          { lbl: 'slope along w = 2 × miss × size = 2 × (−10) × 5', val: fmt(ONE.dw), c: 'g', step: 1 },
          { lbl: 'slope along b = 2 × miss = 2 × (−10)', val: fmt(ONE.db), c: 'g', step: 2 },
        ], ops: [''],
      })}</div></div>`,
    takeaway: 'Slope along w = 2 × miss × size. Slope along b = 2 × miss.', takeawayStep: 3,
    spec: {
      id: 'c20-08', objective: 'Recognise the one-house rules ∂ℓ/∂w = 2 × miss × size and ∂ℓ/∂b = 2 × miss, checked with numbers.',
      subtitle: `The two bowl slopes, ${fmt(BW.dw)} and ${fmt(BW.db)}, rebuilt from one number: the miss = prediction − price.`,
      concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
      read: [`The two bowls gave ${fmt(BW.dw)} and ${fmt(BW.db)}. Both can be rebuilt from one number, the <b>miss</b>: prediction minus price. For house 1 the prediction is ${fmt(ONE.yhat)}, the price ${H1.price}, so the miss is ${fmt(ONE.error)} (negative: the prediction is too low). Chapter 14 measured misses the other way round, price − prediction; here we always take prediction − price.`,
        `Slope along w: 2 × miss × size = 2 × (−10) × 5 = ${fmt(ONE.dw)}. Exactly the bowl’s answer.`,
        `Slope along b: 2 × miss = 2 × (−10) = ${fmt(ONE.db)}. Again exactly right.`,
        `<b>Slope along w = 2 × miss × size; slope along b = 2 × miss.</b> The size appears only for w, because w is multiplied by the size while b is just added. This works for every house; two optional slides show why with letters. Then we use it on all five houses.`],
      notes: {
        objective: 'Name the pattern behind −100 and −20.',
        explain: `Top line: house 1, prediction 1 × 5 + 5 = 10, miss 10 − 20 = −10. Step 1: 2 × (−10) × 5 = −100 — the w bowl's slope. Step 2: 2 × (−10) = −20 — the b bowl's slope. Step 3: the rule in words. Say the sign convention once: miss = prediction − price (Chapter 14 used price − prediction).`,
        math: 'In symbols: ∂ℓ/∂w = 2(ŷ − y)x and ∂ℓ/∂b = 2(ŷ − y). Pinned by NN.gradient.linearSample in the unit tests.',
        why: 'The rule reads like a sentence: how wrong we are (miss), times how strongly the knob acts (size for w, 1 for b), times 2 from the square.',
        ask: 'Why is the slope along w five times the slope along b here?',
        expect: 'Because house 1\'s size is 5.',
        mistakes: 'Using price − prediction = +10 and getting +100 and +20: the opposite direction, which would walk uphill.',
        next: 'Optional: the same pattern for any house, with letters. Non-algebra groups can skip to the five-house table.',
      },
    },
  }));

  /* 9 ─ optional: ∂ℓ/∂w for one house by expansion (Layout C) */
  Deck.slide(T.derive({
    title: 'Optional: why 2 × miss × size works for every house',
    intro: 'Optional. Any house: \\(\\ell = (\\cw{w}\\cx{x} + \\cb{b} - \\ct{y})^2\\). Freeze b; call the fixed part \\(c = \\cb{b} - \\ct{y}\\).',
    rows: [
      { lhs: '\\ell', rhs: '(\\cx{x}\\cw{w} + c)^2 = \\cx{x}^2\\cw{w}^2 + 2c\\cx{x}\\cw{w} + c^2', why: 'multiply out' },
      { lhs: '\\cg{\\dfrac{\\partial \\ell}{\\partial w}}', rhs: '2\\cx{x}^2\\cw{w} + 2c\\cx{x} + 0', why: 'Chapter 19 rules; x and c are fixed numbers' },
      { lhs: '', rhs: '2(\\cx{x}\\cw{w} + c)\\,\\cx{x}', why: 'take out 2x' },
      { lhs: '', rhs: '2(\\cy{\\hat y} - \\ct{y})\\,\\cx{x}', why: 'xw + b − y = prediction − price' },
    ],
    result: 'Slope along w = 2 × miss × size, for any house.',
    spec: {
      id: 'c20-06', tag: 'Optional', objective: 'Derive ∂ℓ/∂w = 2(ŷ − y)x for one house by expanding the square (optional).',
      concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
      read: `<b>Optional</b>: you can skip to the five-house table. Here we show the pattern holds for <i>any</i> house, using letters: x for its size, y for its price, \\(\\hat y\\) (“y-hat”) for the prediction. With b frozen, \\(b - y\\) is just a fixed number; call it c. Each line does one thing: multiply out the square, take the slope with Chapter 19’s rules (the \\(c^2\\) term is flat, slope 0), take out 2x, and spot the miss. <b>Result: slope along w = 2 × miss × size.</b>`,
      notes: {
        objective: 'A complete, honest derivation with only Chapter 19 tools. Optional: skip with groups uncomfortable with algebra.',
        prereq: '(a + b)² = a² + 2ab + b²; the five rules of Chapter 19 (slide 17).',
        explain: 'Freeze b, so c = b − y is a number. Multiply out, take the slope of each term in w, take out 2x. The bracket xw + c is exactly ŷ − y. Check with house 1: x = 5, c = 5 − 20 = −15, w = 1: 2(5 − 15)·5 = −100.',
        math: 'ŷ − y = prediction minus price (the miss). x multiplies because w multiplies x.',
        ask: 'Plug in house 1 (x = 5, y = 20, b = 5, w = 1). What do you get?',
        expect: '2 × (5 − 15) × 5 = −100, the same as the bowl slide.',
        mistakes: 'Dropping the factor x. Writing y − ŷ instead of ŷ − y.',
        next: 'Same idea for b.',
      },
    },
  }));

  /* 10 ─ optional: ∂ℓ/∂b (Layout C) */
  Deck.slide(T.derive({
    title: 'Optional: why 2 × miss works for b',
    intro: 'Optional. Now freeze w; call the fixed part \\(k = \\cw{w}\\cx{x} - \\ct{y}\\).',
    rows: [
      { lhs: '\\ell', rhs: '(\\cb{b} + k)^2 = \\cb{b}^2 + 2k\\cb{b} + k^2', why: 'multiply out' },
      { lhs: '\\cg{\\dfrac{\\partial \\ell}{\\partial b}}', rhs: '2\\cb{b} + 2k', why: 'Chapter 19 rules; k is a fixed number' },
      { lhs: '', rhs: '2(\\cy{\\hat y} - \\ct{y})', why: 'b + k = wx + b − y = prediction − price' },
    ],
    result: 'Slope along b = 2 × miss. No size: b is added, not multiplied.',
    spec: {
      id: 'c20-07', tag: 'Optional', objective: 'Derive ∂ℓ/∂b = 2(ŷ − y) for one house (optional).',
      concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
      read: `<b>Optional</b>, like the last slide. Same steps for b: with w frozen, \\(wx - y\\) is a fixed number; call it k. Multiply out \\((b + k)^2\\), take the slope in b with Chapter 19’s rules (the \\(k^2\\) term is flat), and notice \\(b + k\\) is the miss. <b>Result: slope along b = 2 × miss</b>, with no size, because b is added to the prediction, not multiplied by anything. Next, we put the two rules to work on all five houses.`,
      notes: {
        objective: 'The second rule, same method. Optional.',
        explain: 'Freeze w, so k = wx − y is a number. Multiply out, take the slope in b, spot the miss. House 1: k = 5 − 20 = −15, b = 5: 2(5 − 15) = −20.',
        math: 'Compared with 2(ŷ − y)x, the only difference is the factor x. b moves every prediction by the same amount, whatever the size.',
        ask: 'If a house\'s miss is zero, what are both its slopes?',
        expect: '0 and 0 — a perfect prediction gives no reason to change anything.',
        mistakes: 'Writing 2(ŷ − y)·b. The bias does not multiply anything; its "size" is effectively 1.',
        next: 'All five houses.',
      },
    },
  }));

  /* 11 ─ all five houses (Layout B table) */
  Deck.slide({
    id: 'c20-09', type: 'data-table', scene: 'Scene 2', title: 'All five houses at w = 1, b = 5',
    subtitle: 'Each house gets its own two slopes from the rules. Ravi’s error is the average of the houses, so its slopes are the averages.',
    objective: 'Compute each house’s two slopes and average them to get the slopes of Ravi’s whole error.',
    concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
    read: [`We now have two rules for one house. Ravi’s error L is the <b>average</b> of all five houses’ errors, so its slope is the average of their slopes. The table starts with each house’s size, price and prediction, size + ${PT.b} (because \\(w = ${PT.w}\\), \\(b = ${PT.b}\\)).`,
      `Column 4: each miss, prediction − price. All five are negative: <b>every prediction is too low</b>.`,
      `Column 5: each house’s slope along w, 2 × miss × size. House 1: 2 × (−10) × 5 = −100; house 5: 2 × (−30) × 25 = −1500. Big houses count most.`,
      `Column 6: each house’s slope along b, 2 × miss: −20 up to −60.`,
      `Bottom row: add each column and divide by ${n}: \\(${fmt(R.reduce((s, r) => s + r.gw, 0))} \\div ${n} = ${tm(E.avgGw)}\\) and \\(${fmt(R.reduce((s, r) => s + r.gb, 0))} \\div ${n} = ${tm(E.avgGb)}\\). <b>These are exactly the slopes ${fmt(E.dw)} and ${fmt(E.db)} we measured on slide 4</b>, now with no tiny gaps at all.`],
    html: `
    <div class="row" style="gap:44px;align-items:center">
      <table class="data" style="flex:1.8">
        <tr><th>Size x</th><th>Price y</th><th>Prediction<br>x + ${PT.b}</th><th>Miss<br>ŷ − y</th><th>Slope along w<br>2 × miss × size</th><th>Slope along b<br>2 × miss</th></tr>
        ${R.map((r) => `<tr><td class="c-input">${r.x}</td><td>${r.y}</td><td class="c-pred">${fmt(r.yhat)}</td><td class="c-loss b" data-step="1">${fmt(r.e)}</td><td class="c-grad" data-step="2">${fmt(r.gw)}</td><td class="c-grad" data-step="3">${fmt(r.gb)}</td></tr>`).join('')}
        <tfoot><tr data-step="4"><td colspan="4">Average (sum ÷ ${n})</td><td class="c-grad b">${fmt(E.avgGw)}</td><td class="c-grad b">${fmt(E.avgGb)}</td></tr></tfoot>
      </table>
      <div class="col">
        <p class="lead" data-step="1">Every prediction is too low.</p>
        <div class="statement" data-step="4" style="margin-top:30px">Averages ${fmt(E.avgGw)} and ${fmt(E.avgGb)}: the slopes measured on slide 4.</div>
      </div>
    </div>`,
    notes: {
      objective: 'The whole error\'s slopes = averages of the houses\' slopes.',
      explain: 'Predictions with w = 1, b = 5. Step 1: the misses −10 … −30 (all too low). Step 2: 2 × miss × size per house. Step 3: 2 × miss per house. Step 4: the averages −3500 ÷ 5 = −700 and −200 ÷ 5 = −40 — point back at slide 4\'s tangents: same numbers.',
      math: 'Σ 2(ŷᵢ − yᵢ)xᵢ = −100 − 300 − 600 − 1000 − 1500 = −3500; Σ 2(ŷᵢ − yᵢ) = −20 − 30 − 40 − 50 − 60 = −200. Squared misses 100 + 225 + 400 + 625 + 900 = 2250 → error 450.',
      whiteboard: 'Let five learners each compute one row; collect the averages on the board.',
      ask: 'Which house pushes w hardest, and why?',
      expect: 'House 5 (−1500): the biggest miss AND the biggest size.',
      mistakes: 'Averaging the sizes or the misses instead of the slopes; forgetting the 2; forgetting to divide by 5.',
      next: 'The same recipe written in symbols.',
    },
  });

  /* 12 ─ dataset slopes in symbols (Layout C) */
  Deck.slide(T.derive({
    title: 'The same recipe in symbols',
    intro: '\\(\\Sigma\\) (sigma) means “add up over the houses”; n = 5 houses; \\(\\hat y_i - y_i\\) is house i’s miss.',
    rows: [
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial w}}', rhs: '\\dfrac{1}{n}\\sum_i 2(\\cy{\\hat y_i} - \\ct{y_i})\\,\\cx{x_i}', why: 'average of 2 × miss × size' },
      { lhs: '', rhs: `(${R.map((r) => tm(r.gw)).join(' ')}) \\div ${n} = \\cg{${tm(E.dw)}}`.replace(/ -/g, ' - ').replace('( - ', '(-'), why: 'from the table' },
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial b}}', rhs: '\\dfrac{1}{n}\\sum_i 2(\\cy{\\hat y_i} - \\ct{y_i})', why: 'average of 2 × miss' },
      { lhs: '', rhs: `(${R.map((r) => tm(r.gb)).join(' ')}) \\div ${n} = \\cg{${tm(E.db)}}`.replace(/ -/g, ' - ').replace('( - ', '(-'), why: 'from the table' },
    ],
    result: `At w = ${PT.w}, b = ${PT.b}: ∂L/∂w = ${fmt(E.dw)} and ∂L/∂b = ${fmt(E.db)}.`,
    spec: {
      id: 'c20-10', objective: 'Read the formulas for ∂L/∂w and ∂L/∂b of the error over Ravi’s five sales.',
      subtitle: 'The table’s recipe, as the formulas later chapters use.',
      concepts: ['∂L/∂w and ∂L/∂b for a neuron'],
      read: `The table’s recipe, written the way later chapters write it. \\(\\Sigma\\) (the Greek letter sigma) means “add up over all the houses”, the little i counts houses 1 to 5, and \\(\\frac{1}{n}\\) divides by n = ${n} to make an average. Each formula is one sentence: <b>slope along w = average of 2 × miss × size; slope along b = average of 2 × miss.</b> The number lines are just the table’s columns added up and divided by ${n}. Next, we put the two slopes together.`,
      notes: {
        objective: 'Connect the table to the symbols every one-input neuron uses.',
        explain: 'Row 1: read the formula as the sentence "average of 2 × miss × size". Row 2: the table\'s column summed and divided by 5: −700. Rows 3–4: the same for b: −40.',
        math: 'n = 5 houses; the error is the MEAN of squared misses, hence 1/n (often written 2/n with the 2 taken outside). NN.gradient.linear implements exactly these two lines.',
        ask: 'If we used the SUM of squared misses instead of the average, what would ∂L/∂w be?',
        expect: '−3500: five times bigger. Always say whether the error is a sum or an average.',
        mistakes: 'Forgetting the 2 or the 1/n.',
        next: 'Collect the two slopes into one object.',
      },
    },
  }));

  /* 13 ─ the gradient vector (formula) */
  Deck.slide(T.formula({
    title: 'The gradient: both slopes as one pair',
    tex: `\\cg{\\nabla L} = \\begin{bmatrix} \\cg{\\partial L / \\partial w} \\\\ \\cg{\\partial L / \\partial b} \\end{bmatrix} = \\begin{bmatrix} ${tm(E.dw)} \\\\ ${tm(E.db)} \\end{bmatrix}`,
    legend: [
      { tex: '\\cg{\\nabla L}', meaning: '“grad L” (∇ is called nabla): the gradient of the error' },
      { tex: '[\\;\\;]', meaning: 'the slopes stacked in a fixed order, w first, then b (a list like this is a vector)' },
      { tex: '\\text{at } (1, 5)', meaning: 'it belongs to where Ravi stands: new w, b → new gradient' },
    ],
    reveal: true,
    spec: {
      id: 'c20-11', objective: 'Assemble the gradient vector from the partial derivatives.',
      subtitle: 'Slide 4’s two slopes, written as one object.',
      concepts: ['Gradient vector'],
      read: `We now have both slopes at Ravi’s spot: ${fmt(E.dw)} along w and ${fmt(E.db)} along b. Writing them as one stacked pair gives the <b>gradient</b>, written \\(\\nabla L\\) and read “grad L”. The order is fixed: w’s slope on top, b’s below. A list of numbers like this is called a vector. <b>The gradient is simply all the partial derivatives, kept together.</b> It belongs to one spot: move Ravi and both numbers change. Next, an optional check that our recipe is right.`,
      notes: {
        objective: 'One object that carries every slope.',
        explain: 'Stack the two partial derivatives in a column. Reveal the legend row by row: the name, the order (w then b), and that it depends on the point. A neuron with 3 inputs would have 4 entries; a large network has millions.',
        math: '∇L(w, b) = [∂L/∂w, ∂L/∂b]. Each entry is computed with the other knob frozen at its current value.',
        ask: 'How many entries would the gradient of a neuron with 3 inputs have?',
        expect: '4: three weights and one bias.',
        mistakes: 'Calling a single partial derivative "the gradient". The gradient is the whole list.',
        next: 'Optional: check the recipe against slow measurement.',
      },
    },
  }));

  /* 14 ─ optional numeric check (Layout B) */
  Deck.slide({
    id: 'c20-12', type: 'numerical-example', tag: 'Optional', title: 'Optional: check the recipe by measuring',
    subtitle: 'Measure each slope the slow way (tiny steps, one knob frozen) and compare with the recipe.',
    objective: 'Verify the slope recipe against tiny-step measurement.',
    concepts: ['Partial derivative notation ∂L/∂w'],
    read: [`<b>Optional.</b> Programmers always check a slope recipe against slow measurement, because a wrong formula does not crash anything: learning just quietly fails. The measurement is Chapter 19’s rise ÷ run, with b frozen, between two very close points: w a tiny step 0.00001 below 1 and the same step above.`,
      `Along w: the recipe (the table) gives ${fmt(E.dw)}; measuring gives ${S.fmt(E.numeric[0], 6)}.`,
      `Along b (w frozen): recipe ${fmt(E.db)}, measured ${S.fmt(E.numeric[1], 6)}.`,
      `<b>They agree to six decimal places, so the recipe is right.</b> Measuring needs two error calculations per knob, which is far too slow for millions of knobs; the recipe is fast. Next: what the gradient means on the map.`],
    html: `
    <p class="lead" style="text-align:center;margin-bottom:30px">rise ÷ run between \\(\\cw{w} = 1 - 0.00001\\) and \\(\\cw{w} = 1 + 0.00001\\), with \\(\\cb{b}\\) frozen (and the same for \\(\\cb{b}\\))</p>
    <table class="data" style="width:78%;margin:0 auto">
      <tr><th>Slope</th><th>From the recipe</th><th>Measured</th><th>Same?</th></tr>
      <tr data-step="1"><td>along w, \\(\\cg{\\partial L/\\partial w}\\)</td><td class="b">${fmt(E.dw)}</td><td>${S.fmt(E.numeric[0], 6)}</td><td class="c-pred b">${E.check.errs[0] < 1e-6 ? 'yes' : 'no'}</td></tr>
      <tr data-step="2"><td>along b, \\(\\cg{\\partial L/\\partial b}\\)</td><td class="b">${fmt(E.db)}</td><td>${S.fmt(E.numeric[1], 6)}</td><td class="c-pred b">${E.check.errs[1] < 1e-6 ? 'yes' : 'no'}</td></tr>
    </table>
    <div class="statement" data-step="3" style="margin-top:40px">They agree to six decimal places: the recipe is right.</div>`,
    notes: {
      objective: 'Gradient checking — the professional habit. Optional.',
      explain: 'The measurement steps w down and up by 0.00001 with b frozen, takes the change in error and divides by the run 0.00002. Step 1 and 2 compare with the recipe.',
      math: `Central difference (L(w + h, b) − L(w − h, b)) ÷ 2h, h = 0.00001. Relative error ${E.check.errs.map((e) => e.toExponential(1)).join(' and ')}; NN.gradient.check passes below 10⁻⁶.`,
      why: 'A wrong sign or a missing 1/n in a slope formula does not crash anything — training just quietly fails. Measuring catches it.',
      ask: 'Why not always measure instead of using the recipe?',
      expect: 'It needs two error calculations PER knob: far too slow for a million knobs. Backpropagation (Part 7) gets all of them in one pass.',
      mistakes: 'Moving both knobs at once while measuring; then you are not measuring a partial derivative.',
      next: 'What the gradient means on the map.',
    },
  });

  /* 15 ─ the gradient points uphill (Layout B) */
  Deck.slide({
    id: 'c20-13', type: 'concept', title: 'The gradient points uphill',
    subtitle: `The gradient (${fmt(E.dw)}, ${fmt(E.db)}) drawn as an arrow on the map. Arrows show direction only; the test step is tiny (${E.eps}).`,
    objective: 'Show that a small step along +∇L raises the error and along −∇L lowers it.',
    concepts: ['Gradient direction'],
    read: [`Back to the map. The gradient (${fmt(E.dw)}, ${fmt(E.db)}) can be drawn as an arrow: ${fmt(E.dw)} says “w goes down”, ${fmt(E.db)} says “b goes down a little”. The table tests what happens if Ravi takes a tiny step of ${E.eps} from (1, 5) in that direction, or the opposite one. Start: error ${fmt(E.loss)}.`,
      `Along the gradient (orange arrow, pointing left): w down a lot, b down a little. The error <b>rises</b> to ${fmt(E.probe.up)}: uphill.`,
      `Along minus the gradient (green arrow), (${fmt(-E.dw)}, ${fmt(-E.db)}): w up a lot, b up a little. The error <b>falls</b> to ${fmt(E.probe.down)}: downhill, the “increase both” of slide 4.`,
      `<b>The gradient points uphill, the steepest way up. Downhill is minus the gradient.</b> The arrows look flat because ${fmt(Math.abs(E.dw))} is so much bigger than ${fmt(Math.abs(E.db))}. Next, explore the arrow anywhere on the map.`],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 780 530" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">A tiny step of ${E.eps} from (1, 5):</p>
        <table class="data" style="width:100%">
          <tr><th>Direction</th><th>New error</th></tr>
          <tr><td>start</td><td>${fmt(E.loss)}</td></tr>
          <tr data-step="1"><td class="c-grad b">along \\(+\\nabla L\\): w ↓, b ↓</td><td class="c-loss b">${fmt(E.probe.up)}</td></tr>
          <tr data-step="2"><td class="c-pred b">along \\(-\\nabla L\\): w ↑, b ↑</td><td class="c-pred b">${fmt(E.probe.down)}</td></tr>
        </table>
        <div class="statement" data-step="3" style="margin-top:30px">Downhill is <b>minus</b> the gradient.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = contourMap(svg, [110, 20, 620, 420]);
      const arrow = (col, sign, step, label) => {
        const id = Plot.arrowMarker(svg, col), g = Plot.el('g', {}, G.over);
        const dx = sign * 0.6, x2 = G.sx(PT.w + dx);        // the direction is almost pure w (see notes)
        Plot.el('line', { x1: G.sx(PT.w), y1: G.sy(PT.b), x2, y2: G.sy(PT.b + sign * 0.6 * E.db / E.dw), stroke: col, 'stroke-width': 5, 'marker-end': `url(#${id})` }, g);
        halo(g, sign > 0 ? G.sx(PT.w + 0.3) : G.sx(0.05), G.sy(PT.b) + (sign > 0 ? 40 : -18), label, col, sign > 0 ? 'middle' : 'start');
        g.dataset.s = step; return g;
      };
      const up = arrow(Plot.C.grad[0], -1, 1, 'uphill +∇L'), down = arrow(Plot.C.pred[0], 1, 2, 'downhill −∇L');
      P4.dot(G, PT.w, PT.b, Plot.C.weight[0], 11, G.over);
      ctx.onStep((s) => [up, down].forEach((g) => { g.style.opacity = ctx.print || s >= +g.dataset.s ? 1 : 0; }));
    },
    notes: {
      objective: 'What the gradient means on the map: the steepest way up.',
      explain: 'Point at the dot (1, 5). Step 1: the orange arrow is the gradient direction (−700, −40): w down, b down a little; a tiny step that way raises the error to ≈ 450.70. Step 2: the green arrow, the opposite direction (+700, +40); the error falls to ≈ 449.30. Step 3: downhill = minus the gradient — the same "increase both" as slide 4.',
      math: 'For a small step, the error changes by about (slope along w × change in w) + (slope along b × change in b). This is largest along ∇L and most negative along −∇L: the gradient is the direction of steepest ascent. The arrows are almost horizontal because 700 ≫ 40.',
      why: 'This is the whole idea of the next chapter: step against the gradient.',
      ask: 'The gradient here is (−700, −40). Which way is −∇L, in words?',
      expect: '(+700, +40): increase w a lot and b a little.',
      mistakes: 'Walking along the gradient to reduce the error. The gradient points UP.',
      next: 'Explore the gradient anywhere on the map.',
    },
  });

  /* 16 ─ two-knob explorer (Layout D) */
  Deck.slide({
    id: 'c20-14', type: 'interactive-calculator', tag: 'Try it', title: 'Gradient explorer',
    subtitle: 'Move w and b; the error and both slopes update. The green arrow shows the downhill direction.',
    objective: 'Explore how ∂L/∂w, ∂L/∂b and the downhill direction change across the (w, b) map.',
    concepts: ['Gradient vector', 'Gradient direction', 'Functions with several inputs'],
    read: `Now try it. The purple dot is Ravi; move it with the sliders or type exact values. The card shows the error and both slopes, computed with the table’s recipe; the green arrow points downhill (minus the gradient). Start at (1, 5): ${fmt(E.dw)} and ${fmt(E.db)}, arrow pointing right. Then try w = 3, b = 10: both slopes turn positive, so lower both. Try w = 2, b = 10: <b>both slopes are 0 at the lowest error</b>, and the arrow disappears. Next, how this compares with Chapter 19.`,
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.08"><svg viewBox="0 0 760 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:20px 26px">
        <div class="calc"></div>
        <div class="io-out" style="margin-top:10px">
          <div class="row" style="gap:16px">
            <div class="readout col"><div class="label" style="text-transform:none">slope along w, ∂L/∂w</div><div class="v gw c-grad"></div></div>
            <div class="readout col"><div class="label" style="text-transform:none">slope along b, ∂L/∂b</div><div class="v gb c-grad"></div></div>
          </div>
          <div class="result" style="margin-top:6px">Error L = <b class="lv c-loss"></b></div>
        </div>
        <div class="row" style="gap:16px;justify-content:space-between;align-items:center;margin-top:10px"><p class="note msg" style="margin:0"></p><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = contourMap(svg, [110, 30, 610, 420]);
      const lay = G.layer(G.over), aid = Plot.arrowMarker(svg, Plot.C.pred[0]);
      Plot.legend(svg, 120, 10, [{ kind: 'line', color: Plot.C.loss[0], label: 'equal-error rings' }, { kind: 'line', color: Plot.C.pred[0], label: 'downhill direction −∇L' }], 22);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight', hint: 'w', min: 0, max: 4, step: 0.1, value: PT.w, color: 'weight', decimals: 3 },
        { key: 'b', name: 'Bias', hint: 'b', min: -20, max: 40, step: 1, value: PT.b, color: 'bias', decimals: 3 },
      ], ctx, ({ w, b }) => {
        const g = Gr.linear(w, b, H.X, H.Y);
        lay.innerHTML = '';
        const w2 = w - 0.001 * g.dw, b2 = b - 0.001 * g.db;
        if (Math.hypot(G.sx(w2) - G.sx(w), G.sy(b2) - G.sy(b)) > 4) Plot.el('line', { x1: G.sx(w), y1: G.sy(b), x2: G.sx(w2), y2: G.sy(b2), stroke: Plot.C.pred[0], 'stroke-width': 4, 'marker-end': `url(#${aid})`, 'clip-path': G.plot.getAttribute('clip-path') }, lay);
        P4.dot(G, w, b, Plot.C.weight[0], 10, lay);
        body.querySelector('.gw').textContent = fmt(g.dw);
        body.querySelector('.gb').textContent = fmt(g.db);
        body.querySelector('.lv').textContent = fmt(g.loss);
        const dir = (v, name) => (Math.abs(v) < 1e-9 ? `${name}: flat` : v < 0 ? `raise ${name}` : `lower ${name}`);
        body.querySelector('.msg').textContent = Math.abs(g.dw) < 1e-9 && Math.abs(g.db) < 1e-9 ? 'Both slopes zero: the lowest error.' : `Downhill: ${dir(g.dw, 'w')}, ${dir(g.db, 'b')}.`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel how the gradient changes across the map.',
      explain: 'Move the purple point with the sliders or type exact values. The readouts are the table\'s recipe (NN.gradient.linear) on the five sales. The green arrow points along −∇L; its length is proportional to the gradient (0.001 × gradient).',
      experiments: [
        'Start (1, 5): slopes −700 and −40, error 450. Arrow points right.',
        'w = 2, b = 10: both slopes 0, error 0 — the lowest point.',
        'w = 3, b = 10: +550 and +30 — lower both.',
        'w = 2, b = 30: +600 and +40: even though only b is wrong, the w slope is large, because every miss is multiplied by sizes up to 25.',
        'w = 0.5, b = 32.5 (along the valley floor): the slopes are small but not zero; the arrow is short.',
      ],
      math: '∂L/∂w = (1/n)Σ2(ŷᵢ − yᵢ)xᵢ, ∂L/∂b = (1/n)Σ2(ŷᵢ − yᵢ).',
      ask: 'Find a point where the slope along b is 0 but the slope along w is not. What does it mean?',
      expect: 'On the line b = 40 − 15w the misses add up to zero: b is balanced, but the line\'s steepness w is still wrong.',
      mistakes: 'Expecting the arrow to point straight at the green cross. It points to the steepest way down, which bends along the long thin rings (misconception slide).',
      next: 'Derivative, partial derivative, gradient side by side.',
    },
  });

  /* 17 ─ derivative vs gradient (comparison) */
  Deck.slide(T.compare({
    title: 'Derivative, partial derivative, gradient',
    cols: ['', 'Derivative (Ch 19)', 'Partial derivative', 'Gradient'],
    rows: [
      ['Knobs that move', 'only one exists (w)', 'one moves, the others frozen', 'all of them, one slope each'],
      ['Symbol', '\\(\\cg{dL/dw}\\)', '\\(\\cg{\\partial L/\\partial w},\\ \\cg{\\partial L/\\partial b}\\)', '\\(\\cg{\\nabla L}\\)'],
      ['Answer', 'one number', 'one number per knob', 'a list: all those numbers'],
      ['Ravi’s numbers', `${fmt(RV19.rule)} at w = ${RV19.w} (b held at ${RV19.b})`, `${fmt(E.dw)} and ${fmt(E.db)} at w = ${PT.w}, b = ${PT.b}`, `(${fmt(E.dw)}, ${fmt(E.db)}) at w = ${PT.w}, b = ${PT.b}`],
    ],
    reveal: true,
    statement: 'The gradient is the list of partial derivatives.',
    spec: {
      id: 'c20-15', objective: 'Distinguish derivative, partial derivative and gradient.',
      subtitle: 'Chapter 19’s idea and this chapter’s two new ones, side by side.',
      concepts: ['Derivative versus gradient'],
      read: `A look back before we finish. Read each row across. Chapter 19’s <b>derivative</b> is a slope when only one knob exists. A <b>partial derivative</b> is the same kind of slope when there are several knobs and the others are frozen: one number per knob. The <b>gradient</b> is all of them as one list. The last row uses Ravi’s numbers: Chapter 19’s ${fmt(RV19.rule)} was at a different spot (b held at ${RV19.b}), so it differs from ${fmt(E.dw)}. Next, a tempting mistake about the gradient.`,
      notes: {
        explain: 'One row per click. The −550 is Chapter 19\'s slope at w = 1 with b = 10 — a different point (b = 10, not 5), hence a different number from −700.',
        math: 'A derivative is a number (at a point); the gradient is a list of numbers (at a point). Both change when the point changes.',
        ask: 'Why is Chapter 19\'s −550 not equal to today\'s −700, both at w = 1?',
        expect: 'b is different (10 there, 5 here); the slope depends on where you stand on the map.',
        mistakes: 'Using "gradient" for a single slope. In this course: derivative = one knob; gradient = list of partial derivatives.',
        next: 'A tempting but false belief about the gradient.',
      },
    },
  }));

  /* 18 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does −∇L point at the lowest error?',
    myth: 'Minus the gradient points straight at the lowest error.',
    fact: `It points to the steepest way down <b>here</b>. At (${PT.w}, ${PT.b}), −∇L = (${fmt(-E.dw)}, ${fmt(-E.db)}): almost all w. But to reach the lowest point (${BEST.w}, ${BEST.b}), w must rise by ${BEST.w - PT.w} and b by ${BEST.b - PT.b}.`,
    why: 'The downhill direction changes as Ravi moves. So gradient descent (next chapter) takes many small steps and measures the gradient again after each one.',
    spec: {
      id: 'c20-16', objective: 'Recognise that −∇L is the locally steepest direction, not a direction to the lowest point.',
      read: [`The green arrow pointed downhill. Does it point straight at the lowest error? It is tempting to think so. Decide what you believe before the next step.`,
        `No. At Ravi’s spot, minus the gradient is (${fmt(-E.dw)}, ${fmt(-E.db)}): ${fmt(-E.dw / -E.db, 1)} parts w for every 1 part b, nearly pure w. But the lowest point (${BEST.w}, ${BEST.b}) needs w up by just ${BEST.w - PT.w} and b up by ${BEST.b - PT.b}: mostly b! <b>The gradient shows the steepest way down from here, not the way to the bottom.</b>`,
        `Picture the long thin rings on the map: going steeply downhill first takes Ravi across the valley, not along it. So Ravi must take <b>small steps and re-measure</b> the gradient after each one. That is Chapter 21.`],
      notes: {
        explain: 'Belief, fact (step 1), consequence (step 2). Point back at the long thin rings on the contour map (slide 15 or 16).',
        math: 'Direction to the lowest point from (1, 5): (1, 5). Direction of −∇L: (700, 40), i.e. 17.5 in w for every 1 in b. On round rings they would agree; on long thin rings they do not.',
        ask: 'What would happen if Ravi took one giant step along −∇L?',
        expect: 'w would overshoot while b barely changes — Chapter 22 shows b crawling.',
        mistakes: 'Expecting one step to land on the answer.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 19 ─ knowledge check */
  const K = P4E.ch22.sample;
  Deck.slide(T.check({
    question: `House 2: size \\(\\cx{x} = ${K.x}\\), price \\(\\ct{y} = ${K.y}\\). At \\(\\cw{w} = ${K.w},\\ \\cb{b} = ${K.b}\\), find this house’s slope along w and slope along b.`,
    work: `prediction \\(= ${K.w} \\times ${K.x} + ${K.b} = \\,?\\)<br>miss \\(=\\) prediction \\(- ${K.y} = \\,?\\)<br>slope along w \\(= 2 \\times\\) miss \\(\\times\\) size<br>slope along b \\(= 2 \\times\\) miss`,
    answer: `<div class="math-md" style="line-height:1.7">\\(\\text{prediction} = \\cy{${fmt(K.fwd.yhat)}},\\; \\text{miss} = ${fmt(K.fwd.yhat)} - ${K.y} = ${tm(K.fwd.error)}\\)<br>\\(\\cg{\\partial \\ell/\\partial w} = 2 \\times (${tm(K.fwd.error)}) \\times ${K.x} = \\cg{${tm(K.fwd.dw)}}\\)<br>\\(\\cg{\\partial \\ell/\\partial b} = 2 \\times (${tm(K.fwd.error)}) = \\cg{${tm(K.fwd.db)}}\\)</div>`,
    spec: {
      id: 'c20-17', objective: 'Compute both partial derivatives for one house.',
      read: [`Your turn, with house 2 from the table. Follow the four lines on the left in order: the prediction (w × size + b), the miss (prediction − price), then the two rules: <b>slope along w = 2 × miss × size</b>, <b>slope along b = 2 × miss</b>. Watch the sign of the miss. Commit to both numbers; the next step reveals them.`,
        `Prediction ${fmt(K.fwd.yhat)}, miss ${fmt(K.fwd.error)}. Slope along w: 2 × (${fmt(K.fwd.error)}) × ${K.x} = ${fmt(K.fwd.dw)}; slope along b: 2 × (${fmt(K.fwd.error)}) = ${fmt(K.fwd.db)}. These match house 2’s row in the table. Both negative: raise both knobs. Next, the chapter’s words and symbols in one table.`],
      notes: {
        explain: 'House 2 from the five-house table; Chapter 22 uses the same house for its full walkthrough.',
        ask: 'Compute both slopes for house 2.',
        expect: 'Prediction 15, miss −15; −300 and −30.',
        mistakes: 'Using price − prediction = +15 (opposite signs). Forgetting × size in the w slope.',
        next: 'Words to symbols.',
      },
    },
  }));

  /* 20 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['how far one prediction is off', 'miss (prediction − price)', '\\(\\hat y - y\\)', 'c-loss', 'this chapter (Ch 14: y − ŷ)'],
      ['slope when only one knob moves', 'partial derivative', '\\(\\partial L/\\partial w,\\; \\partial L/\\partial b\\)', 'c-grad', 'this chapter'],
      ['all the slopes, as one list', 'gradient', '\\(\\nabla L\\)', 'c-grad', 'this chapter'],
      ['steepest way up', 'gradient direction', '\\(+\\nabla L\\)', '', 'this chapter'],
      ['steepest way down', 'negative gradient', '\\(-\\nabla L\\)', 'c-pred', 'this chapter'],
    ],
    spec: {
      id: 'c20-18', objective: 'Map story words to partial-derivative and gradient vocabulary.',
      read: `This table gathers the chapter’s new words. Read each row left to right: Ravi’s plain phrase, the name mathematicians use, and its symbol. The first row is a reminder about sign: in this chapter a miss is <b>prediction − price</b>, so “too low” is negative; Chapter 14 measured it the other way round. The other rows are the chapter’s three ideas: the partial derivative, the gradient, and its two directions, uphill and downhill. Next, the summary.`,
      notes: {
        explain: 'One row per click. Say each story phrase first, then the term, then point at the symbol.',
        math: 'Miss ŷ − y is used inside slopes; Chapter 14\'s residual y − ŷ is used when describing misses. They differ only in sign; later chapters call ŷ − y the error e.',
        ask: 'Which symbol tells Ravi which way to move?',
        expect: '−∇L, the negative gradient: the steepest way down.',
        mistakes: 'Mixing the two sign conventions for the miss inside one calculation.',
        next: 'Summary.',
      },
    },
  }));

  /* 21 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 20 in four takeaways',
    lines: [
      { h: 'Freeze one, move one', d: 'each knob gets an ordinary slope: a partial derivative', c: 'weight' },
      { h: 'Slope = 2 × miss × size, 2 × miss', d: `per house; averaged over the houses: ${fmt(E.dw)} and ${fmt(E.db)}`, c: 'bias' },
      { h: `Gradient ∇L = (${fmt(E.dw)}, ${fmt(E.db)})`, d: `both slopes as one list, at w = ${PT.w}, b = ${PT.b}`, c: 'grad' },
      { h: 'It points uphill', d: 'so Ravi steps the other way: increase w and b', c: 'loss' },
    ],
    next: { num: 21, title: 'Gradient descent', text: 'Each step: change = − learning rate × slope, for w and for b, again and again.' },
    spec: {
      id: 'c20-19', objective: 'Consolidate the chapter and preview Chapter 21.',
      read: `Chapter 20 answered its question. With two knobs, <b>freeze one and move the other</b>: each knob gets an ordinary Chapter-19 slope, a partial derivative. For each house the slopes are 2 × miss × size and 2 × miss; averaged over Ravi’s five sales they are ${fmt(E.dw)} and ${fmt(E.db)}. Together they form the <b>gradient</b>, which points uphill, so Ravi should increase both w and b. Chapter 21, <b>Gradient descent</b>, turns this into steps: change = − learning rate × slope, repeated.`,
      notes: {
        explain: 'Same four outcomes as the objectives, in the same order. Click through; the last card answers the chapter question: slope for each knob, and move each against its slope.',
        ask: '"The gradient at some point is (+12, −3). Which way should w and b move?"',
        expect: 'w down (its slope is positive), b up (its slope is negative).',
        mistakes: 'Moving with the gradient instead of against it.',
        next: 'Chapter 21: gradient descent — new w = w − learning rate × ∂L/∂w, and the same for b.',
      },
    },
  }));
})();
