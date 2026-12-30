// Monta um modelo por vez, fora da tela, para o jogo não travar.
import { fazer } from './fazer.js';
onmessage = ({ data: nome }) => {
  const m = fazer(nome), partes = m?.dados ? [m] : Object.values(m ?? {});
  postMessage({ nome, m }, partes.flatMap((p) => [p.dados, p.I.buffer]));
};
