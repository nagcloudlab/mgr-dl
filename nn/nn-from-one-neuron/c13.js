(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Gradient descent' });
  Deck.slide(T.opener({ question: 'How are the weights actually corrected?', notes: { time: '15 s', say: 'Chapter 13: gradient descent.' } }));
  const L = (v) => 0.5 * (v + 1) ** 2, vAt = (v0, lr, n) => -1 + (v0 + 1) * (1 - lr) ** n;
  Deck.slide(side({
    title: 'One update of v₂',
    hero: col(`<div class="eq lg">new = old − <span class="ctl">η</span> × gradient</div>` + calc([
      { v: 'v₂ = −2 − 0.1 × (−1)', k: 'η = 0.1', step: 1 }, { op: '=', v: '−1.9', cls: 'ai', step: 1 },
      { v: 'ŷ = 6 + (−1.9)', k: 'forward again', step: 2 }, { op: '=', v: '4.1', step: 2 },
      { v: 'L = ½ (4.1 − 5)²', k: '', step: 3 }, { op: '=', v: '0.405', cls: 'ok', tot: true, step: 3 },
    ], 'sm'), 40),
    points: [{ t: 'η (eta): the learning rate', sub: 'size of the step', kind: 'ctl' }, { t: 'Minus: move against the gradient', kind: 'ai', step: 1 }, { t: 'Loss 0.5 → 0.405', kind: 'ok', step: 3 }],
    notes: { time: '2 min', say: 'Freeze everything except v₂ for now.', explain: 'Gradient −1, so subtracting η × (−1) adds 0.1. The prediction moves from 4 to 4.1, closer to 5. The model improved.' },
  }));
  {
    const ns = [0, 1, 2, 3, 4, 5, 10, 20, 50];
    Deck.slide(T.compare({
      title: 'Repeat the update: the loss keeps falling',
      cols: ['Step', 'v₂', 'Prediction', 'Loss'],
      rows: ns.map((n) => { const v = vAt(-2, 0.1, n); return [n, v.toFixed(4).replace('-', '−'), (6 + v).toFixed(4), n === 50 ? L(v).toExponential(1).replace('e-', ' × 10^−').replace(/\^−(\d+)/, (m, d) => '⁻' + d.split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) : L(v).toFixed(4)]; }),
      num: [1, 2, 3], reveal: true, cls: 'compact',
      notes: { time: '2 min', say: 'Each step: forward, gradient, update. One row per click.', explain: 'Each step closes 10 % of the remaining gap to −1, because the gradient (v₂ + 1) shrinks as we approach. Steps get smaller automatically near the bottom.' },
    }));
  }
  {
    const n = 50, vs = Array.from({ length: n + 1 }, (_, k) => vAt(-2, 0.1, k)), ls = vs.map(L);
    Deck.slide(T.chart({
      title: 'After 50 steps, v₂ settles at −1',
      charts: [
        Ch.line({ w: 660, h: 440, ymin: -2, ymax: -1, yticks: 4, title: 'weight v₂', series: [{ values: vs, kind: 'ai', label: 'v₂' }, { values: vs.map(() => -1), kind: 'ok', dash: true, label: 'best: −1' }], xlabels: [[0, '0'], [0.5, '25'], [1, '50 steps']] }),
        Ch.line({ w: 660, h: 440, ymin: 0, ymax: 0.5, yticks: 5, title: 'loss', series: [{ values: ls, kind: 'fail', label: 'loss' }], xlabels: [[0, '0'], [0.5, '25'], [1, '50 steps']] }),
      ],
      notes: { time: '1 min', say: 'Left: the weight creeps to −1. Right: the loss falls to almost 0.', explain: 'Fast at first, then slower and slower: the gradient shrinks as the loss flattens near the bottom.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: the learning rate',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="out"><span class="big"></span><span class="lbl">loss now</span></div><div class="tag"></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot');
      const api = UI.controls(body.querySelector('.c-ctl'), [
        { key: 'lr', name: 'learning rate η', min: 0.01, max: 2.4, step: 0.01, value: 0.1, kind: 'ctl', decimals: 2 },
        { key: 'n', name: 'steps taken', min: 0, max: 30, step: 1, value: 5, kind: 'ai', decimals: 0 },
      ], ctx, (v) => {
        const path = Array.from({ length: v.n + 1 }, (_, k) => vAt(-2, v.lr, k)), cur = path[path.length - 1], r = Math.abs(1 - v.lr);
        const p = plot({ W: 880, H: 600, xmin: -4, xmax: 2, ymin: 0, ymax: 4.5, xstep: 1, ystep: 1, xt: 'weight v₂', yt: 'loss' });
        const vis = path.filter((q) => q >= -4 && q <= 2);
        host.innerHTML = p.svg(p.curve(L, { color: C.faint, w: 4 }) + `<path d="${vis.map((q, i) => (i ? 'L' : 'M') + p.X(q) + ' ' + p.Y(Math.min(4.5, L(q)))).join('')}" style="fill:none;stroke:${C.ctl};stroke-width:3"/>` + vis.map((q, i) => p.dot(q, L(q), { r: i === vis.length - 1 ? 13 : 8, color: i === vis.length - 1 ? C.ai : C.ctl })).join(''), 'Gradient descent on the loss curve');
        body.querySelector('.big').textContent = Math.abs(cur) > 1e6 ? 'huge' : fmt(L(cur), 4);
        const tag = body.querySelector('.tag');
        tag.className = 'tag ' + (r < 1 ? 'ok' : r === 1 ? 'ctl' : 'fail');
        tag.textContent = r < 1 ? (v.lr > 1 ? 'zig-zags, but converges' : 'converges smoothly') : r === 1 ? 'bounces forever between −2 and 0' : 'diverges: each step overshoots further';
        body.querySelector('.note').innerHTML = `v₂ = <b>${Math.abs(cur) > 1e6 ? 'huge' : fmt(cur, 4)}</b><br>v₂ after n steps = −1 + (−1)(1 − η)ⁿ`;
      });
      return { api };
    },
    notes: { time: '5 min', demo: 'Try η = 0.01 (crawls), 0.1 (smooth), 1.0 (one step to the bottom, only for this simple curve), 1.8 (zig-zags in), 2.0 (bounces forever), 2.2 (blows up). Use 20–30 steps.', explain: 'Each step multiplies the distance from −1 by (1 − η). If |1 − η| < 1 it shrinks; above 1 it grows. Real loss landscapes are not this simple, so η is tuned by experiment: it is one of the most important hyperparameters.' },
  }));
  {
    const mini = (lr, lab, c, step) => { const p = plot({ W: 520, H: 400, xmin: -4, xmax: 2, ymin: 0, ymax: 4.5, xstep: 1, ystep: 1.5, L: 58, B: 50, T: 12 });
      const path = Array.from({ length: 11 }, (_, k) => vAt(-2, lr, k)).filter((q) => q >= -4 && q <= 2);
      return `<div${st(step)}>${p.svg(p.curve(L, { color: C.faint, w: 3 }) + `<path d="${path.map((q, i) => (i ? 'L' : 'M') + p.X(q) + ' ' + p.Y(L(q))).join('')}" style="fill:none;stroke:${c};stroke-width:3"/>` + path.map((q) => p.dot(q, L(q), { r: 7, color: c })).join(''), lab)}<div class="cap" style="color:${c}">${lab}</div></div>`; };
    Deck.slide(T.diagram({
      title: 'Three learning rates, ten steps each',
      svg: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px;width:100%;align-items:end">${mini(0.1, 'η = 0.1: smooth', C.ok, 1)}${mini(1.8, 'η = 1.8: zig-zag, converges', C.ctl, 2)}${mini(2.2, 'η = 2.2: diverges', C.fail, 3)}</div>` +
        `<p class="lead" style="margin-top:22px;text-align:center"${st(4)}>Distance to the best weight is multiplied by (1 − η) every step: 0.9, −0.8, −1.2.</p>`,
      notes: { time: '2 min', say: 'Same start, same curve, three step sizes. One per click.', explain: 'At 2.2 the third run leaves the plot after a few steps: v₂ is ' + fmt(vAt(-2, 2.2, 10), 1) + ' after 10 steps.' },
    }));
  }
  {
    const G = grads(3, 5, WRONG), lr = 0.01;
    const rows = [['w₁', 1, G.w[0]], ['b₁', 0, G.b[0]], ['w₂', 1, G.w[1]], ['b₂', -2, G.b[1]], ['w₃', 1, G.w[2]], ['b₃', -4, G.b[2]], ['v₁', 2, G.v[0]], ['v₂', -2, G.v[1]], ['v₃', -1, G.v[2]], ['output bias', 0, G.bo]];
    Deck.slide(T.compare({
      title: 'Update all ten at once (η = 0.01)',
      cols: ['Parameter', 'Old', 'Gradient', 'New = old − 0.01 × gradient'],
      rows: rows.map(([n, o, g]) => [n, num(o), num(g), `<b>${fmt(o - lr * g)}</b>`]),
      num: [1, 2, 3], cls: 'compact', reveal: true,
      notes: { time: '2 min', say: 'In real training the optimiser updates every parameter together.', explain: 'In practice gradients are averaged over a batch of samples (mini-batch SGD); one pass over all the data is an epoch. Parameters with zero gradient (w₃, b₃, v₃) stay put for this sample.' },
    }));
    const P = { w: [1, 1, 1].map((w, j) => w - lr * G.w[j]), b: [0, -2, -4].map((b, j) => b - lr * G.b[j]), v: WRONG.v.map((v, j) => v - lr * G.v[j]), bo: -lr * G.bo }, f = fwd(3, P);
    Deck.slide(side({
      title: 'After one update, the loss drops to 0.0037',
      hero: calc([
        { v: 'H1 = ReLU(1.06·3 + 0.02)', k: '= ' + fmt(f.h[0]), cls: 'ai', step: 1 },
        { v: 'H2 = ReLU(0.94·3 − 2.02)', k: '= ' + fmt(f.h[1]), cls: 'ai', step: 2 },
        { v: 'H3 = ReLU(1·3 − 4)', k: '= 0', cls: 'ai', step: 3 },
        { v: 'ŷ = 2.03·3.2 − 1.99·0.8 + 0.01', k: '= ' + fmt(f.y, 3), step: 4 },
        { v: 'L = ½ (' + fmt(f.y, 3) + ' − 5)²', k: '= ' + fmt(0.5 * (f.y - 5) ** 2, 6), cls: 'ok', tot: true, step: 5 },
      ], 'sm'),
      points: [{ t: 'Loss 0.5 → ' + fmt(0.5 * (f.y - 5) ** 2, 4), kind: 'ok', step: 5 }, { t: 'All weights moved together', kind: 'ai', step: 6 }, { t: 'One sample is not the whole dataset', sub: 'train on many; check on validation data', kind: 'ctl', step: 7 }],
      notes: { time: '2 min', say: 'Even with a 10× smaller learning rate, ŷ jumps from 4 to 4.914 (moving v₂ alone gave 4.1).', explain: 'Why so big? The hidden weights have gradients of ±6, so ŷ changes by about η × (sum of squared gradients) = 0.01 × 91 ≈ 0.91. A larger η would overshoot. Also: improving one sample can make others worse. That is why training loops over many samples and we judge on data the network never trained on.' },
    }));
  }
  {
    const W = 1500, H = 640; let g = '';
    const B = [[0, 1, 2], [3, 4, 5], [6]], cols = [C.data, C.ai, C.ctl];
    g += txt(40, 50, 'Training data: 7 students', { a: 'start', size: 28, w: 600, fill: C.navy });
    DATA.forEach(([x, y], i) => { const bi = B.findIndex((b) => b.includes(i)), cx = 60 + i * 150;
      g += `<rect x="${cx}" y="80" width="130" height="80" rx="12" style="fill:#fff;stroke:${C.rule};stroke-width:2"/>${txt(cx + 65, 116, 'x = ' + x, { size: 24, w: 600, fill: C.navy })}${txt(cx + 65, 146, 'y = ' + y, { size: 22, w: 500, fill: C.muted })}`;
      g += `<rect x="${cx}" y="80" width="130" height="80" rx="12" style="fill:${cols[bi]};opacity:.12;stroke:${cols[bi]};stroke-width:3"${st(1)}/>`; });
    B.forEach((b, k) => { const x0 = 60 + b[0] * 150, x1 = 60 + b[b.length - 1] * 150 + 130;
      g += `<g${st(1)}><path d="M${x0} 180V196H${x1}V180" style="fill:none;stroke:${cols[k]};stroke-width:3"/>${txt((x0 + x1) / 2, 228, 'batch ' + (k + 1), { size: 26, w: 600, fill: cols[k] })}</g>`; });
    const steps = [['forward', 'predict the batch'], ['average loss', 'MSE over the batch'], ['backprop', 'average gradients'], ['update', 'one step of η']];
    steps.forEach(([h, d], i) => { const x = 120 + i * 300;
      g += `<g${st(2)}><rect x="${x}" y="330" width="240" height="100" rx="16" style="fill:#fff;stroke:${C.navy};stroke-width:2.5"/>${txt(x + 120, 372, h, { size: 28, w: 600, fill: C.navy })}${txt(x + 120, 406, d, { size: 21, w: 500, fill: C.muted })}${i < 3 ? `<path class="ar data" d="M${x + 246} 380L${x + 294} 380" marker-end="url(#dg-h-data)"/>` : ''}</g>`; });
    g += `<g${st(2)}><path class="ar ai" d="M${120 + 3 * 300 + 120} 436V480H240V440" style="fill:none" marker-end="url(#dg-h-ai)"/>${txt(690, 512, 'next batch', { size: 24, w: 600, fill: C.ai })}</g>`;
    g += `<g${st(3)}>${txt(W / 2, 590, 'All batches once = 1 epoch.  Training runs many epochs.', { size: 30, w: 600, fill: C.ok })}</g>`;
    Deck.slide(T.diagram({
      title: 'From one sample to the whole dataset',
      svg: Dg.svg(W, H, g, { title: 'Mini-batches and epochs' }),
      notes: { time: '3 min', say: 'Our seven students split into batches of 3, 3 and 1. Each batch gives one averaged gradient and one update.', explain: 'Batch size is a hyperparameter. Batch = whole dataset is full-batch gradient descent; batch = 1 is pure stochastic gradient descent. Averaging over a batch smooths out the noise of single samples, so one improved sample does not wreck the others.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: train the network yourself',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="btns" style="display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 14px"><button class="btn" data-n="1">+1 step</button><button class="btn" data-n="20">+20</button><button class="btn primary" data-n="200">+200</button><button class="btn" data-n="0">Reset</button></div><div class="out"><span class="big"></span><span class="lbl">average loss (MSE ÷ 2)</span></div><div class="note"></div><div class="c-loss"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const init = () => ({ w: [0.8, 1.2, 0.6], b: [0.2, -1.5, -2.6], v: [0.4, 0.4, 0.4], bo: 0.3 });
      let P = init(), hist = [], steps = 0, lr = 0.03;
      const lossOf = (q) => DATA.reduce((a, [x, y]) => a + 0.5 * (fwd(x, q).y - y) ** 2, 0) / DATA.length;
      const step = () => { const g = { w: [0, 0, 0], b: [0, 0, 0], v: [0, 0, 0], bo: 0 };
        DATA.forEach(([x, y]) => { const G = grads(x, y, P); for (let j = 0; j < 3; j++) { g.w[j] += G.w[j]; g.b[j] += G.b[j]; g.v[j] += G.v[j]; } g.bo += G.bo; });
        const m = DATA.length; for (let j = 0; j < 3; j++) { P.w[j] -= lr * g.w[j] / m; P.b[j] -= lr * g.b[j] / m; P.v[j] -= lr * g.v[j] / m; } P.bo -= lr * g.bo / m; steps++; };
      const draw = () => { const L = lossOf(P);
        const p = dataPlot({ ymin: -1, ymax: 8, ystep: 1 });
        body.querySelector('.c-plot').innerHTML = p.svg(p.curve((x) => fwd(x, GOOD).y, { color: C.faint, w: 3, dash: true }) + p.curve((x) => fwd(x, P).y, { color: C.ai, w: 6, n: 600 }) + p.dots(DATA, { r: 10 }), 'Network prediction while training');
        body.querySelector('.big').textContent = fmt(L, 4);
        body.querySelector('.note').innerHTML = `steps: <b>${steps}</b><br>bends at x = ${P.w.map((w, j) => (Math.abs(w) > 1e-6 ? fmt(-P.b[j] / w, 2) : '—')).join(', ')}`;
        const q = plot({ W: 520, H: 200, xmin: 0, xmax: Math.max(1, hist.length - 1), ymin: 0, ymax: Math.max(0.5, hist[0] || 1), xstep: Math.max(1, Math.ceil((hist.length - 1) / 4)), ystep: Math.max(0.5, hist[0] || 1) / 2, L: 70, B: 40, T: 10, R: 20 });
        body.querySelector('.c-loss').innerHTML = hist.length > 1 ? q.svg(`<path d="${hist.map((h, i) => (i ? 'L' : 'M') + q.X(i) + ' ' + q.Y(h)).join('')}" style="fill:none;stroke:${C.fail};stroke-width:4"/>`, 'Loss history') : ''; };
      const api = UI.controls(body.querySelector('.c-ctl'), [{ key: 'lr', name: 'learning rate η', min: 0.005, max: 0.2, step: 0.005, value: 0.03, kind: 'ctl', decimals: 3 }], ctx, (v) => { lr = v.lr; if (!hist.length) hist.push(lossOf(P)); draw(); });
      body.querySelectorAll('[data-n]').forEach((bt) => bt.addEventListener('click', () => { const n = +bt.dataset.n;
        if (!n) { P = init(); steps = 0; hist = [lossOf(P)]; } else for (let k = 0; k < n; k++) { step(); if (steps % Math.max(1, Math.round(n / 20)) === 0 || k === n - 1) hist.push(lossOf(P)); }
        draw(); }));
      return { api };
    },
    notes: { time: '5 min', demo: 'Start from a random-looking network. Click +1 a few times: the curve barely moves. Click +200 several times: the three bends slide toward 2 and 4 and the purple curve hugs the dots. Then try η = 0.2 and reset: faster, but watch for jumps.', explain: 'Each click runs forward → loss → backprop → update on all seven samples (full-batch gradient descent). Nobody tells the neurons where to bend: the bend positions −b ÷ w move by themselves. The dashed line is our hand-built answer.' },
  }));
  Deck.slide(T.versus({
    title: 'Backpropagation vs gradient descent',
    left: { title: 'Backpropagation', sub: 'calculates', icon: 'flow', kind: 'ai', items: ['Calculates gradients', 'Applies the chain rule', 'Measures local sensitivity', 'Changes nothing by itself'] },
    right: { title: 'Gradient descent', sub: 'updates', icon: 'target', kind: 'ok', items: ['Uses the gradients', 'Applies the update rule', 'Changes parameter values', 'Updates weights and biases'] },
    statement: 'Backprop says which way. Gradient descent takes the step.',
    statementIcon: 'spark',
    notes: { time: '1 min', say: 'Do not confuse the two.', explain: 'Optimisers such as SGD with momentum and Adam are refinements of the update rule; they all rely on backprop for the gradients.' },
  }));
})();
