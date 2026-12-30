// Massinha: junta formas simples com emenda macia e transforma em malha 3D.
const { hypot, abs, max, min, sqrt, sin, cos, ceil } = Math;
export const linear = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2); };

// Uma forma sabe a distância até a superfície (d), a cor de cada ponto (cor), a caixa que ocupa
// e, quando junta várias, como descartar as que estão longe de uma região (poda).
const tinta = (cor) => { if (typeof cor === 'function') return cor; const q = linear(cor); return () => q; };
const forma = (d, cor, c, r) => ({ d, cor: tinta(cor), min: c.map((v, i) => v - (r[i] ?? r)), max: c.map((v, i) => v + (r[i] ?? r)) });
const podar = (f, x, y, z, r) => (f.poda ? f.poda(x, y, z, r) : f);

export const esf = (c, r, cor) => forma((x, y, z) => hypot(x - c[0], y - c[1], z - c[2]) - r, cor, c, r);
export const elip = (c, r, cor) => {
  const [cx, cy, cz] = c, [ia, ib, ie] = r.map((v) => 1 / v), menor = -min(...r);
  return forma((x, y, z) => {
    const a = (x - cx) * ia, b = (y - cy) * ib, e = (z - cz) * ie, k0 = sqrt(a * a + b * b + e * e), p = a * ia, q = b * ib, s = e * ie, k1 = sqrt(p * p + q * q + s * s);
    return k1 < 1e-6 ? menor : (k0 * (k0 - 1)) / k1;
  }, cor, c, r);
};
// Tubo que vai de a até b, com um raio em cada ponta.
export const tubo = (a, b, ra, rb, cor) => {
  const [ax, ay, az] = a, [ux, uy, uz] = b.map((v, i) => v - a[i]), l2 = ux * ux + uy * uy + uz * uz || 1e-9, m = max(ra, rb), dr = rb - ra;
  return forma((x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, t = min(1, max(0, (px * ux + py * uy + pz * uz) / l2)), qx = px - ux * t, qy = py - uy * t, qz = pz - uz * t; return sqrt(qx * qx + qy * qy + qz * qz) - ra - dr * t; },
    cor, a.map((v, i) => (v + b[i]) / 2), [ux, uy, uz].map((v) => abs(v) / 2 + m));
};
/** Tubo que passa por vários pontos: [x, y, z, raio]. */
export const cobra = (pts, cor, k = 0.02) => une(k, pts.slice(1).map((p, i) => tubo(pts[i], p, pts[i][3], p[3], cor)));
export const caixa = (c, m, r, cor) => forma((x, y, z) => { const a = abs(x - c[0]) - m[0] + r, b = abs(y - c[1]) - m[1] + r, e = abs(z - c[2]) - m[2] + r; return hypot(max(a, 0), max(b, 0), max(e, 0)) + min(max(a, b, e), 0) - r; }, cor, c, m);
// Cone cortado em pé, com cantos arredondados: balde, vaso, chaminé.
export const balde = (c, h, rb, rt, r, cor) => forma((x, y, z) => { const t = min(1, max(0, (y - c[1] + h) / (2 * h))), raio = rb + (rt - rb) * t, a = hypot(x - c[0], z - c[2]) - raio + r, b = abs(y - c[1]) - h + r; return (hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r) * 0.92; }, cor, c, [max(rb, rt), h, max(rb, rt)]);
export const aro = (c, R, r, cor, eixo = 1) => { const [i, j] = [0, 1, 2].filter((k) => k !== eixo); return forma((x, y, z) => { const q = [x - c[0], y - c[1], z - c[2]]; return hypot(hypot(q[i], q[j]) - R, q[eixo]) - r; }, cor, c, [0, 1, 2].map((k) => (k === eixo ? r : R + r))); };
/** Pirâmide de base redonda e ponta fina: espinho, chifre, dente. */
export const ponta = (a, b, r, cor) => tubo(a, b, r, r * 0.12, cor);

/** Pano esticado entre três pontos: vela, asa, papel de pipa. */
export const lona = ([ax, ay, az], [bx, by, bz], [cx, cy, cz], esp, cor) => {
  const lados = [[ax, ay, az, bx - ax, by - ay, bz - az], [bx, by, bz, cx - bx, cy - by, cz - bz], [cx, cy, cz, ax - cx, ay - cy, az - cz]];
  const [, , , ux, uy, uz] = lados[0], [, , , wx, wy, wz] = lados[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, n = hypot(nx, ny, nz);
  const l = lados.map(([ox, oy, oz, dx, dy, dz]) => [ox, oy, oz, dx, dy, dz, dy * nz - dz * ny, dz * nx - dx * nz, dx * ny - dy * nx, dx * dx + dy * dy + dz * dz]);
  const lo = [min(ax, bx, cx), min(ay, by, cy), min(az, bz, cz)], hi = [max(ax, bx, cx), max(ay, by, cy), max(az, bz, cz)];
  return forma((x, y, z) => {
    let fora = 0, m = Infinity;
    for (let i = 0; i < 3; i++) { const q = l[i], px = x - q[0], py = y - q[1], pz = z - q[2]; if (q[6] * px + q[7] * py + q[8] * pz > 0) fora++; const t = min(1, max(0, (q[3] * px + q[4] * py + q[5] * pz) / q[9])), ex = px - q[3] * t, ey = py - q[4] * t, ez = pz - q[5] * t, e = ex * ex + ey * ey + ez * ez; if (e < m) m = e; }
    return (fora === 3 || fora === 0 ? abs(nx * (x - ax) + ny * (y - ay) + nz * (z - az)) / n : sqrt(m)) - esp;
  }, cor, lo.map((v, i) => (v + hi[i]) / 2), hi.map((v, i) => (v - lo[i]) / 2 + esp));
};
export const gira = (f, c, [rx, ry, rz]) => {
  const [a0, a1, b0, b1, e0, e1] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)], [cx, cy, cz] = c;
  const leva = (fn) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const x1 = x * e0 + y * e1, y1 = y * e0 - x * e1, x2 = x1 * b0 - z * b1, z1 = z * b0 + x1 * b1; return fn(x2 + cx, y1 * a0 + z1 * a1 + cy, z1 * a0 - y1 * a1 + cz); };
  // Caixa nova a partir dos oito cantos da antiga, girados.
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < 8; i++) {
    let x = (i & 1 ? f.max : f.min)[0] - cx, y = (i & 2 ? f.max : f.min)[1] - cy, z = (i & 4 ? f.max : f.min)[2] - cz;
    [y, z] = [y * a0 - z * a1, z * a0 + y * a1]; [x, z] = [x * b0 + z * b1, z * b0 - x * b1]; [x, y] = [x * e0 - y * e1, y * e0 + x * e1];
    [x + cx, y + cy, z + cz].forEach((v, k) => { lo[k] = min(lo[k], v); hi[k] = max(hi[k], v); });
  }
  const feita = (g) => ({ d: leva(g.d), cor: leva(g.cor), min: lo, max: hi });
  return { ...feita(f), ...(f.poda && { poda: (x, y, z, r) => feita(leva((a, b, c2) => f.poda(a, b, c2, r))(x, y, z)) }) };
};
export const espelho = (f) => ({ d: (x, y, z) => f.d(-x, y, z), cor: (x, y, z) => f.cor(-x, y, z), min: [-f.max[0], f.min[1], f.min[2]], max: [-f.min[0], f.max[1], f.max[2]], ...(f.poda && { poda: (x, y, z, r) => espelho(f.poda(-x, y, z, r)) }) });
export const par = (f) => [f].flat(Infinity).flatMap((g) => [g, espelho(g)]);
/** Muda de lugar e de tamanho. */
export const poe = (f, [px, py, pz], s = 1) => ({ d: (x, y, z) => f.d((x - px) / s, (y - py) / s, (z - pz) / s) * s, cor: (x, y, z) => f.cor((x - px) / s, (y - py) / s, (z - pz) / s), min: f.min.map((v, i) => v * s + [px, py, pz][i]), max: f.max.map((v, i) => v * s + [px, py, pz][i]), ...(f.poda && { poda: (x, y, z, r) => poe(f.poda((x - px) / s, (y - py) / s, (z - pz) / s, r / s), [px, py, pz], s) }) });
export const pinta = (f, regiao, cor) => { const q = tinta(cor); return { ...f, cor: (x, y, z) => (regiao(x, y, z) < 0 ? q(x, y, z) : f.cor(x, y, z)), ...(f.poda && { poda: (x, y, z, r) => pinta(f.poda(x, y, z, r), regiao, q) }) }; };
export const enruga = (f, fn, folga = 0.05) => ({ ...f, d: (x, y, z) => f.d(x, y, z) + fn(x, y, z), min: f.min.map((v) => v - folga), max: f.max.map((v) => v + folga), ...(f.poda && { poda: (x, y, z, r) => enruga(f.poda(x, y, z, r + folga), fn, folga) }) });
/** Fica só com a parte em que fn é negativa. */
export const corta = (f, fn) => ({ ...f, d: (x, y, z) => max(f.d(x, y, z), fn(x, y, z)), poda: undefined });
/** Junta tudo numa peça só; k é o tamanho da emenda. */
export function une(k, ...l) {
  const fs = l.flat(Infinity), n = fs.length;
  if (n === 1) return fs[0];
  const lo = [0, 1, 2].map((i) => min(...fs.map((f) => f.min[i])) - k * 0.3), hi = [0, 1, 2].map((i) => max(...fs.map((f) => f.max[i])) + k * 0.3);
  return {
    d: (x, y, z) => { let a = fs[0].d(x, y, z); for (let i = 1; i < n; i++) { const b = fs[i].d(x, y, z), h = k - abs(a - b); a = b < a ? b : a; if (h > 0) a -= (h * h * 0.25) / k; } return a; },
    cor: (x, y, z) => { let m = Infinity, q = fs[0]; for (const f of fs) { const d = f.d(x, y, z); if (d < m) { m = d; q = f; } } return q.cor(x, y, z); },
    min: lo, max: hi,
    poda: (x, y, z, r) => {
      const ds = fs.map((f) => f.d(x, y, z)), limite = min(...ds) + r * 2.6 + k;
      return une(k, fs.filter((_, i) => ds[i] <= limite).map((f) => podar(f, x, y, z, r)));
    },
  };
}

// ---------- malha ----------
const ARESTAS = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], B = 6;
/** Transforma a massinha em triângulos. h é o tamanho do detalhe. perto(x, y, z, r) devolve quem faz sombra ali. */
export function malha(f, h, perto) {
  const [ox, oy, oz] = f.min.map((v) => v - h * 1.5), [nx, ny, nz] = f.max.map((v, i) => ceil((v - [ox, oy, oz][i]) / h) + 3), nxy = nx * ny;
  const v = new Float32Array(nxy * nz).fill(1), em = new Int32Array(nxy * nz).fill(-1), P = [], N = [], C = [], O = [], I = [], blocos = [];
  // Blocos longe da superfície são pulados; nos outros, só entram as formas que estão por perto.
  const raio = (B * h * sqrt(3)) / 2;
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const cx = ox + (bx + B / 2) * h, cy = oy + (by + B / 2) * h, cz = oz + (bz + B / 2) * h, dc = f.d(cx, cy, cz), x1 = min(nx, bx + B), y1 = min(ny, by + B), z1 = min(nz, bz + B);
    if (abs(dc) > raio * 1.7 + h * 2) { if (dc < 0) for (let z = bz; z < z1; z++) for (let y = by; y < y1; y++) for (let x = bx; x < x1; x++) v[x + nx * y + nxy * z] = -1; continue; }
    const q = podar(f, cx, cy, cz, raio + h * 2);
    blocos.push([bx, by, bz, x1, y1, z1, q, cx, cy, cz]);
    for (let z = bz; z < z1; z++) for (let y = by; y < y1; y++) for (let x = bx; x < x1; x++) v[x + nx * y + nxy * z] = q.d(ox + x * h, oy + y * h, oz + z * h);
  }
  const c8 = new Float32Array(8), e = h * 0.45, ec = h * 0.6;
  for (const [bx, by, bz, x1, y1, z1, q, bcx, bcy, bcz] of blocos) {
    let sombra = null;
    for (let z = bz; z < min(z1, nz - 1); z++) for (let y = by; y < min(y1, ny - 1); y++) for (let x = bx; x < min(x1, nx - 1); x++) {
      const i0 = x + nx * y + nxy * z; let dentro = 0;
      for (let i = 0; i < 8; i++) { const w = v[i0 + (i & 1) + (i & 2 ? nx : 0) + (i & 4 ? nxy : 0)]; c8[i] = w; if (w < 0) dentro++; }
      if (!dentro || dentro === 8) continue;
      let sx = 0, sy = 0, sz = 0, k = 0;
      for (let i = 0; i < 24; i += 2) { const a = ARESTAS[i], b = ARESTAS[i + 1], da = c8[a], db = c8[b]; if (da < 0 === db < 0) continue; const t = da / (da - db); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a & 2) + ((b & 2) - (a & 2)) * t) / 2; sz += ((a & 4) + ((b & 4) - (a & 4)) * t) / 4; k++; }
      let px = ox + (x + sx / k) * h, py = oy + (y + sy / k) * h, pz = oz + (z + sz / k) * h;
      // Encosta na superfície e tira a normal com quatro medidas em tetraedro.
      let gx = 0, gy = 0, gz = 0, firme = 1;
      for (let volta = 0; volta < 2; volta++) {
        const a = q.d(px + e, py - e, pz - e), b = q.d(px - e, py - e, pz + e), c = q.d(px - e, py + e, pz - e), d = q.d(px + e, py + e, pz + e);
        gx = a - b - c + d; gy = d + c - a - b; gz = b + d - a - c; const m = sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= m; gy /= m; gz /= m;
        if (volta) break;
        // Em quina viva a medida é incerta; anda menos para a borda não ficar mordida.
        firme = min(1, (m / (4 * e)) ** 2);
        const s = max(-h * 0.7, min(h * 0.7, q.d(px, py, pz))) * firme; px -= gx * s; py -= gy * s; pz -= gz * s;
      }
      em[i0] = P.length / 3; P.push(px, py, pz); N.push(gx, gy, gz);
      // Média da vizinhança: a borda entre duas cores sai lisa, não serrilhada.
      const w0 = q.cor(px, py, pz); let r = w0[0], g = w0[1], b = w0[2];
      for (const [dx, dy, dz] of [[ec, -ec, -ec], [-ec, -ec, ec], [-ec, ec, -ec], [ec, ec, ec]]) { const w = q.cor(px + dx, py + dy, pz + dz); r += w[0]; g += w[1]; b += w[2]; }
      C.push(r / 5, g / 5, b / 5);
      if (perto) { sombra ??= perto(bcx, bcy, bcz, raio); let oc = 0; for (const d of [0.07, 0.2]) oc += max(0, d - sombra(px + gx * d, py + gy * d, pz + gz * d)) / d / 2; O.push(oc); }
    }
  }
  // O lado de fora vem da grade, não da normal: em lâmina fina a normal engana e abriria buracos.
  const quadro = (a, b, c, d, fora) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fora) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (const [bx, by, bz, x1, y1, z1] of blocos) for (let z = max(1, bz); z < min(z1, nz - 1); z++) for (let y = max(1, by); y < min(y1, ny - 1); y++) for (let x = max(1, bx); x < min(x1, nx - 1); x++) {
    const i = x + nx * y + nxy * z, a = v[i] < 0;
    if (a !== v[i + 1] < 0) quadro(em[i - nx - nxy], em[i - nxy], em[i], em[i - nx], a);
    if (a !== v[i + nx] < 0) quadro(em[i - 1 - nxy], em[i - nxy], em[i], em[i - 1], !a);
    if (a !== v[i + nxy] < 0) quadro(em[i - 1 - nx], em[i - nx], em[i], em[i - 1], a);
  }
  return { P, N, C, O, I };
}

// Olho: bola com íris e pupila recortadas certinho, olhando para +z.
function bolaOlho(c, r, iris, giro, S, fundo) {
  const P = [], N = [], C = [], I = [], cont = linear('#120b1e'), faixas = [[0, 0.46, cont], [0.46, 0.86, linear(iris)], [0.86, 1.32, linear(fundo)], [1.32, 1.72, cont]];
  const [sy, cy, sx, cx] = [sin(giro[1]), cos(giro[1]), sin(giro[0]), cos(giro[0])];
  for (const [a, b, q] of faixas) for (let i = 0; i <= 2; i++) {
    const t = a + ((b - a) * i) / 2;
    for (let k = 0; k <= S; k++) {
      const f = (k / S) * Math.PI * 2; let x = sin(t) * cos(f), y = sin(t) * sin(f), z = cos(t);
      [y, z] = [y * cx - z * sx, z * cx + y * sx]; [x, z] = [x * cy + z * sy, z * cy - x * sy];
      P.push(c[0] + x * r, c[1] + y * r * 1.08, c[2] + z * r); N.push(x, y, z); C.push(...q);
      if (i < 2 && k < S) { const u = P.length / 3 - 1, w = u + S + 1; I.push(u, w, u + 1, u + 1, w, w + 1); }
    }
  }
  return { P, N, C, I };
}

export const PASSO = 24;
/**
 * Monta um bicho: peças com osso, olhos, pálpebras e sombra de contato assada na cor.
 * Cada ponto ocupa 24 bytes: posição (3 float), normal (3 int8), cor em raiz (3 uint8) + sombra, brilho e osso.
 */
export function esculpir({ h = 0.04, pecas, olhos = [], ossos = [[0, 0, 0]], pisca = 0, grosso = 1, solto = false, ...resto }) {
  const partes = [], fs = pecas.map((p) => p.f); let total = 0, tri = 0;
  const perto = (x, y, z, r) => {
    const alcance = r + 0.42, l = fs.filter((f) => x > f.min[0] - alcance && x < f.max[0] + alcance && y > f.min[1] - alcance && y < f.max[1] + alcance && z > f.min[2] - alcance && z < f.max[2] + alcance).map((f) => podar(f, x, y, z, r + 0.2)), n = l.length;
    return (a, b, c) => { let m = 1; for (let i = 0; i < n; i++) { const d = l[i].d(a, b, c); if (d < m) m = d; } return m; };
  };
  const por = (m, osso, brilho) => { partes.push([m, osso, brilho]); total += m.P.length / 3; tri += m.I.length; };
  for (const p of pecas) por(malha(p.f, (p.h ?? h) * grosso, p.brilho ? null : perto), p.osso ?? 0, p.brilho ?? 0);
  const lados = max(12, Math.round(22 / grosso));
  for (const o of olhos) {
    const g = o.giro ?? [0, 0], osso = o.osso ?? 0, r = o.r;
    por(bolaOlho(o.c, r, o.iris, g, lados, o.fundo ?? '#ffffff'), osso, 0);
    por(malha(esf([o.c[0] + r * (0.26 + 0.9 * sin(g[1])), o.c[1] + r * 0.36, o.c[2] + r * 0.9 * cos(g[1])], r * 0.21, '#ffffff'), r * 0.15), osso, 0.9);
    const capa = (k, cor) => elip(o.c, [r * 1.13 * k, r * 1.2 * k, r * 1.1 * k], cor);
    if (o.palpebra) por(malha(gira(corta(capa(1, o.palpebra), (x, y) => o.c[1] + r * (o.fecha ?? 0.45) - y), o.c, [0, 0, o.ang ?? 0]), r * 0.16 * grosso), osso, 0);
    // Pálpebra inteira, escondida até a hora de piscar.
    if (!o.semPiscar) por(malha(pinta(capa(1.05, o.palpebra ?? o.pele ?? '#8a7a6a'), (x, y) => abs(y - o.c[1] + r * 0.25 + (x - o.c[0]) ** 2 * -1.2) - r * 0.11, '#2a1226'), r * 0.2 * grosso), 8, 0);
  }
  const dados = new ArrayBuffer(total * PASSO), F = new Float32Array(dados), S = new Int8Array(dados), U = new Uint8Array(dados), I = total < 65536 ? new Uint16Array(tri) : new Uint32Array(tri);
  let i = 0, j = 0, alto = 0, largo = 0;
  for (const [m, osso, brilho] of partes) {
    const base = i, liso = !m.O?.length;
    for (let k = 0; k < m.P.length; k += 3, i++) {
      const y = m.P[k + 1], b = i * PASSO; F.set([m.P[k], y, m.P[k + 2]], i * 6);
      if (osso !== 8) { alto = max(alto, y); largo = max(largo, abs(m.P[k])); }
      for (let q = 0; q < 3; q++) { S[b + 12 + q] = Math.round(m.N[k + q] * 127); U[b + 16 + q] = Math.round(sqrt(min(1, max(0, m.C[k + q]))) * 255); }
      U[b + 19] = Math.round((liso ? 1 : max(0.25, 1 - m.O[k / 3] * 1.05) * (solto ? 1 : min(1, 0.62 + y * 1.4))) * 255);
      U[b + 20] = Math.round(brilho * 255); U[b + 21] = osso;
    }
    for (const t of m.I) I[j++] = t + base;
  }
  // O centro das pálpebras: encolhidas até ali, elas somem dentro da cabeça.
  if (olhos.length) ossos[8] = [0, 1, 2].map((q) => olhos.reduce((s, o) => s + o.c[q] - (q === 2 ? o.r * 1.5 : 0), 0) / olhos.length);
  return { dados, I, ossos, pisca: olhos[0]?.osso ?? pisca, alto, largo, ...resto };
}
