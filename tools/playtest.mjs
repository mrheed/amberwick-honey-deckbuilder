// Plays the real game in headless Chromium with keyboard and mouse events (no shortcuts into the
// rules), screen by screen, and reports any page error. Usage: node tools/playtest.mjs <chrome> [steps]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const steps = Number(process.argv[3] ?? 400);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(root, 'game', path === '/' ? 'index.html' : path);
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(8392, r));
const proc = spawn(process.argv[2], ['--headless=new', '--remote-debugging-port=9334', '--no-sandbox', '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let i = 0; i < 60 && !wsUrl; i += 1) {
  await new Promise((r) => setTimeout(r, 250));
  try { const list = await (await fetch('http://127.0.0.1:9334/json/list')).json(); wsUrl = list.find((p) => p.type === 'page')?.webSocketDebuggerUrl; } catch {}
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(m.params.exceptionDetails).slice(0, 900));
});
const send = (method, params = {}) => new Promise((r) => { id += 1; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.result?.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const key = async (k) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, text: k.length === 1 ? k : undefined }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k }); await sleep(60); };
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(30); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await sleep(40); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); await sleep(80); };
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8392/index.html' });
await sleep(1500);
await click(640, 712);
if (process.argv[4] === 'rooms') {
  // Visit each room screen directly and click through its controls.
  await evalJs('window.amberwick.run.pollen = 999; window.amberwick.go("shop", {}); 1');
  await sleep(300);
  for (const [x, y] of [[165, 290], [337, 290], [245, 520], [880, 520]]) await click(x, y);
  await sleep(300);
  await click(640 - 3 * 160 + 60, 200);
  await key('Escape');
  await evalJs('window.amberwick.go("rest", {}); 1'); await sleep(200);
  await click(850, 663); await sleep(300); await click(640 - 3 * 160 + 60, 200); await sleep(200); await key('Enter');
  await evalJs('window.amberwick.go("event", {}); 1'); await sleep(200); await key('2'); await key('Enter');
  await evalJs('window.amberwick.go("treasure", {}); 1'); await sleep(200); await key('Enter');
  await key('m'); await sleep(200); await key('Escape'); await key('d'); await sleep(200); await key('Escape');
  console.log('rooms state', await evalJs('JSON.stringify({ screen: window.amberwick.current.name, deck: window.amberwick.run.deck.length, ups: window.amberwick.run.stats.upgrades, removed: window.amberwick.run.stats.removed, pollen: window.amberwick.run.pollen, charms: window.amberwick.run.charms.length })'));
  console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page errors');
  ws.close(); proc.kill(); server.close();
  process.exit(0);
}
const seen = {};
let floors = 0;
for (let i = 0; i < steps; i += 1) {
  const st = await evalJs(`(() => { const a = window.amberwick; const s = a.current; const c = s.c; return JSON.stringify({ name: s.name, overlay: a.overlay, floor: a.run ? a.run.stats.floors : 0, phase: c ? c.phase : null, busy: c ? !!s.enemySteps : false, result: c ? c.result : null, hand: c ? c.piles.hand.map((x) => { const p = s.layout.get(x.uid); return p ? [Math.round(p.x), Math.round(p.y)] : null; }) : [], foes: c ? c.enemies.filter((e) => e.alive).map((e) => { const p = s.enemyPos(e); return [Math.round(p.x), Math.round(p.y - 60)]; }) : [] }); })()`);
  const s = JSON.parse(st);
  seen[s.name] = (seen[s.name] ?? 0) + 1;
  floors = Math.max(floors, s.floor);
  if (s.overlay) { await key('Escape'); continue; }
  if (process.argv[4] === 'tough' && s.name === 'map') await evalJs('window.amberwick.run.maxHp = 9999; window.amberwick.run.hp = 9999; window.amberwick.run.pollen = 999; 1');
  if (s.name === 'map') { if (i % 7 === 0) await key('d'); else await key('1'); }
  else if (s.name === 'combat') {
    if (s.result || s.busy || s.phase !== 'player') { await sleep(250); continue; }
    if (i % 3 === 0 && s.hand.length && s.hand[0]) {
      const [x, y] = s.hand[s.hand.length - 1];
      await click(x, y - 40);
      if (s.foes.length) await click(s.foes[0][0], s.foes[0][1]);
    } else if (i % 3 === 1) { await key('1'); await key('Enter'); }
    else await key('e');
  } else if (s.name === 'reward') { await key('2'); await key('Enter'); }
  else if (s.name === 'shop') { await click(165, 290); await key('Escape'); }
  else if (s.name === 'rest') { await key(i % 2 ? '1' : '2'); await key('Escape'); await key('1'); await key('Enter'); }
  else if (s.name === 'event') { await key('1'); await key('Enter'); }
  else if (s.name === 'end') { console.log('reached end screen'); await sleep(800); await key('x'); }
  else { await key('Enter'); }
  if (errors.length) break;
}
const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
writeFileSync('/tmp/playtest.jpg', Buffer.from(shot.result.data, 'base64'));
console.log('screens seen', JSON.stringify(seen), 'max floor', floors);
console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page errors');
ws.close(); proc.kill(); server.close();
