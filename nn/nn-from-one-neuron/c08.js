(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Choosing activations' });
  Deck.slide(T.opener({ question: 'Which activation function, and where?', notes: { time: '15 s', say: 'Chapter 8: output ranges, slopes and common choices.' } }));
  {
    const gelu = (z) => 0.5 * z * (1 + Math.tanh(0.79788 * (z + 0.044715 * z ** 3)));
    const A = [
      ['Linear: no bend at all', 'Linear', 'f(z) = z', (z) => z, -4, 4, 'any number', 'Regression outputs (a score, a price)', 'Slope 1 everywhere, so it adds no bend: stacking it gives a straight line'],
      ['ReLU: the default for hidden layers', 'ReLU', 'max(0, z)', relu, -1, 4, '0 to ∞', 'Hidden layers of most dense networks and CNNs', 'Slope 1 when on, 0 when off: cheap and keeps gradients alive'],
      ['Leaky ReLU: never fully off', 'Leaky ReLU', 'max(0.1z, z)', (z) => Math.max(0.1 * z, z), -1, 4, 'any number, small below 0', 'Hidden layers where neurons keep “dying”', 'A small slope (0.01–0.1) below 0, so an off neuron can still learn'],
      ['Sigmoid: squash to a probability', 'Sigmoid', '1 ÷ (1 + e⁻ᶻ)', sig, 0, 1, '0 to 1', 'Yes/no outputs; LSTM gates', 'Slope at most 0.25 and almost 0 at the ends: avoid in deep hidden layers'],
      ['Tanh: centred on zero', 'Tanh', 'tanh(z)', Math.tanh, -1, 1, '−1 to 1', 'Classic RNN hidden states', 'Slope at most 1 at z = 0, still flat at the ends'],
      ['GELU: a smooth ReLU', 'GELU', 'z · Φ(z)', gelu, -1, 4, 'about −0.17 to ∞', 'Transformer feed-forward blocks', 'Like ReLU but rounded near 0, with a small dip below'],
    ];
    A.forEach(([ttl, n, f, fn, y0, y1, r, use, slope], i) => {
      const p = plot({ W: 1000, H: 620, xmin: -4, xmax: 4, ymin: y0, ymax: y1, xstep: 1, ystep: y1 - y0 > 2 ? 1 : y1 - y0 > 1 ? 0.5 : 0.25, xt: 'z, the weighted input', yt: n + '(z)' });
      Deck.slide(side({
        title: ttl,
        hero: p.svg(p.curve(fn, { color: C.ai, w: 7, n: 800 }), n),
        points: [{ t: f, mono: true, kind: 'ai' }, { t: 'Output: ' + r, kind: 'data', step: 1 }, { t: 'Used for', sub: use, kind: 'ok', step: 2 }, { t: 'Slope', sub: slope, kind: 'ctl', step: 3 }],
        sideW: 520,
        notes: { time: '1 min', say: `Activation ${i + 1} of 6.`, explain: 'Read the shape first, then the output range, then where it is used.' + (i === 5 ? ' Φ is the normal cumulative distribution.' : '') },
      }));
    });
  }
  {
    const p = plot({ W: 900, H: 580, xmin: -6, xmax: 6, ymin: 0, ymax: 1.1, xstep: 2, ystep: 0.25, xt: 'z', yt: 'derivative (local slope)' });
    const ds = (z) => sig(z) * (1 - sig(z));
    const s = p.curve((z) => (z > 0 ? 1 : 0), { color: C.ok, w: 6, n: 1200 }) + p.label(4.5, 1, 'ReLU: 1 when active', { color: C.ok, dy: -18 }) +
      p.curve(ds, { color: C.fail, w: 6, step: 1 }) + p.label(0, 0.25, 'sigmoid: at most 0.25', { color: C.fail, dy: -22, step: 1 }) + p.label(-4.6, 0.02, 'near 0', { color: C.fail, dy: -18, step: 2 });
    Deck.slide(side({
      title: 'Why ReLU is the usual starting point',
      hero: p.svg(s, 'Derivatives of ReLU and sigmoid'),
      points: [{ t: 'ReLU: slope exactly 1 when on', sub: 'feedback passes through unchanged', kind: 'ok' }, { t: 'Sigmoid: slope at most 0.25', kind: 'fail', step: 1 }, { t: 'Tiny at the flat ends', kind: 'fail', step: 2 }, { t: 'This matters in backprop', sub: 'chapter 14', kind: 'ai', step: 3 }],
      notes: { time: '3 min', say: 'This is the slope of each activation, not its output.', explain: 'During backpropagation, feedback is multiplied by these slopes, layer after layer. ×1 keeps it; ×0.25 shrinks it fast. We return to this in chapter 14 on vanishing gradients.' },
    }));
  }
  Deck.slide(T.compare({
    title: 'Common choices by location',
    cols: ['Location', 'Common choice'],
    rows: [['Dense hidden layer', 'ReLU'], ['CNN hidden layer', 'ReLU or a variant'], ['Transformer feed-forward block', 'GELU, SwiGLU or similar'], ['Traditional RNN', 'tanh'], ['LSTM gates', 'sigmoid'], ['Regression output', 'linear'], ['Binary classification output', 'sigmoid'], ['Multiclass output', 'softmax']],
    reveal: true, cls: 'compact',
    notes: { time: '2 min', say: 'One row per click.', explain: 'Many loss functions accept raw scores (logits) and apply sigmoid or softmax internally, for numerical stability.' },
  }));
  Deck.slide(T.statement({
    title: 'Our choice: ReLU hidden, linear output',
    big: 'Our learning-score network: <span class="c-ai">ReLU in the hidden layer</span>, <span class="c-data">linear at the output</span>.',
    sub: 'Hidden ReLUs make the bends; the linear output can produce any score.', subStep: 1,
    notes: { time: '30 s', say: 'The architecture is now fixed: 1 → 3 → 1, ReLU, linear.', next: 'Until now we chose the weights by hand. A real network starts with wrong ones.' },
  }));
})();
