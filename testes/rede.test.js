import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { criarServidor } from '../servidor/index.js';
import { contagem } from '../servidor/repasse.js';
import { Mesa } from '../docs/mesa.js';
import { BARALHO_PADRAO as baralho, CARTAS } from '../docs/jogo/dados.js';

const tempos = { tique: 60, batida: 200, ausente: 900, vaga: 1500, mudoJogo: 500, mudoSala: 900, fila: 250, pedir: 150, avisar: 300, desistir: 3000, volta: 500, oculto: 300 };
const espera = { entrada: 1500, batida: 400, tentativa: 100 };
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

test('salas entre aparelhos', async (t) => {
  const srv = criarServidor();
  await new Promise((r) => srv.listen(0, r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const endereco = `${base.replace('http', 'ws')}/realtime/v1/websocket`;
  const abertas = [];
  // Um "aparelho": a mesa, o que a tela dele recebeu e o que ficou guardado no navegador.
  const aparelho = (memoria = { v: null }) => {
    const a = { caixa: [], memoria, visivel: true };
    a.mesa = new Mesa({
      endereco, tempos, espera, visivel: () => a.visivel, aoReceber: (m) => a.caixa.push(m),
      guarda: { ler: () => memoria.v && JSON.parse(memoria.v), gravar: (v) => { memoria.v = v && JSON.stringify(v); } },
    });
    a.espera = async (f, ms = 5000) => {
      const ok = typeof f === 'string' ? (m) => m.t === f : f;
      for (const fim = Date.now() + ms; Date.now() < fim; await dormir(10)) { const i = a.caixa.findIndex(ok); if (i >= 0) return a.caixa.splice(0, i + 1).at(-1); }
      throw new Error(`tempo esgotado: ${f}`);
    };
    a.ultimo = (tipo) => a.caixa.findLast((m) => m.t === tipo);
    // Some sem avisar, como celular sem bateria.
    a.morrer = () => { const m = a.mesa; m.comando?.fechar(); m.comando = null; m.canal?.fechar(); clearInterval(m.ronda); };
    abertas.push(a);
    return a;
  };
  const criar = async (modo, nome = 'Ana') => { const a = aparelho(); a.mesa.manda({ t: 'criar', modo, nome, baralho }); await a.espera((m) => m.t === 'rede' && m.on); a.codigo = a.mesa.codigo; return a; };
  const entrar = async (codigo, nome) => { const b = aparelho(); b.mesa.manda({ t: 'entrar', codigo, nome, baralho }); await b.espera('sala'); return b; };
  t.after(() => { abertas.forEach((a) => a.morrer()); srv.close(); srv.closeAllConnections(); });
  t.afterEach(() => abertas.splice(0).forEach((a) => a.morrer()));
  const cheia = (n) => (m) => m.t === 'sala' && m.lugares.filter((l) => l?.on).length === n;

  await t.test('não entrega arquivos de fora da pasta pública', async () => {
    for (const c of ['/../package.json', '/%2e%2e/package.json', '/jogo/../../servidor/index.js', '/..%2fservidor%2findex.js']) assert.equal((await fetch(base + c)).status, 404, c);
    assert.equal((await fetch(`${base}/jogo/dados.js`)).status, 200);
  });

  await t.test('nenhum endereço começa na raiz: o GitHub Pages publica numa subpasta', async () => {
    for (const f of await readdir(new URL('../docs/', import.meta.url), { recursive: true })) {
      if (!/\.(js|html|css|webmanifest)$/.test(f)) continue;
      assert.doesNotMatch(await readFile(new URL(`../docs/${f}`, import.meta.url), 'utf8'), /(from |src=|href=|fetch\(|import\(|url\(|start_url": )\s*["']\/(?!\/)/, f);
    }
  });

  await t.test('entram, jogam, e a carta aparece dos dois lados', async () => {
    const a = await criar(1, 'Ana<b>'), b = await entrar(a.codigo.toLowerCase(), 'Bia');
    const s = await a.espera(cheia(2));
    assert.deepEqual(s.lugares.map((l) => l.nome), ['Anab', 'Bia']);
    b.mesa.manda({ t: 'comecar' });
    await dormir(150);
    assert.equal(a.ultimo('inicio'), undefined);
    a.mesa.manda({ t: 'comecar' });
    const ia = await a.espera('inicio'), ib = await b.espera('inicio');
    assert.deepEqual([ia.time, ib.time], [0, 1]);
    const e = await b.espera((m) => m.t === 'estado' && m.k > 0.5);
    assert.equal(e.eu.h.length, 4);
    b.mesa.manda({ t: 'jogar', i: 0, c: e.eu.h[1], x: 1000, y: 300 }); // carta que não é a da posição
    b.mesa.manda({ t: 'jogar', i: 0, c: e.eu.h[0], x: 300, y: 300 });
    assert.equal((await b.espera((m) => m.t === 'recusado')).r, 'lugar');
    b.mesa.manda({ t: 'jogar', i: 0, c: e.eu.h[0], x: 1000, y: 300 });
    assert.equal((await a.espera((m) => m.t === 'estado' && m.m.length)).m[0][2], 1);
    await b.espera((m) => m.t === 'estado' && m.m.length && m.eu.h[0] !== e.eu.h[0]);
    const c = aparelho();
    c.mesa.manda({ t: 'entrar', codigo: a.codigo, nome: 'Caio', baralho });
    assert.match((await c.espera('erro')).texto, /já começou/);
  });

  await t.test('quem comanda some: o outro continua de onde parou, e ele volta como convidado', async () => {
    const a = await criar(1), b = await entrar(a.codigo, 'Bia');
    await a.espera(cheia(2));
    a.mesa.manda({ t: 'comecar' });
    await b.espera((m) => m.t === 'estado' && m.k > 2.6, 9000);
    a.morrer();
    const antes = b.caixa.findLast((m) => m.t === 'estado')?.k ?? 2.6;
    const i = await b.espera((m) => m.t === 'inicio');
    assert.equal(i.contagem, 0);
    assert.ok(i.estado.k > 1.5 && i.estado.k <= antes + 0.3, `retomou em ${i.estado.k}`);
    assert.ok(b.mesa.comando.partida.jogadores[0].bot, 'um bot cuida do lugar de quem caiu');
    const a2 = aparelho(a.memoria);
    assert.ok(a2.mesa.retomar());
    assert.equal((await a2.espera('inicio')).time, 0);
    await a2.espera((m) => m.t === 'estado' && m.eu);
    assert.equal(a2.mesa.comando, null);
    assert.equal(b.mesa.comando.partida.jogadores[0].bot, false);
  });

  await t.test('esconder a página passa o comando na hora, sem parar a partida', async () => {
    const a = await criar(1), b = await entrar(a.codigo, 'Bia');
    await a.espera(cheia(2));
    a.mesa.manda({ t: 'comecar' });
    await b.espera((m) => m.t === 'estado' && m.k > 0.6);
    a.visivel = false; a.mesa.mudouVisibilidade();
    const t0 = Date.now();
    await b.espera('inicio');
    assert.ok(Date.now() - t0 < 300);
    assert.ok(b.mesa.comando && !a.mesa.comando);
    a.visivel = true; a.mesa.mudouVisibilidade();
    await a.espera('inicio');
    await a.espera((m) => m.t === 'estado' && m.k > 1);
    assert.ok(b.mesa.comando && !a.mesa.comando);
  });

  await t.test('espiar outra tela por um instante não derruba a conexão nem perde a troca', async () => {
    const a = await criar(1), b = await entrar(a.codigo, 'Bia');
    await a.espera(cheia(2));
    a.mesa.manda({ t: 'comecar' });
    await b.espera((m) => m.t === 'estado' && m.k > 0.3);
    b.visivel = false; b.mesa.mudouVisibilidade();
    await dormir(60);
    b.visivel = true; b.mesa.mudouVisibilidade();
    assert.ok(b.mesa.canal.conectado);
    a.mesa.manda({ t: 'sair' });
    const t0 = Date.now();
    await b.espera('inicio');
    assert.ok(Date.now() - t0 < 200 && b.mesa.comando);
  });

  await t.test('quem dormiu comandando descobre a troca e obedece', async () => {
    const a = await criar(1), b = await entrar(a.codigo, 'Bia');
    await a.espera(cheia(2));
    a.mesa.manda({ t: 'comecar' });
    await b.espera((m) => m.t === 'estado' && m.k > 0.3);
    const enviar = a.mesa.canal.enviar;
    a.mesa.canal.enviar = () => {}; // surdo-mudo por um tempo
    const receber = a.mesa.canal.aoReceber; a.mesa.canal.aoReceber = () => {};
    await b.espera('inicio');
    a.mesa.canal.enviar = enviar; a.mesa.canal.aoReceber = receber;
    await dormir(2600); // sem ninguém por perto, quem comanda só dá sinal a cada 2 s
    assert.ok(b.mesa.comando && !a.mesa.comando);
    a.caixa.length = 0;
    await a.espera((m) => m.t === 'estado');
  });

  await t.test('sozinho, recarregar retoma a sala e o treino', async () => {
    const a = await criar(2);
    a.mesa.manda({ t: 'comecar' });
    await a.espera((m) => m.t === 'estado' && m.k > 0.5);
    a.mesa.fechando(); a.morrer();
    const a2 = aparelho(a.memoria);
    a2.mesa.retomar();
    assert.ok((await a2.espera('inicio')).estado.k > 0.4);
    assert.equal(a2.mesa.comando.partida.jogadores[0].bot, false);

    const s = aparelho();
    s.mesa.manda({ t: 'treinar', modo: 3, nivel: 'dificil', nome: 'Só', baralho });
    await s.espera((m) => m.t === 'estado' && m.k > 0.5);
    assert.equal(s.mesa.canal, null);
    s.mesa.fechando(); s.morrer();
    const s2 = aparelho(s.memoria);
    assert.ok(s2.mesa.retomar());
    assert.ok((await s2.espera('inicio')).estado.k > 0.4);
  });

  await t.test('código errado avisa, e a sala que acorda depois é encontrada', async () => {
    const c = aparelho();
    c.mesa.manda({ t: 'entrar', codigo: 'ZZZZ', nome: 'Caio', baralho });
    await c.espera('procurando');
    assert.match((await c.espera('erro')).texto, /Confira o código/);
    const a = await criar(1);
    a.mesa.canal.fechar(); // foi mandar o link no WhatsApp e o celular dormiu
    const b = aparelho();
    b.mesa.manda({ t: 'entrar', codigo: a.codigo, nome: 'Bia', baralho });
    await b.espera('procurando');
    a.mesa.canal.fechado = false; a.mesa.escondeu = -1e9; a.mesa.mudouVisibilidade();
    await b.espera(cheia(2));
  });

  await t.test('sair passa a sala adiante e libera o lugar; queda libera depois', async () => {
    const a = await criar(2), b = await entrar(a.codigo, 'Bia'), c = await entrar(a.codigo, 'Caio');
    await c.espera(cheia(3));
    a.mesa.manda({ t: 'sair' });
    const s = await c.espera(cheia(2));
    assert.equal(s.lugares[0], null);
    assert.equal(s.dono, s.lugares.find(Boolean).id);
    const quem = [b, c].filter((x) => x.mesa.comando);
    assert.equal(quem.length, 1);
    const outro = quem[0] === b ? c : b;
    outro.morrer();
    await quem[0].espera((m) => m.t === 'sala' && m.lugares.filter(Boolean).length === 1);
  });

  await t.test('a mesma pessoa em outra aba fecha a antiga', async () => {
    const a = await criar(1), b = await entrar(a.codigo, 'Bia');
    const b2 = aparelho({ v: b.memoria.v });
    b2.mesa.retomar();
    await b.espera('outraAba');
    await b2.espera(cheia(2));
  });

  await t.test('3v3 acomoda seis, recusa o sétimo e cabe no limite de mensagens', async () => {
    const a = await criar(3);
    const l = [];
    for (let i = 0; i < 5; i++) l.push(await entrar(a.codigo, `P${i}`));
    const g = aparelho();
    g.mesa.manda({ t: 'entrar', codigo: a.codigo, nome: 'G', baralho });
    assert.match((await g.espera('erro')).texto, /cheia/);
    // Sinal de vida no ritmo real, para medir como em uma partida de verdade.
    for (const x of [a, ...l]) Object.assign(x.mesa.tempos, { tique: 1000, batida: 4000, ausente: 11000, mudoJogo: 5000 });
    a.mesa.manda({ t: 'comecar' });
    for (const x of l) x.time = (await x.espera('inicio')).time;
    await l[4].espera((m) => m.t === 'estado' && m.k > 0.2);
    const m0 = contagem.mensagens, b0 = contagem.bytes, t0 = Date.now();
    for (let i = 0; i < 16; i++) {
      await dormir(500);
      const x = l[i % 5], e = x.ultimo('estado');
      const k = e?.eu ? e.eu.h.findIndex((c) => CARTAS[c].custo <= e.eu.n) : -1;
      if (k >= 0) x.mesa.manda({ t: 'jogar', i: k, c: e.eu.h[k], x: x.time ? 1000 : 600, y: 300 });
    }
    const s = (Date.now() - t0) / 1000, porSegundo = (contagem.mensagens - m0) / s;
    t.diagnostic(`3v3: ${porSegundo.toFixed(1)} mensagens/s, ${((contagem.bytes - b0) / s / 5 / 1024).toFixed(1)} KB/s por aparelho`);
    assert.ok(porSegundo < 50, `${porSegundo}`);
  });
});
