(function () {
  'use strict';
  const { XS, YS, DATA, relu, sig, GOOD, WRONG, fwd, grads, fmt, C, st, mx, num, txt, plot, dataPlot, net, layered, calc, sidePts, side, grid, beat, col, tbl } = NN;
  Deck.chapter({ title: 'Backpropagation' });
  Deck.slide(T.opener({ question: 'How does every weight get its own gradient?', notes: { time: '15 s', say: 'Chapter 12: backpropagation. Together with chapter 4, the most important chapter.' } }));
  const G = grads(3, 5, WRONG);
  Deck.slide(T.statement({
    title: 'Millions of parameters, one method',
    big: 'Real networks have millions or billions of parameters. <span class="c-ai">Backpropagation uses the chain rule to get every gradient in one backward sweep.</span>',
    notes: { time: '30 s', say: 'We will do it by hand for our 10 parameters.', explain: 'The chain rule: if A affects B and B affects C, then the effect of A on C is (effect of A on B) × (effect of B on C).' },
  }));
  {
    const W = 1500, H = 620; let g = '';
    const gear = (cx, cy, r, c, lab, sub, step) => { let t = ''; const n = Math.round(r / 9);
      for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; t += `<rect x="${cx - 9}" y="${cy - r - 14}" width="18" height="22" rx="3" transform="rotate(${(a * 180) / Math.PI} ${cx} ${cy})" style="fill:${c}"/>`; }
      return `<g${st(step)}>${t}<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:#fff;stroke:${c};stroke-width:6"/><circle cx="${cx}" cy="${cy}" r="10" style="fill:${c}"/>${txt(cx, cy - Math.min(40, r * 0.45), lab, { size: 34, w: 600, fill: c })}${txt(cx, cy + r + 60, sub, { size: 28, w: 600, fill: c })}</g>`; };
    g += gear(260, 300, 150, C.data, 'A', 'turn 1', 0) + gear(620, 300, 75, C.ai, 'B', 'turns 2', 1) + gear(900, 300, 50, C.ctl, 'C', 'turns 6', 2);
    g += txt(440, 120, 'B per A = 2', { size: 28, w: 600, fill: C.ai, step: 1 }) + txt(760, 180, 'C per B = 3', { size: 28, w: 600, fill: C.ctl, step: 2 });
    g += `<g${st(3)}>${txt(1220, 250, 'C per A', { size: 30, w: 600, fill: C.navy })}${txt(1220, 310, '= 3 × 2 = 6', { size: 40, w: 600, fill: C.fail })}${txt(1220, 380, 'multiply the links', { size: 26, w: 500, fill: C.muted })}</g>`;
    Deck.slide(T.diagram({
      title: 'The chain rule, as gears',
      svg: Dg.svg(W, H, g, { title: 'Three meshed gears: the total ratio is the product of the ratios' }),
      notes: { time: '2 min', say: 'Turn A once. B turns twice. C turns three times for every turn of B, so six times for every turn of A.', explain: 'That is the chain rule: dC/dA = dC/dB × dB/dA. In a network, “turns” become “how much does this change when that changes”. Backprop multiplies these local rates from the loss back to each weight.' },
    }));
  }
  {
    const W = 1400, H = 520, xs = [120, 400, 680, 960, 1240], labs = [['w₂', 'weight'], ['z₂', 'weighted sum'], ['h₂', 'after ReLU'], ['ŷ', 'prediction'], ['L', 'loss']];
    let s = '';
    xs.forEach((x, i) => { s += `<rect x="${x - 95}" y="200" width="190" height="110" rx="18" style="fill:#fff;stroke:${i === 4 ? C.fail : C.navy};stroke-width:3.5"/>` + txt(x, 260, labs[i][0], { size: 36, w: 600, fill: i === 4 ? C.fail : C.navy }) + txt(x, 292, labs[i][1], { size: 20, w: 500, fill: C.muted });
      if (i) { s += `<path class="ar data" d="M${xs[i - 1] + 100} 225L${x - 104} 225" marker-end="url(#dg-h-data)"${st(1)}/>`; s += `<path class="ar fail" d="M${x - 100} 285L${xs[i - 1] + 104} 285" marker-end="url(#dg-h-fail)"${st(2)}/>`; } });
    s += txt(680, 150, 'forward: compute values →', { size: 28, w: 600, fill: C.data, step: 1 }) + txt(680, 390, '← backward: compute gradients', { size: 28, w: 600, fill: C.fail, step: 2 });
    s += txt(680, 460, 'an early weight affects the loss only through everything after it', { size: 24, w: 600, fill: C.muted, step: 3 });
    Deck.slide(T.diagram({ title: 'Forward values, backward gradients', svg: Dg.svg(W, H, s, { title: 'Dependency chain from w₂ to the loss' }),
      notes: { time: '2 min', say: 'Click 1: forward, left to right. Click 2: backward, right to left.', explain: 'The backward pass starts at the loss and works back, reusing each result: that reuse is why it is efficient.' } }));
  }
  Deck.slide(side({
    title: 'An output weight: two links',
    hero: col(`<div class="eq">∂L/∂v₂ = <span class="ai">∂L/∂ŷ</span> × <span class="data">∂ŷ/∂v₂</span></div>` + calc([
      { v: '∂L/∂ŷ = ŷ − y', k: '= 4 − 5 = ' + num(G.d), cls: 'ai', step: 1 },
      { v: '∂ŷ/∂v₂ = h₂', k: '= ' + G.f.h[1], cls: 'data', step: 2 },
      { v: '∂L/∂v₂ = −1 × 1', k: '= ' + num(G.v[1]), tot: true, step: 3 },
    ]), 44),
    points: [{ t: 'Loss sensitivity to the prediction', kind: 'ai', step: 1 }, { t: 'Prediction sensitivity to v₂ = h₂, H2’s output', kind: 'data', step: 2 }, { t: 'Same −1 as chapter 11', kind: 'ok', step: 4 }],
    notes: { time: '2 min', say: 'Two local slopes, multiplied.', explain: 'ŷ = v₁H1 + v₂H2 + v₃H3 + b, so changing v₂ by 1 changes ŷ by H2. The chain rule reproduces the direct derivative from chapter 11.' },
  }));
  Deck.slide(T.compare({
    title: 'A hidden weight: four links',
    intro: 'w₂ is H2’s incoming weight. Its effect on the loss travels through z₂, h₂ and ŷ.',
    cols: ['Derivative', 'Meaning', 'Value'],
    rows: [['∂L/∂ŷ', 'loss sensitivity', num(G.d)], ['∂ŷ/∂h₂', 'output weight v₂', num(WRONG.v[1])], ['∂h₂/∂z₂', 'ReLU slope (z₂ = 1 > 0)', '1'], ['∂z₂/∂w₂', 'input x', '3']],
    num: [2], reveal: true,
    statement: `∂L/∂w₂ = (−1) × (−2) × 1 × 3 = <b class="c-ai">${num(G.w[1])}</b>`,
    notes: { time: '3 min', say: 'One link per click, then multiply.', explain: 'Each factor is a local slope the network already knows from the forward pass. Backprop just multiplies them along the path.' },
  }));
  Deck.slide(side({
    title: 'One sample, opposite directions',
    hero: net({ p: WRONG, weights: true, grads: { v: G.v.map(num), w: G.w.map(num), step: 1 } }),
    points: [{ t: 'v₂: gradient −1 → increase', kind: 'ok', step: 2 }, { t: 'w₂: gradient +6 → decrease', kind: 'fail', step: 3 }, { t: 'Each connection learns its own lesson', kind: 'ai', step: 4 }],
    sideW: 460,
    notes: { time: '2 min', say: 'Red: gradients for every weight on this sample.', explain: 'v₂ should rise toward −1. w₂ should fall: a smaller w₂ means a smaller H2, which is being subtracted twice too much. Different connections move in different directions from the same mistake.' },
  }));
  Deck.slide(side({
    title: 'An inactive neuron gets no update',
    hero: net({ p: WRONG, weights: true, bias: true, off: [2], vals: { x: 3, steps: { x: 0, z: 0, h: 1, y: false } }, grads: { v: G.v.map(num), w: G.w.map(num), step: 2 } }),
    points: [{ t: 'z₃ = 3 − 4 = −1 → H3 off', kind: 'fail' }, { t: 'ReLU slope on the flat side = 0', kind: 'fail', step: 1 }, { t: 'Gradient ×0 → 0 for w₃, b₃, v₃', sub: 'dashed path: nothing flows back', step: 2 }, { t: 'At x = 5 it is on, and learns', kind: 'ok', step: 3 }],
    sideW: 460,
    notes: { time: '2 min', say: 'H3 is greyed: its weighted sum is negative, so ReLU outputs 0 and its slope is 0.', explain: '∂L/∂w₃ = (−1)(−1)(0)(3) = 0. Anything times 0 is 0. This is fine for one sample: other samples (x = 5, 6) switch H3 on. A neuron that is off for every sample never learns: a “dead” ReLU.' },
  }));
  {
    const rows = [['w₁', 1, G.w[0]], ['b₁', 0, G.b[0]], ['w₂', 1, G.w[1]], ['b₂', -2, G.b[1]], ['w₃', 1, G.w[2]], ['b₃', -4, G.b[2]], ['v₁', 2, G.v[0]], ['v₂', -2, G.v[1]], ['v₃', -1, G.v[2]], ['output bias', 0, G.bo]];
    Deck.slide(T.compare({
      title: 'All ten gradients for x = 3',
      cols: ['Parameter', 'Current value', 'Gradient'],
      rows: rows.map(([n, v, g]) => [n, num(v), `<b class="${g > 0 ? 'c-fail' : g < 0 ? 'c-ok' : ''}">${g > 0 ? '+' : ''}${num(g)}</b>`]),
      num: [1, 2], cls: 'compact', reveal: true,
      notes: { time: '3 min', say: 'One per click. Green: increase it. Red: decrease it. Zero: leave it.', explain: 'Hidden layer: blame for neuron j is (ŷ − y) × v_j × ReLU slope; weight gradient = blame × x, bias gradient = blame. Output layer: gradient = (ŷ − y) × hidden output.' },
    }));
  }
  Deck.slide(T.statement({
    title: 'Backprop computes; it does not update',
    big: 'Backpropagation <b>calculates</b> the gradients. <span class="c-ai">It does not change a single weight.</span>',
    sub: 'Changing the weights is the job of gradient descent.', subStep: 1,
    notes: { time: '30 s', say: 'A common confusion: people say “backprop updates the weights”. Strictly, it only computes gradients.', next: 'Chapter 13: use them.' },
  }));
})();
