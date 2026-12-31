// A arena em 3D: interpola entre os retratos de quem comanda e solta os efeitos na hora certa.
import { MUNDO, BEIRA, CARTAS, IDS_CARTAS, TIPOS, MODOS } from '../jogo/dados.js';
import { imagemTipo } from '../monstros.js';
import { tocar } from '../som.js';
import { Motor, M } from './motor.js';
import { pose } from './pose.js';
import { linear } from './massa.js';
import { desenharChao } from './chao.js';
import { encomendar, montando, pronto } from './oficina.js';

const { sin, cos, abs, min, max, hypot, atan2, PI, random } = Math;
const ATRASO = 0.16, TINTA = '#211c3b', FOV = 0.42, INCLINA = 0.94;
const TIME = [linear('#1fc7a6'), linear('#ff5a36')], TAMANHO = { 1: 1.1, 2: 1.02, 3: 0.975 }, PORTE = [0.95, 1.3, 1.75];
const COMBOS = { choque: ['Choque!', '#f4b90a'], fogareu: ['Fogaréu!', '#ef5a2f'], congela: ['Congelou!', '#4fc6dc'] };
const PECAS = ['massinha', 'coracao0', 'base0', 'base1', 'bolha', 'bolinha', 'caco', 'monte', 'moeda', 'coracao1'];
// Bits do retrato: o que está acontecendo com cada bicho.
const E = { entra: 1, rola: 2, cava: 4, molhado: 8, queima: 16, lento: 32, parado: 64, veneno: 128, sono: 256, la: 512 };
const SINAIS = [[E.molhado, 'agua'], [E.queima, 'fogo'], [E.lento, 'gelo'], [E.veneno, 'veneno']];
// Quando o aparelho não dá conta, a imagem fica um pouco menos nítida em vez de travar.
const NIVEIS = [[2, 2048], [1.5, 1536], [1.2, 1024], [0.9, 1024]];
const corTipo = (t) => linear(TIPOS[t].cor), corCarta = (id) => corTipo(CARTAS[id].tipos[0]);
const fixo = (x, y, z, s = 1, g = 0) => [M.trs([x, y, z], [0, g, 0], [s, s, s])];
const virado = (a) => atan2(sin(a), cos(a));

/** Encomenda os modelos: primeiro o baralho de quem joga, depois o resto. */
export function prepararModelos(baralho, modo) {
  const outras = IDS_CARTAS.filter((c) => !baralho.includes(c)), f = (l, n) => l.map((c) => c + n);
  encomendar([...PECAS, `jardim${MODOS[modo].trilhas}`, ...f(baralho, 0), ...f(outras, 0), ...f(baralho, 1), ...f(outras, 1), ...f(baralho, 2), ...f(outras, 2)]);
}

export class Arena3D {
  constructor(campo, { aviso, naoDa }) {
    this.campo = campo; this.aviso = aviso; this.naoDa = naoDa; this.arrastado = 0; this.nivel = 0; this.vivos = new Map(); this.fila = [];
    this.tela = document.createElement('canvas'); this.ar = document.createElement('canvas'); this.ar.className = 'ar';
    this.#ligar();
    this.tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.motor = null; });
    this.tela.addEventListener('webglcontextrestored', () => { this.#ligar(); this.medida = ''; this.#pintarChao(); this.ajustar(); });
    this.quadro = this.quadro.bind(this);
    this.olheiro = new ResizeObserver(() => this.ajustar()); this.olheiro.observe(campo);
  }
  #ligar() { this.motor = new Motor(this.tela, { sombra: NIVEIS[this.nivel][1] }); this.gpu = new Map(); this.chao = null; this.jardim = null; }

  iniciar({ modo, time, estado, atraso = ATRASO }) {
    this.parar();
    // Quem recebe pela internet ganha menos retratos por segundo e precisa de mais folga.
    Object.assign(this, { modo, time, atraso, dif: null, fila: [], mira: null, tiros: [], cacos: [], textos: [], raios: [], aneis: [], relogio: 0, faixa: 0, ritmo: [], soma: 0, medida: '', jardim: null });
    this.vivos.clear(); this.campo.replaceChildren(this.tela, this.ar);
    encomendar([...PECAS, `jardim${MODOS[modo].trilhas}`], true);
    this.nucleos = [0, 1].map((t) => ({ t, tipo: null, aberto: 0, bolha: 1, dor: 0, vida: 1 }));
    this.#pintarChao(); this.ajustar(); this.receber(estado);
    this.antes = performance.now(); this.roda = requestAnimationFrame(this.quadro);
  }
  parar() { cancelAnimationFrame(this.roda); this.roda = 0; }
  /** Devolve a placa de vídeo: esta arena não será mais usada. */
  fechar() { this.parar(); this.olheiro.disconnect(); this.modo = 0; this.tela.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); }

  // ---------- modelos ----------
  // Modelo já na placa de vídeo; se ainda não foi montado, passa na frente da fila.
  #modelo(nome, parte) {
    const chave = parte ? `${nome}.${parte}` : nome; if (this.gpu.has(chave)) return this.gpu.get(chave);
    const p = pronto(nome); if (!p) { encomendar([nome], true); return null; }
    const m = this.motor.modelo(parte ? p[parte] : p); this.gpu.set(chave, m); return m;
  }
  // Forma nova ainda não montada: mostra a anterior no tamanho da nova. Nem ela: massinha da cor do tipo.
  #figura(v) {
    for (let f = v.forma; f >= 0; f--) { const m = this.#modelo(v.id + f); if (m) return { m, k: (m.escala * PORTE[v.forma]) / PORTE[f] }; }
    const m = this.#modelo('massinha'); return m && { m, k: PORTE[v.forma], tinta: corCarta(v.id) };
  }
  #pintarChao() {
    const img = new Image(), motor = this.motor, modo = this.modo;
    img.onload = () => { if (this.motor === motor && this.modo === modo) this.chao = motor.foto(img, this.chao ?? undefined); };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(desenharChao(modo))}`;
  }

  // ---------- câmera ----------
  ajustar() {
    const w = this.campo.clientWidth, h = this.campo.clientHeight; if (!w || !h || !this.motor || !this.modo) return;
    const dpr = min(NIVEIS[this.nivel][0], max(1, devicePixelRatio || 1) * (this.nivel > 2 ? 0.9 : 1)), medida = [w, h, dpr].join(); if (medida === this.medida) return;
    this.medida = medida; this.w = w; this.h = h; this.dprAr = min(2, devicePixelRatio || 1);
    this.tela.width = Math.round(w * dpr); this.tela.height = Math.round(h * dpr); this.ar.width = Math.round(w * this.dprAr); this.ar.height = Math.round(h * this.dprAr);
    // Celular em pé: o nosso lado embaixo. Tela deitada: o nosso lado à esquerda.
    this.pe = w / h < 1.05; this.volta = this.pe ? 0 : PI / 2; this.motor.virar(this.volta);
    const beiras = this.pe ? [[3.75, 0, 7.9], [-3.75, 0, 7.9], [3.75, 0, -7.9], [-3.75, 0, -7.9], [0, 2.1, -6.8]] : [[3.9, 0, 7.75], [3.9, 0, -7.75], [-3.6, 0, 7.75], [-3.6, 0, -7.75], [-2.4, 2.5, 6.8], [-2.4, 2.5, -6.8]];
    const P = M.perspectiva(FOV, w / h, 4, 90), fx = sin(this.volta), fz = cos(this.volta);
    let melhor = null;
    // Aproxima até o campo encostar nas bordas da tela, com a sobra dividida entre em cima e embaixo.
    for (let d = 14; d < 76 && !melhor; d += 0.4) for (let c = -2.5; c < 2.5; c += 0.05) {
      const frente = c + cos(INCLINA) * d, olho = [fx * frente, sin(INCLINA) * d, fz * frente], vp = M.vezes(P, M.olhar(olho, [fx * c, 0, fz * c]));
      const q = beiras.map((p) => M.ponto(vp, p)), ys = q.map((p) => p[1]), alto = max(...ys), baixo = min(...ys), sobra = abs(0.98 - alto - (baixo + 0.98));
      if (q.every((p) => abs(p[0]) < 1) && alto < 0.985 && baixo > -0.99 && (!melhor || sobra < melhor.sobra)) melhor = { vp, olho, sobra };
    }
    this.cam = melhor; this.volta3 = M.inversa(melhor.vp); this.motor.camera(melhor.vp, melhor.olho);
  }
  // Do mundo das regras para o espaço 3D: o próprio time fica sempre do lado de cá.
  lugar(x, y) { return [(y - MUNDO.coracaoY) / 100, (MUNDO.L / 2 - (this.time ? MUNDO.L - x : x)) / 100]; }
  #nucleoEm(t) { return this.lugar(t ? MUNDO.L - MUNDO.coracaoX : MUNDO.coracaoX, MUNDO.coracaoY); }
  naTela(p) { const q = M.ponto(this.cam.vp, p); return [(q[0] * 0.5 + 0.5) * this.w, (0.5 - q[1] * 0.5) * this.h, this.h / 2 / q[2] / Math.tan(FOV / 2)]; }
  // Ponto da tela para o mundo das regras; null se cair fora da arena.
  mundo(cx, cy) {
    if (!this.cam) return null;
    const r = this.campo.getBoundingClientRect(), nx = ((cx - r.left) / r.width) * 2 - 1, ny = 1 - ((cy - r.top) / r.height) * 2; if (abs(nx) > 1 || abs(ny) > 1) return null;
    const [px, pz] = M.chao(this.volta3, nx, ny);
    // Passou do meio ou caiu no jardim: vale o lugar permitido mais perto, que é onde o bicho nasce.
    const m = max(BEIRA.x[0], min(BEIRA.x[1], MUNDO.L / 2 - pz * 100)); return { x: this.time ? MUNDO.L - m : m, y: max(BEIRA.y[0], min(BEIRA.y[1], px * 100 + MUNDO.coracaoY)) };
  }
  /** Mostra no chão onde a carta vai cair. Devolve a altura da prévia na tela, para a carta não a tapar; null fora da arena. */
  mirar(cx, cy, id) {
    const p = cx === undefined ? null : this.mundo(cx, cy); this.mira = p && { ...p, id }; if (!p) return null; if (!this.motor) return 0;
    const { fig, s, voo } = this.#previa(id), [x, z] = this.lugar(p.x, p.y);
    return this.naTela([x, 0, z])[1] - this.naTela([x, ((fig?.m.alto ?? 1) + voo) * s, z])[1];
  }
  #previa(id) { const c = CARTAS[id], fig = this.#figura({ id, forma: 0 }); return { fig, s: (fig?.k ?? 1) * (c.raio / 30) ** 0.6 * TAMANHO[this.modo], voo: c.voa ? 0.62 : fig?.m.voo ?? 0 }; }

  // ---------- dados ----------
  receber(s) {
    const d = s.k - performance.now() / 1000; this.dif = this.dif === null ? d : max(this.dif + (d - this.dif) * 0.05, d);
    s.mapa = new Map(s.m.map((m) => [m[0], m])); this.fila.push(s); if (this.fila.length > 40) this.fila.shift();
  }
  quadro(agora) {
    this.roda = requestAnimationFrame(this.quadro);
    const real = (agora - this.antes) / 1000, dt = min(0.05, real); this.antes = agora; this.relogio += dt;
    const t = agora / 1000 + this.dif - this.atraso;
    while (this.fila.length > 1 && this.fila[1].k <= t) this.#aplicar(this.fila.shift());
    const [a, b] = this.fila;
    if (a) { this.#aplicar(a); this.#mover(a, b, b ? min(1, max(0, (t - a.k) / (b.k - a.k || 1))) : 1, dt); }
    if (!this.motor || !this.cam) return;
    this.#pintar(dt); this.#medir(real);
  }
  // Baixa a qualidade um degrau quando os quadros demoram. Se não adiantou, a demora vem de outro lugar: volta e para de mexer.
  #medir(real) {
    // Com os modelos ainda sendo montados, a demora não diz nada sobre o desenho.
    if (real > 0.6 || (montando() && this.relogio < 15)) return;
    this.ritmo.push(real); this.soma += real; if (this.ritmo.length < 75 && (this.soma < 3 || this.ritmo.length < 12)) return;
    const l = this.ritmo.slice(this.ritmo.length >> 2).sort((a, b) => a - b), m = l[l.length >> 1]; this.ritmo = []; this.soma = 0;
    // Nem perto de dar conta: melhor a arena plana, lisa, que a 3D aos trancos.
    this.arrastado = m > 0.07 ? this.arrastado + 1 : 0; if (this.arrastado > 1) { this.arrastado = 0; return this.naoDa?.(); }
    if (this.fechado) return;
    if (this.antesDeBaixar && m > this.antesDeBaixar * 0.9) { this.nivel--; this.fechado = true; } else if (m > 0.0235 && this.nivel < NIVEIS.length - 1) { this.antesDeBaixar = m; this.nivel++; } else { this.antesDeBaixar = 0; return; }
    this.motor.sombra(NIVEIS[this.nivel][1]); this.ajustar();
  }

  #aplicar(s) {
    if (s.feito) return; s.feito = true;
    for (const m of s.m) {
      let v = this.vivos.get(m[0]);
      if (!v) {
        const id = IDS_CARTAS[m[1]], c = CARTAS[id], [x, z] = this.lugar(m[3], m[4]), meu = m[2] === this.time, frente = virado((meu ? PI : 0) - this.volta);
        v = { id, c, meu, x, z, forma: m[6], olha: frente, giro: this.pe && meu ? PI * 0.66 * (x > 0 ? 1 : -1) : frente * 0.68, fase: random() * 9, nasce: m[7] & E.entra ? 0 : 1, atq: 1, dor: 0, brilho: 0, anda: 0, rola: 0, k: PORTE[m[6]], fundo: m[7] & E.cava ? 1 : 0 };
        this.vivos.set(m[0], v);
      }
      v.vida = m[5]; v.est = m[7]; v.forma = m[6];
    }
    for (const e of s.ev) this.#evento(e);
    for (const [id, v] of this.vivos) if (!s.mapa.has(id) && !v.cai) { v.cai = 0.001; this.#estilhacos([v.x, 0.5, v.z], corCarta(v.id), 9); }
    s.c.forEach((c, t) => Object.assign(this.nucleos[t], { aberto: c.a, e: c.e / c.xe, vida: c.v / c.x, tipo: c.p }));
  }
  #mover(a, b, f, dt) {
    for (const [id, v] of this.vivos) {
      if (v.cai) { v.cai += dt / 0.4; if (v.cai >= 1) this.vivos.delete(id); continue; }
      const p = a.mapa.get(id), q = b?.mapa.get(id) ?? p; if (!p) continue;
      [v.x, v.z] = this.lugar(p[3] + (q[3] - p[3]) * f, p[4] + (q[4] - p[4]) * f);
      const anda = hypot(q[3] - p[3], q[4] - p[4]) > 1.2; v.anda += (anda - v.anda) * min(1, dt * 12);
      if (anda && v.atq >= 1) { const [ax, az] = this.lugar(p[3], p[4]), [bx, bz] = this.lugar(q[3], q[4]); v.olha = virado(atan2(bx - ax, bz - az) - this.volta); }
      // De costas ninguém vê o rosto: o bicho anda meio de lado para a câmera. Rolando, segue reto.
      const rola = v.est & E.rola; let alvo = v.olha; if (abs(alvo) > 2.5) alvo = abs(alvo) * (v.giro < 0 ? -1 : 1);
      v.giro += virado(alvo * (rola ? 1 : 0.68) - v.giro) * min(1, dt * 9);
      v.rola = rola ? v.rola + dt * 7.5 : v.rola % (2 * PI) > 0.2 ? v.rola + dt * 14 : 0;
      v.fundo += ((v.est & E.cava ? 1 : 0) - v.fundo) * min(1, dt * 14);
      if (v.nasce < 1) v.nasce = min(1, v.nasce + dt / 0.6);
      v.atq = min(1, v.atq + dt / 0.36); v.dor = max(0, v.dor - dt / 0.18); v.brilho = max(0, v.brilho - dt / 0.6); v.k += (PORTE[v.forma] - v.k) * min(1, dt * 8);
    }
  }

  // ---------- acontecimentos ----------
  #alvo(id) { if (id < 0) { const [x, z] = this.#nucleoEm(-1 - id); return [x, 0.85, z]; } const v = this.vivos.get(id); return v ? [v.x, (v.voa ?? 0) + 0.62 * v.k, v.z] : null; }
  #evento(e) {
    const chaoEm = () => { const [x, z] = this.lugar(e.x, e.y); return [x, 0, z]; }, anel = ([x, , z], cor, r, t = 0) => this.aneis.push({ x, z, cor, r, t });
    if (e.e === 'golpe') {
      const v = this.vivos.get(e.de), de = this.#alvo(e.de), p = this.#alvo(e.para);
      if (v) {
        v.atq = 0; v.lado = !v.lado; v.pulo = null;
        if (p) { const dx = p[0] - v.x, dz = p[2] - v.z, n = hypot(dx, dz) || 1, k = min(1.1, max(0.12, n - 0.95)); v.olha = virado(atan2(dx, dz) - this.volta); if (!e.l && v.c.vel) v.pulo = [(dx / n) * k, (dz / n) * k]; }
      }
      if (de && e.l) this.tiros.push({ de, para: e.para, v: e.v, t: 0, cor: corTipo(e.p), s: e.de < 0 ? 1.6 : 1.2 });
    } else if (e.e === 'dano') {
      const p = this.#alvo(e.id); if (!p) return;
      if (e.m > 0) (e.id < 0 ? this.nucleos[-1 - e.id] : this.vivos.get(e.id)).dor = 1;
      tocar(e.m > 1 ? 'forte' : 'golpe');
      if (e.m > 0 && e.d < 8) return;
      // Golpes seguidos no mesmo alvo somam num número só, em vez de empilhar.
      const j = this.textos.find((x) => x.alvo === e.id && this.relogio - x.desde < 0.65);
      if (j) { if (!e.m || !j.soma) return; j.soma += e.d; j.txt = `${j.soma}`; j.t = min(j.t, 0.05); if (e.m > 1) Object.assign(j, { cor: '#ffcf33', tam: 21 }); return; }
      this.#texto(p, e.m === 0 ? 'sem efeito' : `${e.d}`, e.m === 0 ? 12 : e.m > 1 ? 21 : e.m < 1 ? 12 : 15, e.m > 1 ? '#ffcf33' : e.m < 1 ? '#dfe6ee' : '#fff', { alvo: e.id, soma: e.m && e.d, desde: this.relogio });
    } else if (e.e === 'evoluiu') {
      const v = this.vivos.get(e.id), p = this.#alvo(e.id); if (!v) return;
      v.brilho = 1; anel(p, [1, 1, 1], 1.1); this.#estilhacos(p, [1, 0.85, 0.3], 8);
      // Só o próprio time ganha letreiro, para não cobrir a luta.
      if (v.meu) { this.#texto([p[0], p[1] + 0.5, p[2]], e.f === 2 ? 'Forma final!' : 'Evoluiu!', 15, '#ffcf33'); tocar('evolui'); }
    } else if (e.e === 'colou') { anel(chaoEm(), corCarta(e.c), 1); tocar('cola'); }
    else if (e.e === 'impacto') { const p = chaoEm(); anel(p, [1, 1, 1], 1.2); this.#estilhacos([p[0], 0.2, p[2]], corCarta(e.c), 14); tocar('forte'); }
    else if (e.e === 'cura') anel(chaoEm(), [0.8, 0.7, 1], 1.7);
    else if (e.e === 'raio') this.raios.push({ ids: e.ids, t: 0 });
    else if (e.e === 'combo') { const p = chaoEm(), [txt, cor] = COMBOS[e.n]; anel(p, linear(cor), 1.3); this.#texto([p[0], 1.6, p[2]], txt, 22, cor); this.#estilhacos([p[0], 0.6, p[2]], linear(cor), 14); tocar('combo'); }
    else if (e.e === 'vento') { const p = chaoEm(); anel(p, [0.8, 0.95, 1], 1.5); anel(p, [1, 1, 1], 1.1, -0.1); }
    else if (e.e === 'sono') { const v = this.vivos.get(e.id); if (v) anel([v.x, 0, v.z], corTipo('psiquico'), 0.9); }
    else if (e.e === 'roubou') { const p = chaoEm(); this.cacos.push({ peca: 'moeda', p: [p[0], 0.6, p[2]], v: [0, 4.6, 0], t: 0, dura: 0.95, g: 0, s: 1.5, cor: [1, 1, 1] }); if (e.t === this.time) { this.#texto([p[0], 1.3, p[2]], '+1 moeda', 15, '#ffcf33'); tocar('evolui'); } }
    else if (e.e === 'escudoQuebrou') {
      const nosso = e.t === this.time, p = this.#alvo(-1 - e.t); anel(p, [1, 1, 1], 2); anel(p, [1, 0.8, 0.2], 2.6, -0.12); this.#estilhacos(p, [1, 1, 1], 26);
      this.aviso(nosso ? 'Nosso escudo quebrou!' : 'Coração exposto: ataque!', !nosso);
      tocar('quebra'); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(nosso ? [60, 40, 60] : 40);
    } else if (e.e === 'prorrogacao') this.aviso('Prorrogação: quem ferir primeiro vence', true);
  }
  #texto(p, txt, tam, cor, extra) { if (this.textos.length > 40) this.textos.shift(); this.textos.push({ p: [p[0] + (random() - 0.5) * 0.3, p[1] + 0.6, p[2]], txt, tam, cor, t: 0, ...extra }); }
  #estilhacos(p, cor, n) { for (let i = 0; i < n && this.cacos.length < 90; i++) { const a = random() * 2 * PI, v = 0.8 + random() * 1.6; this.cacos.push({ p: [...p], v: [cos(a) * v, 2 + random() * 2, sin(a) * v], t: 0, g: a, cor: i % 3 ? cor : [1, 1, 1], s: 0.6 + random() * 0.8 }); } }

  // ---------- desenho ----------
  #pintar(dt) {
    const m = this.motor, R = this.relogio, por = (nome, ossos, o) => { const q = this.#modelo(nome); if (q) m.por(q, ossos, o); };
    const nomeJardim = `jardim${MODOS[this.modo].trilhas}`, chaveJardim = nomeJardim + this.pe;
    // O jardim perto da câmera some na tela deitada, para não tapar os bichos.
    if (this.jardim !== chaveJardim && pronto(nomeJardim)) { this.jardim = chaveJardim; m.fixar(['campo', ...(this.pe ? ['beira'] : [])].map((p) => this.#modelo(nomeJardim, p))); }

    for (const n of this.nucleos) {
      const [x, z] = this.#nucleoEm(n.t), aberto = n.aberto > 0; n.dor = max(0, n.dor - dt / 0.18); n.bolha += ((aberto ? 0 : 1) - n.bolha) * min(1, dt * 8);
      const treme = n.dor * sin(R * 70) * 0.05, bate = (1 + max(0, sin(R * (aberto ? 14 : 5))) ** 4 * 0.1) * 1.18;
      por(`base${n.t === this.time ? 0 : 1}`, fixo(x, 0, z, 1.05));
      const o = fixo(x + treme, 0.08, z, 1.05); o[1] = M.vezes(o[0], M.vezes(M.trs([0, 0.86, 0], [0, this.volta, 0], [1, 1, 1]), M.vezes(M.trs([0, 0, 0], [-0.62, sin(R * 0.8) * 0.16, 0], [bate, bate, bate]), M.trs([0, -0.8, 0], [0, 0, 0], [1, 1, 1]))));
      por(n.vida < 0.5 ? 'coracao1' : 'coracao0', o, { flash: aberto ? [1, 0.85, 0.5, 0.12 + 0.12 * sin(R * 14) + n.dor * 0.4] : undefined });
      if (aberto) m.aros.push({ x, z, r: 1.15 + 0.1 * sin(R * 9), cor: [1, 0.72, 0.1], a: 0.9, fino: 0.86 });
      const bolha = this.#modelo('bolha'); if (n.tipo && n.bolha > 0.03 && bolha) m.bolhas.push({ modelo: bolha, ossos: fixo(x + treme, 0.02, z, 1.05 + (1 - n.bolha) * 0.6), tinta: corTipo(n.tipo).map((v) => v ** 0.45), a: n.bolha * (0.8 + n.dor * 0.2) });
    }

    const vivos = [...this.vivos.values()];
    for (const v of vivos) this.#bicho(v, R, por);
    if (this.mira) this.#mira(R);
    this.faixa += ((this.campo.classList.contains('colando') ? 1 : 0) - this.faixa) * min(1, dt * 14);
    if (this.faixa > 0.02) m.faixa = { caixa: [-3.8, -8, 3.8, (MUNDO.L / 2 - MUNDO.limite) / 100], a: this.faixa };

    this.tiros = this.tiros.filter((t) => {
      t.t += dt; const p = this.#alvo(t.para) ?? t.fim; if (!p || t.t >= t.v) return false; t.fim = p;
      for (let i = 0; i < 3; i++) { const f = max(0, t.t / t.v - i * 0.045), q = t.de.map((v, k) => v + (p[k] - v) * f); por('bolinha', fixo(q[0], q[1] + sin(f * PI) * 0.5, q[2], t.s * (1.25 - i * 0.32)), { tinta: t.cor }); }
      return true;
    });
    this.cacos = this.cacos.filter((c) => (c.t += dt) < (c.dura ?? 0.7));
    for (const c of this.cacos) {
      c.v[1] -= 9 * dt; c.p = c.p.map((v, i) => v + c.v[i] * dt); if (c.p[1] < 0.05) { c.p[1] = 0.05; c.v[1] *= -0.4; }
      const s = c.s * (1 - (c.t / (c.dura ?? 0.7)) ** 3); por(c.peca ?? 'caco', [M.trs(c.p, [c.g + c.t * 8, c.g + this.volta, c.peca ? PI / 2 : 0], [s, s, s])], { tinta: c.cor });
    }
    this.aneis = this.aneis.filter((a) => (a.t += dt) < 0.5);
    for (const a of this.aneis) if (a.t > 0) { const f = a.t / 0.5; m.aros.push({ x: a.x, z: a.z, r: a.r * f ** 0.5, cor: a.cor, a: 1 - f, fino: 0.5 + f * 0.4 }); }
    m.desenhar({ fundo: [0.55, 0.78, 0.55, 1], chao: this.chao, meio: [3.8, 8] });
    this.#porCima(vivos, dt);
  }

  #bicho(v, R, por) {
    const fig = this.#figura(v); if (!fig) return;
    const { m } = fig, s = fig.k * (v.k / PORTE[v.forma]) * (v.c.raio / 30) ** 0.6 * TAMANHO[this.modo]; v.s = s; v.alto = (m.alto ?? 1) * s;
    const g = v.atq < 1 ? sin(v.atq * PI) : 0, dorme = v.est & E.sono, parado = v.est & (E.parado | E.sono), voo = v.c.voa ? 0.62 : m.voo ?? 0; v.voa = v.c.voa && !v.cai ? 0.62 * s : 0;
    const x = v.x + (v.pulo?.[0] ?? 0) * g, z = v.z + (v.pulo?.[1] ?? 0) * g, y = (v.pulo ? g * 0.25 : 0) - v.fundo * v.alto * 1.1;
    // Quem cava some no chão: só o montinho de terra anda.
    if (v.fundo > 0.05) { const a = 1.15 * s * v.fundo; por('monte', [M.trs([v.x, sin(R * 22) * 0.02 - (1 - v.fundo) * 0.3, v.z], [0, sin(R * 13) * 0.2, 0], [a, a, a])]); if (random() < 0.25) this.cacos.push({ p: [v.x, 0.2, v.z], v: [(random() - 0.5) * 1.6, 1.6 + random(), (random() - 0.5) * 1.6], t: 0.2, g: random() * 6, cor: [0.42, 0.24, 0.12], s: 0.7 }); }
    if (v.fundo < 0.95) {
      const flash = v.dor || v.brilho ? [1, 1, 1, max(v.dor * 0.4, v.brilho * 0.8)] : v.est & E.lento ? [0.6, 0.85, 1, 0.3] : v.est & E.veneno ? [0.62, 0.3, 0.85, 0.2 + 0.08 * sin(R * 8)] : v.est & E.queima ? [1, 0.45, 0.1, 0.16 + 0.1 * sin(R * 17)] : undefined;
      const estado = { t: parado ? v.fase : R + v.fase, anda: v.anda, ataque: v.atq < 1 ? v.atq : 0, lado: v.lado ? 1 : 0, x, y, z, volta: this.volta, giro: v.giro, s, amassa: max(v.dor, dorme ? 0.35 + 0.2 * sin(R * 2.4) : 0), entra: v.nasce, cai: v.cai ?? 0, deita: 0.26, fecha: parado ? 1 : 0, rola: v.rola, voo };
      this.motor.por(m, pose(m, estado), { flash, tinta: fig.tinta });
    }
    if (v.cai) return;
    const c = TIME[v.meu ? 0 : 1], raio = max(0.42, min(0.9, 0.5 * (m.largo ? m.largo * s * 1.25 : s)));
    this.motor.aros.push({ x: v.x, z: v.z, r: raio, cor: c, a: 0.95 * v.nasce, fino: 0.8 });
    // Chá passado: a roda de vapor mostra até onde o veneno alcança.
    if (v.id === 'gambule' && v.nasce >= 1) { this.motor.aros.push({ x: v.x, z: v.z, r: 1.32 + 0.04 * sin(R * 4), cor: corTipo('veneno'), a: 0.4, fino: 0.94 }); if (random() < 0.12) { const a = random() * 6.28, q = random() * 1.2; this.cacos.push({ peca: 'bolinha', p: [v.x + cos(a) * q, 0.1, v.z + sin(a) * q], v: [0, 7.4, 0], t: 0, dura: 0.8, g: 0, s: 0.9, cor: corTipo('veneno') }); } }
    const bolha = v.est & E.la && this.#modelo('bolha'); if (bolha) this.motor.bolhas.push({ modelo: bolha, ossos: fixo(v.x, v.voa, v.z, v.alto * 0.68), tinta: [1, 0.62, 0.86], a: 0.75 });
  }
  #mira(R) {
    const { id, x: mx, y: my } = this.mira, c = CARTAS[id], [x, z] = this.lugar(mx, my), n = c.qtd ?? 1;
    this.motor.aros.push({ x, z, r: (0.62 + c.raio / 100) * (1 + sin(R * 8) * 0.05), cor: corCarta(id), a: 1, fino: 0.8 }, { x, z, r: 0.5, cor: [1, 1, 1], a: 0.35, fino: 0 });
    const { fig, s, voo } = this.#previa(id); if (!fig) return;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, d = n > 1 ? 0.34 : 0, px = x + sin(a) * d, pz = z - cos(a) * d; this.motor.por(fig.m, pose(fig.m, { t: R, x: px, y: 0, z: pz, volta: this.volta, giro: this.pe ? 0.4 : 0.9, s, deita: 0.26, voo }), { flash: [1, 1, 1, 0.4], tinta: fig.tinta, sombra: false }); }
  }

  // Barras, sinais e números ficam por cima, nítidos.
  #porCima(vivos, dt) {
    const g = this.ar.getContext('2d'), R = this.relogio; g.setTransform(this.dprAr, 0, 0, this.dprAr, 0, 0); g.clearRect(0, 0, this.w, this.h); g.lineJoin = g.lineCap = 'round'; g.textAlign = 'center';
    // iPhone antigo não tem canto redondo pronto: fica reto.
    const caixa = (...c) => (g.roundRect ? g.roundRect(...c) : g.rect(...c.slice(0, 4)));
    const barra = (x, y, w, h, f, cor, b = 1.5) => { g.fillStyle = TINTA; g.beginPath(); caixa(x - w / 2 - b, y - b, w + b * 2, h + b * 2, h / 2 + b); g.fill(); if (f > 0) { g.fillStyle = cor; g.beginPath(); caixa(x - w / 2, y, max(h, w * f), h, h / 2); g.fill(); } };
    const sinal = (t, x, y, r) => { const i = imagemTipo(t); if (i.complete && i.naturalWidth) g.drawImage(i, x - r, y - r, r * 2, r * 2); };
    // Quem está mais perto da câmera fica por cima.
    const fundo = (v) => v.x * sin(this.volta) + v.z * cos(this.volta);
    for (const v of vivos.sort((a, b) => fundo(a) - fundo(b))) {
      if (v.cai || !v.alto || v.fundo > 0.5 || v.nasce < 0.6) continue;
      const [x, y, e] = this.naTela([v.x, v.alto * 0.94 + v.voa + 0.16, v.z]), w = e * 0.6 * min(1.15, max(0.72, v.k * 0.72)), h = max(3.5, e * 0.08), ferido = v.vida < 100, r = max(6, e * 0.125);
      // O tipo do inimigo aparece sempre: é o que diz qual carta usar contra ele.
      if (ferido) barra(x + (v.meu ? 0 : r * 0.7), y, w, h, v.vida / 100, v.meu ? '#35d4ae' : '#ff6a47');
      if (!v.meu) sinal(v.c.tipos[0], ferido ? x - w / 2 - r * 0.35 : x, ferido ? y + h / 2 : y - r * 0.9, r);
      const sinais = SINAIS.filter(([b]) => v.est & b); sinais.forEach(([, t], i) => sinal(t, x + (i - (sinais.length - 1) / 2) * r * 1.8, y - r * (ferido || v.meu ? 1.5 : 2.9), r * 0.8));
      if (v.est & E.sono) for (let i = 0; i < 3; i++) { const f = (R * 0.7 + i / 3) % 1; g.globalAlpha = 1 - f; g.font = `400 ${e * (0.16 + f * 0.14)}px "Bowlby One", "Arial Black", sans-serif`; g.lineWidth = e * 0.05; g.strokeStyle = TINTA; g.fillStyle = '#fff'; const zx = x + e * (0.16 + f * 0.3), zy = y - e * f * 0.55; g.strokeText('z', zx, zy); g.fillText('z', zx, zy); g.globalAlpha = 1; }
    }
    for (const n of this.nucleos) {
      if (!n.tipo) continue; const [x, z] = this.#nucleoEm(n.t), [sx, sy, e] = this.naTela([x, 2, z]), w = e * 1.25, h = max(5, e * 0.13), r = max(9, e * 0.24);
      // Fechado: o que falta do escudo. Exposto: quanto tempo ainda dá para ferir.
      if (n.aberto > 0) barra(sx, sy, w, h, n.aberto / 10, '#ffcf33', 2); else { barra(sx + r * 0.6, sy, w, h, n.e, TIPOS[n.tipo].cor, 2); sinal(n.tipo, sx - w / 2, sy + h / 2, r); }
    }
    this.raios = this.raios.filter((r) => (r.t += dt) < 0.24);
    for (const r of this.raios) {
      const pts = r.ids.map((i) => this.#alvo(i)).filter(Boolean).map((p) => this.naTela(p));
      for (const [cor, k] of [[TINTA, 0.13], ['#ffe14d', 0.07]]) {
        g.strokeStyle = cor; g.beginPath();
        pts.forEach(([x, y, e], i) => { g.lineWidth = e * k; if (!i) return g.moveTo(x, y); const [ox, oy] = pts[i - 1]; for (let q = 1; q < 5; q++) { const d = ((((q * 37 + Math.floor(r.t * 30) * 53) % 40) - 20) / 100) * e; g.lineTo(ox + ((x - ox) * q) / 5 + d * 0.5, oy + ((y - oy) * q) / 5 + d); } g.lineTo(x, y); });
        g.stroke();
      }
    }
    this.textos = this.textos.filter((t) => (t.t += dt) < 0.8);
    // Letreiros no mesmo lugar sobem um degrau, para dar para ler todos.
    const postos = [];
    for (const t of this.textos.slice().sort((a, b) => b.t - a.t)) {
      const f = t.t / 0.8, [x, y0, e] = this.naTela(t.p), s = (f < 0.12 ? 0.6 + f * 5 : 1.2 - min(0.2, (f - 0.12) * 2)) * (e / 42), px = max(9, t.tam * s), lado = px * 0.4 * t.txt.length;
      let y = y0; for (let i = 0; i < 4; i++) { const q = postos.find((o) => abs(o.x - x) < o.lado + lado && abs(o.y - y) < (o.px + px) * 0.46); if (!q) break; y = q.y - (q.px + px) * 0.47; }
      postos.push({ x, y, px, lado });
      g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1; g.font = `400 ${px}px "Bowlby One", "Arial Black", sans-serif`; g.strokeStyle = TINTA; g.lineWidth = px * 0.26; g.fillStyle = t.cor;
      g.strokeText(t.txt, x, y - f * e * 0.45); g.fillText(t.txt, x, y - f * e * 0.45);
    }
    g.globalAlpha = 1;
  }
}
