// A carta precisa cair onde o dedo soltou: do campo para a tela e de volta, em todo formato de tela.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUNDO, BEIRA } from '../docs/jogo/dados.js';

globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.devicePixelRatio = 2;
const { Arena3D } = await import('../docs/tres/arena3d.js');

const TELAS = { 'celular em pé': [390, 522], 'celular estreito': [320, 400], 'celular deitado': [844, 210], computador: [1280, 535], 'monitor largo': [1920, 760] };
const nada = () => {};
function arena([w, h], time) {
  const a = Object.create(Arena3D.prototype);
  const campo = { clientWidth: w, clientHeight: h, getBoundingClientRect: () => ({ left: 13, top: 82, width: w, height: h }) };
  Object.assign(a, { campo, time, modo: 2, nivel: 0, medida: '', tela: {}, ar: {}, motor: { virar: nada, camera: nada } });
  a.ajustar();
  return a;
}
const soltarEm = (a, x, y) => { const [tx, ty] = a.naTela(((l) => [l[0], 0, l[1]])(a.lugar(x, y))); return a.mundo(tx + 13, ty + 82); };

for (const [nome, tela] of Object.entries(TELAS)) for (const time of [0, 1]) {
  test(`${nome}, time ${time}: a carta cai onde foi solta`, () => {
    const a = arena(tela, time), x = (meu) => (time ? MUNDO.L - meu : meu);
    for (let meu = BEIRA.x[0]; meu <= BEIRA.x[1]; meu += 40) for (let y = BEIRA.y[0]; y <= BEIRA.y[1]; y += 40) {
      const p = soltarEm(a, x(meu), y);
      assert.ok(p && Math.hypot(p.x - x(meu), p.y - y) < 1, `soltou em ${x(meu)},${y} e foi para ${p?.x},${p?.y}`);
    }
    // No lado do inimigo, vale a linha do meio na mesma altura.
    const p = soltarEm(a, x(1200), 300);
    assert.ok(Math.abs(p.x - x(MUNDO.limite)) < 1 && Math.abs(p.y - 300) < 1);
    // Em qualquer canto da arena a carta cai em algum lugar permitido; fora dela, volta para a mão.
    for (const [fx, fy] of [[0.01, 0.01], [0.99, 0.01], [0.01, 0.99], [0.99, 0.99]]) {
      const q = a.mundo(13 + tela[0] * fx, 82 + tela[1] * fy), meu = time ? MUNDO.L - q.x : q.x;
      assert.ok(meu >= BEIRA.x[0] && meu <= BEIRA.x[1] && q.y >= BEIRA.y[0] && q.y <= BEIRA.y[1]);
    }
    assert.equal(a.mundo(13 + tela[0] / 2, 82 + tela[1] + 20), null);
  });
}
