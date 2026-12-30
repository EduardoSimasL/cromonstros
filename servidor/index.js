// Servidor só para o próprio computador e o mesmo Wi-Fi. Publicado, o jogo é a pasta docs/ e o Supabase.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { aceitar } from './ws.js';
import { atender } from './repasse.js';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const BASE = join(RAIZ, 'docs');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };

const ipLocal = () => Object.values(networkInterfaces()).flat().find((i) => i.family === 'IPv4' && !i.internal)?.address;

export function criarServidor() {
  const conexoes = new Set();
  const servidor = createServer(async (req, res) => {
    try {
      const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (caminho === '/rede') {
        const ip = ipLocal();
        res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
        return res.end(JSON.stringify({ endereco: ip ? `http://${ip}:${servidor.address().port}` : null }));
      }
      const arquivo = normalize(join(BASE, caminho === '/' ? 'index.html' : caminho));
      if (!arquivo.startsWith(BASE + sep) || !MIME[extname(arquivo)]) throw 404;
      const corpo = await readFile(arquivo);
      res.writeHead(200, { 'content-type': `${MIME[extname(arquivo)]}; charset=utf-8`, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' });
      res.end(corpo);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Não encontrado');
    }
  });

  servidor.on('upgrade', (req, socket, sobra) => {
    socket.on('error', () => socket.destroy());
    const con = aceitar(req, socket, sobra);
    if (!con) return;
    conexoes.add(con);
    con.on('fechou', () => conexoes.delete(con));
    atender(con);
  });

  const ronda = setInterval(() => {
    for (const c of conexoes) {
      if (!c.viva) { c.socket.destroy(); continue; }
      c.viva = false;
      c.ping();
    }
  }, 15_000);
  servidor.on('close', () => { clearInterval(ronda); });
  return servidor;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const porta = Number(process.env.PORT ?? 3000);
  criarServidor().listen(porta, () => {
    console.log(`Cromonstros no ar\n  neste computador: http://localhost:${porta}`);
    const ip = ipLocal();
    if (ip) console.log(`  na mesma rede:    http://${ip}:${porta}`);
  });
}
