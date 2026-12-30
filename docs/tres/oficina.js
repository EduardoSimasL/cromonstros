// Fila de modelos: os mais urgentes primeiro, montados por ajudantes em segundo plano.
const prontos = new Map(), pedidos = new Set();
let fila = [], ajudantes = null, sozinho = false;

export const pronto = (nome) => prontos.get(nome);
export const montando = () => fila.length > 0;
/** Põe na fila, na ordem dada. urgente: passa na frente do que já esperava. */
export function encomendar(nomes, urgente = false) {
  const novos = nomes.filter((n) => !prontos.has(n) && (!pedidos.has(n) || (urgente && fila.includes(n))));
  if (!novos.length) return;
  for (const n of novos) pedidos.add(n);
  fila = urgente ? [...novos, ...fila.filter((n) => !novos.includes(n))] : [...fila, ...novos];
  if (!ajudantes) contratar();
  if (!sozinho) for (const a of ajudantes) if (!a.ocupado) proximo(a);
}
function contratar() {
  ajudantes = [];
  try {
    for (let i = 0; i < ((navigator.hardwareConcurrency ?? 4) > 4 ? 3 : 2); i++) {
      const a = { obra: new Worker(new URL('./operario.js', import.meta.url), { type: 'module' }), ocupado: null };
      a.obra.onmessage = ({ data }) => { prontos.set(data.nome, data.m); a.ocupado = null; proximo(a); };
      // Navegador sem ajudante de módulo: monta tudo aqui mesmo, aos poucos.
      a.obra.onerror = () => semAjuda();
      ajudantes.push(a);
    }
  } catch { semAjuda(); }
}
function proximo(a) { if (sozinho || !fila.length) return; a.ocupado = fila.shift(); a.obra.postMessage(a.ocupado); }
async function semAjuda() {
  if (sozinho) return;
  sozinho = true; fila = [...ajudantes.map((a) => a.ocupado).filter(Boolean), ...fila];
  for (const a of ajudantes) a.obra.terminate();
  const { fazer } = await import('./fazer.js');
  const passo = () => { const n = fila.shift(); if (n && !prontos.has(n)) prontos.set(n, fazer(n)); setTimeout(passo, fila.length ? 30 : 400); };
  passo();
}
