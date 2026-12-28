// Busca na PokéAPI só as relações de dano entre os 18 tipos e grava em
// jogo/tipos.js. O jogo usa o arquivo gravado: não depende da API durante a partida.
import { writeFile } from 'node:fs/promises';

const TIPOS = {
  normal: 'normal', fogo: 'fire', agua: 'water', planta: 'grass', eletrico: 'electric',
  gelo: 'ice', lutador: 'fighting', veneno: 'poison', terra: 'ground', voador: 'flying',
  psiquico: 'psychic', inseto: 'bug', pedra: 'rock', fantasma: 'ghost', dragao: 'dragon',
  sombrio: 'dark', aco: 'steel', fada: 'fairy',
};
const paraNos = Object.fromEntries(Object.entries(TIPOS).map(([pt, en]) => [en, pt]));

const tabela = {};
for (const [pt, en] of Object.entries(TIPOS)) {
  const r = await fetch(`https://pokeapi.co/api/v2/type/${en}`);
  if (!r.ok) throw new Error(`PokéAPI respondeu ${r.status} para ${en}`);
  const { damage_relations: d } = await r.json();
  const nossos = (lista) => lista.map((t) => paraNos[t.name]).filter(Boolean);
  tabela[pt] = {
    forte: nossos(d.double_damage_to),
    fraco: nossos(d.half_damage_to),
    nulo: nossos(d.no_damage_to),
  };
}

await writeFile(
  new URL('../docs/jogo/tipos.js', import.meta.url),
  `// Gerado por "npm run tipos" a partir de https://pokeapi.co. Não edite à mão.\n` +
  `// forte = dano dobrado, fraco = metade, nulo = sem efeito.\n` +
  `export const TABELA = ${JSON.stringify(tabela, null, 2)};\n`,
);
console.log(Object.keys(tabela).length, 'tipos gravados');
