// A partida inteira roda aqui, no aparelho que comanda a sala. Os outros só desenham o que recebem.
import {
  MUNDO, TICK, CARTAS, IDS_CARTAS, MODOS, REGRAS, ORDEM_TIPOS,
  multiplicador, fraquezasDe, yTrilha, trilhaMaisPerto,
} from './dados.js';
import { pensar } from './bot.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const entre = (v, a, b) => Math.min(b, Math.max(a, v));

export function sorteador(semente) {
  let s = semente >>> 0;
  const proximo = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  proximo.estado = () => s;
  return proximo;
}

// Só entram na roda de escudos os tipos que alguma carta do jogo consegue quebrar com vantagem.
const ATAQUES = new Set(IDS_CARTAS.map((id) => CARTAS[id].tipos[0]));
export const TIPOS_ESCUDO = ORDEM_TIPOS.filter((t) => fraquezasDe(t).some((f) => ATAQUES.has(f)));

export class Partida {
  constructor({ modo, jogadores, semente = Date.now(), puxar = REGRAS.puxar }) {
    this.puxar = puxar;
    this.modo = modo;
    this.regra = MODOS[modo];
    this.sorte = sorteador(semente);
    this.tempo = 0;
    this.fase = 'normal';
    this.fim = null;
    this.proximoId = 1;
    this.monstros = [];
    this.golpes = [];
    this.eventos = [];
    this.jogadores = jogadores.map((j) => this.#novoJogador(j));
    this.coracoes = [0, 1].map((time) => this.#novoCoracao(time));
  }

  #embaralhar(lista) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(this.sorte() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }

  #novoJogador({ id, nome, time, baralho, bot = false, nivel = 'normal' }) {
    const fila = this.#embaralhar(baralho);
    return {
      id, nome, time, bot, nivel, energia: REGRAS.energiaInicial,
      mao: fila.splice(0, 4), fila, pensa: 1 + this.sorte(),
      danoCoracao: 0, porCarta: {},
    };
  }

  #novoCoracao(time) {
    const max = REGRAS.coracao * this.regra.fator;
    const maxEscudo = REGRAS.escudo * this.regra.fator;
    return {
      ehCoracao: true, time, x: time ? MUNDO.L - MUNDO.coracaoX : MUNDO.coracaoX, y: MUNDO.coracaoY,
      raio: MUNDO.raioCoracao, vida: max, max, escudo: maxEscudo, maxEscudo,
      roda: this.#embaralhar(TIPOS_ESCUDO), giro: 0,
      troca: REGRAS.trocaEscudo, exposto: 0, recarga: 0,
    };
  }

  tipoEscudo(time) { const c = this.coracoes[time]; return c.roda[c.giro % c.roda.length]; }
  proximoEscudo(time) { const c = this.coracoes[time]; return c.roda[(c.giro + 1) % c.roda.length]; }

  get ritmo() {
    if (this.fase === 'prorrogacao') return 3;
    return this.tempo >= REGRAS.duracao - REGRAS.dobro ? 2 : 1;
  }

  jogar(idJogador, posicao, x, y) {
    const j = this.jogadores.find((p) => p.id === idJogador);
    if (!j || this.fim) return 'indisponivel';
    const carta = CARTAS[j.mao[posicao]];
    if (!carta) return 'carta';
    if (!Number.isFinite(x) || !Number.isFinite(y)) return 'lugar';
    if (j.energia < carta.custo) return 'energia';
    const meu = j.time ? MUNDO.L - x : x;
    if (meu > MUNDO.limite + 1) return 'lugar';
    const px = entre(meu, 60, MUNDO.limite);
    const cx = j.time ? MUNDO.L - px : px;
    const cy = entre(y, 50, MUNDO.A - 30);

    j.energia -= carta.custo;
    const idCarta = j.mao[posicao];
    j.mao[posicao] = j.fila.shift();
    j.fila.push(idCarta);
    const n = carta.qtd ?? 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.#nascer(idCarta, j, cx + (n > 1 ? Math.cos(a) * 34 : 0), cy + (n > 1 ? Math.sin(a) * 34 : 0));
    }
    this.eventos.push({ e: 'colou', c: idCarta, x: Math.round(cx), y: Math.round(cy), t: j.time });
    return 'ok';
  }

  #nascer(idCarta, dono, x, y) {
    const c = CARTAS[idCarta];
    this.monstros.push({
      id: this.proximoId++, idCarta, carta: c, dono, time: dono.time, x, y, raio: c.raio,
      vida: c.vida, max: c.vida, forma: 0, xp: 0, entra: 0.8, alvo: null, procura: 0, recarga: 0.2,
      trilha: trilhaMaisPerto(this.modo, x, y), socos: new Set(), dura: c.dura ?? Infinity,
      rolando: idCarta === 'moenda', enterrado: idCarta === 'cavuco', cura: 1,
      molhado: 0, queima: 0, donoQueima: null, lento: 0, parado: 0,
    });
  }

  tick(dt = TICK) {
    if (this.fim) return;
    this.tempo += dt;
    for (const j of this.jogadores) {
      j.energia = Math.min(REGRAS.energiaMax, j.energia + dt * this.regra.energia * this.ritmo);
      if (j.bot) pensar(this, j, dt);
    }
    for (const c of this.coracoes) this.#coracao(c, dt);
    for (const m of this.monstros) this.#monstro(m, dt);
    this.#resolverGolpes(dt);
    this.#afastar();
    this.#limpar();
    this.#conferirFim();
  }

  // ---------- coração ----------
  #coracao(c, dt) {
    if (c.exposto > 0) {
      c.exposto -= dt;
      if (c.exposto <= 0) {
        c.exposto = 0; c.giro++; c.escudo = c.maxEscudo; c.troca = REGRAS.trocaEscudo;
        this.eventos.push({ e: 'escudoVoltou', t: c.time });
      }
    } else {
      c.troca -= dt;
      if (c.troca <= 0) {
        c.giro++; c.troca += REGRAS.trocaEscudo;
        this.eventos.push({ e: 'escudoTrocou', t: c.time });
      }
    }
    c.recarga -= dt;
    if (c.recarga > 0) return;
    let alvo = null, d = REGRAS.coracaoAlcance + c.raio;
    for (const m of this.monstros) {
      if (m.time === c.time || m.enterrado || m.entra > 0) continue;
      const dm = dist(m, c) - m.raio;
      if (dm < d) { d = dm; alvo = m; }
    }
    if (!alvo) return;
    c.recarga = REGRAS.coracaoCadencia;
    this.#disparar(c, alvo, REGRAS.coracaoDano * Math.sqrt(this.regra.fator), null, d);
  }

  // ---------- monstros ----------
  #visivel(m) { return m.vida > 0 && !m.enterrado; }

  #podeMirar(m, alvo) {
    return alvo.time !== m.time && this.#visivel(alvo)
      && !(alvo.carta.voa && !m.carta.voa && m.carta.alcance < 100)
      && multiplicador(m.carta.tipos[0], alvo.carta.tipos) > 0;
  }

  #monstro(m, dt) {
    if (m.vida <= 0) return;
    if (m.entra > 0) { m.entra -= dt; return; }
    m.dura -= dt;
    if (m.dura <= 0) { m.vida = 0; return; }
    m.molhado = Math.max(0, m.molhado - dt);
    m.lento = Math.max(0, m.lento - dt);
    if (m.queima > 0) {
      m.queima -= dt;
      this.#ferir(m, 24 * dt, 1, m.donoQueima, true);
      if (m.vida <= 0) return;
    }
    if (m.idCarta === 'repolhao') m.vida = Math.min(m.max, m.vida + m.max * 0.028 * dt);
    if (m.idCarta === 'meiucha') this.#curar(m, dt);
    if (m.parado > 0) { m.parado -= dt; return; }

    m.recarga -= dt;
    m.procura -= dt;
    const inimigo = this.coracoes[1 - m.time];
    if (m.procura <= 0 || (m.alvo && !m.alvo.ehCoracao && !this.#visivel(m.alvo))) {
      const antes = m.alvo;
      m.alvo = this.#escolherAlvo(m, inimigo);
      m.procura = 0.25;
      // Venceu a isca: segue pela trilha dela. Usar a própria posição quase nunca mudaria nada,
      // porque o monstro para de andar assim que o alvo entra no alcance.
      if (this.puxar && antes && !antes.ehCoracao && antes.vida <= 0 && !m.alvo) m.trilha = trilhaMaisPerto(this.modo, antes.x, antes.y);
    }
    const alcance = m.carta.alcance;
    const vel = m.carta.vel * (m.lento > 0 ? 0.6 : 1);

    if (m.rolando) return this.#rolar(m, inimigo, dt);
    if (m.enterrado) return this.#cavar(m, inimigo, dt);

    if (m.alvo) {
      const d = dist(m, m.alvo) - m.raio - m.alvo.raio;
      if (d <= alcance) {
        if (m.recarga <= 0) this.#atacar(m, m.alvo, d);
        return;
      }
      if (vel) this.#irPara(m, m.alvo.x, m.alvo.y, vel * dt);
      return;
    }
    if (vel) this.#seguirTrilha(m, vel * dt);
  }

  #escolherAlvo(m, coracao) {
    const dCoracao = dist(m, coracao) - m.raio - coracao.raio;
    if (m.idCarta === 'pipaco') return dCoracao < 260 ? coracao : null;
    const visao = m.carta.vel ? Math.max(m.carta.alcance + 50, 190) : m.carta.alcance;
    // Quem fica parado guarda o lugar inteiro; quem anda só cruza de trilha se o inimigo estiver perto.
    const vizinha = m.carta.vel ? this.regra.vizinha : Infinity;
    const minha = trilhaMaisPerto(this.modo, m.x, m.y);
    let melhor = null, nota = Infinity;
    for (const o of this.monstros) {
      if (!this.#podeMirar(m, o) || o.entra > 0) continue;
      const d = dist(m, o) - m.raio - o.raio;
      if (d > visao || (d > vizinha && trilhaMaisPerto(this.modo, o.x, o.y) !== minha)) continue;
      const n = d - (o === m.alvo ? 40 : 0);
      if (n < nota) { nota = n; melhor = o; }
    }
    return melhor ?? (m.carta.vel && dCoracao <= Math.max(m.carta.alcance, 150) ? coracao : null);
  }

  #irPara(m, x, y, passo) {
    const d = Math.hypot(x - m.x, y - m.y) || 1;
    m.x += ((x - m.x) / d) * Math.min(passo, d);
    m.y += ((y - m.y) / d) * Math.min(passo, d);
  }

  #seguirTrilha(m, passo) {
    const dir = m.time ? -1 : 1;
    const px = m.x + dir * 70;
    this.#irPara(m, px, yTrilha(this.modo, m.trilha, px), passo);
  }

  #emArea(time, x, y, r, fn) {
    for (const o of this.monstros) {
      if (o.time !== time && this.#visivel(o) && Math.hypot(o.x - x, o.y - y) <= r + o.raio) fn(o);
    }
  }

  #rolar(m, coracao, dt) {
    this.#seguirTrilha(m, 175 * dt);
    const perto = this.monstros.some((o) => o.time !== m.time && this.#visivel(o) && !o.carta.voa
      && dist(m, o) < m.raio + o.raio + 8);
    const noCoracao = dist(m, coracao) < m.raio + coracao.raio + 14;
    if (!perto && !noCoracao) return;
    m.rolando = false;
    this.eventos.push({ e: 'impacto', x: Math.round(m.x), y: Math.round(m.y), c: m.idCarta });
    this.#emArea(m.time, m.x, m.y, 60, (o) => {
      if (o.carta.voa) return;
      this.#acertar(m, o, 150 * REGRAS.bonusForma[m.forma]);
      if (o.carta.vel) { o.x += (m.time ? -1 : 1) * 46; o.parado = Math.max(o.parado, 0.5); }
    });
    if (noCoracao) this.#acertar(m, coracao, 150);
  }

  #cavar(m, coracao, dt) {
    this.#seguirTrilha(m, m.carta.vel * dt);
    const perto = this.monstros.some((o) => this.#podeMirar(m, o) && o.entra <= 0 && dist(m, o) < m.raio + o.raio + 14);
    if (!perto && dist(m, coracao) > m.raio + coracao.raio + 20) return;
    m.enterrado = false;
    m.recarga = 0.5;
    this.eventos.push({ e: 'impacto', x: Math.round(m.x), y: Math.round(m.y), c: m.idCarta });
    this.#emArea(m.time, m.x, m.y, 70, (o) => { if (!o.carta.voa) this.#acertar(m, o, 120); });
  }

  #curar(m, dt) {
    m.cura -= dt;
    if (m.cura > 0) return;
    m.cura = 1.5;
    let curou = false;
    for (const o of this.monstros) {
      if (o.time === m.time && o !== m && o.vida > 0 && o.vida < o.max && o.carta.vel && dist(m, o) < 170) {
        o.vida = Math.min(o.max, o.vida + 42 * REGRAS.bonusForma[m.forma]);
        curou = true;
      }
    }
    if (curou) this.eventos.push({ e: 'cura', x: Math.round(m.x), y: Math.round(m.y) });
  }

  // ---------- combate ----------
  #atacar(m, alvo, d) {
    m.recarga = m.carta.cadencia * (m.lento > 0 ? 1.3 : 1);
    let dano = m.carta.dano * REGRAS.bonusForma[m.forma];
    if (m.idCarta === 'luvante') {
      const chave = alvo.ehCoracao ? 'coracao' : alvo.id;
      if (!m.socos.has(chave)) { dano *= 2; m.socos.add(chave); }
    }
    this.#disparar(m, alvo, dano, m, d);
  }

  #disparar(origem, alvo, dano, monstro, d) {
    const longe = d > 60;
    const voo = longe ? d / 620 : 0.14;
    this.golpes.push({ em: voo, origem, alvo, dano, monstro });
    this.eventos.push({
      e: 'golpe', de: monstro ? monstro.id : -1 - origem.time, para: alvo.ehCoracao ? -1 - alvo.time : alvo.id,
      v: +voo.toFixed(2), l: longe ? 1 : 0, p: monstro ? monstro.carta.tipos[0] : this.tipoEscudo(origem.time),
    });
  }

  #resolverGolpes(dt) {
    const agora = [];
    this.golpes = this.golpes.filter((g) => { g.em -= dt; if (g.em <= 0) { agora.push(g); return false; } return true; });
    for (const g of agora) {
      if (!g.alvo.ehCoracao && !this.#visivel(g.alvo)) continue;
      if (!g.monstro) {
        const exposto = g.origem.exposto > 0;
        const tipo = this.tipoEscudo(g.origem.time);
        // O coração nunca fica indefeso: imunidade vira resistência no pulso dele.
        this.#ferir(g.alvo, g.dano, exposto ? 1 : Math.max(0.5, multiplicador(tipo, g.alvo.carta.tipos)), null);
        continue;
      }
      this.#acertar(g.monstro, g.alvo, g.dano);
      if (g.monstro.idCarta === 'fiozo') this.#corrente(g.monstro, g.alvo, g.dano * 0.6);
    }
  }

  #corrente(m, alvo, dano) {
    const pulos = this.monstros
      .filter((o) => o !== alvo && o.time !== m.time && this.#visivel(o) && dist(o, alvo) < 150)
      .sort((a, b) => dist(a, alvo) - dist(b, alvo)).slice(0, 2);
    if (!pulos.length) return;
    this.eventos.push({ e: 'raio', ids: [alvo.ehCoracao ? -1 - alvo.time : alvo.id, ...pulos.map((o) => o.id)] });
    for (const o of pulos) this.#acertar(m, o, dano);
  }

  #acertar(m, alvo, dano) {
    const tipo = m.carta.tipos[0];
    if (alvo.ehCoracao) return this.#ferirCoracao(alvo, dano, tipo, m);
    const mult = multiplicador(tipo, alvo.carta.tipos);
    this.#ferir(alvo, dano, mult, m);
    if (!mult) return;

    if (tipo === 'eletrico' && alvo.molhado > 0) this.#combo('choque', m, alvo, 60, (o) => { o.parado = Math.max(o.parado, 0.7); });
    if (tipo === 'voador' && alvo.queima > 0) this.#combo('fogareu', m, alvo, 85);
    if (tipo === 'gelo' && alvo.molhado > 0) {
      alvo.molhado = 0; alvo.parado = Math.max(alvo.parado, 1.3);
      this.eventos.push({ e: 'combo', n: 'congela', x: Math.round(alvo.x), y: Math.round(alvo.y) });
    }
    if (m.idCarta === 'baldrego') alvo.molhado = 4;
    if (m.idCarta === 'fornalho') { alvo.queima = 2.6; alvo.donoQueima = m; }
    if (m.idCarta === 'picolino') alvo.lento = 2;
  }

  #combo(nome, m, alvo, dano, extra) {
    alvo.molhado = nome === 'choque' ? 0 : alvo.molhado;
    alvo.queima = nome === 'fogareu' ? 0 : alvo.queima;
    this.eventos.push({ e: 'combo', n: nome, x: Math.round(alvo.x), y: Math.round(alvo.y) });
    this.#emArea(m.time, alvo.x, alvo.y, 95, (o) => { this.#ferir(o, dano, 1, m); extra?.(o); });
  }

  #ferir(alvo, bruto, mult, autor, silencioso = false) {
    if (alvo.vida <= 0) return;
    const protegido = this.monstros.some((o) => o.idCarta === 'baldrego' && o !== alvo && o.time === alvo.time && o.vida > 0 && dist(o, alvo) < 150);
    const dano = Math.min(alvo.vida, bruto * mult * (protegido ? 0.75 : 1));
    alvo.vida -= dano;
    if (!silencioso) this.eventos.push({ e: 'dano', id: alvo.id, d: Math.round(dano), m: mult });
    if (autor) this.#treinar(autor, dano);
    if (alvo.vida <= 0.01) alvo.vida = 0;
  }

  #ferirCoracao(c, bruto, tipo, m) {
    if (this.fim) return;
    let dano, mult = 1;
    if (c.exposto > 0) {
      dano = Math.min(c.vida, bruto);
      c.vida -= dano;
      m.dono.danoCoracao += dano;
    } else {
      mult = multiplicador(tipo, [this.tipoEscudo(c.time)]);
      dano = Math.min(c.escudo, bruto * mult);
      c.escudo -= dano;
      if (c.escudo <= 0) {
        c.escudo = 0; c.exposto = REGRAS.exposto;
        this.eventos.push({ e: 'escudoQuebrou', t: c.time, j: m.dono.nome });
      }
    }
    this.eventos.push({ e: 'dano', id: -1 - c.time, d: Math.round(dano), m: mult });
    this.#treinar(m, dano * 0.6);
  }

  #treinar(m, dano) {
    const p = m.dono.porCarta;
    p[m.idCarta] = (p[m.idCarta] ?? 0) + dano;
    if (m.vida <= 0 || m.forma >= 2) return;
    m.xp += dano;
    if (m.xp < REGRAS.evolui[m.forma] * m.carta.vida * (m.carta.qtd ?? 1)) return;
    const antes = REGRAS.bonusForma[m.forma];
    m.forma++;
    const ganho = REGRAS.bonusForma[m.forma] / antes;
    m.max *= ganho;
    m.vida = Math.min(m.max, m.vida * ganho + m.max * 0.2);
    this.eventos.push({ e: 'evoluiu', id: m.id, f: m.forma });
  }

  // ---------- fim de cada passo ----------
  #afastar() {
    const l = this.monstros;
    for (let i = 0; i < l.length; i++) {
      for (let k = i + 1; k < l.length; k++) {
        const a = l[i], b = l[k];
        if (!!a.carta.voa !== !!b.carta.voa || a.enterrado || b.enterrado || a.rolando || b.rolando) continue;
        const min = (a.raio + b.raio) * 0.9;
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d < 0.01) { dx = 0.6; dy = a.id % 2 ? 1 : -1; d = Math.hypot(dx, dy); }
        const f = ((min - d) / d) * 0.25;
        if (a.carta.vel) { a.x -= dx * f; a.y -= dy * f; }
        if (b.carta.vel) { b.x += dx * f; b.y += dy * f; }
      }
    }
    for (const m of l) {
      m.x = entre(m.x, 40, MUNDO.L - 40);
      m.y = entre(m.y, 40, MUNDO.A - 20);
      for (const c of this.coracoes) {
        if (m.carta.voa || m.enterrado) continue;
        const d = dist(m, c) || 1, min = c.raio + m.raio * 0.8;
        if (d < min) { m.x = c.x + ((m.x - c.x) / d) * min; m.y = c.y + ((m.y - c.y) / d) * min; }
      }
    }
  }

  #limpar() {
    this.monstros = this.monstros.filter((m) => {
      if (m.vida > 0) return true;
      this.eventos.push({ e: 'caiu', id: m.id });
      return false;
    });
  }

  #conferirFim() {
    const [a, b] = this.coracoes;
    if (a.vida <= 0 || b.vida <= 0) return this.#encerrar(a.vida <= 0 && b.vida <= 0 ? null : a.vida <= 0 ? 1 : 0, 'coracao');
    const pa = a.vida / a.max, pb = b.vida / b.max;
    const lider = Math.abs(pa - pb) < 0.005 ? null : pa > pb ? 0 : 1;
    if (this.fase === 'normal' && this.tempo >= REGRAS.duracao) {
      if (lider !== null) return this.#encerrar(lider, 'tempo');
      this.fase = 'prorrogacao';
      this.eventos.push({ e: 'prorrogacao' });
    } else if (this.fase === 'prorrogacao') {
      if (lider !== null) return this.#encerrar(lider, 'prorrogacao');
      if (this.tempo >= REGRAS.duracao + REGRAS.prorrogacao) this.#encerrar(null, 'tempo');
    }
  }

  #encerrar(vencedor, motivo) {
    this.fim = {
      vencedor, motivo, tempo: Math.round(this.tempo),
      vidas: this.coracoes.map((c) => Math.round((c.vida / c.max) * 100)),
      jogadores: this.jogadores.map((j) => {
        const melhor = Object.entries(j.porCarta).sort((x, y) => y[1] - x[1])[0];
        return { nome: j.nome, time: j.time, bot: j.bot, dano: Math.round(j.danoCoracao), destaque: melhor?.[0] ?? null };
      }),
    };
  }

  // ---------- cópia, para outro aparelho continuar a partida ----------
  exportar() {
    const todos = new Map(this.monstros.map((m) => [m.id, m]));
    // Quem já caiu ainda pode ser citado: o golpe dele está no ar ou a queimadura continua.
    const citar = (o) => { if (o && !o.ehCoracao && !todos.has(o.id)) todos.set(o.id, o); };
    for (const m of this.monstros) { citar(m.alvo); citar(m.donoQueima); }
    for (const g of this.golpes) { citar(g.origem); citar(g.alvo); citar(g.monstro); }
    const vivos = new Set(this.monstros);
    const ref = (o) => (!o ? null : o.ehCoracao ? -1 - o.time : todos.has(o.id) ? o.id : null);
    return {
      modo: this.modo, puxar: this.puxar, semente: this.sorte.estado(), tempo: this.tempo, fase: this.fase,
      proximoId: this.proximoId, jogadores: this.jogadores, coracoes: this.coracoes,
      monstros: [...todos.values()].map(({ carta, ...m }) => ({
        ...m, dono: m.dono.id, alvo: ref(m.alvo), donoQueima: ref(m.donoQueima), socos: [...m.socos],
        dura: Number.isFinite(m.dura) ? m.dura : null, fora: !vivos.has(todos.get(m.id)),
      })),
      golpes: this.golpes.map((g) => ({ ...g, origem: ref(g.origem), alvo: ref(g.alvo), monstro: ref(g.monstro) })),
    };
  }

  static importar(copia) {
    const o = JSON.parse(JSON.stringify(copia));
    const p = new Partida({ modo: o.modo, jogadores: [], semente: 0, puxar: o.puxar });
    Object.assign(p, { tempo: o.tempo, fase: o.fase, proximoId: o.proximoId, jogadores: o.jogadores, coracoes: o.coracoes });
    p.sorte = sorteador(o.semente);
    const mapa = new Map(o.monstros.map((m) => [m.id, m]));
    const achar = (id) => (id === null ? null : id < 0 ? p.coracoes[-1 - id] : mapa.get(id) ?? null);
    for (const m of o.monstros) {
      Object.assign(m, {
        carta: CARTAS[m.idCarta], dono: p.jogadores.find((j) => j.id === m.dono), alvo: achar(m.alvo),
        donoQueima: achar(m.donoQueima), socos: new Set(m.socos), dura: m.dura ?? Infinity,
      });
    }
    p.monstros = o.monstros.filter((m) => !m.fora);
    for (const m of o.monstros) delete m.fora;
    p.golpes = o.golpes.map((g) => ({ ...g, origem: achar(g.origem), alvo: achar(g.alvo), monstro: achar(g.monstro) }));
    return p;
  }

  tirarEventos() { const e = this.eventos; this.eventos = []; return e; }

  // Retrato enviado a cada jogador; energia e mão são só dele.
  retrato(eventos) {
    return {
      t: 'estado', k: +this.tempo.toFixed(2), f: this.fase, r: this.ritmo,
      m: this.monstros.map((m) => [
        m.id, IDS_CARTAS.indexOf(m.idCarta), m.time, Math.round(m.x), Math.round(m.y),
        Math.ceil((m.vida / m.max) * 100), m.forma,
        (m.entra > 0 ? 1 : 0) | (m.rolando ? 2 : 0) | (m.enterrado ? 4 : 0) | (m.molhado > 0 ? 8 : 0)
        | (m.queima > 0 ? 16 : 0) | (m.lento > 0 ? 32 : 0) | (m.parado > 0 ? 64 : 0),
      ]),
      c: this.coracoes.map((c) => ({
        v: Math.ceil(c.vida), x: c.max, e: Math.ceil(c.escudo), xe: c.maxEscudo,
        p: this.tipoEscudo(c.time), q: this.proximoEscudo(c.time), s: +c.troca.toFixed(1), a: +c.exposto.toFixed(1),
      })),
      ev: eventos,
    };
  }
  particular(id) {
    const j = this.jogadores.find((p) => p.id === id);
    return j && { n: +j.energia.toFixed(2), h: j.mao, x: j.fila[0] };
  }
}
