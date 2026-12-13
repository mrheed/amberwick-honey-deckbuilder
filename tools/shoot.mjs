// Takes the game's screenshots: serves game/ on a local port, opens each scene from shots.json
// (game/index.html?shot=...) in headless Chromium at 1280x800, waits for the scene to say it is
// ready, and saves a JPEG under 256 KiB. Usage: node tools/shoot.mjs <chrome path> [outDir] [only]
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome = process.argv[2];
const outDir = process.argv[3] ?? join(root, 'screenshots');
const only = process.argv[4] ?? null;
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(root, 'game', path === '/' ? 'index.html' : path);
  if (!file.startsWith(join(root, 'game')) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(8391, r));

const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=9333', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1280,800', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let i = 0; i < 60 && !wsUrl; i += 1) {
  await new Promise((r) => setTimeout(r, 250));
  try {
    const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
    const page = list.find((p) => p.type === 'page');
    if (page) wsUrl = page.webSocketDebuggerUrl;
  } catch {}
}
if (!wsUrl) throw new Error('chrome did not start');
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
const consoleLines = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Runtime.exceptionThrown') consoleLines.push(JSON.stringify(msg.params).slice(0, 600));
});
const send = (method, params = {}) => new Promise((r) => {
  id += 1;
  pending.set(id, r);
  ws.send(JSON.stringify({ id, method, params }));
});
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
mkdirSync(outDir, { recursive: true });
for (const shot of shots) {
  if (only && !shot.name.includes(only)) continue;
  await send('Page.navigate', { url: `http://127.0.0.1:8391/index.html${shot.query}` });
  let ready = false;
  for (let i = 0; i < 80 && !ready; i += 1) {
    await new Promise((r) => setTimeout(r, 150));
    const res = await send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
    ready = res.result?.result?.value === true;
  }
  await new Promise((r) => setTimeout(r, 200));
  let quality = 92;
  let data = null;
  while (quality >= 50) {
    const res = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 } });
    data = Buffer.from(res.result.data, 'base64');
    if (data.length <= 250 * 1024) break;
    quality -= 4;
  }
  writeFileSync(join(outDir, shot.name), data);
  console.log(`${shot.name} ready=${ready} q=${quality} ${data.length} bytes`);
}
if (consoleLines.length) console.log(consoleLines.slice(0, 20).join('\n'));
ws.close();
proc.kill();
server.close();
