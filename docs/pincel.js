// Pincéis dos bichos: cada forma ganha sombra embaixo à esquerda, luz em cima à direita
// e contorno no tom escuro da própria cor. Recortes e tintas ficam guardados uma vez só.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mistura = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const claro = (c, t = 0.4) => mistura(c, '#fff6d8', t);
export const escuro = (c, t = 0.35) => mistura(c, '#2b1040', t);

let novas = new Map(), prefixo = '', conta = 0;
/** Roda um desenho e devolve a arte com os recortes e tintas que ela usa. */
export function pintar(nome, desenho) {
  novas = new Map(); prefixo = nome; conta = 0;
  return { arte: desenho(), tintas: novas };
}
const guardar = (id, def) => { novas.set(id, def); return `url(#${id})`; };
const recorte = (d) => { const id = `${prefixo}-${++conta}`; return guardar(id, `<clipPath id="${id}"><path d="${d}"/></clipPath>`); };
const tinta = (cor) => { const id = `t${cor.slice(1)}`; return guardar(id, `<linearGradient id="${id}" x1=".2" y1="1" x2=".7" y2="0"><stop offset="0" stop-color="${escuro(cor, 0.12)}"/><stop offset=".5" stop-color="${cor}"/><stop offset="1" stop-color="${claro(cor, 0.42)}"/></linearGradient>`); };

export const em = (x, y, s, arte, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${Array.isArray(s) ? s.join(' ') : s})">${arte}</g>`;
export const g = (classe, arte) => `<g class="${classe}">${arte}</g>`;
export const l = (d, cor, w = 3) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}"/>`;
export const p = (d, cor, op) => `<path d="${d}" fill="${cor}"${op ? ` fill-opacity="${op}"` : ''}/>`;
export const pt = (x, y, r, cor, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${cor}"/>`;

// Ponto de luz de uma forma: em cima à direita, dentro dela.
function caixa(d) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const x = (v) => { x0 = Math.min(x0, v); x1 = Math.max(x1, v); }, y = (v) => { y0 = Math.min(y0, v); y1 = Math.max(y1, v); };
  for (const [, c, resto] of d.matchAll(/([MLCQHVA])([^A-Z]*)/g)) {
    const v = (resto.match(/-?[\d.]+/g) ?? []).map(Number);
    if (c === 'H') v.forEach(x); else if (c === 'V') v.forEach(y);
    else if (c === 'A') for (let i = 0; i < v.length; i += 7) { x(v[i + 5]); y(v[i + 6] - v[i + 1]); y(v[i + 6] + v[i + 1]); }
    else v.forEach((n, i) => (i % 2 ? y : x)(n));
  }
  return [x0, x1, y0, y1];
}
/** Forma com volume: a parte clara é a própria forma, menor, puxada para a luz (sem recorte, que pesa no celular).
    `dentro` é pintado por cima; com `solto` ele já cabe na forma e dispensa o recorte. */
export function f(d, cor, { dentro = '', s: [sx, sy] = [7, -6], w = 3.6, solto = false } = {}) {
  const [x0, x1, y0, y1] = caixa(d), lx = (x1 - x0) / 2, ly = (y1 - y0) / 2, n = (v) => +v.toFixed(2);
  const kx = 1 - Math.min(0.24, Math.abs(sx) / (lx * 1.6)), ky = 1 - Math.min(0.24, Math.abs(sy) / (ly * 1.6));
  const px = x0 + lx + lx * 0.6 * Math.sign(sx || 1), py = y0 + ly - ly * 0.6;
  const luz = `<path d="${d}" transform="matrix(${n(kx)} 0 0 ${n(ky)} ${n(px * (1 - kx))} ${n(py * (1 - ky))})" fill="${tinta(cor)}"/>`, linha = escuro(cor, 0.8);
  if (!dentro || solto) return `<path d="${d}" fill="${escuro(cor, 0.36)}" stroke="${linha}" stroke-width="${n(w * 1.2)}"/>${luz}${dentro}`;
  return `<path d="${d}" fill="${escuro(cor, 0.36)}"/>${luz}<g clip-path="${recorte(d)}">${dentro}</g><path d="${d}" fill="none" stroke="${linha}" stroke-width="${w}"/>`;
}
/** Forma pequena: só tinta e contorno. */
export const m = (d, cor, w = 3) => `<path d="${d}" fill="${tinta(cor)}" stroke="${escuro(cor, 0.8)}" stroke-width="${w}"/>`;
export const tubo = (d, cor, w) => l(d, escuro(cor, 0.8), w + 7) + l(d, escuro(cor, 0.3), w) + `<g transform="translate(1.500 -1.700)">${l(d, cor, w * 0.68)}</g>`;

/** Olho com íris e brilho; `ang` e `fecha` são a pálpebra, que dá a expressão. */
export function olho(x, y, r, pele, iris, { ang = 0, fecha = 0.2, dx = 0.2, dy = 0.08 } = {}) {
  const n = (v) => +v.toFixed(1), h = n(r * 1.12), lin = escuro(pele, 0.82), px = n(r * dx), py = n(r * dy);
  // A pálpebra é o pedaço do olho acima de uma linha inclinada: as pontas saem da conta reta × elipse.
  const a = (ang * Math.PI) / 180, m0 = Math.tan(a), b = (-h + 2 * h * fecha) / Math.cos(a), A = h * h + r * r * m0 * m0, B = r * r * m0 * b, D = Math.sqrt(Math.max(0, B * B - A * r * r * (b * b - h * h)));
  const xa = (-B - D) / A, xb = (-B + D) / A;
  return `<g transform="translate(${x} ${y})"><g class="olho"><ellipse rx="${r}" ry="${h}" fill="#fff" stroke="${lin}" stroke-width="4.200"/>
    <ellipse cx="${px}" cy="${py}" rx="${n(r * 0.66)}" ry="${n(r * 0.76)}" fill="${escuro(iris, 0.45)}"/><ellipse cx="${px}" cy="${n(py + r * 0.2)}" rx="${n(r * 0.54)}" ry="${n(r * 0.54)}" fill="${iris}"/><ellipse cx="${px}" cy="${py}" rx="${n(r * 0.33)}" ry="${n(r * 0.42)}" fill="#170d24"/>
    <path d="M${n(xa)},${n(m0 * xa + b)}A${r},${h} 0 0 1 ${n(xb)},${n(m0 * xb + b)}Z" fill="${escuro(pele, 0.1)}" stroke="${lin}" stroke-width="3"/><circle cx="${n(px + r * 0.24)}" cy="${n(-r * 0.16)}" r="${n(r * 0.2)}" fill="#fff"/></g></g>`;
}
/** Par de olhos na mesma altura, bravo quando `ang` é positivo. */
export const olhos = (x1, x2, y, r, pele, iris, ang = 12, fecha = 0.22) => olho(x1, y, r, pele, iris, { ang, fecha }) + olho(x2, y, r, pele, iris, { ang: -ang, fecha });

const LINGUA = 'M-13,0C-22,-13 -13,-23 -9,-31C-7,-26 -5,-24 -3,-23C-5,-34 1,-42 8,-48C7,-37 18,-31 18,-16C18,-8 15,-3 12,0Z';
export const chama = (x, y, s, giro = 0) => em(x, y, s, `<g class="chama">${l(LINGUA, '#5c1020', 6)}${p(LINGUA, '#f0431f')}${p('M-10,0C-16,-11 -9,-17 -7,-22C-4,-18 -2,-17 0,-17C0,-25 3,-30 7,-35C7,-26 14,-22 13,-12C13,-6 11,-2 9,0Z', '#ff8f1f')}${p('M-5,0C-9,-7 -4,-11 -1,-14C0,-11 2,-12 4,-19C6,-13 9,-10 8,-5C8,-3 6,-1 5,0Z', '#ffe25a')}</g>`, giro);

/** Pata de frente: arredondada em cima, apoiada em y = 0. */
export function pata(x, w, h, cor, lado, unha = '#fff1d6') {
  const u = w * 0.52;
  return g(`perna ${lado}`, f(`M${x - w},-5C${x - w - 1},${-h} ${x + w - 1},${-h} ${x + w},-5C${x + w},3 ${x - w},3 ${x - w},-5Z`, cor, { s: [5, -4] })
    + (unha ? [-u, 0, u].map((d) => p(`M${(x + d - 3).toFixed(1)},1l3,-7l3.500,7z`, unha)).join('') : ''));
}
export const unhas = (lista, cor = '#fff1d6') => lista.map(([x, y, giro, s = 1]) => em(x, y, s, `<path d="M-3.500,0L0,11L3.500,0Z" fill="${cor}" stroke="#3b1a2c" stroke-width="2"/>`, giro)).join('');
