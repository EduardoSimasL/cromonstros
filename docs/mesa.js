// A sala do ponto de vista deste aparelho.
//
// Um aparelho comanda (o que criou a sala): roda a partida e avisa os outros. Quem não comanda
// só pede e recebe. Todos guardam uma cópia da partida; se quem comanda some, o próximo da
// lista continua de onde parou. A época sobe a cada troca, e vale sempre a maior.
import { Comando, inteiro } from './comando.js';
import { MODOS, baralhoValido } from './jogo/dados.js';
import { Canal } from './rede.js';
import { ERROS, conferir, conferirPedido, idValido } from './conferir.js';

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TAM_CODIGO = 4;
const MAX_EPOCA = 1e6;
const texto = (n, letras) => Array.from({ length: n }, () => letras[inteiro(letras.length)]).join('');
const novoId = () => texto(10, 'abcdefghijklmnopqrstuvwxyz0123456789');

export const TEMPOS = {
  tique: 1000, batida: 4000,   // ronda e sinal de vida
  ausente: 11000, vaga: 90000, // sem sinal: vira bot; fora da partida, depois perde o lugar
  mudoJogo: 5000, mudoSala: 13000, fila: 2500, // silêncio até o próximo assumir
  pedir: 2000, avisar: 4000, desistir: 300000, // entrar numa sala
  oculto: 3000,                // escondida por menos que isso, a página não perde a conexão
  volta: 4500,                 // recarregou: espera alguém responder antes de retomar sozinho
};

export class Mesa {
  /** aoReceber(m) entrega à tela; guarda = { ler, gravar } sobrevive a recarregar a página. */
  constructor({ endereco, aoReceber, guarda, visivel = () => true, tempos = {}, espera = {} }) {
    Object.assign(this, { endereco, aoReceber, guarda, visivel, espera });
    this.tempos = { ...TEMPOS, ...tempos };
    this.#zerar();
  }

  #zerar() {
    this.comando?.fechar(); this.canal?.fechar(); clearInterval(this.ronda);
    Object.assign(this, {
      id: novoId(), aba: novoId(), codigo: null, treino: false, canal: null, comando: null, sala: null, copia: null,
      epoca: 0, chefe: null, mudo: 0, pedido: null, pedidoEm: 0, pedindoDesde: 0, vivoEm: 0, abreEm: 0, escondeu: 0, emJogo: false, ficha: null, voltando: null,
    });
  }
  get sentado() { return !!this.sala?.lugares.some((l) => l?.id === this.id); }
  #tela(m) { this.aoReceber(m); }
  #erro(t) { this.#tela({ t: 'erro', texto: t }); }

  // ---------- pedidos da tela ----------
  manda(m) {
    if (m.t === 'criar' || m.t === 'treinar') return this.#criar(m);
    if (m.t === 'entrar') return this.#procurar(m);
    if (m.t === 'sair') return this.sair();
    if (m.t === 'baralho' && this.ficha) this.ficha.baralho = m.baralho;
    if (this.comando) this.comando.receber(this.id, m); else this.#pedir(m);
  }

  #criar(m) {
    if (!baralhoValido(m.baralho)) return this.#erro(ERROS.baralho);
    if (!Object.hasOwn(MODOS, m.modo)) return this.#erro('Modo desconhecido.');
    if (m.t === 'criar' && !this.endereco) return this.#semRede();
    this.sair();
    this.treino = m.t === 'treinar';
    this.codigo = texto(TAM_CODIGO, LETRAS);
    this.ficha = { nome: m.nome, baralho: m.baralho };
    this.chefe = this.id;
    this.epoca = 1;
    this.comando = new Comando({ ...this.#base(), modo: Number(m.modo), nivel: ['facil', 'normal', 'dificil'].includes(m.nivel) ? m.nivel : 'normal' });
    this.comando.sentar(this.id, m.nome, m.baralho);
    if (!this.treino) this.#ligar();
    this.#rondar();
    if (this.treino) this.comando.comecar(); else this.comando.anunciar();
  }

  #procurar(m) {
    if (!baralhoValido(m.baralho)) return this.#erro(ERROS.baralho);
    if (!this.endereco) return this.#semRede();
    this.sair();
    this.codigo = String(m.codigo).toUpperCase();
    this.ficha = { nome: m.nome, baralho: m.baralho };
    this.pedido = 'entrar';
    this.pedindoDesde = performance.now();
    this.#ligar();
    this.#rondar();
  }
  #semRede() { this.#erro('Jogar com amigos ainda não foi ligado aqui. Por enquanto, dá para treinar com bots.'); }

  /** Depois de recarregar a página. Devolve false se não havia nada para retomar. */
  retomar() {
    const g = this.guarda.ler();
    if (typeof g?.codigo !== 'string' || !idValido(g.id) || !Number.isInteger(g.epoca)) return false;
    g.sala = conferir(g.sala, { codigo: g.codigo, eu: g.id });
    g.copia = conferir({ t: 'copia', copia: g.copia ?? null }, {})?.copia ?? null;
    if (g.sala?.t !== 'sala') { this.guarda.gravar(null); return false; }
    this.#zerar();
    Object.assign(this, { id: g.id, codigo: g.codigo, treino: g.treino, sala: g.sala, copia: g.copia, epoca: g.epoca, ficha: g.ficha });
    if (this.treino) {
      if (!this.copia) { this.guarda.gravar(null); this.#zerar(); return false; }
      this.#rondar();
      this.#assumir();
      return true;
    }
    if (!this.endereco) return false;
    this.pedido = 'voltar';
    this.pedindoDesde = performance.now();
    this.voltando = { comandava: g.comandava };
    this.#ligar();
    this.#rondar();
    return true;
  }

  sair() {
    if (this.comando) {
      const antes = this.comando;
      antes.largar(this.id, true);
      this.#passar();
    } else if (this.sentado) this.#pedir({ t: 'sair' });
    this.guarda.gravar(null);
    this.#zerar();
  }

  /** A página ficou escondida ou voltou a aparecer. Celular escondido para de rodar: passa o comando. */
  mudouVisibilidade() {
    if (!this.codigo || this.treino) return;
    if (this.visivel()) {
      this.mudo = 0;
      this.comando?.perdoar();
      // Refazer a conexão perde o que chegar nesse meio tempo: só quando ela pode ter morrido.
      if (performance.now() - this.escondeu > this.tempos.oculto) this.canal?.reconectar();
      else if (!this.comando && this.sentado) this.#pedir({ t: 'vivo', v: true });
      return;
    }
    this.escondeu = performance.now();
    if (this.comando) this.#passar(true);
    else if (this.sentado) this.#pedir({ t: 'vivo', v: false });
  }
  /** A página vai fechar ou recarregar. */
  fechando() {
    if (!this.codigo) return;
    if (this.comando?.estado === 'jogo') { this.copia = this.comando.copia(); this.#gravar(); }
    if (this.treino) return;
    if (this.comando) { this.comando.largar(this.id, false); this.#passar(); } else if (this.sentado) this.#pedir({ t: 'caiu' });
  }

  // ---------- comando ----------
  #base() {
    return {
      eu: this.id, codigo: this.codigo, treino: this.treino, tempos: this.tempos, visivel: this.visivel,
      emitir: (m, { para, eu } = {}) => {
        if (eu !== false && (!para || para === this.id)) { const limpa = conferir(m, { codigo: this.codigo, eu: this.id }); if (limpa) this.#entregar(limpa); }
        if (eu !== true && para !== this.id && !this.treino) this.#descer(m, para);
      },
    };
  }
  #descer(m, para) { this.canal?.enviar({ de: this.id, ep: this.epoca, para, m }); }
  #pedir(up) { this.canal?.enviar({ de: this.id, aba: this.aba, up }); }

  #sucessor(soVisivel) {
    const l = this.comando.pessoas.filter((p) => p.on && p.id !== this.id);
    return l.find((p) => p.v) ?? (soVisivel ? undefined : l[0]);
  }
  #passar(soVisivel = false) {
    const prox = this.#sucessor(soVisivel);
    if (!prox) return;
    this.#descer({ t: 'passo', copia: this.comando.copia(), sala: this.sala }, prox.id);
    this.comando.fechar();
    this.comando = null;
    this.chefe = prox.id;
    this.mudo = 0;
  }
  #assumir() {
    const veio = this.sala.estado === 'jogo';
    // Quem sumiu começa fora; quem ainda estiver por aí reaparece no próximo sinal de vida.
    const caiu = (l) => (this.voltando ? l.id !== this.id : this.sumiu && l.id === this.chefe);
    const lugares = this.sala.lugares.map((l) => (l && caiu(l) ? { ...l, on: false } : l));
    this.comando = Comando.retomar(this.#base(), { ...this.sala, lugares }, this.copia);
    this.chefe = this.id;
    this.epoca++;
    this.pedido = this.voltando = null;
    this.sumiu = false;
    this.comando.anunciar();
    if (this.comando.estado === 'jogo') this.comando.abrir();
    else if (veio) this.comando.emitir({ t: 'erro', texto: ERROS.perdeu });
  }

  // ---------- rede ----------
  #ligar() {
    this.canal = new Canal(this.endereco, this.codigo, {
      aoReceber: (d) => this.#chegou(d),
      aoConectar: (on) => {
        this.mudo = 0;
        if (this.voltando) this.pedindoDesde = performance.now();
        this.#tela({ t: 'rede', on });
        if (!on) return;
        if (this.comando) { this.comando.perdoar(); this.comando.anunciar(); }
        else if (this.pedido) this.#insistir(); else this.#voltar();
      },
    }, this.espera);
  }
  #insistir() { this.pedidoEm = performance.now(); this.#pedir({ t: this.pedido, ...this.ficha }); }
  #voltar() {
    if (performance.now() - this.pedidoEm < 1000) return;
    this.pedidoEm = performance.now();
    this.#pedir({ t: 'voltar', ...this.ficha });
  }

  #chegou(d) {
    if (!d || typeof d !== 'object' || !idValido(d.de)) return;
    if (d.de === this.id) {
      // Mesma identidade em outra aba: vale a que abriu por último.
      if (d.up?.t === 'voltar' && d.aba !== this.aba) { this.#zerar(); this.#tela({ t: 'outraAba' }); }
      return;
    }
    if (d.up) {
      const up = this.comando && conferirPedido(d.up);
      if (up) this.comando.receber(d.de, up);
      return;
    }
    if (!Number.isInteger(d.ep) || d.ep < 1 || d.ep > MAX_EPOCA) return;
    const m = conferir(d.m, { codigo: this.codigo, eu: this.id });
    if (!m) return;
    if (m.t === 'passo') {
      if (d.para !== this.id || d.ep < this.epoca || this.comando) return;
      Object.assign(this, { epoca: d.ep, chefe: d.de, copia: m.copia, sala: m.sala });
      return this.#assumir();
    }
    if (d.ep < this.epoca || (d.ep === this.epoca && this.chefe && d.de !== this.chefe && d.de > this.chefe)) {
      // Alguém que dormiu ainda acha que comanda: avisa que já trocou.
      if (this.comando && performance.now() - this.comando.anunciado > 500) this.comando.anunciar();
      return;
    }
    if (this.comando) { this.comando.fechar(); this.comando = null; this.#voltar(); }
    this.epoca = d.ep;
    this.chefe = d.de;
    this.mudo = 0;
    if (!d.para || d.para === this.id) this.#entregar(m);
  }

  // Tudo o que vem de quem comanda passa por aqui, inclusive quando é este aparelho.
  #entregar(m) {
    if (m.t === 'copia') { this.copia = m.copia; return this.#gravar(); }
    if (m.t === 'erro' && m.fora) { this.#zerar(); return this.#tela({ t: 'erro', texto: m.texto }); }
    if (m.t === 'semVolta') { this.guarda.gravar(null); this.#zerar(); return this.#tela(m); }
    if (m.t === 'sala') {
      const estava = this.sentado;
      const dentro = m.lugares.some((l) => l?.id === this.id);
      if (this.comando) this.sala = m;
      if (!dentro) { if (estava && !this.pedido && !this.comando) this.#voltar(); return; }
      this.pedido = this.voltando = null;
      this.sala = m;
      if (m.estado !== 'jogo') { this.emJogo = false; this.copia = null; }
      else if (!this.emJogo && !this.comando) this.#voltarSeFaltar();
      this.#gravar();
      return this.#tela({ ...m, eu: this.id, treino: this.treino });
    }
    if (!this.sentado) return;
    if (m.t === 'inicio') {
      this.emJogo = true;
      this.abreEm = performance.now() + 1000 * (m.contagem || 0);
      return this.#tela({ ...m, time: m.jogadores.find((j) => j.id === this.id)?.time ?? 0, atraso: this.comando ? undefined : 0.3 });
    }
    if (m.t === 'estado') {
      if (!this.emJogo) return this.#voltarSeFaltar();
      return this.#tela(m);
    }
    this.#tela(m);
  }
  // Perdeu a abertura da partida: pede de novo, com uma folga para ela ainda chegar.
  #voltarSeFaltar() {
    clearTimeout(this.falta);
    this.falta = setTimeout(() => { if (this.sentado && !this.emJogo && !this.comando && this.sala.estado === 'jogo') this.#voltar(); }, 600);
  }

  #gravar() {
    this.guarda.gravar({ id: this.id, codigo: this.codigo, treino: this.treino, sala: this.sala, copia: this.copia, epoca: this.epoca, ficha: this.ficha, comandava: !!this.comando });
  }

  // ---------- ronda ----------
  #rondar() {
    this.ultima = performance.now();
    this.ronda = setInterval(() => this.#tique(), this.tempos.tique);
  }
  #tique() {
    const agora = performance.now(), passou = agora - this.ultima;
    this.ultima = agora;
    const dormiu = passou > this.tempos.tique * 3;
    if (this.comando) { if (dormiu) this.comando.perdoar(); return this.comando.tique(); }
    if (this.pedido) return this.#esperarSala(agora);
    if (!this.sentado || !this.canal?.conectado) return;
    if (agora - this.vivoEm >= this.tempos.batida) { this.vivoEm = agora; this.#pedir({ t: 'vivo', v: this.visivel() }); }
    // Na contagem do início ninguém fala nada, e isso não é sinal de queda.
    this.mudo = dormiu || agora < this.abreEm ? 0 : this.mudo + passou;
    const fila = this.sala.lugares.filter((l) => l?.on && l.id !== this.chefe).sort((a, b) => (b.v ? 1 : 0) - (a.v ? 1 : 0));
    const vez = Math.max(0, fila.findIndex((l) => l.id === this.id));
    const limite = (this.sala.estado === 'jogo' ? this.tempos.mudoJogo : this.tempos.mudoSala) + vez * this.tempos.fila;
    if (this.mudo > limite) { this.sumiu = true; this.#assumir(); }
  }
  #esperarSala(agora) {
    const ha = agora - this.pedindoDesde;
    // Ninguém respondeu à volta: este aparelho era o último e continua sozinho.
    if (this.voltando && this.canal.conectado && ha > this.tempos.volta) {
      if (this.voltando.comandava || this.copia) return this.#assumir();
      this.guarda.gravar(null); this.#zerar(); return this.#tela({ t: 'semVolta' });
    }
    if (this.voltando) { if (agora - this.pedidoEm >= this.tempos.pedir) this.#insistir(); return; }
    if (ha > this.tempos.desistir) { this.#zerar(); return this.#erro('Ninguém respondeu nessa sala. Confira o código.'); }
    if (ha > this.tempos.avisar) this.#tela({ t: 'procurando', codigo: this.codigo });
    if (agora - this.pedidoEm >= this.tempos.pedir) this.#insistir();
  }
}
