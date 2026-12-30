// Lista de tudo o que se monta, pelo nome: 'fornalho0' (bicho e forma), 'jardim2' (trilhas) ou uma peça.
import { esculpir } from './massa.js';
import { PECAS, montarJardim } from './cenario.js';
import { MOLDES, esculpirBicho } from './bichos.js';

// Na arena o bicho é pequeno: quanto maior a forma, mais grosso o traço, para o celular aguentar um monte deles.
const GROSSO = [1.25, 1.35, 1.5];
export function fazer(nome) {
  if (Object.hasOwn(PECAS, nome)) return esculpir(PECAS[nome]());
  const n = Number(nome.at(-1)), id = nome.slice(0, -1);
  return id === 'jardim' ? montarJardim(n) : Object.hasOwn(MOLDES, id) ? esculpirBicho(id, n, GROSSO[n]) : null;
}
