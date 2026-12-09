/* Browser tests: real headless Chrome driving the real deck from file://.
   Run:  node tests/browser.cjs
   Writes tests/results.json (machine-readable), tests/REPORT.md (generated summary),
   tests/screenshots/, tests/output/*.pdf.

   Every check has one status: PASS | FAIL | SKIPPED | MANUAL_VERIFICATION_REQUIRED.
   Counts in the report are computed from results.json — never typed by hand.          */
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { launch, Session, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');
const SHOTS = path.join(__dirname, 'screenshots'), OUT = path.join(__dirname, 'output');
fs.mkdirSync(SHOTS, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const AUDIT = fs.readFileSync(path.join(__dirname, 'audit.js'), 'utf8');
const VIEWPORTS = [[1920, 1080], [1280, 720], [1440, 900], [1024, 768], [2560, 1080]];

const results = { ranAt: new Date().toISOString(), checks: [], slides: {}, coverage: {}, errors: [], requests: [] };
const record = (name, status, detail, group) => {
  results.checks.push({ group: group || cur, name, status, detail: detail == null ? '' : String(detail) });
  const mark = { PASS: '✔', FAIL: '✖', SKIPPED: '–', MANUAL_VERIFICATION_REQUIRED: '?' }[status];
  console.log(`${mark} ${name}${detail != null && status !== 'PASS' ? '  — ' + String(detail).slice(0, 400) : ''}`);
};
const check = (name, ok, detail) => record(name, ok ? 'PASS' : 'FAIL', detail);
const manual = (name, why) => record(name, 'MANUAL_VERIFICATION_REQUIRED', why);
const skip = (name, why) => record(name, 'SKIPPED', why);
let cur = 'setup';
const group = (g) => { cur = g; console.log(`\n— ${g}`); };

(async () => {
  group('Mathematics engine');
  try {
    const out = execFileSync(process.execPath, ['--test', ...fs.readdirSync(__dirname).filter((f) => f.endsWith('.test.cjs')).map((f) => path.join(__dirname, f))], { encoding: 'utf8' });
    const m = out.match(/ℹ tests (\d+)[\s\S]*ℹ pass (\d+)[\s\S]*ℹ fail (\d+)/);
    results.math = { tests: +m[1], pass: +m[2], fail: +m[3] };
  } catch (e) { const m = String(e.stdout || '').match(/ℹ tests (\d+)[\s\S]*ℹ pass (\d+)[\s\S]*ℹ fail (\d+)/); results.math = m ? { tests: +m[1], pass: +m[2], fail: +m[3] } : { tests: 0, pass: 0, fail: 1 }; }
  check(`math unit tests: ${results.math.pass} of ${results.math.tests} passed`, results.math.fail === 0 && results.math.tests > 0);

  const chrome = await launch();
  const s = new Session(chrome.url); await s.open();
  await s.send('Runtime.enable'); await s.send('Log.enable'); await s.send('Page.enable'); await s.send('Network.enable'); await s.send('Performance.enable');
  s.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') results.errors.push('exception: ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) results.errors.push(`console.${m.params.type}: ` + m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') results.errors.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Network.requestWillBeSent') results.requests.push(m.params.request.url);
  });
  const viewport = (w, h) => s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const load = async (q = '', hash = '') => {
    if (!/[?&](read|print)/.test(q)) q += (q.includes('?') ? '&' : '?') + 'read=0';   // reading mode is checked separately
    await s.send('Page.navigate', { url: URL + q + hash });
    for (let i = 0; i < 200; i++) {
      await sleep(50);
      try { if (await s.eval(`document.readyState==='complete' && !!window.Deck && Deck.slides.length>0 && (!!document.querySelector('.slide.active') || document.documentElement.classList.contains('print') || document.documentElement.classList.contains('print-notes'))`)) { await s.eval('document.fonts.ready.then(()=>true)'); await s.eval(AUDIT); return; } } catch (e) { /* navigating */ }
    }
    throw new Error('deck did not load: ' + q + hash);
  };
  const shot = async (name) => { const r = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64')); };
  const goId = (id, step = 0) => s.eval(`(()=>{Deck.go(Deck.indexOf('${id}'),${step});return Deck.pos();})()`);
  const setField = (id, label, value) => s.eval(`(()=>{const sl=Deck.slides[Deck.indexOf('${id}')];const inp=[...sl.el.querySelectorAll('input[type=number]')].find(e=>e.getAttribute('aria-label').startsWith(${JSON.stringify(label)}));inp.value=${JSON.stringify(String(value))};inp.dispatchEvent(new Event('input',{bubbles:true}));return inp.className;})()`);
  const text = (id, sel) => s.eval(`Deck.slides[Deck.indexOf('${id}')].el.querySelector(${JSON.stringify(sel)}).textContent`);
  const click = (id, sel) => s.eval(`(()=>{const e=Deck.slides[Deck.indexOf('${id}')].el.querySelector(${JSON.stringify(sel)});e.click();return !!e;})()`);
  /** player frames: [{k, n}] for every player on the active slide */
  const players = () => s.eval(`[...document.querySelectorAll('.slide.active .player')].map(p=>{const m=/(\\d+)\\s*\\/\\s*(\\d+)/.exec(p.querySelector('.pos').textContent);return m?{k:+m[1],n:+m[2]}:null}).filter(Boolean)`);
  const playerStep = (i, action) => s.eval(`(()=>{const p=document.querySelectorAll('.slide.active .player')[${i}];const b=p.querySelector('[data-p=${action}]');if(b&&!b.disabled){b.click();return true}return false})()`);

  /* 1. every slide × every reveal state × every player frame × five window sizes: full audit inside the loop */
  for (const [w, h] of VIEWPORTS) {
    group(`Every state at ${w}×${h}`);
    await viewport(w, h); await load('?t=' + w, '#/c00-01');
    const n = await s.eval('Deck.slides.length');
    let states = 0, frames = 0, failing = 0;
    for (let i = 0; i < n; i++) {
      await s.eval(`Deck.go(${i},0)`);
      const id = await s.eval('Deck.pos().id'), ns = await s.eval('Deck.pos().nsteps');
      const issues = new Set();
      let slideStates = 0, slideFrames = 0;
      for (let stp = 0; stp <= ns; stp++) {
        await s.eval(`Deck.go(${i},${stp})`); await sleep(5);
        (await s.eval('__audit()')).forEach((x) => issues.add(`step ${stp}: ${x}`));
        states++; slideStates++;
      }
      // every frame of every step player (n read from the player itself — no fixed frame budget)
      const ps = await players();
      for (let p = 0; p < ps.length; p++) {
        await playerStep(p, 'reset');
        for (let f = 0; f <= ps[p].n; f++) {
          (await s.eval('__audit()')).forEach((x) => issues.add(`player ${p + 1} frame ${f}: ${x}`));
          frames++; slideFrames++;
          if (f < ps[p].n && !(await playerStep(p, 'next'))) { issues.add(`player ${p + 1}: Next unavailable at frame ${f} of ${ps[p].n}`); break; }
        }
        const end = (await players())[p];
        if (end.k !== end.n) issues.add(`player ${p + 1}: ended at ${end.k} of ${end.n}`);
        await playerStep(p, 'reset');
      }
      const prev = results.slides[id] || { states: 0, frames: 0, status: 'PASS', issues: [] };
      prev.states += slideStates; prev.frames += slideFrames;
      if (issues.size) { prev.status = 'FAIL'; prev.issues.push(...[...issues].slice(0, 12).map((x) => `${w}×${h} ${x}`)); failing++; check(`${id} @${w}×${h}: all ${slideStates} reveal states and ${slideFrames} player frames clean`, false, [...issues].slice(0, 6).join(' | ')); }
      results.slides[id] = prev;
    }
    results.coverage[`${w}x${h}`] = { slides: n, revealStates: states, playerFrames: frames, slidesFailing: failing };
    check(`${n} slides · ${states} reveal states · ${frames} player frames audited @${w}×${h} (overflow, SVG text, clipping, label overlap, text size, contrast, KaTeX, inert)`, failing === 0, `${failing} slides with issues`);
    const fill = await s.eval(`(()=>{const r=document.getElementById('stage').getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round).join(',')})()`);
    check(`canvas fills the whole ${w}×${h} window`, fill === `0,0,${w},${h}`, fill);
    if (w !== 1920) { await goId('c01-11'); await sleep(400); await shot(`at-${w}x${h}-c01-11`); }
  }
  group('Console');
  check('no console errors, warnings or exceptions in any state', results.errors.length === 0, results.errors.slice(0, 5).join(' | '));

  /* 2. screenshots of every slide (final reveal state) at 1920×1080 */
  group('Screenshots');
  await viewport(1920, 1080); await load('?t=shots', '#/c00-01');
  const ids = await s.eval('Deck.slides.map(x=>x.id)');
  const within = (ms, pr) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error('timed out after ' + ms + ' ms')), ms))]);
  const shotFail = [];
  for (const id of ids) {
    try {
      await within(30000, (async () => {
        await goId(id, 99);
        const ps = await players();
        for (let p = 0; p < ps.length; p++) for (let f = 0; f < Math.ceil(ps[p].n / 2); f++) await playerStep(p, 'next');
        await sleep(380); await shot(id);
      })());
    } catch (e) { shotFail.push(`${id}: ${e.message}`); await load('?t=shots', '#/' + id).catch(() => {}); }
  }
  if (shotFail.length) record('every slide screenshot completes within 30 s', 'FAIL', shotFail.join('; '));
  check(`saved a screenshot of every slide (${ids.length})`, fs.readdirSync(SHOTS).filter((f) => ids.includes(f.replace('.png', ''))).length === ids.length);

  /* 3. calculators: defaults, minimum, maximum, invalid input, reset — for EVERY control on EVERY slide */
  group('Calculators (every control)');
  let ctlCount = 0; const ctlFails = [];
  for (const id of ids) {
    await goId(id, 99);
    const ctls = await s.eval(`[...document.querySelectorAll('.slide.active .ctl')].map(c=>{const n=c.querySelector('input[type=number]'),r=c.querySelector('input[type=range]');return {label:n.getAttribute('aria-label'),min:+n.min,max:+n.max,step:+n.step,v:n.value,r:r&&r.value}})`);
    for (const c of ctls) {
      ctlCount++;
      const where = `${id} / ${c.label}`;
      const v = +c.v;
      if (!(v >= c.min && v <= c.max)) ctlFails.push(`${where}: default ${c.v} outside [${c.min}, ${c.max}]`);
      if (c.r != null && +c.r !== v) ctlFails.push(`${where}: slider ${c.r} ≠ field ${c.v}`);
      for (const [val, bad] of [[c.min, false], [c.max, false], [c.max + Math.max(1, c.step), true], [c.min - Math.max(1, c.step), true], ['abc', true], ['', true]]) {
        const before = results.errors.length;
        const cls = await setField(id, c.label, val);
        if (bad !== cls.includes('invalid')) ctlFails.push(`${where}: value ${JSON.stringify(val)} ${bad ? 'not flagged invalid' : 'wrongly flagged invalid'}`);
        if (results.errors.length > before) ctlFails.push(`${where}: console error at ${val}`);
        if (!bad) { const nan = await s.eval(`/NaN|Infinity|undefined/.test(document.querySelector('.slide.active .body').textContent)`); if (nan) ctlFails.push(`${where}: NaN/Infinity/undefined shown at ${val}`); }
      }
      const msg = await s.eval(`(()=>{const c=[...document.querySelectorAll('.slide.active .ctl')].find(x=>x.querySelector('input[type=number]').getAttribute('aria-label')===${JSON.stringify(c.label)});return c.querySelector('.err').textContent})()`);
      if (!msg) ctlFails.push(`${where}: no validation message shown for invalid input`);
    }
    if (ctls.length) {
      await s.eval('Deck.resetSlide()');
      const after = await s.eval(`[...document.querySelectorAll('.slide.active .ctl input[type=number]')].map(n=>n.value)`);
      if (after.join() !== ctls.map((c) => c.v).join()) ctlFails.push(`${id}: reset gave ${after.join()} instead of defaults ${ctls.map((c) => c.v).join()}`);
    }
  }
  check(`${ctlCount} controls: defaults in range, slider = field, min and max accepted, out-of-range/text/empty rejected with a message, no NaN, reset restores defaults`, ctlFails.length === 0 && ctlCount > 0, ctlFails.slice(0, 8).join(' | '));

  /* 4. calculators: required numerical cases */
  group('Required numerical cases');
  const C = 'c01-11';
  await goId(C); await s.eval('Deck.resetSlide()');
  check('c01-11 default (w=1, b=0) total miss = 125', (await text(C, '.tot')) === '125', await text(C, '.tot'));
  await setField(C, 'Price per unit', 2);
  check('c01-11 w=2, b=0 → 50', (await text(C, '.tot')) === '50', await text(C, '.tot'));
  await setField(C, 'Starting price', 10);
  check('c01-11 w=2, b=10 → 0', (await text(C, '.tot')) === '0', await text(C, '.tot'));
  await setField(C, 'Starting price', -10);
  const f = await text(C, '.formula');
  check('negative bias rendered as subtraction "− 10"', f.includes('− 10') && !/\+\s*[-−]/.test(f), f);
  check('w=2, b=−10 → 100', (await text(C, '.tot')) === '100', await text(C, '.tot'));
  await setField(C, 'Price per unit', 3.5); await setField(C, 'Starting price', 0);
  const geo = await s.eval(`(()=>{const sl=Deck.slides[Deck.indexOf('${C}')];const svg=sl.el.querySelector('svg');
    const preds=[...svg.querySelectorAll('g[clip-path] path')].filter(p=>p.getAttribute('stroke')==='#15803D'&&p.getAttribute('fill')==='#fff');
    const cy=preds.map(p=>+p.getAttribute('d').match(/^M[\\d.\\-]+,([\\d.\\-]+)/)[1]+10);
    const sy=v=>50+410-(v/70)*410; const exp=[5,10,15,20,25].map(x=>sy(3.5*x));
    const arrows=svg.querySelectorAll('g:not([clip-path]) > g > g > path').length;
    return {ok:preds.length===5&&cy.every((c,i)=>Math.abs(c-exp[i])<0.01),cy,exp,arrows};})()`);
  check('predictions plotted at true coordinates (no clamping), incl. off-chart values', geo.ok, JSON.stringify(geo));
  check('off-chart prediction indicated (1 house above 70)', geo.arrows === 1, geo.arrows);
  await s.eval('Deck.resetSlide()');
  await goId('c01-13'); await setField('c01-13', 'New house size', 18);
  check('prediction calculator: size 18 → 46', (await text('c01-13', '.out')).includes('= 46'), await text('c01-13', '.out'));
  await setField('c01-13', 'New house size', 12.5);
  check('exact entry 12.5 → 35', (await text('c01-13', '.out')).includes('= 35'), await text('c01-13', '.out'));
  // reference numbers as rendered by the production chapters (final reveal state, every player run to its end)
  const shown = (id) => s.eval(`(async()=>{const i=Deck.indexOf('${id}');if(i<0)return null;Deck.go(i,99);await new Promise((r)=>setTimeout(r,80));const x=Deck.slides[i];
    for(const p of x.el.querySelectorAll('.player'))for(let k=0;k<400;k++){const b=p.querySelector('[data-p=next]');if(!b||b.disabled)break;b.click();}
    await new Promise((r)=>setTimeout(r,60));return x.el.textContent;})()`);
  const REF = [
    ['c20-03', ['450'], 'Ch 20: MSE at w = 1, b = 5 is 450'],
    ['c22-03', ['0.952'], 'Ch 22: gradient descent on (w − 3)², η = 0.1, reaches w = 0.952'],
    ['c43-09', ['1.4', '2.56'], 'Ch 43: 2-2-1 forward pass gives ŷ = 1.4, loss 2.56'],
    ['c52-08', ['−3.84'], 'Ch 52: backpropagation gives ∂ℓ/∂v₁ = −3.84'],
    ['c52-13', ['0.023'], 'Ch 52: after one update the loss falls to 0.0230'],
  ];
  for (const [id, vals, name] of REF) {
    const t = await shown(id);
    if (t == null) skip(name, id + ' is not in this build');
    else check(name, vals.every((v) => t.includes(v)), vals.filter((v) => !t.includes(v)).join(', ') || 'ok');
  }

  /* 5. keyboard, focus visibility, hidden controls */
  group('Keyboard and focus');
  await goId('c01-03', 0);
  await s.key('ArrowRight');
  check('→ advances one reveal step', (await s.eval('Deck.pos().step')) === 1);
  await s.key('ArrowLeft'); await s.key('ArrowLeft');
  const back = await s.eval('Deck.pos()');
  check('← from step 0 goes to the previous slide at its last step', back.id === 'c01-02' && back.step === back.nsteps, JSON.stringify(back));
  await goId('c01-11'); await s.eval('document.activeElement&&document.activeElement.blur()');
  const focusRes = [];
  for (let t = 0; t < 4; t++) {
    await s.key('Tab');
    focusRes.push(await s.eval(`(()=>{const a=document.activeElement;if(!a||a===document.body)return 'none';const cs=getComputedStyle(a);return a.tagName+':'+(a.matches(':focus-visible')&&cs.outlineStyle!=='none'&&parseFloat(cs.outlineWidth)>=2)})()`));
  }
  check('Tab reaches the calculator controls and every focused control shows a visible focus ring', focusRes.length && focusRes.every((x) => x.endsWith(':true')), focusRes.join(' '));
  await s.eval(`Deck.slides[Deck.indexOf('c01-11')].el.querySelector('input[type=range]').focus()`);
  const before = await s.eval(`Deck.slides[Deck.indexOf('c01-11')].el.querySelector('input[type=range]').value`);
  await s.key('ArrowRight');
  const after = await s.eval(`[Deck.pos().id, Deck.slides[Deck.indexOf('c01-11')].el.querySelector('input[type=range]').value]`);
  check('→ on a focused slider changes the slider, not the slide', after[0] === 'c01-11' && after[1] !== before, JSON.stringify([before, after]));
  await s.key('PageDown');
  check('PageDown (clicker) navigates even from a focused slider', (await s.eval('Deck.pos().id')) === 'c01-12');
  await goId('c01-11'); await s.eval(`Deck.slides[Deck.indexOf('c01-11')].el.querySelector('.reset').focus()`);
  await s.key(' ');
  check('Space on a focused button presses it instead of navigating', (await s.eval('Deck.pos().id')) === 'c01-11');
  await s.eval('document.activeElement.blur()');
  await s.key('1'); await s.key('5'); await s.key('Enter');
  check('typing 15 Enter jumps to slide 15', (await s.eval('Deck.pos().index')) === 14);
  await goId('c01-03', 0);
  const hiddenFocus = await s.eval(`(()=>{const sl=document.querySelector('.slide.active');const f=[...sl.querySelectorAll('[data-step]:not(.on) button, [data-step]:not(.on) input, [data-step]:not(.on) select, [data-step]:not(.on) a')];f.forEach(e=>e.focus());return f.filter(e=>document.activeElement===e).length})()`);
  check('controls inside unrevealed steps cannot receive focus', hiddenFocus === 0, hiddenFocus);

  /* 6. stable ids: deep links, resume, legacy numbers */
  group('Deep links and resume');
  await load('?t=dl', '#/c01-11/0');
  check('deep link #/c01-11 opens that slide', (await s.eval('Deck.pos().id')) === 'c01-11');
  await load('?t=dl2', '#/c01-06/2');
  check('deep link #/c01-06/2 opens that slide at step 2', JSON.stringify(await s.eval('[Deck.pos().id,Deck.pos().step]')) === '["c01-06",2]');
  check('URL hash uses the stable slide id', (await s.eval('location.hash')) === '#/c01-06/2', await s.eval('location.hash'));
  await load('?t=dl3', '#/13');
  check('legacy numeric link #/13 still works', (await s.eval('Deck.pos().index')) === 12);
  await goId('c01-10', 1);
  await load('?chapter=c01', '');
  check('resume uses the stable id even when slide numbers change (chapter filter)', JSON.stringify(await s.eval('[Deck.pos().id,Deck.pos().step]')) === '["c01-10",1]', JSON.stringify(await s.eval('Deck.pos()')));

  /* 7. lifecycle, memory and performance with several hundred simulated slides */
  group('Lifecycle, memory and performance');
  await load('?t=lc', '#/c00-01');
  check('lazy mounting: ≤ 3 slides mounted at start', (await s.eval('Deck.mounted().length')) <= 3, await s.eval('Deck.mounted().length'));
  {
    // a production step player (Chapter 21 gradient descent): it plays, then stops when the slide is left
    const pid = await s.eval(`(async()=>{for(const x of Deck.slides.filter((x)=>x.id.startsWith('c21-'))){Deck.go(Deck.indexOf(x.id),0);await new Promise((r)=>setTimeout(r,80));const st=x.steps||0;Deck.go(Deck.indexOf(x.id),st);await new Promise((r)=>setTimeout(r,80));if(x.el&&x.el.querySelector('[data-p=play]'))return x.id;}return null;})()`);
    if (!pid) skip('step player plays, then stops when the slide is left', 'no player found in Chapter 21');
    else {
      const pos = () => text(pid, '.pos');
      await click(pid, '[data-p=reset]'); await click(pid, '[data-p=play]'); await sleep(1600);
      const k1 = await pos(); await goId('c21-01'); await sleep(1600); const k2 = await pos();
      check(`step player plays, then stops when the slide is left (${pid})`, !/^0 \//.test(k1.trim()) && k1 === k2, `${k1} → ${k2}`);
    }
  }
  const SYN = 600;
  const t0 = Date.now(); await load(`?synthetic=${SYN}`, '#/c00-01'); const loadMs = Date.now() - t0;
  const total = await s.eval('Deck.slides.length');
  check(`synthetic course of ${total} slides loads in < 3 s (${loadMs} ms)`, loadMs < 3000, loadMs);
  const gc = () => s.send('HeapProfiler.collectGarbage').catch(() => {});
  await s.send('HeapProfiler.enable').catch(() => {});
  const heap = async () => { await gc(); const m = await s.send('Performance.getMetrics'); return m.metrics.find((x) => x.name === 'JSHeapUsedSize').value / 1048576; };
  const navAll = async () => s.eval(`(()=>{const t=performance.now();for(let i=0;i<Deck.slides.length;i++){Deck.go(i,0);Deck.go(i,1);}for(let i=Deck.slides.length-1;i>=0;i--)Deck.go(i,0);return (performance.now()-t)/(Deck.slides.length*3)})()`);
  const per1 = await navAll(); const h1 = await heap(); const st1 = await s.eval('Deck._stats()');
  for (let r = 0; r < 3; r++) await navAll();
  const per2 = await navAll(); const h2 = await heap(); const st2 = await s.eval('Deck._stats()');
  check(`navigation stays fast: ${per1.toFixed(1)} → ${per2.toFixed(1)} ms per step over ${total} slides`, per2 < 25, `${per1} ${per2}`);
  check(`mounted slides stay capped after 5 full passes (${st2.mounted} ≤ 10)`, st2.mounted <= 10, JSON.stringify(st2));
  check(`listeners, timers and contexts do not accumulate (${JSON.stringify({ l: st1.listeners, t: st1.timers, c: st1.contexts })} → ${JSON.stringify({ l: st2.listeners, t: st2.timers, c: st2.contexts })})`, st2.listeners <= st1.listeners && st2.timers <= st1.timers && st2.contexts <= st1.contexts && st2.timers <= 2, JSON.stringify([st1, st2]));
  check(`DOM size stable after repeated navigation (${st1.domNodes} → ${st2.domNodes} nodes)`, st2.domNodes <= st1.domNodes * 1.1, `${st1.domNodes} → ${st2.domNodes}`);
  check(`JS heap stable after repeated navigation (${h1.toFixed(1)} → ${h2.toFixed(1)} MB)`, h2 <= h1 * 1.25 + 2, `${h1} → ${h2}`);

  /* 8. navigation features */
  group('Navigation features');
  await load('?t=nav', '#/c00-01');
  const n = await s.eval('Deck.slides.length');
  await s.eval(`Deck.go(Deck.slides.length-1, 99)`); await sleep(500);
  check('course progress never exceeds 100%', (await s.eval(`document.getElementById('progress').getBoundingClientRect().width / document.getElementById('stage').getBoundingClientRect().width`)) <= 1.0001);
  check('search finds slides, chapters and glossary for "bias"', (await s.eval(`Deck.search('bias')`)).length >= 3);
  check('search covers planned chapters ("softmax")', (await s.eval(`Deck.search('softmax')`)).some((h) => h.includes('Softmax')));
  await s.eval(`Deck.toggle('overview')`);
  check('overview shows one tile per slide', (await s.eval(`document.querySelectorAll('#overview .tile').length`)) === n);
  await s.eval(`Deck.toggle('menu')`);
  check('course map lists all 80 planned chapters', (await s.eval(`document.querySelectorAll('#menu .chap').length`)) >= 80);
  check('course map shows teaching-depth tags', (await s.eval(`document.querySelectorAll('#menu .chap .depth').length`)) >= 80, await s.eval(`document.querySelectorAll('#menu .chap .depth').length`));
  await s.eval(`document.querySelector('#menu [data-a=essential]').click()`);
  const ess = await s.eval(`document.querySelectorAll('#menu .chap').length`);
  check(`essential path filter shows only CORE chapters (${ess} of 80)`, ess > 20 && ess < 80, ess);
  await s.eval(`Deck.toggle('glossary')`);
  check('glossary overlay lists terms', (await s.eval(`document.querySelectorAll('#glossary tr').length`)) > 20);
  await s.key('Escape');
  await goId('c01-11'); await s.eval('Deck.openNotes()'); await sleep(300);
  const notesOk = await s.eval(`(()=>{const w=Deck._notesWin();if(!w)return 'no window';return w.document.getElementById('notes').innerHTML})()`);
  check('speaker window opens and shows structured notes', typeof notesOk === 'string' && notesOk.includes('Experiments'), String(notesOk).slice(0, 80));
  await goId('c01-12');
  check('speaker window follows navigation', (await s.eval(`Deck._notesWin().document.getElementById('title').textContent`)).includes('Zero miss'));
  await load('?reduced', '#/c01-07');
  check('reduced motion: SVG animations paused on the active slide', await s.eval(`[...document.querySelectorAll('.slide.active svg')].every(v=>v.animationsPaused())`));
  await load('?read=1', '#/c19-05');
  const rd1 = await s.eval(`(()=>{const p=document.getElementById('readpanel');return {on:document.documentElement.classList.contains('reading'),shown:getComputedStyle(p).display!=='none',fits:document.getElementById('stage').getBoundingClientRect().bottom<=p.getBoundingClientRect().top+1};})()`);
  await s.key('l'); await sleep(200);
  const rd2 = await s.eval(`({on:document.documentElement.classList.contains('reading'),hidden:getComputedStyle(document.getElementById('readpanel')).display==='none'})`);
  check('reading mode: panel under the slide (canvas shrinks to fit); L toggles it off', rd1.on && rd1.shown && rd1.fits && !rd2.on && rd2.hidden, JSON.stringify([rd1, rd2]));
  await load('?production', '#/c00-01');
  const prodIds = await s.eval('Deck.slides.map(x=>x.id)');
  check('?production leaves out review/sample chapters', prodIds.length > 0 && !prodIds.some((x) => x.startsWith('samples')), prodIds.length);
  await s.eval(`Deck.go(Deck.slides.length-1, 99)`); await sleep(500);
  const pf = (await s.eval(`parseFloat(document.getElementById('progress').style.width)`)) / 100;   // target width (the bar animates towards it)
  check('production progress reaches exactly 100% on the last production slide', Math.abs(pf - 1) < 0.002, `${(pf * 100).toFixed(2)}% · ${JSON.stringify(await s.eval('Deck.pos()'))}`);

  /* 9. colour-vision simulation screenshots + shape redundancy */
  group('Colour vision');
  const CVD = {
    protanopia: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
    deuteranopia: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
    tritanopia: '0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
    achromatopsia: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
  };
  await load('?t=cvd', '#/c01-11');
  for (const [k, m] of Object.entries(CVD)) {
    await s.eval(`(()=>{let f=document.getElementById('cvd-svg');if(!f){f=document.createElementNS('http://www.w3.org/2000/svg','svg');f.id='cvd-svg';f.setAttribute('width',0);f.setAttribute('height',0);f.innerHTML='<filter id="cvd"><feColorMatrix type="matrix" values=""/></filter>';document.body.appendChild(f);}f.querySelector('feColorMatrix').setAttribute('values','${m}');document.getElementById('stage').style.filter='url(#cvd)';})()`);
    for (const id of ['c01-11', 'c01-19', 'c52-08']) { await goId(id, 99); await sleep(350); await shot(`cvd-${k}-${id}`); }
  }
  await s.eval(`document.getElementById('stage').style.filter=''`);
  const shapes = await s.eval(`(()=>{const out=[];Deck.slides.forEach(sl=>{if(!sl.el)return;sl.el.querySelectorAll('svg').forEach(svg=>{const t=svg.querySelectorAll('circle[fill="#14213D"]').length,p=[...svg.querySelectorAll('path')].filter(x=>x.getAttribute('stroke')==='#15803D'&&x.getAttribute('fill')==='#fff').length;if(t&&p){const legend=/actual/i.test(svg.textContent)&&/(rule says|predict)/i.test(svg.textContent);out.push(sl.id+':'+legend)}})});return out})()`);
  check('every chart with targets and predictions uses distinct shapes AND a text legend', shapes.every((x) => x.endsWith(':true')), shapes.join(' '));
  manual('colour-vision screenshots (tests/screenshots/cvd-*.png) reviewed by eye', 'Automated simulation produced; a human must confirm meaning survives under each simulation.');

  /* 10. offline */
  group('Offline');
  const remote = results.requests.filter((u) => !/^(file|data|about|blob):/.test(u));
  check(`offline: ${results.requests.length} requests, none remote`, remote.length === 0, remote.slice(0, 3).join(' '));
  check('fonts are bundled locally and loaded (Inter, JetBrains Mono)', await s.eval(`document.fonts.check('16px Inter') && document.fonts.check('16px "JetBrains Mono"') && [...document.fonts].some(f=>f.family.includes('Inter')&&f.status==='loaded')`));

  /* 11. print / PDF: whole deck, one chapter, one part, production, notes */
  group('Print and PDF');
  const pdfPages = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  const printTo = async (q, file) => {
    await load(q, '');
    const info = await s.eval(`({slides:document.querySelectorAll('.slide').length, hidden:document.querySelectorAll('.slide [data-step]:not(.on)').length - document.querySelectorAll('.slide [data-until]').length, katexErr:document.querySelectorAll('.katex-error').length})`);
    const pdf = await s.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
    const buf = Buffer.from(pdf.data, 'base64'); fs.writeFileSync(path.join(OUT, file), buf);
    return Object.assign(info, { pages: pdfPages(buf) });
  };
  const all = await printTo('?print', 'slides.pdf');
  check(`whole deck PDF: ${all.pages} pages for ${all.slides} slides, all reveals shown, no KaTeX errors`, all.pages === n && all.slides === n && all.hidden <= 0 && all.katexErr === 0, JSON.stringify(all));
  const c1n = prodIds.filter((x) => x.startsWith('c01-')).length;
  const ch = await printTo('?print&chapter=c01', 'chapter-01.pdf');
  check(`chapter PDF (?print&chapter=c01): ${ch.pages} pages = ${c1n} chapter slides`, ch.pages === c1n, JSON.stringify(ch));
  const pt = await printTo('?print&part=1', 'part-01.pdf');
  const p1n = await s.eval(`Deck.slides.filter((x)=>x.chapter && x.chapter.part===1 && !x.chapter.review).length`);
  check(`part PDF (?print&part=1): ${pt.pages} pages = ${p1n} Part 1 slides`, pt.pages === p1n && p1n > c1n, JSON.stringify(pt));
  const pr = await printTo('?print&production', 'course-production.pdf');
  check(`production PDF excludes samples: ${pr.pages} pages = ${prodIds.length} production slides`, pr.pages === prodIds.length, JSON.stringify(pr));
  await load('?print=notes&production', '');
  const npdf = await s.send('Page.printToPDF', { printBackground: true });
  fs.writeFileSync(path.join(OUT, 'trainer-notes.pdf'), Buffer.from(npdf.data, 'base64'));
  check('trainer-notes PDF written', npdf.data.length > 1000);

  group('Manual');
  manual('fullscreen (F key / Full screen button)', 'Requires a real user gesture; cannot be verified headlessly. Press F in a browser.');
  manual('projection legibility at the back of a real room', 'Run the deck on the target projector.');

  // summary
  const by = (st) => results.checks.filter((c) => c.status === st).length;
  results.summary = { PASS: by('PASS'), FAIL: by('FAIL'), SKIPPED: by('SKIPPED'), MANUAL_VERIFICATION_REQUIRED: by('MANUAL_VERIFICATION_REQUIRED'), total: results.checks.length };
  delete results.requests;
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(results, null, 2));
  require('../tools/test-report.cjs');
  console.log(`\n${results.summary.PASS} PASS · ${results.summary.FAIL} FAIL · ${results.summary.SKIPPED} SKIPPED · ${results.summary.MANUAL_VERIFICATION_REQUIRED} MANUAL — report: tests/REPORT.md`);
  s.ws.close(); chrome.proc.kill();
  process.exitCode = results.summary.FAIL ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(2); });
