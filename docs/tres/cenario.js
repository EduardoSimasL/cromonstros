// Quintal: as peças do jogo (coração, base, escudo…) e o jardim em volta do campo.
import { esculpir, PASSO, esf, elip, tubo, caixa, balde, aro, gira, pinta, enruga, une } from './massa.js';
import { MUNDO, yTrilha } from '../jogo/dados.js';
const { sin, cos, min, max, hypot, sqrt, PI } = Math;
const varios = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

const base = (cor, claro) => ({ pecas: [{ f: une(0.03, balde([0, 0.1, 0], 0.1, 0.62, 0.56, 0.05, cor), balde([0, 0.26, 0], 0.08, 0.46, 0.4, 0.05, claro), aro([0, 0.2, 0], 0.55, 0.04, '#fff3d8')), h: 0.045 }] });
// Rachadura em zigue-zague, só no coração que já perdeu metade da vida.
const fenda = [[0.04, 1.02], [-0.08, 0.86], [0.09, 0.76], [-0.06, 0.62], [0.03, 0.46]];
const rachado = (x, y, z) => { if (z < 0) return 1; let m = 1; for (let i = 1; i < fenda.length; i++) { const [a, b] = fenda[i - 1], [c, d] = fenda[i], ux = c - a, uy = d - b, t = min(1, max(0, ((x - a) * ux + (y - b) * uy) / (ux * ux + uy * uy))); m = min(m, hypot(x - a - ux * t, y - b - uy * t)); } return m - 0.034; };
const coracao = (partido) => { const l = (s) => tubo([0.2 * s, 0.98, 0], [0, 0.5, 0], 0.275, 0.05, '#ff4567'), f = une(0.09, l(1), l(-1)), g = { ...f, d: (x, y, z) => f.d(x, y, z * 1.25) * 0.9, poda: undefined }; return { ossos: [[0, 0, 0], [0, 0.8, 0]], pecas: [{ osso: 1, f: partido ? pinta(g, rachado, '#5c0d26') : g, h: 0.032 }, { osso: 1, f: gira(elip([-0.24, 1.1, 0.19], [0.05, 0.1, 0.03], '#ffd0d8'), [-0.24, 1.1, 0.19], [0, 0, -0.5]), h: 0.02, brilho: 0.2 }] }; };
const solta = (f, h, brilho) => () => ({ pecas: [{ f, h, brilho }], solto: true });
export const PECAS = {
  coracao0: () => coracao(false), coracao1: () => coracao(true), base0: () => base('#1c8a74', '#7fd6c2'), base1: () => base('#d9502f', '#ffb199'),
  bolha: solta(esf([0, 0.78, 0], 0.86, '#ffffff'), 0.09), bolinha: solta(esf([0, 0, 0], 0.1, '#ffffff'), 0.035, 0.5), caco: solta(caixa([0, 0, 0], [0.07, 0.07, 0.07], 0.02, '#ffffff'), 0.035, 0.2),
  moeda: solta(une(0.01, balde([0, 0, 0], 0.03, 0.16, 0.16, 0.015, '#ffd23f'), aro([0, 0, 0], 0.15, 0.03, '#f0b01c')), 0.028, 0.2),
  massinha: solta(une(0.1, elip([0, 0.42, 0], [0.42, 0.42, 0.4], '#ffffff'), elip([0, 0.14, 0], [0.5, 0.14, 0.46], '#ffffff')), 0.07),
  // Montinho de terra de quem cava.
  monte: solta(enruga(une(0.12, elip([0, 0, 0], [0.5, 0.3, 0.5], '#a8733f'), elip([0.26, 0.04, 0.2], [0.2, 0.2, 0.2], '#94613a'), elip([-0.24, 0.06, -0.14], [0.22, 0.2, 0.2], '#b98049'), esf([0.1, 0.24, -0.2], 0.09, '#7f5232'), esf([-0.16, 0.2, 0.26], 0.1, '#7f5232')), (x, y, z) => 0.018 * sin(x * 19 + z * 7) * sin(z * 17 - y * 9)), 0.05),
};

// Folhagem: muitas bolinhas espalhadas numa forma maior, como moita de desenho animado.
const copa = (c, r, n, t, tons, s = 7) => varios(n, (i) => { const y = 1 - ((i + 0.5) / n) * 1.55, a = i * 2.39996 + s, q = sqrt(max(0, 1 - y * y)), k = t * (0.85 + ((i * 7) % 5) * 0.08); return esf([c[0] + cos(a) * q * r[0], c[1] + y * r[1], c[2] + sin(a) * q * r[2]], k, tons[y > 0.45 ? 2 : (i + (y > 0 ? 1 : 0)) % 2]); });
const moita = (tons, flor) => ({ h: 0.06, pecas: [
  { f: une(0.035, elip([0, 0.24, 0], [0.5, 0.3, 0.34], tons[0]), ...copa([0, 0.27, 0], [0.5, 0.33, 0.34], 26, 0.185, tons)) },
  ...(flor ? [{ f: une(0.01, ...[[-0.4, 0.55, 0.3], [0.08, 0.5, 0.48], [0.48, 0.52, 0.28], [-0.05, 0.8, 0.14]].flatMap(([x, y, z]) => [...varios(5, (i) => esf([x + cos(i * 1.257) * 0.07, y + sin(i * 1.257) * 0.05, z + sin(i * 1.257) * -0.05], 0.048, flor)), esf([x, y + 0.03, z + 0.03], 0.042, '#ffd34d')])), h: 0.03 }] : []),
] });
const arvore = (tons) => ({ h: 0.09, pecas: [
  { f: une(0.1, tubo([0, 0, 0], [0.04, 0.9, 0], 0.17, 0.11, '#a06a3c'), tubo([0, 0.1, 0], [0.24, 0, 0.1], 0.08, 0.04, '#a06a3c'), tubo([0, 0.1, 0], [-0.22, 0, 0.12], 0.08, 0.04, '#a06a3c')) },
  { f: une(0.05, elip([0, 1.4, 0], [0.6, 0.55, 0.52], tons[0]), ...copa([0, 1.42, 0], [0.62, 0.6, 0.55], 34, 0.25, tons)) },
  { f: une(0.01, ...[[-0.5, 1.2, 0.42], [0.1, 1.35, 0.55], [0.5, 1.12, 0.4], [-0.15, 1.75, 0.4], [0.35, 1.6, 0.42]].map((c) => esf(c, 0.085, '#ff5b4d'))), h: 0.045 },
] });
const COISAS = { pedra: { h: 0.05, pecas: [{ f: enruga(une(0.12, elip([0, 0.12, 0], [0.28, 0.2, 0.22], '#b8bcb0'), elip([0.2, 0.08, 0.1], [0.15, 0.12, 0.13], '#a5aa9e')), (x, y, z) => 0.012 * sin(x * 17 + z * 9) * sin(y * 19)) }] },
  cogumelo: { h: 0.034, pecas: [{ f: une(0.03, tubo([0, 0, 0], [0, 0.26, 0], 0.09, 0.07, '#fff1d8'), tubo([0.26, 0, 0.08], [0.27, 0.14, 0.08], 0.06, 0.05, '#fff1d8')) }, { f: pinta(une(0.02, { ...elip([0, 0.27, 0], [0.24, 0.2, 0.24], '#ec4b3f'), d: ((e) => (x, y, z) => max(e(x, y, z), 0.25 - y))(elip([0, 0.27, 0], [0.24, 0.2, 0.24], '#ec4b3f').d) }, { ...elip([0.27, 0.15, 0.08], [0.15, 0.12, 0.15], '#ec4b3f'), d: ((e) => (x, y, z) => max(e(x, y, z), 0.13 - y))(elip([0.27, 0.15, 0.08], [0.15, 0.12, 0.15], '#ec4b3f').d) }), (x, y, z) => min(hypot(x - 0.1, y - 0.42, z - 0.13) - 0.05, hypot(x + 0.12, y - 0.38, z - 0.14) - 0.045, hypot(x, y - 0.48, z) - 0.05, hypot(x - 0.3, y - 0.23, z - 0.18) - 0.035), '#fff6e4') }] },
  vaso: { h: 0.045, pecas: [{ f: une(0.03, balde([0, 0.2, 0], 0.2, 0.16, 0.24, 0.03, '#cc6c42'), aro([0, 0.4, 0], 0.24, 0.05, '#e08a5e')) }, { f: une(0.03, ...varios(7, (i) => { const a = (i / 7) * 6.283; return tubo([0, 0.38, 0], [cos(a) * 0.34, 0.78 + (i % 3) * 0.08, sin(a) * 0.3], 0.085, 0.02, i % 2 ? '#3f9a55' : '#58b56a'); })) }] },
  bola: { h: 0.034, pecas: [{ f: pinta(esf([0, 0.22, 0], 0.22, '#f7f4ea'), (x, y, z) => { let m = 1; for (const [a, b, c] of [[0, 0.85, 0.52], [0, -0.53, 0.85], [0.95, 0.1, 0.3], [-0.95, 0.1, 0.3], [0.55, -0.1, 0.83 - 1.6], [-0.55, 0.6, -0.6]]) m = min(m, hypot(x - a * 0.22, y - 0.22 - b * 0.22, z - c * 0.22) - 0.085); return m; }, '#434a57') }] },
  regador: { h: 0.04, pecas: [{ f: une(0.03, balde([0, 0.22, 0], 0.22, 0.24, 0.2, 0.03, '#4aa5d3'), tubo([0.18, 0.2, 0], [0.5, 0.48, 0], 0.055, 0.045, '#3f93c0'), elip([0.52, 0.5, 0], [0.07, 0.09, 0.09], '#7cc3e4'), ...varios(5, (i) => { const p = (k) => { const a = -1.3 + (k / 5) * 2.6; return [-0.18 - cos(a) * 0.18, 0.26 + sin(a) * 0.17, 0]; }; return tubo(p(i), p(i + 1), 0.03, 0.03, '#3f93c0'); })) }] },
  tabua: (i) => ({ h: 0.05, pecas: [{ f: une(0.02, caixa([0, 0.27, 0], [0.19, 0.27, 0.035], 0.03, i % 2 ? '#fffaf0' : '#f2ead8'), gira(caixa([0, 0.52, 0], [0.135, 0.135, 0.035], 0.03, i % 2 ? '#fffaf0' : '#f2ead8'), [0, 0.52, 0], [0, 0, PI / 4])) }] }),
  corrimao: { h: 0.045, pecas: [{ f: une(0.02, tubo([0, 0.3, -0.62], [0, 0.3, 0.62], 0.045, 0.045, '#b98049'), ...[-0.62, 0, 0.62].flatMap((z) => [tubo([0, 0, z], [0, 0.34, z], 0.06, 0.06, '#93602f'), esf([0, 0.4, z], 0.075, '#d9a066')])) }] },
  varal: { h: 0.034, pecas: [{ f: une(0.02, tubo([-0.62, 0, 0], [-0.62, 1, 0], 0.045, 0.04, '#a8703f'), tubo([0.62, 0, 0], [0.62, 1, 0], 0.045, 0.04, '#a8703f'), tubo([-0.62, 0.95, 0], [0, 0.86, 0], 0.012, 0.012, '#fff'), tubo([0, 0.86, 0], [0.62, 0.95, 0], 0.012, 0.012, '#fff')) }, { f: une(0.005, enruga(caixa([-0.34, 0.68, 0], [0.16, 0.2, 0.022], 0.02, '#4fb8a4'), (x, y) => 0.006 * sin(x * 30)), enruga(caixa([0.36, 0.7, 0], [0.15, 0.2, 0.022], 0.02, '#ffc85a'), (x) => 0.006 * sin(x * 30)), caixa([0.02, 0.72, 0], [0.055, 0.13, 0.03], 0.03, '#fff8ea'), caixa([0.06, 0.6, 0], [0.1, 0.05, 0.03], 0.03, '#ff7f6a')) }] } };


// Junta as peças paradas numa malha só, cada uma já no seu lugar.
function juntar(lista) {
  const pontos = lista.reduce((s, [m]) => s + m.dados.byteLength / PASSO, 0), dados = new ArrayBuffer(pontos * PASSO), U = new Uint8Array(dados), I = new Uint32Array(lista.reduce((s, [m]) => s + m.I.length, 0));
  let p = 0, j = 0;
  for (const [m, x, z, s = 1, g = 0] of lista) {
    U.set(new Uint8Array(m.dados), p * PASSO); const n = m.dados.byteLength / PASSO, a = cos(g), b = sin(g), F = new Float32Array(dados, p * PASSO, n * 6), N = new Int8Array(dados, p * PASSO);
    for (let i = 0; i < n; i++) { const f = i * 6, q = i * PASSO + 12, px = F[f], pz = F[f + 2], nx = N[q], nz = N[q + 2]; F[f] = (px * a + pz * b) * s + x; F[f + 1] *= s; F[f + 2] = (pz * a - px * b) * s + z; N[q] = nx * a + nz * b; N[q + 2] = nz * a - nx * b; }
    for (const i of m.I) I[j++] = i + p;
    p += n;
  }
  return { dados, I, ossos: [[0, 0, 0]] };
}

/** O jardim, em três malhas. beira fica perto da câmera na tela deitada e some, para não tapar o jogo. */
export function montarJardim(trilhas) {
  const modo = trilhas === 2 ? 1 : 2, T = [['#3f9b55', '#56b068', '#7ccb80'], ['#cf8a2f', '#dfa03a', '#f0c25c']], F = ['#ffffff', '#ff8f7a'], prontas = new Map(), campo = [], beira = [];
  const por = (k, molde, x, z, s, g) => { if (!prontas.has(k)) prontas.set(k, esculpir({ ...molde(), grosso: 1.15 })); (x > 4 ? beira : campo).push([prontas.get(k), x, z, s, g]); };
  const vao = trilhas === 2 ? 0 : 1.24;
  for (const t of [0, 1]) {
    const l = t ? -1 : 1;
    for (const [x, v, s, f] of [[-4.15, 1.5, 1, 1], [4.2, 1.9, 1.15, 0], [-4.3, 3.2, 1.2, 0], [4.15, 3.6, 1, 1], [-4.2, 5.2, 1.1, 1], [4.3, 5.6, 1.2, 0], [-4.35, 6.9, 1.15, 0], [4.2, 7.2, 1, 1]]) por(`m${t}${f}`, () => moita(T[t], f ? F[t] : null), x * l, v * l, s, v);
    for (const [x, v, s] of t ? [[-5.1, 3.4, 1], [5, 4.6, 1.05], [-4.9, 6.2, 1.1], [4.8, 7.3, 1]] : [[-4.9, 1.9, 0.9], [4.95, 0.95, 0.9], [-5.3, 4.4, 1], [5.4, 6, 1.05]]) por(`a${t}`, () => arvore(T[t]), x * l, v * l, s, v * 2);
    por('varal', () => COISAS.varal, -vao * l, l * (trilhas === 2 ? 3.1 : 2), trilhas === 2 ? 1.05 : 0.8);
    por('cogumelo', () => COISAS.cogumelo, vao * l - (trilhas === 2 ? 0.7 : 0), 1.7 * l, 0.95); por('bola', () => COISAS.bola, (vao + 0.05) * l, 3 * l);
    por('regador', () => COISAS.regador, 3.55 * l, 2.6 * l, 0.8, l > 0 ? 2.6 : 0.4); por('vaso', () => COISAS.vaso, -3.55 * l, 4.4 * l, 0.95); por('pedra', () => COISAS.pedra, 3.5 * l, 4.6 * l, 1, 1); por('pedra', () => COISAS.pedra, -3.5 * l, 1.3 * l, 0.7, 2);
    for (let i = 0; i < 22; i++) por(`t${i % 2}`, () => COISAS.tabua(i), -4.62 + i * 0.44, 8.35 * l);
  }
  for (let i = 0; i < trilhas; i++) for (const d of [-0.66, 0.66]) por('corrimao', () => COISAS.corrimao, (yTrilha(modo, i, MUNDO.L / 2) - MUNDO.coracaoY) / 100 + d, 0);
  return { campo: juntar(campo), beira: juntar(beira) };
}
