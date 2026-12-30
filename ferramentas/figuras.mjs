// Refaz docs/figuras a partir dos modelos 3D. Precisa do Chrome. Uso: npm run figuras [bicho...]
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const raiz = resolve(import.meta.dirname, '..'), destino = join(raiz, 'docs/figuras'), TIPOS = { '.html': 'text/html', '.js': 'text/javascript' };
const servidor = createServer(async (q, r) => {
  const f = resolve(raiz, `.${decodeURIComponent(new URL(q.url, 'http://x').pathname)}`);
  try { if (!f.startsWith(raiz + sep)) throw 0; const d = await readFile(f); r.writeHead(200, { 'content-type': TIPOS[extname(f)] ?? 'application/octet-stream' }).end(d); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${await mkdtemp(join(tmpdir(), 'figuras-'))}`, '--no-first-run', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const porta = new URL(await new Promise((ok) => chrome.stderr.on('data', (d) => { const m = /ws:\/\/\S+/.exec(d); if (m) ok(m[0]); }))).port;
const aba = await (await fetch(`http://127.0.0.1:${porta}/json/new?${encodeURIComponent(`http://127.0.0.1:${servidor.address().port}/ferramentas/figuras.html`)}`, { method: 'PUT' })).json();
const ws = new WebSocket(aba.webSocketDebuggerUrl), espera = new Map(); let n = 0;
await new Promise((ok) => { ws.onopen = ok; });
ws.onmessage = ({ data }) => { const m = JSON.parse(data); espera.get(m.id)?.(m.result); };
const js = async (expression) => { const r = await new Promise((ok) => { espera.set(++n, ok); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true } })); }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
try {
  await mkdir(destino, { recursive: true });
  let ids; while (!(ids = await js('window.ids'))) await new Promise((ok) => setTimeout(ok, 100));
  let total = 0;
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : ids) for (const [nome, url] of await js(`fotografar(['${id}'])`)) { const b = Buffer.from(url.split(',')[1], 'base64'); total += b.length; await writeFile(join(destino, `${nome}.webp`), b); }
  console.log(`figuras prontas: ${Math.round(total / 1024)} KB`);
} finally { chrome.kill(); servidor.close(); process.exit(0); }
