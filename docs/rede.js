// Canal entre os aparelhos: fala direto com o Realtime do Supabase (só Broadcast), sem biblioteca.
// O que um manda chega a todos os outros da mesma sala; nada volta para quem mandou.
const ESPERA = { entrada: 8000, batida: 15000, tentativa: 1500 };

export class Canal {
  constructor(endereco, sala, { aoReceber, aoConectar }, espera = {}) {
    this.endereco = endereco;
    this.topico = `realtime:cromo2:${sala}`;
    this.aoReceber = aoReceber;
    this.aoConectar = aoConectar;
    this.espera = { ...ESPERA, ...espera };
    this.conectado = false;
    this.ref = 0;
    this.#abrir();
  }

  #abrir() {
    this.#parar();
    this.entrada = null;
    this.semEco = false;
    const ws = this.ws = new WebSocket(this.endereco);
    const atual = () => this.ws === ws && !this.fechado;
    // Uma tentativa pode travar sem dar erro: sem resposta a tempo, recomeça.
    this.limite = setTimeout(() => { if (atual() && !this.conectado) this.reconectar(); }, this.espera.entrada);
    ws.onopen = () => {
      if (!atual()) return;
      this.entrada = this.#mandar('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } });
      this.batida = setInterval(() => {
        // O servidor responde a cada batida. Silêncio quer dizer conexão morta.
        if (this.semEco) return this.reconectar();
        this.semEco = true;
        this.#mandar('heartbeat', {}, 'phoenix');
      }, this.espera.batida);
    };
    ws.onmessage = ({ data }) => {
      if (!atual()) return;
      this.semEco = false;
      let m;
      try { m = JSON.parse(data); } catch { return; }
      if (m.topic !== this.topico) return;
      if (m.event === 'phx_reply' && m.ref === this.entrada) {
        if (m.payload?.status === 'ok') this.#situacao(true); else this.#tentarDepois();
      } else if (m.event === 'broadcast') this.aoReceber(m.payload?.payload);
      else if (m.event === 'phx_error' || m.event === 'phx_close') this.#tentarDepois();
    };
    ws.onclose = () => { if (atual()) this.#tentarDepois(); };
    ws.onerror = () => {};
  }

  #parar() { clearInterval(this.batida); clearTimeout(this.tentativa); clearTimeout(this.limite); }
  #largar() {
    const velho = this.ws;
    this.ws = null;
    this.#parar();
    velho?.close();
    this.#situacao(false);
  }
  #tentarDepois() { this.#largar(); this.tentativa = setTimeout(() => this.#abrir(), this.espera.tentativa); }
  #situacao(v) { if (this.conectado !== v) { this.conectado = v; this.aoConectar(v); } }
  #mandar(event, payload, topic = this.topico) {
    if (this.ws?.readyState !== 1) return null;
    const ref = String(++this.ref);
    this.ws.send(JSON.stringify({ topic, event, payload, ref, join_ref: this.entrada ?? ref }));
    return ref;
  }

  enviar(dados) { if (this.conectado) this.#mandar('broadcast', { type: 'broadcast', event: 'v', payload: dados }); }
  /** Depois de o celular ficar bloqueado, a conexão pode estar morta sem avisar. */
  reconectar() { if (!this.fechado) { this.#largar(); this.#abrir(); } }
  fechar() { this.fechado = true; this.#parar(); this.ws?.close(); }
}
