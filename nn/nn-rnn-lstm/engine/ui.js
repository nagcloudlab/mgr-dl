/* ===========================================================
   Deck engine — interactive components (UI). Each takes the slide ctx,
   so listeners and timers are removed automatically when the slide unmounts.
   UI.controls   slider + exact number field, validated, values kept in ctx.state
   UI.choice     a row of toggle buttons (scenarios: "normal", "incident", "fixed")
   UI.player     step through a sequence (Reset · ‹ · Play · ›)
   UI.stream     type text out token by token (streaming, TTFT demos)
   =========================================================== */
(function () {
  'use strict';
  const UI = window.UI = {};
  const round = (v, d) => { const k = Math.pow(10, d); return Math.round(v * k) / k; };
  const strip = (s) => String(s).replace(/<[^>]+>/g, '');

  /** params: [{ key, name, unit, min, max, step, value, kind (data|ai|ctl|fail|ok), decimals }]
      onChange(values, changedKey). Returns { values, set, reset }. */
  UI.controls = function (host, params, ctx, onChange, opts = {}) {
    const st = ctx.state.values = ctx.state.values || {};
    const fields = {};
    params.forEach((p) => {
      if (st[p.key] == null) st[p.key] = p.value;
      const row = document.createElement('div');
      row.className = 'uctl';
      row.innerHTML = `<div class="name">${p.name}${p.unit ? `<span class="unit">(${p.unit})</span>` : ''}</div>
        <input type="number" step="${p.step}" min="${p.min}" max="${p.max}" aria-label="${strip(p.name)}">
        <input type="range" min="${p.min}" max="${p.max}" step="${p.step}" style="--c:var(--${p.kind || 'navy'})" aria-label="${strip(p.name)} slider">
        <div class="err"></div>`;
      host.appendChild(row);
      const num = row.querySelector('input[type=number]'), rng = row.querySelector('input[type=range]'), err = row.querySelector('.err');
      fields[p.key] = { p, num, rng, err };
      const commit = (v, from) => {
        st[p.key] = v;
        if (from !== 'num') num.value = round(v, p.decimals == null ? 2 : p.decimals);
        if (from !== 'rng') rng.value = v;
        num.classList.remove('invalid'); err.textContent = '';
        onChange(Object.assign({}, st), p.key);
      };
      ctx.on(rng, 'input', () => commit(+rng.value, 'rng'));
      ctx.on(num, 'input', () => {
        const v = parseFloat(String(num.value).replace(/,/g, ''));
        if (!Number.isFinite(v)) { num.classList.add('invalid'); err.textContent = 'Enter a number.'; return; }
        if (v < p.min || v > p.max) { num.classList.add('invalid'); err.textContent = `Use ${p.min} to ${p.max}.`; return; }
        commit(v, 'num');
      });
      ctx.on(num, 'blur', () => { if (num.classList.contains('invalid')) { num.value = st[p.key]; num.classList.remove('invalid'); err.textContent = ''; } });
      num.value = st[p.key]; rng.value = st[p.key];
    });
    const api = {
      values: () => Object.assign({}, st),
      set(k, v) { const f = fields[k]; st[k] = v; f.num.value = v; f.rng.value = v; onChange(api.values(), k); },
      reset() { params.forEach((p) => { st[p.key] = p.value; fields[p.key].num.value = p.value; fields[p.key].rng.value = p.value; }); onChange(api.values(), null); },
    };
    if (opts.resetButton) ctx.on(opts.resetButton, 'click', () => api.reset());
    onChange(api.values(), null);
    return api;
  };

  /** options: [{ key, label }]; onPick(key). The choice persists in ctx.state[stateKey]. */
  UI.choice = function (host, options, ctx, onPick, stateKey = 'choice') {
    host.classList.add('btns');
    host.innerHTML = options.map((o) => `<button class="btn" data-k="${o.key}">${o.label}</button>`).join('');
    const pick = (k) => { ctx.state[stateKey] = k; host.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); onPick(k); };
    host.querySelectorAll('button').forEach((b) => ctx.on(b, 'click', () => pick(b.dataset.k)));
    pick(ctx.state[stateKey] || options[0].key);
    return { pick };
  };

  /** n steps; render(k) draws the state after step k (0…n). Stops when the slide is left. */
  UI.player = function (host, n, ctx, render, o = {}) {
    host.innerHTML = `<div class="btns"><button class="btn" data-p="reset">Reset</button><button class="btn" data-p="prev">‹</button><button class="btn primary" data-p="play">Play</button><button class="btn" data-p="next">›</button><span class="mono muted" style="font-size:20px;margin-left:8px"></span></div>`;
    let k = ctx.state.k || 0, timer = null;
    const pos = host.querySelector('span'), playB = host.querySelector('[data-p=play]');
    const go = (v) => { k = Math.max(0, Math.min(n, v)); ctx.state.k = k; pos.textContent = `${k} / ${n}`; render(k); if (k >= n) stop(); };
    const stop = () => { if (timer) { ctx.clear(timer); timer = null; } playB.textContent = 'Play'; };
    const play = () => { if (timer) return stop(); if (k >= n) go(0); playB.textContent = 'Pause'; timer = ctx.every(o.ms || 900, () => go(k + 1)); };
    ctx.on(host, 'click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; const p = b.dataset.p; if (p !== 'play') stop(); ({ reset: () => go(0), prev: () => go(k - 1), next: () => go(k + 1), play })[p](); });
    ctx.onLeave(stop);
    go(k);
    return { go, stop };
  };

  /** Stream text into el token by token. o: { tokens: [...], ttft (ms), itl (ms), onToken(i), onDone() } — returns { stop } */
  UI.stream = function (el, ctx, o) {
    el.textContent = '';
    let i = 0, t = null;
    const startedAt = performance.now();
    const stop = () => { if (t) ctx.clear(t); t = null; };
    const emit = () => {
      if (i >= o.tokens.length) { stop(); o.onDone && o.onDone(performance.now() - startedAt); return; }
      el.textContent += o.tokens[i]; o.onToken && o.onToken(i, performance.now() - startedAt); i++;
    };
    t = ctx.after(o.ttft || 600, () => { emit(); t = ctx.every(o.itl || 60, emit); });
    ctx.onLeave(stop);
    return { stop };
  };
})();
