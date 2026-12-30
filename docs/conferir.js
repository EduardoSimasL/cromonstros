// Tudo o que chega de outro aparelho passa por aqui antes de ser usado ou mostrado.
// Quem tem o código da sala pode mandar qualquer coisa: só sai daqui o que tem a forma,
// o tamanho e os valores esperados. O resto vira null e é ignorado.
import { CARTAS, TIPOS, MODOS, LUGARES, baralhoValido } from './jogo/dados.js';

export const FRASES = ['Boa!', 'Ajuda aqui!', 'Todos no coração!', 'Valeu!'];
export const ERROS = {
  comecou: 'Essa partida já começou. Espere acabar e tente de novo.',
  baralho: 'Seu baralho precisa de 8 cromos diferentes.',
  cheia: 'Essa sala já está cheia.',
  perdeu: 'A partida se perdeu quando a conexão caiu.',
};
export const limparNome = (n) => (typeof n === 'string' ? n.slice(0, 200).replace(/[\p{C}<>]/gu, '').trim().slice(0, 14) : '') || 'Colecionador';

class Ruim extends Error {}
const falha = () => { throw new Ruim(); };
const num = (v, a, b) => (typeof v === 'number' && v >= a && v <= b ? v : falha());
const int = (v, a, b) => (Number.isInteger(v) ? num(v, a, b) : falha());
const um = (v, lista) => (lista.includes(v) ? v : falha());
const chave = (v, tabela) => (typeof v === 'string' && Object.hasOwn(tabela, v) ? v : falha());
const sim = (v) => v === true;
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : falha());
const lista = (v, a, b, f) => (Array.isArray(v) && v.length >= a && v.length <= b ? v.map(f) : falha());
const carta = (v) => chave(v, CARTAS);
const tipo = (v) => chave(v, TIPOS);

export const idValido = (v) => typeof v === 'string' && /^[a-z0-9]{10}$/.test(v);
const id = (v) => (idValido(v) ? v : falha());
const idJogador = (v) => (typeof v === 'string' && /^bot\d$/.test(v) ? v : id(v));
const ref = (v) => int(v, -2, 1e6);
const modo = (v) => (typeof v === 'number' ? um(v, Object.keys(MODOS).map(Number)) : falha());
const X = (v) => num(v, -200, 2000);

const EVENTOS = {
  golpe: (e) => ({ de: ref(e.de), para: ref(e.para), v: num(e.v, 0, 10), l: int(e.l, 0, 1), p: tipo(e.p) }),
  dano: (e) => ({ id: ref(e.id), d: int(e.d, 0, 1e5), m: num(e.m, 0, 4) }),
  evoluiu: (e) => ({ id: ref(e.id), f: int(e.f, 1, 2) }),
  colou: (e) => ({ c: carta(e.c), x: X(e.x), y: X(e.y), t: int(e.t, 0, 1) }),
  impacto: (e) => ({ c: carta(e.c), x: X(e.x), y: X(e.y) }),
  cura: (e) => ({ x: X(e.x), y: X(e.y) }),
  vento: (e) => ({ x: X(e.x), y: X(e.y) }), sono: (e) => ({ id: ref(e.id) }), roubou: (e) => ({ t: int(e.t, 0, 1), x: X(e.x), y: X(e.y) }),
  raio: (e) => ({ ids: lista(e.ids, 1, 4, ref) }),
  combo: (e) => ({ n: um(e.n, ['choque', 'fogareu', 'congela']), x: X(e.x), y: X(e.y) }),
  escudoQuebrou: (e) => ({ t: int(e.t, 0, 1) }), escudoTrocou: (e) => ({ t: int(e.t, 0, 1) }), escudoVoltou: (e) => ({ t: int(e.t, 0, 1) }),
  caiu: (e) => ({ id: ref(e.id) }), prorrogacao: () => ({}),
};

const mao = (e) => e && { n: num(obj(e).n, 0, 10), h: lista(e.h, 4, 4, carta), x: carta(e.x) };
const retrato = (m, eu) => ({
  t: 'estado', k: num(m.k, 0, 600), f: um(m.f, ['normal', 'prorrogacao']), r: int(m.r, 1, 3),
  m: lista(m.m, 0, 300, (a) => (Array.isArray(a) && a.length === 8 ? [
    int(a[0], 1, 1e6), int(a[1], 0, Object.keys(CARTAS).length - 1), int(a[2], 0, 1), X(a[3]), X(a[4]), int(a[5], 0, 100), int(a[6], 0, 2), int(a[7], 0, 1023),
  ] : falha())),
  c: lista(m.c, 2, 2, (c) => ({ v: num(obj(c).v, 0, 1e6), x: num(c.x, 1, 1e6), e: num(c.e, 0, 1e6), xe: num(c.xe, 1, 1e6), p: tipo(c.p), q: tipo(c.q), s: num(c.s, -5, 100), a: num(c.a, 0, 100) })),
  ev: lista(m.ev, 0, 1000, (e) => ({ e: chave(obj(e).e, EVENTOS), ...EVENTOS[e.e](e) })),
  eu: mao(Object.hasOwn(obj(m.eus), eu) ? m.eus[eu] : undefined),
});

const MENSAGENS = {
  sala: (m, { codigo }) => {
    const n = modo(m.modo);
    return {
      codigo: um(m.codigo, [codigo]), modo: n, nivel: um(m.nivel, ['facil', 'normal', 'dificil']), estado: um(m.estado, ['espera', 'jogo', 'fim']),
      dono: m.dono == null ? undefined : id(m.dono),
      lugares: lista(m.lugares, n * 2, n * 2, (l) => l && { id: id(obj(l).id), nome: limparNome(l.nome), on: sim(l.on), v: sim(l.v), baralho: baralhoValido(l.baralho) ? [...l.baralho] : falha() }),
    };
  },
  inicio: (m, { eu }) => {
    const n = modo(m.modo);
    return {
      modo: n, contagem: int(m.contagem, 0, 5), estado: retrato(obj(m.estado), eu),
      jogadores: lista(m.jogadores, n * 2, n * 2, (j) => ({ id: idJogador(obj(j).id), nome: limparNome(j.nome), time: int(j.time, 0, 1), bot: sim(j.bot) })),
    };
  },
  estado: (m, { eu }) => retrato(m, eu),
  fim: (m) => ({
    vencedor: m.vencedor === null ? null : int(m.vencedor, 0, 1), motivo: um(m.motivo, ['coracao', 'tempo', 'prorrogacao']), tempo: num(m.tempo, 0, 600), vidas: lista(m.vidas, 2, 2, (v) => int(v, 0, 100)),
    jogadores: lista(m.jogadores, 2, 6, (j) => ({ nome: limparNome(obj(j).nome), time: int(j.time, 0, 1), bot: sim(j.bot), dano: int(j.dano, 0, 1e6), destaque: j.destaque === null ? null : carta(j.destaque) })),
  }),
  copia: (m) => ({ copia: m.copia === null ? null : copia(m.copia) }),
  passo: (m, eu) => ({ copia: m.copia === null ? null : copia(m.copia), sala: { t: 'sala', ...MENSAGENS.sala(obj(m.sala), eu) } }),
  mao: (m) => ({ eu: mao(obj(m.eu)) }),
  frase: (m) => ({ id: id(m.id), texto: um(m.texto, FRASES) }),
  recusado: (m) => ({ r: um(m.r, ['energia', 'lugar', 'carta', 'indisponivel']) }),
  erro: (m) => ({ texto: um(m.texto, Object.values(ERROS)), fora: sim(m.fora) }),
  semVolta: () => ({}),
};

// A cópia da partida: limites de tamanho, números finitos, textos curtos e cartas que existem.
function copia(o) {
  let itens = 0;
  const olhar = (v, fundo) => {
    if (++itens > 20000 || fundo > 5) falha();
    if (v === null || typeof v === 'boolean') return;
    if (typeof v === 'number') return void num(v, -1e10, 1e10);
    if (typeof v === 'string') return void (v.length > 24 && falha());
    if (typeof v !== 'object') falha();
    for (const [k, x] of Object.entries(v)) { if (k === '__proto__') falha(); olhar(x, fundo + 1); }
  };
  olhar(obj(o), 0);
  const n = modo(o.modo);
  num(o.tempo, 0, 600); um(o.fase, ['normal', 'prorrogacao']); int(o.proximoId, 1, 1e6); int(o.semente, 0, 2 ** 32);
  lista(o.jogadores, n * 2, n * 2, (j) => { idJogador(obj(j).id); int(j.time, 0, 1); num(j.energia, 0, 10); lista(j.mao, 4, 4, carta); lista(j.fila, 4, 4, carta); Object.keys(obj(j.porCarta)).forEach(carta); });
  lista(o.coracoes, 2, 2, (c, t) => { um(obj(c).time, [t]); if (c.ehCoracao !== true) falha(); lista(c.roda, 1, 18, tipo); int(c.giro, 0, 1e5); for (const k of ['x', 'y', 'raio', 'vida', 'max', 'escudo', 'maxEscudo', 'troca', 'exposto', 'recarga']) num(c[k], -1e6, 1e6); });
  lista(o.monstros, 0, 400, (m) => { int(obj(m).id, 1, 1e6); carta(m.idCarta); int(m.time, 0, 1); int(m.forma, 0, 2); int(m.trilha, 0, MODOS[n].trilhas - 1); int(m.lugar, -1, LUGARES.length - 1); if (!o.jogadores.some((j) => j.id === m.dono)) falha(); lista(m.socos, 0, 500, (s) => s); for (const k of ['x', 'y', 'raio', 'vida', 'max', 'xp', 'entra', 'procura', 'recarga', 'poder', 'molhado', 'queima', 'lento', 'parado', 'veneno', 'sono', 'la']) num(m[k], -1e6, 1e6); });
  lista(o.golpes, 0, 1000, (g) => { num(obj(g).em, -10, 10); num(g.dano, 0, 1e5); int(g.origem, -2, 1e6); int(g.alvo, -2, 1e6); if (g.monstro !== null) int(g.monstro, 1, 1e6); });
  return o;
}

/** Mensagem de quem comanda, limpa; null se algo estiver fora do esperado. */
export function conferir(m, contexto) {
  try { return { t: chave(obj(m).t, MENSAGENS), ...MENSAGENS[m.t](m, contexto) }; } catch (e) { if (e instanceof Ruim) return null; throw e; }
}

/** Pedido de um jogador a quem comanda. Os valores são conferidos de novo onde cada um é usado. */
const PEDIDOS = {
  entrar: (m) => ({ nome: limparNome(m.nome), baralho: m.baralho }), voltar: (m) => ({ nome: limparNome(m.nome), baralho: m.baralho }),
  vivo: (m) => ({ v: sim(m.v) }), baralho: (m) => ({ baralho: m.baralho }),
  jogar: (m) => ({ i: int(m.i, 0, 3), c: carta(m.c), x: X(m.x), y: X(m.y) }),
  lugar: (m) => ({ i: int(m.i, 0, 5) }), frase: (m) => ({ i: int(m.i, 0, FRASES.length - 1) }),
  comecar: () => ({}), sair: () => ({}), caiu: () => ({}),
};
export function conferirPedido(m) {
  try { return { t: chave(obj(m).t, PEDIDOS), ...PEDIDOS[m.t](m) }; } catch (e) { if (e instanceof Ruim) return null; throw e; }
}
