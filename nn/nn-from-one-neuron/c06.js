(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Width and depth' });
  Deck.slide(T.opener({ question: 'Why stack more than one hidden layer?', notes: { time: '15 s', say: 'Chapter 6: width versus depth.' } }));
  Deck.slide(side({
    title: 'Wider or deeper?',
    hero: `<div class="duo"><div>${layered([1, 6, 1], [['in', ''], ['6 neurons', ''], ['out', '']], { W: 560, H: 520, r: 24, title: 'Wide network' })}<div class="cap">Wider <small>more neurons in a layer</small></div></div><div${st(1)}>${layered([1, 3, 3, 1], [['in', ''], ['layer 1', ''], ['layer 2', ''], ['out', '']], { W: 560, H: 520, r: 24, title: 'Deep network' })}<div class="cap">Deeper <small>more layers in sequence</small></div></div></div>`,
    points: [{ t: 'Width: more units to represent different patterns', kind: 'ai' }, { t: 'Depth: combine simple patterns into complex ones', kind: 'ctl', step: 1 }],
    sideW: 440,
    notes: { time: '2 min', say: 'Left: one wide hidden layer. Right: two layers in sequence.', explain: 'Width adds pieces side by side. Depth lets later layers work on what earlier layers already computed.' },
  }));
  Deck.slide(side({
    title: 'Two layers without activation',
    hero: (() => {
      const W = 1000, H = 560; let g = '';
      const chip = (x, y, t, c, w = 100) => `<rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="68" rx="34" style="fill:#fff;stroke:${c};stroke-width:3.5"/>` + txt(x, y + 11, t, { size: 32, w: 600, fill: c, mono: true });
      const box = (x, y, t, c, w = 210) => `<rect x="${x - w / 2}" y="${y - 50}" width="${w}" height="100" rx="18" style="fill:#fff;stroke:${c};stroke-width:3.5"/>` + txt(x, y + 12, t, { size: 32, w: 600, fill: c, mono: true });
      const ar = (x1, x2, y, k = 'data') => `<path class="ar ${k}" d="M${x1} ${y}L${x2} ${y}" marker-end="url(#dg-h-${k})"/>`;
      const y1 = 130, y2 = 420;
      g += chip(70, y1, 'x', C.data) + ar(124, 186, y1) + box(300, y1, '× 2 + 1', C.data) + txt(300, y1 - 70, 'neuron 1', { size: 24, w: 600, fill: C.muted }) + ar(408, 470, y1) + chip(520, y1, 'z', C.navy);
      g += `<g${st(1)}>${ar(574, 636, y1, 'ai')}${box(750, y1, '× 3 − 4', C.ai)}${txt(750, y1 - 70, 'neuron 2', { size: 24, w: 600, fill: C.muted })}${ar(858, 908, y1, 'ai')}${chip(950, y1, 'y', C.ai, 80)}</g>`;
      g += `<g${st(2)}>${txt(500, 250, '3(2x + 1) − 4  =  6x + 3 − 4', { size: 30, w: 600, fill: C.navy, mono: true })}<path class="ar fail" d="M500 275L500 340" marker-end="url(#dg-h-fail)"/></g>`;
      g += `<g${st(3)}>${chip(300, y2, 'x', C.data)}${ar(354, 416, y2, 'fail')}${box(530, y2, '× 6 − 1', C.fail)}${txt(530, y2 + 84, 'one neuron does the same job', { size: 26, w: 600, fill: C.fail })}${ar(638, 700, y2, 'fail')}${chip(750, y2, 'y', C.fail, 80)}</g>`;
      return Dg.svg(W, H, g, { title: 'Two linear neurons collapse into one' });
    })(),
    points: [{ t: 'A line of a line is a line', kind: 'fail', step: 3 }, { t: '100 such layers: still one line', sub: 'mathematically, “affine”', step: 4 }, { t: 'Nonlinearity between layers is essential', kind: 'ok', step: 5 }],
    notes: { time: '2 min', say: 'Substitute and simplify on the board.', explain: 'Any composition of affine maps (multiply and add) is another affine map. Without activation functions, depth adds parameters but no power.' },
  }));
  {
    const xs = [0, 1, 2, 3, 4, 5, 6], H1 = (x) => relu(x), H2 = (x) => relu(x - 2), G = (x) => relu(H1(x) - 2 * H2(x));
    Deck.slide(T.compare({
      title: 'A second layer makes a new bend',
      intro: 'Layer 1: H1 = ReLU(x), H2 = ReLU(x − 2). Layer 2: G = ReLU(H1 − 2·H2).',
      cols: ['x', 'H1', 'H2', 'H1 − 2·H2', 'G after ReLU'],
      rows: xs.map((x) => [x, H1(x), H2(x), num(H1(x) - 2 * H2(x)), `<b class="c-ai">${G(x)}</b>`]),
      num: [0, 1, 2, 3, 4], reveal: true,
      notes: { time: '3 min', say: 'One row per click. Watch the fourth column turn negative after x = 4.', explain: 'G never sees x directly. It works on H1 and H2, which are already bent. Its own ReLU then clips at a new place, x = 4, that neither first-layer neuron has.' },
    }));
    const p = dataPlot({ ymin: -2, ymax: 6, ystep: 2, yt: 'value' });
    const s = p.curve(H1, { color: C.faint, w: 3, dash: true }) + p.label(5.4, 5.4, 'H1', { color: C.muted, dx: -20 }) + p.curve((x) => H1(x) - 2 * H2(x), { color: C.data, w: 4, dash: true, step: 1 }) + p.label(5.7, -1.7, 'H1 − 2·H2', { color: C.data, a: 'end', dy: -16, step: 1 }) +
      p.curve(G, { color: C.ai, w: 7, step: 2 }) + `<g${st(3)}>${[2, 4].map((x) => `<circle cx="${p.X(x)}" cy="${p.Y(G(x))}" r="20" style="fill:none;stroke:${C.ctl};stroke-width:4"/>`).join('')}${p.label(4, 0, 'new bend from layer 2', { color: C.ctl, dy: 52 })}</g>`;
    Deck.slide(side({
      title: 'Layer 2 bends the already-bent result',
      hero: p.svg(s, 'Second-layer neuron G'),
      points: [{ t: 'Layer 1 bends x', kind: 'data', step: 1 }, { t: 'Layer 2 bends the bent result', kind: 'ai', step: 2 }, { t: 'Peak at 2, back to 0 at 4: a “bump”', kind: 'ctl', step: 3 }],
      notes: { time: '2 min', say: 'The purple curve rises, falls and stops: a bump. One ReLU of x could never do that.', explain: 'Each layer re-shapes the output of the one before. Stacking layers multiplies the number of shapes a network can make with few neurons.' },
    }));
  }
  {
    const W = 1700, H = 800, RH = 160, IX = 40;
    const icon = [
      (y) => { let g = ''; const sh = ['#1F2937', '#475569', '#94A3B8', '#CBD5E1']; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) g += `<rect x="${IX + c * 20}" y="${y + r * 20}" width="20" height="20" style="fill:${sh[(r * 7 + c * 3 + ((r + c) % 2) * 2) % 4]}"/>`; return g; },
      (y) => `<g style="stroke:${C.data};stroke-width:9;stroke-linecap:round;fill:none"><path d="M${IX + 6} ${y + 6}V${y + 114}M${IX + 36} ${y + 6}V${y + 114}M${IX + 64} ${y + 10}L${IX + 116} ${y + 110}M${IX + 116} ${y + 10}L${IX + 64} ${y + 110}"/></g>`,
      (y) => `<g style="stroke:${C.ai};stroke-width:7;fill:none;stroke-linecap:round"><circle cx="${IX + 30}" cy="${y + 34}" r="28"/><rect x="${IX + 72}" y="${y + 6}" width="56" height="56"/><path d="M${IX + 10} ${y + 112}Q${IX + 64} ${y + 66} ${IX + 118} ${y + 108}"/></g>`,
      (y) => `<path d="M${IX + 4} ${y + 96}V${y + 76}L${IX + 30} ${y + 30}H${IX + 92}L${IX + 120} ${y + 76}V${y + 96}Z" style="fill:#C7DBFB;stroke:${C.data};stroke-width:5;stroke-linejoin:round"/><path d="M${IX + 40} ${y + 40}H${IX + 84}L${IX + 94} ${y + 58}H${IX + 30}Z" style="fill:#EEF4FE"/><circle cx="${IX + 30}" cy="${y + 98}" r="17" style="fill:${C.navy}"/><circle cx="${IX + 96}" cy="${y + 98}" r="17" style="fill:${C.navy}"/>`,
      (y) => `<circle cx="${IX + 62}" cy="${y + 60}" r="40" style="fill:none;stroke:${C.ok};stroke-width:7"/><path d="M${IX + 42} ${y + 60}L${IX + 57} ${y + 76}L${IX + 84} ${y + 44}" style="fill:none;stroke:${C.ok};stroke-width:8;stroke-linecap:round;stroke-linejoin:round"/>`,
    ];
    const rows = [['Input', 'raw pixel values', 'input layer'], ['Early layers', 'edges, orientations and textures', 'layer 1'], ['Intermediate layers', 'shapes, structures and object parts', 'layers 2–3'], ['Deeper layers', 'complex object representations', 'layers 4+'], ['Output', 'prediction: car', 'output layer']];
    let g = '';
    rows.forEach(([h, d, l], i) => { const y = 20 + i * RH;
      g += `<g${st(i)}>${icon[i](y)}${txt(220, y + 54, h, { a: 'start', size: 38, w: 600, fill: C.navy })}${txt(220, y + 98, d, { a: 'start', size: 30, w: 500, fill: C.muted })}${txt(W - 20, y + 74, l, { a: 'end', size: 26, w: 600, fill: C.faint })}`;
      if (i) g += `<path class="ar" d="M${IX + 62} ${y - 36}L${IX + 62} ${y - 10}" style="stroke:${C.muted};stroke-width:3;fill:none" marker-end="url(#dg-h-data)"/>`;
      g += '</g>'; });
    Deck.slide(T.diagram({
      title: 'Depth builds a hierarchy (images)',
      svg: Dg.svg(W, H, g, { title: 'From pixels to a prediction, layer by layer' }),
      notes: { time: '2 min', say: 'One level per click. Each layer combines the patterns found by the layer before it.', explain: 'This is what CNNs tend to learn, shown as an illustration: real neurons rarely map to one clean, human-readable part. The same idea holds for text: characters, words, phrases, meaning.' },
    }));
  }
})();
