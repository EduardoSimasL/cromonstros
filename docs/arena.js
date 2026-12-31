// Arena plana, para aparelhos sem WebGL 2. Desenha a partida: interpola entre os retratos de quem comanda e solta os efeitos na hora certa.
import { MUNDO, BEIRA, CARTAS, IDS_CARTAS, TIPOS, MODOS, yTrilha } from './jogo/dados.js';
import { figura, icone } from './monstros.js';
import { tocar } from './som.js';

const ATRASO = 0.16;
// Na tela em pé o comprimento da arena é comprimido para caber; varia conforme a altura do celular.
const ACHATA_MIN = 0.64, ACHATA_MAX = 0.92;
const TINTA = '#211c3b';
const COMBOS = { choque: ['Choque!', '#f4b90a'], fogareu: ['Fogaréu!', '#ef5a2f'], congela: ['Congelou!', '#4fc6dc'] };

export class Arena {
  constructor(campo, { aviso }) {
    this.campo = campo; this.aviso = aviso;
    this.fila = []; this.vivos = new Map(); this.tiros = []; this.cacos = []; this.textos = []; this.raios = []; this.aneis = [];
    this.quadro = this.quadro.bind(this);
    new ResizeObserver(() => this.ajustar()).observe(campo.parentElement);
  }

  iniciar({ modo, time, estado, atraso = ATRASO }) {
    this.parar();
    // Quem recebe pela internet ganha menos retratos por segundo e precisa de mais folga.
    this.atraso = atraso;
    this.modo = modo; this.time = time;
    this.fila = []; this.vivos.clear(); this.mira = null;
    this.tiros = []; this.cacos = []; this.textos = []; this.raios = []; this.aneis = [];
    this.campo.innerHTML = '<svg class="fundo"></svg><canvas class="chao"></canvas><div class="proibido"></div><canvas class="ar"></canvas>';
    this.fundo = this.campo.querySelector('.fundo');
    this.ar = this.campo.querySelector('.ar');
    this.chao = this.campo.querySelector('.chao');
    this.nucleos = [0, 1].map((t) => this.#nucleo(t));
    this.dif = null;
    this.ajustar(true);
    this.receber(estado);
    this.antes = performance.now();
    this.roda = requestAnimationFrame(this.quadro);
  }
  parar() { cancelAnimationFrame(this.roda); this.roda = 0; }

  // ---------- medidas ----------
  ajustar(forcar) {
    if (!this.fundo) return;
    const { clientWidth: w, clientHeight: h } = this.campo.parentElement;
    if (!w || !h) return;
    const pe = w / h < 1.05;
    const achata = pe ? Math.min(ACHATA_MAX, Math.max(ACHATA_MIN, ((h - 8) / (w - 8)) * (MUNDO.A / MUNDO.L))) : 1;
    const virou = pe !== this.pe || Math.abs(achata - this.achata) > 0.002;
    this.achata = achata;
    this.W = pe ? MUNDO.A : MUNDO.L;
    this.H = pe ? MUNDO.L * achata : MUNDO.A;
    this.e = Math.min((w - (pe ? 8 : 16)) / this.W, (h - (pe ? 8 : 12)) / this.H);
    this.campo.style.width = `${this.W * this.e}px`;
    this.campo.style.height = `${this.H * this.e}px`;
    this.campo.style.setProperty('--e', this.e);
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of [this.ar, this.chao]) { c.width = this.W * this.e * dpr; c.height = this.H * this.e * dpr; }
    this.k = this.e * dpr;
    if (forcar || virou) { this.pe = pe; this.#pintarFundo(); }
    const limite = (MUNDO.limite / MUNDO.L) * 100;
    this.campo.querySelector('.proibido').style.inset = pe ? `0 0 ${limite}% 0` : `0 0 0 ${limite}%`;
    this.nucleos?.forEach((n, t) => {
      const [x, y] = this.proj(t ? MUNDO.L - MUNDO.coracaoX : MUNDO.coracaoX, MUNDO.coracaoY);
      const lado = 190 * this.e;
      n.el.style.cssText = `width:${lado}px;height:${lado}px;z-index:${Math.round(y)};transform:translate(${x * this.e - lado / 2}px,${y * this.e - lado * 0.56}px)`;
    });
  }
  proj(x, y) {
    const mx = this.time ? MUNDO.L - x : x;
    return this.pe ? [y, (MUNDO.L - mx) * this.achata] : [mx, y];
  }
  // Ponto da tela para o mundo; null se cair fora do campo.
  mundo(cx, cy) {
    const r = this.campo.getBoundingClientRect();
    const sx = (cx - r.left) / this.e, sy = (cy - r.top) / this.e;
    if (sx < 0 || sy < 0 || sx > this.W || sy > this.H) return null;
    const mx = this.pe ? MUNDO.L - sy / this.achata : sx, y = this.pe ? sx : sy;
    // Passou do meio ou da beira: vale o lugar permitido mais perto, que é onde o bicho nasce.
    const m = Math.max(BEIRA.x[0], Math.min(BEIRA.x[1], mx));
    return { x: this.time ? MUNDO.L - m : m, y: Math.max(BEIRA.y[0], Math.min(BEIRA.y[1], y)) };
  }

  // Marca no chão onde a carta vai cair. Devolve quanto a carta precisa subir para não tapar a marca; null fora do campo.
  mirar(cx, cy, idCarta) {
    const p = cx === undefined ? null : this.mundo(cx, cy);
    this.mira = p && { p: this.proj(p.x, p.y), cor: TIPOS[CARTAS[idCarta].tipos[0]].cor, r: 30 + CARTAS[idCarta].raio };
    return p ? 0 : null;
  }

  #pintarFundo() {
    const { W, H, pe } = this;
    const P = (mx, y) => (pe ? [y, (MUNDO.L - mx) * this.achata] : [mx, y]).map((v) => v.toFixed(1)).join(' ');
    const trilhas = Array.from({ length: MODOS[this.modo].trilhas }, (_, i) => {
      const pts = [];
      for (let x = MUNDO.coracaoX; x <= MUNDO.L - MUNDO.coracaoX; x += 34) pts.push(P(x, yTrilha(this.modo, i, x)));
      return `M${pts.join('L')}`;
    });
    const traco = (cor, w, extra = '') => trilhas.map((d) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`).join('');
    const tufo = 'M-16 0C-14 -10 -18 -16 -22 -20M-6 0C-6 -14 -6 -20 -4 -28M4 0C6 -12 12 -18 18 -20';
    const vaso = 'M-18 -24H18L13 6H-13ZM-22 -34H22V-24H-22ZM0 -34V-58M0 -50C-10 -50 -16 -58 -14 -66C-4 -66 0 -58 0 -50M0 -46C10 -46 16 -54 14 -62C4 -62 0 -54 0 -46';
    const bola = 'M-20 -18A20 20 0 1 0 20 -18A20 20 0 1 0 -20 -18M0 -28L10 -20L6 -8H-6L-10 -20ZM0 -28V-38M10 -20L19 -24M6 -8L12 0M-6 -8L-12 0M-10 -20L-19 -24';
    const flor = 'M0 0V-22M0 -22m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M0 -27C-6 -38 6 -38 0 -27M5 -22C16 -28 16 -16 5 -22M-5 -22C-16 -28 -16 -16 -5 -22';
    const meio = this.modo === 1;
    const enfeites = [
      [tufo, 250, 90], [tufo, 420, 690], [bola, 330, meio ? 380 : 262], [flor, 560, meio ? 330 : 520], [tufo, 640, meio ? 440 : 255], [vaso, 90, 160], [flor, 70, 640], [tufo, 700, 60], [tufo, 560, 720], [flor, 460, meio ? 430 : 500], [tufo, 160, 720],
    ];
    const lado = (dono) => enfeites.map(([d, x, y]) => {
      const p = P(dono ? MUNDO.L - x : x, y).split(' ');
      return `<path transform="translate(${p[0]} ${p[1]})" d="${d}" fill="none" stroke="${dono ? '#d97a60' : '#4fa390'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join('');
    const meia = pe ? [`0" y="${H / 2}" width="${W}" height="${H / 2}`, `0" y="0" width="${W}" height="${H / 2}`] : [`0" y="0" width="${W / 2}" height="${H}`, `${W / 2}" y="0" width="${W / 2}" height="${H}`];
    const vinco = pe ? `x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}"` : `y1="0" y2="${H}" x1="${W / 2}" x2="${W / 2}"`;
    const grampo = [0.2, 0.8].map((f) => pe
      ? `<path d="M${W * f - 24} ${H / 2}h48" />` : `<path d="M${W / 2} ${H * f - 24}v48" />`).join('');
    this.fundo.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.fundo.innerHTML = `
      <defs><linearGradient id="dobra" ${pe ? 'x1="0" x2="0" y1="0" y2="1"' : ''}><stop offset="0" stop-color="${TINTA}" stop-opacity="0"/><stop offset=".5" stop-color="${TINTA}" stop-opacity=".34"/><stop offset="1" stop-color="${TINTA}" stop-opacity="0"/></linearGradient></defs>
      <rect x="${meia[0]}" fill="#86cdbb"/><rect x="${meia[1]}" fill="#f7a58e"/>
      ${lado(0)}${lado(1)}
      ${traco('#ffffff', 92, 'opacity=".34"')}${traco('#ffffff', 5, 'stroke-dasharray="2 26" opacity=".95"')}
      ${pe ? `<rect x="0" y="${H / 2 - 26}" width="${W}" height="52" fill="url(#dobra)"/>` : `<rect x="${W / 2 - 26}" y="0" width="52" height="${H}" fill="url(#dobra)"/>`}
      <line ${vinco} stroke="${TINTA}" stroke-width="2.5" opacity=".5"/>
      <g stroke="#dfe6ea" stroke-width="8" stroke-linecap="round">${grampo}</g>`;
  }

  #nucleo(t) {
    const el = document.createElement('div');
    el.className = `nucleo ${t === this.time ? 'meu' : 'rival'}`;
    const raios = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-6 -58L0 -80L6 -58Z"/>`).join('');
    el.innerHTML = `<svg viewBox="-95 -106 190 190">
      <ellipse cx="0" cy="62" rx="62" ry="17" fill="${TINTA}" opacity=".25"/>
      <path d="M-46 40H46L56 66H-56Z" fill="${t === this.time ? '#1c8a74' : '#d9502f'}" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>
      <g class="bate">
        <path d="M0 48C-54 14 -58 -20 -44 -38C-30 -56 -8 -50 0 -30C8 -50 30 -56 44 -38C58 -20 54 14 0 48Z" fill="#ff5470" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-36 -16C-37 -28 -30 -36 -22 -36" fill="none" stroke="#ffc2cc" stroke-width="7" stroke-linecap="round"/>
        <path class="fenda" d="M4 -28L-8 -8L8 2L-6 18L2 34" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0"/></g>
      <g class="escudo" transform="translate(0 -4)"><g class="brilho" fill="var(--g)" stroke="${TINTA}" stroke-width="3">${raios}</g>
        <circle r="66" fill="var(--g)" opacity=".38"/><circle r="66" fill="none" stroke="${TINTA}" stroke-width="13"/><circle class="aro" r="66" fill="none" stroke="var(--g)" stroke-width="8" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90)"/>
        <path d="M-40 -34A54 54 0 0 1 -8 -52" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></g>
    </svg><div class="selo"></div>`;
    this.campo.append(el);
    return { el, aro: el.querySelector('.aro'), selo: el.querySelector('.selo'), fenda: el.querySelector('.fenda'), escudo: el.querySelector('.escudo') };
  }

  // ---------- dados ----------
  receber(s) {
    const agora = performance.now() / 1000;
    const d = s.k - agora;
    this.dif = this.dif === null ? d : Math.max(this.dif + (d - this.dif) * 0.05, d);
    s.mapa = new Map(s.m.map((m) => [m[0], m]));
    this.fila.push(s);
    if (this.fila.length > 40) this.fila.shift();
  }

  quadro(agora) {
    const dt = Math.min(0.05, (agora - this.antes) / 1000);
    this.antes = agora;
    const t = agora / 1000 + this.dif - this.atraso;
    while (this.fila.length > 1 && this.fila[1].k <= t) this.#aplicar(this.fila.shift());
    const a = this.fila[0], b = this.fila[1];
    if (a) {
      this.#aplicar(a);
      const f = b ? Math.min(1, Math.max(0, (t - a.k) / (b.k - a.k || 1))) : 1;
      this.#mover(a, b, f);
    }
    this.#efeitos(dt);
    this.roda = requestAnimationFrame(this.quadro);
  }

  #aplicar(s) {
    if (s.feito) return;
    s.feito = true;
    for (const m of s.m) this.vivos.has(m[0]) ? this.#atualizar(m) : this.#criar(m);
    for (const e of s.ev) this.#evento(e);
    for (const [id, v] of this.vivos) if (!s.mapa.has(id) && !v.caindo) this.#derrubar(id);
    s.c.forEach((c, t) => {
      const n = this.nucleos[t], tipo = c.p;
      n.el.classList.toggle('aberto', c.a > 0);
      if (n.tipo !== tipo) { n.tipo = tipo; n.el.style.setProperty('--g', TIPOS[tipo].cor); n.selo.innerHTML = icone(tipo); n.escudo.style.setProperty('--g', TIPOS[tipo].cor); }
      n.aro.setAttribute('stroke-dasharray', `${(c.e / c.xe) * 100} 100`);
      n.fenda.setAttribute('opacity', c.v < c.x * 0.5 ? 1 : 0);
      // cssText do ajuste apaga a cor; repõe sempre.
      n.el.style.setProperty('--g', TIPOS[tipo].cor);
    });
  }

  #criar(m) {
    const [id, ci, time] = m, idCarta = IDS_CARTAS[ci], c = CARTAS[idCarta];
    const el = document.createElement('div');
    el.className = `mon ${time === this.time ? 'meu' : 'rival'}${c.voa ? ' voa' : ''}`;
    el.innerHTML = `<div class="sombra"></div><div class="figura"><div class="vira${time === this.time ? '' : ' esq'}">${figura(idCarta)}</div></div>
      <div class="vida">${icone(c.tipos[0])}<div class="trilho"><i></i></div><div class="estados"></div></div>`;
    this.campo.append(el);
    const v = { el, idCarta, c, time, vira: el.querySelector('.vira'), barra: el.querySelector('.trilho i'), estados: el.querySelector('.estados'), forma: 0, est: -1, x: m[3], y: m[4], w: 150 * (c.raio / 30) ** 0.6 };
    this.vivos.set(id, v);
    this.#atualizar(m);
  }

  #atualizar(m) {
    const v = this.vivos.get(m[0]);
    if (v.vida !== m[5]) { v.vida = m[5]; v.barra.style.transform = `scaleX(${m[5] / 100})`; }
    if (v.forma !== m[6]) { v.forma = m[6]; v.vira.innerHTML = figura(v.idCarta, m[6]); }
    if (v.est !== m[7]) {
      v.est = m[7];
      const s = m[7], cl = v.el.classList;
      cl.toggle('entra', !!(s & 1)); cl.toggle('rola', !!(s & 2)); cl.toggle('cava', !!(s & 4)); cl.toggle('cavando', !!(s & 4));
      cl.toggle('parado', !!(s & (64 | 256))); cl.toggle('gelado', !!(s & 32));
      v.estados.innerHTML = (s & 8 ? icone('agua') : '') + (s & 16 ? icone('fogo') : '') + (s & 32 ? icone('gelo') : '') + (s & 128 ? icone('veneno') : '') + (s & 256 ? icone('psiquico') : '') + (s & 512 ? icone('fada') : '');
    }
  }

  #derrubar(id) {
    const v = this.vivos.get(id);
    v.caindo = true;
    v.el.classList.add('cai');
    this.#estilhacos(v.x, v.y, TIPOS[v.c.tipos[0]].cor, 9);
    setTimeout(() => { v.el.remove(); this.vivos.delete(id); }, 380);
  }

  #mover(a, b, f) {
    for (const [id, v] of this.vivos) {
      const p = a.mapa.get(id), q = b?.mapa.get(id) ?? p;
      if (!p || v.caindo) continue;
      const x = p[3] + (q[3] - p[3]) * f, y = p[4] + (q[4] - p[4]) * f;
      v.x = x; v.y = y;
      const anda = b ? Math.hypot(q[3] - p[3], q[4] - p[4]) > 1.2 : v.anda;
      if (anda !== v.anda) { v.anda = anda; v.el.classList.toggle('anda', anda); }
      const [sx, sy] = this.proj(x, y);
      const w = v.w * [1, 1.14, 1.3][v.forma] * (this.pe ? 1.24 : 1) * this.e, h = w * (160 / 172);
      if (v.larg !== w) { v.larg = w; v.el.style.width = `${w}px`; v.el.style.height = `${h}px`; }
      v.el.style.transform = `translate3d(${(sx * this.e - w / 2).toFixed(1)}px,${(sy * this.e - h * 0.88).toFixed(1)}px,0)`;
      const z = Math.round(sy + (v.c.voa ? 900 : 0));
      if (z !== v.z) { v.z = z; v.el.style.zIndex = z; }
    }
  }

  // Posição atual na tela (em unidades do campo), na altura do corpo.
  #alvo(id) {
    if (id < 0) { const t = -1 - id; const [x, y] = this.proj(t ? MUNDO.L - MUNDO.coracaoX : MUNDO.coracaoX, MUNDO.coracaoY); return [x, y - 14]; }
    const v = this.vivos.get(id);
    if (!v) return null;
    const [x, y] = this.proj(v.x, v.y);
    return [x, y - v.w * (v.c.voa ? 0.68 : 0.36)];
  }
  #reanimar(el, classe, ms) {
    el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe);
    setTimeout(() => el.classList.remove(classe), ms);
  }

  #evento(e) {
    if (e.e === 'golpe') {
      const v = this.vivos.get(e.de), de = this.#alvo(e.de);
      if (v) this.#reanimar(v.el, 'ataca', 310);
      if (de && e.l) this.tiros.push({ x: de[0], y: de[1], para: e.para, v: e.v, t: 0, cor: TIPOS[e.p].cor, grande: e.de < 0 });
    } else if (e.e === 'dano') {
      const p = this.#alvo(e.id);
      if (!p) return;
      const alvo = e.id < 0 ? this.nucleos[-1 - e.id].el : this.vivos.get(e.id).el;
      if (e.m > 0) this.#reanimar(alvo, 'apanha', 180);
      tocar(e.m > 1 ? 'forte' : 'golpe');
      if (e.m === 0) this.#texto(p, 'sem efeito', 24, '#fff');
      else if (e.m > 1) this.#texto(p, `${e.d}`, 42, '#ffcf33');
      else if (e.d >= 8) this.#texto(p, `${e.d}`, e.m < 1 ? 22 : 29, e.m < 1 ? '#cfd8e2' : '#fff');
    } else if (e.e === 'evoluiu') {
      const v = this.vivos.get(e.id), p = this.#alvo(e.id);
      if (!v || !p) return;
      this.#reanimar(v.el, 'evolui', 620);
      this.aneis.push({ x: p[0], y: p[1], t: 0, cor: '#fff', r: 90 });
      // Só o próprio time ganha letreiro, para não cobrir a luta.
      if (v.time === this.time) { this.#texto([p[0], p[1] - 40], e.f === 2 ? 'Forma final!' : 'Evoluiu!', 25, '#ffcf33'); tocar('evolui'); }
    } else if (e.e === 'colou') {
      const [x, y] = this.proj(e.x, e.y);
      this.aneis.push({ x, y, t: 0, cor: TIPOS[CARTAS[e.c].tipos[0]].cor, r: 80, chao: true });
      tocar('cola');
    } else if (e.e === 'impacto') {
      const [x, y] = this.proj(e.x, e.y);
      this.aneis.push({ x, y, t: 0, cor: '#fff', r: 100, chao: true });
      this.#estilhacos(e.x, e.y, TIPOS[CARTAS[e.c].tipos[0]].cor, 14);
      tocar('forte');
    } else if (e.e === 'cura') {
      const [x, y] = this.proj(e.x, e.y);
      this.aneis.push({ x, y, t: 0, cor: '#efe6ff', r: 170, chao: true });
    } else if (e.e === 'vento') {
      const [x, y] = this.proj(e.x, e.y);
      this.aneis.push({ x, y, t: 0, cor: '#dff6ff', r: 110, chao: true });
    } else if (e.e === 'roubou') {
      if (e.t === this.time) { this.#texto(this.proj(e.x, e.y), '+1 moeda', 26, '#ffcf33'); tocar('evolui'); }
    } else if (e.e === 'raio') {
      this.raios.push({ ids: e.ids, t: 0 });
    } else if (e.e === 'combo') {
      const [x, y] = this.proj(e.x, e.y), [txt, cor] = COMBOS[e.n];
      this.aneis.push({ x, y, t: 0, cor, r: 120 });
      this.#texto([x, y - 70], txt, 40, cor);
      this.#estilhacos(e.x, e.y, cor, 14);
      tocar('combo');
    } else if (e.e === 'escudoQuebrou') {
      const nosso = e.t === this.time;
      const [x, y] = this.#alvo(-1 - e.t);
      this.aneis.push({ x, y, t: 0, cor: '#fff', r: 190 }, { x, y, t: -0.12, cor: '#ffcf33', r: 240 });
      this.#estilhacos(e.t ? MUNDO.L - MUNDO.coracaoX : MUNDO.coracaoX, MUNDO.coracaoY, '#fff', 26);
      this.aviso(nosso ? 'Nosso escudo quebrou!' : 'Coração exposto: ataque!', !nosso);
      tocar('quebra'); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(nosso ? [60, 40, 60] : 40);
    } else if (e.e === 'prorrogacao') this.aviso('Prorrogação: quem ferir primeiro vence', true);
  }

  #texto(p, txt, tam, cor) {
    if (this.textos.length > 40) this.textos.shift();
    this.textos.push({ x: p[0] + (Math.random() - 0.5) * 34, y: p[1] - 20, txt, tam: tam * (this.pe ? 1.15 : 1), cor, t: 0 });
  }
  #estilhacos(mx, my, cor, n) {
    const [x, y] = this.proj(mx, my);
    for (let i = 0; i < n && this.cacos.length < 160; i++) {
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 190;
      this.cacos.push({ x, y: y - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, s: 6 + Math.random() * 9, g: a, cor: i % 3 ? cor : '#fff' });
    }
  }

  #efeitos(dt) {
    const g = this.ar.getContext('2d'), c = this.chao.getContext('2d');
    for (const q of [g, c]) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.ar.width, this.ar.height); q.setTransform(this.k, 0, 0, this.k, 0, 0); q.lineJoin = q.lineCap = 'round'; }

    if (this.mira) {
      const { p: [x, y], cor, r } = this.mira, pulso = 1 + Math.sin(performance.now() / 130) * 0.06;
      c.beginPath(); c.ellipse(x, y, r * pulso, r * pulso * 0.6, 0, 0, 7);
      c.fillStyle = cor; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1;
      c.strokeStyle = TINTA; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    }
    this.aneis = this.aneis.filter((a) => (a.t += dt) < 0.5);
    for (const a of this.aneis) {
      if (a.t < 0) continue;
      const f = a.t / 0.5, q = a.chao ? c : g;
      q.globalAlpha = 1 - f; q.strokeStyle = a.cor; q.lineWidth = 12 * (1 - f) + 2;
      q.beginPath(); q.ellipse(a.x, a.y, a.r * f ** 0.5, a.r * f ** 0.5 * (a.chao ? 0.6 : 1), 0, 0, 7); q.stroke();
    }
    g.globalAlpha = c.globalAlpha = 1;

    this.tiros = this.tiros.filter((t) => {
      t.t += dt;
      const p = this.#alvo(t.para) ?? t.fim;
      if (!p || t.t >= t.v) return false;
      t.fim = p;
      const f = t.t / t.v, x = t.x + (p[0] - t.x) * f, y = t.y + (p[1] - t.y) * f - Math.sin(f * Math.PI) * 34;
      const r = t.grande ? 13 : 10, dx = p[0] - t.x, dy = p[1] - t.y, n = Math.hypot(dx, dy) || 1;
      g.strokeStyle = t.cor; g.globalAlpha = 0.45; g.lineWidth = r * 1.3;
      g.beginPath(); g.moveTo(x - (dx / n) * 30, y - (dy / n) * 30); g.lineTo(x, y); g.stroke();
      g.globalAlpha = 1; g.fillStyle = t.cor; g.strokeStyle = TINTA; g.lineWidth = 4;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, y - 3, r * 0.35, 0, 7); g.fill();
      return true;
    });

    this.raios = this.raios.filter((r) => (r.t += dt) < 0.22);
    for (const r of this.raios) {
      const pts = r.ids.map((i) => this.#alvo(i)).filter(Boolean);
      for (const [cor, w] of [[TINTA, 11], ['#ffe14d', 6]]) {
        g.strokeStyle = cor; g.lineWidth = w; g.beginPath();
        pts.forEach((p, i) => {
          if (!i) return g.moveTo(...p);
          const o = pts[i - 1];
          for (let k = 1; k < 5; k++) { const z = ((k * 37 + Math.floor(r.t * 30) * 53) % 40) - 20; g.lineTo(o[0] + ((p[0] - o[0]) * k) / 5 + z * 0.5, o[1] + ((p[1] - o[1]) * k) / 5 + z); }
          g.lineTo(...p);
        });
        g.stroke();
      }
    }

    this.cacos = this.cacos.filter((p) => (p.t += dt) < 0.6);
    for (const p of this.cacos) {
      p.vy += 560 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += dt * 9;
      g.save(); g.translate(p.x, p.y); g.rotate(p.g); g.globalAlpha = 1 - p.t / 0.6; g.fillStyle = p.cor; g.strokeStyle = TINTA; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(-p.s, -p.s * 0.6); g.lineTo(p.s, 0); g.lineTo(-p.s * 0.4, p.s); g.closePath(); g.fill(); g.stroke(); g.restore();
    }

    this.textos = this.textos.filter((t) => (t.t += dt) < 0.8);
    g.textAlign = 'center';
    for (const t of this.textos) {
      const f = t.t / 0.8, s = f < 0.12 ? 0.6 + f * 5 : 1.2 - Math.min(0.2, (f - 0.12) * 2);
      g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1;
      g.font = `400 ${t.tam * s}px "Bowlby One", "Arial Black", sans-serif`;
      g.strokeStyle = TINTA; g.lineWidth = t.tam * 0.24; g.fillStyle = t.cor;
      g.strokeText(t.txt, t.x, t.y - f * 46); g.fillText(t.txt, t.x, t.y - f * 46);
    }
    g.globalAlpha = 1;
  }
}
