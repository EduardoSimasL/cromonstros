// Bot simples: defende quando é invadido e ataca com o tipo que quebra o escudo.
import { MUNDO, MODOS, CARTAS, multiplicador, yTrilha } from './dados.js';

const NIVEIS = {
  facil:   { ritmo: 3.2, atencao: 0.35, guarda: 7.5 },
  normal:  { ritmo: 1.7, atencao: 0.75, guarda: 6.5 },
  dificil: { ritmo: 0.8, atencao: 1,    guarda: 6 },
};

const contra = (carta, m) => {
  if (m.carta.voa && !carta.voa && carta.alcance < 100) return -5;
  return 2 * multiplicador(carta.tipos[0], m.carta.tipos) - multiplicador(m.carta.tipos[0], carta.tipos);
};

export function pensar(partida, j, dt) {
  j.pensa -= dt;
  if (j.pensa > 0) return;
  const nivel = NIVEIS[j.nivel] ?? NIVEIS.normal;
  const { sorte } = partida;
  j.pensa = nivel.ritmo * (0.7 + sorte() * 0.6);

  const atento = sorte() < nivel.atencao;
  const opcoes = j.mao.map((id, i) => ({ id, i, carta: CARTAS[id] })).filter((o) => o.carta.custo <= j.energia);
  if (!opcoes.length) return;
  const meu = (x) => (j.time ? MUNDO.L - x : x);
  const melhor = (nota) => opcoes.map((o) => ({ ...o, n: nota(o) + sorte() * (atento ? 0.8 : 5) })).sort((a, b) => b.n - a.n)[0];
  const solta = (o, x, y) => partida.jogar(j.id, o.i, meu(x), y);

  // Defesa: responde ao invasor mais avançado, se ainda faltar gente para segurar.
  const invasores = partida.monstros
    .filter((m) => m.time !== j.time && !m.enterrado && meu(m.x) < 760)
    .sort((a, b) => meu(a.x) - meu(b.x));
  if (invasores.length) {
    const m = invasores[0];
    const custoLa = invasores.filter((o) => o.trilha === m.trilha).reduce((s, o) => s + o.carta.custo / (o.carta.qtd ?? 1), 0);
    const custoCa = partida.monstros.filter((o) => o.time === j.time && o.trilha === m.trilha && meu(o.x) < 800)
      .reduce((s, o) => s + o.carta.custo / (o.carta.qtd ?? 1), 0);
    if (custoCa < custoLa + 0.5) {
      const o = melhor((c) => contra(c.carta, m) - c.carta.custo * 0.15 + (c.id === 'bigorno' ? 0.6 : 0) - (c.id === 'pipaco' ? 4 : 0));
      const recuo = o.carta.alcance > 100 ? 150 : 60;
      return solta(o, Math.max(170, Math.min(MUNDO.limite, meu(m.x) - recuo)), m.y + (sorte() - 0.5) * 60);
    }
  }

  // Ataque: aproveita coração exposto ou junta energia.
  const alvo = partida.coracoes[1 - j.time];
  const aberto = alvo.exposto > 3;
  if (j.energia < (aberto ? 3 : nivel.guarda) / (partida.ritmo > 1 ? 1.4 : 1)) return;
  // A caminhada leva tempo: mira o escudo que estará de pé na chegada.
  const escudo = alvo.troca < 9 ? partida.proximoEscudo(1 - j.time) : partida.tipoEscudo(1 - j.time);
  const o = melhor((c) => (c.id === 'bigorno' ? -6 : 0) + 1.6 * multiplicador(c.carta.tipos[0], [escudo]) + (c.carta.custo >= 4 ? 0.4 : 0));
  if (o.id === 'bigorno') return;
  const aliados = partida.monstros.filter((m) => m.time === j.time && meu(m.x) > 300);
  const trilha = aliados.length && sorte() < 0.65
    ? aliados[Math.floor(sorte() * aliados.length)].trilha
    : Math.floor(sorte() * MODOS[partida.modo].trilhas);
  const x = o.carta.alcance > 100 ? 520 : 680;
  solta(o, x, yTrilha(partida.modo, trilha, meu(x)) + (sorte() - 0.5) * 40);
}
