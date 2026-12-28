// Endereço e chave "publishable" do projeto no Supabase. A chave pode ficar visível no navegador.
// Só o Realtime (Broadcast) é usado: nenhuma tabela, nada gravado.
export const SUPABASE_URL = 'https://klnnrbyrqffmrojrymyv.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_uN2CmSR02AXCRRv7o3O9aQ_8sU2_HJS';

// No computador de quem desenvolve e no mesmo Wi-Fi, o "npm start" faz o papel do Supabase.
const LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/;

/** Endereço da conexão, ou null se ainda não há por onde ligar os aparelhos. */
export function enderecoDaRede(lugar = location) {
  if (LOCAL.test(lugar.hostname) && !lugar.search.includes('rede=supabase')) return `${lugar.protocol === 'https:' ? 'wss' : 'ws'}://${lugar.host}/realtime/v1/websocket`;
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  return `${SUPABASE_URL.replace(/^http/, 'ws').replace(/\/$/, '')}/realtime/v1/websocket?apikey=${encodeURIComponent(SUPABASE_KEY)}&vsn=1.0.0`;
}
