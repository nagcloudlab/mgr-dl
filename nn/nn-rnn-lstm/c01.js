(function () {
  'use strict';
  const { fmt, C, st, num, txt, plot, layered, calc, side, grid, col, tbl } = NN;
  const { box, arr, line, pixels, grey, heat, node, ua, fam } = NT;
  const SVG = (W, H, g, t) => Dg.svg(W, H, g, { title: t });
  Deck.chapter({ title: 'Why sequences need memory' });
  Deck.slide(T.title({
    title: 'RNN and LSTM:<br>networks that remember',
    notes: { time: '1 min', say: 'Deep dive 1 of 3. Last time we drew the map of architectures. Today we open the sequence box: recurrent networks and LSTMs.', next: 'The roadmap.' },
  }));
  Deck.slide(T.agenda({
    title: 'Today in 60 minutes',
    items: [{ h: 'Why sequences need memory', d: 'order and length', now: true }, { h: 'The RNN', d: 'read, remember, repeat' }, { h: 'Why RNN memory fades', d: 'vanishing gradients' }, { h: 'LSTM', d: 'gates that decide' }, { h: 'GRU and other variants', d: 'lighter, both ways, deeper' }, { h: 'In practice', d: 'a forecasting project' }, { h: 'Wrap-up', d: 'and the Transformer next' }],
    notes: { time: '30 s', say: 'Seven short chapters. We start with the problem, then build the solution one piece at a time.', next: 'A puzzle about two servers.' },
  }));
  Deck.slide(T.opener({ question: 'Two servers have the same average CPU load. Are they behaving the same?', notes: { time: '15 s', say: 'Let the room answer before the next slide.' } }));
  {
    const A = [20, 40, 60, 80, 100], B = [100, 80, 60, 40, 20];
    const p = plot({ W: 1000, H: 600, xmin: 0.5, xmax: 5.5, ymin: 0, ymax: 100, xstep: 1, ystep: 25, xt: 'minute', yt: 'CPU utilisation %' });
    const ln = (v, c) => `<path d="${v.map((y, i) => (i ? 'L' : 'M') + p.X(i + 1) + ' ' + p.Y(y)).join('')}" style="fill:none;stroke:${c};stroke-width:5"/>` + v.map((y, i) => p.dot(i + 1, y, { color: c, r: 10 })).join('');
    const g = ln(A, C.fail) + p.label(5, 100, 'Server A: rising', { a: 'end', dx: -20, dy: 8, color: C.fail }) + `<g${st(1)}>${ln(B, C.data)}${p.label(5, 20, 'Server B: falling', { a: 'end', dx: -20, dy: -14, color: C.data })}</g>` + `<g${st(2)}>${p.curve(() => 60, { color: C.muted, dash: true, w: 3 })}${p.label(1.1, 60, 'both average 60%', { a: 'start', dy: -14, color: C.muted })}</g>`;
    Deck.slide(side({
      title: 'Same numbers, opposite stories',
      hero: p.svg(g, 'CPU utilisation of two servers'),
      points: [{ t: 'Same five values', sub: 'same average: 60%', kind: 'ctl', step: 2 }, { t: 'A is heading for overload', kind: 'fail', step: 3 }, { t: 'B is recovering', kind: 'data', step: 3 }, { t: 'The order holds the story', kind: 'ai', step: 4 }],
      sideW: 500,
      notes: { time: '2 min', say: 'Click 1: server B. Click 2: the same average. Then the points.', explain: 'An MLP that receives the five values as unordered features cannot tell these apart. A model must read the values in order and remember the earlier ones.' },
    }));
  }
  Deck.slide(grid({
    title: 'Sequences are everywhere', cols: 3,
    items: [
      { t: 'Sentences', sub: 'words in order', kind: 'ai', step: 1 },
      { t: 'Speech', sub: 'sound, 16,000 samples a second', kind: 'data', step: 2 },
      { t: 'Stock prices, transactions', sub: 'values over days', kind: 'ok', step: 3 },
      { t: 'Heart rate (ECG)', sub: 'a beat every second', kind: 'fail', step: 4 },
      { t: 'Server CPU', sub: 'a reading every minute', kind: 'ctl', step: 5 },
      { t: 'Your typing', sub: 'keys one after another', kind: 'ai', step: 6 },
    ],
    notes: { time: '1 min', say: 'One per click. Ask: which of these did you produce today?', explain: 'Anything indexed by time or position, where what came before changes the meaning of what comes next.' },
  }));
  Deck.slide(grid({
    title: 'Three things make sequences hard', cols: 1,
    items: [
      { t: 'Order carries meaning', sub: '“dog bites man” ≠ “man bites dog”: same words', kind: 'ai', step: 1 },
      { t: 'Length varies', sub: 'a 5-word text, a 500-word essay', kind: 'data', step: 2 },
      { t: 'Early clues matter later', sub: 'a word in sentence 1 decides the last word', kind: 'fail', step: 3 },
    ],
    notes: { time: '1 min', say: 'Keep these three in mind: every design in today’s session answers them.', explain: 'RNNs answer the first two directly. The third, long-range clues, is where plain RNNs struggle and LSTMs come in.' },
  }));
  Deck.slide(T.versus({
    title: 'Why not just use an MLP?',
    left: { title: 'MLP', sub: 'Multilayer Perceptron', icon: 'layers', kind: 'fail', items: ['Fixed number of inputs', 'No idea which value came first', 'Minute 2 and minute 7 use different weights'] },
    right: { title: 'RNN', sub: 'Recurrent Neural Network', icon: 'clock', kind: 'ok', items: ['Any length: one step at a time', 'Reads in order, keeps a memory', 'Same weights at every step'] },
    statement: 'An RNN reuses one small network at every time step.',
    statementIcon: 'target',
    notes: { time: '1 min', say: 'Left: what goes wrong. Right: what we want.', explain: 'Weight sharing across time is the same trick a CNN uses across space: a pattern learned at one position works at every position.' },
  }));
})();
