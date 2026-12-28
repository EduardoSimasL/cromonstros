// O aparelho que comanda a sala: guarda os lugares, roda a partida e avisa os outros.
// Não sabe nada de rede; quem o usa (mesa.js) entrega o que ele emite.
import { Partida } from './jogo/simulacao.js';
import { TICK, IDS_CARTAS, TAM_BARALHO, baralhoValido } from './jogo/dados.js';

const NOMES_BOT = ['Tampinha', 'Parafuso', 'Chaleira', 'Rolha', 'Barbante', 'Grampo'];
const FRASES = ['Boa!', 'Ajuda aqui!', 'Todos no coração!', 'Valeu!'];
const PASSO = TICK * 1000;
// Em tiques: na própria tela a cada 2 (10 por segundo); pela rede a cada 4 (5 por segundo).
const AQUI = 2, REDE = 4, COPIA = 40;

export const inteiro = (n) => Math.floor(Math.random() * n);
export const limparNome = (n) => (typeof n === 'string' ? n.replace(/[\p{C}<>]/gu, '').trim().slice(0, 14) : '') || 'Colecionador';
const enxugar = (o) => JSON.parse(JSON.stringify(o, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));

function baralhoSorteado() {
  const l = [...IDS_CARTAS];
  while (l.length > TAM_BARALHO) l.splice(inteiro(l.length), 1);
  return l;
}

export class Comando {
  /**
   * emitir(m, { para, eu }) entrega uma mensagem: a todos, só a `para`, ou, com
   * eu=true/false, só a este aparelho / só aos outros.
   */
  constructor({ eu, codigo, modo, nivel = 'normal', treino = false, emitir, tempos, visivel }) {
    Object.assign(this, { eu, codigo, modo, nivel, treino, emitir, tempos, visivel });
    this.lugares = Array(modo * 2).fill(null);
    this.estado = 'espera';
    this.partida = null;
    this.anunciado = 0;
  }

  /** Continua uma sala que era de outro aparelho, ou deste antes de recarregar. */
  static retomar(base, { modo, nivel, lugares, estado }, copia) {
    const c = new Comando({ ...base, modo, nivel });
    const agora = performance.now();
    c.lugares = lugares.map((l) => l && { ...l, visto: agora });
    const eu = c.pessoa(c.eu);
    if (eu) { eu.on = true; eu.v = c.visivel(); }
    if (estado === 'jogo' && copia) {
      c.partida = Partida.importar(copia);
      for (const j of c.partida.jogadores) { const l = c.pessoa(j.id); if (l) j.bot = !l.on; }
      c.estado = 'jogo';
      c.#ligarRelogio(0);
    } else c.estado = 'espera';
    return c;
  }

  time(i) { return i < this.modo ? 0 : 1; }
  pessoa(id) { return this.lugares.find((l) => l?.id === id); }
  get pessoas() { return this.lugares.filter(Boolean); }
  get dono() { return (this.pessoas.find((p) => p.on) ?? this.pessoas[0])?.id; }
  get outros() { return this.pessoas.some((p) => p.on && p.id !== this.eu); }

  sentar(id, nome, baralho) {
    // Alterna os lados para equilibrar quem chega.
    const livre = [...Array(this.modo).keys()].flatMap((i) => [i, i + this.modo]).find((i) => !this.lugares[i]);
    if (livre === undefined) return false;
    this.lugares[livre] = { id, nome: limparNome(nome), baralho, on: true, v: true, visto: performance.now() };
    return true;
  }

  anunciar() {
    this.anunciado = performance.now();
    this.emitir({
      t: 'sala', codigo: this.codigo, modo: this.modo, nivel: this.nivel, estado: this.estado, dono: this.dono,
      lugares: this.lugares.map((l) => l && { id: l.id, nome: l.nome, on: l.on, v: l.v, baralho: l.baralho }),
    });
  }

  // ---------- pedidos ----------
  receber(id, m) {
    if (!m || typeof m !== 'object') return;
    const p = this.pessoa(id);
    if (p) {
      p.visto = performance.now();
      const v = typeof m.v === 'boolean' ? m.v : p.v, virou = v !== p.v;
      p.v = v;
      if (virou && p.on) this.anunciar();
      if (!p.on && m.t !== 'sair' && m.t !== 'caiu') { p.on = true; this.#botNoLugar(id, false); this.anunciar(); }
    }
    if (m.t === 'entrar' || m.t === 'voltar') return this.#entrar(p, id, m);
    // Quem perdeu o lugar descobre pela lista e pede para voltar.
    if (!p) { if (m.t === 'vivo') this.anunciar(); return; }
    if (m.t === 'jogar') this.#jogar(p, m);
    else if (m.t === 'lugar') this.#trocarLugar(p, m.i);
    else if (m.t === 'comecar') { if (this.dono === id) this.comecar(); }
    else if (m.t === 'baralho') { if (this.estado !== 'jogo' && baralhoValido(m.baralho)) p.baralho = m.baralho; }
    else if (m.t === 'frase') this.#falar(p, m.i);
    else if (m.t === 'sair' || m.t === 'caiu') this.largar(id, m.t === 'sair');
  }

  #entrar(p, id, m) {
    const erro = (texto) => this.emitir({ t: 'erro', texto, fora: true }, { para: id });
    if (!p) {
      if (this.estado === 'jogo') return m.t === 'voltar' ? this.emitir({ t: 'semVolta' }, { para: id }) : erro('Essa partida já começou. Espere acabar e tente de novo.');
      if (!baralhoValido(m.baralho)) return erro('Seu baralho precisa de 8 cromos diferentes.');
      if (!this.sentar(id, m.nome, m.baralho)) return erro('Essa sala já está cheia.');
    }
    this.anunciar();
    if (this.estado === 'jogo') this.abrir(id);
  }

  #trocarLugar(p, i) {
    if (this.estado === 'jogo' || !Number.isInteger(i) || i < 0 || i >= this.lugares.length || this.lugares[i]) return;
    this.lugares[this.lugares.indexOf(p)] = null;
    this.lugares[i] = p;
    this.anunciar();
  }

  #jogar(p, { i, c, x, y }) {
    if (this.estado !== 'jogo' || performance.now() < this.inicio) return;
    // A mão de quem está longe chega com atraso: confere se é mesmo a carta que a pessoa viu.
    if (this.partida.jogadores.find((j) => j.id === p.id)?.mao[i] !== c) return;
    const r = this.partida.jogar(p.id, i, x, y);
    if (r !== 'ok') this.emitir({ t: 'recusado', r }, { para: p.id });
    else if (p.id === this.eu) this.emitir({ t: 'mao', eu: this.partida.particular(p.id) }, { eu: true });
  }

  #falar(p, i) {
    const agora = performance.now();
    if (!FRASES[i] || agora - (p.falou ?? -1e9) < 1200) return;
    p.falou = agora;
    this.emitir({ t: 'frase', id: p.id, texto: FRASES[i] });
  }

  #botNoLugar(id, bot) {
    const j = this.estado === 'jogo' && this.partida.jogadores.find((q) => q.id === id);
    if (j) j.bot = bot;
  }

  /** Queda: um bot assume até a pessoa voltar. Saída de propósito fora da partida libera o lugar. */
  largar(id, deVez) {
    const p = this.pessoa(id);
    if (!p) return;
    p.on = false;
    this.#botNoLugar(id, true);
    if (deVez && this.estado !== 'jogo') this.lugares[this.lugares.indexOf(p)] = null;
    this.anunciar();
  }

  // ---------- partida ----------
  comecar() {
    if (this.estado === 'jogo') return;
    this.estado = 'jogo';
    const nomes = [...NOMES_BOT];
    const jogadores = this.lugares.map((l, i) => (l
      ? { id: l.id, nome: l.nome, time: this.time(i), baralho: l.baralho, bot: !l.on, nivel: 'normal' }
      : { id: `bot${i}`, nome: nomes.splice(inteiro(nomes.length), 1)[0], time: this.time(i), baralho: baralhoSorteado(), bot: true, nivel: this.nivel }));
    this.partida = new Partida({ modo: this.modo, jogadores, semente: inteiro(2 ** 31) });
    this.anunciar();
    this.abrir(null, 3);
    this.#ligarRelogio(3000);
    this.#copiar();
  }

  /** Abre a arena para todos, ou só para quem voltou no meio. */
  abrir(id = null, contagem = 0) {
    this.emitir({
      t: 'inicio', modo: this.modo, contagem,
      jogadores: this.partida.jogadores.map((j) => ({ id: j.id, nome: j.nome, time: j.time, bot: !this.pessoa(j.id) })),
      estado: { ...this.partida.retrato([]), eus: this.#particulares() },
    }, id ? { para: id } : {});
  }

  #particulares() { return Object.fromEntries(this.pessoas.filter((p) => p.on).map((p) => [p.id, this.partida.particular(p.id)])); }

  #ligarRelogio(espera) {
    this.inicio = performance.now() + espera;
    this.passos = 0;
    this.guardados = [];
    clearInterval(this.relogio);
    this.relogio = setInterval(() => this.#rodar(), PASSO);
  }

  #rodar() {
    const agora = performance.now();
    const parado = this.treino && !this.visivel();
    let devidos = Math.floor((agora - this.inicio) / PASSO) - this.passos;
    // Aparelho que dormiu não recupera o tempo perdido de uma vez: a partida só ficou parada.
    if (parado || devidos > 40) { const sobra = parado ? Math.max(0, devidos) : devidos - 1; this.inicio += sobra * PASSO; devidos -= sobra; }
    for (; devidos > 0 && !this.partida.fim; devidos--) {
      this.partida.tick();
      this.passos++;
      if (this.passos % AQUI === 0 || this.partida.fim) this.#mostrar();
    }
    if (this.partida.fim) this.#terminar();
  }

  #mostrar() {
    const eventos = this.partida.tirarEventos(), retrato = this.partida.retrato(eventos);
    this.emitir({ ...retrato, eus: { [this.eu]: this.partida.particular(this.eu) } }, { eu: true });
    this.guardados.push(...eventos);
    if (this.passos % REDE === 0 || this.partida.fim) {
      if (this.outros) this.emitir({ ...retrato, ev: this.guardados, eus: this.#particulares() }, { eu: false });
      this.guardados = [];
    }
    if (this.passos % COPIA === 0 && !this.partida.fim) this.#copiar();
  }

  copia() { return this.estado === 'jogo' ? enxugar(this.partida.exportar()) : null; }
  #copiar() { this.emitir({ t: 'copia', copia: this.copia() }); }

  #terminar() {
    clearInterval(this.relogio);
    this.estado = 'fim';
    this.emitir({ t: 'fim', ...this.partida.fim });
    // Quem caiu e não voltou libera o lugar para a próxima.
    this.lugares = this.lugares.map((l) => (l?.on ? l : null));
    this.anunciar();
  }

  // ---------- ronda ----------
  tique() {
    const agora = performance.now();
    let mudou = false;
    for (const p of this.pessoas) {
      if (p.id === this.eu) { p.visto = agora; p.v = this.visivel(); if (!p.on) { p.on = mudou = true; this.#botNoLugar(p.id, false); } continue; }
      if (p.on && agora - p.visto > this.tempos.ausente) { p.on = false; this.#botNoLugar(p.id, true); mudou = true; }
      if (!p.on && this.estado !== 'jogo' && agora - p.visto > this.tempos.vaga) { this.lugares[this.lugares.indexOf(p)] = null; mudou = true; }
    }
    if (mudou || (this.estado !== 'jogo' && agora - this.anunciado >= this.tempos.batida)) this.anunciar();
  }

  /** O relógio volta da suspensão sem culpar os outros pelo silêncio. */
  perdoar() { for (const p of this.pessoas) p.visto = performance.now(); }
  fechar() { clearInterval(this.relogio); }
}
