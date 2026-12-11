(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Features and grids: MLP, CNN' });
  Deck.slide(fam({
    title: 'MLP: learn from features',
    abbr: [['MLP', 'Multilayer Perceptron']], line: 'Every neuron connects to every input. The network from Part 1.',
    use: ['Each example is a fixed row of numbers', 'Loan, churn, price, risk prediction', 'As the final layers of bigger networks'],
    avoid: ['Raw images, audio or text', 'Order or neighbourhood matters', 'Small tables: try trees first'],
    seen: ['Credit scoring', 'Recommendation ranking', 'Inside every Transformer block'],
    notes: { time: '2 min', say: 'Rule of thumb: spreadsheet-shaped data → start here, or with trees.', explain: 'A 224 × 224 colour image flattened into an MLP needs over 19 million weights in its first layer alone, and still ignores which pixels are neighbours. That is why images get their own architecture.' },
  }));
  Deck.slide(T.versus({
    title: 'For tables, the strongest rival is not a neural network',
    left: { title: 'MLP', sub: 'a neural network', icon: 'layers', kind: 'ai', items: ['Best with lots of data', 'Mixes tables with text or images', 'Needs scaling and tuning'] },
    right: { title: 'Decision-tree ensembles', sub: 'XGBoost, LightGBM, Random Forest', icon: 'flow', kind: 'ok', items: ['Hundreds of small yes/no trees', 'Each new tree fixes the last one’s mistakes', 'Often wins on small and medium tables'] },
    statement: 'Spreadsheet data? Try XGBoost first, then see if an MLP beats it.',
    statementIcon: 'target',
    notes: { time: '1 min', say: 'Gradient-boosted trees: hundreds of tiny decision trees (“is income above 50k? is debt above 30%?”), each one trained to fix the errors of the trees before it.', explain: 'Kaggle tabular competitions are still mostly won by XGBoost and LightGBM. Not deep learning, but every data scientist must know them.', ask: 'Who has heard of XGBoost?' },
  }));
  Deck.slide(fam({
    title: 'CNN: learn from neighbourhoods',
    abbr: [['CNN', 'Convolutional Neural Network']], line: 'Small filters slide over a grid and spot local patterns wherever they appear.',
    use: ['Images, scans, video frames', 'Any grid where neighbours matter', 'Spectrograms, 1-D signals', 'Modest data: fine-tune a pretrained model'],
    avoid: ['Tables with no spatial layout', 'Very long-range relations dominate', 'Huge datasets where ViTs pull ahead'],
    seen: ['Face unlock', 'Medical scan reading', 'Factory defect detection', 'Number-plate cameras'],
    notes: { time: '2 min', say: 'Images → CNN is the safest default in all of deep learning.', explain: 'Famous models: LeNet (1998), AlexNet (2012), ResNet (2015), U-Net (2015), YOLO (2016), EfficientNet (2019).' },
  }));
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
})();
