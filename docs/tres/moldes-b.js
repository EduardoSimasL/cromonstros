// Bichos de massinha, segunda parte: Meiúcha, Fiozo, Prendelas, Moenda e Bigorno.
import { esf, elip, tubo, cobra, caixa, balde, aro, ponta, gira, poe, par, pinta, enruga, corta, une, linear } from './massa.js';
import { PRETO, OSSO, doisOlhos, membros, varios, garras, coracao } from './moldes-a.js';
const { sin, cos, abs, hypot, max, min, PI, atan2 } = Math;

// ---------- Meiúcha: furão na meia perdida ----------
const ROXO = { pelo: '#b9a6f2', claro: '#ece4ff', masc: '#6f58b8', meia: '#6a4fc4', ponta: '#ff9fc0', iris: '#d99a1c' };
const AMAR = { pelo: '#f5d489', claro: '#fff3d2', masc: '#a5722c', meia: '#f2a93a', ponta: '#7f5fd6', iris: '#7b4fe0' };
const cabecaFurao = (x, y, z, s, c, osso) => { const q = (f) => poe(f, [x, y, z], s); return [
  { osso, f: q(une(0.07, pinta(elip([0, 0, 0], [0.31, 0.27, 0.27], c.pelo), (a, b, d) => (d < 0.02 ? 1 : max(abs(b - 0.03) - 0.095 - max(0, 0.1 - abs(abs(a) - 0.14)) * 0.4, abs(a) - 0.29)), c.masc), par(pinta(esf([0.21, 0.23, -0.02], 0.1, c.pelo), (a, b, d) => (d < 0.02 ? 1 : hypot(abs(a) - 0.21, b - 0.23) - 0.055), c.ponta)))), h: 0.034 * max(1, s * 0.9) },
  { osso, f: q(une(0.05, elip([0, -0.1, 0.22], [0.14, 0.1, 0.12], c.claro))), h: 0.028 }, { osso, f: q(une(0.01, elip([0, -0.055, 0.335], [0.05, 0.035, 0.03], '#ff6f9c'), elip([0, -0.135, 0.33], [0.045, 0.012, 0.02], PRETO))), h: 0.016 }]; };
const olhosFurao = (x, y, z, s, c, osso, o = {}) => doisOlhos(0.13 * s, y + 0.03 * s, z + 0.205 * s, 0.085 * s, c.iris, { osso, pele: c.masc, meio: x, ...o });
const meia = (c, x = 0, lado = 0, s = 1, alto = 0.5) => {
  // Cano em pé e pé virado para a frente, com calcanhar e biqueira de outra cor.
  const f = une(0.1, tubo([x, alto, 0], [x, 0.24, -0.02], 0.25 * s, 0.24 * s, c.meia), tubo([x, 0.22, -0.02], [x + lado * 0.42, 0.2, 0.36 - abs(lado) * 0.24], 0.23 * s, 0.2 * s, c.meia));
  return pinta(pinta(f, (a, b, d) => 0.46 * s - hypot(a - x, d + 0.02) + (b > 0.42 ? 1 : 0), c.ponta), (a, b, d) => max(d + 0.16, b - 0.3), c.ponta);
};
const cano = (x, y, z, r) => une(0.02, enruga(balde([x, y, z], 0.1, r, r * 1.02, 0.05, '#f6f1ff'), (a, b, d) => 0.012 * sin(atan2(a - x, d - z) * 18)), aro([x, y + 0.1, z], r * 0.9, 0.05, '#ffffff'));
const meiucha0 = () => ({
  ossos: [[0, 0, 0], [0, 0.72, 0], null, null, null, null, null, null], jeito: { anda: 'desliza', golpe: 'cuspe' },
  pecas: [{ f: meia(ROXO) }, { f: cano(0, 0.6, 0, 0.29), h: 0.034 }, ...cabecaFurao(0, 0.94, 0.02, 1, ROXO, 1), { f: une(0.02, par(elip([0.13, 0.72, 0.27], [0.065, 0.08, 0.06], ROXO.pelo))), h: 0.026 }],
  olhos: olhosFurao(0, 0.94, 0.02, 1, ROXO, 1),
});
const bracoFurao = (x, y, z, c, s = 1) => [{ osso: x < 0 ? 4 : 5, f: une(0.05, tubo([x * 0.55, y, z], [x * 1.5, y - 0.06, z + 0.16], 0.085 * s, 0.07 * s, c.pelo), elip([x * 1.62, y - 0.03, z + 0.2], [0.09 * s, 0.08 * s, 0.08 * s], c.claro)), h: 0.03 }];
const meiucha1 = () => ({
  ossos: [[0, 0, 0], [0, 1.22, 0.02], null, null, [-0.2, 1, 0], [0.2, 1, 0], null, [0, 1.1, 0.2]], jeito: { anda: 'desliza', golpe: 'cuspe', peso: 1.2 },
  pecas: [{ f: meia(ROXO, 0, 0, 1.08) }, { f: cano(0, 0.62, 0, 0.31), h: 0.036 }, { f: pinta(cobra([[0, 0.62, -0.02, 0.22], [0.03, 0.9, -0.03, 0.2], [0, 1.2, 0, 0.19]], ROXO.pelo, 0.06), (x, y, z) => (z < 0.05 ? 1 : abs(x) - 0.11), ROXO.claro) },
    ...cabecaFurao(0, 1.45, 0.04, 1.1, ROXO, 1), ...bracoFurao(-0.34, 1.02, 0.04, ROXO), ...bracoFurao(0.34, 1.02, 0.04, ROXO), { osso: 7, f: une(0.01, coracao(-0.62, 1.24, 0.26, 1), coracao(0.62, 1.24, 0.26, 1)), h: 0.026, brilho: 0.12 }],
  olhos: olhosFurao(0, 1.45, 0.04, 1.1, ROXO, 1, { palpebra: ROXO.pelo, fecha: 0.6, ang: 0.1 }),
});
const meiucha2 = () => {
  // O par se encontrou: dois furões trançados, cada um na sua meia.
  const corpo = (c, l) => pinta(cobra([[-0.3 * l, 0.6, 0, 0.22], [-0.1 * l, 0.94, l * 0.13, 0.21], [0.22 * l, 1.24, l * 0.06, 0.2], [0.42 * l, 1.5, 0, 0.2]], c.pelo, 0.06), (x, y, z) => (z < l * 0.08 ? 1 : abs(x - (y - 1.02) * 0.8 * l) - 0.1), c.claro);
  const cab = [[ROXO, 1, 1, 0.5], [AMAR, -1, 9, -0.5]];
  return {
    ossos: [[0, 0, 0], [0.42, 1.5, 0], null, null, [-0.3, 0.9, 0.1], [0.3, 0.9, 0.1], null, [0, 1.9, 0], null, [-0.42, 1.5, 0]], jeito: { anda: 'desliza', golpe: 'cuspe', peso: 1.5 }, tam: 1.02,
    pecas: [{ f: meia(ROXO, -0.3, -0.7, 1.05) }, { f: meia(AMAR, 0.3, 0.7, 1.05) }, { f: une(0.01, cano(-0.3, 0.6, 0, 0.3), cano(0.3, 0.6, 0, 0.3)), h: 0.036 }, { f: corpo(ROXO, 1), h: 0.042 }, { f: corpo(AMAR, -1), h: 0.042 },
      ...cab.flatMap(([c, , o, x]) => cabecaFurao(x, 1.74, 0.06, 1.15, c, o)), { f: une(0.02, gira(aro([0, 1.02, 0.02], 0.36, 0.09, '#ff86b0'), [0, 1.02, 0.02], [0.1, 0, 0]), coracao(0, 1.03, 0.4, 1.3, '#fff0f6')), h: 0.034 },
      { osso: 7, f: une(0.01, coracao(0, 2.02, 0.06, 1.9), coracao(-0.13, 1.72, 0.2, 0.7, '#ff8fb0'), coracao(0.14, 1.8, 0.2, 0.6, '#ff8fb0')), h: 0.03, brilho: 0.12 }],
    olhos: cab.flatMap(([c, , o, x]) => olhosFurao(x, 1.74, 0.06, 1.15, c, o, { palpebra: c.pelo, fecha: 0.55, ang: 0.16, semPiscar: o === 9 })),
  };
};

// ---------- Fiozo: cobra de fio elétrico ----------
const FIO = '#ffc21f', FIO2 = '#fff0a8', FAIXA = '#33355a', RAIO = '#46c8ff';
const raio = (x, y, z, s) => une(0.004, tubo([x, y, z], [x + 0.07 * s, y - 0.05 * s, z + 0.09 * s], 0.036 * s, 0.03 * s, RAIO), tubo([x + 0.07 * s, y - 0.05 * s, z + 0.09 * s], [x + 0.0 * s, y - 0.045 * s, z + 0.13 * s], 0.032 * s, 0.03 * s, RAIO), tubo([x, y - 0.045 * s, z + 0.13 * s], [x + 0.07 * s, y - 0.1 * s, z + 0.27 * s], 0.032 * s, 0.006, RAIO));
const cabecaCobra = (x, y, z, s, osso, bravo = 0) => { const q = (f) => poe(f, [x, y, z], s); return [
  { osso, f: q(une(0.1, pinta(elip([0, 0.03, 0], [0.28, 0.24, 0.27], FIO), (a, b, d) => (b < 0.1 ? 1 : min(abs(a) - 0.04, abs(d + 0.02) - 0.03 + abs(a) * 0.2)), FAIXA), pinta(elip([0, -0.07, 0.24], [0.2, 0.12, 0.2], FIO), (a, b) => b + 0.1, FIO2))), h: 0.034 * max(1, s * 0.85) },
  { osso, f: q(une(0.005, elip([0, -0.095, 0.4], [0.115, 0.012, 0.045], PRETO), par(elip([0.05, -0.01, 0.425], [0.016, 0.012, 0.012], PRETO)), ...(bravo ? par(ponta([0.09, -0.1, 0.395], [0.09, -0.19, 0.4], 0.024, OSSO)) : []))), h: 0.016 * s },
  { osso, f: q(raio(-0.03, -0.11, 0.42, 1)), h: 0.018 * s, brilho: 0.35 }]; };
const olhosCobra = (x, y, z, s, osso, ang, o = {}) => doisOlhos(0.135 * s, y + 0.08 * s, z + 0.19 * s, 0.092 * s, '#2f7be0', { osso, palpebra: FIO, fecha: 0.55 - ang * 0.5, ang, meio: x, ...o });
// Rolo de fio no chão, com listras escuras.
const rolo = (R, r, n, y, voltas = 1) => { const k = 18 * voltas, pts = varios(k + 1, (i) => { const a = -PI / 2 - (i / k) * PI * 2 * voltas; return [cos(a) * (R - i * 0.004), y + (i / k) * r * 1.5 * voltas - (voltas > 1 ? 0 : 0), sin(a) * (R - i * 0.004) - 0.1, r - i * 0.0006]; }); return pinta(cobra(pts, FIO, 0.02), (x, yy, z) => abs(sin(atan2(x, z + 0.1) * n)) * 0.3 - 0.1, FAIXA); };
const tomada = (x, y, z, s) => une(0.02, caixa([x, y, z], [0.12 * s, 0.13 * s, 0.09 * s], 0.04 * s, FAIXA), par(tubo([0.05 * s, 0, 0], [0.05 * s, 0.13 * s, 0], 0.022 * s, 0.022 * s, '#dfe6ee')).map((f) => poe(f, [x, y + 0.12 * s, z], 1)));
const fiozo0 = () => ({
  ossos: [[0, 0, 0], [0, 0.42, 0.1], null, null, null, null, [-0.36, 0.14, -0.2]], jeito: { anda: 'desliza', golpe: 'cuspe' },
  pecas: [{ f: rolo(0.36, 0.15, 3.5, 0.15), h: 0.036 }, { osso: 1, f: cobra([[0, 0.3, -0.36, 0.14], [0, 0.42, -0.16, 0.15], [0, 0.62, 0.02, 0.15]], FIO, 0.05) }, ...cabecaCobra(0, 0.8, 0.1, 1, 1), { osso: 6, f: cobra([[-0.3, 0.12, -0.2, 0.1], [-0.6, 0.14, -0.2, 0.075], [-0.68, 0.36, -0.16, 0.06]], FIO, 0.04), h: 0.032 }, { osso: 6, f: tomada(-0.68, 0.5, -0.16, 0.95), h: 0.026 }],
  olhos: olhosCobra(0, 0.8, 0.1, 1, 1, 0.08),
});
const capuz = (y, z, s, osso) => [{ osso, f: pinta(pinta(elip([0, y, z], [0.52 * s, 0.56 * s, 0.13 * s], FIO), (x, b, d) => (d < z ? hypot((abs(x) - 0.2 * s) * 1.1, b - y - 0.08 * s) - 0.12 * s : hypot(x, 0) - 0.2 * s), FIO2), (x, b, d) => (d < z ? hypot((abs(x) - 0.2 * s) * 1.1, b - y - 0.08 * s) - 0.07 * s : max(abs(sin((b - y) * 17 / s)) - 0.24, abs(x) - 0.19 * s)), FAIXA), h: 0.036 * max(1, s * 0.9) }];
const fiozo1 = () => ({
  ossos: [[0, 0, 0], [0, 0.6, 0], null, null, null, null, [-0.42, 0.16, -0.2]], jeito: { anda: 'desliza', golpe: 'cuspe', peso: 1.2 },
  pecas: [{ f: rolo(0.44, 0.17, 3.5, 0.17), h: 0.04 }, { osso: 1, f: cobra([[0, 0.34, -0.44, 0.16], [0, 0.58, -0.2, 0.17], [0, 0.95, -0.08, 0.17], [0, 1.24, 0, 0.17]], FIO, 0.05) }, ...capuz(1.02, -0.04, 1, 1), ...cabecaCobra(0, 1.42, 0.1, 1.15, 1, 1),
    { osso: 6, f: cobra([[-0.36, 0.14, -0.2, 0.12], [-0.72, 0.16, -0.24, 0.09], [-0.86, 0.5, -0.2, 0.075]], FIO, 0.04), h: 0.034 }, { osso: 6, f: tomada(-0.86, 0.68, -0.2, 1.3), h: 0.03 }, { osso: 6, f: raio(-0.92, 1.12, -0.24, 0.9), h: 0.02, brilho: 0.35 }],
  olhos: olhosCobra(0, 1.42, 0.1, 1.15, 1, 0.2),
});
const fiozo2 = () => {
  const pesc = (l) => cobra([[0.16 * l, 0.36, -0.24, 0.13], [0.4 * l, 0.62, -0.1, 0.13], [0.62 * l, 0.84, 0.08, 0.13], [0.66 * l, 1.08, 0.16, 0.13]], FIO, 0.05);
  return {
    ossos: [[0, 0, 0], [0, 0.7, -0.05], null, null, [-0.3, 0.5, -0.1], [0.3, 0.5, -0.1], [-0.4, 0.2, -0.4]], jeito: { anda: 'desliza', golpe: 'cuspe', peso: 1.6 }, tam: 1.04,
    pecas: [{ f: rolo(0.52, 0.2, 4.5, 0.2, 1), h: 0.044 }, { f: elip([0, 0.32, -0.12], [0.44, 0.24, 0.42], '#e0a512'), h: 0.044 }, { osso: 1, f: cobra([[0, 0.4, -0.4, 0.2], [0, 0.74, -0.28, 0.2], [0, 1.2, -0.14, 0.19], [0, 1.54, -0.04, 0.19]], FIO, 0.05) }, ...capuz(1.24, -0.12, 1.2, 1), ...cabecaCobra(0, 1.76, 0.1, 1.4, 1, 1),
      { osso: 4, f: pesc(-1), h: 0.036 }, ...cabecaCobra(-0.68, 1.2, 0.24, 0.9, 4, 1), { osso: 5, f: pesc(1), h: 0.036 }, ...cabecaCobra(0.68, 1.2, 0.24, 0.9, 5, 1),
      { osso: 1, f: une(0.02, varios(5, (i) => { const a = -0.9 + i * 0.45; return ponta([sin(a) * 0.3, 1.76 + cos(a) * 0.3, 0.04], [sin(a) * 0.5, 1.8 + cos(a) * 0.54, -0.02], 0.075, RAIO); })), h: 0.03, brilho: 0.25 },
      { osso: 6, f: cobra([[-0.4, 0.2, -0.44, 0.14], [-0.86, 0.22, -0.56, 0.1], [-1, 0.6, -0.5, 0.085]], FIO, 0.04), h: 0.038 }, { osso: 6, f: tomada(-1, 0.82, -0.5, 1.6), h: 0.034 }],
    olhos: [...olhosCobra(0, 1.76, 0.1, 1.4, 1, 0.34), ...olhosCobra(-0.68, 1.2, 0.24, 0.9, 4, 0.24, { semPiscar: true }), ...olhosCobra(0.68, 1.2, 0.24, 0.9, 5, 0.24, { semPiscar: true })],
  };
};

// ---------- Prendelas: insetos de prendedor ----------
const VERDE = '#a9c832', VERDE2 = '#7d9a1e', ASA = '#eefbe4', PAU = '#c98d57', PAU2 = '#a8703f';
const asaInseto = (o, comp, larg, sobe, tras) => { const c = [o[0] + comp * 0.52, o[1] + sobe, o[2] - tras]; return gira(pinta(elip(c, [comp * 0.54, 0.042, larg], ASA), (x, y, z) => abs(z - c[2]) - 0.022, '#b9dfa6'), o, [0, tras * 0.9, 0.5 + sobe]); };
const bracosPrend = (y, z, s, abre) => { const p = (l) => gira(une(0.012, caixa([0, y + l * 0.05 * s, z + 0.2 * s], [0.07 * s, 0.045 * s, 0.2 * s], 0.02, l > 0 ? PAU : PAU2), caixa([0, y + l * 0.018 * s, z + 0.36 * s], [0.07 * s, 0.03 * s, 0.03 * s], 0.012, PAU2)), [0, y, z], [-l * abre, 0, 0]); return [p(1), p(-1), aro([0, y, z + 0.12 * s], 0.075 * s, 0.016 * s, '#cfd8e0', 0)]; };
const antenas = (y, z, s) => une(0.015, par(cobra([[0.07 * s, y, z, 0.02 * s], [0.12 * s, y + 0.16 * s, z + 0.05 * s, 0.018 * s], [0.2 * s, y + 0.25 * s, z + 0.12 * s, 0.016 * s]], VERDE2, 0.01)), par(esf([0.2 * s, y + 0.26 * s, z + 0.13 * s], 0.05 * s, '#ffcf33')));
const listraVerde = (n, z0) => (x, y, z) => sin((z - z0) * n) - 0.2;
const olhosInseto = (y, z, r, x, ang) => doisOlhos(x, y, z, r, '#d8402a', { osso: 1, giro: [0, 0.3], palpebra: VERDE2, fecha: 0.5 - ang * 0.4, ang });
const prendelas0 = () => ({
  ossos: [[0, 0, 0], [0, 0.42, 0.2], null, null, [-0.1, 0.62, 0], [0.1, 0.62, 0], [0, 0.4, -0.2]], jeito: { anda: 'voa', golpe: 'bote', asa: 34, bate: 0.5 },
  pecas: [{ f: une(0.05, pinta(elip([0, 0.4, -0.18], [0.28, 0.27, 0.4], VERDE), listraVerde(17, 0), VERDE2), ponta([0, 0.36, -0.52], [0, 0.33, -0.78], 0.075, PRETO)), h: 0.034 }, { osso: 1, f: elip([0, 0.46, 0.24], [0.27, 0.24, 0.22], '#bdd94a'), h: 0.034 }, { osso: 1, f: une(0.004, bracosPrend(0.36, 0.38, 1, 0.24)), h: 0.02 }, { osso: 1, f: antenas(0.64, 0.22, 1), h: 0.022 },
    ...membros(4, asaInseto([0.08, 0.62, -0.06], 0.66, 0.17, 0.02, 0.2), 0.026)],
  olhos: olhosInseto(0.52, 0.36, 0.115, 0.15, 0.12),
});
const prendelas1 = () => ({
  ossos: [[0, 0, 0], [0, 0.6, 0.3], null, null, [-0.1, 0.8, 0], [0.1, 0.8, 0], [0, 0.6, -0.3]], jeito: { anda: 'voa', golpe: 'bote', asa: 30, bate: 0.42 },
  pecas: [{ f: elip([0, 0.6, -0.06], [0.26, 0.25, 0.34], VERDE), h: 0.034 }, { osso: 6, f: une(0.015, varios(6, (i) => elip([0, 0.58 + i * i * 0.022, -0.4 - i * 0.2], [0.16 - i * 0.015, 0.155 - i * 0.014, 0.135], i % 2 ? VERDE2 : VERDE)), ponta([0, 1.1, -1.42], [0, 1.34, -1.6], 0.07, PRETO)), h: 0.032 },
    { osso: 1, f: elip([0, 0.66, 0.34], [0.28, 0.25, 0.23], '#bdd94a'), h: 0.034 }, { osso: 1, f: une(0.004, bracosPrend(0.55, 0.5, 1.45, 0.28)), h: 0.024 }, { osso: 1, f: antenas(0.86, 0.32, 1.15), h: 0.024 },
    ...membros(4, une(0.01, asaInseto([0.1, 0.8, 0.06], 0.98, 0.17, 0.02, -0.12), asaInseto([0.1, 0.78, -0.16], 0.84, 0.16, -0.02, 0.36)), 0.026), ...membros(2, une(0.01, cobra([[0.12, 0.42, 0.08, 0.028], [0.24, 0.26, 0.14, 0.024], [0.22, 0.08, 0.2, 0.018]], VERDE2), cobra([[0.12, 0.42, -0.1, 0.028], [0.26, 0.26, -0.12, 0.024], [0.24, 0.08, -0.1, 0.018]], VERDE2)), 0.022)],
  olhos: olhosInseto(0.74, 0.44, 0.145, 0.17, 0.24),
});
const prendelas2 = () => ({
  // Besourão: mandíbulas de prendedor que esmagam.
  ossos: [[0, 0, 0], [0, 0.7, 0.36], [-0.2, 0.4, 0], [0.2, 0.4, 0], [-0.16, 1.02, -0.1], [0.16, 1.02, -0.1], null], jeito: { anda: 'voa', golpe: 'bote', asa: 26, bate: 0.36, peso: 1.4 }, tam: 1.04,
  pecas: [{ f: une(0.03, pinta(elip([0, 0.68, -0.26], [0.56, 0.46, 0.62], '#8fae22'), (x, y, z) => (y < 0.62 ? 1 : min(abs(x) - 0.02, hypot(abs(x) - 0.3, z + 0.1) - 0.1, hypot(abs(x) - 0.24, z + 0.48) - 0.08)), '#4d6413'), elip([0, 0.5, -0.2], [0.44, 0.3, 0.54], '#d7e88a')), h: 0.042 }, { osso: 1, f: une(0.06, elip([0, 0.72, 0.4], [0.36, 0.31, 0.27], '#bdd94a'), par(ponta([0.18, 0.96, 0.34], [0.3, 1.24, 0.3], 0.08, PRETO))), h: 0.038 },
    { osso: 1, f: une(0.02, par(cobra([[0.2, 0.62, 0.58, 0.11], [0.46, 0.66, 0.78, 0.115], [0.48, 0.68, 1.06, 0.1], [0.24, 0.7, 1.24, 0.06]], PAU, 0.03)), varios(3, (i) => par(ponta([0.4 - i * 0.04, 0.68, 0.84 + i * 0.13], [0.24 - i * 0.02, 0.69, 0.88 + i * 0.12], 0.05, PAU2)))), h: 0.034 }, { osso: 1, f: aro([0, 0.64, 0.68], 0.12, 0.034, '#dfe6ee', 0), h: 0.026 },
    { osso: 1, f: une(0.01, elip([0, 0.54, 0.62], [0.12, 0.05, 0.04], '#5c1226'), par(ponta([0.06, 0.57, 0.645], [0.06, 0.49, 0.655], 0.026, OSSO))), h: 0.018 },
    ...membros(4, asaInseto([0.2, 1.02, -0.1], 1.08, 0.26, 0.05, 0.3), 0.03), ...membros(2, une(0.01, varios(3, (i) => cobra([[0.28, 0.36, 0.12 - i * 0.3, 0.05], [0.56, 0.26, 0.16 - i * 0.36, 0.042], [0.56, 0.02, 0.22 - i * 0.4, 0.03]], '#5d7716'))), 0.028)],
  olhos: olhosInseto(0.83, 0.55, 0.13, 0.2, 0.4),
});

// ---------- Moenda: tatu de mó ----------
const TATU = '#a08872', TATU2 = '#7f6a58', MO = '#b8ad98', MO2 = '#7d7263', ACO = '#c6d0d8';
// Pedra de moinho de lado (eixo x) com sulcos e um furo no meio.
const mo = (c, R, esp, eixo = 'x') => { const [i, j] = eixo === 'x' ? [1, 2] : [0, 1], k = eixo === 'x' ? 0 : 2; const f = eixo === 'x' ? gira(balde(c, esp, R, R, 0.05, MO), c, [0, 0, PI / 2]) : gira(balde(c, esp, R, R, 0.05, MO), c, [PI / 2, 0, 0]);
  const sulco = (x, y, z) => { const p = [x, y, z], a = atan2(p[i] - c[i], p[j] - c[j]), r = hypot(p[i] - c[i], p[j] - c[j]); return r > R * 0.3 && r < R * 0.88 && abs(p[k] - c[k]) > esp * 0.75 ? abs(sin(a * 4 + r * 1.6)) * r - 0.05 : 1; };
  return pinta(pinta(enruga(f, (x, y, z) => { const p = [x, y, z], a = atan2(p[i] - c[i], p[j] - c[j]), r = hypot(p[i] - c[i], p[j] - c[j]); return r > R * 0.34 ? 0.022 * max(0, 1 - abs(sin(a * 4 + r * 1.6)) * 5) : 0; }, 0.03), sulco, MO2), (x, y, z) => { const p = [x, y, z]; return abs(p[k] - c[k]) < esp * 0.8 ? 1 : hypot(p[i] - c[i], p[j] - c[j]) - R * 0.2; }, '#4a3d33'); };
const cabecaTatu = (y, z, s, bravo = 0) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.08, pinta(elip([0, 0, 0], [0.25, 0.22, 0.26], TATU), (x, a) => (a < 0.1 ? 1 : abs(x) - 0.045), TATU2), tubo([0, -0.05, 0.16], [0, -0.09, 0.42], 0.15, 0.085, '#c8b09a'))), h: 0.032 }, { osso: 1, f: q(elip([0, -0.055, 0.5], [0.06, 0.05, 0.045], PRETO)), h: 0.02 },
  { osso: 1, f: q(une(0.03, par(gira(pinta(elip([0.16, 0.26, -0.08], [0.075, 0.15, 0.045], TATU), (x, a, b) => (b < -0.07 ? 1 : hypot((x - 0.16) * 1.6, a - 0.25) - 0.085), '#e8a99a'), [0.14, 0.16, -0.08], [0, 0, -0.3])))), h: 0.026 },
  ...(bravo ? [{ osso: 1, f: q(une(0.004, elip([0, -0.15, 0.36], [0.07, 0.012, 0.09], PRETO))), h: 0.018 }] : [])]; };
const olhosTatu = (y, z, s, ang) => doisOlhos(0.125 * s, y + 0.055 * s, z + 0.195 * s, 0.085 * s, '#7a4a22', { osso: 1, palpebra: TATU2, fecha: 0.55 - ang * 0.5, ang, giro: [0, 0.2] });
const patasTatu = (x, z0, z1, y, r) => [...membros(2, une(0.05, tubo([x, y, z0], [x, r * 0.7, z0], r, r * 0.95, TATU2), elip([x, r * 0.5, z0 + 0.05], [r, r * 0.55, r * 1.2], TATU2), garras(x, 0.05, z0 + r, 0.8)), 0.034), ...membros(4, une(0.05, tubo([x, y, z1], [x, r * 0.7, z1], r, r * 0.95, TATU), elip([x, r * 0.5, z1 + 0.05], [r, r * 0.55, r * 1.2], TATU), garras(x, 0.05, z1 + r, 0.8)), 0.034)];
const moenda0 = () => ({
  ossos: [[0, 0, 0], [0, 0.42, 0.3], [-0.2, 0.26, -0.2], [0.2, 0.26, -0.2], [-0.2, 0.26, 0.2], [0.2, 0.26, 0.2], [0, 0.3, -0.4]], jeito: { anda: 'quatro', golpe: 'bote', peso: 1.4 },
  pecas: [{ f: elip([0, 0.4, 0], [0.32, 0.26, 0.42], TATU) }, { f: mo([0, 0.58, -0.1], 0.46, 0.2), h: 0.034 }, { f: une(0.01, par(gira(aro([0.2, 0.58, -0.1], 0.4, 0.03, '#d9a441', 0), [0, 0, 0], [0, 0, 0]))), h: 0.028 }, ...cabecaTatu(0.52, 0.48, 1), { osso: 6, f: cobra([[0, 0.3, -0.42, 0.1], [0, 0.16, -0.66, 0.075], [0, 0.12, -0.92, 0.03]], TATU2, 0.04), h: 0.034 }, ...patasTatu(0.22, -0.22, 0.24, 0.26, 0.12)],
  olhos: olhosTatu(0.52, 0.48, 1, 0.1),
});
const moenda1 = () => ({
  // De pé, com a pedra nas costas e uma mó menor na ponta do rabo.
  ossos: [[0, 0, 0], [0, 1.06, 0.1], [-0.22, 0.36, 0], [0.22, 0.36, 0], [-0.38, 0.92, 0.08], [0.38, 0.92, 0.08], [0, 0.3, -0.4]], jeito: { anda: 'bipede', golpe: 'braco', peso: 1.9 },
  pecas: [{ f: une(0.1, pinta(elip([0, 0.66, 0.06], [0.42, 0.48, 0.34], TATU), (x, y, z) => (z < 0.16 ? 1 : hypot(x, (y - 0.62) * 0.75) - 0.28), '#d9c4ac'), tubo([0, 1, 0.06], [0, 1.16, 0.12], 0.2, 0.18, TATU)) }, { f: mo([0, 0.92, -0.32], 0.7, 0.15, 'z'), h: 0.04 }, { f: gira(aro([0, 0.92, -0.32], 0.7, 0.05, '#d9a441', 2), [0, 0.92, -0.32], [0, 0, 0]), h: 0.034 }, ...cabecaTatu(1.36, 0.2, 1.12, 1),
    { osso: 6, f: cobra([[0, 0.3, -0.34, 0.13], [0.2, 0.16, -0.62, 0.1], [0.46, 0.16, -0.7, 0.07]], TATU2, 0.04), h: 0.036 }, { osso: 6, f: mo([0.6, 0.27, -0.7], 0.25, 0.1, 'z'), h: 0.034 },
    ...membros(2, une(0.07, tubo([0.22, 0.36, 0.02], [0.25, 0.12, 0.06], 0.17, 0.15, TATU2), elip([0.26, 0.08, 0.14], [0.15, 0.08, 0.2], TATU2), garras(0.26, 0.05, 0.3, 0.9))), ...membros(4, une(0.05, tubo([0.38, 0.92, 0.1], [0.54, 0.66, 0.26], 0.12, 0.12, TATU), garras(0.55, 0.6, 0.34, 1.6)), 0.036)],
  olhos: olhosTatu(1.36, 0.2, 1.12, 0.26),
});
const moenda2 = () => {
  const domo = corta(pinta(pinta(enruga(elip([0, 0.72, -0.2], [0.74, 0.74, 0.86], MO), (x, y, z) => 0.026 * max(0, 1 - abs(sin(atan2(x, z + 0.2) * 5)) * 4) + 0.02 * max(0, 1 - abs(y - 1.02) * 22), 0.05), (x, y, z) => min(abs(sin(atan2(x, z + 0.2) * 5)) * 0.7 * hypot(x, z + 0.2) - 0.045, abs(y - 1.02) - 0.03), MO2), (x, y, z) => (abs(x) < 0.4 ? 1 : hypot(y - 0.86, z + 0.2) - 0.12), '#4a3d33'), (x, y) => 0.46 - y);
  // Crista de engrenagem de aço.
  const crista = varios(7, (i) => { const a = -0.95 + i * 0.3, z = -0.2 + sin(a) * 0.86 * -1, y = 0.72 + cos(a) * 0.74; return gira(caixa([0, y + 0.05, z], [0.085, 0.13, 0.1], 0.025, ACO), [0, y, z], [-a, 0, 0]); });
  return {
    ossos: [[0, 0, 0], [0, 0.66, 0.5], [-0.4, 0.4, -0.55], [0.4, 0.4, -0.55], [-0.4, 0.42, 0.3], [0.4, 0.42, 0.3], [0, 0.5, -0.9]], jeito: { anda: 'quatro', golpe: 'bote', peso: 2.6 }, tam: 1.04,
    pecas: [{ f: elip([0, 0.52, -0.14], [0.6, 0.34, 0.86], TATU), h: 0.046 }, { f: domo, h: 0.042 }, { f: une(0.02, crista, par(gira(aro([0.66, 0.86, -0.2], 0.2, 0.045, '#d9a441', 0), [0.66, 0.86, -0.2], [0, 0, 0.3]))), h: 0.034 }, { f: aro([0, 0.5, -0.16], 0.78, 0.05, '#d9a441'), h: 0.04 }, ...cabecaTatu(0.74, 0.86, 1.45, 1),
      { osso: 1, f: une(0.02, par(ponta([0.22, 0.98, 0.94], [0.44, 1.36, 1.16], 0.1, ACO)), ponta([0, 0.8, 1.38], [0, 1.16, 1.56], 0.09, ACO)), h: 0.034 }, { osso: 6, f: cobra([[0, 0.46, -0.9, 0.17], [0, 0.3, -1.2, 0.13], [0, 0.34, -1.44, 0.1]], TATU2, 0.04) }, { osso: 6, f: une(0.02, esf([0, 0.4, -1.56], 0.2, ACO), varios(8, (i) => { const a = (i / 8) * PI * 2; return ponta([cos(a) * 0.16, 0.4 + sin(a) * 0.16, -1.56], [cos(a) * 0.34, 0.4 + sin(a) * 0.34, -1.56], 0.065, ACO); })), h: 0.034 }, ...patasTatu(0.42, -0.58, 0.4, 0.42, 0.2)],
    olhos: olhosTatu(0.74, 0.86, 1.45, 0.4),
  };
};

// ---------- Bigorno: boi de bigorna ----------
const BOI = '#74839a', BOI2 = '#56647a', FERRO = '#c3ccd8', FERRO2 = '#8f9bac', CHIFRE = '#fdf3dc';
const bigorna = (y, z, s, faixa = 0) => { const q = (f) => poe(f, [0, y, z], s); return [{ osso: 1, f: q(une(0.05, caixa([0, 0.02, 0], [0.24, 0.07, 0.17], 0.03, FERRO2), caixa([0, 0.11, 0], [0.17, 0.08, 0.12], 0.03, FERRO2), caixa([0, 0.25, 0], [0.4, 0.1, 0.18], 0.035, FERRO), par(tubo([0.36, 0.26, 0], [0.72, 0.4, 0], 0.1, 0.02, FERRO)))), h: 0.034 * max(1, s * 0.9) }, ...(faixa ? [{ osso: 1, f: q(caixa([0, 0.345, 0], [0.33, 0.02, 0.12], 0.02, '#ff8a2b')), h: 0.028, brilho: 0.3 }] : [])]; };
const cabecaBoi = (y, z, s, argola = 0) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.08, pinta(elip([0, 0, 0], [0.34, 0.31, 0.3], BOI), (x, a, b) => (b < 0 || a < 0.06 ? 1 : abs(abs(x) - 0.09) - 0.02), BOI2), par(gira(pinta(elip([0.43, 0.04, -0.04], [0.16, 0.085, 0.06], BOI), (x, a, b) => (b < -0.02 ? 1 : hypot((abs(x) - 0.43) * 0.6, a - 0.03) - 0.055), '#e9b3a6'), [0.32, 0.06, -0.04], [0, 0, -0.25])))), h: 0.036 * max(1, s * 0.9) },
  { osso: 1, f: q(une(0.05, elip([0, -0.15, 0.24], [0.24, 0.15, 0.14], '#e2bca4'))), h: 0.034 }, { osso: 1, f: q(une(0.004, par(elip([0.09, -0.12, 0.375], [0.035, 0.028, 0.02], PRETO)), elip([0, -0.225, 0.345], [0.08, 0.012, 0.03], PRETO))), h: 0.018 },
  ...(argola ? [{ osso: 1, f: q(aro([0, -0.2, 0.4], 0.075, 0.022, '#ffcf33', 2)), h: 0.02 }] : [])]; };
const olhosBoi = (y, z, s, ang, iris) => doisOlhos(0.155 * s, y + 0.06 * s, z + 0.235 * s, 0.095 * s, iris, { osso: 1, palpebra: BOI2, fecha: 0.58 - ang * 0.5, ang });
const martelo = (x, y, z, s, cor) => [{ osso: 5, f: une(0.01, tubo([x, y, z], [x + 0.16 * s, y + 0.66 * s, z], 0.045 * s, 0.05 * s, '#b5763d')), h: 0.03 }, { osso: 5, f: gira(une(0.02, caixa([x + 0.17 * s, y + 0.72 * s, z], [0.21 * s, 0.12 * s, 0.12 * s], 0.03 * s, cor), caixa([x - 0.03 * s, y + 0.72 * s, z], [0.04 * s, 0.135 * s, 0.135 * s], 0.02 * s, cor)), [x + 0.16 * s, y + 0.66 * s, z], [0, 0, -0.24]), h: 0.032 }];
const cascos = (x, z0, z1, r, y) => [...membros(2, une(0.04, tubo([x, y, z0], [x, r, z0 + 0.04], r * 1.05, r, BOI2), balde([x, r * 0.5, z0 + 0.06], r * 0.5, r * 1.12, r, 0.03, '#33394a')), 0.036)];
const bigorno0 = () => ({
  ossos: [[0, 0, 0], [0, 0.66, 0.1], null, null, [-0.3, 0.4, 0.2], [0.44, 0.56, 0.06], [-0.3, 0.3, -0.3]], jeito: { anda: 'bipede', golpe: 'martelo' },
  pecas: [{ f: une(0.1, elip([0, 0.36, -0.08], [0.46, 0.34, 0.44], BOI), elip([0, 0.34, 0.2], [0.26, 0.24, 0.14], '#a9b6c8')) }, ...cabecaBoi(0.76, 0.16, 1), ...bigorna(1.02, 0.08, 0.95), ...martelo(0.52, 0.5, 0.1, 0.85, FERRO2),
    { osso: 5, f: une(0.05, tubo([0.4, 0.54, 0.06], [0.54, 0.52, 0.16], 0.1, 0.1, BOI2)), h: 0.034 }, { osso: 4, f: une(0.05, tubo([-0.34, 0.5, 0.1], [-0.36, 0.16, 0.26], 0.11, 0.11, BOI2), balde([-0.36, 0.07, 0.28], 0.065, 0.125, 0.11, 0.03, '#33394a')), h: 0.034 }, ...membros(2, une(0.05, elip([0.26, 0.12, 0.3], [0.13, 0.12, 0.2], BOI2), gira(balde([0.26, 0.13, 0.5], 0.05, 0.12, 0.11, 0.03, '#33394a'), [0.26, 0.13, 0.5], [PI / 2, 0, 0])), 0.034),
    { osso: 6, f: une(0.03, cobra([[-0.36, 0.24, -0.36, 0.05], [-0.6, 0.34, -0.4, 0.04], [-0.66, 0.58, -0.36, 0.035]], BOI2, 0.02), elip([-0.66, 0.66, -0.36], [0.07, 0.1, 0.07], PRETO)), h: 0.03 }],
  olhos: olhosBoi(0.76, 0.16, 1, 0.06, '#2f7be0'),
});
const bigorno1 = () => ({
  ossos: [[0, 0, 0], [0, 1.06, 0.1], [-0.3, 0.4, 0], [0.3, 0.4, 0], [-0.52, 0.92, 0.06], [0.58, 0.94, 0.06], [-0.4, 0.4, -0.4]], jeito: { anda: 'bipede', golpe: 'martelo', peso: 1.5 },
  pecas: [{ f: une(0.12, elip([0, 0.6, -0.04], [0.56, 0.5, 0.44], BOI), elip([0, 0.92, -0.04], [0.56, 0.28, 0.38], BOI), elip([0, 0.52, 0.28], [0.34, 0.34, 0.16], '#a9b6c8')), h: 0.044 }, ...cabecaBoi(1.2, 0.24, 1.12, 1), ...bigorna(1.48, 0.12, 1.42, 1), ...martelo(0.8, 0.7, 0.28, 1.2, FERRO2),
    { osso: 5, f: une(0.05, tubo([0.56, 0.96, 0.04], [0.8, 0.76, 0.24], 0.15, 0.13, BOI2), esf([0.82, 0.76, 0.28], 0.14, '#33394a')), h: 0.036 }, { osso: 4, f: une(0.05, tubo([-0.56, 0.96, 0.04], [-0.72, 0.6, 0.18], 0.15, 0.13, BOI2), balde([-0.73, 0.5, 0.2], 0.08, 0.15, 0.13, 0.03, '#33394a')), h: 0.036 }, ...cascos(0.3, 0, 0, 0.17, 0.36),
    { osso: 6, f: une(0.03, cobra([[-0.4, 0.36, -0.4, 0.06], [-0.74, 0.5, -0.46, 0.05], [-0.8, 0.86, -0.4, 0.042]], BOI2, 0.02), elip([-0.8, 0.96, -0.4], [0.09, 0.13, 0.09], PRETO)), h: 0.032 }],
  olhos: olhosBoi(1.2, 0.24, 1.12, 0.24, '#e0861a'),
});
const bigorno2 = () => {
  const forja = [{ f: une(0.04, corta(aro([0, 0.62, 0.52], 0.3, 0.08, FERRO, 2), (x, y) => 0.42 - y), caixa([0, 0.4, 0.52], [0.4, 0.06, 0.1], 0.03, FERRO2)), h: 0.036 }, { f: elip([0, 0.6, 0.48], [0.29, 0.28, 0.08], '#4a1218'), h: 0.036 }, { f: une(0.04, varios(5, (i) => tubo([-0.18 + i * 0.09, 0.44, 0.54], [-0.17 + i * 0.085, 0.62 + (i % 2) * 0.13, 0.55], 0.07, 0.016, i % 2 ? '#ff7a1e' : '#ff5a1c')), elip([0, 0.47, 0.57], [0.15, 0.07, 0.04], '#ffd23f')), h: 0.028, brilho: 0.5 }];
  return {
    ossos: [[0, 0, 0], [0, 1.28, 0.14], [-0.4, 0.4, 0], [0.4, 0.4, 0], [-0.76, 1.1, 0.06], [0.82, 1.12, 0.06], null], jeito: { anda: 'bipede', golpe: 'martelo', peso: 2.2 }, tam: 1.05,
    pecas: [{ f: une(0.14, elip([0, 0.72, -0.04], [0.72, 0.6, 0.54], BOI), elip([0, 1.1, -0.06], [0.74, 0.32, 0.44], BOI)), h: 0.05 }, ...forja, ...cabecaBoi(1.42, 0.34, 1.3, 1), ...bigorna(1.74, 0.2, 1.95, 1), ...martelo(1.1, 0.86, 0.36, 1.6, '#ffc93a'),
      // Ombreiras de ferro com rebites.
      { f: une(0.02, par(gira(corta(elip([0.7, 1.24, -0.04], [0.38, 0.32, 0.4], FERRO), (x, y) => 1.16 - y), [0.7, 1.24, -0.04], [0, 0, -0.4])), par(esf([0.72, 1.3, 0.34], 0.05, '#ffcf33')), par(esf([0.98, 1.2, 0.24], 0.05, '#ffcf33')), par(ponta([0.78, 1.5, -0.04], [0.92, 1.76, -0.04], 0.1, FERRO2))), h: 0.042 },
      { osso: 5, f: une(0.05, tubo([0.8, 1.12, 0.04], [1.1, 0.92, 0.3], 0.2, 0.17, BOI2), esf([1.12, 0.92, 0.36], 0.18, '#33394a')), h: 0.042 }, { osso: 4, f: une(0.05, tubo([-0.8, 1.12, 0.04], [-1, 0.68, 0.24], 0.2, 0.18, BOI2), balde([-1.01, 0.54, 0.26], 0.11, 0.2, 0.18, 0.03, '#33394a')), h: 0.042 }, ...cascos(0.42, 0, 0, 0.22, 0.4)],
    olhos: olhosBoi(1.42, 0.34, 1.3, 0.38, '#ff8a1e'),
  };
};

export const MOLDES_B = { meiucha: [meiucha0, meiucha1, meiucha2], fiozo: [fiozo0, fiozo1, fiozo2], prendelas: [prendelas0, prendelas1, prendelas2], moenda: [moenda0, moenda1, moenda2], bigorno: [bigorno0, bigorno1, bigorno2] };
