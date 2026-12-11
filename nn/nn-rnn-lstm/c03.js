(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Why RNN memory fades' });
  Deck.slide(grid({
    title: 'Training an RNN: backpropagation through time', cols: 1,
    items: [
      { t: 'Unroll the RNN over every step', sub: '30 steps → 30 copies of the cell', kind: 'data', step: 1 },
      { t: 'Now it is just a very deep network', sub: 'one layer per time step', kind: 'ai', step: 2 },
      { t: 'Backprop from Part 1, last step back to the first', sub: 'called BPTT: backpropagation through time', kind: 'ok', step: 3 },
      { t: 'Shared weights: gradients from every step add up', kind: 'ctl', step: 4 },
    ],
    notes: { time: '2 min', say: 'Nothing new to learn here: it is the same backprop, on the unrolled chain.', explain: 'The catch: the gradient for step 1 passes back through every later step, getting multiplied each time. That is the next slide.' },
  }));
  {
    const W = 1600, H = 600, xs = Array.from({ length: 6 }, (_, i) => 150 + i * 260);
    let g = txt(xs[5], 70, 'loss measured here', { size: 26, w: 600, fill: C.fail }) + arr(xs[5], 86, xs[5], 156, 'fail');
    xs.forEach((x, i) => { g += box(x - 80, 160, 160, 100, { t: 'step ' + (i + 1), c: C.ai, size: 28 }); if (i) g += arr(xs[i - 1] + 82, 210, x - 84, 210, 'ai'); });
    for (let i = 5; i >= 0; i--) { const v = Math.pow(0.5, 5 - i), x = xs[i];
      g += `<g${st(6 - i)}><g style="opacity:${(0.25 + 0.75 * v).toFixed(2)}">${i < 5 ? arr(xs[i + 1] - 84, 340, x + 84, 340, 'fail') : ''}<rect x="${x - 70}" y="${440 - 120 * v}" width="140" height="${120 * v}" rx="6" style="fill:${C.fail}"/></g>${txt(x, 480, 'gradient ' + fmt(v, 3), { size: 24, w: 600, fill: C.fail })}</g>`; }
    g += `<g${st(7)}>${txt(W / 2, 570, 'halved at every step: after 30 steps it is one-billionth', { size: 30, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({ title: 'The gradient shrinks on its way back', svg: SVG(W, H, g, 'Gradient fading across time steps'),
      notes: { time: '2 min', say: 'One step back per click. Each step multiplies the gradient by about 0.5 here.', explain: '0.5³⁰ ≈ 0.000000001. Step 1 gets almost no learning signal, so the network cannot learn that step 1 mattered. This is the vanishing gradient from Part 1, now across time.' } }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: how far back can an RNN remember?',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="tag"></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const api = UI.controls(body.querySelector('.c-ctl'), [{ key: 'r', name: 'factor per step', min: 0.5, max: 1.3, step: 0.05, value: 0.8, kind: 'ai', decimals: 2 }], ctx, (v) => {
        const p = plot({ W: 1000, H: 600, xmin: 0, xmax: 21, ymin: 0, ymax: 3, xstep: 5, ystep: 1, xt: 'time step (20 = now)', yt: 'influence on the answer' });
        let b = '';
        for (let k = 1; k <= 20; k++) { const val = Math.pow(v.r, 20 - k), top = Math.min(val, 3), c = val > 3 ? C.ctl : val < 0.05 ? C.faint : C.ai;
          b += `<rect x="${p.X(k) - 16}" y="${p.Y(top)}" width="32" height="${p.Y(0) - p.Y(top)}" style="fill:${c}"/>`; }
        body.querySelector('.c-plot').innerHTML = p.svg(b, 'Influence of each past step');
        const s1 = Math.pow(v.r, 19), t = body.querySelector('.tag');
        t.className = 'tag ' + (v.r < 0.95 ? 'fail' : v.r > 1.05 ? 'ctl' : 'ok');
        t.textContent = v.r < 0.95 ? 'vanishing: early steps fade away' : v.r > 1.05 ? 'exploding: early steps blow up' : 'balanced, but only when the factor is ≈ 1';
        body.querySelector('.note').innerHTML = 'step 1’s influence now:<br><b>' + (s1 < 0.001 ? s1.toExponential(1) : fmt(s1, 3)) + '</b>';
      });
      return { api };
    },
    notes: { time: '3 min', demo: '0.5: only the last 3–4 bars are visible. 0.8: about 10 steps. 1.0: all equal. 1.2: the early steps tower over everything and training blows up.', explain: 'A plain RNN cannot keep this factor at exactly 1 for every input. The LSTM gets close by learning when to keep its memory unchanged.' },
  }));
  Deck.slide(grid({
    title: 'Two ways it goes wrong, two fixes', cols: 2,
    items: [
      { t: 'Vanishing gradient', sub: 'factor below 1: 0.8²⁰ ≈ 0.012 → early steps forgotten', kind: 'fail', step: 1 },
      { t: 'Exploding gradient', sub: 'factor above 1: 1.2²⁰ ≈ 38 → training blows up', kind: 'ctl', step: 2 },
      { t: 'Fix for exploding: gradient clipping', sub: 'cap the gradient size; one line of code', kind: 'ok', step: 3 },
      { t: 'Fix for vanishing: a better cell', sub: 'LSTM and GRU: the next two chapters', kind: 'ai', step: 4 },
    ],
    notes: { time: '2 min', say: 'Exploding is easy to fix. Vanishing needs a new design.', explain: 'In practice a plain RNN remembers roughly 10–20 steps. That is why LSTM was invented in 1997.' },
  }));
  Deck.slide(T.groups({
    title: 'Plain RNN: when is it enough?',
    groups: [
      { h: 'Good enough for', icon: 'check', items: ['Short patterns, under ~20 steps', 'Streaming sensor alerts', 'A cheap first baseline'] },
      { h: 'Struggles with', icon: 'cross', items: ['Long documents', 'Clues far in the past', 'Very long time series'] },
      { h: 'Try instead', icon: 'spark', items: ['LSTM or GRU: next', 'Transformer: deep dive 2'] },
    ],
    notes: { time: '1 min', say: 'One column per click.', next: 'Give the memory a protected lane: the LSTM.' },
  }));
})();
