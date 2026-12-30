// Movimento dos ossos: respirar, piscar, andar, bater, apanhar, rolar, cavar, entrar e cair.
// Ossos: 0 corpo, 1 cabeça, 2 e 3 pernas, 4 e 5 braços (ou asas), 6 rabo, 7 chama, 8 pálpebras, 9 extra.
import { M } from './motor.js';
const { sin, cos, abs, max, min, PI } = Math;
const UM = [1, 1, 1], ZERO = [0, 0, 0];
const lomba = (f, a, b) => (f <= a || f >= b ? 0 : sin(((f - a) / (b - a)) * PI));

/**
 * modelo: ossos, pisca, pai e jeito (como anda e como bate). volta: giro da câmera; giro: para onde o bicho olha, visto dela.
 * ataque: 0 a 1 durante o golpe; lado: qual braço bate. fecha: 1 com os olhos fechados.
 */
export function pose({ ossos, pisca = 0, pai = {}, jeito = {}, alto = 1.4 }, { t, anda = 0, ataque = 0, lado = 0, x, y = 0, z, volta = 0, giro = 0, s, amassa = 0, entra = 1, cai = 0, deita = 0, fecha = 0, rola = 0, voo = 0 }) {
  const { anda: modo = 'bipede', golpe: bate = 'braco', peso = 1 } = jeito, voa = modo === 'voa', w = (t * (modo === 'saltos' ? 8.5 : 11)) / peso ** 0.6, sw = sin(w), passo = sw * anda;
  const golpe = ataque ? sin(ataque * PI) : 0, resp = sin((t * 2.6) / peso ** 0.5) * 0.018;
  let alt = 0, rolo = 0, puxa = 0, mexe = 0, estica = 0;
  if (modo === 'saltos') { const p = abs(sin(w)); alt = anda * p * 0.34; estica = anda * (p > 0.3 ? 0.1 : -0.16 * (1 - p / 0.3)); puxa = anda * cos(w) * sin(w) * 0.14; }
  else if (modo === 'ginga') { rolo = passo * 0.17; alt = anda * abs(sw) * 0.06; }
  else if (modo === 'desliza') { mexe = passo * 0.2; rolo = passo * 0.05; estica = anda * sin(w * 2) * 0.03; }
  else if (modo === 'lado') { alt = anda * abs(sin(w * 1.6)) * 0.05; rolo = passo * 0.06; }
  else if (voa) { alt = voo + sin(t * 2.4) * 0.07; puxa = anda * 0.12; rolo = sin(t * 1.7) * 0.04; }
  else if (modo === 'fofo') { const p = abs(sw); alt = anda * p * 0.14; estica = anda * (p - 0.5) * 0.16; }
  else { alt = anda * abs(sw) * 0.07 / peso; rolo = passo * 0.05 * peso; }
  const queda = entra < 1 ? (1 - entra) ** 2 * 3 : 0, mola = entra < 1 && entra > 0.55 ? sin((entra - 0.55) * 14) * 0.22 * (1 - entra) * 2 : 0;
  const sy = s * (1 + resp + estica - amassa * 0.22 - golpe * 0.05 - mola) * (1 - cai * 0.9), sx = s * (1 - resp * 0.6 - estica * 0.5 + amassa * 0.16 + mola * 0.6) * (1 + cai * 0.25) * (cai > 0.6 ? (1 - cai) * 2.5 : 1);
  // Vista de cima, a cena esconde os rostos; todo mundo se inclina um pouco para trás, virado para a câmera.
  const chao = M.vezes(M.trs([x, y + (alt + queda) * s, z], [0, volta, 0], UM), M.trs(ZERO, [-deita, 0, 0], UM));
  let raiz = M.vezes(chao, M.trs(ZERO, [golpe * (bate === 'cuspe' ? 0.1 - 0.3 * lomba(ataque, 0, 0.4) : 0.2) + puxa, giro + mexe, rolo + cai * 0.4], [sx, sy, sx]));
  if (rola) { const c = alto * 0.42; raiz = M.vezes(raiz, M.vezes(M.trs([0, c, 0], [rola, 0, 0], UM), M.trs([0, -c, 0], ZERO, UM))); }
  const r = [raiz];
  const osso = (i, rot, esc = UM, d = ZERO, de = pai[i] ?? 0) => { const p = ossos[i]; if (!p) return; r[i] = M.vezes(r[de] ?? raiz, M.vezes(M.trs([p[0] + d[0], p[1] + d[1], p[2] + d[2]], rot, esc), M.trs([-p[0], -p[1], -p[2]], ZERO, UM))); };
  const quatro = modo === 'quatro' || modo === 'fofo';

  // cabeça
  const bote = bate === 'bote' || bate === 'pata' ? golpe : 0, cospe = bate === 'cuspe' ? golpe - lomba(ataque, 0, 0.45) * 0.7 : 0;
  osso(1, [resp * 1.4 - (bate === 'braco' ? golpe * 0.12 : 0) + bote * 0.3 + cospe * 0.2, sin(t * 1.1) * 0.06 + (modo === 'desliza' ? -mexe * 0.8 : 0), passo * 0.05], UM, [0, 0, bote * 0.16 + max(0, cospe) * 0.1]);
  // pernas
  if (modo === 'lado') { const k = sin(w * 1.6) * anda; osso(2, [0, 0, k * 0.16], UM, [0, max(0, k) * 0.07, 0]); osso(3, [0, 0, -k * 0.16], UM, [0, max(0, -k) * 0.07, 0]); }
  else if (modo === 'saltos') { const k = anda * (abs(sin(w)) - 0.3) * 0.7; osso(2, [k, 0, 0]); osso(3, [k, 0, 0]); }
  else if (modo === 'ginga') { osso(2, [passo * 0.4, 0, 0], UM, [0, max(0, passo) * 0.1, 0]); osso(3, [-passo * 0.4, 0, 0], UM, [0, max(0, -passo) * 0.1, 0]); }
  else if (voa) { const k = 0.35 * anda + sin(t * 3) * 0.1; osso(2, [k, 0, 0]); osso(3, [k + 0.1, 0, 0]); }
  else { osso(2, [passo * 0.7, 0, 0]); osso(3, [-passo * 0.7, 0, 0]); }
  // braços, patas da frente ou asas
  const g4 = lado ? golpe : 0, g5 = lado ? 0 : golpe;
  if (voa) { const f = sin(t * (jeito.asa ?? 14)) * (jeito.bate ?? 0.6) - golpe * 0.5; osso(4, [0, golpe * 0.5, -f]); osso(5, [0, -golpe * 0.5, f]); }
  else if (quatro) { osso(4, [-passo * 0.7 - (bate === 'pata' ? g4 * 0.9 : 0), 0, 0]); osso(5, [passo * 0.7 - (bate === 'pata' ? g5 * 0.9 : 0), 0, 0]); }
  else if (modo === 'ginga') { const k = 0.1 + abs(sin(w * 0.5)) * 0.5 * anda + golpe * 0.9; osso(4, [0, 0, -k]); osso(5, [0, 0, k]); }
  else if (bate === 'soco') { osso(4, [-passo * 0.2 - g4 * 0.5, 0, 0], UM, [0, g4 * 0.06, g4 * 0.42]); osso(5, [passo * 0.2 - g5 * 0.5, 0, 0], UM, [0, g5 * 0.06, g5 * 0.42]); }
  else if (bate === 'martelo') { const m = lomba(ataque, 0, 0.7) * 1.1 - lomba(ataque, 0.6, 1) * 0.5; osso(4, [resp * 2, 0, 0]); osso(5, [0, 0, -m]); }
  else { osso(4, [-passo * 0.35 + resp * 3 - g4 * 1.3, 0, -resp * 3], UM, [0, g4 * 0.06, g4 * 0.16]); osso(5, [passo * 0.35 - g5 * 1.3, 0, resp * 3], UM, [0, g5 * 0.06, g5 * 0.16]); }
  osso(6, modo === 'saltos' ? [-alt * 0.8, sin(t * 2) * 0.1, 0] : [0, sin(t * 3 + passo) * 0.22, 0]);
  osso(7, [0, 0, sin(t * 9) * 0.12], [1 + sin(t * 17) * 0.08, 1 + sin(t * 13) * 0.16 + golpe * 0.7, 1]);
  // Pisca a cada poucos segundos; quem dorme ou está atordoado fica de olho fechado.
  const k = fecha || (t * 0.29) % 1 < 0.035 ? 1 : 0;
  osso(8, ZERO, k ? UM : [0.02, 0.02, 0.02], ZERO, pisca);
  if (jeito.extra === 'asas') { const f = sin(t * (jeito.asa ?? 14)) * (jeito.bate ?? 0.6); osso(9, [0, 0, f]); }
  else if (jeito.extra === 'gira') osso(9, [0, t * 2.2 + golpe * 3, 0]);
  else if (jeito.extra === 'balanco') osso(9, [sin(t * 2.1) * 0.08, 0, sin(t * 1.6) * 0.1]);
  else osso(9, [resp * 2, sin(t * 1.3 + 1) * 0.08, -passo * 0.05], UM, [0, 0, bote * 0.1]);
  return r;
}
