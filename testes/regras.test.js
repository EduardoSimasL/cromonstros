import test from 'node:test';
import assert from 'node:assert/strict';
import { TABELA } from '../docs/jogo/tipos.js';
import { CARTAS, IDS_CARTAS, TIPOS, BARALHO_PADRAO, MUNDO, REGRAS, multiplicador, baralhoValido } from '../docs/jogo/dados.js';
import { Partida, TIPOS_ESCUDO } from '../docs/jogo/simulacao.js';

const nova = (modo = 1, bot = false, puxar = undefined) => new Partida({
  modo, semente: 3, puxar,
  jogadores: Array.from({ length: modo * 2 }, (_, i) => ({ id: `j${i}`, nome: `J${i}`, time: i < modo ? 0 : 1, baralho: BARALHO_PADRAO, bot })),
});
const soltar = (p, j, carta, x, y) => {
  p.jogadores[j].mao[0] = carta; p.jogadores[j].energia = 10;
  assert.equal(p.jogar(`j${j}`, 0, x, y), 'ok');
  return p.monstros.at(-1);
};
const rodar = (p, s) => { for (let i = 0; i < s / 0.05; i++) p.tick(); };

test('a tabela tem os 18 tipos, com dobro, metade e imunidade', () => {
  assert.deepEqual(Object.keys(TABELA).sort(), Object.keys(TIPOS).sort());
  assert.equal(multiplicador('agua', ['fogo']), 2);
  assert.equal(multiplicador('fogo', ['agua']), 0.5);
  assert.equal(multiplicador('eletrico', ['terra']), 0);
  assert.equal(multiplicador('lutador', ['fantasma']), 0);
  assert.equal(multiplicador('pedra', ['inseto', 'voador']), 4);
});

test('todo escudo possível pode ser quebrado com vantagem', () => {
  assert.equal(TIPOS_ESCUDO.length, 18);
  assert.equal(new Set(IDS_CARTAS.map((c) => CARTAS[c].tipos[0])).size, IDS_CARTAS.length);
});

test('valida baralho', () => {
  assert.ok(baralhoValido(BARALHO_PADRAO));
  assert.ok(!baralhoValido(BARALHO_PADRAO.slice(1)));
  assert.ok(!baralhoValido([...BARALHO_PADRAO.slice(1), 'luvante']));
  assert.ok(!baralhoValido([...BARALHO_PADRAO.slice(1), 'constructor']));
});

test('só cola do próprio lado, com energia e com números de verdade', () => {
  const p = nova();
  p.jogadores[0].energia = 10; p.jogadores[1].energia = 10;
  assert.equal(p.jogar('j0', 0, 1200, 380), 'lugar');
  assert.equal(p.jogar('j1', 0, 400, 380), 'lugar');
  assert.equal(p.jogar('j0', 0, NaN, 380), 'lugar');
  assert.equal(p.jogar('j0', '__proto__', 400, 380), 'carta');
  p.jogadores[0].energia = 0;
  assert.equal(p.jogar('j0', 0, 400, 380), 'energia');
});

test('o tipo certo quebra o escudo na metade dos golpes', () => {
  const golpes = (tipo) => {
    const p = nova();
    p.coracoes[1].roda = [tipo, tipo];
    p.coracoes[1].recarga = 1e9;
    soltar(p, 0, 'baldrego', 700, 380).x = 1350;
    let n = 0;
    while (p.coracoes[1].exposto <= 0 && n < 4000) { p.tick(); n++; }
    return n;
  };
  const certo = golpes('fogo'), neutro = golpes('normal'), errado = golpes('planta');
  assert.ok(certo < neutro && neutro < errado, `${certo} ${neutro} ${errado}`);
});

test('com escudo de pé o coração não perde vida', () => {
  const p = nova();
  p.coracoes[1].recarga = 1e9; p.coracoes[1].escudo = p.coracoes[1].maxEscudo = 1e9;
  soltar(p, 0, 'luvante', 700, 380).x = 1350;
  rodar(p, 10);
  assert.equal(p.coracoes[1].vida, REGRAS.coracao);
});

test('luta faz evoluir até a terceira forma', () => {
  const p = nova();
  p.coracoes[1].recarga = 1e9; p.coracoes[1].escudo = p.coracoes[1].maxEscudo = 1e9;
  const m = soltar(p, 0, 'fiozo', 700, 380); m.x = 1300;
  rodar(p, 60);
  assert.equal(m.forma, 2);
  assert.ok(m.max > CARTAS.fiozo.vida * 1.6);
});

test('terra não acerta quem voa e bigorno não anda', () => {
  const p = nova();
  const b = soltar(p, 0, 'bigorno', 500, 300);
  rodar(p, 5);
  assert.equal(b.x, 500);
  const v = soltar(p, 1, 'pipaco', 1000, 195);
  const vida = v.vida;
  p.monstros.splice(p.monstros.indexOf(b), 1);
  soltar(p, 0, 'cavuco', 720, 195);
  rodar(p, 3);
  assert.equal(v.vida, vida);
});

// Um corredor na trilha de cima e uma isca colada entre as trilhas; devolve onde ele termina.
const puxada = (modo, puxar, yIsca) => {
  const p = nova(modo, false, puxar);
  p.coracoes.forEach((c) => { c.recarga = 1e9; });
  const m = soltar(p, modo, 'luvante', 900, modo === 1 ? 195 : 135);
  const antes = m.trilha;
  const isca = soltar(p, 0, 'bigorno', 640, yIsca);
  let brigou = false;
  for (let i = 0; i < 160; i++) { p.tick(); brigou ||= m.alvo === isca; if (brigou && i > 70) isca.vida = 0; }
  return { antes, depois: m.trilha, brigou, m };
};

test('no 3v3 a trilha vizinha só distrai quem está perto', () => {
  const p = nova(3);
  p.coracoes.forEach((c) => { c.recarga = 1e9; });
  const a = soltar(p, 0, 'fiozo', 700, 135), b = soltar(p, 3, 'fiozo', 900, 380);
  for (let i = 0; i < 60; i++) { p.tick(); assert.ok(a.alvo !== b && b.alvo !== a); }
  const q = nova(3);
  const c = soltar(q, 0, 'fiozo', 740, 240), d = soltar(q, 3, 'fiozo', 860, 280);
  rodar(q, 2);
  assert.ok(c.alvo === d || d.alvo === c);
});

test('puxar ligado troca a trilha; desligado volta para a original', () => {
  for (const [modo, y] of [[1, 390], [3, 290]]) {
    const com = puxada(modo, true, y), sem = puxada(modo, false, y);
    assert.ok(com.brigou && sem.brigou, `modo ${modo}: a isca precisa atrair`);
    assert.equal(sem.depois, sem.antes);
    assert.notEqual(com.depois, com.antes, `modo ${modo}`);
  }
});

test('isca longe da trilha não puxa ninguém', () => {
  const r = puxada(3, true, 620);
  assert.equal(r.brigou, false);
  assert.equal(r.depois, r.antes);
});

test('molhado + elétrico dá choque', () => {
  const p = nova();
  const alvo = soltar(p, 1, 'baldrego', 900, 195);
  alvo.entra = 0; alvo.molhado = 100;
  soltar(p, 0, 'fiozo', 700, 195);
  const nomes = [];
  for (let i = 0; i < 80; i++) { p.tick(); nomes.push(...p.tirarEventos().filter((e) => e.e === 'combo').map((e) => e.n)); }
  assert.ok(nomes.includes('choque'));
});

for (const modo of [1, 2, 3]) {
  test(`bots terminam uma partida ${modo}v${modo} sem sair do mapa`, () => {
    const p = nova(modo, true);
    while (!p.fim && p.tempo < 400) {
      p.tick(); p.tirarEventos();
      for (const m of p.monstros) assert.ok(m.x >= 0 && m.x <= MUNDO.L && m.y >= 0 && m.y <= MUNDO.A && Number.isFinite(m.vida));
    }
    assert.ok(p.fim && p.fim.tempo <= REGRAS.duracao + REGRAS.prorrogacao + 1);
  });
}

test('a partida copiada continua igual à original', () => {
  for (const modo of [1, 3]) {
    const a = nova(modo, true);
    for (let i = 0; i < 1300; i++) a.tick();
    assert.ok(a.monstros.length && !a.fim);
    a.tirarEventos();
    const b = Partida.importar(a.exportar());
    for (let i = 0; i < 900 && !a.fim; i++) {
      a.tick(); b.tick();
      assert.deepEqual(b.retrato(b.tirarEventos()), a.retrato(a.tirarEventos()));
    }
    assert.deepEqual(b.fim, a.fim);
  }
});
