(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Vanishing gradients' });
  Deck.slide(T.opener({ question: 'Why do deep networks sometimes stop learning?', notes: { time: '15 s', say: 'Chapter 14: the vanishing gradient problem.' } }));
  const sup = (n) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
  const sci = (v) => { const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(2)} × 10${e < 0 ? '⁻' : ''}${sup(Math.abs(e))}`; };
  Deck.slide(side({
    title: 'Backprop multiplies, layer after layer',
    hero: (() => {
      const W = 1000, H = 660, base = 440, n = 6, bw = 120, gap = 36; let g = '';
      g += txt(W - 60, 40, '← backward through the layers', { a: 'end', size: 26, w: 600, fill: C.fail });
      for (let k = 0; k < n; k++) { const v = 0.25 ** k, h = Math.max(3, v * 340), x = W - 60 - (k + 1) * bw - k * gap, c = k === 0 ? C.ai : C.fail;
        g += `<g${st(k === 0 ? 0 : Math.min(k, 3))}><rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="6" style="fill:${c};opacity:${k === 0 ? 0.85 : 0.75}"/>${txt(x + bw / 2, base - h - 14, k < 4 ? String(+v.toFixed(4)) : '≈ 0', { size: 28, w: 600, fill: c, mono: true })}${txt(x + bw / 2, base + 38, k === 0 ? 'output' : 'layer −' + k, { size: 24, w: 600, fill: C.muted })}${k ? txt(x + bw + gap / 2, base + 80, '×0.25', { size: 22, w: 600, fill: C.muted }) : ''}</g>`; }
      g += `<line x1="40" y1="${base}" x2="${W - 40}" y2="${base}" style="stroke:${C.navy};stroke-width:2"/>`;
      g += `<g${st(4)}>${txt(W / 2, 630, '10 layers: 0.25' + sup(10) + ' = ' + sci(0.25 ** 10) + '     20 layers: ' + sci(0.25 ** 20), { size: 28, w: 600, fill: C.fail, mono: true })}</g>`;
      return Dg.svg(W, H, g, { title: 'Gradient size shrinking layer by layer' });
    })(),
    points: [{ t: 'Suppose each layer’s local slope is 0.25' }, { t: 'The chain rule multiplies them', kind: 'ai', step: 1 }, { t: 'Early layers get almost no signal', kind: 'fail', step: 3 }, { t: 'Tiny gradient → tiny update → barely learns', kind: 'fail', step: 4 }],
    notes: { time: '2 min', say: 'Remember chapter 12: the gradient for an early weight is a product of one factor per layer after it.', explain: 'Multiply many numbers below 1 and the product collapses toward 0. That is the vanishing gradient problem.' },
  }));
  {
    const ds = (z) => sig(z) * (1 - sig(z)), zs = [-6, -3, 0, 3, 6];
    const p = plot({ W: 900, H: 600, xmin: -6, xmax: 6, ymin: 0, ymax: 0.3, xstep: 3, ystep: 0.1, xt: 'z', yt: 'σ′(z)' });
    Deck.slide(side({
      title: 'Sigmoid’s slope is small',
      hero: p.svg(p.curve(ds, { color: C.fail, w: 6 }) + zs.map((z) => p.dot(z, ds(z), { color: C.fail, r: 10, step: 1 }) + p.label(z, ds(z), ds(z).toFixed(4), { color: C.navy, dy: z === 0 ? -24 : -22, step: 1, size: 22 })).join(''), 'Sigmoid derivative'),
      points: [{ t: 'σ′(z) = σ(z)(1 − σ(z))', mono: true }, { t: 'Peak 0.25 at z = 0', kind: 'ctl', step: 1 }, { t: 'z = ±3: 0.045; z = ±6: 0.0025', sub: 'saturated: almost no slope', kind: 'fail', step: 2 }],
      notes: { time: '2 min', say: 'Even at its best, sigmoid passes on only a quarter of the gradient.', explain: 'Real gradients also pass through weight matrices, so the full story depends on weights too. The repeated 0.25 isolates the activation’s effect.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: vanishing and exploding',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="out"><span class="big"></span><span class="lbl">gradient reaching layer 1</span></div><div class="tag"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot');
      const api = UI.controls(body.querySelector('.c-ctl'), [
        { key: 'd', name: 'local derivative per layer', min: 0.05, max: 2, step: 0.05, value: 0.25, kind: 'ai', decimals: 2 },
        { key: 'n', name: 'layers to pass through', min: 1, max: 50, step: 1, value: 10, kind: 'data', decimals: 0 },
      ], ctx, (v) => {
        const W = 880, H = 600, L = 90, B = 70, T0 = 24, lo = -30, hi = 15, Y = (e) => T0 + (H - T0 - B) * (1 - (e - lo) / (hi - lo));
        let s = '';
        for (let e = lo; e <= hi; e += 5) s += `<line x1="${L}" x2="${W - 20}" y1="${Y(e)}" y2="${Y(e)}" style="stroke:${e === 0 ? C.navy : '#E5E7EB'};stroke-width:${e === 0 ? 2 : 1.5}"/>` + txt(L - 12, Y(e) + 7, '10' + (e < 0 ? '⁻' : '') + sup(Math.abs(e)), { a: 'end', size: 20, w: 500, fill: C.muted });
        const bw = (W - L - 30) / v.n;
        for (let k = 1; k <= v.n; k++) { const e = Math.max(lo, Math.min(hi, k * Math.log10(v.d))), c = v.d < 1 ? C.fail : v.d > 1 ? C.ctl : C.ok;
          s += `<rect x="${L + 5 + (k - 1) * bw}" y="${Math.min(Y(e), Y(0))}" width="${Math.max(2, bw - 3)}" height="${Math.max(2, Math.abs(Y(e) - Y(0)))}" style="fill:${c}"/>`; }
        s += txt((L + W) / 2, H - 22, 'layers travelled backwards →', { size: 22, fill: C.muted }) + txt(24, (H - B) / 2, 'gradient size (log scale)', { size: 22, fill: C.muted, rot: -90 });
        host.innerHTML = Dg.svg(W, H, s, { title: 'Gradient size by layer' });
        const g = v.d ** v.n; body.querySelector('.big').textContent = g >= 1e-3 && g < 1e4 ? fmt(g, 4) : sci(g);
        const t = body.querySelector('.tag'); t.className = 'tag ' + (v.d < 1 ? 'fail' : v.d > 1 ? 'ctl' : 'ok');
        t.textContent = v.d < 1 ? 'below 1: the gradient vanishes' : v.d > 1 ? 'above 1: the gradient explodes' : 'exactly 1: preserved';
      });
      return { api };
    },
    notes: { time: '4 min', demo: 'Set 50 layers, then try a derivative of 0.25, 0.9, 1.0 and 1.5.', explain: 'Even 0.9 vanishes over 50 layers (0.9⁵⁰ ≈ 0.005). 1.5 explodes (1.5⁵⁰ ≈ 6 × 10⁸). Only factors near 1 keep the signal usable — the goal of most modern tricks.' },
  }));
  Deck.slide(T.versus({
    title: 'Vanishing vs exploding gradients',
    left: { title: 'Vanishing', sub: 'factors below 1', icon: 'cross', kind: 'fail', items: ['Gradients become too small', 'Early layers learn very slowly', 'Training stagnates'] },
    right: { title: 'Exploding', sub: 'factors above 1', icon: 'alert', kind: 'ctl', items: ['Gradients become too large', 'Updates become unstable', 'Loss jumps or diverges'] },
    statement: 'Deep and recurrent networks suffer most: many factors in a row.',
    statementIcon: 'layers',
    notes: { time: '1 min', say: 'Same cause, opposite directions.', explain: 'An RNN reading 50 time steps is, for backprop, a 50-layer network. That is why this chapter matters for sequence models.' },
  }));
  Deck.slide(T.compare({
    title: 'How modern networks cope',
    cols: ['Technique', 'What it contributes'],
    rows: [['ReLU and its variants', 'slope 1 in the active region'], ['Xavier initialisation', 'keeps signal and gradient scale'], ['He initialisation', 'the same, designed for ReLU'], ['Batch normalisation', 'controls activation distributions'], ['Layer normalisation', 'stabilises representations'], ['Residual connections', 'shorter paths for gradients'], ['LSTM and GRU gates', 'carry information across time'], ['Gradient clipping', 'caps exploding gradients']],
    reveal: true, cls: 'compact',
    notes: { time: '2 min', say: 'One per click; each has its own lesson later.', explain: 'Residual connections (ResNets, Transformers) add the input of a block to its output, giving gradients a shortcut around the multiplications.' },
  }));
  Deck.slide(T.misconception({
    title: 'Myth: ReLU solves vanishing gradients',
    myth: 'Use ReLU and vanishing gradients are gone.',
    fact: 'ReLU helps, but its inactive side has slope 0, and weight matrices can still shrink the gradient.',
    notes: { time: '1 min', say: 'Remember the inactive neuron from chapter 12.', explain: 'In practice ReLU is combined with good initialisation, normalisation and residual connections.' },
  }));
})();
