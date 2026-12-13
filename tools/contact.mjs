// Renders a judge-style contact sheet of a screenshot folder: the cover fitted inside 768x480 and
// the other shots small beneath it, so readability at judge size can be checked by eye.
// Usage: node tools/contact.mjs <chrome> <shots dir> <out.jpg>
import { createServer } from 'node:http';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const [chrome, dir, out] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => /\.(jpg|png)$/.test(f)).sort();
const page = `<!doctype html><body style="margin:0;background:#fff"><canvas id=c width=768 height=650></canvas><script>
const files=${JSON.stringify(files)};const c=document.getElementById('c').getContext('2d');let n=0;
files.forEach((f,i)=>{const im=new Image();im.onload=()=>{if(i===0)c.drawImage(im,0,0,768,480);else c.drawImage(im,(i-1)*256,488,252,158);if(++n===files.length)window.done=true;};im.src='/img/'+f;});
</script></body>`;
const server = createServer((req, res) => {
  if (req.url.startsWith('/img/')) { res.writeHead(200, { 'content-type': 'image/jpeg' }); res.end(readFileSync(join(dir, decodeURIComponent(req.url.slice(5))))); return; }
  res.writeHead(200, { 'content-type': 'text/html' }); res.end(page);
});
await new Promise((r) => server.listen(8393, r));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=9335', '--no-sandbox', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let i = 0; i < 60 && !wsUrl; i += 1) { await new Promise((r) => setTimeout(r, 250)); try { wsUrl = (await (await fetch('http://127.0.0.1:9335/json/list')).json()).find((p) => p.type === 'page')?.webSocketDebuggerUrl; } catch {} }
const ws = new WebSocket(wsUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { id += 1; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: 768, height: 650, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8393/' });
await new Promise((r) => setTimeout(r, 1500));
const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
ws.close(); proc.kill(); server.close();
