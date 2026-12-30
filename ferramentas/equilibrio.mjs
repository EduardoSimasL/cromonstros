// Bot contra bot: mede duração, empates e força de cada carta. Uso: npm run equilibrio [partidas] [modo]
import { Partida, sorteador } from '../docs/jogo/simulacao.js';
import { IDS_CARTAS, TAM_BARALHO, MODOS } from '../docs/jogo/dados.js';

const N = Number(process.argv[2] ?? 400);
const sorte = sorteador(7);
const baralho = () => [...IDS_CARTAS].map((c) => [sorte(), c]).sort((a, b) => a[0] - b[0]).slice(0, TAM_BARALHO).map((p) => p[1]);

for (const modo of process.argv[3] ? [Number(process.argv[3])] : Object.keys(MODOS).map(Number)) {
  const uso = Object.fromEntries(IDS_CARTAS.map((c) => [c, { v: 0, j: 0, dano: 0 }]));
  const r = { a: 0, b: 0, empate: 0, coracao: 0, prorrogacao: 0, tempo: 0, quebras: 0, evol: [0, 0], pico: 0, ms: 0, ticks: 0 };
  for (let n = 0; n < N; n++) {
    const jogadores = Array.from({ length: modo * 2 }, (_, i) => ({ id: i, nome: `B${i}`, time: i < modo ? 0 : 1, baralho: baralho(), bot: true }));
    const p = new Partida({ modo, jogadores, semente: n + 1 });
    const t0 = performance.now();
    while (!p.fim) {
      p.tick(); r.ticks++;
      for (const e of p.tirarEventos()) {
        if (e.e === 'escudoQuebrou') r.quebras++;
        if (e.e === 'evoluiu') r.evol[e.f - 1]++;
      }
      r.pico = Math.max(r.pico, p.monstros.length);
    }
    r.ms += performance.now() - t0;
    r[p.fim.vencedor === null ? 'empate' : p.fim.vencedor ? 'b' : 'a']++;
    if (p.fim.motivo in r) r[p.fim.motivo]++;
    r.tempo += p.fim.tempo;
    jogadores.forEach((j, i) => {
      for (const c of j.baralho) {
        uso[c].j++;
        uso[c].v += p.fim.vencedor === null ? 0.5 : p.fim.vencedor === j.time ? 1 : 0;
        uso[c].dano += p.jogadores[i].porCarta[c] ?? 0;
      }
    });
  }
  console.log(`\n${MODOS[modo].nome}: ${N} partidas | esquerda ${r.a} direita ${r.b} empate ${r.empate} | por coração ${r.coracao}, prorrogação ${r.prorrogacao}`);
  console.log(`  média ${(r.tempo / N).toFixed(0)}s, ${(r.quebras / N).toFixed(1)} escudos, evoluções ${(r.evol[0] / N).toFixed(1)}/${(r.evol[1] / N).toFixed(1)}, pico ${r.pico} monstros, ${(r.ms / r.ticks).toFixed(3)} ms por tick`);
  console.log('  ' + IDS_CARTAS.map((c) => [c, uso[c].v / uso[c].j, uso[c].dano / uso[c].j]).sort((a, b) => b[1] - a[1])
    .map(([c, v, d]) => `${c} ${(v * 100).toFixed(0)}% (${Math.round(d)})`).join('  '));
}
