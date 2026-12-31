import { CARTAS, IDS_CARTAS, TIPOS, ORDEM_TIPOS, MODOS, REGRAS, TAM_BARALHO, BARALHO_PADRAO, baralhoValido, multiplicador, fraquezasDe } from './jogo/dados.js';
import { Mesa } from './mesa.js';
import { enderecoDaRede } from './config.js';
import { figura, icone } from './monstros.js';
import { Arena3D, prepararModelos } from './tres/arena3d.js';
import * as som from './som.js';

const $ = (s) => document.querySelector(s);
const telas = ['menu', 'sala', 'jogo'];
const mostrar = (id) => { for (const t of telas) $(`#${t}`).hidden = t !== id; };
const corDe = (id) => TIPOS[CARTAS[id].tipos[0]].cor;
const nomeTipo = (t) => TIPOS[t].nome;

let recadoT;
function recado(texto) { const r = $('#recado'); r.textContent = texto; r.classList.add('mostra'); clearTimeout(recadoT); recadoT = setTimeout(() => r.classList.remove('mostra'), 3200); }
function faixa(texto, boa) { const d = document.createElement('div'); d.textContent = texto; d.className = boa ? 'boa' : ''; $('#faixa').replaceChildren(d); }

// ---------- conexão ----------
let sala = null, partida = null, eu = null, ultimo = null, treino = false, encerrando = false;
// Aparelho sem 3D, ou lento demais para ele, joga a mesma partida na arena plana.
let arena = null, plana = false;
const lembrado = () => { try { return sessionStorage.getItem('plana') === '1'; } catch { return false; } };
async function aplanar() {
  plana = true; try { sessionStorage.setItem('plana', '1'); } catch { /* sem espaço: mede de novo na próxima */ }
  const { Arena } = await import('./arena.js');
  arena?.fechar(); $('#campo').classList.add('plano'); arena = new Arena($('#campo'), { aviso: faixa });
  if (partida && ultimo) arena.iniciar({ ...partida, estado: { ...ultimo, ev: [], feito: false } });
}
try { if (!lembrado()) arena = new Arena3D($('#campo'), { aviso: faixa, naoDa: aplanar }); } catch { /* sem WebGL 2 */ }
if (!arena) await aplanar();
const guarda = {
  ler: () => { try { return JSON.parse(sessionStorage.getItem('mesa')); } catch { return null; } },
  gravar: (v) => { try { v ? sessionStorage.setItem('mesa', JSON.stringify(v)) : sessionStorage.removeItem('mesa'); } catch { /* sem espaço: só perde a volta */ } },
};
const visivel = () => document.visibilityState === 'visible';
const mesa = new Mesa({ endereco: enderecoDaRede(), guarda, visivel, aoReceber: (m) => receber[m.t]?.(m) });
const manda = (m) => mesa.manda(m);
document.addEventListener('visibilitychange', () => mesa.mudouVisibilidade());
addEventListener('pagehide', () => mesa.fechando());
addEventListener('pageshow', (e) => { if (e.persisted) mesa.mudouVisibilidade(); });

const receber = {
  erro: (m) => { $('#procura').close(); recado(m.texto); },
  semVolta: () => { sairDeTudo(); recado('Essa sala já acabou.'); },
  outraAba: () => { sairDeTudo(); recado('Este jogo foi aberto em outra aba.'); },
  rede: (m) => { if (!m.on && partida && !treino) faixa('Reconectando…'); },
  procurando: (m) => { $('#codigo-procura').textContent = m.codigo; if (!$('#procura').open) $('#procura').showModal(); },
  sala: (m) => {
    sala = m; treino = m.treino;
    $('#procura').close();
    if (!treino) history.replaceState(null, '', `#${m.codigo}`);
    desenharSala();
    if (m.estado !== 'jogo' && !$('#fim').open && !encerrando && !treino) { partida = null; arena.parar(); mostrar('sala'); }
    if ($('#fim').open) botoesFim();
  },
  inicio: (m) => {
    encerrando = false;
    $('#fim').close(); $('#album').close();
    partida = m; mostrar('jogo');
    prepararPlacar();
    arena.iniciar(m);
    aoEstado(m.estado);
    if (m.contagem) contar(m.contagem);
    else faixa('De volta à partida', true);
  },
  estado: (m) => { if (partida) { arena.receber(m); aoEstado(m); } },
  mao: (m) => { eu = m.eu; desenharMao(); },
  recusado: (m) => { som.tocar('nega'); if (m.r === 'energia') recado('Faltam moedas para essa carta.'); else if (m.r === 'lugar') recado('Cole do seu lado da arena.'); desenharMao(true); },
  frase: (m) => { const j = partida?.jogadores.find((p) => p.id === m.id); if (j) recado(`${j.nome}: ${m.texto}`); },
  // A sala é anunciada logo após o fim; a marca segura a arena até o resultado aparecer.
  fim: (m) => { encerrando = true; setTimeout(() => { if (encerrando) mostrarFim(m); encerrando = false; }, 900); },
};

function contar(n) { if (n > 0) { faixa(String(n)); setTimeout(() => contar(n - 1), 1000); } else faixa('Valendo!', true); }
function sairDeTudo() {
  sala = null; partida = null; treino = false; encerrando = false; soltar();
  $('#fim').close(); $('#procura').close(); arena.parar(); history.replaceState(null, '', location.pathname); mostrar('menu'); atualizarConvite();
}

// ---------- menu ----------
const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
let baralho = ler('baralho', null);
if (!baralhoValido(baralho)) baralho = [...BARALHO_PADRAO];
$('#nome').value = ler('nome', '');
$('#nome').addEventListener('input', (e) => localStorage.setItem('nome', JSON.stringify(e.target.value)));
const base = () => ({ nome: $('#nome').value, baralho });
const modo = () => Number($('input[name=modo]:checked').value);
function pronto() {
  som.acordar();
  if (baralhoValido(baralho)) return true;
  recado(`Escolha ${TAM_BARALHO} cromos para o baralho.`); $('#album').showModal(); return false;
}
$('#criar').onclick = () => { if (pronto()) { treino = false; manda({ t: 'criar', modo: modo(), ...base() }); } };
$('#treinar').onclick = () => { if (pronto()) { treino = true; manda({ t: 'treinar', modo: modo(), nivel: $('#nivel').value, ...base() }); } };
$('#form-entrar').onsubmit = (e) => { e.preventDefault(); const c = $('#codigo').value.trim(); if (c.length !== 4) return recado('O código tem 4 caracteres.'); entrar(c); };
const entrar = (codigo) => { if (pronto()) { treino = false; manda({ t: 'entrar', codigo, ...base() }); } };
$('#aceitar').onclick = () => entrar(location.hash.slice(1));
$('#recusar').onclick = () => { history.replaceState(null, '', location.pathname); atualizarConvite(); };
function atualizarConvite() {
  const c = /^#[A-Za-z0-9]{4}$/.test(location.hash) ? location.hash.slice(1).toUpperCase() : '';
  $('#convite').hidden = !c; $('#opcoes').hidden = !!c; $('#codigo-convite').textContent = c;
}
addEventListener('hashchange', () => { if (!sala) atualizarConvite(); });
$('#vitrine').innerHTML = [['luvante', 1, -5, 2], ['guardrago', 2, 2, -8], ['picolino', 1, -3, 4], ['bigorno', 2, 3, -4], ['novela', 1, -4, 4], ['gatuno', 1, 5, -2]]
  .map(([id, f, r, y]) => `<div style="--r:${r}deg;--y:${y}px">${figura(id, f)}</div>`).join('');

document.addEventListener('click', (e) => {
  const abre = e.target.closest('[data-abre]');
  if (abre) $(`#${abre.dataset.abre}`).showModal();
  if (e.target.closest('.fecha')) e.target.closest('dialog').close();
});

// ---------- baralho ----------
$('#cromos').innerHTML = IDS_CARTAS.map((id) => {
  const c = CARTAS[id];
  return `<button class="cromo" data-id="${id}" style="--c:${corDe(id)}"><div class="fig">${figura(id).replace('<img ', '<img loading="lazy" ')}</div>
    <div><strong>${c.nome}</strong><div class="meta">${c.tipos.map((t) => icone(t)).join('')}<span>${c.custo} moedas</span></div></div>
    <p><b>${c.poder}.</b> ${c.texto}</p></button>`;
}).join('');
$('#cromos').onclick = (e) => {
  const id = e.target.closest('.cromo')?.dataset.id;
  if (!id) return;
  if (baralho.includes(id)) baralho = baralho.filter((c) => c !== id);
  else if (baralho.length < TAM_BARALHO) baralho = [...baralho, id];
  else return recado('Já tem 8. Tire um cromo antes de pôr outro.');
  desenharAlbum();
};
function desenharAlbum() {
  for (const b of document.querySelectorAll('.cromo')) b.setAttribute('aria-pressed', baralho.includes(b.dataset.id));
  $('#conta').textContent = `${baralho.length} de ${TAM_BARALHO} escolhidos. O custo é quantas moedas a carta gasta na partida.`;
  const quebra = ORDEM_TIPOS.filter((t) => baralho.some((c) => multiplicador(CARTAS[c].tipos[0], [t]) > 1));
  $('#cobertura').innerHTML = `<span>Quebra com vantagem ${quebra.length} dos 18 escudos:</span>${ORDEM_TIPOS.map((t) => icone(t, quebra.includes(t) ? '' : 'falta')).join('')}`;
}
$('#album').addEventListener('close', () => {
  if (!baralhoValido(baralho)) { baralho = ler('baralho', null); if (!baralhoValido(baralho)) baralho = [...BARALHO_PADRAO]; recado('Baralho incompleto: mantive o anterior.'); desenharAlbum(); return; }
  localStorage.setItem('baralho', JSON.stringify(baralho)); montar();
  if (sala) manda({ t: 'baralho', baralho });
});
desenharAlbum();

// ---------- tabela de tipos ----------
$('#tipos').innerHTML = ORDEM_TIPOS.map((t) => `<button data-t="${t}">${icone(t)}${nomeTipo(t)}</button>`).join('');
function verTipo(t) {
  for (const b of $('#tipos').children) b.setAttribute('aria-pressed', b.dataset.t === t);
  const linha = (rotulo, lista) => (lista.length ? `<dt>${rotulo}</dt><dd>${lista.map((x) => `<span>${icone(x)}${nomeTipo(x)}</span>`).join('')}</dd>` : '');
  const at = (m) => ORDEM_TIPOS.filter((x) => multiplicador(t, [x]) === m), df = (m) => ORDEM_TIPOS.filter((x) => multiplicador(x, [t]) === m);
  $('#relacoes').innerHTML = `<section><h3>${nomeTipo(t)} atacando</h3><dl>${linha('2×', at(2))}${linha('½', at(0.5))}${linha('0', at(0))}</dl></section>
    <section><h3>${nomeTipo(t)} recebendo dano</h3><dl>${linha('2×', df(2))}${linha('½', df(0.5))}${linha('0', df(0))}</dl></section>`;
}
$('#tipos').onclick = (e) => { const b = e.target.closest('button'); if (b) verTipo(b.dataset.t); };
verTipo('fogo');

// ---------- sala ----------
let origem = location.origin + location.pathname.replace(/index\.html$/, '');
if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) fetch('rede').then((r) => r.json()).then((r) => { if (r.endereco) origem = `${r.endereco}/`; if (sala) desenharSala(); }).catch(() => {});
function desenharSala() {
  const m = sala;
  $('#codigo-sala').textContent = m.codigo;
  $('#link').value = `${origem}#${m.codigo}`;
  const meuLugar = m.lugares.findIndex((l) => l?.id === m.eu);
  $('#paginas').replaceChildren(...[0, 1].map((t) => {
    const pag = document.createElement('section');
    pag.className = 'pagina';
    const h = document.createElement('h3'); h.textContent = t ? 'Time B' : 'Time A'; pag.append(h);
    for (let i = t * m.modo; i < (t + 1) * m.modo; i++) {
      const l = m.lugares[i];
      const b = document.createElement(l ? 'div' : 'button');
      b.className = `lugar${l ? '' : ' vazio'}`;
      if (l) {
        b.append(l.nome);
        const s = document.createElement('small');
        s.textContent = [l.id === m.eu && 'você', l.id === m.dono && 'criou a sala', !l.on && 'caiu'].filter(Boolean).join(', ');
        b.append(s);
      } else { b.textContent = Math.floor(meuLugar / m.modo) === t ? 'Vaga: um bot entra se ninguém vier' : 'Vaga: toque para vir para este time'; b.onclick = () => manda({ t: 'lugar', i }); }
      pag.append(b);
    }
    return pag;
  }));
  const dono = m.dono === m.eu, faltam = m.lugares.filter((l) => !l).length;
  $('#comecar').hidden = !dono;
  $('#comecar').textContent = faltam ? `Começar com ${faltam} ${faltam === 1 ? 'bot' : 'bots'}` : `Começar ${MODOS[m.modo].nome}`;
  $('#espera-dono').hidden = dono;
  $('#espera-dono').textContent = `Esperando ${m.lugares.find((l) => l?.id === m.dono)?.nome ?? 'quem criou a sala'} começar`;
}
$('#comecar').onclick = () => { som.acordar(); manda({ t: 'comecar' }); };
const sair = () => { manda({ t: 'sair' }); sairDeTudo(); };
$('#sair-sala').onclick = sair;
$('#desistir-procura').onclick = sair;
$('#procura').addEventListener('cancel', sair);
$('#copiar').onclick = async () => {
  const i = $('#link');
  try { await navigator.clipboard.writeText(i.value); } catch { i.select(); document.execCommand('copy'); }
  recado('Link copiado. Mande para seus amigos.');
};

// ---------- placar e mão ----------
function prepararPlacar() {
  ultimo = null; eu = null; maoAtual = ''; soltar(); menuPartida(false);
  for (const [sel, t] of [['.meu', partida.time], ['.deles', 1 - partida.time]]) {
    $(`.lado${sel} .nomes`).textContent = partida.jogadores.filter((j) => j.time === t).map((j) => j.nome + (j.bot ? ' (bot)' : '')).join(' · ');
  }
  const frases = ['Boa!', 'Ajuda aqui!', 'Todos no coração!', 'Valeu!'];
  $('#frases').replaceChildren(...(partida.jogadores.filter((j) => !j.bot).length > 1 ? frases : []).map((f, i) => { const b = document.createElement('button'); b.textContent = f; b.onclick = () => { manda({ t: 'frase', i }); menuPartida(false); }; return b; }));
}
const muda = (el, html) => { if (el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; } };
const depois = (c) => (c.s < 8 ? `<span class="rot">depois</span><b class="so-estreito">→</b>${icone(c.q)}` : '');
function aoEstado(m) {
  const anterior = ultimo;
  ultimo = m; eu = m.eu ?? eu;
  const resta = m.f === 'prorrogacao' ? REGRAS.duracao + REGRAS.prorrogacao - m.k : REGRAS.duracao - m.k;
  const s = Math.max(0, Math.ceil(resta));
  $('#tempo').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('#ritmo').textContent = m.r > 1 ? `Moedas ${m.r}×` : '';
  if (anterior && anterior.r < m.r && m.f === 'normal') faixa('Último minuto: moedas em dobro', true);
  for (const [sel, t] of [['.meu', partida.time], ['.deles', 1 - partida.time]]) {
    const c = m.c[t], el = $(`.lado${sel}`);
    el.querySelector('i').style.transform = `scaleX(${c.v / c.x})`;
    el.querySelector('b').textContent = `${Math.ceil((c.v / c.x) * 100)}%`;
    muda(el.querySelector('.dica'), c.a > 0
      ? `<b>${sel === '.deles' ? 'Exposto! Ataque' : 'Exposto! Defenda'} por ${Math.ceil(c.a)}s</b>`
      : sel === '.deles'
        ? `<span class="rot">Escudo ${nomeTipo(c.p)}: quebre com</span><span class="so-estreito">${icone(c.p)}<b>:</b></span>${fraquezasDe(c.p).map((x) => icone(x)).join('')}${depois(c)}`
        : `<span class="rot">Nosso escudo:</span>${icone(c.p)}<span class="rot">${nomeTipo(c.p)}</span>${depois(c)}`);
  }
  desenharMao();
}

let maoAtual = '', escolhida = null, arrasto = null;
const efeitoNoEscudo = (id) => {
  const c = ultimo?.c[1 - partida.time];
  if (!c || c.a > 0) return '';
  const m = multiplicador(CARTAS[id].tipos[0], [c.p]);
  return m > 1 ? '<span class="efeito otimo">2×</span>' : m === 0.5 ? '<span class="efeito">½</span>' : m === 0 ? '<span class="efeito">0</span>' : '';
};
function desenharMao(forcar) {
  if (!eu || !partida) return;
  const chave = eu.h.join() + eu.x;
  const mao = $('#mao');
  if (chave !== maoAtual || forcar) {
    maoAtual = chave;
    mao.innerHTML = eu.h.map((id, i) => `<button class="carta" data-i="${i}" style="--c:${corDe(id)}" aria-label="${CARTAS[id].nome}, ${nomeTipo(CARTAS[id].tipos[0])}, custa ${CARTAS[id].custo} moedas">
      <span class="custo">${CARTAS[id].custo}</span><span class="sobre"></span><div class="fig">${figura(id)}</div><span class="nome">${CARTAS[id].nome}</span></button>`).join('')
      + `<div class="carta proxima" style="--c:${corDe(eu.x)}" title="Próxima"><div class="fig">${figura(eu.x)}</div><span class="nome">A seguir</span></div>`;
    if (escolhida !== null) mao.children[escolhida]?.classList.add('escolhida');
  }
  eu.h.forEach((id, i) => {
    const b = mao.children[i];
    b.classList.toggle('cara', eu.n < CARTAS[id].custo);
    muda(b.querySelector('.sobre'), efeitoNoEscudo(id));
  });
  const moedas = $('#moedas');
  moedas.lastElementChild.style.setProperty('--v', `${eu.n * 10}%`);
  moedas.firstElementChild.textContent = Math.floor(eu.n);
  moedas.setAttribute('aria-valuenow', Math.floor(eu.n));
}

function escolher(i) {
  escolhida = i;
  [...$('#mao').children].forEach((c, k) => c.classList.toggle('escolhida', k === i));
  $('#campo').classList.toggle('colando', i !== null);
  if (i === null) arena.mirar();
}
function soltar() { arrasto?.fantasma?.remove(); arrasto = null; escolher(null); }
function menuPartida(abre) { $('.mesa').classList.toggle('aberta', abre); $('#mais').setAttribute('aria-expanded', abre); }
$('#mais').onclick = () => menuPartida(!$('.mesa').classList.contains('aberta'));
function colar(i, cx, cy) {
  const p = arena.mundo(cx, cy);
  if (!p) return false;
  if (eu.n < CARTAS[eu.h[i]].custo) { recado('Faltam moedas para essa carta.'); som.tocar('nega'); } else manda({ t: 'jogar', i, c: eu.h[i], ...p });
  return true;
}
$('#mao').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button.carta');
  if (!b || e.button) return;
  e.preventDefault(); som.acordar(); menuPartida(false);
  const i = Number(b.dataset.i);
  // No toque a mão tapa o alvo: a carta cai um pouco acima do dedo.
  arrasto = { i, id: e.pointerId, sobe: e.pointerType === 'touch' ? 46 : 0, x: e.clientX, y: e.clientY, jaEra: escolhida === i };
  escolher(i);
});
addEventListener('pointermove', (e) => {
  if (!arrasto && escolhida !== null && e.pointerType === 'mouse') arena.mirar(e.clientX, e.clientY, eu.h[escolhida]);
  if (!arrasto || e.pointerId !== arrasto.id) return;
  if (!arrasto.fantasma) {
    if (Math.hypot(e.clientX - arrasto.x, e.clientY - arrasto.y) < 9) return;
    arrasto.fantasma = $('#mao').children[arrasto.i].cloneNode(true);
    arrasto.fantasma.classList.add('voando'); document.body.append(arrasto.fantasma);
  }
  const f = arrasto.fantasma;
  const previa = arena.mirar(e.clientX, e.clientY - arrasto.sobe, eu.h[arrasto.i]), naArena = previa !== null;
  // Sobre a arena a carta encolhe e sobe, para deixar à vista o lugar onde o bicho vai cair.
  const acima = naArena ? Math.max(f.offsetHeight * 1.05, f.offsetHeight * 0.88 + previa) : f.offsetHeight * 0.6;
  f.style.transform = `translate(${e.clientX - f.offsetWidth / 2}px,${e.clientY - arrasto.sobe - acima}px) rotate(-4deg) scale(${naArena ? 0.72 : 1})`;
});
addEventListener('pointerup', (e) => {
  if (!arrasto || e.pointerId !== arrasto.id) return;
  som.acordar();
  const { fantasma, i, jaEra, sobe } = arrasto;
  if (fantasma) { colar(i, e.clientX, e.clientY - sobe); soltar(); } else { arrasto = null; if (jaEra) escolher(null); }
});
addEventListener('pointercancel', soltar);
$('#campo').addEventListener('pointerdown', (e) => {
  menuPartida(false);
  if (escolhida === null || arrasto) return;
  if (colar(escolhida, e.clientX, e.clientY)) escolher(null);
});
$('#mao').addEventListener('click', (e) => { if (e.detail === 0) { const b = e.target.closest('button.carta'); if (b) escolher(Number(b.dataset.i)); } });
addEventListener('keydown', (e) => {
  if ($('#jogo').hidden || document.querySelector('dialog[open]')) return;
  if (e.key >= '1' && e.key <= '4') escolher(Number(e.key) - 1);
  else if (e.key === 'Escape') soltar();
  else if (escolhida !== null && /^[qwe]$/i.test(e.key)) {
    // Q, W e E colam direto em cada trilha, sem mouse.
    const n = MODOS[partida.modo].trilhas, k = Math.min(n - 1, 'qwe'.indexOf(e.key.toLowerCase()));
    const y = (n === 2 ? [200, 560] : [140, 380, 620])[k];
    manda({ t: 'jogar', i: escolhida, c: eu.h[escolhida], x: partida.time ? 1000 : 600, y }); escolher(null);
  }
});
const textoSom = () => { $('#som').textContent = som.ligado ? 'Som ligado' : 'Som desligado'; $('#som').setAttribute('aria-pressed', som.ligado); };
$('#som').onclick = () => { som.alternarSom(); textoSom(); }; textoSom();
let confirma = 0;
$('#desistir').onclick = (e) => { if (Date.now() - confirma < 2500) { e.target.textContent = 'Sair'; return sair(); } confirma = Date.now(); e.target.textContent = 'Sair mesmo?'; setTimeout(() => { e.target.textContent = 'Sair'; }, 2500); };

// ---------- fim ----------
function mostrarFim(m) {
  if (!partida) return;
  const ganhou = m.vencedor === partida.time;
  $('#fim-titulo').textContent = m.vencedor === null ? 'Empate' : ganhou ? 'Vitória!' : 'Derrota';
  const [a, b] = partida.time ? [m.vidas[1], m.vidas[0]] : m.vidas;
  $('#fim-motivo').textContent = m.motivo === 'coracao' ? (ganhou ? 'Vocês racharam o coração do outro time.' : 'Nosso coração rachou.') : `Vida do coração: nós ${a}%, eles ${b}%.`;
  $('#fim-lista').replaceChildren(...m.jogadores.sort((x, y) => (x.time === partida.time ? 0 : 1) - (y.time === partida.time ? 0 : 1)).map((j) => {
    const li = document.createElement('li'); if (j.time !== partida.time) li.className = 'rival';
    const f = document.createElement('div'); f.className = 'fig'; if (j.destaque) f.innerHTML = figura(j.destaque, 2);
    const n = document.createElement('span'); n.textContent = j.nome; const d = document.createElement('span'); d.textContent = `${j.dano} no coração`;
    li.append(f, n, d); return li;
  }));
  som.tocar(ganhou ? 'vitoria' : 'derrota');
  soltar(); botoesFim(); $('#fim').showModal();
}
function botoesFim() {
  const dono = sala?.dono === sala?.eu;
  $('#revanche').hidden = !dono;
  $('#fim-sala').textContent = treino ? 'Voltar ao menu' : 'Voltar para a sala';
}
$('#revanche').onclick = () => manda({ t: 'comecar' });
$('#fim-sala').onclick = () => { if (treino) return sair(); $('#fim').close(); partida = null; arena.parar(); mostrar('sala'); };
$('#fim').addEventListener('cancel', (e) => e.preventDefault());

// ---------- partida ----------
// Enquanto a pessoa está no menu, os modelos vão sendo montados em segundo plano.
function montar() { if (!plana) prepararModelos(baralho, sala?.modo ?? modo()); }
setTimeout(montar, 400);
atualizarConvite();
// Quem abriu o convite de outra sala quer essa, não a que ficou guardada nesta aba.
const convidado = $('#codigo-convite').textContent;
if (convidado && guarda.ler()?.codigo !== convidado) guarda.gravar(null);
mesa.retomar();
