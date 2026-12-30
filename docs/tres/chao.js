// O chão do Quintal visto de cima: grama, caminhos de terra, praças, riacho e pontes. Vira foto no motor 3D.
import { MUNDO, MODOS, yTrilha } from '../jogo/dados.js';

const n1 = (v) => +v.toFixed(1), W = MUNDO.A, H = MUNDO.L;
// Sorteio fixo: o cenário sai igual em todos os aparelhos.
const sorteio = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const em = (x, y, s, d, giro = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${giro}) scale(${s.toFixed(2)})">${d}</g>`;
const elipse = (x, y, rx, ry, cor, extra = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${cor}" ${extra}/>`;
const linha = (d, cor, w, extra = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const florzinha = (x, y, s, cor) => em(x, y, s, [0, 72, 144, 216, 288].map((a) => `<circle r="5.2" cy="-6.5" transform="rotate(${a})" fill="${cor}"/>`).join('') + '<circle r="4.2" fill="#ffd34d"/>');

export function desenharChao(modo) {
  const s = sorteio(77), n = MODOS[modo].trilhas, trilhas = Array.from({ length: n }, (_, i) => i), P = (x, y) => [y, H - x];
  const caminhos = trilhas.map((i) => { const pts = []; for (let x = MUNDO.coracaoX; x <= H - MUNDO.coracaoX; x += 34) pts.push(P(x, yTrilha(modo, i, x)).map(n1).join(' ')); return `M${pts.join('L')}`; });
  const traco = (cor, w) => caminhos.map((d) => linha(d, cor, w)).join('');
  const pracas = [0, 1].map((t) => P(t ? H - MUNDO.coracaoX : MUNDO.coracaoX, MUNDO.coracaoY)), praca = (r, cor) => pracas.map(([x, y]) => elipse(x, y, r, r, cor)).join('');
  const livre = (x, y) => trilhas.every((i) => Math.abs(yTrilha(modo, i, x) - y) >= 74) && Math.min(...[MUNDO.coracaoX, H - MUNDO.coracaoX].map((c) => Math.hypot(c - x, MUNDO.coracaoY - y))) > 360 && Math.abs(x - H / 2) > 90;

  let r = '';
  [['#8ed28a', '#84ca82'], ['#cfd77c', '#c5ce70']].forEach(([a, b], t) => {
    r += `<rect y="${t ? 0 : H / 2}" width="${W}" height="${H / 2}" fill="${a}"/>`;
    for (let i = 0; i < 8; i++) for (let k = 0; k * 95 < H / 2; k++) if ((i + k) % 2) r += `<rect x="${i * 95}" y="${t ? H / 2 - (k + 1) * 95 : H / 2 + k * 95}" width="95" height="95" fill="${b}"/>`;
  });
  for (let i = 0; i < 70; i++) { const x = 60 + s() * 1480, y = 40 + s() * 680, k = 0.7 + s() * 0.4, cor = [x > H / 2 ? '#ff8f7a' : '#ffffff', '#ffd9ec', '#fff3b8'][Math.floor(s() * 3)]; if (livre(x, y)) r += florzinha(...P(x, y), k, cor); }
  r += praca(352, '#d8bd86') + traco('#d8bd86', 122) + praca(340, '#f1dfb4') + traco('#f1dfb4', 104) + traco('#f8ebc9', 58);
  // Pedras em roda na praça do coração.
  pracas.forEach(([x, y], t) => {
    [[300, 30], [214, 22], [128, 14]].forEach(([raio, q], f) => { for (let i = 0; i < q; i++) { const a = ((i + f * 0.5) / q) * Math.PI * 2, w = ((raio * Math.PI * 2) / q) * 0.86; r += `<rect x="${n1(-w / 2)}" y="-13" width="${n1(w)}" height="26" rx="8" transform="translate(${n1(x + Math.cos(a) * raio)} ${n1(y + Math.sin(a) * raio)}) rotate(${n1((a * 180) / Math.PI + 90)})" fill="${(i + f) % 3 ? '#e2cb98' : '#dac089'}"/>`; } });
    r += elipse(x, y, 92, 92, t ? '#ee6c4d' : '#2fae95', 'opacity=".28"');
  });
  for (let i = 0; i < 60; i++) { const t = Math.floor(s() * n), x = 330 + s() * 940, y = yTrilha(modo, t, x) + (s() - 0.5) * 84, a = 4 + s() * 5, b = 3 + s() * 3, cor = s() > 0.5 ? '#dcc391' : '#fff6de'; if (Math.abs(x - H / 2) > 90) r += elipse(...P(x, y), a, b, cor); }
  // Riacho no meio e uma ponte por caminho.
  const y = H / 2, onda = (d, a) => { let o = `M-20,${n1(y + d)}`; for (let x = -20; x < W; x += 95) o += `q23.7,${-a} 47.5,0t47.5,0`; return o; };
  r += linha(onda(0, 12), '#e9d6a4', 100) + linha(onda(0, 12), '#4fb3dc', 78) + linha(onda(0, 12), '#74cbea', 56) + linha(onda(-14, 9), '#b9e9f8', 4, 'stroke-dasharray="40 62"') + linha(onda(14, 9), '#e6f9ff', 4, 'stroke-dasharray="26 88"');
  const meio = trilhas.map((i) => yTrilha(modo, i, H / 2)), folha = (x, d, g) => em(x, y + d, 1, '<path d="M0,0L16,-7A17,11 0 1 1 16,5Z" fill="#4aa564"/><path d="M2,0L14,-5A13,8 0 0 0 -8,-6Z" fill="#74c883"/>', g) + florzinha(x - 6, y + d - 4, 0.6, '#ffc1dc');
  meio.slice(1).forEach((x, i) => { const c = (x + meio[i]) / 2; r += folha(c - 26, -6, 0) + folha(c + 28, 12, 160); });
  for (const x of meio) {
    let t = '<rect x="-60" y="-56" width="126" height="138" rx="8" fill="#1d3a2c" opacity=".22"/>';
    for (let i = 0; i < 9; i++) t += `<rect x="-62" y="${n1(-68 + i * 15.2)}" width="124" height="13.4" rx="4" fill="${['#c98d57', '#bd8049', '#d49a63'][i % 3]}"/><rect x="-62" y="${n1(-68 + i * 15.2)}" width="124" height="4" rx="2" fill="#e6b782" opacity=".7"/>`;
    r += em(x, y, 1, t);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1024" height="2048" preserveAspectRatio="none">${r}</svg>`;
}
