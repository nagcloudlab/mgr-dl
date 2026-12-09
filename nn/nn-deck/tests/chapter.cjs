/* Chapter-scoped check, for building chapters (several can run at once on different ports).
   Usage:  node tests/chapter.cjs c05,c06 [--port 9341]
   Runs, for the named chapters only:
     - the per-state audit (tests/audit.js) on every reveal state and every step-player frame, at five window sizes
     - every calculator control: default in range, slider = field, min/max accepted, invalid rejected with a message, no NaN, reset
     - KaTeX errors, console errors/warnings, offline requests
     - screenshots of every slide (final state) → tests/screenshots/chapters/<id>.png
     - a production print of these chapters (page count = slide count)
   Exit code 1 on any failure. The full gate is still `node tests/browser.cjs`.            */
const fs = require('fs'), path = require('path');
const { launch, Session, sleep } = require('./cdp.cjs');
const args = process.argv.slice(2);
const chapters = (args.find((a) => !a.startsWith('--')) || '').split(',').filter(Boolean);
const port = +(args[args.indexOf('--port') + 1] || 0) || 9340 + Math.floor(Math.random() * 50);
if (!chapters.length) { console.error('usage: node tests/chapter.cjs c05,c06 [--port N]'); process.exit(2); }
const ROOT = path.join(__dirname, '..'), URL = 'file://' + path.join(ROOT, 'index.html');
const SHOTS = path.join(__dirname, 'screenshots', 'chapters'); fs.mkdirSync(SHOTS, { recursive: true });
const AUDIT = fs.readFileSync(path.join(__dirname, 'audit.js'), 'utf8');
const VIEWPORTS = [[1920, 1080], [1280, 720], [1440, 900], [1024, 768], [2560, 1080]];
const fails = []; let passes = 0;
const check = (name, ok, detail) => { if (ok) { passes++; console.log('✔ ' + name); } else { fails.push(name); console.log('✖ ' + name + (detail ? '  — ' + String(detail).slice(0, 1500) : '')); } };

(async () => {
  const chrome = await launch(port);
  const s = new Session(chrome.url); await s.open();
  const errors = [], requests = [];
  await s.send('Runtime.enable'); await s.send('Log.enable'); await s.send('Page.enable'); await s.send('Network.enable');
  s.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) errors.push(`console.${m.params.type}: ` + m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url);
  });
  const q = '?chapter=' + chapters.join(',');
  const load = async (query, hash = '') => {
    if (!/[?&]read/.test(query)) query += (query.includes('?') ? '&' : '?') + 'read=0';   // reading mode is checked separately
    await s.send('Page.navigate', { url: URL + query + hash });
    for (let i = 0; i < 200; i++) {
      await sleep(50);
      try { if (await s.eval(`document.readyState==='complete' && !!window.Deck && (!!document.querySelector('.slide.active') || document.documentElement.classList.contains('print'))`)) { await s.eval('document.fonts.ready.then(()=>true)'); await s.eval(AUDIT); return; } } catch (e) { /* navigating */ }
    }
    throw new Error('deck did not load (check the console errors above): ' + query);
  };
  const viewport = (w, h) => s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const players = () => s.eval(`[...document.querySelectorAll('.slide.active .player')].map(p=>{const m=/(\\d+)\\s*\\/\\s*(\\d+)/.exec(p.querySelector('.pos').textContent);return m?{k:+m[1],n:+m[2]}:null}).filter(Boolean)`);
  const playerStep = (i, a) => s.eval(`(()=>{const p=document.querySelectorAll('.slide.active .player')[${i}];const b=p.querySelector('[data-p=${a}]');if(b&&!b.disabled){b.click();return true}return false})()`);

  await viewport(1920, 1080); await load(q);
  const ids = await s.eval('Deck.slides.map(x=>x.id)');
  const missing = chapters.filter((c) => !ids.some((id) => id.startsWith(c + '-')));
  check(`chapters registered: ${chapters.join(', ')} (${ids.length} slides)`, !missing.length && ids.length > 0, 'missing: ' + missing.join(', '));
  const meta = await s.eval(`Deck.slides.map(x=>({id:x.id,type:x.type,objective:!!x.objective,notes:!!x.notes}))`);
  const metaBad = meta.filter((m) => !m.type || !m.objective || !m.notes).map((m) => m.id);
  check('every slide has a type, an objective and speaker notes', !metaBad.length, metaBad.join(' '));
  // reading mode: every slide has learner-facing reading text, and the panel renders it (with maths) under the slide
  const noRead = await s.eval(`Deck.slides.filter((x)=>!(Array.isArray(x.read)?x.read.some(Boolean):x.read)).map((x)=>x.id)`);
  // a chapter that has reading text must have it on every slide (a chapter opts in with Deck.chapter({question})); single slides elsewhere may have it too
  const readCh = await s.eval(`Deck.chapters.filter((c)=>c.question).map((c)=>c.id)`);   // a chapter opts into reading mode by having a driving question
  const gaps = noRead.filter((id) => readCh.some((c) => id.startsWith(c + '-')));
  check(`reading text: complete in reading-mode chapters (${readCh.join(', ') || 'none'})`, !gaps.length, gaps.join(' '));
  await load(q.replace('read=0', '') + '&read=1');
  const rbad = [];
  for (const id of ids) {
    const r = await s.eval(`(async()=>{Deck.go(Deck.indexOf('${id}'),0);await new Promise((r)=>setTimeout(r,30));const p=document.getElementById('readpanel');const b=p.getBoundingClientRect(),st=document.getElementById('stage').getBoundingClientRect();
      return {shown:getComputedStyle(p).display!=='none',text:p.querySelector('.rp-t').textContent.trim().length,katex:p.querySelectorAll('.katex-error').length,overlap:st.bottom>b.top+1};})()`);
    const has = await s.eval(`(()=>{const x=Deck.slides[Deck.indexOf('${id}')];return !!(Array.isArray(x.read)?x.read.some(Boolean):x.read);})()`);
    if (!has) continue;
    if (!r.shown || !r.text || r.katex || r.overlap) rbad.push(`${id}: ${JSON.stringify(r)}`);
  }
  check('reading mode: the panel shows each slide\'s text below the canvas, no maths errors', !rbad.length, rbad.slice(0, 20).join('; '));
  await load(q);

  let states = 0, frames = 0;
  for (const [w, h] of VIEWPORTS) {
    await viewport(w, h); await load(q + '&t=' + w);
    const bad = [];
    for (let i = 0; i < ids.length; i++) {
      await s.eval(`Deck.go(${i},0)`);
      const ns = await s.eval('Deck.pos().nsteps');
      for (let st = 0; st <= ns; st++) { await s.eval(`Deck.go(${i},${st})`); await sleep(5); (await s.eval('__audit()')).forEach((x) => bad.push(`${ids[i]} step ${st}: ${x}`)); states++; }
      const ps = await players();
      for (let p = 0; p < ps.length; p++) {
        await playerStep(p, 'reset');
        for (let f = 0; f <= ps[p].n; f++) {
          (await s.eval('__audit()')).forEach((x) => bad.push(`${ids[i]} player ${p + 1} frame ${f}: ${x}`)); frames++;
          if (f < ps[p].n && !(await playerStep(p, 'next'))) { bad.push(`${ids[i]} player ${p + 1}: Next unavailable at ${f}/${ps[p].n}`); break; }
        }
        await playerStep(p, 'reset');
      }
    }
    check(`audit @${w}×${h}: every reveal state and player frame clean`, !bad.length, [...new Set(bad)].slice(0, 14).join('\n    '));
  }
  console.log(`  (${states} reveal states and ${frames} player frames audited across ${VIEWPORTS.length} window sizes)`);

  await viewport(1920, 1080); await load(q + '&t=ctl');
  const ctlFails = []; let nctl = 0;
  for (const id of ids) {
    await s.eval(`Deck.go(Deck.indexOf('${id}'),99)`);
    const ctls = await s.eval(`[...document.querySelectorAll('.slide.active .ctl')].map(c=>{const n=c.querySelector('input[type=number]'),r=c.querySelector('input[type=range]');return {label:n.getAttribute('aria-label'),min:+n.min,max:+n.max,step:+n.step,v:n.value,r:r&&r.value}})`);
    for (const c of ctls) {
      nctl++;
      const set = (v) => s.eval(`(()=>{const c=[...document.querySelectorAll('.slide.active .ctl')].find(x=>x.querySelector('input[type=number]').getAttribute('aria-label')===${JSON.stringify(c.label)});const n=c.querySelector('input[type=number]');n.value=${JSON.stringify(String(v))};n.dispatchEvent(new Event('input',{bubbles:true}));return [n.className,c.querySelector('.err').textContent,/NaN|Infinity|undefined/.test(document.querySelector('.slide.active .body').textContent)]})()`);
      if (!(+c.v >= c.min && +c.v <= c.max)) ctlFails.push(`${id}/${c.label}: default ${c.v} outside [${c.min},${c.max}]`);
      if (c.r != null && +c.r !== +c.v) ctlFails.push(`${id}/${c.label}: slider ${c.r} ≠ field ${c.v}`);
      for (const [v, bad] of [[c.min, false], [c.max, false], [c.v, false], [c.max + Math.max(1, c.step), true], [c.min - Math.max(1, c.step), true], ['abc', true], ['', true]]) {
        const before = errors.length;
        const [cls, msg, nan] = await set(v);
        if (bad !== cls.includes('invalid')) ctlFails.push(`${id}/${c.label}: ${JSON.stringify(v)} ${bad ? 'not rejected' : 'wrongly rejected'}`);
        if (bad && !msg) ctlFails.push(`${id}/${c.label}: no message for ${JSON.stringify(v)}`);
        if (!bad && nan) ctlFails.push(`${id}/${c.label}: NaN/Infinity/undefined shown at ${v}`);
        if (errors.length > before) ctlFails.push(`${id}/${c.label}: console error at ${v}: ${errors[errors.length - 1]}`);
      }
    }
    if (ctls.length) {
      await s.eval('Deck.resetSlide()');
      const after = await s.eval(`[...document.querySelectorAll('.slide.active .ctl input[type=number]')].map(n=>n.value)`);
      if (after.join() !== ctls.map((c) => c.v).join()) ctlFails.push(`${id}: reset gave ${after} not ${ctls.map((c) => c.v)}`);
    }
  }
  check(`${nctl} calculator controls: range, slider = field, min/max, invalid input, no NaN, reset`, !ctlFails.length, ctlFails.slice(0, 10).join('\n    '));

  for (const id of ids) {
    await s.eval(`Deck.go(Deck.indexOf('${id}'),99)`);
    const ps = await players();
    for (let p = 0; p < ps.length; p++) for (let f = 0; f < ps[p].n; f++) await playerStep(p, 'next');
    await sleep(380);
    const r = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, id + '.png'), Buffer.from(r.data, 'base64'));
  }
  console.log(`  screenshots: tests/screenshots/chapters/<id>.png (${ids.length})`);

  await load('?print&chapter=' + chapters.join(','));
  const pr = await s.eval(`({slides:document.querySelectorAll('.slide').length,katex:document.querySelectorAll('.katex-error').length})`);
  const pdf = await s.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  const pages = (Buffer.from(pdf.data, 'base64').toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  check(`print: ${pages} PDF pages for ${pr.slides} slides, no KaTeX errors`, pages === ids.length && pr.katex === 0, JSON.stringify(pr));

  const remote = requests.filter((u) => !/^(file|data|about|blob):/.test(u));
  check('offline: no remote requests', !remote.length, remote.slice(0, 3).join(' '));
  check('no console errors or warnings', !errors.length, errors.slice(0, 6).join('\n    '));
  console.log(`\n${passes} PASS · ${fails.length} FAIL`);
  s.ws.close(); chrome.proc.kill();
  process.exitCode = fails.length ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(2); });
