(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Loss' });
  Deck.slide(T.opener({ question: 'How does a network know it made a mistake?', notes: { time: '15 s', say: 'Chapter 10: the loss function.' } }));
  {
    const W = 900, H = 560, X = (v) => 70 + v / 8 * 780, LY = 170;
    let g = `<line x1="${X(0)}" y1="${LY}" x2="${X(8)}" y2="${LY}" style="stroke:${C.faint};stroke-width:3"/>` + [0, 2, 4, 6, 8].map((v) => `<line x1="${X(v)}" y1="${LY - 10}" x2="${X(v)}" y2="${LY + 10}" style="stroke:${C.faint};stroke-width:3"/>` + txt(X(v), LY + 44, String(v), { size: 24, w: 500, fill: C.muted })).join('');
    g += `<circle cx="${X(5)}" cy="${LY}" r="16" style="fill:${C.ok}"/>` + txt(X(5) + 6, LY - 34, 'actual y = 5', { size: 26, w: 600, fill: C.ok, a: 'start' });
    g += `<g${st(1)}><circle cx="${X(4)}" cy="${LY}" r="16" style="fill:${C.ai}"/>${txt(X(4) - 6, LY - 34, 'ŷ = 4', { size: 26, w: 600, fill: C.ai, a: 'end' })}</g>`;
    g += `<g${st(2)}><path class="ar fail" d="M${X(5)} ${LY + 70}L${X(4) + 6} ${LY + 70}" marker-end="url(#dg-h-fail)"/>${txt(X(4.5), LY + 110, 'error = 4 − 5 = −1', { size: 26, w: 600, fill: C.fail })}${txt(X(4.5), LY + 142, 'too low by 1', { size: 22, w: 500, fill: C.muted })}</g>`;
    const S = 120, sx = X(4) - S / 2 - 160, sy = 380;
    g += `<g${st(3)}><rect x="${sx}" y="${sy}" width="${S}" height="${S}" style="fill:${C.ai};opacity:.15;stroke:${C.ai};stroke-width:3"/>${txt(sx + S / 2, sy + S / 2 + 10, '1²', { size: 30, w: 600, fill: C.ai })}${txt(sx + S + 30, sy + 50, 'square it: 1 (sign gone)', { a: 'start', size: 26, w: 600, fill: C.navy })}${txt(sx + S + 30, sy + 90, 'half of it: loss = 0.5', { a: 'start', size: 26, w: 600, fill: C.ai })}</g>`;
    Deck.slide(side({
      title: 'Error and loss are different',
      hero: Dg.svg(W, H, g, { title: 'Prediction 4 vs actual 5 on a number line' }),
      points: [{ t: 'error = ŷ − y', sub: 'how far, and which way', mono: true, kind: 'fail', step: 2 }, { t: 'L = ½ (ŷ − y)²', sub: 'one non-negative number to minimise', mono: true, kind: 'ai', step: 3 }, { t: 'The ½ makes the derivative simpler', step: 4 }],
      notes: { time: '2 min', say: 'Green: the truth. Purple: the guess. The red arrow is the error.', explain: 'Error keeps the sign. Loss squares it, so it is never negative, and halves it so the derivative is just (ŷ − y). Averaged over many samples this is the mean squared error, MSE.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: move the prediction, watch the loss',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="out"><span class="big"></span><span class="lbl">loss ½(ŷ − 5)²</span></div><div class="tag"></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot'), Lf = (v) => 0.5 * (v - 5) ** 2;
      const api = UI.controls(body.querySelector('.c-ctl'), [{ key: 'p', name: 'prediction ŷ (actual y = 5)', min: 0, max: 10, step: 0.1, value: 4, kind: 'ai', decimals: 1 }], ctx, (v) => {
        const p = plot({ W: 900, H: 600, xmin: 0, xmax: 10, ymin: 0, ymax: 13, xstep: 1, ystep: 2, xt: 'prediction ŷ', yt: 'loss' });
        host.innerHTML = p.svg(p.curve(Lf, { color: C.faint, w: 4 }) + p.vline(5, 0, 13, { color: C.ok, dash: true, w: 3 }) + p.label(5, 12.4, 'actual 5', { color: C.ok }) +
          `<line x1="${p.X(v.p)}" y1="${p.Y(0)}" x2="${p.X(v.p)}" y2="${p.Y(Lf(v.p))}" style="stroke:${C.ai};stroke-width:3;stroke-dasharray:6 6"/>` + p.dot(v.p, Lf(v.p), { color: C.ai, r: 14 }), 'Loss against the prediction');
        const e = v.p - 5; body.querySelector('.big').textContent = fmt(Lf(v.p), 3);
        const t = body.querySelector('.tag'); t.className = 'tag ' + (Math.abs(e) < 0.05 ? 'ok' : e < 0 ? 'fail' : 'ctl'); t.textContent = Math.abs(e) < 0.05 ? 'perfect: loss 0' : e < 0 ? 'too low' : 'too high';
        body.querySelector('.note').innerHTML = `error ŷ − y = <b>${fmt(e, 1)}</b><br>error² = ${fmt(e * e, 2)}, half of it = ${fmt(Lf(v.p), 3)}`;
      });
      return { api };
    },
    notes: { time: '3 min', demo: 'Start at 4 (our network: loss 0.5). Slide to 6: same loss, other side. Slide to 5: zero. Slide to 1 or 9: loss 8.', explain: 'The loss is a bowl with its bottom at the correct answer. Too high and too low are punished equally, and the punishment grows with the square of the miss. Chapter 11 asks: which way is downhill?' },
  }));
  {
    const W = 1000, H = 580, base = 500, U = 86;
    let g = '';
    [[1, C.ok], [2, C.ctl], [3, C.fail]].forEach(([e, c], i) => {
      const x = 30 + [0, 150, 390][i], s = e * U;
      let cells = '';
      for (let r = 0; r < e; r++) for (let q = 0; q < e; q++) cells += `<rect x="${x + q * U}" y="${base - s + r * U}" width="${U}" height="${U}" style="fill:${c};opacity:.16;stroke:${c};stroke-width:2"/>`;
      g += `<g${st(i + 1)}>${cells}${txt(x + s / 2, base + 40, 'error ' + e, { size: 26, w: 600, fill: C.navy })}${txt(x + s / 2, base - s - 18, 'squared error ' + e * e, { size: 26, w: 600, fill: c })}</g>`;
    });
    g += `<g${st(4)}>${txt(860, 230, '−2 and +2', { size: 30, w: 600, fill: C.navy })}${txt(860, 272, 'both square to 4', { size: 26, w: 500, fill: C.muted })}${txt(860, 340, 'no cancelling out', { size: 26, w: 600, fill: C.ok })}</g>`;
    Deck.slide(side({
      title: 'Why square the error?',
      hero: Dg.svg(W, H, g, { title: 'Squared error as the area of a square' }),
      points: [{ t: 'Error 1 → 1 square', sub: 'loss = half: 0.5, 2, 4.5', kind: 'ok', step: 1 }, { t: 'Error 3 → 9 squares', sub: '3× the error, 9× the loss', kind: 'fail', step: 3 }, { t: 'Too high and too low cost the same', kind: 'ai', step: 4 }],
      notes: { time: '1 min', say: 'Squaring an error is literally the area of a square with that side. Watch the area grow much faster than the side.', ask: 'What if we used the absolute value instead?', expect: 'That works too (mean absolute error), but it treats big and small misses proportionally and has a sharp corner at 0.' },
    }));
  }
  {
    const P = DATA.map(([x, y]) => [x, y, fwd(x, WRONG).y]), sq = P.map(([, y, q]) => (q - y) ** 2), sum = sq.reduce((a, b) => a + b, 0);
    const p = dataPlot({ ymin: 0, ymax: 8, ystep: 2 });
    let g = p.curve((x) => fwd(x, WRONG).y, { color: C.ai, w: 6 }) + p.label(6, fwd(6, WRONG).y, 'current network (v₂ = −2)', { color: C.ai, a: 'end', dy: 34 }) + p.dots(DATA, { r: 10 });
    P.forEach(([x, y, q], i) => { if (q !== y) g += `<g${st(1)}>${p.vline(x, q, y, { color: C.fail, w: 5 })}${p.label(x, (q + y) / 2, num(q - y), { color: C.fail, dx: 26, a: 'start' })}</g>`; });
    Deck.slide(side({
      title: 'One loss for the whole dataset',
      hero: p.svg(g, 'Misses of the current network on all seven students'),
      points: [{ t: 'Misses: 0, 0, 0, −1, −2, −3, −4', kind: 'fail', step: 1 }, { t: 'Squares: 0, 0, 0, 1, 4, 9, 16', sub: 'sum = ' + sum, step: 2 }, { t: 'MSE = ' + sum + ' ÷ 7 = ' + fmt(sum / 7, 2), sub: 'mean squared error: one number for the whole dataset', kind: 'ai', step: 3 }, { t: 'Training lowers this average', kind: 'ok', step: 4 }],
      sideW: 520,
      notes: { time: '3 min', say: 'So far: one student. Now all seven, with the same wrong weight.', explain: 'The wrong v₂ hurts more as hours grow, because H2 is larger there. Real training minimises the average loss over all samples (or over a batch). Our x = 3 example is one term of this average.' },
    }));
  }
  {
    const p = plot({ W: 960, H: 600, xmin: 0, xmax: 1, ymin: 0, ymax: 5, xstep: 0.25, ystep: 1, xt: 'probability given to the correct answer', yt: 'cross-entropy loss' });
    const pts = [[0.9, 'confident and right'], [0.5, 'unsure'], [0.1, 'confident and wrong']];
    const g = p.curve((q) => -Math.log(Math.max(q, 0.006)), { color: C.fail, w: 6, n: 800, from: 0.006 }) + pts.map(([q, lab], i) => `<g${st(i + 1)}>${p.dot(q, -Math.log(q), { color: C.navy, r: 12 })}${p.label(q, -Math.log(q), lab + ': ' + fmt(-Math.log(q), 2), { a: q > 0.6 ? 'end' : 'start', dx: q > 0.6 ? -10 : 20, dy: -22 })}</g>`).join('');
    Deck.slide(side({
      title: 'Different tasks, different losses',
      hero: p.svg(g, 'Cross-entropy loss −ln(p)'),
      points: [{ t: 'Numbers (regression): squared error', sub: 'our learning score', kind: 'ai' }, { t: 'Classes: cross-entropy', sub: 'loss = −ln(p of the correct class)', kind: 'fail', step: 1 }, { t: 'Confident and wrong costs most', kind: 'fail', step: 3 }, { t: 'Same training loop either way', kind: 'ok', step: 4 }],
      sideW: 500,
      notes: { time: '2 min', say: 'For pass/fail or picking one of 10 classes, the network outputs probabilities (sigmoid or softmax), and we use cross-entropy.', explain: 'p = 0.9 → 0.11, p = 0.5 → 0.69, p = 0.1 → 2.30, p = 0.01 → 4.61. Being confidently wrong is punished hard. Whatever the loss, the rest is identical: gradient, backprop, gradient descent.' },
    }));
  }
  Deck.slide(T.statement({
    title: 'The network now has an objective',
    big: 'Make the loss smaller. <span class="c-ai">But which weight? Which direction? How much?</span>',
    sub: 'Gradient: which direction. Backpropagation: for every weight. Gradient descent: how much.', subStep: 1,
    notes: { time: '30 s', say: 'Three questions, three chapters.', next: 'Chapter 11: the gradient.' },
  }));
})();
