// WebSocket mínimo (RFC 6455) sobre o http do Node, para o jogo rodar sem instalar pacotes.
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_MENSAGEM = 256 * 1024; // o mesmo limite do Supabase no plano grátis
const MAX_ATRASO = 512 * 1024;

export class Conexao extends EventEmitter {
  #buf = Buffer.alloc(0);
  #partes = [];
  #tamanho = 0;
  aberta = true;
  viva = true;

  constructor(socket, sobra) {
    super();
    this.socket = socket;
    socket.setNoDelay(true);
    socket.setTimeout(0);
    socket.on('data', (d) => this.#ler(d));
    socket.on('error', () => this.#encerrar());
    socket.on('close', () => this.#encerrar());
    socket.on('end', () => socket.end());
    if (sobra?.length) queueMicrotask(() => this.#ler(sobra));
  }

  enviar(texto) {
    if (!this.aberta) return;
    // Quem não consegue acompanhar é desconectado; o navegador volta sozinho.
    if (this.socket.writableLength > MAX_ATRASO) return this.socket.destroy();
    this.#quadro(0x1, Buffer.from(texto));
  }
  ping() { if (this.aberta) this.#quadro(0x9, Buffer.alloc(0)); }
  fechar(codigo = 1000) {
    if (!this.aberta) return;
    const b = Buffer.alloc(2);
    b.writeUInt16BE(codigo);
    this.#quadro(0x8, b);
    this.socket.end();
    this.#encerrar();
  }

  #quadro(op, dados) {
    const n = dados.length;
    let topo;
    if (n < 126) topo = Buffer.from([0x80 | op, n]);
    else if (n < 65536) { topo = Buffer.alloc(4); topo[0] = 0x80 | op; topo[1] = 126; topo.writeUInt16BE(n, 2); }
    else { topo = Buffer.alloc(10); topo[0] = 0x80 | op; topo[1] = 127; topo.writeBigUInt64BE(BigInt(n), 2); }
    this.socket.write(Buffer.concat([topo, dados]));
  }

  #encerrar() {
    if (!this.aberta) return;
    this.aberta = false;
    this.emit('fechou');
  }

  #ler(pedaco) {
    if (!this.aberta) return;
    this.#buf = this.#buf.length ? Buffer.concat([this.#buf, pedaco]) : pedaco;
    while (this.aberta && this.#buf.length >= 2) {
      const b = this.#buf;
      const fim = b[0] & 0x80, op = b[0] & 0x0f;
      let n = b[1] & 0x7f, i = 2;
      if (b[0] & 0x70 || !(b[1] & 0x80)) return this.fechar(1002);
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); i = 4; }
      else if (n === 127) { if (b.length < 10) return; n = Number(b.readBigUInt64BE(2)); i = 10; }
      if (n + this.#tamanho > MAX_MENSAGEM) return this.fechar(1009);
      if (b.length < i + 4 + n) return;
      const masc = b.subarray(i, i + 4);
      const dados = Buffer.from(b.subarray(i + 4, i + 4 + n));
      for (let k = 0; k < n; k++) dados[k] ^= masc[k & 3];
      this.#buf = b.subarray(i + 4 + n);

      if (op === 0x8) return this.fechar(1000);
      if (op === 0x9) { this.#quadro(0xa, dados); continue; }
      if (op === 0xa) { this.viva = true; continue; }
      if (op !== 0x0 && op !== 0x1) return this.fechar(1003);
      this.#partes.push(dados);
      this.#tamanho += n;
      if (!fim) continue;
      const texto = Buffer.concat(this.#partes).toString('utf8');
      this.#partes = [];
      this.#tamanho = 0;
      this.viva = true;
      this.emit('mensagem', texto);
    }
  }
}

export function aceitar(req, socket, sobra) {
  const chave = req.headers['sec-websocket-key'];
  if (req.headers.upgrade?.toLowerCase() !== 'websocket' || !chave || req.headers['sec-websocket-version'] !== '13') {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    return null;
  }
  const aceite = createHash('sha1').update(chave + GUID).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${aceite}\r\n\r\n`);
  return new Conexao(socket, sobra);
}
