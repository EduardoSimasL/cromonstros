// Monstros (desenhados em bichos.js) e símbolos dos 18 tipos.
import { TIPOS } from './jogo/dados.js';
import { DESENHOS } from './bichos.js';
import { pintar } from './pincel.js';

const prontos = new Map(), guardadas = new Set();
let paleta = null;
// Recortes e tintas são iguais em todas as cópias de um monstro: ficam uma vez só na página.
function guardarTintas(tintas) {
  if (typeof document === 'undefined') return;
  if (!paleta) {
    paleta = document.createElement('div');
    paleta.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    paleta.setAttribute('aria-hidden', 'true');
    document.body.append(paleta);
  }
  let novas = '';
  for (const [id, def] of tintas) if (!guardadas.has(id)) { guardadas.add(id); novas += def; }
  if (novas) paleta.insertAdjacentHTML('beforeend', `<svg width="0" height="0">${novas}</svg>`);
}

export function svgMonstro(id, forma = 0) {
  const nome = `${id}${forma}`;
  if (!prontos.has(nome)) {
    const { arte, tintas } = pintar(nome, DESENHOS[id][forma]);
    guardarTintas(tintas);
    prontos.set(nome, `<svg class="monstro m-${id}" viewBox="-86 -146 172 160" aria-hidden="true"><g class="arte">${arte}</g></svg>`);
  }
  return prontos.get(nome);
}

// Símbolos próprios para os 18 tipos, em caixa de 24.
const GLIFOS = {
  normal: '<circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff" stroke-width="3.4"/>',
  fogo: '<path d="M12,2C13,7 19,9 19,15A7,7 0 0 1 5,15C5,11 8,10 8,6C10,7 11,9 11,10C12,8 12,5 12,2Z"/>',
  agua: '<path d="M12,2C16,8 19,11 19,15A7,7 0 0 1 5,15C5,11 8,8 12,2Z"/>',
  planta: '<path d="M4,20C3,9 9,3 21,3C21,14 15,20 7,18L13,11L5,20Z"/>',
  eletrico: '<path d="M14,1L4,14H11L9,23L20,9H13Z"/>',
  gelo: '<path d="M12,2V22M3.5,7L20.5,17M20.5,7L3.5,17" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>',
  lutador: '<path d="M5,9V6A2,2 0 0 1 9,6A2,2 0 0 1 13,6A2,2 0 0 1 17,7V9A3,3 0 0 1 20,12V16A5,5 0 0 1 15,21H10A5,5 0 0 1 5,16Z"/>',
  veneno: '<path d="M9,2H15V8L20,17A3.5,3.5 0 0 1 17,22H7A3.5,3.5 0 0 1 4,17L9,8Z"/>',
  terra: '<path d="M2,19L8,8L12,14L15,10L22,19Z"/>',
  voador: '<path d="M2,8C9,3 17,4 22,4C21,9 18,12 14,13H18C16,17 12,18 8,17C5,16 2,13 2,8Z"/>',
  psiquico: '<path d="M12,12C12,9 16,9 16,12.5C16,17 8,17.500 7,12C6,5 17,3 20,10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>',
  inseto: '<path d="M12,7A5,6.500 0 1 1 11.990,7ZM8,6L5,2M16,6L19,2M6,12H2M22,12H18M7,17L3,20M17,17L21,20" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>',
  pedra: '<path d="M7,4H16L22,12L17,20H6L2,12Z"/>',
  fantasma: '<path d="M4,21V11A8,8 0 0 1 20,11V21L16,18L12,21L8,18Z"/><circle cx="9" cy="11" r="1.700" fill="var(--g)"/><circle cx="15" cy="11" r="1.700" fill="var(--g)"/>',
  dragao: '<path d="M3,3L9,8L12,3L15,8L21,3L19,14L12,22L5,14Z"/>',
  sombrio: '<path d="M15,2A10,10 0 1 0 22,15A8,8 0 0 1 15,2Z"/>',
  aco: '<path d="M12,2L21,7V17L12,22L3,17V7Z"/><circle cx="12" cy="12" r="3.600" fill="var(--g)"/>',
  fada: '<path d="M12,1L14.500,9.500L23,12L14.500,14.500L12,23L9.500,14.500L1,12L9.500,9.500Z"/>',
};
export const icone = (tipo, extra = '') =>
  `<span class="tipo ${extra}" style="--g:${TIPOS[tipo].cor}" title="${TIPOS[tipo].nome}" role="img" aria-label="${TIPOS[tipo].nome}"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">${GLIFOS[tipo]}</svg></span>`;
