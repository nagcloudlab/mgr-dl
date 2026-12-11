(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Choosing the architecture' });
  Deck.slide(T.opener({ question: 'How many inputs, outputs, neurons and layers?', notes: { time: '15 s', say: 'Chapter 7: four separate decisions.' } }));
  Deck.slide(grid({
    title: 'Four separate decisions',
    items: [
      { t: 'Input units', sub: 'fixed by how the data is represented', kind: 'data', step: 1 },
      { t: 'Output units', sub: 'fixed by what must be predicted', kind: 'ok', step: 2 },
      { t: 'Hidden neurons', sub: 'no formula: experiment', kind: 'ai', step: 3 },
      { t: 'Hidden layers', sub: 'start small, grow if needed', kind: 'ctl', step: 4 },
    ],
    notes: { time: '1 min', say: 'Two are decided for you by the problem. Two are your design choices.', next: 'Inputs first.' },
  }));
  Deck.slide(side({
    title: 'Inputs: one unit per feature',
    hero: `<div class="duo" style="grid-template-columns:1fr 1.25fr">${tbl(['Feature', 'Value'], [['Study hours', 3], ['Sleep hours', 8], ['Attendance %', 90], ['Previous exam', 75], ['Practice hours', 2]], { num: [1] })}<div${st(1)}>${layered([5, 3, 1], [['5 inputs', ''], ['3 hidden', ''], ['1 output', '']], { W: 600, H: 520, r: 26, title: '5 → 3 → 1' })}</div></div>`,
    points: [{ t: 'Our example: 1 feature → 1 input' }, { t: 'Five features → five inputs', kind: 'data', step: 1 }, { t: 'Each hidden neuron: 5 weights + 1 bias', kind: 'ai', step: 2 }, { t: 'Scale features first', sub: 'attendance 90 vs hours 3', kind: 'ctl', step: 3 }],
    sideW: 440,
    notes: { time: '2 min', say: 'Extend the example: more facts about each student.', explain: 'In a dense layer every hidden neuron receives all five inputs. Features on very different scales should be normalised so none dominates.' },
  }));
  Deck.slide(T.compare({
    title: 'Input data decides the input shape',
    cols: ['Input data', 'Input representation'],
    rows: [['10 numerical features', '10 input units'], ['28 × 28 grey image, flattened', '784 input units'], ['28 × 28 grey image, for a CNN', 'tensor 28 × 28 × 1'], ['100 encoded features', '100 input units'], ['A text sequence', 'a sequence of token embeddings']],
    reveal: true,
    notes: { time: '2 min', say: 'One row per click.', explain: 'Categorical variables (like a school name) usually become several inputs after one-hot or embedding encoding. Images and text keep their structure for CNNs and RNNs/Transformers.' },
  }));
  Deck.slide(T.compare({
    title: 'The question decides the output layer',
    cols: ['Problem', 'Output units', 'Output activation'],
    rows: [['Predict a house price', '1', 'linear'], ['Predict a learning score', '1', 'linear'], ['Pass or fail', '1', 'sigmoid'], ['One of 10 exclusive classes', '10', 'softmax'], ['5 independent yes/no labels', '5', 'sigmoid on each'], ['3 numbers at once', '3', 'linear']],
    reveal: true, rowCls: ['', 'hl', '', '', '', ''],
    notes: { time: '2 min', say: 'Our learning-score network: one unit, linear output.', explain: 'Sigmoid squeezes to 0–1, a probability. Softmax turns several scores into probabilities that add to 1, for exclusive classes.' },
  }));
  {
    const pts = [[0.3, 0.6], [1, 2.4], [1.6, 3.1], [2.4, 4.3], [3, 4.6], [3.5, 5.6], [4.2, 5.8], [4.8, 6.3], [5.4, 5.8], [6, 6.1]];
    const mk = (fn, lab, c) => { const p = dataPlot({ W: 520, H: 420, ymax: 8, ystep: 2, xt: '', yt: '', L: 60, B: 50 }); return `<div>${p.svg(p.curve(fn, { color: c, w: 5 }) + p.dots(pts, { r: 8 }), lab)}<div class="cap">${lab}</div></div>`; };
    const wig = (x) => { const k = pts.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b)); return k[1] + Math.sin((x - k[0]) * 5) * 0.9 * Math.min(1, Math.abs(x - k[0]) * 3); };
    Deck.slide(T.diagram({
      title: 'Too few, about right, too flexible',
      svg: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px;width:100%"><div${st(1)}>${mk((x) => 0.9 * x + 1.4, 'Too few: underfits', C.fail).slice(5)}<div${st(2)}>${mk((x) => fwd(x).y, 'About right: good fit', C.ok).slice(5)}<div${st(3)}>${mk(wig, 'Too flexible: overfits', C.ctl).slice(5)}</div>` +
        `<p class="lead" style="margin-top:64px;text-align:center"${st(4)}>Illustrative. More neurons add capacity; data, regularisation and training length decide whether it overfits.</p>`,
      notes: { time: '3 min', say: 'Same noisy points, three model sizes. One per click.', explain: 'Our example uses three neurons because three ReLU pieces build the shape. That is a teaching construction, not a minimum. Two neurons would do would do: ŷ = 6 − ReLU(2 − x) − ReLU(4 − x) gives 0, 2, 4, 5, 6, 6, 6. For real problems we do not know the target shape, so we experiment.' },
    }));
  }
  {
    const A = [[[5, 1], 'Experiment 1: start with a linear baseline', 'Linear baseline', 'No hidden layer: can only draw a flat plane through the data. Every later model must beat this.'],
      [[5, 8, 1], 'Experiment 2: add one hidden layer', 'Basic nonlinear network', 'One hidden layer of 8 ReLUs: enough bends for many small tabular problems.'],
      [[5, 16, 1], 'Experiment 3: make the layer wider', 'More width', 'Twice the neurons in the same layer: more pieces side by side.'],
      [[5, 16, 8, 1], 'Experiment 4: add a second hidden layer', 'More depth', 'A second hidden layer combines the patterns of the first.'],
      [[5, 32, 16, 8, 1], 'Experiment 5: add capacity only if it helps', 'More capacity, if justified', 'Only if validation loss is still falling. Otherwise it just memorises.']];
    const cnt = (z) => z.slice(1).reduce((a, n, i) => a + z[i] * n + n, 0);
    A.forEach(([z, ttl, h, d], i) => {
      const per = z.slice(1).map((n, k) => `(${z[k]} × ${n}) + ${n} = ${(z[k] * n + n).toLocaleString('en')}`);
      Deck.slide(side({
        title: ttl,
        hero: layered(z.map((n) => Math.min(n, 10)), z.map((n, k) => [k === 0 ? 'input' : k === z.length - 1 ? 'output' : 'hidden ' + k, n + ' units']), { W: 1000, H: 640, r: 22, title: z.join(' → ') }),
        points: [{ t: z.join(' → ') + ': ' + h.toLowerCase(), sub: d, kind: 'ai' }, { t: cnt(z).toLocaleString('en') + ' parameters', sub: per.join(' · '), kind: 'ctl', step: 1 }, ...(i === 4 ? [{ t: 'Keep the smallest model that is good enough on validation data', kind: 'ok', step: 2 }] : [])],
        sideW: 520,
        notes: { time: '1 min', say: `Experiment ${i + 1}: ${h.toLowerCase()}. Layers wider than 10 are drawn with 10 circles.`, explain: 'Illustrative starting points for a small table of data, not rules. Compare each on validation data; check the final choice once on the test set.' },
      }));
    });
  }
  {
    const E = 30, dec = (a, b, k) => (e) => b + (a - b) * Math.exp(-e / k);
    const C4 = [
      ['Underfitting', 'Underfitting: both losses stay high', 'Training high, validation high', dec(0.9, 0.62, 6), dec(0.92, 0.66, 6), C.fail, 'The model is too simple, or training is not working yet.', 'More neurons or layers, train longer, check the learning rate'],
      ['Overfitting', 'Overfitting: validation loss turns up', 'Training low, validation rising', dec(0.9, 0.05, 6), (e) => dec(0.92, 0.3, 5)(e) + 0.012 * Math.max(0, e - 8), C.ctl, 'It memorises the training data instead of the pattern.', 'Stop early, more data, smaller model, regularisation'],
      ['Good fit', 'A good fit: both losses low and close', 'Both low and close together', dec(0.9, 0.1, 6), dec(0.92, 0.14, 6), C.ok, 'It has learned a pattern that carries over to new data.', 'Keep it, then check once on the test set'],
      ['Not learning', 'Not learning: neither loss falls', 'Neither decreases', () => 0.85, () => 0.87, C.muted, 'Something is broken before capacity even matters.', 'Check data, learning rate, gradients, architecture'],
    ];
    C4.forEach(([h, ttl, sub, tr, va, col, what, act], i) => {
      const p = plot({ W: 1000, H: 620, xmin: 0, xmax: E, ymin: 0, ymax: 1, xstep: 5, ystep: 0.25, xt: 'epochs (passes over the training data)', yt: 'loss' });
      let s = p.curve(tr, { color: C.data, w: 6 }) + p.label(E, tr(E), 'training', { color: C.data, a: 'end', dy: 30 }) + p.curve(va, { color: C.ctl, w: 6, dash: true, step: 1 }) + p.label(E, va(E), 'validation', { color: C.ctl, a: 'end', dy: -18, step: 1 });
      if (i === 1) s += `<g${st(2)}>${p.vline(9, 0, 1, { color: C.ok, dash: true, w: 3 })}${p.label(9, 0.95, 'stop here', { color: C.ok, dx: 12, a: 'start' })}</g>`;
      Deck.slide(side({
        title: ttl,
        hero: p.svg(s, h),
        points: [{ t: sub, kind: i === 2 ? 'ok' : i === 0 ? 'fail' : i === 1 ? 'ctl' : null, step: 1 }, { t: 'What it means', sub: what, step: 2 }, { t: 'What to try', sub: act, kind: 'ai', step: 3 }],
        sideW: 520,
        notes: { time: '1 min', say: 'Solid: loss on the training data. Dashed: loss on held-back validation data the network never trains on.', explain: i === 1 ? 'The point where validation loss turns up is where you would stop training: early stopping. Curves are illustrative.' : 'Curves are illustrative. Always read the two together.' },
      }));
    });
  }
  Deck.slide(side({
    title: 'Counting parameters',
    hero: col(`<div class="eq">params = in × out + out</div>` + tbl(['Layer', 'Weights', 'Biases', 'Total'], [['input → hidden', '1 × 3 = 3', '3', '<b>6</b>'], ['hidden → output', '3 × 1 = 3', '1', '<b>4</b>'], ['<b>network</b>', '6', '4', '<b class="c-ai">10</b>']], { num: [1, 2, 3] }), 50),
    points: [{ t: 'One weight per connection', kind: 'data' }, { t: 'One bias per neuron', kind: 'ctl' }, { t: 'Our 1 → 3 → 1 network: 10', kind: 'ai', step: 1 }],
    notes: { time: '2 min', say: 'For a fully connected layer: every input connects to every neuron, plus one bias per neuron.', explain: 'Ten numbers: w1–w3, b1–b3, v1–v3 and the output bias. These are exactly the ten gradients we will compute in chapter 12.' },
  }));
  Deck.slide(T.interactive({
    title: 'Try it: architecture calculator',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="out"><span class="big"></span><span class="lbl">trainable parameters</span></div><div class="note"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const host = body.querySelector('.c-plot');
      const api = UI.controls(body.querySelector('.c-ctl'), [
        { key: 'i', name: 'input units', min: 1, max: 32, step: 1, value: 5, kind: 'data', decimals: 0 },
        { key: 'h', name: 'hidden units per layer', min: 1, max: 64, step: 1, value: 8, kind: 'ai', decimals: 0 },
        { key: 'l', name: 'hidden layers', min: 0, max: 5, step: 1, value: 1, kind: 'ai', decimals: 0 },
        { key: 'o', name: 'output units', min: 1, max: 10, step: 1, value: 1, kind: 'ok', decimals: 0 },
      ], ctx, (v) => {
        const sizes = [v.i, ...Array(v.l).fill(v.h), v.o]; let tot = 0; const lines = [];
        for (let k = 1; k < sizes.length; k++) { const n = sizes[k - 1] * sizes[k] + sizes[k]; tot += n; lines.push(`layer ${k}: (${sizes[k - 1]} × ${sizes[k]}) + ${sizes[k]} = <b>${n.toLocaleString('en')}</b>`); }
        body.querySelector('.big').textContent = tot.toLocaleString('en');
        body.querySelector('.note').innerHTML = lines.join('<br>');
        host.innerHTML = layered(sizes, sizes.map((n, k) => [k === 0 ? 'input' : k === sizes.length - 1 ? 'output' : 'hidden ' + k, n + ' units']), { W: 900, H: 600, r: 22, title: 'Your architecture' });
      });
      return { api };
    },
    notes: { time: '4 min', demo: 'Default 5 → 8 → 1: 48 + 9 = 57. Double the width to 16: 113. Add a second hidden layer: watch it jump. Set 0 hidden layers: a plain linear model, 5 × 1 + 1 = 6.', explain: 'Parameter count grows with the product of neighbouring layer widths. Every one of them is adjusted in training.' },
  }));
})();
