/* ===========================================================
   Chapter 01 — How does a machine learn?
   Story: Ravi, a new property agent, learns prices from five sales.
   All numbers come from NN.data.houses5 and NN.* (no re-typed maths).
   =========================================================== */
(function () {
  const H = NN.data.houses5, S = NN.scalar, Lo = NN.loss;
  const ROWS = H.rows, X = H.X, Y = H.Y, RULE = H.trueRule, CUST = H.customer.size;
  const predict = (w, b, x) => w * x + b;                     // the chapter's rule, ŷ = w·x + b
  const units = `<span class="unit">${H.feature.unit}</span>`, punits = `<span class="unit">${H.target.unit}</span>`;
  const graph = (svg, box) => Plot.graph(svg, { x: H.plot.x, y: H.plot.y, box: box || [90, 30, 740, 430], xticks: H.plot.xticks, yticks: H.plot.yticks, xlabel: `House size (${H.feature.unit})`, ylabel: `Price (${H.target.unit})` });

  Deck.chapter({ id: 'c01', part: 1, num: 1, title: 'How does a machine learn?', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 1, part: 1, partTitle: 'The learning problem', chapterTitle: 'How does a machine learn?', questionStep: 1,
    question: 'Can a computer learn the relationship between house size and price — just from examples?',
    spec: {
      id: 'c01-01', objective: 'Pose the chapter question and get learners to commit to an intuition.',
      notes: {
        explain: 'Pose the question (step 1) and leave it open.',
        ask: '"How would you price a house you have never seen?"',
        expect: 'Compare it with similar houses; bigger usually costs more. Accept every answer — they are all forms of learning from examples.',
        next: 'We will watch a person learn first, then a machine.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Learning = finding a rule', d: 'from examples, not from instructions', c: 'input' },
      { h: 'Written rules vs learned rules', d: 'a programmer’s rule vs a rule found in data', c: 'weight' },
      { h: 'Training vs inference', d: 'build the rule once, then use it for every customer', c: 'pred' },
      { h: 'AI, ML and deep learning', d: 'where neural networks fit in the family', c: 'act' },
    ],
    footnote: 'No formulas yet — just one story and simple arithmetic.',
    spec: {
      id: 'c01-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Read the four outcomes aloud; we return to them in the summary.', prereq: 'None.', next: 'Meet Ravi.' },
    },
  }));

  /* 3 ─ the data */
  Deck.slide({
    id: 'c01-03', type: 'data-table', scene: 'Scene 1', title: "Ravi's first day: five past sales",
    objective: 'Introduce the dataset and its units.',
    concepts: ['dataset', 'units'],
    html: `
    <div class="row">
      <div class="col">
        <p class="lead">Ravi joins a property agency in a new town.</p>
        <p class="lead" data-step="1">His manager hands him last month's sales.</p>
        <p class="note" data-step="6" style="margin-top:36px">Size <b>5</b> = 500 sq. ft. · Price <b>20</b> = ₹20 lakh (₹20,00,000).<br>Synthetic teaching data: real prices are noisier.</p>
      </div>
      <div class="col" data-step="1">
        <table class="data" style="width:100%"><tr><th>House</th><th>Size${units}</th><th>Price${punits}</th></tr>
        ${ROWS.map((r, i) => `<tr data-step="${i + 1}"><td>#${i + 1}</td><td>${r.size}</td><td>${r.price}</td></tr>`).join('')}</table>
      </div>
    </div>`,
    notes: {
      explain: 'Reveal the sales row by row. Units matter: size is in hundreds of square feet, price in lakh. Small numbers keep every calculation mental.',
      why: 'This table is the dataset for the whole linear part of the course; learners will see it many times.',
      math: 'The data are synthetic and noise-free: every price is exactly 2 × size + 10. We say so openly (step 6).',
      ask: 'What do you notice as you read down the table?',
      expect: 'Both columns increase; the price rises by 10 each time.',
      next: 'A customer arrives with a house that is not in the table.',
    },
  });

  /* 4 ─ the problem */
  Deck.slide({
    id: 'c01-04', type: 'problem-statement', scene: 'Scene 2', title: 'A customer walks in',
    objective: 'Frame the prediction problem: an input that is not in the examples.',
    html: `
    <div class="row">
      <div class="col" style="flex:1.3">
        <div class="quote">"My house is 1,200 sq. ft. What price should I ask?"<cite>— Ravi's first customer</cite></div>
        <div class="statement" data-step="2" style="margin-top:60px">Size ${CUST} is not in the list. Ravi must work it out from the examples.</div>
      </div>
      <div class="col" style="flex:.8">
        <table class="data" style="width:100%"><tr><th>Size${units}</th><th>Price${punits}</th></tr>
          ${ROWS.map((r) => `<tr><td>${r.size}</td><td>${r.price}</td></tr>`).join('')}
          <tr class="hl" data-step="1"><td>${CUST}</td><td>?</td></tr></table>
      </div>
    </div>`,
    notes: {
      explain: 'The house is new: it is not one of the five examples. Answering questions about unseen cases is the whole point of learning.',
      ask: 'Predict before we go on: what price would you tell this customer?',
      expect: 'Most people say "between 30 and 40". They already sense a pattern — good.',
      misconception: 'Learners may think "look up the closest house" is enough. It gives 30 or 40, never anything in between.',
      next: 'Let us see how Ravi finds the pattern.',
    },
  });

  /* 5 ─ pattern on a graph */
  Deck.slide({
    id: 'c01-05', type: 'graph-exploration', scene: 'Scene 3', title: 'Ravi looks for a pattern',
    objective: 'See the constant rate of change in the data: +5 size gives +10 price.',
    concepts: ['pattern', 'rate of change'],
    html: `
    <div class="row">
      <div style="flex:1.3"><svg viewBox="0 0 880 540" style="width:100%"></svg></div>
      <div class="col" style="padding-top:30px">
        <p class="lead" data-step="1">He plots the five sales.</p>
        <p class="lead" data-step="2">Each step right: <b class="c-input">+5</b> size.<br>Each step up: <b class="c-pred">+10</b> price.</p>
        <div class="statement" data-step="3" style="margin-top:30px">10 ÷ 5 = 2: every +1 in size adds ₹2 lakh.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = graph(svg);
      const stairs = Plot.el('g', { 'data-step': 2 }, G.plot);
      for (let i = 0; i < ROWS.length - 1; i++) {
        const [x1, y1, x2, y2] = [X[i], Y[i], X[i + 1], Y[i + 1]];
        Plot.el('line', { x1: G.sx(x1), y1: G.sy(y1), x2: G.sx(x2), y2: G.sy(y1), stroke: Plot.C.input[0], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, stairs);
        Plot.el('line', { x1: G.sx(x2), y1: G.sy(y1), x2: G.sx(x2), y2: G.sy(y2), stroke: Plot.C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, stairs);
        Plot.el('text', { x: (G.sx(x1) + G.sx(x2)) / 2, y: G.sy(y1) + 26, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: Plot.C.input[0], text: '+5' }, stairs);
        Plot.el('text', { x: G.sx(x2) - 10, y: (G.sy(y1) + G.sy(y2)) / 2 + 7, 'text-anchor': 'end', 'font-size': 19, 'font-weight': 700, fill: Plot.C.pred[0], text: '+10' }, stairs);
      }
      const pts = Plot.el('g', { 'data-step': 1 }, G.plot);
      ROWS.forEach((r) => Plot.target(G, r.size, r.price, pts));
      Plot.legend(svg, 110, 10, [{ kind: 'target', label: 'actual sale' }]);
    },
    notes: {
      explain: 'Step 1: same five houses as dots. Step 2: walk the staircase with your hand — "+5 size, +10 price, every time". Step 3: 10 ÷ 5 = 2.',
      math: 'This is a constant rate of change (the slope, Chapter 18). We do not name it yet.',
      ask: 'If size goes up by 1, how much does price go up?',
      expect: '₹2 lakh (10 ÷ 5).',
      next: 'Ravi turns the pattern into a rule he can calculate with.',
    },
  });

  /* 6 ─ the rule, with predict-before-reveal */
  Deck.slide({
    id: 'c01-06', type: 'step-calculation', scene: 'Scene 4', title: 'Ravi writes down a rule',
    objective: 'Build the rule 2 × size + 10 from the data and use it for the unseen house.',
    html: `
    <div class="row">
      <div class="col">
        <table class="data" style="width:100%"><tr><th>Size</th><th>2 × size</th><th>Actual</th><th data-step="1">Gap<span class="unit">actual − 2 × size</span></th></tr>
        ${ROWS.map((r) => `<tr><td>${r.size}</td><td>${RULE.w * r.size}</td><td>${r.price}</td><td data-step="1" class="c-bias b">+${r.price - RULE.w * r.size}</td></tr>`).join('')}</table>
      </div>
      <div class="col">
        <p class="lead" data-step="2">The gap is always ${RULE.b}.</p>
        <div class="expr" data-step="3" style="justify-content:flex-start;gap:30px;margin:18px 0 48px">
          <div class="term t"><span class="lbl">&nbsp;</span><span class="val" style="font-size:60px">price</span></div><span class="opr" style="font-size:52px;padding-bottom:8px">=</span>
          <div class="term w"><span class="lbl">per unit</span><span class="val" style="font-size:60px">${RULE.w}</span></div><span class="opr" style="font-size:52px;padding-bottom:8px">×</span>
          <div class="term x"><span class="lbl">&nbsp;</span><span class="val" style="font-size:60px">size</span></div><span class="opr" style="font-size:52px;padding-bottom:8px">+</span>
          <div class="term b"><span class="lbl">starting price</span><span class="val" style="font-size:60px">${RULE.b}</span></div></div>
        <div data-step="4"><div class="label">Predict before the reveal · size ${CUST}</div>
          <div class="calc-steps">${RULE.w} × ${CUST} ${S.fmtTerm(RULE.b)}<span data-step="5"> = ${RULE.w * CUST} ${S.fmtTerm(RULE.b)} = <b class="c-pred">${predict(RULE.w, RULE.b, CUST)}</b></span></div></div>
        <p class="lead" data-step="5" style="margin-top:12px">Ravi quotes <b>₹${predict(RULE.w, RULE.b, CUST)} lakh</b>.</p>
      </div>
    </div>`,
    notes: {
      explain: '"2 × size" gets close; every actual price is exactly 10 more (step 1). So the rule is 2 × size + 10 (step 3).',
      action: 'At step 4 stop. Ask everyone to compute the price for size 12 before revealing step 5.',
      ask: 'What is 2 × 12 + 10?',
      expect: '34 → ₹34 lakh.',
      math: 'Check one row aloud: 2 × 15 + 10 = 40 ✓. The 2 will later be called the weight, the 10 the bias — do not name them yet.',
      mistakes: 'Adding before multiplying (2 × (12 + 10) = 44). Multiply first: 2 × 12 = 24, then add 10.',
      whiteboard: 'Write the table; draw a bracket over the Gap column and write "always 10"; then write price = 2 × size + 10 underneath and substitute 12.',
      next: 'What Ravi just did has a name.',
    },
  });

  /* 7 ─ concept: learning */
  Deck.slide({
    id: 'c01-07', type: 'concept', title: 'What Ravi did has a name: learning',
    objective: 'Define learning as finding a rule from examples that works for unseen cases.',
    concepts: ['learning', 'generalisation'],
    bodyClass: 'lay-a',
    html: `<div class="hero"><div class="expr" style="gap:40px;align-items:flex-start">
        ${[['Examples', `${ROWS.length} sales`, 'x', 1], ['Pattern', '+1 → +2', 'z', 2], ['Rule', `${RULE.w} × size + ${RULE.b}`, 't', 3], ['Prediction', `${predict(RULE.w, RULE.b, CUST)}`, 'y', 4]]
          .map(([l, v, c, st], i) => `${i ? `<span class="opr" data-step="${st}" style="font-size:52px;padding-top:50px">→</span>` : ''}<div class="term ${c}" data-step="${st}"><span class="lbl">${l}</span><span class="val" style="font-size:66px;white-space:nowrap">${v}</span><span class="small muted" style="margin-top:8px">${['Ravi’s past sales', '+1 size → +₹2 lakh', 'written down', `for size ${CUST}`][i]}</span></div>`).join('')}
      </div></div>
      <div class="takeaway" data-step="5">Learning = finding a rule from examples,<br>so you can answer for cases you have never seen.</div>`,
    notes: {
      explain: 'Rebuild the journey one term per click: examples → pattern (+1 size gives +₹2 lakh) → rule (2x + 10) → prediction (34 for size 12).',
      why: '"Cases you have never seen" is the goal of every model in this course. Its formal name is generalisation (Part 10).',
      next: 'How does ordinary software get its rules?',
    },
  });

  /* 8 ─ traditional programming */
  Deck.slide({
    id: 'c01-08', type: 'architecture-diagram', title: 'The traditional way: a person writes the rule',
    objective: 'Show rule-based programming: rules and data in, answers out.',
    html: `
    <div class="row">
      <div style="flex:1.5"><svg viewBox="0 0 960 470" style="width:100%"></svg></div>
      <div class="col">
        <div class="code" data-step="1"><span class="c"># written by a programmer</span>
<span class="k">price</span> = 2 × size + 10</div>
        <div class="statement" data-step="4" style="margin-top:40px">Exact — if someone already knows the rule.</div>
      </div>
    </div>`,
    mount(body) {
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'dev', x: 120, y: 90, w: 200, h: 84, label: 'Programmer', color: 'op', step: 1 },
          { id: 'rule', x: 450, y: 90, w: 240, h: 92, label: 'Rules', sub: '2 × size + 10', color: 'navy', step: 1 },
          { id: 'data', x: 450, y: 370, w: 240, h: 92, label: 'Data', sub: 'new house: 12', color: 'input', step: 2 },
          { id: 'prog', x: 780, y: 230, w: 200, h: 92, label: 'Program', color: 'op', step: 3 },
          { id: 'ans', x: 780, y: 420, w: 200, h: 76, label: 'Answer: 34', color: 'pred', step: 3 },
        ],
        edges: [
          { from: 'dev', to: 'rule', step: 1, label: 'writes' }, { from: 'rule', to: 'prog', step: 3, dir: 'h' },
          { from: 'data', to: 'prog', step: 3, dir: 'h' }, { from: 'prog', to: 'ans', step: 3, dir: 'v' },
        ],
      });
    },
    notes: {
      explain: 'Ordinary software: a person thinks of the rule and types it in; the computer only follows it. Rules + data → program → answer.',
      ask: 'What happens when nobody knows the rule?',
      expect: 'Then this approach cannot even start.',
      next: 'Rules get hard quickly.',
    },
  });

  /* 9 ─ when rules get hard */
  Deck.slide({
    id: 'c01-09', type: 'problem-statement', title: 'When the rules get hard',
    objective: 'Motivate learning from data: hand-written rules do not scale to many interacting factors.',
    html: `
    <div class="row">
      <div class="col">
        <p class="lead" data-step="1">Prices also depend on:</p>
        <div data-step="1"><span class="tag c-input">bedrooms</span><span class="tag c-input">age</span><span class="tag c-input">distance to city</span><span class="tag c-input">parking</span></div>
        <div class="statement" data-step="3" style="margin-top:50px">Nobody can write these rules reliably by hand.</div>
      </div>
      <div class="col" data-step="2">
        <div class="code"><span class="k">if</span> bedrooms >= 3 <span class="k">and</span> distance < 5:
    price = <span class="n">2.4</span> × size + <span class="n">18</span>
<span class="k">else if</span> age > 20 <span class="k">and</span> <span class="k">not</span> parking:
    price = <span class="n">2.1</span> × size + <span class="n">9</span>
<span class="k">else if</span> ...
    <span class="c"># who chose these numbers?</span>
    <span class="c"># who updates them next year?</span></div>
      </div>
    </div>`,
    notes: {
      explain: 'One factor: a person can spot the rule. Four or five interacting factors: the rulebook explodes (step 2).',
      action: 'Point at 2.4, 18, 2.1: "Where do these numbers come from? Someone guessed."',
      why: 'Same story for spam filters, speech, photos — rules nobody can write down.',
      next: 'So machine learning turns the problem around.',
    },
  });

  /* 10 ─ flip the arrows */
  Deck.slide({
    id: 'c01-10', type: 'comparison-table', title: 'Machine learning flips the arrows',
    objective: 'Contrast traditional programming (rules in) with machine learning (rules out).',
    concepts: ['machine learning', 'traditional programming'],
    html: `<svg viewBox="0 0 1440 540" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:4px">Give the computer examples with answers. It finds the rule.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const lane = (y, t, c, s) => Plot.el('text', { x: 0, y, 'font-size': 25, 'font-weight': 700, fill: c, text: t, 'data-step': s }, svg);
      lane(40, 'Traditional programming', '#4B5563', 1);
      lane(320, 'Machine learning', '#14213D', 2);
      Plot.flow(svg, {
        nodes: [
          { id: 'r1', x: 380, y: 100, w: 230, h: 72, label: 'Rules', color: 'op', step: 1 },
          { id: 'd1', x: 380, y: 196, w: 230, h: 72, label: 'Data', color: 'op', step: 1 },
          { id: 'p1', x: 770, y: 148, w: 230, h: 86, label: 'Program', color: 'op', step: 1 },
          { id: 'a1', x: 1160, y: 148, w: 230, h: 86, label: 'Answers', color: 'op', step: 1 },
          { id: 'd2', x: 380, y: 380, w: 230, h: 76, label: 'Data', sub: 'house sizes', color: 'input', step: 2 },
          { id: 'a2', x: 380, y: 478, w: 230, h: 76, label: 'Answers', sub: 'their prices', color: 'navy', step: 2 },
          { id: 'l2', x: 770, y: 429, w: 230, h: 86, label: 'Learning', color: 'op', step: 2 },
          { id: 'r2', x: 1160, y: 429, w: 260, h: 92, label: 'Rule', sub: '2 × size + 10', color: 'pred', step: 2 },
        ],
        edges: [
          { from: 'r1', to: 'p1', step: 1 }, { from: 'd1', to: 'p1', step: 1 }, { from: 'p1', to: 'a1', step: 1 },
          { from: 'd2', to: 'l2', step: 2 }, { from: 'a2', to: 'l2', step: 2 }, { from: 'l2', to: 'r2', step: 2 },
        ],
      });
    },
    notes: {
      explain: 'Step 1: rules go in, answers come out. Step 2: answers go in alongside the data, and the rule comes out — exactly what Ravi did.',
      why: 'This is the single most important picture of the chapter.',
      ask: 'In the machine-learning lane, what must we supply that traditional programming did not need?',
      expect: 'The answers (actual prices) for the examples.',
      next: 'Now you be the machine.',
    },
  });

  /* 11 ─ interactive: be the machine */
  Deck.slide({
    id: 'c01-11', type: 'interactive-calculator', tag: 'Try it', title: 'You be the machine: adjust the two numbers',
    objective: 'Experience learning as adjusting two numbers until the total miss is as small as possible.',
    concepts: ['total miss', 'sum of absolute errors', 'adjusting parameters'],
    html: `
    <div class="row" style="gap:46px">
      <div style="flex:1.12"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="eq formula" style="font-size:27px;margin:12px 0 14px"></div>
        <table class="data compact mtab" style="width:100%"><tr><th>Size</th><th>Actual</th><th>Rule says</th><th>Miss</th></tr></table>
        <div class="btns" style="justify-content:space-between;margin-top:12px">
          <div class="result">Total miss <b class="tot"></b> <span class="small muted">lakh</span></div>
          <button class="btn reset no-print">Reset</button>
        </div>
        <p class="note fit" style="margin-top:10px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = graph(svg, [90, 50, 740, 410]);
      Plot.legend(svg, 100, 14, [{ kind: 'target', label: 'actual price' }, { kind: 'pred', label: 'rule says' }, { kind: 'line', color: Plot.C.pred[0], label: 'your rule' }, { kind: 'residual', label: 'miss' }], 17);
      const gMiss = G.layer(), line = G.line(1, 0, { stroke: Plot.C.pred[0] }), gT = G.layer(), gP = G.layer();
      ROWS.forEach((r) => Plot.target(G, r.size, r.price, gT));
      const preds = ROWS.map(() => Plot.pred(G, 0, 0, gP));
      const misses = ROWS.map(() => Plot.el('line', { stroke: Plot.C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '6 5' }, gMiss));
      const offs = G.layer(G.over);
      const tab = body.querySelector('.mtab'), rows = ROWS.map(() => tab.insertRow());
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Price per unit of size', hint: '(later: weight w)', min: 0, max: 4, step: 0.1, value: H.initial.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Starting price', hint: '(later: bias b)', min: -20, max: 40, step: 1, value: H.initial.b, color: 'bias', decimals: 2 },
      ], ctx, ({ w, b }) => {
        const yhat = X.map((x) => predict(w, b, x));
        const sae = Lo.sae(Y, yhat);
        G.setLine(line, w, b);
        offs.innerHTML = '';
        ROWS.forEach((r, i) => {
          Plot.movePred(preds[i], G, r.size, yhat[i]);
          Object.entries({ x1: G.sx(r.size), x2: G.sx(r.size), y1: G.sy(r.price), y2: G.sy(yhat[i]) }).forEach(([k, v]) => misses[i].setAttribute(k, v));
          if (!G.inside(r.size, yhat[i])) Plot.offscreen(G, r.size, yhat[i], offs);
          const m = Math.abs(r.price - yhat[i]);
          rows[i].innerHTML = `<td>${r.size}</td><td>${r.price}</td><td class="c-pred">${S.fmt(yhat[i], 2)}</td><td class="${m < 1e-9 ? 'c-pred' : 'c-loss'} b">${S.fmt(m, 2)}</td>`;
        });
        body.querySelector('.formula').innerHTML = `price = <span class="w">${S.fmt(w, 2)}</span> × size <span class="b">${S.fmtTerm(b, 2)}</span>`;
        const tot = body.querySelector('.tot'); tot.textContent = S.fmt(sae, 2); tot.className = 'tot ' + (sae < 1e-9 ? 'c-pred' : 'c-loss');
        body.querySelector('.fit').textContent = sae < 1e-9 ? 'Zero miss on these five synthetic houses — not a guarantee for real ones.' : 'Make the total miss as small as you can.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      explain: 'Hand the two sliders to the class. The red dashed lines are the misses; the total adds them up.',
      experiments: ['Start (× 1, + 0): total miss <b>125</b>.', 'Set price per unit to 2: total miss <b>50</b> (every house is 10 short).', 'Set starting price to 10: total miss <b>0</b>.', 'Try starting price −10 with × 2: the equation shows "− 10", total miss 100.', 'Type 3.5 in the first box: predictions leave the chart; the arrows at the top show their true values.'],
      math: '"Total miss" is the sum of absolute errors, SAE = Σ |y − ŷ|. In Chapter 15 it becomes our first loss function.',
      why: 'Learning is turning knobs until the misses get small. A machine does exactly this, automatically (gradient descent, Chapter 21).',
      misconception: 'Zero miss here does not mean the rule is right for every house — these five houses are synthetic and noise-free.',
      next: 'Let us look at that last point directly.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Zero miss does not mean a perfect rule',
    myth: 'Total miss is 0, so the rule is correct for every house.',
    fact: 'It is exact for these five <b>synthetic</b> houses only. Real prices are noisy and depend on more than size.',
    why: 'What matters is how the rule does on houses it has never seen. We measure that properly in Part 10 (generalisation).',
    spec: {
      id: 'c01-12', objective: 'Separate fitting the examples from being correct on new houses.',
      notes: {
        ask: 'Would 2 × size + 10 price a 1,200 sq. ft. flat in a city centre correctly?',
        expect: 'Probably not — location, age, bedrooms and noise all matter.',
        next: 'Back to Ravi: using the rule for new houses.',
      },
    },
  }));

  /* 13 ─ interactive: prediction */
  Deck.slide({
    id: 'c01-13', type: 'interactive-calculator', tag: 'Try it', title: 'Using the rule: making predictions',
    objective: 'Use a fixed rule to predict prices for new house sizes.',
    concepts: ['prediction'],
    html: `
    <svg class="fl" viewBox="0 0 1440 140" style="width:100%"></svg>
    <div class="row" style="gap:46px;margin-top:6px">
      <div style="flex:1.2"><svg class="pl" viewBox="0 0 880 540" style="width:100%"></svg></div>
      <div class="col" style="padding-top:18px">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:20px"><div class="calc-steps out"></div></div>
        <div class="btns no-print" style="margin-top:16px"><button class="btn reset">Reset</button></div>
        <p class="note warn" style="margin-top:20px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const N = Plot.flow(body.querySelector('.fl'), {
        nodes: [
          { id: 'in', x: 220, y: 70, w: 300, h: 92, label: 'New house', sub: '', color: 'input' },
          { id: 'r', x: 720, y: 70, w: 340, h: 92, label: 'Learned rule', sub: '2 × size + 10', color: 'navy' },
          { id: 'out', x: 1220, y: 70, w: 300, h: 92, label: 'Predicted price', sub: '', color: 'pred' },
        ],
        edges: [{ from: 'in', to: 'r' }, { from: 'r', to: 'out' }],
      });
      const svg = body.querySelector('.pl');
      const G = graph(svg, [90, 40, 740, 420]);
      G.line(RULE.w, RULE.b, { stroke: Plot.C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '10 7', opacity: 0.7 });
      const gT = G.layer(); ROWS.forEach((r) => Plot.target(G, r.size, r.price, gT, 8));
      const guide = Plot.el('path', { fill: 'none', stroke: Plot.C.pred[0], 'stroke-width': 2, 'stroke-dasharray': '5 5' }, G.plot);
      const pt = Plot.pred(G, 0, 0, G.plot, 13);
      Plot.legend(svg, 100, 6, [{ kind: 'target', label: 'past sale' }, { kind: 'pred', label: 'prediction' }], 17);
      UI.controls(body.querySelector('.calc'), [
        { key: 'x', name: 'New house size', hint: '(100 sq. ft.)', min: 1, max: 30, step: 1, value: CUST, color: 'input', decimals: 2 },
      ], ctx, ({ x }) => {
        const y = predict(RULE.w, RULE.b, x);
        body.querySelector('.out').innerHTML = `${RULE.w} × ${S.fmt(x, 2)} ${S.fmtTerm(RULE.b)} = <b class="c-pred">${S.fmt(y, 2)}</b>  <span class="small muted">₹ lakh</span>`;
        N.in.t2.textContent = `size ${S.fmt(x, 2)} (${(x * 100).toLocaleString('en-IN')} sq. ft.)`;
        N.out.t2.textContent = `₹${S.fmt(y, 2)} lakh`;
        Plot.movePred(pt, G, x, y, 13);
        guide.setAttribute('d', `M${G.sx(x)},${G.sy(0)} L${G.sx(x)},${G.sy(y)} L${G.sx(0)},${G.sy(y)}`);
        body.querySelector('.warn').textContent = x < 5 || x > 25 ? 'Outside the sizes Ravi has seen (5–25): this is a guess beyond the data.' : 'Inside the range of sizes Ravi has seen.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      explain: 'The size flows into the fixed rule and a price comes out. That is a prediction.',
      experiments: ['12 → ₹34 lakh (the customer).', '18 → ₹46 lakh: not in the data, still answered.', '2 → ₹14 lakh: the warning appears — outside the examples (extrapolation).', 'Type 12.5 → ₹35 lakh: exact entry works.'],
      misconception: 'A rule is not equally trustworthy everywhere; far outside the examples it is a guess.',
      next: 'Your turn to predict.',
    },
  });

  /* 14 ─ knowledge check (numeric) */
  Deck.slide(T.check({
    title: 'Your turn: predict before the reveal',
    question: 'A 1,800 sq. ft. house. Using Ravi\'s rule, what price should he quote?',
    work: `size = 18<br>price = 2 × 18 + 10 = ?`,
    answer: `<div class="calc-steps">2 × 18 = 36<br>36 + 10 = <b class="c-pred">46</b></div><div class="small" style="margin-top:8px">₹46 lakh. Remember the unit: 1,800 sq. ft. → size 18.</div>`,
    spec: {
      id: 'c01-14', objective: 'Apply the rule to a new input independently.',
      notes: {
        action: 'Give 30 seconds. Ask for answers by show of hands before the reveal.',
        expect: '46. Common wrong answers: 3,610 (forgot the unit: 2 × 1800 + 10) and 56 (added 20).',
        next: 'Two phases of a learning system: building the rule and using it.',
      },
    },
  }));

  /* 15 ─ training vs inference */
  Deck.slide({
    id: 'c01-15', type: 'concept', title: 'Two phases: training and inference',
    objective: 'Distinguish training (building the rule from answered examples) from inference (using the fixed rule).',
    concepts: ['training', 'inference'],
    html: `<svg viewBox="0 0 1440 520" style="width:100%"></svg>
      <div class="statement" data-step="3">Training builds the rule. Inference uses it.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const lab = (y, t, sub, s) => { const g = Plot.el('g', { 'data-step': s }, svg); Plot.el('text', { x: 0, y, 'font-size': 30, 'font-weight': 700, fill: '#14213D', text: t }, g); Plot.el('text', { x: 0, y: y + 30, 'font-size': 19, fill: '#4B5563', text: sub }, g); };
      lab(110, 'Training', 'needs answers · repeated · slow', 1);
      lab(370, 'Inference', 'no answers needed · fast · every customer', 2);
      Plot.flow(svg, {
        nodes: [
          { id: 'ex', x: 580, y: 110, w: 250, h: 92, label: 'Examples', sub: 'sizes + prices', color: 'input', step: 1 },
          { id: 'adj', x: 910, y: 110, w: 250, h: 92, label: 'Adjust rule', sub: 'until misses are small', color: 'op', step: 1 },
          { id: 'lr', x: 1240, y: 110, w: 250, h: 92, label: 'Learned rule', sub: '2 × size + 10', color: 'navy', step: 1 },
          { id: 'nh', x: 580, y: 370, w: 250, h: 92, label: 'New house', sub: 'size 12, no price', color: 'input', step: 2 },
          { id: 'fr', x: 910, y: 370, w: 250, h: 92, label: 'Learned rule', sub: 'fixed', color: 'navy', step: 2 },
          { id: 'pp', x: 1240, y: 370, w: 250, h: 92, label: 'Prediction', sub: '₹34 lakh', color: 'pred', step: 2 },
        ],
        edges: [
          { from: 'ex', to: 'adj', step: 1 }, { from: 'adj', to: 'lr', step: 1 },
          { from: 'adj', to: 'adj', step: 1, animate: true, dur: 2, d: 'M870,64 C870,-10 950,-10 950,64', label: 'repeat', lx: 910, ly: 8 },
          { from: 'lr', to: 'fr', step: 2, label: 'hand over', lx: 1305, ly: 222, d: 'M1240,156 C1240,250 910,230 910,321' },
          { from: 'nh', to: 'fr', step: 2 }, { from: 'fr', to: 'pp', step: 2 },
        ],
      });
    },
    notes: {
      explain: 'Training: examples with answers, the rule is adjusted again and again. Inference: the rule is fixed; a new house goes in, a price comes out.',
      why: 'Training is the expensive, occasional "study"; inference is the cheap, everyday "use". "Running the model" usually means inference.',
      misconception: 'The model does not keep learning while it predicts, unless someone retrains it.',
      next: 'Check: which phase is which?',
    },
  });

  /* 16 ─ knowledge check (conceptual) */
  Deck.slide(T.check({
    title: 'Training or inference?',
    question: 'Every month the agency feeds that month\'s new sales into the system so its rule gets updated. Which phase is this?',
    options: ['Inference — it uses new data', 'Training — it changes the rule using answered examples', 'Neither — it is just storing data'],
    correct: 1,
    answer: '<b>B. Training.</b> The examples come with prices, and the rule changes. Inference never changes the rule.',
    spec: {
      id: 'c01-16', objective: 'Classify a realistic scenario as training or inference by asking "does the rule change?"',
      notes: {
        action: 'Vote A/B/C first, then reveal.',
        misconception: 'A is tempting because "new data" sounds like inference. The test is whether answers are used to change the rule.',
        next: 'Where does all this sit in AI?',
      },
    },
  }));

  /* 17 ─ AI / ML / DL */
  Deck.slide({
    id: 'c01-17', type: 'concept', title: 'AI, machine learning and deep learning',
    objective: 'Place deep learning inside machine learning inside AI.',
    concepts: ['artificial intelligence', 'machine learning', 'deep learning'],
    html: `
    <div class="row" style="gap:60px">
      <div style="flex:1"><svg viewBox="0 0 700 600" style="width:100%"></svg></div>
      <div class="col" style="flex:1.1;padding-top:20px">
        <div data-step="1" style="margin-bottom:30px"><div class="b" style="font-size:30px;color:var(--navy)">Artificial intelligence</div><div class="small">Computers doing tasks we call "smart" — even with hand-written rules.</div></div>
        <div data-step="2" style="margin-bottom:30px"><div class="b" style="font-size:30px;color:var(--navy)">Machine learning</div><div class="small">AI that learns its rules from examples.</div></div>
        <div data-step="3" style="margin-bottom:30px"><div class="b" style="font-size:30px;color:var(--navy)">Deep learning</div><div class="small">Machine learning with many-layered neural networks — this course.</div></div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const ring = (cy, r, t, s, ty, fill) => { const g = Plot.el('g', { 'data-step': s }, svg); Plot.el('circle', { cx: 350, cy, r, fill, stroke: '#14213D', 'stroke-width': 2 }, g); Plot.el('text', { x: 350, y: ty, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 700, fill: '#14213D', text: t }, g); };
      ring(300, 290, 'Artificial intelligence', 1, 100, '#F7F8FA');
      ring(370, 215, 'Machine learning', 2, 225, '#EEF1F5');
      ring(445, 135, 'Deep learning', 3, 452, '#E3E8EF');
    },
    notes: {
      explain: 'AI is the broad goal; ML is the subset that learns rules from data; deep learning is ML with many-layered neural networks.',
      ask: 'Is Ravi\'s rule machine learning? Is it deep learning?',
      expect: 'If a computer learned it from data, it is ML — but not deep: it has no layers. By Part 6 our rule will be a deep network.',
      next: 'Connect Ravi\'s words to the words we will use.',
    },
  });

  /* 18 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: "From Ravi's words to the course's words",
    rows: [
      ['house size', 'input feature', '\\(x\\)', 'c-input', 'Ch 02, 06'],
      ['actual price', 'target', '\\(y\\)', 'c-target', 'Ch 02'],
      ['what the rule says', 'prediction', '\\(\\hat{y}\\)', 'c-pred', 'Ch 06'],
      ['price per unit of size', 'weight', '\\(w\\)', 'c-weight', 'Ch 07'],
      ['starting price', 'bias', '\\(b\\)', 'c-bias', 'Ch 08'],
      ['total miss', 'loss', '\\(L\\)', 'c-loss', 'Ch 15'],
    ],
    spec: {
      id: 'c01-18', objective: 'Preview the formal names and symbols that replace the story words.',
      notes: {
        explain: 'Read across each row. The symbols are only a preview — each is defined properly in the chapter shown.',
        math: 'ŷ is read "y-hat": the hat marks an estimate. Colours stay the same all course: blue inputs, purple weights, amber biases, green predictions, red losses.',
        action: 'Press G any time to open the glossary and notation reference.',
        next: 'Summary.',
      },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 01 in four takeaways',
    lines: [
      { h: 'Examples → rule', d: 'learning finds the rule hidden in the data', c: 'input' },
      { h: 'Flip the arrows', d: 'old code: rules in → answers out. ML: data + answers in → rule out', c: 'weight' },
      { h: 'Adjust the numbers', d: 'change the rule’s two numbers until the misses are small', c: 'loss' },
      { h: 'Train once, use forever', d: 'training builds the rule; inference applies it', c: 'pred' },
    ],
    next: { num: 2, title: 'Understanding data', text: 'Ravi\'s table has a vocabulary — samples, features, targets. Learning it is the next step.' },
    spec: {
      id: 'c01-19', objective: 'Consolidate the chapter and bridge to Chapter 02.',
      notes: {
        action: 'Before each reveal, ask a participant to state the line in their own words.',
        next: '"A neural network sees nothing but tables of numbers. Next we name every part of Ravi\'s table."',
      },
    },
  }));
})();
