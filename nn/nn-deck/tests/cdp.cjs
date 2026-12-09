/* Minimal Chrome DevTools Protocol client (Node 22+: global WebSocket and fetch). No dependencies. */
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch(port = 9333) {
  if (!CHROME) throw new Error('Chrome not found; set CHROME=/path/to/chrome');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nn-deck-chrome-'));
  const proc = spawn(CHROME, [`--remote-debugging-port=${port}`, '--headless=new', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check',
    '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--disable-popup-blocking', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const page = list.find((t) => t.type === 'page'); if (page) return { proc, dir, url: page.webSocketDebuggerUrl }; } catch (e) { /* not up yet */ }
    await sleep(100);
  }
  proc.kill(); throw new Error('Chrome did not start');
}

class Session {
  constructor(url) {
    this.ws = new WebSocket(url); this.id = 0; this.pending = new Map(); this.handlers = [];
    this.ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.pending.has(msg.id)) { const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id); if (msg.error) rej(new Error(msg.error.message)); else res(msg.result); }
      else this.handlers.forEach((h) => h(msg));
    };
  }
  open() { return new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; }); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((res, rej) => this.pending.set(id, { res, rej })); }
  on(fn) { this.handlers.push(fn); }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval failed: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async key(key, opts = {}) {
    const code = { ' ': 'Space', ArrowRight: 'ArrowRight', ArrowLeft: 'ArrowLeft', PageDown: 'PageDown', Enter: 'Enter', Escape: 'Escape' }[key] || (key.length === 1 ? (/\d/.test(key) ? 'Digit' + key : 'Key' + key.toUpperCase()) : key);
    const vk = { ArrowRight: 39, ArrowLeft: 37, PageDown: 34, Enter: 13, Escape: 27, Tab: 9, ' ': 32 }[key] || key.toUpperCase().charCodeAt(0);
    const base = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: opts.shift ? 8 : 0 };
    await this.send('Input.dispatchKeyEvent', Object.assign({ type: key.length === 1 ? 'keyDown' : 'rawKeyDown', text: key.length === 1 ? key : undefined }, base));
    await this.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, base));
  }
}
module.exports = { launch, Session, sleep, CHROME };
