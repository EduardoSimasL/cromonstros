// Efeitos sintetizados na hora; nenhum arquivo de áudio.
let ctx = null;
export let ligado = localStorage.getItem('som') !== '0';
export function alternarSom() { ligado = !ligado; localStorage.setItem('som', ligado ? '1' : '0'); return ligado; }
export function acordar() { if (!ctx) { try { ctx = new AudioContext(); } catch { return; } } if (ctx.state === 'suspended') ctx.resume(); }

const ultimos = {};
function nota(tipo, de, ate, dur, vol, atraso = 0) {
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
const SONS = {
  cola: () => { nota('square', 220, 90, 0.09, 0.06); nota('triangle', 500, 900, 0.08, 0.09, 0.05); },
  golpe: () => nota('triangle', 190, 70, 0.07, 0.08),
  forte: () => { nota('square', 320, 90, 0.1, 0.06); nota('triangle', 640, 200, 0.12, 0.08); },
  evolui: () => [392, 523, 659, 784].forEach((f, i) => nota('triangle', f, f, 0.14, 0.09, i * 0.06)),
  quebra: () => [900, 700, 480, 260].forEach((f, i) => nota('sawtooth', f, f / 2, 0.16, 0.06, i * 0.05)),
  combo: () => { nota('sawtooth', 200, 1200, 0.16, 0.05); nota('square', 1200, 300, 0.14, 0.04, 0.12); },
  nega: () => nota('square', 150, 120, 0.12, 0.05),
  vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota('triangle', f, f, 0.2, 0.11, i * 0.12)),
  derrota: () => [392, 330, 262, 196].forEach((f, i) => nota('triangle', f, f * 0.97, 0.28, 0.1, i * 0.18)),
};
export function tocar(nome) {
  if (!ligado || !ctx || ctx.state !== 'running') return;
  const agora = performance.now();
  if (agora - (ultimos[nome] ?? 0) < 70) return;
  ultimos[nome] = agora;
  SONS[nome]();
}
