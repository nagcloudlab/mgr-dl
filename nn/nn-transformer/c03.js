(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Attention' });
  {
    const A = [0.03, 0.14, 0.08, 0.25, 0.03, 0.12, 0.05, 0.30], T8 = ['The', 'bank', 'approved', 'loan', 'because', 'customer', 'good', 'credit score'], W = 1640, H = 600, xs = T8.map((_, i) => 110 + i * 200); let g = '';
    g += T8.map((w, i) => box(xs[i] - 92, 440, 184, 66, { t: w, c: i === 2 ? C.ai : C.navy, size: 26, fill: i === 2 ? '#F1EAFD' : '#fff' })).join('');
    A.forEach((a, i) => { const h = a * 1000; g += `<g${st(1)}><rect x="${xs[i] - 55}" y="${420 - h}" width="110" height="${h}" rx="6" style="fill:${C.ai};opacity:${0.25 + a * 2}"/>${txt(xs[i], 408 - h, Math.round(a * 100) + '%', { size: 26, w: 600, fill: C.ai })}</g>`; });
    g += `<g${st(2)}>${txt(W / 2, 570, '“approved” looks mostly at “credit score” and “loan”. The weights add up to 100%.', { size: 28, w: 600, fill: C.navy })}</g>`;
    Deck.slide(T.diagram({ title: 'Attention: where does “approved” look?', svg: SVG(W, H, g, 'Attention weights from the word approved'),
      notes: { time: '2 min', say: '“The bank approved the loan because the customer had a good credit score.” Click 1: the weights. Click 2: read them.', explain: 'Illustrative values, not measured from a real model. Every word does this at the same time, for every other word.' } }));
  }
  {
    const T5 = ['Ravi', 'lent', 'Asha', 'his', 'notes'], M = [[0.7, 0.1, 0.1, 0.05, 0.05], [0.3, 0.3, 0.2, 0.05, 0.15], [0.15, 0.25, 0.5, 0.05, 0.05], [0.72, 0.05, 0.08, 0.1, 0.05], [0.1, 0.2, 0.05, 0.25, 0.4]], s = 96;
    let g = T5.map((t, i) => txt(250 + i * s + s / 2, 60, t, { size: 26, w: 600 })).join('') + T5.map((t, i) => txt(230, 110 + i * s + s / 2 + 8, t, { a: 'end', size: 26, w: 600 })).join('');
    g += pixels(M, 250, 90, s, { nums: true, color: (v) => NT.heat(v, C.ai), fmt: (v) => v.toFixed(2), ns: 22 });
    g += `<rect x="250" y="${90 + 3 * s}" width="${5 * s}" height="${s}" style="fill:none;stroke:${C.fail};stroke-width:5"${st(2)}/>`;
    Deck.slide(side({
      title: 'Every word does it: the attention map',
      hero: SVG(760, 600, g, 'Attention matrix'),
      points: [{ t: 'Row = the word that is looking', kind: 'ai', step: 1 }, { t: 'Column = the word it looks at', step: 1 }, { t: '“his” looks at “Ravi”: 0.72', sub: 'the model works out who “his” is', kind: 'fail', step: 2 }, { t: 'Every row adds up to 1', step: 3 }],
      notes: { time: '2 min', say: 'Illustrative numbers, but real attention maps show exactly this kind of pattern.', explain: 'Working out who a pronoun refers to was hard for older models. Attention learns it because it helps predict text.' },
    }));
  }
  Deck.slide(T.translate({
    title: 'Query, key, value: a library search',
    left: 'In a library', right: 'In attention',
    rows: [{ icon: 'search', from: 'What you ask the librarian', to: 'Query (Q)', d: 'what this word is looking for' }, { icon: 'book', from: 'The label on each book’s spine', to: 'Key (K)', d: 'what each word can be found by' }, { icon: 'file', from: 'What is inside the book', to: 'Value (V)', d: 'the information it passes on' }, { icon: 'target', from: 'Question matches the label', to: 'score = Q · K', d: 'a big score = very relevant' }],
    notes: { time: '2 min', say: 'Each word makes all three from its embedding, using three learned weight matrices: three small dense layers.', explain: 'The dot product Q · K is large when the two vectors point the same way, just like similar embeddings.' },
  }));
  Deck.slide(T.define({
    title: 'The whole of attention in one line',
    term: 'Scaled dot-product attention', icon: 'eye', def: 'Attention(Q, K, V) = softmax(Q · Kᵀ ÷ √d) · V',
    points: ['<b>Q · Kᵀ:</b> score every pair of words', '<b>÷ √d:</b> keep the scores in a sensible range', '<b>softmax:</b> scores → weights that add up to 1', '<b>· V:</b> blend the values with those weights'],
    notes: { time: '2 min', say: 'One piece per click. Score, scale, normalise, blend.', explain: 'd is the length of the key vectors, such as 64. Without dividing by √d, big vectors give huge scores and softmax picks one word only.' },
  }));
  {
    const sc = [2, 1, 0], e = sc.map(Math.exp), Z = e.reduce((a, b) => a + b, 0), w = e.map((x) => x / Z), V = [10, 4, 0], out = w.reduce((a, x, i) => a + x * V[i], 0);
    Deck.slide(side({
      title: 'Worked example: attention with three words',
      hero: calc([
        { v: 'scores Q · K', k: '2, 1, 0', step: 0 },
        { v: 'softmax', k: w.map((x) => fmt(x, 3)).join(', '), cls: 'ai', step: 1 },
        { v: 'values V', k: V.join(', '), cls: 'data', step: 2 },
        { v: `${fmt(w[0], 3)}·10 + ${fmt(w[1], 3)}·4 + ${fmt(w[2], 3)}·0`, k: '', step: 3 },
        { op: '=', v: fmt(out, 2), k: 'new value for this word', cls: 'ok', tot: true, step: 3 },
      ], 'sm'),
      points: [{ t: 'softmax: eˢ ÷ sum of eˢ', sub: `e² = 7.39, e¹ = 2.72, e⁰ = 1; total ${fmt(Z, 2)}`, step: 1 }, { t: 'Highest score gets most weight', kind: 'ai', step: 1 }, { t: 'Output: a blend, closest to 10', kind: 'ok', step: 3 }],
      notes: { time: '3 min', say: 'One-number values keep it readable; real values are vectors of hundreds of numbers.', explain: 'Softmax turns any scores into positive weights that add up to 1, and exaggerates the biggest.' },
    }));
  }
  Deck.slide(T.interactive({
    title: 'Try it: where should “approved” look?',
    html: `<div class="live"><div class="ctls"><div class="c-ctl"></div><div class="tag"></div></div><div class="c-plot" style="height:100%"></div></div>`,
    mount(body, ctx) {
      const W3 = ['loan', 'because', 'credit score'], K = ['data', 'ctl', 'ai'];
      const api = UI.controls(body.querySelector('.c-ctl'), W3.map((w, i) => ({ key: 's' + i, name: 'score: ' + w, min: -2, max: 4, step: 0.1, value: [1.5, -1, 2][i], kind: K[i], decimals: 1 })), ctx, (v) => {
        const e = [v.s0, v.s1, v.s2].map(Math.exp), Z = e[0] + e[1] + e[2], wt = e.map((x) => x / Z);
        let g = '';
        wt.forEach((x, i) => { const y = 60 + i * 170, c = [C.data, C.ctl, C.ai][i];
          g += txt(20, y + 30, W3[i], { a: 'start', size: 30, w: 600, fill: c }) + `<rect x="280" y="${y}" width="${Math.max(2, x * 600)}" height="56" rx="8" style="fill:${c};opacity:.85"/>` + txt(300 + x * 600, y + 40, Math.round(x * 100) + '%', { a: 'start', size: 30, w: 600, fill: c }); });
        body.querySelector('.c-plot').innerHTML = SVG(1000, 560, g, 'Softmax attention weights');
        const t = body.querySelector('.tag'), m = Math.max(...wt);
        t.className = 'tag ' + (m > 0.8 ? 'ai' : m < 0.45 ? 'ctl' : 'ok');
        t.textContent = m > 0.8 ? 'focused: almost all attention on one word' : m < 0.45 ? 'spread out: no word stands out' : 'mixed: a blend of the top words';
      });
      return { api };
    },
    notes: { time: '3 min', demo: 'Raise “credit score” to 4: it takes almost all the weight. Set all three equal: one third each. Lower one to −2: it nearly vanishes.', explain: 'The weights always add up to 100%. Raising one score steals attention from the others. In a real model, the scores come from Q · K, learned in training.' },
  }));
  Deck.slide(grid({
    title: 'Multi-head: several ways of looking at once', cols: 2,
    items: [{ t: 'Head 1: grammar', sub: '“approved” → its subject “bank”', kind: 'ai', step: 1 }, { t: 'Head 2: references', sub: '“his” → “Ravi”', kind: 'data', step: 2 }, { t: 'Head 3: nearby words', sub: 'each word → its neighbours', kind: 'ctl', step: 3 }, { t: 'All heads combined', sub: '8 to 96 heads, outputs joined', kind: 'ok', step: 4 }],
    notes: { time: '2 min', say: 'Each head has its own Q, K and V weights, so it can learn its own kind of relation.', explain: 'Head roles here are illustrative: real heads learn mixed patterns, partly interpretable, like hidden neurons in Part 1.' },
  }));
  Deck.slide(T.check({ title: 'Quick check', question: 'Attention scores for three words are 5, 5 and 5. What are the weights?', options: ['5, 5, 5', '1/3 each', '100% on the first word', '0, 0, 0'], correct: 1, answer: 'Equal scores give equal weights: one third each.', trap: 'Forgetting that softmax weights always add up to 1.',
    notes: { time: '1 min', ask: 'Vote with fingers, 1 to 4.', expect: '1/3 each.' } }));
})();
