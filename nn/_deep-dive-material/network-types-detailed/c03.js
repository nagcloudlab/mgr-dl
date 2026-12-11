(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'CNN: learn from neighbourhoods' });
  Deck.slide(T.opener({ question: 'How can a network read a scanned cheque?', notes: { time: '15 s', say: 'Chapter 3: convolutional neural networks.' } }));
  const SEVEN = [[0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]];
  Deck.slide(side({
    title: 'A picture is a grid of numbers',
    hero: SVG(1000, 500, pixels(SEVEN, 10, 30, 56) + `<g${st(1)}>${pixels(SEVEN, 548, 30, 56, { nums: true, ns: 24, gap: 1 })}</g>` + arr(478, 254, 536, 254, 'data', 1), 'The digit 7 as pixels'),
    points: [{ t: 'Handwritten “7” from an answer sheet', kind: 'data' }, { t: 'Each cell: brightness 0 to 1', step: 1 }, { t: 'Colour photos: 3 grids (red, green, blue)', step: 2 }, { t: 'Neighbours belong together', sub: 'a stroke is a run of bright cells', kind: 'ai', step: 3 }],
    sideW: 480,
    notes: { time: '2 min', say: 'Real scans are 28 × 28 or bigger; 8 × 8 keeps it readable.', explain: 'The meaning lives in local patterns: strokes, corners, curves. A CNN is designed to find local patterns wherever they appear.' },
  }));
  {
    const A = SEVEN, B = SEVEN.map((r, i) => r.map((_, j) => (j >= 1 && i >= 0 ? (SEVEN[i] || [])[j - 1] || 0 : 0)));
    const B2 = [[0, 0, 0, 0, 0, 0, 0, 0]].concat(B.slice(0, 7));
    let g = txt(260, 40, 'original 7', { size: 28, w: 600 }) + pixels(A, 40, 70, 55);
    g += `<g${st(1)}>${txt(860, 40, 'same 7, shifted', { size: 28, w: 600 })}${pixels(B2, 640, 70, 55)}</g>`;
    let diff = 0; A.forEach((r, i) => r.forEach((v, j) => { if (v !== B2[i][j]) diff++; }));
    g += `<g${st(2)}>${txt(560, 560, `${diff} of 64 pixel values differ, yet it is the same digit`, { size: 28, w: 600, fill: C.fail })}</g>`;
    Deck.slide(side({
      title: 'Same digit, different pixels',
      hero: SVG(1120, 600, g, 'A digit and the same digit shifted'),
      points: [{ t: 'Both images show a 7', kind: 'data' }, { t: 'Pixel by pixel, they differ a lot', kind: 'fail', step: 2 }, { t: 'What matters: patterns of neighbours', sub: 'lines, diagonals, corners, curves', kind: 'ai', step: 3 }, { t: 'CNN: small filters, reused across the image', kind: 'ok', step: 4 }],
      sideW: 460,
      notes: { time: '2 min', say: 'Move the 7 one pixel right and one down. To an MLP this is a different input.', explain: 'A CNN learns local patterns with small trainable filters and slides them over every position, so a stroke is detected wherever it appears.' },
    }));
  }
  {
    const I = [0, 1, 2, 3, 4].map(() => [0, 0, 1, 1, 1]);
    const F = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], O = [0, 1, 2].map((r) => [0, 1, 2].map((c) => F.flat().reduce((a, f, k) => a + f * I[r + Math.floor(k / 3)][c + (k % 3)], 0)));
    const s = 64, col = (v) => (v > 0 ? NT.heat(v / 3, C.ok) : v < 0 ? NT.heat(-v / 3, C.fail) : '#F3F4F6');
    let g = txt(40 + 2.5 * s, 34, 'image 5 × 5', { size: 26, w: 600, fill: C.navy }) + pixels(I, 40, 60, s, { nums: true });
    g += `<g${st(1)}>${txt(566, 34, 'filter 3 × 3: vertical edge', { size: 26, w: 600, fill: C.ai })}${pixels(F, 470, 60, s, { nums: true, color: (v) => (v > 0 ? '#E8F5EC' : v < 0 ? '#FBE9E9' : '#F3F4F6'), fmt: num })}</g>`;
    g += `<rect x="40" y="60" width="${3 * s}" height="${3 * s}" style="fill:none;stroke:${C.ai};stroke-width:6"${st(2)}/>`;
    g += `<g${st(3)}>${txt(976, 34, 'feature map 3 × 3', { size: 26, w: 600, fill: C.navy })}${pixels(O, 880, 60, s, { nums: true, color: col, fmt: num })}<rect x="880" y="60" width="${s}" height="${s}" style="fill:none;stroke:${C.ai};stroke-width:6"/></g>`;
    g += `<g${st(2)}>${txt(40, 520, 'top-left window × filter, added up:  (0·(−1) + 0·0 + 1·1) × 3 rows = 3', { a: 'start', size: 28, w: 600, fill: C.ai })}</g>`;
    g += `<g${st(4)}>${txt(40, 580, 'Columns 1–2 respond (3): the dark-to-light edge. Column 3 sees all ones → 0.', { a: 'start', size: 26, w: 500, fill: C.muted })}</g>`;
    Deck.slide(T.diagram({
      title: 'A filter slides across the image',
      svg: SVG(1240, 620, g, 'Convolution of an image with a vertical edge filter'),
      notes: { time: '4 min', say: 'Click 1: the filter, 9 numbers. Click 2: lay it over one 3 × 3 window, multiply cell by cell, add up. Click 3: do that at every position: the feature map. Click 4: read it.', explain: 'Stride 1, no padding, no bias: a 5 × 5 image and a 3 × 3 filter give a 3 × 3 map. It is the same weighted sum as Part 1, but each output sees only a local window and the same 9 weights are reused everywhere. Real filters are learned by backprop. Libraries actually compute cross-correlation (no filter flip), but everyone calls it convolution.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: one image, four filters',
    html: `<div class="live"><div class="ctls"><div class="c-act"></div><div class="note c-f" style="margin-top:18px"></div><div class="tag"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const FS = { v: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], h: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map((r) => r.map((x) => x / 9)), sharp: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] };
      const TAG = { v: 'finds vertical strokes', h: 'finds horizontal strokes', blur: 'averages: smooths the image', sharp: 'boosts the centre: sharper strokes' };
      const draw = (k) => { const F = FS[k];
        const O = [0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4, 5].map((c) => F.flat().reduce((a, f, i) => a + f * SEVEN[r + Math.floor(i / 3)][c + (i % 3)], 0)));
        const mxv = Math.max(1e-9, ...O.flat().map(Math.abs)), colr = (v) => (v > 0 ? NT.heat(v / mxv, C.ok) : v < 0 ? NT.heat(-v / mxv, C.fail) : '#F3F4F6');
        body.querySelector('.c-plot').innerHTML = SVG(1000, 600, txt(210, 40, 'input 8 × 8', { size: 26, w: 600 }) + pixels(SEVEN, 30, 70, 45) + arr(410, 250, 470, 250) + txt(730, 40, 'feature map 6 × 6', { size: 26, w: 600 }) + pixels(O, 490, 70, 80, { nums: true, color: colr, fmt: (v) => fmt(v, 1), ns: 25 }), 'Filter output');
        body.querySelector('.c-f').innerHTML = 'filter:<br>' + F.map((r) => r.map((x) => fmt(x, 2).padStart(5, ' ')).join(' ')).join('<br>');
        const t = body.querySelector('.tag'); t.className = 'tag ai'; t.textContent = TAG[k]; };
      UI.choice(body.querySelector('.c-act'), [{ key: 'v', label: 'Vertical edge' }, { key: 'h', label: 'Horizontal edge' }, { key: 'blur', label: 'Blur' }, { key: 'sharp', label: 'Sharpen' }], ctx, draw, 'flt');
      return {};
    },
    notes: { time: '4 min', demo: 'Vertical edge: green and red appear beside the 7’s down-stroke. Horizontal edge: the top bar lights up. Blur: a soft, spread-out 7. Sharpen: strokes stand out.', explain: 'Green: strong positive response, red: strong negative. A trained CNN has dozens of such filters in its first layer, learned from data. The first-layer filters of real CNNs look a lot like these edge detectors.' },
  }));
  Deck.slide(T.define({
    title: 'Weight sharing: one filter, everywhere',
    term: 'Weight sharing', icon: 'layers', def: 'The same 9 filter weights are reused at every position of the image.',
    points: ['<b>Few weights:</b> 9 per filter, whatever the image size', '<b>Found anywhere:</b> a stroke at the top or the bottom triggers the same filter', '<b>Many filters per layer:</b> 32 or 64 filters = 32 or 64 feature maps'],
    caption: 'This is the CNN’s built-in assumption: a pattern means the same thing wherever it appears.',
    notes: { time: '2 min', say: 'Compare with the MLP: one weight per pixel per neuron.', explain: 'Weight sharing gives translation equivariance: shift the image, the feature map shifts with it. Pooling then adds a little tolerance to small shifts.' },
  }));
  {
    const A = [[1, 3, 2, 0], [4, 6, 1, 1], [0, 2, 5, 7], [1, 1, 3, 2]], B = [[6, 2], [2, 7]], s = 80;
    const cols = ['#DCE7FB', '#EADFFB', '#F3E6D5', '#DDF0E3'], q = (r, c) => (r < 2 ? (c < 2 ? 0 : 1) : c < 2 ? 2 : 3);
    let g = txt(40 + 2 * s, 40, 'feature map 4 × 4', { size: 26, w: 600 }) + pixels(A, 40, 64, s, { nums: true, color: () => '#fff', ns: 30 });
    A.forEach((row, r) => row.forEach((v, c) => { g += `<rect x="${40 + c * s}" y="${64 + r * s}" width="${s}" height="${s}" style="fill:${cols[q(r, c)]};opacity:.75"${st(1)}/>${txt(40 + c * s + s / 2, 64 + r * s + s / 2 + 10, String(v), { size: 30, w: 600, step: 1 })}`; }));
    g += arr(400, 224, 520, 224, 'data', 2) + txt(460, 200, 'max of each 2 × 2', { size: 22, fill: C.muted, step: 2 });
    g += `<g${st(2)}>${txt(540 + s, 40, 'pooled 2 × 2', { size: 26, w: 600 })}${B.map((row, r) => row.map((v, c) => `<rect x="${540 + c * s}" y="${144 + r * s}" width="${s}" height="${s}" style="fill:${cols[r * 2 + c]};stroke:#fff;stroke-width:2"/>${txt(540 + c * s + s / 2, 144 + r * s + s / 2 + 10, String(v), { size: 30, w: 600 })}`).join('')).join('')}</g>`;
    Deck.slide(side({
      title: 'Pooling shrinks the map, keeps the strongest',
      hero: SVG(760, 420, g, 'Max pooling'),
      points: [{ t: '2 × 2 max pooling', sub: 'keep the biggest value in each block', kind: 'ai', step: 1 }, { t: '16 values → 4', sub: 'quarter the size, quarter the work', kind: 'data', step: 2 }, { t: '“Was the pattern here, roughly?”', sub: 'small shifts no longer matter', kind: 'ok', step: 3 }],
      notes: { time: '2 min', say: 'Each colour is one block; keep its maximum.', explain: 'Pooling has no weights to learn. Many modern CNNs use a stride-2 convolution instead, but the purpose is the same: shrink the map while keeping what matters.' },
    }));
  }
  {
    const W = 1700, H = 520; let g = ''; const xs = [40, 440, 840, 1240];
    g += pixels(SEVEN, xs[0], 120, 34, { gap: 1 }) + txt(xs[0] + 136, 440, 'pixels', { size: 28, w: 600 });
    const edge = (x, y, d) => `<path d="${d}" transform="translate(${x} ${y})" style="fill:none;stroke:${C.ai};stroke-width:8;stroke-linecap:round"/>`;
    g += `<g${st(1)}>${arr(330, 256, 420, 256, 'ai')}${[['M0 20H70', 0, 0], ['M20 0V70', 110, 0], ['M60 0L0 70', 220, 0], ['M0 20H70', 0, 110], ['M60 0L10 60', 110, 110], ['M0 0V70', 220, 110]].map(([d, x, y]) => `<rect x="${xs[1] + x}" y="${130 + y}" width="90" height="90" rx="8" style="fill:#F5F0FE"/>` + edge(xs[1] + x + 10, 140 + y, d)).join('')}${txt(xs[1] + 155, 440, 'edges', { size: 28, w: 600, fill: C.ai })}</g>`;
    g += `<g${st(2)}>${arr(760, 256, 830, 256, 'ai')}<rect x="${xs[2]}" y="130" width="140" height="140" rx="8" style="fill:#EEF3FE"/>${edge(xs[2] + 20, 150, 'M0 10H100L60 100')}<rect x="${xs[2] + 170}" y="130" width="140" height="140" rx="8" style="fill:#EEF3FE"/>${edge(xs[2] + 190, 150, 'M50 0L20 60H80')}${txt(xs[2] + 155, 440, 'shapes', { size: 28, w: 600, fill: C.data })}</g>`;
    g += `<g${st(3)}>${arr(1160, 256, 1230, 256, 'ok')}${box(xs[3], 150, 200, 200, { t: '7', c: C.ok, size: 110 })}${arr(1444, 250, 1510, 250, 'ok')}${txt(1590, 260, '“7”: 0.98', { size: 28, w: 600, fill: C.ok })}${txt(xs[3] + 100, 440, 'object → prediction', { size: 28, w: 600, fill: C.ok })}</g>`;
    Deck.slide(T.diagram({ title: 'Layer by layer: pixels → edges → shapes → digit', svg: SVG(W, H, g, 'CNN feature hierarchy'),
      notes: { time: '2 min', say: 'Early layers find edges, middle layers combine edges into shapes, late layers recognise the whole digit.', explain: 'Illustrative. Each layer’s filters look at the previous layer’s feature maps, so later filters see larger regions of the original image (a larger receptive field).' } }));
  }
  {
    const L = [['image', '28 × 28 × 1', C.data], ['conv + ReLU', '28 × 28 × 32', C.ai], ['pool', '14 × 14 × 32', C.ctl], ['conv + ReLU', '14 × 14 × 64', C.ai], ['pool', '7 × 7 × 64', C.ctl], ['flatten + dense', '128', C.navy], ['softmax', '10 digits', C.ok]];
    let g = ''; const w = 210, gap = 34;
    L.forEach(([h, d, c], i) => { const x = 20 + i * (w + gap), hh = [300, 300, 200, 200, 130, 100, 90][i];
      g += `<g${st(i)}><rect x="${x}" y="${230 - hh / 2}" width="${w}" height="${hh}" rx="14" style="fill:#fff;stroke:${c};stroke-width:3.5"/>${txt(x + w / 2, 230 - 6, h, { size: 26, w: 600, fill: c })}${txt(x + w / 2, 230 + 26, d, { size: 21, fill: C.muted })}</g>`;
      if (i) g += arr(x - gap + 2, 230, x - 4, 230, 'data', i); });
    g += `<g${st(7)}>${txt(860, 470, 'size shrinks →, number of feature maps grows →', { size: 26, w: 600, fill: C.muted })}${txt(860, 520, 'early layers: edges · middle: strokes and loops · late: whole digits', { size: 26, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'A complete CNN for answer-sheet digits', svg: SVG(1720, 560, g, 'CNN pipeline'),
      notes: { time: '3 min', say: 'One block per click, left to right. This is close to the classic LeNet design.', explain: 'Convolution + ReLU find patterns; pooling shrinks; repeat; then a small MLP head turns the final maps into 10 class probabilities with softmax. The whole thing trains end-to-end with backprop.' } }));
  }
  {
    const panel = (x, kind, step) => { let g = `<rect x="${x}" y="60" width="480" height="340" rx="14" style="fill:#F8FAFC;stroke:${C.rule};stroke-width:2"/>`;
      const book = `<rect x="${x + 70}" y="200" width="150" height="110" rx="6" style="fill:${kind === 'seg' ? NT.heat(0.45, C.data) : '#E5E7EB'};stroke:${C.navy};stroke-width:3"/>`, ball = `<circle cx="${x + 350}" cy="250" r="62" style="fill:${kind === 'seg' ? NT.heat(0.45, C.ok) : '#E5E7EB'};stroke:${C.navy};stroke-width:3"/>`;
      g += book + ball;
      if (kind === 'cls') g += txt(x + 240, 120, '“desk scene”', { size: 30, w: 600, fill: C.ai });
      if (kind === 'det') g += `<rect x="${x + 58}" y="186" width="174" height="138" style="fill:none;stroke:${C.data};stroke-width:4"/>${txt(x + 145, 176, 'book 0.97', { size: 22, w: 600, fill: C.data })}<rect x="${x + 280}" y="180" width="140" height="140" style="fill:none;stroke:${C.ok};stroke-width:4"/>${txt(x + 350, 170, 'ball 0.92', { size: 22, w: 600, fill: C.ok })}`;
      if (kind === 'seg') g += txt(x + 240, 120, 'every pixel labelled', { size: 26, w: 600, fill: C.navy });
      return `<g${st(step)}>${g}</g>`; };
    const lab = (x, h, d, m, step) => `<g${st(step)}>${txt(x + 240, 450, h, { size: 30, w: 600, fill: C.navy })}${txt(x + 240, 486, d, { size: 22, fill: C.muted })}${txt(x + 240, 526, m, { size: 22, w: 600, fill: C.ai })}</g>`;
    Deck.slide(T.diagram({ title: 'Three vision jobs, three kinds of CNN',
      svg: SVG(1560, 560, panel(20, 'cls', 1) + lab(20, 'Classify', 'one label per image', 'ResNet, EfficientNet', 1) + panel(540, 'det', 2) + lab(540, 'Detect', 'boxes + labels', 'YOLO, Faster R-CNN', 2) + panel(1060, 'seg', 3) + lab(1060, 'Segment', 'a label for every pixel', 'U-Net, Mask R-CNN', 3), 'Classification, detection, segmentation'),
      notes: { time: '2 min', say: 'Same CNN backbone, different heads.', explain: 'Classification ends in one softmax. Detection predicts box coordinates and a class per box. Segmentation outputs a full-size map, often with a U-shaped encoder-decoder (U-Net). For answer sheets: classify each digit, detect answer boxes, segment handwriting from print.' } }));
  }
  NT.rows(({
    title: 'When to use a CNN, by problem',
    cols: ['Problem', 'CNN architecture example'],
    rows: [['Image classification', 'ResNet, EfficientNet'], ['Object detection', 'CNN-based YOLO variants'], ['Medical image segmentation', 'U-Net'], ['Industrial defect detection', 'CNN, ResNet'], ['Local patterns in audio', '1-D or 2-D CNN on spectrograms'], ['Time-series feature extraction', '1-D CNN, TCN']],
    reveal: true, cls: 'compact',
    statement: 'Key intuition: an MLP learns combinations of features. A CNN learns reusable local patterns.',
    notes: { time: '2 min', say: 'One row per click. The last two are not images at all.', explain: 'Any data where neighbours matter works: a spectrogram is a 2-D grid of time × frequency; a 1-D CNN slides a filter along time.' },
  }));
  Deck.slide(ua({
    title: 'CNN: when to use it',
    use: ['Images, scans, video frames', 'Any grid where neighbours matter', 'Small or medium image datasets (fine-tune)', 'Edge devices: fast and compact'],
    avoid: ['Tables with no spatial layout', 'Very long-range relations dominate', 'Huge datasets where ViTs pull ahead'],
    famous: ['Medical scan reading', 'Face unlock, number plates', 'Defect detection in factories', 'Spectrogram audio models'],
    notes: { time: '1 min', say: 'CNNs are still the workhorse for vision on modest data and hardware.', next: 'Data that comes in order: sequences.' },
  }));
})();
