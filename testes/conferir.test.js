import test from 'node:test';
import assert from 'node:assert/strict';
import { conferir, conferirPedido } from '../docs/conferir.js';
import { Comando } from '../docs/comando.js';
import { Partida } from '../docs/jogo/simulacao.js';
import { BARALHO_PADRAO as baralho, IDS_CARTAS } from '../docs/jogo/dados.js';

const eu = 'aaaaaaaaa1', outro = 'aaaaaaaaa2', contexto = { codigo: 'ABCD', eu };
const json = (o) => JSON.parse(JSON.stringify(o));

function gravar(modo, semente, cada) {
  const c = new Comando({ eu: outro, codigo: 'ABCD', modo, tempos: {}, visivel: () => true, emitir: (m) => cada(json(m)) });
  c.sentar(outro, 'Ana', baralho); c.sentar(eu, 'Bia', baralho);
  c.anunciar(); c.comecar(); c.fechar();
  const p = c.partida = new Partida({ modo, semente, jogadores: c.partida.jogadores.map((j, i) => ({ id: j.id, nome: j.nome, time: j.time, bot: true, nivel: 'dificil', baralho: IDS_CARTAS.slice((i * 3 + semente) % 11, (i * 3 + semente) % 11 + 8) })) });
  for (let n = 1; !p.fim; n++) {
    p.tick();
    if (n % 4 === 0) cada(json({ ...p.retrato(p.tirarEventos()), eus: { [eu]: p.particular(eu) } }));
    if (n % 40 === 0 && !p.fim) cada({ t: 'copia', copia: c.copia() });
  }
  cada(json({ t: 'fim', ...p.fim }));
}

test('nenhuma mensagem verdadeira é barrada nem alterada', () => {
  let n = 0, sinais = 0;
  const vistos = new Set();
  for (const modo of [1, 2, 3]) for (let s = 1; s <= 12; s++) gravar(modo, s, (m) => {
    const limpa = conferir(m, contexto);
    assert.ok(limpa, JSON.stringify(m).slice(0, 300));
    n++;
    if (m.t === 'estado') { for (const e of m.ev) vistos.add(e.e); for (const x of m.m) sinais |= x[7]; const { eus, ...resto } = m; assert.deepEqual(json(limpa), { ...resto, eu: eus[eu], ev: resto.ev.map((e) => { const { j, ...r } = e; return r; }) }); }
    else if (m.t !== 'inicio') assert.deepEqual(json(limpa), m);
  });
  assert.ok(n > 10000);
  for (const e of ['vento', 'sono', 'roubou', 'cura', 'raio', 'combo']) assert.ok(vistos.has(e), e);
  assert.equal(sinais, 1023);
});

test('campo adulterado nunca passa adiante', () => {
  const boas = {};
  gravar(3, 4, (m) => { if (!boas[m.t] || (m.t === 'estado' && m.m.length > 5 && m.ev.length > (boas.estado.ev?.length ?? 0)) || (m.t === 'copia' && m.copia.monstros.length > 5)) boas[m.t] = m; });
  boas.passo = { t: 'passo', sala: boas.sala, copia: boas.copia.copia };
  const isca = '"><img src=x onerror=alert(1)>';
  const folhas = (o, c = []) => (o && typeof o === 'object' ? [c, ...Object.entries(o).flatMap(([k, v]) => folhas(v, [...c, k]))] : [c]);
  let n = 0;
  for (const boa of Object.values(boas)) for (const caminho of folhas(boa)) {
    if (!caminho.length) continue;
    for (const v of [isca, [isca], { toString: isca }, null, 1e308, -1e308, 'constructor', '__proto__', 'x'.repeat(1e4), []]) {
      const m = structuredClone(boa);
      let a = m;
      for (const k of caminho.slice(0, -1)) a = a[k];
      a[caminho.at(-1)] = v;
      const limpa = conferir(m, contexto);
      n++;
      if (!limpa) continue;
      const s = JSON.stringify(limpa);
      assert.ok(!/[<>]|1e\+?308/.test(s) && !s.includes('x'.repeat(30)), `${boa.t}.${caminho.join('.')} = ${JSON.stringify(v)?.slice(0, 40)}`);
      if (limpa.copia) { const p = Partida.importar(limpa.copia); for (let i = 0; i < 3; i++) p.tick(); }
    }
  }
  assert.ok(n > 5000);
});

test('pedido estranho é ignorado', () => {
  for (const m of [null, [], 'x', {}, { t: 'constructor' }, { t: '__proto__' }, { t: 'jogar', i: 0, c: 'constructor', x: 1, y: 1 }, { t: 'jogar', i: 9, c: 'luvante', x: 1, y: 1 }, { t: 'jogar', i: 0, c: 'luvante', x: 1e308, y: 1 }, { t: 'frase', i: 'map' }, { t: 'lugar', i: 1e308 }]) assert.equal(conferirPedido(m), null);
  assert.equal(conferirPedido({ t: 'entrar', nome: '<img src=x onerror=1>', baralho }).nome, 'img src=x oner');
});
