// Bichos de massinha, primeira parte. Olham para +z, com os pés em y = 0; cada um tem três formas.
// Ossos: 0 corpo, 1 cabeça, 2 e 3 pernas, 4 e 5 braços (ou asas), 6 rabo, 7 chama, 9 extra.
import { esf, elip, tubo, cobra, caixa, balde, aro, ponta, gira, poe, espelho, par, pinta, enruga, corta, une, linear } from './massa.js';
const { sin, cos, abs, hypot, max, min, PI } = Math;

export const PRETO = '#2a1226', OSSO = '#fff6e2';
export const doisOlhos = (x, y, z, r, iris, o = {}) => [-1, 1].map((l) => ({ c: [x * l + (o.meio ?? 0), y, z], r, iris, ...o, giro: [o.giro?.[0] ?? 0, (o.giro?.[1] ?? 0.12) * l], ang: (o.ang ?? 0) * l }));
export const membros = (osso, f, h) => [{ osso, f: espelho(f), h }, { osso: osso + 1, f, h }];
export const varios = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / n));
/** Caminha de fora para dentro até encostar na pele; serve para grudar enfeites. */
export const acha = (f, de, para) => { const u = para.map((v, i) => v - de[i]), m = hypot(...u); let p = [...de]; for (let i = 0, a = 0; i < 60 && a < m; i++) { const d = f.d(...p); if (d < 0.004) break; a += max(0.004, d * 0.8); p = de.map((v, k) => v + (u[k] / m) * a); } return p; };
export const garras = (x, y, z, s = 1, cor = OSSO, abre = 0.07) => [-1, 0, 1].map((d) => ponta([x + d * abre * s, y, z], [x + d * abre * 1.3 * s, y - 0.03 * s, z + 0.12 * s], 0.032 * s, cor));
export const chama = (x, y, z, s = 1) => une(0.06 * s, elip([x, y, z], [0.09 * s, 0.1 * s, 0.09 * s], '#ff5a1c'), tubo([x, y + 0.02 * s, z], [x + 0.03 * s, y + 0.2 * s, z], 0.07 * s, 0.012, '#ff7a1e'), elip([x, y - 0.02 * s, z + 0.06 * s], [0.055 * s, 0.07 * s, 0.05 * s], '#ffd23f'));
export const coracao = (x, y, z, s, cor = '#ff5f86') => { const f = une(0.03, tubo([0.07, 0.07, 0], [0, -0.09, 0], 0.085, 0.02, cor), tubo([-0.07, 0.07, 0], [0, -0.09, 0], 0.085, 0.02, cor)); return poe(f, [x, y, z], s); };
const roda = (k, n) => (k / n) * PI * 2;

// ---------- Picolino: pinguim de picolé ----------
const picole = ({ l = 0.37, a = 0.46, topo = 0.94, cobre = 0, coroa = 0, gelo = 0 }) => {
  const cor = '#4db9e4', p = l * 0.73, base = une(0.22, caixa([0, 0.1 + a, 0], [l, a, p], 0.22, cor), elip([0, topo, 0], [l * 0.98, 0.34, p], cor));
  const olho = topo - 0.1, dx = l * 0.38;
  const cara = pinta(pinta(base, (x, y) => y - 0.4 - 0.05 * sin(x * 13 + 0.6) - 0.03 * sin(x * 25), '#ff9cc0'),
    (x, y, z) => (z < 0.05 || y < 0.46 ? 1 : min(hypot(x - dx, (y - olho) * 0.9) - 0.19, hypot(x + dx, (y - olho) * 0.9) - 0.19, hypot(x, (y - olho + 0.18) * 1.3) - 0.2)), '#fbfdff');
  const mordida = (x, y, z) => 0.17 - min(hypot(x - l * 1.02, y - topo - 0.27, z), hypot(x - l * 0.7, y - topo - 0.36, z));
  const pecas = [
    { f: cobre ? corta(cara, mordida) : une(0.05, cara, elip([0.06, topo + 0.34, 0], [0.05, 0.12, 0.05], cor)), h: 0.032 },
    { f: elip([0, olho - 0.15, p + 0.06], [0.11, 0.055, 0.14], '#ff9a2b'), h: 0.022 },
    { f: une(0.02, par(elip([dx + 0.11, olho - 0.17, p - 0.025], [0.055, 0.035, 0.03], '#ffb3cb'))), h: 0.018 },
    ...membros(2, une(0.05, elip([l * 0.44, 0.055, 0.1], [0.13, 0.06, 0.2], '#ff9a2b'), tubo([l * 0.44, 0.2, 0], [l * 0.44, 0.06, 0.02], 0.06, 0.06, '#ff9a2b')), 0.028),
  ];
  if (!gelo) pecas.push(...membros(4, gira(elip([0.43, 0.56, 0], [0.075, 0.27, 0.15], '#3fa6d6'), [0.36, 0.78, 0], [0, 0, 0.28]), 0.03));
  else {
    // Asas de lascas de gelo.
    const lascas = varios(gelo + 2, (i) => ponta([l + 0.02, 0.86 - i * 0.07, 0], [l + 0.42 + gelo * 0.09 - i * 0.07, 0.5 - i * 0.17 + gelo * 0.05, -0.02 + i * 0.03], 0.12, i % 2 ? '#bfe9fb' : '#e8f9ff'));
    pecas.push(...membros(4, une(0.05, lascas), 0.034));
  }
  if (cobre) {
    // Casquinha de chocolate com confeitos, já mordida.
    const casca = une(0.22, caixa([0, 0.1 + a, 0], [l * 1.07, a * 1.02, p * 1.09], 0.22, '#6b3a26'), elip([0, topo + 0.01, 0], [l * 1.06, 0.37, p * 1.09], '#6b3a26'));
    const beira = (x, y) => topo + 0.07 + 0.05 * sin(x * 15 + 1) + 0.03 * sin(x * 27) - (abs(x) > l * 0.72 ? 0.12 : 0) - y;
    pecas.push({ f: pinta(corta(casca, (x, y, z) => max(beira(x, y), mordida(x, y, z))), (x, y, z) => -0.045 - mordida(x, y, z), '#fff3dd'), h: 0.03 });
    const cores = ['#ffcf33', '#ff7fa6', '#6fd6c5', '#fff6e2'];
    const conf = varios(9 + coroa * 3, (i) => { const an = i * 2.4, q = acha(casca, [sin(an) * 1.2, topo + 0.55 + (i % 3) * 0.12, cos(an) * 1.1 + 0.5], [0, topo - 0.02, 0]); return mordida(...q) > -0.05 ? null : tubo([q[0] - 0.035, q[1], q[2]], [q[0] + 0.035, q[1] + (i % 2 ? 0.035 : -0.03), q[2]], 0.02, 0.02, cores[i % 4]); }).filter(Boolean);
    pecas.push({ f: une(0.004, conf), h: 0.018 });
  }
  if (coroa) {
    pecas.push({ f: une(0.05, varios(7, (i) => { const an = roda(i, 7) + 0.2; return ponta([cos(an) * 0.22, topo + 0.27, sin(an) * 0.17], [cos(an) * 0.4, topo + 0.62 + (i % 2) * 0.14, sin(an) * 0.28], 0.095, i % 2 ? '#c9eefc' : '#eefbff'); })), h: 0.032 });
    pecas.push({ f: une(0.03, varios(8, (i) => { const x = -l * 0.9 + (i / 7) * l * 1.8; return ponta([x, 0.5, p * 0.96 - abs(x) * 0.16], [x, 0.24 - (i % 2) * 0.09, p * 1.08 - abs(x) * 0.16], 0.055, '#dff6ff'); })), h: 0.028 });
  }
  return { ossos: [[0, 0, 0], [0, topo - 0.24, 0], [-l * 0.44, 0.2, 0], [l * 0.44, 0.2, 0], [-l * 0.92, 0.78, 0], [l * 0.92, 0.78, 0]], pecas, jeito: { anda: 'ginga', golpe: 'cuspe', peso: 1 + coroa * 0.5 },
    olhos: doisOlhos(dx, olho + 0.01, p - 0.035, 0.115, '#2b78d8', { pele: '#dfeaf2', ...(cobre && { palpebra: '#e9f3f8', fecha: 0.6 - coroa * 0.1, ang: 0.14 + coroa * 0.1 }) }) };
};

// ---------- Fornalho: urso de fornalha ----------
const PELO = '#d9713f', PELO2 = '#e8834a', PATA = '#c0603a', PEDRA = '#d3c3b1', TIJOLO = '#a2503a';
const fogo = (x, y, z, s) => ({ f: une(0.04, elip([x, y - 0.07 * s, z], [0.13 * s, 0.1 * s, 0.035], '#ff5a1c'), elip([x - 0.06 * s, y, z], [0.045 * s, 0.1 * s, 0.03], '#ff5a1c'), elip([x + 0.06 * s, y + 0.02 * s, z], [0.045 * s, 0.11 * s, 0.03], '#ff5a1c'), elip([x, y - 0.07 * s, z + 0.025], [0.07 * s, 0.07 * s, 0.03], '#ffc93a')), brilho: 0.5, h: 0.02 * max(1, s * 0.9) });
const boca = (x, y, z, s) => [{ f: une(0.04, aro([x, y, z], 0.205 * s, 0.06 * s, PEDRA, 2), caixa([x, y - 0.21 * s, z + 0.005], [0.27 * s, 0.05 * s, 0.08], 0.03, '#b7a694')), h: 0.03 * max(1, s * 0.85) }, { f: elip([x, y, z - 0.015], [0.2 * s, 0.2 * s, 0.06], '#4a1218'), h: 0.03 }, fogo(x, y, z + 0.04, s)];
const cabecaUrso = (y, z, s = 1, bravo = 0) => {
  const q = (f) => poe(f, [0, y, z], s);
  const listras = (x, a, b) => (a < 0.1 || b < -0.14 ? 1 : min(abs(x) - 0.035, abs(abs(x) - 0.17) - 0.028 + max(0, 0.2 - a) * 0.4));
  return [
    { osso: 1, f: q(une(0.07, pinta(elip([0, 0, 0], [0.43, 0.35, 0.37], PELO2), listras, TIJOLO), par(pinta(esf([0.33, 0.27, -0.04], 0.125, PELO), (x, a, b) => (b < 0.01 ? 1 : hypot(abs(x) - 0.33, a - 0.27) - 0.07), '#f7cf9e')))), h: 0.036 * max(1, s * 0.85) },
    { osso: 1, f: q(une(0.05, elip([0, -0.12, 0.31], [0.21, 0.145, 0.14], '#f9d8ac'))), h: 0.03 * max(1, s * 0.85) },
    { osso: 1, f: q(une(0.02, elip([0, -0.05, 0.44], [0.08, 0.05, 0.05], PRETO), ...(bravo > 1 ? [elip([0, -0.2, 0.37], [0.14, 0.085, 0.09], '#5c1226')] : [elip([0, -0.17, 0.435], [0.075, 0.018, 0.03], PRETO)]))), h: 0.018 * max(1, s) },
    ...(bravo ? [{ osso: 1, f: q(une(0.01, par(ponta([0.07, -0.15, 0.435], [0.07, -0.24, 0.45], 0.028, OSSO)), ...(bravo > 1 ? par(ponta([0.05, -0.28, 0.41], [0.05, -0.2, 0.445], 0.024, OSSO)) : []))), h: 0.016 * s }] : []),
  ];
};
const olhosUrso = (y, z, s, ang) => doisOlhos(0.175 * s, y + 0.06 * s, z + 0.285 * s, 0.105 * s, '#e8820f', { osso: 1, palpebra: PELO, fecha: 0.6 - ang * 0.6, ang });
const chamine = (x, y, z, s) => une(0.03, balde([x, y, z], 0.1 * s, 0.13 * s, 0.11 * s, 0.02, TIJOLO), balde([x, y + 0.08 * s, z], 0.03 * s, 0.155 * s, 0.155 * s, 0.02, PEDRA));
const braco = (cor, x, y, s = 1, garra = OSSO) => une(0.05, tubo([x, y, 0.02], [x + 0.13 * s, y - 0.26 * s, 0.14], 0.12 * s, 0.145 * s, cor), garras(x + 0.13 * s, y - 0.34 * s, 0.22, 0.9 * s, garra));
const fornalho0 = () => ({
  ossos: [[0, 0, 0], [0, 0.82, 0], [-0.22, 0.3, 0], [0.22, 0.3, 0], [-0.4, 0.72, 0.02], [0.4, 0.72, 0.02], null, [0, 1.56, -0.04]], pai: { 7: 1 }, jeito: { anda: 'bipede', golpe: 'cuspe', peso: 1.8 },
  pecas: [{ f: elip([0, 0.5, 0], [0.47, 0.42, 0.38], PELO) }, ...boca(0, 0.45, 0.345, 1), ...cabecaUrso(1.1, 0.04),
    { osso: 1, f: chamine(0, 1.47, -0.04, 1), h: 0.026 }, { osso: 7, f: chama(0, 1.64, -0.04), brilho: 0.5, h: 0.024 },
    ...membros(2, une(0.08, tubo([0.22, 0.3, 0], [0.23, 0.12, 0.04], 0.16, 0.16, PATA), elip([0.23, 0.08, 0.1], [0.16, 0.085, 0.19], PATA))), ...membros(4, braco(PELO, 0.4, 0.72), 0.034)],
  olhos: olhosUrso(1.1, 0.04, 1, 0.16),
});
const fornalho1 = () => ({
  ossos: [[0, 0, 0], [0, 1.05, 0], [-0.27, 0.34, 0], [0.27, 0.34, 0], [-0.52, 0.94, 0.02], [0.52, 0.94, 0.02], null, [-0.36, 1.86, -0.3]], jeito: { anda: 'bipede', golpe: 'cuspe', peso: 2.2 },
  pecas: [{ f: une(0.12, elip([0, 0.62, 0], [0.56, 0.5, 0.44], PELO), elip([0, 0.92, -0.02], [0.5, 0.3, 0.36], PELO)) }, ...boca(0, 0.54, 0.4, 1.2), ...cabecaUrso(1.36, 0.08, 1, 1),
    // Chaminé nas costas, com o fogo sempre aceso.
    { f: une(0.03, balde([-0.36, 1.2, -0.3], 0.5, 0.17, 0.14, 0.03, TIJOLO), balde([-0.36, 1.7, -0.3], 0.05, 0.2, 0.2, 0.02, PEDRA), balde([-0.36, 1.25, -0.3], 0.035, 0.19, 0.18, 0.02, PEDRA)), h: 0.036 }, { osso: 7, f: chama(-0.36, 1.86, -0.3, 1.5), brilho: 0.5, h: 0.032 },
    { f: une(0.03, par(elip([0.44, 1.02, 0.1], [0.12, 0.09, 0.14], TIJOLO))), h: 0.034 },
    ...membros(2, une(0.08, tubo([0.27, 0.34, 0], [0.28, 0.14, 0.04], 0.19, 0.18, PATA), elip([0.28, 0.09, 0.12], [0.18, 0.095, 0.22], PATA), garras(0.28, 0.06, 0.3, 0.9))), ...membros(4, une(0.05, braco(PELO, 0.52, 0.94, 1.3), garras(0.69, 0.5, 0.26, 1.7)), 0.036)],
  olhos: olhosUrso(1.36, 0.08, 1, 0.26),
});
const fornalho2 = () => {
  // Quatro patas e um forno de tijolos nas costas.
  const domo = pinta(elip([0, 0.98, -0.34], [0.56, 0.56, 0.56], '#b8593c'), (x, y, z) => { const f = Math.floor(y * 7), a = Math.atan2(x, z + 0.34) * 4.2 + (f % 2) * 0.5; return min(abs(y * 7 - Math.round(y * 7)) / 7 - 0.012, abs(a - Math.round(a)) * 0.13 - 0.014); }, '#8a3d2a');
  const lado = (l) => { const rot = [0, l * 1.12, 0], c = [0, 0, -0.34], leva = (o) => ({ ...o, f: poe(gira(o.f, [0, 0, 0], rot), c) }); return [...boca(0, 1, 0.52, 1.05)].map(leva); };
  return {
    ossos: [[0, 0, 0], [0, 0.98, 0.4], [-0.34, 0.42, -0.5], [0.34, 0.42, -0.5], [-0.36, 0.46, 0.32], [0.36, 0.46, 0.32], [0, 0.6, -0.9], [0, 1.86, -0.34]], jeito: { anda: 'quatro', golpe: 'cuspe', peso: 3 }, tam: 1.05,
    pecas: [{ f: une(0.16, elip([0, 0.66, -0.22], [0.56, 0.4, 0.72], PELO), elip([0, 0.76, 0.3], [0.5, 0.42, 0.36], PELO)), h: 0.046 }, { f: domo, h: 0.036 }, ...lado(1), ...lado(-1),
      { f: une(0.03, balde([0, 1.56, -0.34], 0.14, 0.2, 0.17, 0.02, TIJOLO), balde([0, 1.7, -0.34], 0.045, 0.23, 0.23, 0.02, PEDRA)), h: 0.036 }, { osso: 7, f: chama(0, 1.86, -0.34, 1.9), brilho: 0.5, h: 0.04 },
      ...cabecaUrso(1.02, 0.62, 1.1, 2), { osso: 6, f: esf([0, 0.7, -0.94], 0.14, PELO2) },
      ...membros(2, une(0.08, tubo([0.36, 0.42, -0.5], [0.38, 0.15, -0.48], 0.22, 0.19, PATA), elip([0.38, 0.09, -0.4], [0.19, 0.1, 0.22], PATA), garras(0.38, 0.06, -0.22, 1))), ...membros(4, une(0.08, tubo([0.38, 0.46, 0.32], [0.42, 0.15, 0.36], 0.22, 0.19, PATA), elip([0.42, 0.09, 0.46], [0.2, 0.1, 0.22], PATA), garras(0.42, 0.06, 0.64, 1.1)))],
    olhos: olhosUrso(1.02, 0.62, 1.1, 0.36),
  };
};

// ---------- Baldrego: caranguejo de balde ----------
const CASCA = '#f26a3d', CASCA2 = '#ff7d4e', PERNA = '#e35a30';
const pinca = (x, y, z, s, cor = CASCA) => poe(une(0.05, elip([0, 0, 0], [0.15, 0.14, 0.12], cor), tubo([-0.08, 0.04, 0], [-0.14, 0.3, 0.04], 0.09, 0.03, CASCA2), tubo([0.08, 0.04, 0], [0.12, 0.28, 0.04], 0.08, 0.025, CASCA2), varios(2, (i) => ponta([-0.03 - i * 0.03, 0.12 + i * 0.08, 0.03], [0.02 - i * 0.03, 0.13 + i * 0.08, 0.04], 0.022, OSSO))), [x, y, z], s);
const patinhas = (l0, y, s = 1) => [[-1, 0.2, 2], [-1, 0, 3], [-1, -0.2, 2], [1, 0.2, 3], [1, 0, 2], [1, -0.2, 3]].map(([l, z, osso]) => ({ osso, f: une(0.04, tubo([l0 * l, y, z * s], [(l0 + 0.28 * s) * l, y + 0.02, z * 1.5 * s], 0.07 * s, 0.055 * s, PERNA), tubo([(l0 + 0.28 * s) * l, y + 0.02, z * 1.5 * s], [(l0 + 0.38 * s) * l, 0.03, z * 1.8 * s], 0.055 * s, 0.025 * s, PERNA)), h: 0.03 * max(1, s * 0.9) }));
const alca = (y, r, cor, osso, z = -0.05) => ({ osso, f: une(0.02, varios(9, (i) => { const p = (k) => { const a = (k / 9) * PI; return [cos(a) * r, y + sin(a) * 0.06 - 0.02, z + sin(a) * (r + 0.04)]; }; return tubo(p(i), p(i + 1), 0.022, 0.022, cor); })), h: 0.022 });
const baldrego0 = () => ({
  ossos: [[0, 0, 0], [0, 0.7, 0], [0, 0.3, 0], [0, 0.3, 0], [-0.48, 0.42, 0.12], [0.48, 0.42, 0.12]], jeito: { anda: 'lado', golpe: 'braco', peso: 1.3 },
  pecas: [{ f: pinta(elip([0, 0.42, 0.02], [0.52, 0.31, 0.4], CASCA), (x, y, z) => (z < 0.1 ? 1 : hypot(x * 0.8, (y - 0.24) * 1.5) - 0.24), '#ffc79a') },
    { f: une(0.02, elip([0, 0.4, 0.405], [0.09, 0.05, 0.03], '#5c1226'), elip([0, 0.375, 0.42], [0.05, 0.02, 0.02], '#ff7f8f')), h: 0.016 }, { f: une(0.02, par(elip([0.32, 0.43, 0.33], [0.06, 0.04, 0.03], '#ff9d7c'))), h: 0.02 },
    { osso: 1, f: une(0.03, pinta(balde([0, 1.06, -0.05], 0.29, 0.43, 0.33, 0.04, '#ffc93a'), (x, y) => abs(y - 1.08) - 0.1, '#2f7fe8'), aro([0, 0.78, -0.05], 0.43, 0.055, '#ffdb70'), aro([0, 1.34, -0.05], 0.3, 0.035, '#ffdb70')), h: 0.034 }, alca(0.8, 0.46, '#c78a1d', 1),
    ...patinhas(0.34, 0.3), ...membros(4, une(0.05, tubo([0.44, 0.42, 0.12], [0.68, 0.46, 0.3], 0.08, 0.07, CASCA), pinca(0.74, 0.56, 0.34, 1)), 0.03)],
  olhos: doisOlhos(0.17, 0.62, 0.36, 0.13, '#1f7fd6', { giro: [0, 0.1], palpebra: CASCA, fecha: 0.62 }),
});
const LATA = '#d5dde2';
const baldrego1 = () => {
  // Mora dentro do balde de lata, como um paguro.
  const lata = gira(une(0.03, pinta(balde([0, 0.86, -0.3], 0.42, 0.4, 0.5, 0.04, LATA), (x, y) => abs(y - 0.92) - 0.13, '#2f7fe8'), aro([0, 1.27, -0.3], 0.5, 0.05, '#eef3f6'), aro([0, 0.5, -0.3], 0.41, 0.035, '#b3bec6')), [0, 0.86, -0.3], [-0.5, 0, 0.12]);
  const agua = gira(elip([0, 1.24, -0.3], [0.46, 0.09, 0.46], '#5bc2f2'), [0, 0.86, -0.3], [-0.5, 0, 0.12]);
  return {
    ossos: [[0, 0, 0], [0, 0.5, 0.1], [0, 0.32, 0], [0, 0.32, 0], [-0.5, 0.46, 0.2], [0.5, 0.46, 0.2]], jeito: { anda: 'lado', golpe: 'braco', peso: 1.6 }, pisca: 0,
    pecas: [{ f: pinta(elip([0, 0.44, 0.1], [0.56, 0.32, 0.42], CASCA), (x, y, z) => (z < 0.2 ? 1 : hypot(x * 0.8, (y - 0.24) * 1.5) - 0.27), '#ffc79a') }, { f: lata, h: 0.04 }, { f: agua, h: 0.04 },
      { f: une(0.04, par(tubo([0.19, 0.6, 0.34], [0.23, 0.92, 0.36], 0.075, 0.06, CASCA2))), h: 0.03 }, { f: une(0.02, elip([0, 0.42, 0.51], [0.14, 0.065, 0.03], '#5c1226'), par(ponta([0.07, 0.47, 0.525], [0.07, 0.4, 0.535], 0.026, OSSO))), h: 0.016 },
      ...patinhas(0.4, 0.32, 1.1), { osso: 4, f: une(0.05, tubo([-0.48, 0.46, 0.2], [-0.72, 0.42, 0.4], 0.08, 0.07, CASCA), pinca(-0.78, 0.5, 0.45, 0.95)), h: 0.03 }, { osso: 5, f: une(0.06, tubo([0.48, 0.46, 0.2], [0.76, 0.52, 0.36], 0.1, 0.1, CASCA), pinca(0.92, 0.74, 0.4, 2)), h: 0.04 }],
    olhos: doisOlhos(0.23, 1, 0.39, 0.14, '#1f7fd6', { giro: [0, 0.1], palpebra: CASCA2, fecha: 0.45, ang: 0.2 }),
  };
};
const baldrego2 = () => {
  const onda = une(0.08, elip([0, 1.02, -0.12], [0.66, 0.16, 0.44], '#3c9df0'), varios(5, (i) => { const x = -0.52 + i * 0.26; return cobra([[x, 0.98, 0.1, 0.16], [x + 0.02, 1.36 - abs(i - 2) * 0.09, 0.0, 0.14], [x + 0.05, 1.52 - abs(i - 2) * 0.09, 0.14, 0.09], [x + 0.05, 1.46 - abs(i - 2) * 0.09, 0.27, 0.05]], i % 2 ? '#4fb0f7' : '#66c2ff', 0.04); }), varios(5, (i) => { const x = -0.5 + i * 0.26; return esf([x + 0.02, 1.55 - abs(i - 2) * 0.09, 0.08], 0.085, '#eefaff'); }));
  return {
    ossos: [[0, 0, 0], [0, 0.8, 0], [0, 0.42, 0], [0, 0.42, 0], [-0.62, 0.62, 0.2], [0.62, 0.62, 0.2]], jeito: { anda: 'lado', golpe: 'braco', peso: 2 }, tam: 1.04,
    pecas: [{ f: pinta(enruga(elip([0, 0.6, 0], [0.76, 0.44, 0.54], CASCA), (x, y, z) => (y > 0.6 ? -0.03 * max(0, sin(x * 9) * sin(z * 9 + 1)) : 0)), (x, y, z) => (z < 0.2 ? 1 : hypot(x * 0.72, (y - 0.34) * 1.5) - 0.34), '#ffc79a'), h: 0.046 },
      { f: une(0.04, pinta(balde([0, 0.92, -0.12], 0.13, 0.66, 0.7, 0.04, LATA), (x, y) => abs(y - 0.9) - 0.055, '#2f7fe8'), aro([0, 1.04, -0.12], 0.69, 0.05, '#eef3f6')), h: 0.046 }, { osso: 1, f: onda, h: 0.044 },
      { f: une(0.02, elip([0, 0.52, 0.52], [0.26, 0.12, 0.05], '#5c1226'), par(ponta([0.16, 0.6, 0.55], [0.15, 0.47, 0.58], 0.05, OSSO)), par(ponta([0.055, 0.61, 0.56], [0.05, 0.53, 0.58], 0.042, OSSO)), par(ponta([0.1, 0.42, 0.55], [0.1, 0.5, 0.575], 0.038, OSSO))), h: 0.02 },
      { f: une(0.03, par(ponta([0.62, 0.86, 0.1], [0.86, 1.06, 0.06], 0.09, '#ffd0a0')), par(ponta([0.7, 0.66, 0.0], [0.94, 0.76, -0.1], 0.08, '#ffd0a0'))), h: 0.034 },
      ...patinhas(0.54, 0.42, 1.4), ...membros(4, une(0.06, tubo([0.6, 0.6, 0.2], [0.9, 0.7, 0.44], 0.13, 0.13, CASCA), pinca(1.05, 0.98, 0.5, 2.5)), 0.046)],
    olhos: doisOlhos(0.25, 0.83, 0.47, 0.155, '#ffb01f', { giro: [0, 0.12], palpebra: '#e35a30', fecha: 0.3, ang: 0.34 }),
  };
};

// ---------- Repolhão: leão de repolho ----------
const folha = (a, R, y, z, w, h, cor, veia) => {
  const c = [cos(a) * R, y + sin(a) * R * 0.95, z], k0 = linear(veia), k1 = linear(cor);
  const tom = (x, b) => { const t = min(1, max(0, 0.55 + ((b - c[1]) / h) * 0.6 + (abs(x - c[0]) / w) * 0.35)); return k0.map((v, i) => v + (k1[i] - v) * t); };
  return gira(enruga(elip(c, [w, h, 0.05], tom), (x, b) => 0.5 * max(0, (b - c[1]) / h) ** 2 * abs(x - c[0]) - 0.02 * max(0, 1 - abs(x - c[0]) * 28)), c, [z < 0 ? -0.3 : 0.12, 0, a - PI / 2]);
};
const juba = (y, z, s, n) => [
  { osso: 1, f: une(0.02, varios(n, (i) => poe(folha(roda(i, n) + 0.31, 0.44, 0, -0.26 - (i % 2) * 0.07, 0.17, 0.26, i % 2 ? '#1f7a3a' : '#2f9447', '#9be08a'), [0, y, z], s))), h: 0.036 * max(1, s * 0.9) },
  { osso: 1, f: une(0.02, varios(n, (i) => poe(folha(roda(i, n) + PI / 2, 0.35, 0, -0.07 - (i % 2) * 0.06, 0.13, 0.2, i % 2 ? '#4fb24c' : '#66c95a', '#d6f7b8'), [0, y, z], s))), h: 0.034 * max(1, s * 0.9) }];
const caraLeao = (y, z, s, bravo) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(pinta(elip([0, 0, 0], [0.32, 0.29, 0.26], '#b4e69a'), (x, a, b) => (a < 0.12 || b < 0 ? 1 : abs(abs(x) - 0.07) - 0.018), '#6fbf62')), h: 0.034 * max(1, s * 0.85) },
  { osso: 1, f: q(une(0.05, elip([-0.075, -0.11, 0.22], [0.1, 0.085, 0.09], '#f3fce4'), elip([0.075, -0.11, 0.22], [0.1, 0.085, 0.09], '#f3fce4'), elip([0, -0.18, 0.19], [0.08, 0.05, 0.07], '#f3fce4'))), h: 0.024 * max(1, s * 0.85) },
  { osso: 1, f: q(une(0.01, elip([0, -0.045, 0.295], [0.065, 0.042, 0.04], '#3b2440'), ...(bravo > 1 ? [elip([0, -0.2, 0.23], [0.13, 0.1, 0.075], '#5c1226'), elip([0, -0.245, 0.275], [0.07, 0.03, 0.035], '#ff7f8f')] : []))), h: 0.018 * s },
  ...(bravo ? [{ osso: 1, f: q(une(0.008, par(ponta([0.06, -0.15, 0.285], [0.06, -0.235, 0.295], 0.025, OSSO)))), h: 0.015 * s }] : [])]; };
const patasLeao = (x, z0, z1, y, r, cor, cor2, g = 0) => [...membros(2, une(0.05, tubo([x, y, z0], [x + 0.01, r * 0.7, z0 + 0.02], r * 1.08, r, cor2), elip([x + 0.01, r * 0.55, z0 + 0.07], [r * 1.1, r * 0.58, r * 1.25], cor2), g ? garras(x + 0.01, 0.05, z0 + r * 1.5, g) : [])), ...membros(4, une(0.05, tubo([x, y, z1], [x, r * 0.75, z1 + 0.04], r, r, cor), elip([x, r * 0.55, z1 + 0.1], [r * 1.1, r * 0.58, r * 1.25], cor), g ? garras(x, 0.05, z1 + r * 1.6, g) : []))];
const repolhao0 = () => ({
  ossos: [[0, 0, 0], [0, 0.72, 0], [-0.2, 0.3, 0], [0.2, 0.3, 0], [-0.24, 0.5, 0.2], [0.24, 0.5, 0.2], [0, 0.4, -0.3]], jeito: { anda: 'quatro', golpe: 'pata', peso: 1.2 },
  pecas: [{ f: une(0.1, elip([0, 0.44, -0.06], [0.37, 0.33, 0.38], '#8fd07a'), elip([0, 0.4, 0.22], [0.2, 0.2, 0.12], '#dff5c4')) }, { osso: 1, f: une(0.02, varios(7, (i) => poe(folha(-0.35 + (i / 6) * (PI + 0.7), 0.31, 0, -0.1 - (i % 2) * 0.05, 0.12, 0.17, i % 2 ? '#4fb24c' : '#66c95a', '#d6f7b8'), [0, 0.92, 0.14], 1)), poe(folha(PI / 2, 0.42, 0, -0.05, 0.1, 0.18, '#3a9d4c', '#c3f0a4'), [0, 0.92, 0.14], 1)), h: 0.032 }, ...caraLeao(0.92, 0.14, 1, 0),
    { osso: 6, f: une(0.05, tubo([0, 0.4, -0.38], [0.12, 0.62, -0.62], 0.05, 0.04, '#8fd07a'), elip([0.15, 0.72, -0.68], [0.1, 0.16, 0.08], '#3a9d4c')), h: 0.034 }, ...patasLeao(0.21, -0.23, 0.17, 0.32, 0.12, '#8fd07a', '#7cc068')],
  olhos: doisOlhos(0.135, 0.97, 0.345, 0.095, '#2f8b45', { osso: 1, palpebra: '#9bd583', fecha: 0.5, ang: 0.16 }),
});
const repolhao1 = () => ({
  ossos: [[0, 0, 0], [0, 0.82, 0.1], [-0.26, 0.4, -0.3], [0.26, 0.4, -0.3], [-0.28, 0.44, 0.22], [0.28, 0.44, 0.22], [0, 0.5, -0.5]], jeito: { anda: 'quatro', golpe: 'pata', peso: 1.6 },
  pecas: [{ f: une(0.1, elip([0, 0.56, -0.18], [0.43, 0.38, 0.54], '#8fd07a'), elip([0, 0.5, 0.26], [0.26, 0.24, 0.14], '#dff5c4')) },
    { f: une(0.03, varios(3, (i) => { const c = [0, 0.93 - i * 0.05, -0.16 - i * 0.2]; return gira(elip(c, [0.2, 0.05, 0.2], '#4fb24c'), c, [0.5, 0, 0]); })), h: 0.036 }, ...juba(1.12, 0.24, 1.28, 12), ...caraLeao(1.12, 0.26, 1.16, 1),
    { osso: 6, f: une(0.05, cobra([[0, 0.55, -0.6, 0.06], [0.1, 0.72, -0.86, 0.05], [0.16, 0.98, -0.94, 0.045]], '#8fd07a'), elip([0.17, 1.08, -0.94], [0.13, 0.2, 0.1], '#2f9447')), h: 0.036 }, ...patasLeao(0.27, -0.42, 0.22, 0.42, 0.15, '#8fd07a', '#7cc068', 0.8)],
  olhos: doisOlhos(0.157, 1.178, 0.5, 0.11, '#e0a21c', { osso: 1, palpebra: '#86c86f', fecha: 0.42, ang: 0.26 }),
});
const flor = (x, y, z, s, cor = '#ffcf33') => { const m = [...varios(5, (i) => { const a = roda(i, 5); return elip([x + cos(a) * 0.1 * s, y + sin(a) * 0.09 * s, z], [0.075 * s, 0.075 * s, 0.045 * s], cor); }), esf([x, y, z + 0.035 * s], 0.055 * s, '#f0812b')]; return m; };
const repolhao2 = () => ({
  ossos: [[0, 0, 0], [0, 0.98, 0.24], [-0.36, 0.5, -0.5], [0.36, 0.5, -0.5], [-0.38, 0.54, 0.24], [0.38, 0.54, 0.24], [0, 0.7, -0.8]], jeito: { anda: 'quatro', golpe: 'pata', peso: 2.4 }, tam: 1.04,
  pecas: [{ f: une(0.12, pinta(elip([0, 0.74, -0.3], [0.58, 0.48, 0.74], '#8fd07a'), (x, y, z) => abs(sin(z * 7 + abs(x) * 2)) - 0.16, '#5fae58'), elip([0, 0.66, 0.34], [0.34, 0.3, 0.18], '#dff5c4')), h: 0.046 },
    // Manto de folhas nas costas.
    { f: une(0.03, varios(9, (i) => { const l = (i % 3) - 1, k = Math.floor(i / 3), c = [l * 0.3, 1.2 - abs(l) * 0.13 - k * 0.05, -0.28 - k * 0.26]; return gira(elip(c, [0.2, 0.05, 0.24], i % 2 ? '#2f9447' : '#4fb24c'), c, [0.55, 0, l * -0.5]); })), h: 0.042 },
    ...juba(1.36, 0.4, 1.6, 13), ...caraLeao(1.36, 0.44, 1.45, 2),
    { osso: 1, f: une(0.02, varios(7, (i) => { const a = -0.25 + (i / 6) * (PI + 0.5); return flor(cos(a) * 0.62, 1.4 + sin(a) * 0.62, 0.4, i % 2 ? 1.5 : 2, i % 2 ? '#ff8fb0' : '#ffcf33'); })), h: 0.034 },
    { osso: 6, f: une(0.05, cobra([[0, 0.8, -0.95, 0.09], [0.14, 1, -1.25, 0.07], [0.2, 1.34, -1.32, 0.06]], '#8fd07a'), elip([0.2, 1.46, -1.32], [0.18, 0.27, 0.13], '#2f9447'), elip([0.06, 1.36, -1.3], [0.1, 0.17, 0.08], '#4fb24c')), h: 0.044 }, ...patasLeao(0.37, -0.62, 0.28, 0.54, 0.2, '#8fd07a', '#7cc068', 1.1)],
  olhos: doisOlhos(0.196, 1.43, 0.735, 0.135, '#ffb01f', { osso: 1, palpebra: '#6fb95e', fecha: 0.3, ang: 0.36 }),
});

// ---------- Luvante: canguru de luvas ----------
const CANG = '#e0ac70', CANG2 = '#d59e60', LUVA = '#e03352';
const luva = (x, y, z, s) => une(0.03, gira(balde([x - 0.01, y - 0.02, z - 0.17 * s], 0.05 * s, 0.1 * s, 0.1 * s, 0.02, '#ffffff'), [x - 0.01, y - 0.02, z - 0.17 * s], [1.4, 0, 0]), elip([x, y, z], [0.18 * s, 0.18 * s, 0.19 * s], LUVA), elip([x - 0.13 * s, y + 0.06 * s, z + 0.03 * s], [0.07 * s, 0.08 * s, 0.1 * s], '#f0566c'));
const cabecaCang = (y, z, s, faixa = 0) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.08, elip([0, 0, 0], [0.28, 0.25, 0.27], CANG), elip([0, -0.09, 0.24], [0.155, 0.12, 0.18], '#fdebc8'))), h: 0.032 },
  { osso: 1, f: q(une(0.05, par(gira(pinta(elip([0.15, 0.39, -0.07], [0.09, 0.25, 0.055], CANG), (x, a, b) => (b < -0.05 ? 1 : hypot((x - 0.15) * 2, (a - 0.39) * 0.72) - 0.12), '#f0969a'), [0.13, 0.19, -0.05], [0, 0, -0.24])))), h: 0.028 },
  { osso: 1, f: q(une(0.02, elip([0, -0.03, 0.4], [0.075, 0.05, 0.045], PRETO), elip([0, -0.15, 0.385], [0.06, 0.014, 0.03], PRETO))), h: 0.018 },
  ...(faixa ? [{ osso: 1, f: q(une(0.03, corta(elip([0, 0.01, -0.005], [0.305, 0.275, 0.295], faixa), (x, a) => abs(a - 0.16) - 0.05), cobra([[0.2, 0.17, -0.2, 0.05], [0.36, 0.2, -0.34, 0.05], [0.52, 0.12, -0.4, 0.02]], faixa), cobra([[0.2, 0.15, -0.2, 0.05], [0.32, 0.06, -0.38, 0.045], [0.4, -0.08, -0.46, 0.02]], faixa))), h: 0.03 }] : [])]; };
const olhosCang = (y, z, s, ang) => doisOlhos(0.13 * s, y + 0.07 * s, z + 0.215 * s, 0.092 * s, '#8a4b1c', { osso: 1, palpebra: '#cf9a5c', fecha: 0.48 - ang * 0.4, ang });
const luvante0 = () => ({
  ossos: [[0, 0, 0], [0, 0.84, 0], [-0.24, 0.36, 0], [0.24, 0.36, 0], [-0.27, 0.74, 0.06], [0.27, 0.74, 0.06], [0, 0.3, -0.2]], jeito: { anda: 'saltos', golpe: 'soco' },
  pecas: [{ f: une(0.12, pinta(elip([0, 0.52, -0.02], [0.31, 0.38, 0.28], CANG), (x, y, z) => (z < 0.05 ? 1 : hypot(x, (y - 0.5) * 0.72) - 0.19), '#fdebc8'), tubo([0, 0.8, 0], [0, 0.92, 0.03], 0.15, 0.14, CANG)) }, ...cabecaCang(1.05, 0.05, 1),
    { osso: 6, f: une(0.12, tubo([0, 0.32, -0.18], [0, 0.12, -0.5], 0.15, 0.1, CANG2), tubo([0, 0.12, -0.5], [0, 0.12, -0.84], 0.1, 0.045, CANG2)) },
    ...membros(2, une(0.08, elip([0.25, 0.32, -0.02], [0.14, 0.22, 0.22], CANG2), elip([0.26, 0.065, 0.14], [0.1, 0.068, 0.3], CANG2)), 0.036), ...membros(4, une(0.03, tubo([0.27, 0.74, 0.06], [0.4, 0.64, 0.3], 0.075, 0.065, CANG), luva(0.42, 0.67, 0.5, 1)), 0.032)],
  olhos: olhosCang(1.05, 0.05, 1, 0.24),
});
const luvante1 = () => ({
  ossos: [[0, 0, 0], [0, 1.16, 0], [-0.26, 0.44, 0], [0.26, 0.44, 0], [-0.36, 1.04, 0.06], [0.36, 1.04, 0.06], [0, 0.4, -0.2]], jeito: { anda: 'saltos', golpe: 'soco', peso: 1.2 },
  pecas: [{ f: une(0.12, pinta(elip([0, 0.76, -0.02], [0.35, 0.5, 0.29], CANG), (x, y, z) => (z < 0.05 ? 1 : hypot(x, (y - 0.82) * 0.7) - 0.22), '#fdebc8'), tubo([0, 1.1, 0], [0, 1.3, 0.03], 0.16, 0.14, CANG)) },
    { f: une(0.03, balde([0, 0.5, -0.02], 0.15, 0.36, 0.355, 0.04, '#4b3f8f'), balde([0, 0.63, -0.02], 0.045, 0.37, 0.37, 0.03, '#ffcf33')), h: 0.036 }, ...cabecaCang(1.42, 0.06, 1, '#ffcf33'),
    { osso: 6, f: une(0.12, tubo([0, 0.4, -0.18], [0, 0.14, -0.6], 0.18, 0.12, CANG2), tubo([0, 0.14, -0.6], [0, 0.13, -1.05], 0.12, 0.05, CANG2)) },
    ...membros(2, une(0.08, elip([0.28, 0.38, -0.02], [0.17, 0.27, 0.25], CANG2), elip([0.3, 0.075, 0.16], [0.12, 0.078, 0.36], CANG2)), 0.038), ...membros(4, une(0.03, tubo([0.36, 1.04, 0.06], [0.54, 0.9, 0.34], 0.1, 0.085, CANG), luva(0.56, 0.94, 0.58, 1.45)), 0.036)],
  olhos: olhosCang(1.42, 0.06, 1, 0.3),
});
const estrela = (x, y, z, s, cor) => une(0.01, varios(5, (i) => { const a = roda(i, 5) + PI / 2; return tubo([x, y, z], [x + cos(a) * 0.1 * s, y + sin(a) * 0.1 * s, z], 0.035 * s, 0.008, cor); }));
const luvante2 = () => ({
  ossos: [[0, 0, 0], [0, 1.44, 0], [-0.32, 0.5, 0], [0.32, 0.5, 0], [-0.58, 1.26, 0.06], [0.58, 1.26, 0.06], [0, 0.44, -0.2]], jeito: { anda: 'saltos', golpe: 'soco', peso: 1.8 }, tam: 1.02,
  pecas: [{ f: une(0.14, elip([0, 0.72, -0.02], [0.4, 0.4, 0.32], CANG), elip([0, 1.14, -0.02], [0.6, 0.38, 0.38], CANG), par(elip([0.52, 1.28, 0], [0.24, 0.22, 0.24], CANG))), h: 0.044 },
    // Peitoral e barriga de campeão.
    { f: une(0.03, par(elip([0.19, 1.16, 0.27], [0.2, 0.17, 0.12], '#f3d5a4')), [0, 1].flatMap((k) => par(elip([0.09, 0.93 - k * 0.14, 0.29 - k * 0.01], [0.085, 0.065, 0.06], '#edc78f')))), h: 0.034 },
    { f: une(0.03, balde([0, 0.5, -0.02], 0.14, 0.41, 0.4, 0.04, '#4b3f8f'), balde([0, 0.63, -0.02], 0.06, 0.43, 0.43, 0.03, '#3a2f70')), h: 0.04 }, { f: une(0.02, elip([0, 0.62, 0.4], [0.24, 0.16, 0.06], '#ffcf33'), par(elip([0.3, 0.62, 0.32], [0.1, 0.09, 0.05], '#ffcf33'))), h: 0.03 }, { f: estrela(0, 0.62, 0.47, 1.15, LUVA), h: 0.018 },
    ...cabecaCang(1.66, 0.12, 0.96, LUVA),
    { osso: 6, f: une(0.12, tubo([0, 0.46, -0.2], [0, 0.18, -0.74], 0.24, 0.16, CANG2), tubo([0, 0.18, -0.74], [0, 0.16, -1.3], 0.16, 0.06, CANG2)), h: 0.044 },
    ...membros(2, une(0.08, elip([0.34, 0.42, -0.02], [0.22, 0.31, 0.29], CANG2), elip([0.38, 0.085, 0.18], [0.15, 0.088, 0.42], CANG2)), 0.044), ...membros(4, une(0.04, tubo([0.62, 1.26, 0.06], [0.88, 1.02, 0.34], 0.16, 0.13, CANG), luva(0.92, 1.08, 0.66, 2.15)), 0.046)],
  olhos: olhosCang(1.66, 0.12, 0.96, 0.4),
});

// ---------- Novelã: ovelha de novelo ----------
const LA = '#f7a9dc', LA2 = '#d56fb4', ROSTO = '#fff0e0', AGULHA = '#ffd34d', CONTA = '#6fd3c4';
const fio = (x, y, z) => { const a = abs(x * 0.9 + z * 0.5), b = abs(y), c = abs(z * 0.9 - x * 0.5), v = b > a && b > c ? x * 0.8 + z * 0.6 : a > c ? y * 0.85 + z * 0.5 : x * 0.75 - y * 0.66; return 0.016 * sin(v * 62); };
const novelo = (c, r, cor = LA, cor2 = LA2) => { const k = 0.45 / r, a = linear(cor), b = linear(cor2), f = (x, y, z) => fio((x - c[0]) * k, (y - c[1]) * k, (z - c[2]) * k) / k; return enruga(esf(c, r, (x, y, z) => (f(x, y, z) * k > 0.006 ? b : a)), f, 0.03 / k); };
const agulha = (a, b, r = 0.026) => [tubo(a, b, r, r, AGULHA), esf(b, r * 2.5, CONTA)];
const cabecaOvelha = (y, z, s, topete = LA) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.05, elip([0, 0, 0], [0.22, 0.23, 0.17], ROSTO), par(gira(elip([0.27, 0.04, -0.08], [0.12, 0.055, 0.045], '#fbd9c4'), [0.2, 0.08, -0.08], [0, 0, -0.5])))), h: 0.028 * max(1, s * 0.9) },
  { osso: 1, f: q(une(0.05, [[-0.11, 0.22, -0.06, 0.1], [0.02, 0.26, -0.04, 0.12], [0.13, 0.21, -0.06, 0.09]].map(([x, a, b, r]) => enruga(esf([x, a, b], r, topete), (i, j, k) => 0.008 * sin((i + j * 0.7) * 80))))), h: 0.024 * max(1, s * 0.9) },
  { osso: 1, f: q(une(0.02, elip([0, -0.05, 0.165], [0.04, 0.026, 0.02], '#e0688f'), par(elip([0.14, -0.07, 0.115], [0.045, 0.03, 0.02], '#ffb3c9')))), h: 0.015 * s }]; };
const patasOvelha = (x, z0, z1, y, r) => [...membros(2, tubo([x, y, z0], [x, r * 0.85, z0], r, r * 0.88, '#7a5288'), 0.03), ...membros(4, tubo([x, y, z1], [x, r * 0.85, z1], r, r * 0.88, '#7a5288'), 0.03)];
const novela0 = () => ({
  ossos: [[0, 0, 0], [0, 0.74, 0.3], [-0.2, 0.24, 0], [0.2, 0.24, 0], [-0.2, 0.24, 0.2], [0.2, 0.24, 0.2], [0.3, 0.1, -0.3]], jeito: { anda: 'fofo', golpe: 'cuspe' },
  pecas: [{ f: novelo([0, 0.58, -0.02], 0.45), h: 0.026 }, { f: une(0.02, agulha([-0.12, 0.9, -0.12], [0.42, 1.5, -0.2]), agulha([0.12, 0.9, -0.2], [-0.42, 1.5, -0.14])), h: 0.022 }, ...cabecaOvelha(0.76, 0.42, 1),
    { osso: 6, f: une(0.02, tubo([0.32, 0.3, -0.3], [0.5, 0.04, -0.36], 0.028, 0.028, '#f08fcb'), tubo([0.5, 0.04, -0.36], [0.72, 0.03, -0.2], 0.028, 0.028, '#f08fcb'), tubo([0.72, 0.03, -0.2], [0.82, 0.03, -0.42], 0.028, 0.02, '#f08fcb')), h: 0.022 }, ...patasOvelha(0.19, -0.16, 0.2, 0.24, 0.085)],
  olhos: doisOlhos(0.09, 0.8, 0.545, 0.072, '#8a4fd0', { osso: 1, giro: [0, 0.16], pele: ROSTO }),
});
const listrado = (a, b, k, eixo) => { const p = linear(a), q = linear(b); return (x, y, z) => (sin((eixo === 'x' ? Math.atan2(x, z) * 0.5 : y) * k) > 0 ? p : q); };
const novela1 = () => ({
  // Cachecol listrado e chifres de crochê.
  ossos: [[0, 0, 0], [0, 1, 0.34], [-0.24, 0.34, 0], [0.24, 0.34, 0], [-0.24, 0.34, 0.2], [0.24, 0.34, 0.2], [0, 0.6, -0.5]], jeito: { anda: 'fofo', golpe: 'cuspe', peso: 1.2 },
  pecas: [{ f: une(0.06, novelo([0, 0.72, -0.12], 0.52), novelo([0, 0.62, 0.16], 0.36)), h: 0.03 }, { f: une(0.02, agulha([-0.2, 1.1, -0.3], [0.5, 1.72, -0.5], 0.03), agulha([0.2, 1.1, -0.38], [-0.5, 1.72, -0.44], 0.03)), h: 0.026 },
    { f: enruga(aro([0, 0.86, 0.3], 0.24, 0.1, listrado('#fff6e2', '#6fd3c4', 26, 'x')), (x, y) => 0.008 * sin(y * 90)), h: 0.03 }, { osso: 6, f: enruga(une(0.05, tubo([0.2, 0.84, 0.36], [0.42, 0.5, 0.42], 0.09, 0.09, listrado('#fff6e2', '#6fd3c4', 34)), tubo([0.42, 0.5, 0.42], [0.46, 0.24, 0.4], 0.09, 0.08, listrado('#fff6e2', '#6fd3c4', 34))), (x, y) => 0.008 * sin(y * 90)), h: 0.03 },
    ...cabecaOvelha(1.1, 0.42, 1.12), { osso: 1, f: une(0.02, par(cobra(varios(9, (i) => { const a = -0.6 + i * 0.62, r = 0.16 - i * 0.011; return [0.3 + i * 0.012, 1.2 + sin(a) * r, 0.3 - cos(a) * r, 0.062 - i * 0.004]; }), LA2, 0.01))), h: 0.028 }, ...patasOvelha(0.24, -0.3, 0.24, 0.34, 0.105)],
  olhos: doisOlhos(0.1, 1.145, 0.555, 0.082, '#8a4fd0', { osso: 1, giro: [0, 0.16], palpebra: '#fbd9c4', fecha: 0.62, ang: 0.1 }),
});
const novela2 = () => ({
  // Carneira-rainha: manto de tricô, chifres enrolados e três novelos girando em volta.
  ossos: [[0, 0, 0], [0, 1.24, 0.4], [-0.3, 0.44, 0], [0.3, 0.44, 0], [-0.3, 0.44, 0.24], [0.3, 0.44, 0.24], [0, 0.7, -0.7], null, null, [0, 1.0, -0.1]], jeito: { anda: 'fofo', golpe: 'cuspe', peso: 1.6, extra: 'gira' },
  pecas: [{ f: une(0.08, novelo([0, 0.86, -0.24], 0.62), novelo([0, 0.8, 0.2], 0.48)), h: 0.036 },
    { f: enruga(corta(une(0.1, elip([0, 0.92, -0.26], [0.72, 0.68, 0.76], listrado('#8a4fd0', '#a873ea', 24)), elip([0, 0.9, 0.12], [0.6, 0.56, 0.5], listrado('#8a4fd0', '#a873ea', 24))), (x, y, z) => max(0.92 - y - 0.04 * sin(Math.atan2(x, z + 0.2) * 12), z - 0.22)), (x, y, z) => 0.008 * sin(Math.atan2(x, z + 0.2) * 46)), h: 0.038 },
    { f: enruga(aro([0, 1.1, 0.34], 0.3, 0.12, '#fff6e2'), (x, y, z) => 0.012 * sin((x + y) * 60) * sin(z * 60)), h: 0.034 }, ...cabecaOvelha(1.36, 0.52, 1.35, '#ffd0ee'),
    { osso: 1, f: une(0.02, par(cobra(varios(14, (i) => { const a = -0.9 + i * 0.6, r = 0.3 - i * 0.016; return [0.36 + i * 0.016, 1.42 + sin(a) * r, 0.36 - cos(a) * r, 0.1 - i * 0.0052]; }), listrado('#ffd34d', '#f0a92b', 30), 0.012))), h: 0.034 },
    { osso: 1, f: une(0.03, varios(5, (i) => [ponta([-0.2 + i * 0.1, 1.74, 0.42], [-0.26 + i * 0.13, 1.96 - abs(i - 2) * 0.05, 0.4], 0.05, AGULHA), esf([-0.26 + i * 0.13, 1.98 - abs(i - 2) * 0.05, 0.4], 0.042, CONTA)])), h: 0.026 },
    { osso: 9, f: une(0.01, novelo([0, 1.02, 1.02], 0.17, '#8fe0d2', '#4fb8a4'), novelo([0.97, 1.02, -0.66], 0.17, '#ffd98a', '#e8a93a'), novelo([-0.97, 1.02, -0.66], 0.17, '#c7a4f7', '#8a4fd0')), h: 0.034 }, ...patasOvelha(0.3, -0.46, 0.3, 0.44, 0.13)],
  olhos: doisOlhos(0.12, 1.415, 0.685, 0.098, '#8a4fd0', { osso: 1, giro: [0, 0.16], palpebra: '#fbd9c4', fecha: 0.48, ang: 0.2 }),
});

export const MOLDES_A = {
  picolino: [() => picole({}), () => picole({ l: 0.4, a: 0.54, topo: 1.12, cobre: 1, gelo: 1 }), () => picole({ l: 0.56, a: 0.6, topo: 1.22, cobre: 1, gelo: 3, coroa: 1 })],
  fornalho: [fornalho0, fornalho1, fornalho2], baldrego: [baldrego0, baldrego1, baldrego2], repolhao: [repolhao0, repolhao1, repolhao2], luvante: [luvante0, luvante1, luvante2], novela: [novela0, novela1, novela2],
};
