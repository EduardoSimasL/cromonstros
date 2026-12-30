// Junta os moldes e monta cada bicho no tamanho certo para a sua forma.
import { esculpir } from './massa.js';
import { MOLDES_A } from './moldes-a.js';
import { MOLDES_B } from './moldes-b.js';
import { MOLDES_C } from './moldes-c.js';

export const MOLDES = { ...MOLDES_A, ...MOLDES_B, ...MOLDES_C };
// Filhote cabe folgado no caminho, jovem ocupa o caminho e fera passa dele.
const PORTE = [0.95, 1.3, 1.75];
export function esculpirBicho(id, forma, grosso = 1) {
  const { tam = 1, ...molde } = MOLDES[id][forma](), m = esculpir({ ...molde, grosso });
  // Mesma área para todos; quem é muito alto ou muito largo encolhe até caber.
  const p = PORTE[forma] * tam;
  m.escala = Math.min(p / Math.sqrt(2 * m.largo * m.alto), (p * 1.12) / m.alto, (p * 1.25) / (2 * m.largo));
  return m;
}
