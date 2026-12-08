/* ===========================================================
   Chapter 02 — Understanding data            (Part 1 · CORE)
   Story: Ravi's manager hands him a richer notebook. Before any rule can be
   learned, every sale must become a row of numbers with named roles.
   Numbers: NN.ex.p01.ch02 (from the seeded case study, stage 3).
   Sequence: why → meaning → visual → manual → formula → experiment → connection.
   =========================================================== */
(function () {
  const E = NN.ex.p01.ch02, S = NN.scalar, H = NN.data.houses5;
  const COLS = E.columns, ROWS = E.houses;
  const roleClass = { feature: 'c-input', target: 'c-target', identifier: 'muted' };
  const unit = (u) => (u ? `<span class="unit">${u}</span>` : '');
  const head = (c) => `<th>${c.name}${unit(c.unit)}</th>`;
  const cell = (r, c) => `<td>${S.fmt(r[c.key], 1)}</td>`;

  Deck.chapter({ id: 'c02', part: 1, num: 2, title: 'Understanding data', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 2, part: 1, partTitle: 'The learning problem', chapterTitle: 'Understanding data', questionStep: 1,
    question: 'A machine cannot read Ravi’s notebook. What does it actually need to see?',
    spec: {
      id: 'c02-01', objective: 'Pose the chapter question: what form must examples take before a machine can learn from them?',
      notes: {
        explain: 'Chapter 01 used one clean column of sizes. Real records are messier: words, several facts per house, mixed units. Today we turn records into data.',
        ask: '"If you had to explain a house to a calculator, what would you type?"',
        expect: 'Numbers: size, rooms, price. Some will say "the address" — keep that answer; it returns as a misconception.',
        next: 'Here is what learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Rows are samples', d: 'one row = one past sale', c: 'input' },
      { h: 'Columns have roles', d: 'features go in, the target comes out', c: 'pred' },
      { h: 'Everything becomes a number', d: 'with a unit, or on a 0–1 scale', c: 'weight' },
      { h: 'Number or category?', d: 'regression versus classification', c: 'act' },
    ],
    footnote: 'Outcome: you can label any row and column of a dataset.',
    spec: {
      id: 'c02-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in the same order.', prereq: 'Chapter 01: learning means finding a rule from examples.', next: 'Ravi gets a richer notebook.' },
    },
  }));

  /* 3 ─ problem: words versus numbers (Layout B) */
  Deck.slide({
    id: 'c02-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi’s notebook is written in words',
    objective: 'See that a written record must be turned into numbers before a machine can use it.',
    concepts: ['numerical representation'],
    html: `
    <div class="row" style="gap:80px">
      <div class="col">
        <div class="label">Ravi’s notebook</div>
        <div class="quote" style="border-left-color:var(--rule-strong)">${E.notebook}</div>
        <p class="lead" data-step="2" style="margin-top:48px">A person reads this easily.<br>A machine sees only characters.</p>
      </div>
      <div class="col" data-step="1">
        <div class="label">The same sale as numbers</div>
        <table class="data" style="width:100%">
          <tr><th>Size${unit('100 sq. ft.')}</th><th>Bedrooms</th><th>Age${unit('years')}</th><th>Price${unit('₹ lakh')}</th></tr>
          <tr><td>${S.fmt(ROWS[0].size, 1)}</td><td>${ROWS[0].bedrooms}</td><td>${ROWS[0].age}</td><td>${S.fmt(ROWS[0].price, 1)}</td></tr>
        </table>
        <div class="statement" data-step="3" style="margin-top:56px">Learning starts only when every fact is a number.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Feel the gap between a description and data.',
      explain: 'Step 1 shows the same sale as four numbers. Step 2 names the problem: the sentence is just characters to a machine. Step 3 is the principle for the whole chapter.',
      why: 'Every later formula — weighted sums, losses, gradients — multiplies and adds numbers. Nothing else can enter a neuron.',
      ask: 'Which words in the sentence did not become a number? ("roomy", "place")',
      expect: 'Vague words carry no measurable value; they are dropped or replaced by measurements.',
      whiteboard: 'Write the sentence; underline each measurable fact; draw an arrow from each to a column.',
      next: 'Look at five such sales together.',
    },
  });

  /* 4 ─ rows are samples (Layout B) */
  Deck.slide({
    id: 'c02-04', type: 'data-table', scene: 'Scene 2', title: 'One row is one sample',
    objective: 'Identify a sample (observation) as one row of the dataset.',
    concepts: ['observation and sample', 'dataset'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.5">
        <table class="data rows" style="width:100%"><tr>${COLS.map(head).join('')}</tr>
          ${ROWS.map((r, i) => `<tr data-i="${i}">${COLS.map((c) => cell(r, c)).join('')}</tr>`).join('')}</table>
      </div>
      <div class="col">
        <p class="lead" data-step="1">Each row records <b>one past sale</b>.</p>
        <p class="lead" data-step="2">A row is called a <b>sample</b> or an <b>observation</b>.</p>
        <p class="lead" data-step="3">All the rows together form the <b>dataset</b>: here \\(n = ${ROWS.length}\\) rows.</p>
      </div>
    </div>`,
    mount(body, ctx) {
      const tr = body.querySelectorAll('.rows tr[data-i]');
      ctx.onStep((s) => tr.forEach((r, i) => { r.classList.toggle('hl', s >= 1 && s < 3 && i === 1); }));
    },
    notes: {
      objective: 'Name a row: sample / observation.',
      explain: 'Step 1 highlights house 102 — one sale. Step 2 gives the two words used interchangeably. Step 3: the dataset is all rows; n counts them.',
      math: 'We write sample i as the pair (x⁽ⁱ⁾, y⁽ⁱ⁾). The superscript in brackets is an index, not a power.',
      ask: 'How many samples did Chapter 01 have? (5.) How many does this table have? (Also 5, but each has more facts.)',
      mistakes: 'Calling a column a sample. A sample is always one complete record — one row.',
      next: 'Now the columns.',
    },
  });

  /* 5 ─ columns have roles (Layout A, open composition) */
  Deck.slide(T.concept({
    title: 'Columns have roles: features in, target out',
    hero: `<div style="width:100%">
      <div class="expr" style="gap:44px">
        <div class="term x"><span class="lbl">Size</span><span class="val" style="font-size:96px">${S.fmt(ROWS[1].size, 1)}</span></div>
        <div class="term x"><span class="lbl">Bedrooms</span><span class="val" style="font-size:96px">${ROWS[1].bedrooms}</span></div>
        <div class="term x"><span class="lbl">Age</span><span class="val" style="font-size:96px">${ROWS[1].age}</span></div>
        <span class="opr" data-step="2">→</span>
        <div class="term t" data-step="2"><span class="lbl">Price</span><span class="val" style="font-size:96px">${S.fmt(ROWS[1].price, 1)}</span></div>
      </div>
      <div class="row" style="justify-content:center;gap:120px;margin-top:26px">
        <div class="note c-input" data-step="1" style="font-size:28px;color:var(--input)"><b>features</b> — what we know: \\(x_1, x_2, x_3\\)</div>
        <div class="note" data-step="2" style="font-size:28px;color:var(--target)"><b>target</b> — what we want to predict: \\(y\\)</div>
      </div></div>`,
    takeaway: 'Features go in. The target is the answer we learn to predict.', takeawayStep: 3,
    spec: {
      id: 'c02-05', objective: 'Assign the roles feature (input) and target (output) to columns.',
      concepts: ['feature and target', 'input and output'],
      notes: {
        objective: 'Every column gets a role.',
        explain: 'Same house 102. Step 1: the three facts we know before the sale are features — inputs. Step 2: the price is the target — the output we want. Step 3: the takeaway.',
        why: 'A neuron receives features and produces a prediction of the target. Mixing them up means "predicting" something you already used as input.',
        math: 'Features are numbered x₁, x₂, x₃. Together they form the feature vector x = (x₁, x₂, x₃) — Chapter 11 makes this precise.',
        ask: 'Could "price" ever be a feature? (Yes — if we were predicting something else, like time to sell.)',
        expect: 'Roles depend on the question, not on the column.',
        mistakes: 'Believing roles are fixed properties of a column. The question decides them.',
        next: 'Put it in notation.',
      },
    },
  }));

  /* 6 ─ notation (Layout C: formula + legend) */
  Deck.slide(T.formula({
    title: 'The dataset in mathematical notation',
    tex: '\\mathcal{D} = \\big\\{ (\\cx{\\mathbf{x}^{(i)}},\\; \\ct{y^{(i)}}) \\big\\}_{i=1}^{n}',
    legend: [
      { tex: '\\mathcal{D}', meaning: 'the dataset: every past sale' },
      { tex: '\\cx{\\mathbf{x}^{(i)}}', meaning: `features of sample i, e.g. \\(\\cx{\\mathbf{x}^{(2)}} = (${S.fmt(ROWS[1].size, 1)},\\ ${ROWS[1].bedrooms},\\ ${ROWS[1].age})\\)` },
      { tex: '\\ct{y^{(i)}}', meaning: `target of sample i, e.g. \\(\\ct{y^{(2)}} = ${S.fmt(ROWS[1].price, 1)}\\)` },
      { tex: 'n', meaning: `number of samples (here ${ROWS.length})` },
      { tex: '\\{\\;\\}_{i=1}^{n}', meaning: 'the collection of all these pairs, for \\(i = 1, 2, \\dots, n\\)' },
    ],
    reveal: true,
    spec: {
      id: 'c02-06', objective: 'Read the set notation for a dataset of n samples.',
      concepts: ['dataset'],
      notes: {
        objective: 'Learners can read 𝒟 = {(x⁽ⁱ⁾, y⁽ⁱ⁾)} aloud.',
        explain: 'Read it as: "the dataset is the collection of pairs: features of sample i, target of sample i, for i from 1 to n". Reveal one symbol per click.',
        math: 'Bold x is a list (vector) of numbers; plain y is one number (scalar). Superscript (i) picks the row; subscript j will pick a column: x⁽²⁾₁ = 17.8.',
        ask: 'What is x⁽²⁾₃? (The age of house 102: 8.)',
        mistakes: 'Reading x⁽²⁾ as "x squared". The brackets mark an index.',
        whiteboard: 'Draw the table; write (i) beside each row and j above each feature column; point at one cell and name it.',
        next: 'How do words become these numbers?',
      },
    },
  }));

  /* 7 ─ numerical representation (Layout B) */
  Deck.slide({
    id: 'c02-07', type: 'numerical-example', title: 'Turning words into numbers',
    objective: 'Convert descriptive facts into numerical values with units.',
    concepts: ['numerical representation'],
    html: `
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">In the notebook</th><th>Number</th><th style="text-align:left">Unit or code</th><th style="text-align:left">How</th></tr>
      ${E.encodings.map((e, i) => `<tr data-step="${i + 1}"><td style="text-align:left">${e.words}</td><td class="b c-input">${S.fmt(e.number, 1)}</td><td style="text-align:left">${e.unit}</td><td style="text-align:left" class="muted">${e.how}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="${E.encodings.length + 1}" style="margin-top:50px">A number without its unit is meaningless: 24.2 what?</div>`,
    notes: {
      objective: 'Practise encoding.',
      explain: 'One row per click: measure, count, subtract, and code yes/no as 1/0.',
      why: 'The choice of unit changes every number the network sees — and therefore every weight it learns.',
      math: 'Yes/no facts become 0/1 ("binary" or "indicator" features). Categories with more than two values (city, style) need one 0/1 column per category — "one-hot" encoding, Chapter 33.',
      ask: 'How would you encode "south-facing"? (1 if yes, 0 if no.)',
      mistakes: 'Encoding categories as 1, 2, 3 (e.g. north = 1, east = 2, south = 3). That invents an order and a distance that do not exist.',
      next: 'Units cause a second problem: very different scales.',
    },
  });

  /* 8 ─ units and scaling (Layout C walkthrough) */
  const SC = E.scaling;
  Deck.slide(T.derive({
    title: 'Different scales, one common range',
    intro: `Ages run from ${SC.min} to ${SC.max}; bedrooms from 1 to 3. Rescale each column to 0…1:`,
    rows: [
      { lhs: "\\cx{x'}", rhs: '\\dfrac{\\cx{x} - \\min}{\\max - \\min}', why: 'min–max scaling: \\(x\\) is the old value, \\(x\'\\) (“x-prime”) the new one' },
      { lhs: '', rhs: `\\dfrac{\\cx{${SC.pick}} - ${SC.min}}{${SC.max} - ${SC.min}}`, why: `age ${SC.pick}; column min ${SC.min}, max ${SC.max}` },
      { lhs: '', rhs: `\\dfrac{${SC.pick - SC.min}}{${SC.max - SC.min}}`, why: 'subtract' },
      { lhs: '', rel: '\\approx', rhs: `\\cx{${S.fmt(SC.pickScaled, 2)}}`, why: `divide (exactly ${SC.pick - SC.min}/${SC.max - SC.min})` },
    ],
    result: `The youngest house becomes 0, the oldest 1, everything else in between.`,
    spec: {
      id: 'c02-08', objective: 'Rescale a feature to the 0–1 range with min–max scaling.',
      concepts: ['units and normalized values'],
      notes: {
        objective: 'One complete scaling calculation by hand.',
        explain: 'General formula, substitution, subtraction, result. The ≈ is honest: 10/24 = 0.41666…, shown to two decimals.',
        why: 'When one feature is in thousands and another in single digits, the large one dominates early learning. Chapter 59 (feature scaling) returns to this with gradient descent.',
        math: `Ages in the table: ${SC.values.join(', ')} → scaled ${SC.scaled.map((v) => S.fmt(v, 2)).join(', ')}. Scaling is computed from the training data only (Chapter 68).`,
        ask: 'What does the 0–1 value of the oldest house become? (1.) Of a house older than any in the table? (More than 1 — scaling does not clip.)',
        mistakes: 'Rescaling the target and then reading predictions as lakh. Undo the scaling first.',
        whiteboard: 'Draw a number line 8…32 above a number line 0…1; connect 8→0, 32→1 and 18→0.42.',
        next: 'Statisticians use different names for the same roles.',
      },
    },
  }));

  /* 9 ─ vocabulary across fields (comparison) */
  Deck.slide(T.compare({
    title: 'Same roles, different names',
    cols: ['Role', 'Machine learning', 'Statistics', 'Symbol'],
    rows: [
      ['What we know', '<span class="c-input b">feature</span>, input', 'independent variable, predictor', '\\(\\cx{x}\\)'],
      ['What we predict', '<span class="b" style="color:var(--target)">target</span>, label, output', 'dependent variable, response', '\\(\\ct{y}\\)'],
      ['One record', 'sample, example', 'observation, case', '\\((\\cx{\\mathbf{x}^{(i)}}, \\ct{y^{(i)}})\\)'],
      ['The model’s answer', '<span class="c-pred b">prediction</span>', 'fitted value', '\\(\\cy{\\hat{y}}\\)'],
    ],
    reveal: true,
    statement: '“Independent” means we choose or observe it; “dependent” means it depends on the others.',
    spec: {
      id: 'c02-09', objective: 'Translate between machine-learning and statistics vocabulary for dataset roles.',
      concepts: ['independent and dependent variables'],
      notes: {
        objective: 'Remove vocabulary as a barrier.',
        explain: 'Reveal one row at a time. Learners will meet all these words in books and documentation.',
        math: 'ŷ ("y-hat") is the model’s estimate of y. The hat always means "estimated".',
        mistakes: '"Independent variables are independent of each other." They need not be: size and bedrooms are strongly related.',
        next: 'Try it: label the columns yourself.',
      },
    },
  }));

  /* 10 ─ dataset labeller (Layout D experiment) */
  const ROLES = ['?', 'feature', 'target', 'identifier'];
  Deck.slide({
    id: 'c02-10', type: 'interactive-calculator', tag: 'Try it', title: 'Label the columns',
    objective: 'Assign the correct role to each column of a dataset.',
    concepts: ['feature and target'],
    resetOnEnter: false,
    html: `
    <p class="lead" style="margin:0 0 26px">Ravi wants to predict <b>price</b>. Press each column’s button to choose its role.</p>
    <div class="card" style="padding:22px 28px">
      <table class="data lab" style="width:100%"><tr>${COLS.map((c, j) => `<td style="border:0;padding-bottom:4px"><button class="btn role" data-j="${j}" aria-label="Role of column ${c.name}" style="min-width:150px">?</button></td>`).join('')}</tr><tr>${COLS.map(head).join('')}</tr>
        ${ROWS.slice(0, 3).map((r) => `<tr>${COLS.map((c) => cell(r, c)).join('')}</tr>`).join('')}</table>
    </div>
    <div class="row" style="margin-top:30px;align-items:center;gap:40px">
      <div class="readout"><div class="label">Correct</div><div class="v score">0 of ${COLS.length}</div></div>
      <p class="lead fb" style="flex:1;margin:0"></p>
      <button class="btn reset">Reset</button>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.r = st.r || COLS.map(() => 0);
      const btns = body.querySelectorAll('.role');
      const draw = () => {
        let ok = 0;
        btns.forEach((b, j) => {
          const role = ROLES[st.r[j]]; b.textContent = role;
          b.style.color = role === 'feature' ? 'var(--input)' : role === 'target' ? 'var(--target)' : 'var(--muted)';
          if (role === COLS[j].role) ok++;
        });
        body.querySelector('.score').textContent = `${ok} of ${COLS.length}`;
        const idWrong = ROLES[st.r[0]] === 'feature';
        body.querySelector('.fb').innerHTML = ok === COLS.length ? '<span class="c-pred b">All correct.</span> Three features, one target, one identifier.'
          : idWrong ? 'The House ID is just a name tag: a larger ID is not a “bigger” house.'
            : st.r.every((v) => v) ? 'Not yet — which column do we want to predict?' : '';
      };
      btns.forEach((b, j) => ctx.on(b, 'click', () => { st.r[j] = (st.r[j] % 3) + 1; draw(); }));
      ctx.on(body.querySelector('.reset'), 'click', () => { st.r = COLS.map(() => 0); draw(); });
      draw();
      if (ctx.print) { st.r = COLS.map((c) => ROLES.indexOf(c.role)); draw(); }
    },
    notes: {
      objective: 'Apply the roles to a real table.',
      explain: 'Each press cycles feature → target → identifier. The score counts correct roles; feedback targets the most common mistake.',
      action: 'Ask a volunteer to label each column aloud before pressing.',
      experiments: ['Label House ID as a feature — read the feedback.', 'Change the question: "predict age from the others". Which roles change? (Age becomes the target; price becomes a feature.)'],
      ask: 'Why is House ID not a feature?',
      expect: 'It is a name, not a measurement; its size carries no meaning.',
      mistakes: 'Using row numbers or IDs as inputs. A network will happily find meaningless patterns in them.',
      next: 'One more distinction: what kind of answer is the target?',
    },
  });

  /* 11 ─ regression versus classification (comparison, Layout B) */
  Deck.slide({
    id: 'c02-11', type: 'comparison-table', title: 'A number or a category?',
    objective: 'Distinguish regression (numeric target) from classification (category target).',
    concepts: ['regression versus classification'],
    html: `
    <div class="row" style="gap:60px">
      <div class="col card">
        <div class="label c-pred">Regression</div>
        <p class="lead" style="margin:0 0 18px">Target is a <b>number</b> on a scale.</p>
        <table class="data" style="width:100%;font-size:28px"><tr><th>Size${unit('100 sq. ft.')}</th><th>Price${unit('₹ lakh')}</th></tr>
          ${E.sold30.slice(0, 3).map((r) => `<tr><td>${S.fmt(r.size, 1)}</td><td class="c-pred b">${S.fmt(r.price, 1)}</td></tr>`).join('')}</table>
        <p class="small muted" style="margin-top:18px">“How much?” — any value is possible.</p>
      </div>
      <div class="col card" data-step="1">
        <div class="label c-act">Classification</div>
        <p class="lead" style="margin:0 0 18px">Target is a <b>category</b>.</p>
        <table class="data" style="width:100%;font-size:28px"><tr><th>Size${unit('100 sq. ft.')}</th><th>Sold in 30 days?</th></tr>
          ${E.sold30.slice(0, 3).map((r) => `<tr><td>${S.fmt(r.size, 1)}</td><td class="b">${r.sold ? 'yes (1)' : 'no (0)'}</td></tr>`).join('')}</table>
        <p class="small muted" style="margin-top:18px">“Which one?” — a fixed set of answers. (Made-up labels for this example.)</p>
      </div>
    </div>
    <div class="statement" data-step="2" style="margin-top:44px">Same features, different target, different kind of problem.</div>`,
    notes: {
      objective: 'Classify a prediction task by its target.',
      explain: 'Left: price (regression). Step 1: the same houses with a yes/no target (classification). Step 2: the target decides the problem type.',
      why: 'The kind of target decides the output layer and the loss function (Part 9). Ravi’s story is regression until Chapter 28.',
      math: 'Synthetic yes/no labels for illustration. Binary targets are coded 1/0; with K categories, the target is one of K classes.',
      ask: 'Predicting the number of days until a sale — regression or classification? (Regression.) Predicting "flat, villa or plot"? (Classification, three classes.)',
      mistakes: 'Thinking a 0/1 target makes it regression because it is a number. The numbers are codes for categories.',
      next: 'A tempting shortcut.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is every number a useful feature?',
    myth: 'If a column holds numbers, the machine can learn from it.',
    fact: 'Only <b>measurements</b> belong as features. IDs, phone numbers and postcodes are names written in digits.',
    why: 'House 105 is not “more” than house 101. A network fed an ID column will still find a pattern — a false one that fails on new houses.',
    spec: {
      id: 'c02-12', objective: 'Recognise identifiers as non-features even when written as numbers.',
      notes: {
        explain: 'Belief, then fact (step 1), then why it hurts (step 2).',
        ask: 'Is a postcode a measurement? (No — but the distance it implies is. Turn it into "km to centre".)',
        mistakes: 'Dropping the information altogether. Convert names into meaningful measurements instead.',
        next: 'Check yourself on a new dataset.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A teacher records: <table class="data" style="margin-top:16px;font-size:26px"><tr>${K.cols.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${K.row.map((v) => `<td>${v}</td>`).join('')}</tr></table>
      <p style="margin-top:18px">She wants to predict exam scores. Name the features, the target, and the type of problem.</p>`,
    answer: `Features: <b class="c-input">hours studied, hours slept</b>.<br>Target: <b style="color:var(--target)">exam score</b>.<br>Student ID: identifier.<br>Type: <b>regression</b> (a number).`,
    spec: {
      id: 'c02-13', objective: 'Label features, target and problem type in an unfamiliar dataset.',
      notes: {
        explain: 'Transfer test: a different domain, same structure.',
        ask: 'Give learners 30 seconds, then reveal.',
        expect: 'Two features, one target, one identifier; regression.',
        mistakes: 'Including the student ID as a feature; calling it classification because scores are whole numbers.',
        next: 'Connect the everyday words to the symbols we will use from now on.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['one past sale', 'sample (observation)', '\\((\\mathbf{x}^{(i)}, y^{(i)})\\)', '', 'this chapter'],
      ['what Ravi knows about a house', 'features (inputs)', '\\(x_1, x_2, x_3\\)', 'c-input', 'this chapter'],
      ['the price he wants', 'target (output)', '\\(y\\)', '', 'this chapter'],
      ['his estimate', 'prediction', '\\(\\hat{y}\\)', 'c-pred', 'Chapter 01'],
      ['how many sales', 'number of samples', '\\(n\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c02-14', objective: 'Map everyday story words to dataset terms and symbols.',
      notes: { explain: 'One row per click. Keep this vocabulary on the wall for the rest of Part 1.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 02 in four takeaways',
    lines: [
      { h: 'A row is a sample', d: `one sale; the dataset has n = ${ROWS.length}`, c: 'input' },
      { h: 'Features in, target out', d: 'the question decides the roles', c: 'pred' },
      { h: 'Numbers, with units', d: 'words are encoded; scales can be 0–1', c: 'weight' },
      { h: 'Number or category', d: 'regression or classification', c: 'act' },
    ],
    next: { num: 3, title: 'Understanding relationships', text: 'How does price change when size changes? We learn to see a relationship before we model it.' },
    spec: {
      id: 'c02-15', objective: 'Consolidate the chapter and preview Chapter 03.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"Which column would you remove from Ravi’s table, and why?" (House ID.)',
        next: `Chapter 03: plotting size against price (${H.rows.length} clean sales, then noisy ones).`,
      },
    },
  }));
})();
