// Bichos de massinha, terceira parte: Pipaço, Cavuco, Almofara, Gambule, Abajuru, Guardrago e Gatuno.
import { esf, elip, tubo, cobra, caixa, balde, aro, ponta, lona, gira, poe, espelho, par, pinta, enruga, corta, une } from './massa.js';
import { PRETO, OSSO, doisOlhos, membros, varios, garras, chama, acha } from './moldes-a.js';
const { sin, cos, abs, hypot, max, min, PI, atan2 } = Math;

// ---------- Pipaço: pássaro de pipa ----------
const AZUL = '#3f74e8', AZUL2 = '#dbe8ff', AMA = '#ffc93a', VERM = '#f2545b', BICO = '#ff9a2b';
const laco = (x, y, z, s, cor) => une(0.01, lona([x, y, z], [x - 0.16 * s, y + 0.09 * s, z], [x - 0.15 * s, y - 0.09 * s, z], 0.02, cor), lona([x, y, z], [x + 0.16 * s, y + 0.09 * s, z], [x + 0.15 * s, y - 0.09 * s, z], 0.02, cor), esf([x, y, z], 0.035 * s, cor));
const rabiola = (pts, s = 1) => une(0.005, cobra(pts.map((p) => [...p, 0.018]), '#fff3dc', 0.005), pts.slice(1).map((p, i) => laco(...p, s, i % 2 ? AMA : VERM)));
const olhosPipa = (x, y, z, r, ang, pele) => doisOlhos(x, y, z, r, '#e8820f', { osso: 1, palpebra: pele, fecha: 0.55 - ang * 0.5, ang });
// Asa de papel: gomos de cores alternadas esticados em varetas.
const asaPapel = (o, pts, cores, esp = 0.022) => [une(0.004, pts.slice(1).map((p, i) => lona(o, pts[i], p, esp, cores[i % cores.length]))), une(0.004, pts.map((p) => tubo(o, p, 0.028, 0.02, '#b5763d')))];
const pipaco0 = () => {
  // Losango de papel em quatro cores, com rosto.
  const L = 0.46, A = 0.62, n = hypot(L, A), papel = { d: (x, y, z) => hypot(max(0, (abs(x) * A + abs(y - 0.78) * L - L * A) / n), max(0, abs(z) - 0.03 - 0.12 * max(0, 1 - hypot(x, y - 0.82) * 1.7))) + min(0, max((abs(x) * A + abs(y - 0.78) * L - L * A) / n, abs(z) - 0.03 - 0.12 * max(0, 1 - hypot(x, y - 0.82) * 1.7))) - 0.035, cor: () => [0, 0, 0], min: [-0.55, 0.1, -0.22], max: [0.55, 1.46, 0.22] };
  const f = pinta(pinta(pinta(papel, () => -1, AZUL), (x, y) => (x > 0) === (y > 0.82) ? 1 : -1, AMA), (x, y, z) => min(abs(x), abs(y - 0.82)) - 0.022, '#2b4fae');
  return {
    ossos: [[0, 0, 0], [0, 0.82, 0], null, null, [-0.4, 0.8, 0], [0.4, 0.8, 0], [0, 0.18, 0]], jeito: { anda: 'voa', golpe: 'bote', asa: 9, bate: 0.35 },
    pecas: [{ osso: 1, f, h: 0.03 }, { osso: 1, f: une(0.03, ponta([0, 0.76, 0.14], [0, 0.71, 0.4], 0.1, BICO), elip([0, 0.7, 0.18], [0.075, 0.04, 0.1], '#e87f16')), h: 0.024 }, { osso: 1, f: une(0.03, tubo([0.05, 1.5, 0], [0, 1.4, 0], 0.06, 0.03, VERM), tubo([-0.05, 1.5, 0], [0, 1.4, 0], 0.06, 0.03, VERM)), h: 0.024 },
      ...membros(4, une(0.004, lona([0.38, 0.86, 0], [0.86, 1.06, -0.06], [0.74, 0.76, -0.04], 0.024, AMA), lona([0.38, 0.84, 0], [0.74, 0.76, -0.04], [0.62, 0.56, -0.02], 0.024, VERM)), 0.026), { osso: 6, f: rabiola([[0, 0.2, 0], [0.12, -0.06, -0.08], [-0.02, -0.28, -0.14], [0.12, -0.48, -0.2]], 0.9), h: 0.022 }],
    olhos: olhosPipa(0.15, 0.94, 0.09, 0.115, 0.1, '#ffd766'),
  };
};
const cabecaPassaro = (y, z, s, coroa) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(pinta(elip([0, 0, 0], [0.27, 0.26, 0.26], AZUL), (x, a, b) => (b < 0.05 ? 1 : hypot(x * 0.8, a + 0.15) - 0.14), AZUL2)), h: 0.034 }, { osso: 1, f: q(une(0.04, cobra([[0, -0.02, 0.2, 0.12], [0, -0.03, 0.4, 0.09], [0, -0.13, 0.52, 0.03]], BICO, 0.02), elip([0, -0.12, 0.26], [0.085, 0.035, 0.14], '#e87f16'))), h: 0.026 },
  { osso: 1, f: q(coroa ? une(0.02, aro([0, 0.2, -0.02], 0.17, 0.035, AMA), varios(6, (i) => { const a = (i / 6) * PI * 2 + 0.5; return [ponta([cos(a) * 0.17, 0.22, sin(a) * 0.17 - 0.02], [cos(a) * 0.22, 0.46, sin(a) * 0.2 - 0.02], 0.06, AMA), esf([cos(a) * 0.22, 0.47, sin(a) * 0.2 - 0.02], 0.032, VERM)]; })) : une(0.02, varios(3, (i) => lona([0, 0.18, 0.02 - i * 0.06], [0, 0.46 - i * 0.06, -0.12 - i * 0.12], [0, 0.2, -0.16 - i * 0.05], 0.03, i % 2 ? AMA : VERM)))), h: 0.026 }]; };
const pesPassaro = (y) => membros(2, une(0.01, tubo([0.12, y, 0], [0.13, y - 0.26, 0.04], 0.03, 0.026, BICO), [-1, 0, 1].map((d) => ponta([0.13, y - 0.26, 0.04], [0.13 + d * 0.07, y - 0.31, 0.16], 0.026, BICO))), 0.022);
const pipaco1 = () => ({
  ossos: [[0, 0, 0], [0, 0.92, 0.2], [-0.12, 0.5, 0], [0.12, 0.5, 0], [-0.24, 0.84, 0], [0.24, 0.84, 0], [0, 0.6, -0.4]], jeito: { anda: 'voa', golpe: 'bote', asa: 8.5, bate: 0.5 },
  pecas: [{ f: une(0.1, pinta(elip([0, 0.68, -0.08], [0.32, 0.31, 0.44], AZUL), (x, y, z) => y - 0.62 - z * 0.25 + abs(x) * 0.2, AZUL2), tubo([0, 0.8, 0.14], [0, 1, 0.22], 0.22, 0.2, AZUL)) }, ...cabecaPassaro(1.12, 0.26, 1, 0), ...pesPassaro(0.46),
    ...membros(4, une(0.002, asaPapel([0.22, 0.84, 0.06], [[1.08, 1.2, 0.02], [1.2, 0.86, -0.24], [0.94, 0.66, -0.42], [0.3, 0.74, -0.34]], [AMA, VERM, AMA])), 0.026),
    { osso: 6, f: une(0.004, lona([0, 0.66, -0.4], [-0.26, 0.7, -0.86], [0.02, 0.72, -0.94], 0.026, VERM), lona([0, 0.66, -0.4], [0.02, 0.72, -0.94], [0.28, 0.7, -0.86], 0.026, AMA)), h: 0.026 }, { osso: 6, f: une(0.002, rabiola([[-0.12, 0.7, -0.88], [-0.26, 0.5, -1.04], [-0.18, 0.26, -1.12]], 0.9), rabiola([[0.14, 0.7, -0.88], [0.24, 0.48, -1.04], [0.34, 0.24, -1.1]], 0.9)), h: 0.022 }],
  olhos: olhosPipa(0.125, 1.17, 0.445, 0.095, 0.22, '#2f5cc4'),
});
const pipaco2 = () => ({
  ossos: [[0, 0, 0], [0, 1.26, 0.2], [-0.14, 0.62, 0], [0.14, 0.62, 0], [-0.32, 1.14, 0], [0.32, 1.14, 0], [0, 0.6, -0.4]], jeito: { anda: 'voa', golpe: 'bote', asa: 7, bate: 0.42, peso: 1.4 }, tam: 1.08,
  pecas: [{ f: une(0.12, pinta(elip([0, 0.92, -0.04], [0.4, 0.46, 0.38], AZUL), (x, y, z) => (z < 0.1 ? 1 : abs(x) * 0.9 + abs(y - 0.94) * 0.66 - 0.23), '#eaf2ff'), tubo([0, 1.16, 0.08], [0, 1.42, 0.16], 0.27, 0.23, AZUL)) }, ...cabecaPassaro(1.56, 0.22, 1.22, 1), ...pesPassaro(0.56),
    { f: une(0.004, tubo([0, 0.62, 0.34], [0, 1.24, 0.32], 0.018, 0.018, '#7fa4f5'), tubo([-0.22, 0.94, 0.3], [0.22, 0.94, 0.3], 0.018, 0.018, '#7fa4f5')), h: 0.022 },
    ...membros(4, une(0.002, asaPapel([0.3, 1.14, 0.06], [[0.94, 1.94, 0.04], [1.46, 1.66, -0.08], [1.62, 1.16, -0.2], [1.3, 0.76, -0.32], [0.5, 0.84, -0.3]], [VERM, AMA, AZUL, AMA], 0.026)), 0.03),
    { osso: 6, f: une(0.004, varios(4, (i) => lona([0, 0.7, -0.26], [-0.44 + i * 0.22, 0.44, -0.94], [-0.22 + i * 0.22, 0.42, -0.98], 0.028, [VERM, AMA, AZUL, VERM][i]))), h: 0.03 }, { osso: 6, f: une(0.002, [-1, 0, 1].map((d) => rabiola([[d * 0.3, 0.44, -0.94], [d * 0.42 + 0.06, 0.2, -1.08], [d * 0.4 - 0.04, -0.06, -1.14], [d * 0.5, -0.26, -1.22]], 1.05))), h: 0.024 }],
  olhos: olhosPipa(0.152, 1.62, 0.445, 0.115, 0.36, '#2f5cc4'),
});

// ---------- Cavuco: toupeira de pá ----------
const TERRA = '#8a5a3a', TERRA2 = '#6d442b', ROSA = '#f0a58f', METAL = '#c9d3dc', METAL2 = '#97a5b3';
// Pá: lâmina curva com ponta e nervura no meio.
const pa = (a, b, larg) => { const u = b.map((v, i) => v - a[i]), n = hypot(...u), c = a.map((v, i) => v + u[i] * 0.5), rx = -Math.asin(u[1] / n), ry = atan2(u[0], u[2]); return gira(pinta(une(0.03, elip([c[0], c[1], c[2] - n * 0.08], [larg, 0.062, n * 0.42], METAL), tubo([c[0], c[1], c[2] - n * 0.4], [c[0], c[1] + 0.005, c[2] + n * 0.5], larg * 0.55, 0.02, METAL)), (x) => abs(x - c[0]) - 0.02, METAL2), c, [rx, ry, 0]); };
const cabecaToup = (y, z, s, o = {}) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.04, elip([0, -0.02, 0.24], [0.15, 0.12, 0.14], ROSA), par(esf([0.27, 0.2, -0.06], 0.075, TERRA2)))), h: 0.03 }, { osso: 1, f: q(pa([0, 0.02, 0.28], [0, -0.06, 0.78], 0.15)), h: 0.028 },
  ...(o.dente ? [{ osso: 1, f: q(une(0.004, elip([0, -0.17, 0.26], [0.11, 0.04, 0.05], '#5c1226'), par(ponta([0.05, -0.145, 0.3], [0.05, -0.225, 0.31], 0.028, OSSO)))), h: 0.018 }] : [])]; };
const capacete = (y, z, s) => [{ osso: 1, f: poe(une(0.03, corta(elip([0, 0, 0], [0.36, 0.3, 0.36], '#ffc21f'), (x, a) => -a), elip([0, 0.0, 0.06], [0.42, 0.04, 0.44], '#f0a91a'), tubo([0, 0.27, -0.24], [0, 0.29, 0.2], 0.045, 0.045, '#f0a91a')), [0, y, z], s), h: 0.034 }, { osso: 1, f: poe(gira(balde([0, 0.17, 0.33], 0.05, 0.11, 0.13, 0.02, '#5b6470'), [0, 0.17, 0.33], [PI / 2 - 0.2, 0, 0]), [0, y, z], s), h: 0.026 }, { osso: 1, f: poe(elip([0, 0.165, 0.375], [0.1, 0.1, 0.04], '#fff8cf'), [0, y, z], s), h: 0.026, brilho: 0.45 }];
const olhosToup = (y, z, s, ang) => doisOlhos(0.14 * s, y + 0.1 * s, z + 0.24 * s, 0.09 * s, '#e0912a', { osso: 1, palpebra: TERRA2, fecha: 0.5 - ang * 0.4, ang });
const pelagem = (x, y, z) => 0.012 * sin(x * 40 + y * 9) * sin(y * 24 + z * 16);
const cavuco0 = () => ({
  ossos: [[0, 0, 0], [0, 0.5, 0.1], [-0.18, 0.12, 0], [0.18, 0.12, 0], [-0.34, 0.36, 0.2], [0.34, 0.36, 0.2], [0, 0.2, -0.4]], jeito: { anda: 'bipede', golpe: 'braco' },
  pecas: [{ osso: 1, f: enruga(une(0.1, elip([0, 0.46, -0.02], [0.44, 0.42, 0.42], TERRA), elip([0, 0.32, 0.22], [0.26, 0.22, 0.18], '#c99a72')), pelagem), h: 0.034 }, ...cabecaToup(0.56, 0.16, 1), { osso: 6, f: cobra([[0, 0.2, -0.38, 0.06], [-0.16, 0.12, -0.56, 0.045], [-0.3, 0.22, -0.64, 0.03]], ROSA, 0.02), h: 0.028 },
    ...membros(2, une(0.03, elip([0.19, 0.06, 0.14], [0.12, 0.06, 0.18], ROSA)), 0.028), ...membros(4, une(0.03, elip([0.4, 0.3, 0.3], [0.12, 0.13, 0.08], ROSA), garras(0.42, 0.24, 0.36, 1)), 0.028)],
  olhos: olhosToup(0.56, 0.16, 1, 0.08),
});
const cavuco1 = () => ({
  ossos: [[0, 0, 0], [0, 0.94, 0.08], [-0.22, 0.22, 0], [0.22, 0.22, 0], [-0.44, 0.82, 0.08], [0.44, 0.82, 0.08], null], jeito: { anda: 'bipede', golpe: 'braco', peso: 1.5 },
  pecas: [{ f: enruga(une(0.14, elip([0, 0.56, -0.02], [0.5, 0.5, 0.42], TERRA), elip([0, 1.04, 0.02], [0.4, 0.38, 0.36], TERRA), elip([0, 0.5, 0.26], [0.32, 0.34, 0.18], '#c99a72')), pelagem) }, ...cabecaToup(1.08, 0.12, 1.08, { dente: 1 }), ...capacete(1.28, 0.04, 1.06),
    ...membros(2, une(0.03, elip([0.24, 0.08, 0.14], [0.17, 0.08, 0.24], TERRA2), garras(0.24, 0.05, 0.34, 1))), ...membros(4, une(0.02, tubo([0.44, 0.82, 0.08], [0.64, 0.62, 0.24], 0.12, 0.1, TERRA), pa([0.64, 0.68, 0.18], [0.74, 0.2, 0.6], 0.2)), 0.034)],
  olhos: olhosToup(1.1, 0.12, 1.06, 0.24),
});
const cavuco2 = () => ({
  ossos: [[0, 0, 0], [0, 0.98, 0.34], [-0.36, 0.3, -0.3], [0.36, 0.3, -0.3], [-0.5, 0.76, 0.3], [0.5, 0.76, 0.3], null], jeito: { anda: 'bipede', golpe: 'braco', peso: 2.2 }, tam: 1.04,
  pecas: [{ f: enruga(une(0.16, elip([0, 0.76, -0.24], [0.66, 0.62, 0.74], TERRA), elip([0, 0.96, 0.24], [0.5, 0.46, 0.42], TERRA), elip([0, 0.56, 0.36], [0.4, 0.34, 0.24], '#c99a72')), pelagem), h: 0.046 }, ...cabecaToup(1.06, 0.44, 1.32, { dente: 1 }), ...capacete(1.34, 0.3, 1.26),
    // Lâminas de aço nas costas.
    { f: une(0.01, varios(5, (i) => { const a = -0.1 - i * 0.36, y = 0.76 + cos(a) * 0.6, z = -0.24 + sin(a) * 0.72; return [0, ...(i % 2 ? [] : [-1, 1])].map((l) => ponta([l * 0.28, y - abs(l) * 0.07, z], [l * 0.42, y + cos(a) * 0.42 - abs(l) * 0.1, z + sin(a) * 0.44 - 0.1], 0.12, i % 2 ? METAL2 : METAL)); })), h: 0.036 },
    ...membros(2, une(0.04, tubo([0.38, 0.32, -0.3], [0.42, 0.14, -0.2], 0.2, 0.17, TERRA2), elip([0.42, 0.09, -0.1], [0.2, 0.09, 0.27], TERRA2), garras(0.42, 0.06, 0.12, 1.2))), ...membros(4, une(0.03, tubo([0.5, 0.78, 0.26], [0.8, 0.6, 0.5], 0.19, 0.15, TERRA), pa([0.8, 0.68, 0.42], [0.92, 0.12, 0.98], 0.31)), 0.04)],
  olhos: olhosToup(1.1, 0.44, 1.26, 0.38),
});

// ---------- Almofara: capivara de almofada ----------
const CAPI = '#b9804a', CAPI2 = '#94613a', PANO = '#f7ead0', LISTRA = '#5fa8d8', FRANJA = '#ffcf5a';
const almofada = (c, m, cor, cor2, giro = [0, 0, 0], n = 7) => { const f = { d: (x, y, z) => { const a = abs(x - c[0]) / m[0], b = abs(z - c[2]) / m[2], alto = m[1] * (0.36 + 0.64 * max(0, 1 - a ** 3) * max(0, 1 - b ** 3)), q = hypot(max(0, abs(x - c[0]) - m[0] + 0.1), max(0, abs(z - c[2]) - m[2] + 0.1)); return max(abs(y - c[1]) - alto, q - 0.1) * 0.7 - 0.02; }, cor: () => [0, 0, 0], min: c.map((v, i) => v - m[i] - 0.05), max: c.map((v, i) => v + m[i] + 0.05) };
  const pano = pinta(pinta(f, () => -1, cor), (x) => (cor2 ? sin((x - c[0]) * n * PI / m[0] / 2) - 0.35 : 1), cor2 ?? cor), pontas = [-1, 1].flatMap((a) => [-1, 1].map((b) => une(0.02, esf([c[0] + a * m[0] * 0.97, c[1], c[2] + b * m[2] * 0.97], 0.055, FRANJA), ponta([c[0] + a * m[0], c[1], c[2] + b * m[2]], [c[0] + a * (m[0] + 0.12), c[1] - 0.05, c[2] + b * (m[2] + 0.1)], 0.06, FRANJA)))); return [pano, une(0.01, pontas)].map((g) => gira(g, c, giro)); };
const cabecaCapi = (y, z, s, o = {}) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.1, elip([0, 0.02, 0], [0.27, 0.24, 0.27], CAPI), pinta(caixa([0, -0.05, 0.22], [0.19, 0.16, 0.2], 0.12, CAPI), (x, a, b) => 0.3 - b, CAPI2), par(gira(elip([0.2, 0.25, -0.08], [0.07, 0.08, 0.05], CAPI2), [0.2, 0.25, -0.08], [0, 0, -0.4])))), h: 0.034 }, { osso: 1, f: q(une(0.004, par(elip([0.065, 0.045, 0.415], [0.03, 0.022, 0.02], PRETO)), elip([0, -0.095, 0.425], [0.085, 0.012, 0.03], PRETO), caixa([0, -0.13, 0.42], [0.036, 0.034, 0.012], 0.008, OSSO))), h: 0.016 },
  { osso: 1, f: q(par(elip([0.22, -0.06, 0.2], [0.045, 0.032, 0.05], '#e79a78'))[0]), h: 0.02 }, ...varios(o.laranjas ?? 1, (i) => ({ osso: 1, f: q(une(0.01, enruga(esf([i === 1 ? 0.02 : 0, 0.36 + i * 0.2, -0.02], 0.13 - i * 0.022, '#ff9a3c'), (a, b, c) => 0.004 * sin(a * 90) * sin(b * 90) * sin(c * 90)), ...(i === (o.laranjas ?? 1) - 1 ? [elip([0.05, 0.36 + i * 0.2 + 0.13 - i * 0.02, -0.02], [0.08, 0.02, 0.045], '#4fa84e')] : []))), h: 0.028 }))]; };
const olhosCapi = (y, z, s, f) => doisOlhos(0.17 * s, y + 0.1 * s, z + 0.205 * s, 0.075 * s, '#6b3f1f', { osso: 1, palpebra: CAPI2, fecha: f, giro: [0, 0.3] });
const patasCapi = (x, z0, z1, y, r) => [...membros(2, une(0.03, tubo([x, y, z0], [x, r * 0.8, z0], r, r * 0.9, CAPI2), elip([x, r * 0.5, z0 + 0.05], [r, r * 0.5, r * 1.2], CAPI2)), 0.03), ...membros(4, une(0.03, tubo([x, y, z1], [x, r * 0.8, z1], r, r * 0.9, CAPI2), elip([x, r * 0.5, z1 + 0.05], [r, r * 0.5, r * 1.2], CAPI2)), 0.03)];
const almofara0 = () => ({
  ossos: [[0, 0, 0], [0, 0.6, 0.3], [-0.24, 0.22, -0.2], [0.24, 0.22, -0.2], [-0.24, 0.22, 0.22], [0.24, 0.22, 0.22], null], jeito: { anda: 'fofo', golpe: 'bote', peso: 1.4 },
  pecas: [...almofada([0, 0.46, -0.06], [0.44, 0.32, 0.52], PANO, LISTRA).map((f) => ({ f, h: 0.03 })), ...cabecaCapi(0.74, 0.42, 1), ...patasCapi(0.24, -0.26, 0.24, 0.24, 0.1)], olhos: olhosCapi(0.74, 0.42, 1, 0.34),
});
const almofara1 = () => ({
  // Pilha de travesseiros nas costas e manta no pescoço.
  ossos: [[0, 0, 0], [0, 0.72, 0.36], [-0.3, 0.3, -0.3], [0.3, 0.3, -0.3], [-0.3, 0.3, 0.3], [0.3, 0.3, 0.3], null, null, null, [0, 0.8, -0.2]], jeito: { anda: 'fofo', golpe: 'bote', peso: 1.7, extra: 'balanco' },
  pecas: [{ f: une(0.1, elip([0, 0.54, -0.08], [0.46, 0.34, 0.6], CAPI), elip([0, 0.62, 0.3], [0.34, 0.3, 0.24], CAPI)) }, ...almofada([0, 0.88, -0.16], [0.52, 0.2, 0.46], PANO, LISTRA).map((f) => ({ osso: 9, f, h: 0.032 })), ...almofada([0.02, 1.2, -0.18], [0.42, 0.19, 0.38], '#ffb0a0', '#ff8674', [0.06, 0.5, 0.04]).map((f) => ({ osso: 9, f, h: 0.032 })),
    { f: enruga(aro([0, 0.74, 0.34], 0.27, 0.095, '#6fc9b4'), (x, y, z) => 0.01 * sin(atan2(x, z - 0.34) * 24)), h: 0.034 }, ...cabecaCapi(0.98, 0.5, 1.14), ...patasCapi(0.3, -0.38, 0.32, 0.32, 0.14)], olhos: olhosCapi(0.98, 0.5, 1.14, 0.28),
});
const almofara2 = () => {
  // Capivara-poltrona: encosto, braços, botões e pés de madeira.
  const EST = '#3f9d8a', EST2 = '#2f7f70', botoes = varios(6, (i) => { const x = -0.3 + (i % 3) * 0.3, y = 1.36 + Math.floor(i / 3) * 0.3; return [x, y, -0.27]; });
  return {
    ossos: [[0, 0, 0], [0, 0.96, 0.3], [-0.5, 0.2, -0.3], [0.5, 0.2, -0.3], [-0.5, 0.2, 0.4], [0.5, 0.2, 0.4], null], jeito: { anda: 'fofo', golpe: 'bote', peso: 2.4 }, tam: 1.06,
    pecas: [{ f: une(0.1, enruga(caixa([0, 1.16, -0.42], [0.6, 0.62, 0.17], 0.16, EST), (x, y, z) => { let m = 1; for (const b of botoes) m = min(m, hypot(x - b[0], y - b[1])); return z > -0.42 ? 0.05 * max(0, 1 - m * 7) : 0; }), par(caixa([0.62, 0.62, 0.0], [0.17, 0.32, 0.54], 0.15, EST)), caixa([0, 0.42, -0.04], [0.62, 0.22, 0.54], 0.1, EST2)), h: 0.046 }, { f: une(0.004, botoes.map((b) => esf([b[0], b[1], b[2] + 0.02], 0.045, FRANJA)), par(elip([0.62, 0.66, 0.535], [0.12, 0.2, 0.03], FRANJA))), h: 0.026 },
      ...almofada([0, 0.66, 0.06], [0.44, 0.17, 0.48], PANO, LISTRA).map((f) => ({ f, h: 0.036 })), { f: une(0.1, elip([0, 0.94, 0.02], [0.4, 0.36, 0.34], CAPI), par(tubo([0.32, 0.98, 0.1], [0.6, 0.98, 0.36], 0.13, 0.12, CAPI)), par(elip([0.24, 0.72, 0.46], [0.14, 0.13, 0.18], CAPI2))), h: 0.044 }, ...cabecaCapi(1.38, 0.24, 1.36, { laranjas: 3 }),
      ...membros(2, balde([0.5, 0.11, -0.34], 0.12, 0.07, 0.1, 0.02, '#8a5a34'), 0.034), ...membros(4, balde([0.5, 0.11, 0.38], 0.12, 0.07, 0.1, 0.02, '#8a5a34'), 0.034)],
    olhos: olhosCapi(1.38, 0.24, 1.36, 0.2),
  };
};

// ---------- Gambule: gambá de bule ----------
const CINZA = '#5d5470', LOUCA = '#f4eefc', VENENO = '#a65fd0', LOUCA2 = '#d7c6ea';
const cabecaGamba = (y, z, s, osso = 1) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso, f: q(une(0.07, pinta(elip([0, 0, 0], [0.31, 0.26, 0.27], CINZA), (x, a, b) => (a < -0.05 ? 1 : abs(x) - 0.03 - max(0, a) * 0.28), '#ffffff'), par(pinta(esf([0.22, 0.23, -0.04], 0.1, CINZA), (x, a, b) => (b < 0 ? 1 : hypot(abs(x) - 0.22, a - 0.23) - 0.055), '#f0a9c4')))), h: 0.034 }, { osso, f: q(une(0.05, elip([0, -0.09, 0.22], [0.14, 0.1, 0.14], '#f3ecfa'))), h: 0.028 }, { osso, f: q(une(0.01, elip([0, -0.04, 0.355], [0.05, 0.036, 0.03], '#ff7f9f'), elip([0, -0.135, 0.34], [0.05, 0.012, 0.025], PRETO))), h: 0.016 }]; };
const olhosGamba = (y, z, s, f, ang) => doisOlhos(0.14 * s, y + 0.045 * s, z + 0.205 * s, 0.088 * s, '#b56be8', { osso: 1, palpebra: '#463e58', fecha: f, ang });
const bule = (c, r, a, cor = LOUCA, cor2 = VENENO) => [{ f: une(0.05, pinta(pinta(elip(c, [r, a, r * 0.92], cor), (x, y) => abs(y - c[1] + a * 0.2) - a * 0.24, cor2), (x, y, z) => { const t = atan2(x - c[0], z - c[2]) * 2.4; return hypot((t - Math.round(t)) * 0.3, y - c[1] + a * 0.2) - 0.045; }, '#ffe06a'), aro([c[0], c[1] + a * 0.86, c[2]], r * 0.46, 0.05, LOUCA2), balde([c[0], c[1] - a * 0.9, c[2]], 0.05, r * 0.62, r * 0.56, 0.03, LOUCA2)), h: 0.036 }];
const bico = (p, cor = LOUCA) => ({ f: une(0.03, cobra(p, cor, 0.04), aro(p.at(-1).slice(0, 3), p.at(-1)[3], 0.022, LOUCA2)), h: 0.03 });
const vapor = (x, y, z, s) => ({ osso: 7, f: une(0.05 * s, esf([x, y, z], 0.1 * s, '#c48be8'), esf([x + 0.1 * s, y + 0.1 * s, z], 0.085 * s, '#d3a4ef'), esf([x - 0.05 * s, y + 0.17 * s, z], 0.075 * s, '#dcb6f4'), esf([x + 0.05 * s, y + 0.27 * s, z], 0.05 * s, '#e8cdf9')), h: 0.034, brilho: 0.15 });
const patasGamba = (x, z0, z1, y, r) => [...membros(2, une(0.03, tubo([x, y, z0], [x, r * 0.8, z0], r, r * 0.9, '#463e58'), elip([x, r * 0.5, z0 + 0.05], [r, r * 0.5, r * 1.25], '#463e58')), 0.03), ...membros(4, une(0.03, tubo([x, y, z1], [x, r * 0.8, z1], r, r * 0.9, '#463e58'), elip([x, r * 0.5, z1 + 0.05], [r, r * 0.5, r * 1.25], '#463e58')), 0.03)];
const rabo = (pts) => pinta(cobra(pts, CINZA, 0.08), (x, y, z) => { let m = 1; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; for (let k = 0; k <= 4; k++) m = min(m, hypot(x - a[0] - ((b[0] - a[0]) * k) / 4, (y - a[1] - ((b[1] - a[1]) * k) / 4) * 0.3) - 0.055); } return m; }, '#ffffff');
const gambule0 = () => ({
  ossos: [[0, 0, 0], [0, 0.86, 0.1], [-0.2, 0.2, -0.14], [0.2, 0.2, -0.14], [-0.2, 0.2, 0.2], [0.2, 0.2, 0.2], [0, 0.4, -0.38], [0.66, 0.9, 0.14]], jeito: { anda: 'quatro', golpe: 'pata' },
  pecas: [...bule([0, 0.46, 0], 0.4, 0.33), bico([[0.3, 0.4, 0.06, 0.11], [0.52, 0.5, 0.1, 0.08], [0.62, 0.72, 0.13, 0.065]]), vapor(0.66, 0.9, 0.14, 0.9), ...cabecaGamba(0.98, 0.14, 1), { osso: 6, f: rabo([[0, 0.4, -0.36, 0.1], [0, 0.6, -0.66, 0.15], [0, 0.98, -0.74, 0.17], [0, 1.2, -0.56, 0.12]]), h: 0.036 }, ...patasGamba(0.2, -0.16, 0.2, 0.2, 0.09)], olhos: olhosGamba(0.98, 0.14, 1, 0.4, 0.14),
});
const gambule1 = () => ({
  ossos: [[0, 0, 0], [0, 1.16, 0.12], [-0.26, 0.26, -0.18], [0.26, 0.26, -0.18], [-0.26, 0.26, 0.26], [0.26, 0.26, 0.26], [0, 0.5, -0.5], [0.94, 1.24, 0.2]], jeito: { anda: 'quatro', golpe: 'pata', peso: 1.4 },
  pecas: [...bule([0, 0.62, 0], 0.54, 0.44), bico([[0.4, 0.5, 0.08, 0.15], [0.7, 0.62, 0.14, 0.11], [0.88, 0.98, 0.18, 0.09]]), vapor(0.94, 1.24, 0.2, 1.5), { f: une(0.03, varios(7, (i) => { const p = (k) => { const a = -1.2 + (k / 7) * 2.4; return [-0.5 - cos(a) * 0.26, 0.64 + sin(a) * 0.26, 0]; }; return tubo(p(i), p(i + 1), 0.05, 0.05, LOUCA2); })), h: 0.032 }, ...cabecaGamba(1.3, 0.16, 1.14),
    { osso: 1, f: une(0.03, corta(elip([0, 1.52, 0.1], [0.24, 0.16, 0.22], VENENO), (x, y) => 1.5 - y), aro([0, 1.51, 0.1], 0.225, 0.035, LOUCA2), esf([0, 1.71, 0.1], 0.06, '#ffe06a')), h: 0.03 }, { osso: 6, f: rabo([[0, 0.54, -0.48, 0.13], [0, 0.76, -0.9, 0.22], [0, 1.34, -1.02, 0.26], [0, 1.72, -0.8, 0.19], [0, 1.72, -0.56, 0.11]]), h: 0.042 }, ...patasGamba(0.27, -0.2, 0.28, 0.27, 0.13)], olhos: olhosGamba(1.3, 0.16, 1.14, 0.3, 0.26),
});
const gambule2 = () => {
  // Samovar de cobre: dois bicos, dois rabos e vapor para todo lado.
  const COB = '#d98a4e', COB2 = '#8f4bb8';
  return {
    ossos: [[0, 0, 0], [0, 1.5, 0.14], [-0.34, 0.26, -0.22], [0.34, 0.26, -0.22], [-0.34, 0.26, 0.32], [0.34, 0.26, 0.32], [0, 0.6, -0.6], [0, 1.4, 0.2]], jeito: { anda: 'quatro', golpe: 'pata', peso: 2 }, tam: 1.04,
    pecas: [...bule([0, 0.78, 0], 0.68, 0.56, COB, COB2), { f: une(0.03, aro([0, 1.1, 0], 0.58, 0.05, '#f4c06a'), aro([0, 0.42, 0], 0.56, 0.05, '#f4c06a')), h: 0.036 }, bico([[0.5, 0.62, 0.1, 0.18], [0.88, 0.76, 0.18, 0.13], [1.06, 1.16, 0.22, 0.1]], COB), bico([[-0.5, 0.62, 0.1, 0.18], [-0.88, 0.76, 0.18, 0.13], [-1.06, 1.16, 0.22, 0.1]], COB), vapor(1.1, 1.44, 0.24, 1.6), vapor(-1.1, 1.44, 0.24, 1.6), ...cabecaGamba(1.62, 0.18, 1.34),
      { osso: 1, f: une(0.03, corta(elip([0, 1.88, 0.1], [0.3, 0.2, 0.28], COB), (x, y) => 1.86 - y), aro([0, 1.87, 0.1], 0.285, 0.045, '#f4c06a'), varios(5, (i) => { const a = (i / 5) * PI * 2 + 0.3; return ponta([cos(a) * 0.24, 1.9, 0.1 + sin(a) * 0.24], [cos(a) * 0.34, 2.14, 0.1 + sin(a) * 0.32], 0.07, '#f4c06a'); }), esf([0, 2.12, 0.1], 0.08, '#ffe06a')), h: 0.034 },
      { osso: 6, f: une(0.05, rabo([[-0.12, 0.66, -0.56, 0.15], [-0.36, 0.9, -1.02, 0.25], [-0.52, 1.56, -1.12, 0.29], [-0.5, 1.98, -0.86, 0.2], [-0.46, 1.96, -0.6, 0.11]])), h: 0.048 }, { osso: 6, f: rabo([[0.12, 0.66, -0.56, 0.15], [0.36, 0.9, -1.02, 0.25], [0.52, 1.56, -1.12, 0.29], [0.5, 1.98, -0.86, 0.2], [0.46, 1.96, -0.6, 0.11]]), h: 0.048 }, ...patasGamba(0.36, -0.26, 0.36, 0.3, 0.17)], olhos: olhosGamba(1.62, 0.18, 1.34, 0.18, 0.38),
  };
};

// ---------- Abajuru: coruja de abajur ----------
const PLUMA = '#8a6bc9', PLUMA2 = '#6f52ad', CUPULA = '#ff9cc4', CUPULA2 = '#ff6fa6', OURO = '#d9a441', LUZ = '#fff0a8';
const cupula = (y, z, s, osso, cor = CUPULA, cor2 = CUPULA2) => [{ osso, f: poe(une(0.03, pinta(enruga(balde([0, 0, 0], 0.27, 0.45, 0.31, 0.05, cor), (a, b, c) => 0.012 * sin(atan2(a, c) * 14)), (a, b) => b + 0.2, cor2), varios(14, (i) => { const a = (i / 14) * PI * 2; return esf([sin(a) * 0.44, -0.29, cos(a) * 0.44], 0.035, OURO); })), [0, y, z], s), h: 0.036 * max(1, s * 0.9) }];
const discos = (y, z, s) => [{ osso: 1, f: poe(une(0.02, gira(elip([-0.15, 0, 0.36], [0.17, 0.17, 0.05], '#fff6cf'), [0, 0, 0], [0.18, 0, 0]), gira(elip([0.15, 0, 0.36], [0.17, 0.17, 0.05], '#fff6cf'), [0, 0, 0], [0.18, 0, 0])), [0, y, z], s), h: 0.026 }, { osso: 1, f: poe(ponta([0, -0.06, 0.42], [0, -0.17, 0.53], 0.055, '#f2a33a'), [0, y, z], s), h: 0.02 }];
const asaPena = (o, comp, n, cor, cor2, abre) => une(0.03, varios(n, (i) => { const a = -0.1 - (i / (n - 1)) * abre, l = comp * (1 - i * 0.09); return tubo([o[0], o[1] - i * 0.03, o[2] - i * 0.02], [o[0] + cos(a) * l, o[1] + sin(a) * l, o[2] - 0.06 - i * 0.03], 0.085, 0.055, i % 2 ? cor2 : cor); }));
const corpoCoruja = (y, rx, ry, rz) => pinta(pinta(elip([0, y, 0], [rx, ry, rz], PLUMA), (x, b, z) => (z < rz * 0.3 ? 1 : hypot(x, (b - y + ry * 0.1) * 0.75) - rx * 0.66), '#e9dcff'), (x, b, z) => (z < rz * 0.3 || hypot(x, (b - y + ry * 0.1) * 0.75) > rx * 0.6 ? 1 : abs(((b - y) * 9 + abs(((x * 7) % 1 + 1) % 1 - 0.5) * 1.2) % 1) - 0.2), '#b79ae6');
const pesCoruja = (y) => membros(2, une(0.01, [-1, 0, 1].map((d) => ponta([0.1 + d * 0.05, y, 0.12], [0.1 + d * 0.07, y - 0.03, 0.26], 0.036, '#f2a33a'))), 0.022);
const olhosCoruja = (y, z, s, f, ang) => doisOlhos(0.15 * s, y, z + 0.345 * s, 0.115 * s, '#7b4fe0', { osso: 1, giro: [0.12, 0.1], palpebra: CUPULA2, fecha: f, ang });
const abajuru0 = () => ({
  ossos: [[0, 0, 0], [0, 0.86, 0], [-0.1, 0.2, 0], [0.1, 0.2, 0], [-0.32, 0.6, 0], [0.32, 0.6, 0], null, [0, 0.7, 0]], jeito: { anda: 'voa', golpe: 'cuspe', asa: 6, bate: 0.3 }, voo: 0.12,
  pecas: [{ f: une(0.03, balde([0, 0.06, 0], 0.06, 0.24, 0.2, 0.03, OURO), balde([0, 0.16, 0], 0.08, 0.07, 0.06, 0.02, '#b9822c')), h: 0.032 }, { f: corpoCoruja(0.5, 0.34, 0.34, 0.3), h: 0.03 }, ...pesCoruja(0.22), ...cupula(1.0, 0, 1, 1), { osso: 1, f: elip([0, 0.76, 0], [0.38, 0.05, 0.38], LUZ), brilho: 0.4, h: 0.036 }, ...discos(1.02, 0, 1), { osso: 1, f: une(0.02, par(ponta([0.2, 1.24, 0], [0.34, 1.46, -0.02], 0.1, CUPULA2))), h: 0.03 }, { osso: 1, f: esf([0, 1.31, 0], 0.055, OURO), h: 0.024 },
    ...membros(4, une(0.03, elip([0.36, 0.46, 0], [0.08, 0.22, 0.17], PLUMA2)), 0.03)], olhos: olhosCoruja(1.02, 0, 1, 0.7, 0.04),
});
const abajuru1 = () => ({
  // Abajur de pé: cúpula grande com franja e asas abertas.
  ossos: [[0, 0, 0], [0, 1.24, 0], [-0.1, 0.4, 0], [0.1, 0.4, 0], [-0.36, 0.98, -0.02], [0.36, 0.98, -0.02], null], jeito: { anda: 'voa', golpe: 'cuspe', asa: 5, bate: 0.32, peso: 1.2 }, voo: 0.12,
  pecas: [{ f: une(0.03, balde([0, 0.06, 0], 0.06, 0.32, 0.25, 0.03, OURO), balde([0, 0.28, 0], 0.18, 0.06, 0.05, 0.02, '#b9822c'), esf([0, 0.28, 0], 0.09, OURO)), h: 0.034 }, { f: corpoCoruja(0.82, 0.42, 0.4, 0.35), h: 0.034 }, ...pesCoruja(0.5), ...cupula(1.44, 0, 1.24, 1), { osso: 1, f: elip([0, 1.15, 0], [0.47, 0.06, 0.47], LUZ), brilho: 0.4, h: 0.04 }, { osso: 1, f: une(0.005, varios(18, (i) => { const a = (i / 18) * PI * 2; return tubo([sin(a) * 0.54, 1.08, cos(a) * 0.54], [sin(a) * 0.55, 0.96, cos(a) * 0.55], 0.03, 0.018, OURO); })), h: 0.026 }, ...discos(1.47, 0, 1.22), { osso: 1, f: une(0.02, par(ponta([0.26, 1.72, 0], [0.5, 2.04, -0.04], 0.14, CUPULA2)), esf([0, 1.82, 0], 0.075, OURO)), h: 0.034 },
    ...membros(4, asaPena([0.36, 0.98, -0.02], 0.82, 5, PLUMA, PLUMA2, 1.15), 0.034)], olhos: olhosCoruja(1.47, 0, 1.22, 0.5, 0.18),
});
const abajuru2 = () => {
  // Lustre: uma cúpula grande, duas pequenas acesas nos braços dourados e uma corrente no alto.
  const lado = [-1, 1], VIO = '#7d5be0', VIO2 = '#5a3dbb';
  return {
    ossos: [[0, 0, 0], [0, 1.4, 0], [-0.1, 0.4, 0], [0.1, 0.4, 0], [-0.4, 0.86, -0.12], [0.4, 0.86, -0.12], null, [0, 1.7, 0]], jeito: { anda: 'voa', golpe: 'cuspe', asa: 4.2, bate: 0.26, peso: 1.5 }, voo: 0.2, tam: 1.12,
    pecas: [{ f: une(0.04, esf([0, 0.16, 0], 0.11, OURO), ponta([0, 0.12, 0], [0, -0.08, 0], 0.07, OURO), tubo([0, 0.2, 0], [0, 0.5, 0], 0.07, 0.09, '#b9822c')), h: 0.034 }, { f: corpoCoruja(0.84, 0.5, 0.5, 0.42), h: 0.04 }, ...pesCoruja(0.42), ...cupula(1.66, 0, 1.4, 1, '#ffb347', '#f0862a'), { osso: 1, f: elip([0, 1.33, 0], [0.54, 0.07, 0.54], LUZ), brilho: 0.4, h: 0.044 }, ...discos(1.69, 0, 1.38),
      { osso: 1, f: une(0.02, lado.map((l) => cobra([[l * 0.5, 1.98, 0, 0.05], [l * 0.86, 2.2, 0.04, 0.045], [l * 1.12, 2.02, 0.08, 0.04], [l * 1.12, 1.86, 0.08, 0.04]], OURO, 0.02))), h: 0.034 },
      ...lado.flatMap((l) => cupula(1.66, 0, 0.62, 1, VIO, VIO2).map((p) => ({ ...p, f: poe(p.f, [l * 1.12, 0, 0.08]) }))), { osso: 1, f: une(0.001, lado.map((l) => elip([l * 1.12, 1.49, 0.08], [0.24, 0.07, 0.24], LUZ))), brilho: 0.45, h: 0.036 },
      { osso: 1, f: une(0.02, par(ponta([0.3, 1.98, 0], [0.56, 2.42, -0.06], 0.17, '#f0862a')), varios(3, (i) => gira(aro([0, 2.16 + i * 0.15, 0], 0.085, 0.028, OURO, 2), [0, 2.16 + i * 0.15, 0], [0, (i % 2) * PI / 2, 0])), esf([0, 2.06, 0], 0.08, OURO)), h: 0.032 },
      ...membros(4, asaPena([0.4, 0.86, -0.12], 1.2, 7, PLUMA, PLUMA2, 1.2), 0.04)], olhos: olhosCoruja(1.69, 0, 1.38, 0.32, 0.32).map((o) => ({ ...o, palpebra: '#f0862a' })),
  };
};

// ---------- Guardrago: dragão de guarda-chuva ----------
const ESC = '#4d6ae0', ESC2 = '#3b54bd', BARR = '#ffe9b0', LONA1 = '#ff6b57', LONA2 = '#ffd45e';
const cabecaDrag = (y, z, s, o = {}) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.1, elip([0, 0.03, 0], [0.28, 0.25, 0.28], ESC), pinta(elip([0, -0.07, 0.28], [0.2, 0.14, 0.2], ESC), (x, a) => a + 0.05, '#8aa0ff'), par(elip([0.09, 0.02, 0.4], [0.05, 0.04, 0.05], ESC)))), h: 0.034 }, { osso: 1, f: q(une(0.004, par(elip([0.09, 0.02, 0.45], [0.02, 0.016, 0.014], PRETO)), elip([0, -0.13, 0.44], [0.12, 0.012, 0.04], PRETO), par(ponta([0.1, -0.13, 0.445], [0.1, -0.2, 0.45], 0.024, OSSO)))), h: 0.017 },
  { osso: 1, f: q(une(0.02, par(cobra([[0.15, 0.22, -0.08, 0.07], [0.24, 0.42, -0.16, 0.05], [0.22, 0.42 + (o.chifre ?? 0.14), -0.3, 0.014]], LONA2, 0.02)), varios(o.crista ?? 3, (i) => ponta([0, 0.27 - i * 0.07, -0.04 - i * 0.1], [0, 0.42 - i * 0.07, -0.16 - i * 0.12], 0.06, LONA1)))), h: 0.028 }]; };
const olhosDrag = (y, z, s, ang) => doisOlhos(0.15 * s, y + 0.09 * s, z + 0.205 * s, 0.1 * s, '#ffb21c', { osso: 1, palpebra: ESC2, fecha: 0.55 - ang * 0.5, ang });
const sombrinha = (o, pts, esp = 0.022) => asaPapel(o, pts, [LONA1, LONA2], esp).concat(une(0.001, pts.map((p) => esf(p, 0.04, '#fff6dc'))));
const cabo = (pts) => cobra(pts, '#b5763d', 0.02);
const corpoDrag = (y, rx, ry, rz) => pinta(pinta(elip([0, y, 0], [rx, ry, rz], ESC), (x, b, z) => (z < 0.02 ? 1 : abs(x) - rx * 0.56), BARR), (x, b, z) => (z < 0.02 || abs(x) > rx * 0.52 ? 1 : abs(sin((b - y) * 16)) - 0.22), '#e8bd72');
const guardrago0 = () => ({
  ossos: [[0, 0, 0], [0, 0.72, 0.1], [-0.14, 0.24, 0], [0.14, 0.24, 0], [-0.2, 0.66, -0.12], [0.2, 0.66, -0.12], [0, 0.3, -0.26]], jeito: { anda: 'voa', golpe: 'cuspe', asa: 9, bate: 0.42 },
  pecas: [{ f: une(0.08, corpoDrag(0.46, 0.27, 0.32, 0.26), tubo([0, 0.64, 0.02], [0, 0.78, 0.08], 0.17, 0.16, ESC)) }, ...cabecaDrag(0.92, 0.12, 1), { osso: 6, f: une(0.03, cobra([[0, 0.3, -0.2, 0.13], [0, 0.18, -0.5, 0.09], [0, 0.3, -0.74, 0.06]], ESC, 0.04), ponta([0, 0.3, -0.74], [0, 0.5, -0.86], 0.09, LONA1)), h: 0.034 },
    ...membros(4, une(0.002, sombrinha([0.16, 0.66, -0.14], [[0.5, 1.2, -0.2], [0.86, 0.98, -0.22], [0.94, 0.62, -0.22], [0.62, 0.42, -0.2]])), 0.026), ...membros(2, une(0.03, tubo([0.14, 0.24, 0.02], [0.16, 0.1, 0.06], 0.09, 0.08, ESC2), elip([0.16, 0.06, 0.12], [0.09, 0.055, 0.13], ESC2)), 0.03)], olhos: olhosDrag(0.92, 0.12, 1, 0.14),
});
const guardrago1 = () => ({
  // Rabo em gancho, como o cabo do guarda-chuva.
  ossos: [[0, 0, 0], [0, 1.02, 0.12], [-0.18, 0.34, 0], [0.18, 0.34, 0], [-0.24, 0.9, -0.14], [0.24, 0.9, -0.14], [0, 0.4, -0.32]], jeito: { anda: 'voa', golpe: 'cuspe', asa: 7.5, bate: 0.42, peso: 1.2 },
  pecas: [{ f: une(0.1, corpoDrag(0.62, 0.34, 0.42, 0.32), tubo([0, 0.86, 0.02], [0, 1.14, 0.12], 0.19, 0.17, ESC)) }, ...cabecaDrag(1.28, 0.18, 1.12, { chifre: 0.24, crista: 4 }), { osso: 6, f: une(0.03, cobra([[0, 0.42, -0.26, 0.16], [0, 0.24, -0.62, 0.11], [0, 0.3, -0.92, 0.075]], ESC, 0.04)), h: 0.036 }, { osso: 6, f: cabo([[0, 0.3, -0.9, 0.05], [0, 0.66, -1.02, 0.05], [0, 0.84, -1.16, 0.05], [0, 0.78, -1.34, 0.05], [0, 0.62, -1.36, 0.05]]), h: 0.028 },
    ...membros(4, une(0.002, sombrinha([0.2, 0.9, -0.16], [[0.5, 1.72, -0.24], [1.02, 1.56, -0.28], [1.32, 1.1, -0.3], [1.16, 0.64, -0.28], [0.62, 0.56, -0.24]])), 0.028), ...membros(2, une(0.03, tubo([0.18, 0.34, 0.02], [0.22, 0.14, 0.08], 0.13, 0.11, ESC2), elip([0.22, 0.08, 0.16], [0.12, 0.075, 0.17], ESC2), garras(0.22, 0.05, 0.3, 0.8)), 0.034), { f: une(0.03, par(tubo([0.26, 0.84, 0.18], [0.38, 0.7, 0.36], 0.075, 0.06, ESC2)), par(garras(0.38, 0.68, 0.4, 0.7))), h: 0.03 }], olhos: olhosDrag(1.28, 0.18, 1.12, 0.26),
});
const guardrago2 = () => {
  // Dragão comprido de pescoço alto, bigodes, espinhos e um guarda-chuva aberto como coroa.
  const E1 = '#5a3fc4', E2 = '#452e9e', topo = 2.62, raioG = 0.62, zg = 0.0, panos = varios(8, (i) => { const p = (k) => { const a = (k / 8) * PI * 2 + 0.2; return [cos(a) * raioG, topo - 0.26, zg + sin(a) * raioG]; }; return lona([0, topo + 0.02, zg], p(i), p(i + 1), 0.034, i % 2 ? LONA2 : LONA1); });
  const roxo = (f) => pinta(pinta(f, (x, y, z) => (z < 0.06 ? 1 : abs(x) - 0.24), BARR), (x, y, z) => (z < 0.06 || abs(x) > 0.22 ? 1 : abs(sin(y * 15)) - 0.2), '#e8a94a');
  const cab = [{ osso: 1, f: poe(une(0.1, elip([0, 0.03, 0], [0.3, 0.25, 0.28], E1), pinta(elip([0, -0.06, 0.32], [0.2, 0.14, 0.26], E1), (x, a) => a + 0.07, '#a08bff'), par(elip([0.1, 0.05, 0.5], [0.055, 0.05, 0.05], E1))), [0, 1.98, 0.34], 1.3), h: 0.044 },
    { osso: 1, f: poe(une(0.004, par(elip([0.1, 0.05, 0.55], [0.02, 0.016, 0.014], PRETO)), elip([0, -0.13, 0.5], [0.13, 0.014, 0.07], PRETO), par(ponta([0.12, -0.12, 0.5], [0.12, -0.24, 0.52], 0.034, OSSO))), [0, 1.98, 0.34], 1.3), h: 0.022 },
    { osso: 1, f: poe(une(0.01, par(cobra([[0.16, -0.02, 0.48, 0.03], [0.36, 0.06, 0.6, 0.026], [0.52, -0.06, 0.58, 0.022], [0.6, 0.06, 0.5, 0.008]], LONA2, 0.02))), [0, 1.98, 0.34], 1.3), h: 0.026 },
    { osso: 1, f: poe(une(0.02, par(cobra([[0.18, 0.2, -0.08, 0.085], [0.4, 0.34, -0.2, 0.065], [0.48, 0.62, -0.3, 0.05], [0.4, 0.8, -0.34, 0.012]], LONA2, 0.02)), par(ponta([0.27, 0.02, -0.06], [0.52, 0.06, -0.24], 0.07, LONA1))), [0, 1.98, 0.34], 1.3), h: 0.036 }];
  return {
    ossos: [[0, 0, 0], [0, 1.62, 0.2], [-0.28, 0.44, 0], [0.28, 0.44, 0], [-0.34, 1.14, -0.24], [0.34, 1.14, -0.24], [0, 0.5, -0.44]], jeito: { anda: 'voa', golpe: 'cuspe', asa: 5.4, bate: 0.36, peso: 1.7 }, tam: 1.16,
    pecas: [{ f: roxo(une(0.14, elip([0, 0.72, -0.02], [0.48, 0.52, 0.46], E1), cobra([[0, 1.0, 0.02, 0.32], [0, 1.34, 0.06, 0.27], [0, 1.66, 0.14, 0.24], [0, 1.88, 0.28, 0.23]], E1, 0.05))), h: 0.046 }, ...cab, { osso: 1, f: une(0.004, panos), h: 0.03 }, { osso: 1, f: une(0.02, tubo([0, 2.2, 0.18], [0, topo + 0.16, zg], 0.036, 0.022, '#b5763d'), esf([0, topo + 0.16, zg], 0.055, '#fff6dc')), h: 0.028 },
      { f: une(0.01, varios(4, (i) => ponta([0, 1.72 - i * 0.24, -0.06 - i * 0.1], [0, 1.9 - i * 0.24, -0.32 - i * 0.12], 0.1, LONA1)), par(ponta([0.4, 1.02, 0.0], [0.72, 1.24, 0.02], 0.11, LONA2))), h: 0.036 },
      { osso: 6, f: une(0.04, cobra([[0, 0.5, -0.36, 0.26], [0.16, 0.26, -0.84, 0.19], [0.46, 0.2, -1.12, 0.14], [0.84, 0.26, -1.06, 0.1], [1.02, 0.5, -0.9, 0.07]], E1, 0.04), ponta([0.12, 0.44, -0.74], [0.12, 0.68, -0.9], 0.1, LONA1), ponta([0.46, 0.32, -1.1], [0.48, 0.56, -1.22], 0.09, LONA1)), h: 0.044 }, { osso: 6, f: cabo([[1.02, 0.5, -0.9, 0.06], [1.06, 0.94, -0.84, 0.06], [1.18, 1.12, -0.82, 0.06], [1.34, 1.06, -0.8, 0.06], [1.36, 0.92, -0.8, 0.06]]), h: 0.032 },
      ...membros(4, une(0.002, sombrinha([0.3, 1.14, -0.26], [[0.66, 2.2, -0.42], [1.34, 2.14, -0.5], [1.86, 1.66, -0.52], [1.98, 1.04, -0.5], [1.56, 0.56, -0.44], [0.74, 0.56, -0.36]], 0.028)), 0.034), ...membros(2, une(0.04, tubo([0.28, 0.46, 0.04], [0.38, 0.18, 0.14], 0.22, 0.17, E2), elip([0.38, 0.1, 0.26], [0.18, 0.1, 0.25], E2), garras(0.38, 0.06, 0.46, 1.2)), 0.042), { f: une(0.03, par(tubo([0.38, 1.0, 0.24], [0.6, 0.8, 0.52], 0.12, 0.09, E2)), par(garras(0.6, 0.78, 0.58, 1.1))), h: 0.036 }],
    olhos: doisOlhos(0.2, 2.1, 0.61, 0.13, '#ffb21c', { osso: 1, palpebra: E2, fecha: 0.35, ang: 0.38 }),
  };
};

// ---------- Gatuno: gato ladrão de moedas ----------
const NOITE = '#4a4258', NOITE2 = '#3a3347', SACO = '#c79a5e', MOEDA = '#ffcf33';
const cabecaGato = (y, z, s) => { const q = (f) => poe(f, [0, y, z], s); return [
  { osso: 1, f: q(une(0.06, pinta(elip([0, 0, 0], [0.34, 0.28, 0.28], NOITE), (x, a, b) => (b < -0.08 ? 1 : abs(a - 0.04) - 0.095 - max(0, 0.12 - abs(abs(x) - 0.14)) * 0.35), '#15101f'), par(pinta(ponta([0.2, 0.18, -0.03], [0.29, 0.5, -0.06], 0.145, NOITE), (x, a, b) => (b < 0.02 ? 1 : hypot((abs(x) - 0.22) * 1.3, (a - 0.28) * 0.6) - 0.07), '#ff9fb4')))), h: 0.034 }, { osso: 1, f: q(une(0.05, par(elip([0.06, -0.12, 0.24], [0.085, 0.065, 0.07], '#7a7090')))), h: 0.026 }, { osso: 1, f: q(une(0.004, elip([0, -0.065, 0.305], [0.042, 0.028, 0.025], '#ff8fa6'), elip([0, -0.155, 0.285], [0.07, 0.012, 0.025], PRETO), ponta([0.05, -0.15, 0.3], [0.05, -0.215, 0.305], 0.02, OSSO))), h: 0.015 },
  { osso: 1, f: q(une(0.001, par([0, 1].map((i) => tubo([0.16, -0.09 - i * 0.05, 0.24], [0.44, -0.05 - i * 0.11, 0.2], 0.01, 0.006, '#efe8f7'))))), h: 0.013 }]; };
const olhosGato = (y, z, s, f, ang) => doisOlhos(0.15 * s, y + 0.045 * s, z + 0.215 * s, 0.1 * s, '#ffd23f', { osso: 1, palpebra: '#15101f', fecha: f, ang });
const moeda = (x, y, z, s, rot = [PI / 2, 0, 0]) => gira(une(0.004, pinta(balde([x, y, z], 0.03 * s, 0.15 * s, 0.15 * s, 0.012, MOEDA), (a, b, c) => { const r = hypot(a - x, c - z), t = atan2(a - x, c - z); return r - 0.075 * s * (1 + 0.45 * cos(t * 5)); }, '#c98d12'), aro([x, y, z], 0.14 * s, 0.028 * s, '#f0b01c')), [x, y, z], rot);
const saco = (x, y, z, s) => [{ osso: 9, f: une(0.06, elip([x, y, z], [0.27 * s, 0.29 * s, 0.25 * s], SACO), elip([x, y + 0.36 * s, z], [0.12 * s, 0.07 * s, 0.12 * s], '#dcb57e')), h: 0.036 * max(1, s * 0.85) }, { osso: 9, f: aro([x, y + 0.28 * s, z], 0.085 * s, 0.032 * s, '#7a4a22'), h: 0.026 }, { osso: 9, f: moeda(x, y + 0.02, z + 0.245 * s, 0.8 * s, [PI / 2 - 0.05, 0, 0]), h: 0.022 }];
const listrasGato = (f) => pinta(f, (x, y) => sin(y * 27) - 0.1, '#f4eee2');
const patasGato = (x, z, y, r) => membros(2, une(0.03, tubo([x, y, z], [x + 0.01, r * 0.8, z + 0.02], r * 1.05, r * 0.9, NOITE2), elip([x + 0.01, r * 0.55, z + 0.08], [r, r * 0.55, r * 1.4], NOITE2)), 0.03);
const gatuno0 = () => ({
  ossos: [[0, 0, 0], [0, 0.78, 0.04], [-0.14, 0.26, 0], [0.14, 0.26, 0], [-0.24, 0.64, 0.04], [0.24, 0.64, 0.04], [0, 0.3, -0.24], null, null, [-0.3, 0.8, -0.2]], jeito: { anda: 'bipede', golpe: 'braco', peso: 0.8 },
  pecas: [{ f: une(0.08, listrasGato(elip([0, 0.46, 0], [0.27, 0.33, 0.24], NOITE)), tubo([0, 0.68, 0], [0, 0.8, 0.02], 0.13, 0.13, NOITE)), h: 0.03 }, ...cabecaGato(0.96, 0.06, 1), ...saco(-0.38, 0.62, -0.26, 0.9), { osso: 6, f: cobra([[0, 0.3, -0.2, 0.065], [0.2, 0.26, -0.44, 0.06], [0.42, 0.44, -0.5, 0.055], [0.44, 0.7, -0.46, 0.045]], NOITE, 0.03), h: 0.03 }, ...patasGato(0.14, 0, 0.26, 0.095),
    { osso: 4, f: tubo([-0.24, 0.64, 0.04], [-0.3, 0.86, -0.08], 0.075, 0.07, NOITE), h: 0.028 }, { osso: 5, f: une(0.02, tubo([0.24, 0.64, 0.04], [0.42, 0.54, 0.22], 0.075, 0.07, NOITE)), h: 0.028 }, { osso: 5, f: moeda(0.46, 0.6, 0.32, 0.85), h: 0.022 }], olhos: olhosGato(0.96, 0.06, 1, 0.42, 0.18),
});
const gatuno1 = () => ({
  // Capa, chapéu e um saco bem mais cheio.
  ossos: [[0, 0, 0], [0, 1.1, 0.06], [-0.17, 0.4, 0], [0.17, 0.4, 0], [-0.3, 0.92, 0.04], [0.3, 0.92, 0.04], [0, 0.44, -0.26], null, null, [-0.4, 1.1, -0.3]], jeito: { anda: 'bipede', golpe: 'braco' },
  pecas: [{ f: une(0.08, listrasGato(elip([0, 0.68, 0], [0.32, 0.42, 0.27], NOITE)), tubo([0, 0.98, 0], [0, 1.12, 0.04], 0.15, 0.15, NOITE)), h: 0.032 }, { f: une(0.02, enruga(corta(balde([0, 0.72, -0.12], 0.44, 0.5, 0.26, 0.05, '#c8324a'), (x, y, z) => max(z + 0.06, 0.05 - hypot(x * 0.9, z + 0.02) + 0.18)), (x, y, z) => 0.02 * sin(atan2(x, z) * 16), 0.05), aro([0, 1.1, 0.02], 0.2, 0.065, '#c8324a')), h: 0.034 }, ...cabecaGato(1.32, 0.08, 1.08),
    { osso: 1, f: une(0.03, balde([0, 1.74, 0], 0.15, 0.23, 0.25, 0.05, '#2b2438'), elip([0, 1.6, 0.02], [0.44, 0.04, 0.42], '#2b2438')), h: 0.034 }, { osso: 1, f: balde([0, 1.65, 0], 0.035, 0.245, 0.245, 0.02, '#c8324a'), h: 0.028 }, ...saco(-0.52, 0.86, -0.36, 1.35),
    { osso: 6, f: cobra([[0, 0.44, -0.22, 0.08], [0.3, 0.34, -0.5, 0.075], [0.6, 0.6, -0.54, 0.068], [0.6, 0.98, -0.48, 0.055]], NOITE, 0.03), h: 0.032 }, ...patasGato(0.17, 0, 0.38, 0.12), { osso: 4, f: tubo([-0.3, 0.92, 0.04], [-0.42, 1.24, -0.14], 0.09, 0.085, NOITE), h: 0.03 }, { osso: 5, f: tubo([0.3, 0.92, 0.04], [0.56, 0.78, 0.26], 0.09, 0.085, NOITE), h: 0.03 }, { osso: 5, f: une(0.002, moeda(0.6, 0.84, 0.38, 1.05), moeda(0.68, 0.72, 0.34, 1)), h: 0.024 }], olhos: olhosGato(1.32, 0.08, 1.08, 0.3, 0.28),
});
const gatuno2 = () => ({
  // Pantera de quatro patas, coberta com o que já roubou.
  ossos: [[0, 0, 0], [0, 1.02, 0.44], [-0.3, 0.5, -0.56], [0.3, 0.5, -0.56], [-0.32, 0.54, 0.34], [0.32, 0.54, 0.34], [0, 0.7, -0.9], null, null, [0, 1.1, -0.34]], jeito: { anda: 'quatro', golpe: 'pata', peso: 1.5, extra: 'balanco' }, tam: 1.06,
  pecas: [{ f: une(0.14, elip([0, 0.76, -0.28], [0.44, 0.38, 0.72], NOITE), elip([0, 0.82, 0.26], [0.46, 0.42, 0.4], NOITE), tubo([0, 0.98, 0.34], [0, 1.18, 0.5], 0.27, 0.24, NOITE)), h: 0.046 }, { f: corta(listrasGato(une(0.1, elip([0, 0.76, -0.3], [0.47, 0.41, 0.52], '#2b2438'))), (x, y, z) => max(abs(z + 0.3) - 0.34, 0.5 - y)), h: 0.042 }, ...cabecaGato(1.36, 0.62, 1.42),
    { osso: 1, f: une(0.03, aro([0, 1.7, 0.56], 0.24, 0.05, MOEDA), varios(6, (i) => { const a = (i / 6) * PI * 2 + 0.52; return [ponta([cos(a) * 0.24, 1.72, 0.56 + sin(a) * 0.24], [cos(a) * 0.3, 1.98, 0.56 + sin(a) * 0.29], 0.08, MOEDA), esf([cos(a) * 0.3, 1.99, 0.56 + sin(a) * 0.29], 0.042, i % 2 ? '#e0335a' : '#4fc6dc')]; })), h: 0.032 },
    { f: une(0.002, aro([0, 1.02, 0.46], 0.31, 0.045, '#f0b01c'), gira(moeda(0, 0.76, 0.76, 1.3, [PI / 2, 0, 0]), [0, 0.76, 0.76], [-0.1, 0, 0])), h: 0.03 }, { osso: 9, f: une(0.05, elip([0, 1.32, -0.4], [0.42, 0.34, 0.42], SACO), aro([0, 1.6, -0.36], 0.24, 0.07, '#dcb57e')), h: 0.044 }, { osso: 9, f: une(0.002, varios(7, (i) => { const a = i * 2.4, r = i ? 0.15 : 0; return moeda(cos(a) * r, 1.66 + (i % 3) * 0.03, -0.36 + sin(a) * r, 0.95, [0.3 * cos(i * 3), 0, 0.4 * sin(i * 2)]); })), h: 0.028 },
    { osso: 6, f: cobra([[0, 0.76, -0.94, 0.11], [0.08, 0.7, -1.3, 0.095], [0.2, 0.98, -1.54, 0.085], [0.2, 1.36, -1.5, 0.07]], NOITE, 0.03), h: 0.038 }, ...membros(2, une(0.05, tubo([0.32, 0.56, -0.58], [0.34, 0.14, -0.52], 0.2, 0.13, NOITE2), elip([0.34, 0.08, -0.42], [0.15, 0.085, 0.21], NOITE2), garras(0.34, 0.05, -0.24, 0.9)), 0.04), ...membros(4, une(0.05, tubo([0.34, 0.6, 0.34], [0.36, 0.14, 0.4], 0.18, 0.13, NOITE2), elip([0.36, 0.08, 0.5], [0.15, 0.085, 0.21], NOITE2), garras(0.36, 0.05, 0.68, 0.9)), 0.04)],
  olhos: olhosGato(1.36, 0.62, 1.42, 0.16, 0.38),
});

export const MOLDES_C = { pipaco: [pipaco0, pipaco1, pipaco2], cavuco: [cavuco0, cavuco1, cavuco2], almofara: [almofara0, almofara1, almofara2], gambule: [gambule0, gambule1, gambule2], abajuru: [abajuru0, abajuru1, abajuru2], guardrago: [guardrago0, guardrago1, guardrago2], gatuno: [gatuno0, gatuno1, gatuno2] };
