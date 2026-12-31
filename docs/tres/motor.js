// Desenha a cena em WebGL2: luz do sol com sombra de verdade, sem biblioteca nenhuma.
import { PASSO } from './massa.js';

export const M = {
  vezes(a, b, r = new Float32Array(16)) { for (let c = 0; c < 16; c += 4) { const x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3]; for (let l = 0; l < 4; l++) r[c + l] = a[l] * x + a[4 + l] * y + a[8 + l] * z + a[12 + l] * w; } return r; },
  perspectiva(f, asp, n, l) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) / (n - l), -1, 0, 0, (2 * l * n) / (n - l), 0]); },
  reta(x, y, n, l) { return new Float32Array([1 / x, 0, 0, 0, 0, 1 / y, 0, 0, 0, 0, -2 / (l - n), 0, 0, 0, -(l + n) / (l - n), 1]); },
  olhar(e, a, up = [0, 1, 0]) {
    const s = (p, q) => p.map((v, i) => v - q[i]), nr = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); }, cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const z = nr(s(e, a)), x = nr(cr(up, z)), y = cr(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]);
  },
  // posição, giro (x, y, z) e escala
  trs([x, y, z], [rx, ry, rz], [ex, ey, ez]) {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([(c * e + d * b * f) * ex, a * f * ex, (-d * e + c * b * f) * ex, 0, (-c * f + d * b * e) * ey, a * e * ey, (d * f + c * b * e) * ey, 0, d * a * ez, -b * ez, c * a * ez, 0, x, y, z, 1]);
  },
  ponto(m, [x, y, z]) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; },
  // Onde o olhar que passa por um ponto da tela (de -1 a 1) encosta no chão: [x, z].
  chao(inversa, nx, ny) {
    const [a, b] = [-1, 1].map((nz) => [0, 1, 2].map((i) => (inversa[i] * nx + inversa[i + 4] * ny + inversa[i + 8] * nz + inversa[i + 12]) / (inversa[3] * nx + inversa[7] * ny + inversa[11] * nz + inversa[15])));
    const k = a[1] / (a[1] - b[1]); return [a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k];
  },
  inversa(m) {
    const a = Array.from({ length: 4 }, (_, l) => [...[0, 1, 2, 3].map((c) => m[c * 4 + l]), ...[0, 1, 2, 3].map((c) => +(c === l))]);
    for (let i = 0; i < 4; i++) { let p = i; for (let k = i + 1; k < 4; k++) if (Math.abs(a[k][i]) > Math.abs(a[p][i])) p = k; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; a[i] = a[i].map((v) => v / d); for (let k = 0; k < 4; k++) if (k !== i) { const f = a[k][i]; a[k] = a[k].map((v, j) => v - f * a[i][j]); } }
    return new Float32Array([0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3].map((l) => a[l][4 + c])));
  },
};

export const NOSSOS = 10;
const VERT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; layout(location=3) in vec2 e;
uniform mat4 uVP, uLuz, uOssos[${NOSSOS}]; out vec3 vP, vN, vC, vL; out vec2 vE;
void main() { mat4 m = uOssos[int(e.y * 255. + .5)]; vec4 w = m * vec4(p, 1.); vP = w.xyz; vN = mat3(m) * n; vC = c.rgb * c.rgb; vE = vec2(c.a, e.x); vec4 l = uLuz * w; vL = l.xyz * .5 + .5; gl_Position = uVP * w; }`;
// Quanto sol chega ao ponto. O normal é a placa comparar as distâncias; onde ela não sabe, a conta é feita aqui.
const FORA = 'if (l.z > 1. || any(lessThan(l.xy, vec2(0.))) || any(greaterThan(l.xy, vec2(1.)))) return 1.; float s = 0.; vec2 t = vec2(textureSize(uSombra, 0));';
const SOMBRA = {
  placa: `uniform highp sampler2DShadow uSombra;
float sol(vec3 l, float v) { ${FORA} t = 1.3 / t; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(uSombra, vec3(l.xy + vec2(x, y) * t, l.z - v)); return s / 9.; }`,
  conta: `uniform highp sampler2D uSombra;
float sol(vec3 l, float v) { ${FORA} vec2 q = l.xy * t - .5, f = fract(q), b = floor(q) + .5; vec3 px = vec3(1. - f.x, 1., f.x), py = vec3(1. - f.y, 1., f.y);
  for (int y = 0; y < 3; y++) for (int x = 0; x < 3; x++) s += px[x] * py[y] * step(l.z - v, texture(uSombra, (b + vec2(x, y)) / t).r); return s / 4.; }`,
};
const FRAG = (sombra) => `#version 300 es
precision highp float; in vec3 vP, vN, vC, vL; in vec2 vE; out vec4 o; uniform vec3 uCam, uSol, uTinta; uniform vec4 uFlash; ${sombra}
void main() {
  vec3 N = normalize(vN), V = normalize(uCam - vP); float nl = dot(N, uSol), s = sol(vL, .0022), ao = vE.x;
  float d = smoothstep(-.22, .95, nl) * mix(.12, 1., s * smoothstep(-.1, .15, nl));
  vec3 a = vC * uTinta, ceu = vec3(.62, .74, 1.), chao = vec3(.62, .56, .36);
  vec3 luz = vec3(1.5, 1.36, 1.12) * d + mix(chao, ceu, N.y * .5 + .5) * .62 * ao;
  vec3 q = a * luz * mix(.72, 1., ao);
  float borda = pow(1. - max(dot(N, V), 0.), 3.2); q += (a * .7 + .18) * borda * ceu * .7 * ao;
  q += pow(max(dot(N, normalize(uSol + V)), 0.), 34.) * .16 * s;
  q = mix(q, vC * uTinta * (1.25 + vE.y), step(.01, vE.y) * .92);
  q = mix(q, uFlash.rgb, uFlash.a); q = q / (1. + max(q - .72, 0.) * .55);
  o = vec4(pow(q, vec3(1. / 2.2)), 1.); }`;
const VSO = `#version 300 es
layout(location=0) in vec3 p; layout(location=3) in vec2 e; uniform mat4 uVP, uOssos[${NOSSOS}]; void main() { gl_Position = uVP * uOssos[int(e.y * 255. + .5)] * vec4(p, 1.); }`;
const FSO = `#version 300 es
precision mediump float; void main() {}`;
// Chão sem fim: a foto cobre o campo e a grama xadrez continua até sair da tela.
const VCH = `#version 300 es
layout(location=0) in vec2 p; uniform mat4 uVP, uLuz; out vec2 u; out vec3 vL; void main() { u = (p * 2. - 1.) * 34.; vec4 w = vec4(u.x, 0., u.y, 1.); vec4 l = uLuz * w; vL = l.xyz * .5 + .5; gl_Position = uVP * w; }`;
const FCH = (sombra) => `#version 300 es
precision highp float; in vec2 u; in vec3 vL; out vec4 o; uniform sampler2D uFoto; uniform vec2 uMeio; uniform float uVira; ${sombra}
void main() {
  bool la = u.y * uVira < 0.; vec2 q = floor(vec2(u.x + 3.8, abs(u.y)) / .95); bool par = mod(q.x + q.y, 2.) > .5;
  vec3 c = la ? (par ? vec3(.773, .808, .439) : vec3(.812, .843, .486)) : (par ? vec3(.518, .792, .51) : vec3(.557, .824, .541));
  float r = abs(u.y + sin(u.x * 1.7) * .07); c = mix(c, vec3(.914, .839, .643), smoothstep(.52, .5, r)); c = mix(c, vec3(.31, .702, .863), smoothstep(.41, .39, r)); c = mix(c, vec3(.455, .796, .918), smoothstep(.3, .28, r));
  vec2 t = u / uMeio * .5 + .5; vec4 f = texture(uFoto, uVira > 0. ? t : 1. - t); vec2 b = smoothstep(uMeio, uMeio - .25, abs(u)); c = mix(c, f.rgb, f.a * b.x * b.y);
  o = vec4(c * mix(vec3(.5, .56, .72), vec3(1.), sol(vL, .001)), 1.); }`;
// Aros no chão: time, mira e ondas.
const VAR = `#version 300 es
layout(location=0) in vec2 p; uniform mat4 uVP; uniform vec4 uOnde; out vec2 u; void main() { u = p * 2. - 1.; gl_Position = uVP * vec4(uOnde.x + u.x * uOnde.w, uOnde.y, uOnde.z + u.y * uOnde.w, 1.); }`;
const FAR = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform vec4 uCor; uniform float uFino; void main() { float r = length(u), w = fwidth(r); float a = smoothstep(1., 1. - w * 1.5, r) * smoothstep(uFino - w * 1.5, uFino, r); o = vec4(pow(uCor.rgb, vec3(1. / 2.2)), uCor.a * a + (uFino > .5 ? .22 * smoothstep(1., .8, r) * uCor.a : 0.)); }`;
// Listras na metade do outro time, enquanto se escolhe onde colar.
const VFA = `#version 300 es
layout(location=0) in vec2 p; uniform mat4 uVP; uniform vec4 uCaixa; out vec2 u; void main() { u = mix(uCaixa.xy, uCaixa.zw, p); gl_Position = uVP * vec4(u.x, .008, u.y, 1.); }`;
const FFA = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform float uA; void main() { float f = fract((u.x + u.y) * 1.6), w = fwidth((u.x + u.y) * 1.6); o = vec4(.13, .11, .23, uA * mix(.2, .44, smoothstep(.5 - w, .5 + w, f))); }`;
// Escudo: bolha que brilha nas bordas.
const FES = `#version 300 es
precision highp float; in vec3 vP, vN, vC, vL; in vec2 vE; out vec4 o; uniform vec3 uCam, uTinta; uniform float uAlfa; void main() { float f = 1. - abs(dot(normalize(vN), normalize(uCam - vP))); o = vec4(mix(uTinta, vec3(1.), pow(f, 4.) * .55), uAlfa * (.2 + .75 * pow(f, 1.8))); }`;

// Prova rápida da comparação da placa: um mapa vazio tem de dar sol pleno.
const FPR = `#version 300 es
precision highp float; out vec4 o; uniform highp sampler2DShadow uSombra; void main() { o = vec4(texture(uSombra, vec3(.5))); }`;
const VPR = `#version 300 es
layout(location=0) in vec2 p; void main() { gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const ID = M.trs([0, 0, 0], [0, 0, 0], [1, 1, 1]);
const SOL = ((v) => { const m = Math.hypot(...v); return v.map((x) => x / m); })([-0.5, 0.92, 0.5]);

export class Motor {
  /** area: quanto do mundo recebe sombra. opaco: sem transparência atrás (a partida); false para recortar figuras. */
  constructor(tela, { sombra = 2048, area = [4.9, 9.6], opaco = true } = {}) {
    this.tela = tela; this.area = area;
    const g = (this.g = tela.getContext('webgl2', { antialias: true, alpha: !opaco, premultipliedAlpha: true, powerPreference: 'high-performance' }));
    if (!g) throw new Error('sem webgl2');
    const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.linkProgram(p); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    const q = g.createBuffer(); this.plano = g.createVertexArray(); g.bindVertexArray(this.plano); g.bindBuffer(g.ARRAY_BUFFER, q); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.compara = true; this.fixos = []; this.sombra(8); this.compara = this.#provar(prog(VPR, FPR));
    const s = SOMBRA[this.compara ? 'placa' : 'conta'];
    this.pr = { bicho: prog(VERT, FRAG(s)), so: prog(VSO, FSO), chao: prog(VCH, FCH(s)), aro: prog(VAR, FAR), faixa: prog(VFA, FFA), escudo: prog(VERT, FES) };
    this.sombra(sombra);
    this.buf = new Float32Array(16 * NOSSOS); this.virar(0); this.#limpar();
  }
  #provar({ p, u }) {
    const g = this.g, cor = new Uint8Array(4), [{ t, fb }] = this.mapas;
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.clear(g.DEPTH_BUFFER_BIT); g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(0, 0, 1, 1); g.disable(g.DEPTH_TEST); g.useProgram(p); g.uniform1i(u.uSombra, 0); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, cor); return cor[0] > 200;
  }
  sombra(lado) {
    const g = this.g; this.lado = lado; this.velha = true;
    // Dois mapas: um só com o que não se mexe, desenhado uma vez, e o do quadro, que parte dele.
    this.mapas = [0, 1].map((i) => {
      const { t: antiga, fb = g.createFramebuffer() } = this.mapas?.[i] ?? {}; if (antiga) g.deleteTexture(antiga);
      const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, lado, lado, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null);
      const filtro = this.compara ? g.LINEAR : g.NEAREST; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filtro], [g.TEXTURE_MAG_FILTER, filtro], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, this.compara ? g.COMPARE_REF_TO_TEXTURE : g.NONE]]) g.texParameteri(g.TEXTURE_2D, k, v);
      g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
      return { t, fb };
    });
  }
  /** Modelos que nunca se mexem: a sombra deles é desenhada uma vez só. */
  fixar(modelos) { this.fixos = modelos.map((modelo) => ({ modelo, ossos: [ID], tinta: [1, 1, 1], flash: [1, 1, 1, 0] })); this.velha = true; }
  /** O sol acompanha a câmera: a luz vem sempre da esquerda de quem olha. */
  virar(volta) {
    const c = Math.cos(volta), s = Math.sin(volta); this.velha = true; this.sol = [SOL[0] * c + SOL[2] * s, SOL[1], SOL[2] * c - SOL[0] * s];
    this.luz = M.vezes(M.reta(this.area[0], this.area[1], 1, 40), M.olhar(this.sol.map((v) => v * 20), [0, 0, 0], [0, 0, -1]));
  }
  modelo({ dados, I, ...resto }) {
    const g = this.g, vao = g.createVertexArray(); g.bindVertexArray(vao);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, dados, g.STATIC_DRAW);
    [[3, g.FLOAT, false, 0], [3, g.BYTE, true, 12], [4, g.UNSIGNED_BYTE, true, 16], [2, g.UNSIGNED_BYTE, true, 20]].forEach(([n, t, norma, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, norma, PASSO, o); });
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW); g.bindVertexArray(null);
    return { vao, n: I.length, tipo: I.BYTES_PER_ELEMENT === 4 ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, ...resto };
  }
  foto(img, anterior) {
    const g = this.g, t = anterior ?? g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    const a = g.getExtension('EXT_texture_filter_anisotropic'); if (a) g.texParameterf(g.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  }
  por(modelo, ossos, { tinta = [1, 1, 1], flash = [1, 1, 1, 0], sombra = true } = {}) { this.fila.push({ modelo, ossos, tinta, flash, sombra }); }
  #limpar() { this.fila = []; this.aros = []; this.bolhas = []; this.faixa = null; }
  #ossos(u, l) { const b = this.buf; for (let i = 0; i < NOSSOS; i++) b.set(l[i] ?? l[0] ?? ID, i * 16); this.g.uniformMatrix4fv(u, false, b); }
  #malha(q) { const g = this.g; g.bindVertexArray(q.modelo.vao); g.drawElements(g.TRIANGLES, q.modelo.n, q.modelo.tipo, 0); }
  camera(vp, olho) { this.vp = vp; this.olho = olho; }
  desenhar({ fundo = [0, 0, 0, 0], chao, meio, vira = 1 }) {
    const { g, pr } = this;
    g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); g.disable(g.BLEND); g.depthMask(true);
    const [quadro, parado] = this.mapas, L = this.lado;
    g.viewport(0, 0, L, L); g.useProgram(pr.so.p); g.uniformMatrix4fv(pr.so.u.uVP, false, this.luz); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
    if (this.velha) { this.velha = false; g.bindFramebuffer(g.FRAMEBUFFER, parado.fb); g.clear(g.DEPTH_BUFFER_BIT); for (const q of this.fixos) { this.#ossos(pr.so.u.uOssos, q.ossos); this.#malha(q); } }
    g.bindFramebuffer(g.READ_FRAMEBUFFER, parado.fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, quadro.fb); g.blitFramebuffer(0, 0, L, L, 0, 0, L, L, g.DEPTH_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, quadro.fb);
    for (const q of this.fila) if (q.sombra) { this.#ossos(pr.so.u.uOssos, q.ossos); this.#malha(q); }
    g.disable(g.POLYGON_OFFSET_FILL);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.tela.width, this.tela.height); g.clearColor(...fundo); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, quadro.t); g.activeTexture(g.TEXTURE0);
    g.disable(g.CULL_FACE); g.bindVertexArray(this.plano);
    if (chao) { const { p, u } = pr.chao; g.useProgram(p); g.bindTexture(g.TEXTURE_2D, chao); g.uniform1i(u.uFoto, 0); g.uniform1i(u.uSombra, 1); g.uniformMatrix4fv(u.uVP, false, this.vp); g.uniformMatrix4fv(u.uLuz, false, this.luz); g.uniform2fv(u.uMeio, meio); g.uniform1f(u.uVira, vira); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false);
    if (this.faixa) { const { p, u } = pr.faixa; g.useProgram(p); g.uniformMatrix4fv(u.uVP, false, this.vp); g.uniform4fv(u.uCaixa, this.faixa.caixa); g.uniform1f(u.uA, this.faixa.a); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    if (this.aros.length) { const { p, u } = pr.aro; g.useProgram(p); g.uniformMatrix4fv(u.uVP, false, this.vp); for (const a of this.aros) { g.uniform4f(u.uOnde, a.x, 0.012, a.z, a.r); g.uniform4f(u.uCor, ...a.cor, a.a ?? 1); g.uniform1f(u.uFino, a.fino ?? 0.82); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } }
    g.depthMask(true); g.disable(g.BLEND); g.enable(g.CULL_FACE);
    const { p, u } = pr.bicho; g.useProgram(p); g.uniformMatrix4fv(u.uVP, false, this.vp); g.uniformMatrix4fv(u.uLuz, false, this.luz); g.uniform3fv(u.uCam, this.olho); g.uniform3fv(u.uSol, this.sol); g.uniform1i(u.uSombra, 1);
    for (const q of [...this.fixos, ...this.fila]) { g.uniform3fv(u.uTinta, q.tinta); g.uniform4fv(u.uFlash, q.flash); this.#ossos(u.uOssos, q.ossos); this.#malha(q); }
    if (this.bolhas.length) { const { p, u } = pr.escudo; g.enable(g.BLEND); g.depthMask(false); g.useProgram(p); g.uniformMatrix4fv(u.uVP, false, this.vp); g.uniform3fv(u.uCam, this.olho); for (const q of this.bolhas) { g.uniform3fv(u.uTinta, q.tinta); g.uniform1f(u.uAlfa, q.a); this.#ossos(u.uOssos, q.ossos); this.#malha(q); } g.depthMask(true); g.disable(g.BLEND); }
    g.bindVertexArray(null); this.#limpar();
  }
}
