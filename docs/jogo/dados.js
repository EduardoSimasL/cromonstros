// Cartas, tipos e regras.
import { TABELA } from './tipos.js';

export const MUNDO = { L: 1600, A: 760, coracaoX: 120, coracaoY: 380, raioCoracao: 62, limite: 740 };
// Onde uma carta pode cair, visto por quem joga: x do próprio fundo até a linha do meio.
export const BEIRA = { x: [60, MUNDO.limite], y: [50, MUNDO.A - 30] };
export const TICK = 0.05;

export const TIPOS = {
  normal:   { nome: 'Normal',   cor: '#a59f8f' },
  fogo:     { nome: 'Fogo',     cor: '#ef5a2f' },
  agua:     { nome: 'Água',     cor: '#2f82e6' },
  planta:   { nome: 'Planta',   cor: '#3fa64b' },
  eletrico: { nome: 'Elétrico', cor: '#f4b90a' },
  gelo:     { nome: 'Gelo',     cor: '#4fc6dc' },
  lutador:  { nome: 'Lutador',  cor: '#c8324a' },
  veneno:   { nome: 'Veneno',   cor: '#9a48b8' },
  terra:    { nome: 'Terra',    cor: '#b9743a' },
  voador:   { nome: 'Voador',   cor: '#8aa4ec' },
  psiquico: { nome: 'Psíquico', cor: '#f0609a' },
  inseto:   { nome: 'Inseto',   cor: '#93ab1c' },
  pedra:    { nome: 'Pedra',    cor: '#8f8162' },
  fantasma: { nome: 'Fantasma', cor: '#6a5aa8' },
  dragao:   { nome: 'Dragão',   cor: '#4a4fd0' },
  sombrio:  { nome: 'Sombrio',  cor: '#55474a' },
  aco:      { nome: 'Aço',      cor: '#7391a3' },
  fada:     { nome: 'Fada',     cor: '#e58fd0' },
};
export const ORDEM_TIPOS = Object.keys(TIPOS);

// Multiplicador igual ao da tabela: 2, 1, 0,5 ou 0 por tipo do alvo. Dois tipos multiplicam.
export function multiplicador(ataque, tiposAlvo) {
  const t = TABELA[ataque];
  return tiposAlvo.reduce((m, alvo) =>
    m * (t.forte.includes(alvo) ? 2 : t.fraco.includes(alvo) ? 0.5 : t.nulo.includes(alvo) ? 0 : 1), 1);
}
export const fraquezasDe = (tipo) => ORDEM_TIPOS.filter((a) => multiplicador(a, [tipo]) > 1);

// O primeiro tipo é o do ataque; todos contam na defesa.
// alcance é medido de borda a borda, em unidades do mundo.
export const CARTAS = {
  fornalho:  { nome: 'Fornalho',  tipos: ['fogo', 'pedra'],     custo: 4, vida: 640,  dano: 78, cadencia: 1.3, alcance: 185, vel: 58, raio: 30,
               poder: 'Brasa solta', texto: 'Cospe brasas de longe e deixa o alvo queimando.' },
  luvante:   { nome: 'Luvante',   tipos: ['lutador'],           custo: 3, vida: 500,  dano: 80, cadencia: 1.0, alcance: 24,  vel: 112, raio: 26,
               poder: 'Primeiro round', texto: 'Muito rápido. O primeiro soco em cada alvo vale por dois.' },
  baldrego:  { nome: 'Baldrego',  tipos: ['agua'],              custo: 5, vida: 1750, dano: 92, cadencia: 1.4, alcance: 26,  vel: 48, raio: 36,
               poder: 'Balde cheio', texto: 'Protege aliados próximos de 25% do dano e molha quem ataca.' },
  meiucha:   { nome: 'Meiúcha',   tipos: ['fantasma'],          custo: 4, vida: 520,  dano: 58, cadencia: 1.2, alcance: 200, vel: 60, raio: 26,
               poder: 'Aconchego', texto: 'A meia perdida. Cura os aliados ao redor sem parar.' },
  repolhao:  { nome: 'Repolhão',  tipos: ['planta'],            custo: 3, vida: 860,  dano: 72, cadencia: 1.4, alcance: 28,  vel: 48, raio: 34,
               poder: 'Rebrota', texto: 'Lento e teimoso: recupera vida o tempo todo.' },
  fiozo:     { nome: 'Fiozo',     tipos: ['eletrico'],          custo: 3, vida: 400,  dano: 60, cadencia: 1.2, alcance: 195, vel: 66, raio: 26,
               poder: 'Extensão', texto: 'O choque pula para mais dois inimigos próximos.' },
  prendelas: { nome: 'Prendelas', tipos: ['inseto', 'voador'],  custo: 2, vida: 135,  dano: 36, cadencia: 0.9, alcance: 50,  vel: 104, raio: 16, qtd: 3, voa: true,
               poder: 'Revoada', texto: 'Três prendedores voadores. Frágeis, mas cercam o alvo.' },
  moenda:    { nome: 'Moenda',    tipos: ['pedra'],             custo: 4, vida: 900,  dano: 84, cadencia: 1.3, alcance: 26,  vel: 56, raio: 34,
               poder: 'Ladeira abaixo', texto: 'Entra rolando e atropela o primeiro grupo que encontrar.' },
  bigorno:   { nome: 'Bigorno',   tipos: ['aco'],               custo: 3, vida: 780,  dano: 58, cadencia: 0.9, alcance: 235, vel: 0,  raio: 34, dura: 28,
               poder: 'Posto fixo', texto: 'Não anda. Defende o lugar com faíscas por 28 segundos.' },
  pipaco:    { nome: 'Pipaço',    tipos: ['voador'],            custo: 3, vida: 740,  dano: 116, cadencia: 1.1, alcance: 60,  vel: 100, raio: 26, voa: true,
               poder: 'Linha reta', texto: 'Ignora os monstros e voa direto para o coração.' },
  picolino:  { nome: 'Picolino',  tipos: ['gelo'],              custo: 3, vida: 440,  dano: 58, cadencia: 1.1, alcance: 190, vel: 62, raio: 26,
               poder: 'Dor de dente', texto: 'Cada acerto deixa o alvo 40% mais lento.' },
  cavuco:    { nome: 'Cavuco',    tipos: ['terra'],             custo: 4, vida: 720,  dano: 100, cadencia: 1.2, alcance: 26, vel: 88, raio: 30,
               poder: 'Por baixo', texto: 'Cava pela trilha sem ser visto e sai batendo em área.' },
  almofara:  { nome: 'Almofara',  tipos: ['normal'],            custo: 4, vida: 1500, dano: 60, cadencia: 1.3, alcance: 26,  vel: 50, raio: 36,
               poder: 'Colo', texto: 'Aguenta muito. Os inimigos por perto preferem bater nela.' },
  gambule:   { nome: 'Gambule',   tipos: ['veneno'],            custo: 4, vida: 840,  dano: 54, cadencia: 1.2, alcance: 26,  vel: 58, raio: 30,
               poder: 'Chá passado', texto: 'Solta um vapor que envenena quem fica junto. Castiga amontoado.' },
  abajuru:   { nome: 'Abajuru',   tipos: ['psiquico'],          custo: 4, vida: 460,  dano: 64, cadencia: 1.3, alcance: 205, vel: 58, raio: 26,
               poder: 'Apaga a luz', texto: 'De tempos em tempos, põe um inimigo para dormir.' },
  guardrago: { nome: 'Guardrago', tipos: ['dragao'],            custo: 5, vida: 820,  dano: 88, cadencia: 1.3, alcance: 110, vel: 62, raio: 34, voa: true,
               poder: 'Vento contra', texto: 'Voa e sopra. Cada golpe empurra o inimigo para trás.' },
  gatuno:    { nome: 'Gatuno',    tipos: ['sombrio'],           custo: 2, vida: 380,  dano: 62, cadencia: 0.9, alcance: 24,  vel: 118, raio: 24,
               poder: 'Mão leve', texto: 'Rápido e frágil. Cada nocaute rouba 1 moeda do rival.' },
  novela:    { nome: 'Novelã',    tipos: ['fada'],              custo: 3, vida: 480,  dano: 46, cadencia: 1.2, alcance: 180, vel: 60, raio: 26,
               poder: 'Cachecol', texto: 'Enrola um amigo em lã, e o próximo golpe nele não dói.' },
};
export const IDS_CARTAS = Object.keys(CARTAS);
export const TAM_BARALHO = 8;
export const BARALHO_PADRAO = ['fornalho', 'luvante', 'baldrego', 'fiozo', 'prendelas', 'moenda', 'pipaco', 'picolino'];

// vizinha: distância máxima para brigar com quem está em outra trilha. Infinity = só vale a visão normal.
export const MODOS = {
  1: { nome: '1v1', trilhas: 2, energia: 1 / 2.3, fator: 1, vizinha: Infinity },
  2: { nome: '2v2', trilhas: 3, energia: 1 / 3.1, fator: 1.3, vizinha: 110 },
  3: { nome: '3v3', trilhas: 3, energia: 1 / 3.8, fator: 1.6, vizinha: 110 },
};

export const REGRAS = {
  duracao: 180, dobro: 60, prorrogacao: 60, energiaMax: 10, energiaInicial: 5,
  coracao: 3600, escudo: 1300, trocaEscudo: 20, exposto: 10,
  // true: depois de vencer, o monstro segue pela trilha onde o derrotado estava, então dá para puxar o inimigo.
  // false: ele sempre volta para a trilha em que foi colocado.
  puxar: true,
  coracaoAlcance: 250, coracaoDano: 62, coracaoCadencia: 1,
  // Evolução: dano causado, em relação à vida da carta (somando o grupo).
  evolui: [0.85, 2.4], bonusForma: [1, 1.3, 1.65],
};

const suave = (x) => {
  const t = Math.min(1, Math.max(0, (x - MUNDO.coracaoX) / (MUNDO.L - 2 * MUNDO.coracaoX)));
  return 1 - (1 - Math.sin(Math.PI * t)) ** 2.4;
};
export function yTrilha(modo, i, x) {
  const desvios = MODOS[modo].trilhas === 2 ? [-185, 185] : [-245, 0, 245];
  return MUNDO.coracaoY + desvios[i] * suave(x);
}
// Lugares marcados em volta do coração: fileiras em leque, da frente para trás. Cada bicho ocupa um só.
const FILEIRAS = [
  { r: 140, graus: [0, -50, 50, -98, 98] },
  { r: 232, graus: [-14, 14, -42, 42, -70, 70, -97, 97] },
  { r: 322, graus: [0, -21, 21, -42, 42, -63, 63, -84, 84] },
];
export const LUGARES = FILEIRAS.flatMap((f, fila) => f.graus.map((g) => ({ fila, x: Math.cos((g * Math.PI) / 180) * f.r, y: Math.sin((g * Math.PI) / 180) * f.r })));
export function trilhaMaisPerto(modo, x, y) {
  let melhor = 0, d = Infinity;
  for (let i = 0; i < MODOS[modo].trilhas; i++) {
    const di = Math.abs(yTrilha(modo, i, x) - y);
    if (di < d) { d = di; melhor = i; }
  }
  return melhor;
}
export function baralhoValido(b) {
  return Array.isArray(b) && b.length === TAM_BARALHO && new Set(b).size === TAM_BARALHO
    && b.every((c) => typeof c === 'string' && Object.hasOwn(CARTAS, c));
}
