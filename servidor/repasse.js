// Imita, só para uso local e testes, a parte do Supabase Realtime que o jogo usa:
// entrar num tópico, bater o coração e repassar o que um manda aos outros do mesmo tópico.
const topicos = new Map();
// Conta como o Supabase cobra: uma mensagem enviada mais uma por quem recebe.
export const contagem = { mensagens: 0, bytes: 0 };

export function atender(con) {
  const meus = new Set();
  const responder = (m, status = 'ok') => con.enviar(JSON.stringify({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload: { status, response: {} } }));
  con.on('fechou', () => { for (const t of meus) { topicos.get(t)?.delete(con); if (!topicos.get(t)?.size) topicos.delete(t); } });
  con.on('mensagem', (bruto) => {
    let m;
    try { m = JSON.parse(bruto); } catch { return; }
    if (!m || typeof m.topic !== 'string') return;
    if (m.event === 'heartbeat') return responder(m);
    if (m.event === 'phx_join') {
      if (!topicos.has(m.topic)) topicos.set(m.topic, new Set());
      topicos.get(m.topic).add(con); meus.add(m.topic);
      return responder(m);
    }
    if (m.event !== 'broadcast' || !meus.has(m.topic)) return;
    const saida = JSON.stringify({ topic: m.topic, event: 'broadcast', ref: null, payload: m.payload });
    contagem.mensagens++;
    for (const c of topicos.get(m.topic)) if (c !== con) { c.enviar(saida); contagem.mensagens++; contagem.bytes += saida.length; }
  });
}
