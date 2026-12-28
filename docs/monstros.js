// Desenhos originais. Todos olham para a direita, com os pés em y = 0.
// Cada forma (0, 1 e 2) tem desenho próprio, para a evolução ser reconhecida pela silhueta.
import { CARTAS, TIPOS } from './jogo/dados.js';

const T = '#211c3b';
const olho = (x, y, r = 6, dx = 2) =>
  `<g class="olho"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke-width="3"/><circle cx="${x + dx}" cy="${y + 0.5}" r="${r * 0.46}" fill="${T}" stroke="none"/></g>`;
const bravo = (x1, y1, x2, y2) => `<path d="M${x1},${y1}L${x2},${y2}" fill="none" stroke-width="4.5"/>`;
const traco = (d, cor = T, w = 3) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}"/>`;
const perna = (x, lado, cor, sapato = T, h = 24) =>
  `<g class="perna ${lado}"><path d="M${x},${-h}V-6" fill="none" stroke-width="10"/><path d="M${x},${-h}V-8" fill="none" stroke="${cor}" stroke-width="4"/><path d="M${x - 7},0q-1,-11 8,-11q12,1 13,11z" fill="${sapato}"/></g>`;
const em = (x, y, s, arte, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${Array.isArray(s) ? s.join(' ') : s})">${arte}</g>`;
const tubo = (d, cor, w) => `<path d="${d}" fill="none" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${w - 7}"/>`;
const chama = (x, y, s, cor = 'var(--el)') => em(x, y, s, `<g class="chama"><path d="M-12,0C-18,-14 -6,-20 -6,-34C4,-28 6,-22 6,-16C9,-18 10,-22 10,-26C18,-16 18,-6 12,0Z" fill="${cor}"/><path d="M-4,-1C-7,-9 0,-12 1,-18C7,-11 7,-5 4,-1Z" fill="#ffd84a" stroke="none"/></g>`);
const luva = (x, y, s, classe = '', g = 0) => em(x, y, s, `<g class="${classe}"><path d="M-14,8C-22,-8 -12,-22 4,-22C22,-22 28,-8 22,6C16,18 -8,20 -14,8Z" fill="var(--el)"/><path d="M2,-6q12,-6 20,0" fill="none"/><path d="M-15,-6l-7,3l5,14l8,-1z" fill="#fff" stroke-width="3"/></g>`, g);
const pinca = (x, y, s, classe = '', g = 0) => em(x, y, s, `<g class="${classe}"><path d="M0,0C24,2 42,-12 38,-40C26,-36 21,-29 19,-21C15,-34 8,-38 0,-40C-8,-24 -7,-10 0,0Z" fill="#f0704f"/><path d="M3,-8C16,-6 26,-14 30,-24" fill="none" stroke="#ffb59c" stroke-width="4"/></g>`, g);
const pata = (d, lado) => `<g class="perna ${lado}"><path d="${d}" fill="none" stroke-width="12"/><path d="${d}" fill="none" stroke="#f0704f" stroke-width="5"/></g>`;
const folha = (x, y, g, s, cor) => em(x, y, s, `<path d="M0,0C-22,-14 -22,-42 0,-58C22,-42 22,-14 0,0Z" fill="${cor}"/><path d="M0,-8V-42" fill="none" stroke="#c4eca0" stroke-width="3"/>`, g);
const martelo = (x, y, s, classe, cor = '#dbe7ee') => em(x, y, s, `<g class="martelo ${classe}">${tubo('M0,0L32,-24', '#d9a066', 12)}<path d="M20,-34L38,-42L54,-14L36,-8Z" fill="${cor}"/></g>`);
const asa = (x, y, s, g, cor, classe = '') => em(x, y, s, `<g class="asa ${classe}"><path d="M0,0C-20,-50 -56,-58 -58,-36C-58,-16 -28,2 0,6Z" fill="${cor}"/><path d="M-9,-6Q-28,-24 -46,-36" fill="none" stroke="#6f8312" stroke-width="3"/></g>`, g);

const DESENHOS = {
  // forninho de quintal -> forno com chaminé e pá -> fortaleza de tijolo
  fornalho: [() => `
    ${perna(-15, 'a', '#8d4a34', T, 18)}${perna(14, 'b', '#8d4a34', T, 18)}
    <g class="corpo">
      <path d="M-38,-14V-46A38,38 0 0 1 38,-46V-14Q0,-7 -38,-14Z" fill="#e48a5b"/>
      <path d="M-38,-14V-46A38,38 0 0 1 -12,-82Q-28,-52 -25,-12Z" fill="#c2643f" stroke="none"/>
      ${traco('M-36,-34h16M-32,-52h15M-27,-34v18M-22,-66h12')}
      <path d="M-38,-14V-46A38,38 0 0 1 38,-46V-14Q0,-7 -38,-14Z" fill="none"/>
      <path d="M-6,-15V-30a18,16 0 0 1 36,0V-14Q12,-10 -6,-15Z" fill="#3b1322"/><g>${chama(12, -15, 0.62)}</g>
      ${olho(4, -60, 7)}${olho(23, -60, 7)}
    </g>`, () => `
    ${perna(-20, 'a', '#8d4a34')}${perna(18, 'b', '#8d4a34')}
    <g class="corpo">
      <path d="M-40,-88V-128H-20V-96Z" fill="#a9583c"/><path d="M-46,-130h32v10h-32z" fill="#e8d6b8"/>${chama(-30, -130, 0.5)}
      <path d="M-46,-20V-60A46,46 0 0 1 46,-60V-20Q0,-12 -46,-20Z" fill="#d9774c"/>
      <path d="M-46,-20V-60A46,46 0 0 1 -14,-103Q-34,-70 -30,-18Z" fill="#b75c3a" stroke="none"/>
      ${traco('M-43,-44h22M-38,-66h20M-31,-44v22M-28,-84h16M-24,-66v-18')}
      <path d="M-46,-20V-60A46,46 0 0 1 46,-60V-20Q0,-12 -46,-20Z" fill="none"/>
      <path d="M-10,-22V-42a22,19 0 0 1 44,0V-20Q14,-15 -10,-22Z" fill="#3b1322"/><g>${chama(4, -22, 0.7)}${chama(21, -22, 0.55, '#ff8a2b')}</g>
      ${olho(4, -78, 7)}${olho(25, -78, 7)}${bravo(-5, -90, 10, -86)}${bravo(35, -89, 22, -86)}
    </g>
    <g class="punho">${tubo('M42,-34L70,-84', '#d9a066', 11)}<path d="M58,-84C50,-108 64,-126 80,-118C90,-108 88,-86 76,-78Z" fill="#cfd8e2"/></g>`, () => `
    ${perna(-44, 'a', '#6e3626', T, 18)}${perna(-14, 'b', '#6e3626', T, 18)}${perna(16, 'a', '#6e3626', T, 18)}${perna(44, 'b', '#6e3626', T, 18)}
    <g class="corpo">
      <path d="M-62,-60L-70,-116H-48L-42,-70Z" fill="#8d4a34"/><path d="M-76,-122h34v11h-34z" fill="#e8d6b8"/>${chama(-59, -121, 0.68)}
      <path d="M62,-60L70,-116H48L42,-70Z" fill="#8d4a34"/><path d="M42,-122h34v11h-34z" fill="#e8d6b8"/>${chama(59, -121, 0.68)}
      <path d="M-34,-78V-104A34,30 0 0 1 34,-104V-78Z" fill="#d9774c"/>
      <path d="M-66,-14V-52A66,38 0 0 1 66,-52V-14Q0,0 -66,-14Z" fill="#b9553a"/>
      ${traco('M-64,-36h22M-54,-36v20M-58,-58h22M44,-36h20M54,-36v20M40,-58h18', '#7b3324', 3.5)}
      <path d="M-36,-12V-34a37,26 0 0 1 74,0V-12Q0,-4 -36,-12Z" fill="#3b1322"/><g>${chama(-16, -12, 0.85)}${chama(22, -12, 0.85)}${chama(3, -11, 1.05, '#ff8a2b')}</g>
      <path d="M-32,-46l9,12l9,-19zM34,-46l-9,12l-9,-19z" fill="#fff" stroke-width="3"/>
      ${olho(-8, -98, 9)}${olho(17, -98, 9)}${bravo(-21, -114, 0, -107)}${bravo(30, -114, 11, -107)}
    </g>`],

  // luva solta -> pugilista de dois punhos -> campeão com capa e punhos gigantes
  luvante: [() => em(0, 0, 0.88, `
    ${perna(-12, 'a', '#f4e3c6', '#fff', 26)}${perna(10, 'b', '#f4e3c6', '#fff', 26)}
    <g class="corpo">
      <path d="M-26,-34C-46,-60 -38,-102 -4,-106C32,-110 48,-90 44,-66C42,-50 36,-42 30,-34Z" fill="var(--el)"/>
      <path d="M-22,-38C-40,-62 -32,-96 -6,-101C-22,-86 -20,-58 -6,-38Z" fill="#8f1c3c" stroke="none"/>
      <path d="M8,-58C22,-66 44,-62 48,-52C50,-40 34,-38 24,-40C14,-42 6,-48 8,-58Z" fill="#e2566a"/>
      <path d="M-28,-38h60v18q-30,8 -60,0z" fill="#fff"/>${traco('M-8,-34l12,12M4,-34l-12,12')}
      ${olho(10, -76, 7.5, 3)}${olho(30, -75, 7, 3)}
    </g>`), () => `
    ${luva(-58, -62, 0.95, '', -60)}
    ${tubo('M-24,-44Q-44,-36 -52,-52', '#cfd8e2', 11)}
    ${perna(-14, 'a', '#f4e3c6', '#ffcf33', 30)}${perna(12, 'b', '#f4e3c6', '#ffcf33', 30)}
    <g class="corpo">
      <path d="M-28,-38C-48,-66 -38,-114 -2,-118C36,-120 50,-96 46,-70C44,-54 38,-46 32,-38Z" fill="var(--el)"/>
      <path d="M-24,-42C-42,-68 -32,-106 -4,-113C-22,-94 -20,-62 -6,-42Z" fill="#8f1c3c" stroke="none"/>
      <path d="M-34,-94l-26,-12l6,14l-14,8l32,2z" fill="#ffcf33"/><path d="M-37,-98Q4,-112 47,-92V-80Q4,-100 -39,-84Z" fill="#ffcf33"/>
      <path d="M-30,-42h64v20q-32,9 -64,0z" fill="#fff"/>${traco('M-8,-38l12,13M4,-38l-12,13')}
      ${olho(12, -74, 8, 3)}${olho(33, -73, 7.5, 3)}${bravo(2, -88, 18, -83)}${bravo(43, -86, 29, -83)}
      <path d="M14,-57h18" fill="none"/>
    </g>${tubo('M32,-46Q46,-34 54,-42', '#cfd8e2', 11)}${luva(64, -44, 0.95, 'punho')}`, () => `
    <path class="capa" d="M-14,-108C-60,-108 -56,-50 -82,-6C-56,-14 -44,-4 -26,-10C-12,-6 0,-14 6,-20L20,-96Z" fill="#ffcf33"/>
    ${luva(-52, -106, 1.35, '', -70)}
    ${perna(-16, 'a', '#f4e3c6', '#fff', 34)}${perna(16, 'b', '#f4e3c6', '#fff', 34)}
    <g class="corpo">
      <path d="M-34,-40C-56,-74 -40,-122 0,-126C40,-128 56,-100 50,-74C48,-58 42,-48 36,-40Z" fill="var(--el)"/>
      <path d="M-30,-44C-48,-74 -34,-114 -4,-121C-22,-100 -22,-66 -8,-44Z" fill="#8f1c3c" stroke="none"/>
      <path d="M-22,-118L-16,-142L-2,-130L10,-146L20,-129L36,-138L36,-112Q8,-126 -22,-118Z" fill="#ffcf33"/>
      <path d="M-38,-46H40V-24Q0,-12 -38,-24Z" fill="#4b2334"/><path d="M4,-52l5,11l12,1l-9,8l3,12l-11,-7l-11,7l3,-12l-9,-8l12,-1z" fill="#ffcf33" stroke-width="3"/>
      ${olho(12, -86, 9, 3)}${olho(35, -84, 8, 3)}${bravo(0, -103, 19, -95)}${bravo(47, -100, 30, -95)}
      ${traco('M12,-66q12,-5 22,1')}
    </g>${luva(62, -52, 1.6, 'punho')}`],

  // baldinho de praia -> balde de metal com uma garra enorme -> tina transbordando com duas garras gigantes
  baldrego: [() => `
    ${pata('M-18,-14L-32,-8L-32,0', 'a')}${pata('M18,-14L32,-8L32,0', 'b')}
    ${pinca(-26, -30, [-0.55, 0.55], '', 20)}
    <g class="corpo">
      ${tubo('M-9,-58V-72M11,-58V-74', '#f0704f', 9)}
      <path d="M-34,-60L-25,-10Q0,-3 25,-10L34,-60Z" fill="#ffcf33"/>
      <path d="M-32,-48L-29,-30Q0,-22 29,-30L32,-48Q0,-40 -32,-48Z" fill="var(--el)"/>
      <ellipse cx="0" cy="-60" rx="34" ry="8" fill="var(--el)"/>
      ${olho(-9, -76, 8)}${olho(11, -78, 8)}
    </g>${pinca(27, -28, 0.6, 'garra', 25)}`, () => `
    ${pata('M-32,-22L-52,-14L-50,0', 'a')}${pata('M-12,-18L-20,-8L-18,0', 'b')}${pata('M14,-18L22,-8L20,0', 'a')}${pata('M34,-22L52,-14L50,0', 'b')}
    ${pinca(-40, -40, [-0.7, 0.7], '', 10)}
    <g class="corpo">
      <path d="M-42,-90C-44,-142 32,-144 36,-92" fill="none" stroke-width="9"/><path d="M-42,-90C-44,-142 32,-144 36,-92" fill="none" stroke="#a9b8c9" stroke-width="3"/>
      ${tubo('M-18,-88V-106M6,-88V-108', '#f0704f', 10)}
      <path d="M-46,-90L-34,-18Q-2,-8 28,-18L40,-90Z" fill="#d5dee8"/>
      <path d="M-44,-88L-33,-19Q-22,-14 -13,-13L-22,-86Z" fill="#a9b8c9" stroke="none"/>
      <path d="M-42,-66L-38,-42Q-2,-31 32,-42L36,-66Q-2,-55 -42,-66Z" fill="var(--el)"/>
      <ellipse cx="-3" cy="-90" rx="43" ry="10" fill="var(--el)"/>
      ${olho(-18, -110, 9)}${olho(6, -112, 9)}${bravo(-30, -122, -12, -119)}${bravo(17, -124, 0, -120)}
    </g>${pinca(38, -44, 1.45, 'garra', 8)}`, () => `
    ${pata('M-44,-18L-72,-14L-72,0', 'a')}${pata('M-28,-14L-44,-6L-44,0', 'b')}${pata('M-10,-12L-14,-4L-14,0', 'a')}${pata('M12,-12L16,-4L16,0', 'b')}${pata('M30,-14L46,-6L46,0', 'a')}${pata('M46,-18L72,-14L72,0', 'b')}
    ${pinca(-54, -62, [-1.75, 1.75], '', 22)}
    <g class="corpo">
      <path d="M-22,-70C-34,-100 -20,-116 -24,-136C-8,-126 -6,-112 0,-100C6,-112 8,-126 24,-136C20,-116 34,-100 22,-70Z" fill="var(--el)"/>
      ${traco('M-10,-84q2,-14 -4,-24M10,-84q-2,-14 4,-24', '#cfe8ff', 4)}
      ${tubo('M-26,-68V-90M26,-68V-90', '#f0704f', 12)}
      <path d="M-64,-72L-52,-18Q0,0 52,-18L64,-72Z" fill="#b9743a"/>
      ${traco('M-38,-66L-32,-13M-13,-62L-11,-9M13,-62L11,-9M38,-66L32,-13', '#7c4a24', 3.5)}
      <path d="M-61,-58Q0,-40 61,-58L58,-46Q0,-28 -58,-46ZM-55,-30Q0,-12 55,-30L52,-19Q0,-1 -52,-19Z" fill="#8fa2b5"/>
      <path d="M-66,-74Q0,-90 66,-74Q64,-58 54,-62Q50,-42 40,-58Q26,-66 12,-58Q2,-40 -8,-58Q-24,-68 -38,-58Q-48,-44 -54,-62Q-64,-60 -66,-74Z" fill="var(--el)"/>
      ${traco('M-44,-73q10,-5 20,0t20,0t20,0t20,0', '#cfe8ff')}
      ${olho(-26, -94, 11)}${olho(26, -94, 11)}${bravo(-42, -108, -16, -102)}${bravo(42, -108, 16, -102)}
    </g>${pinca(54, -62, 1.75, 'garra', -22)}`],

  // meia soquete -> meia comprida com braços -> encontrou o par perdido
  meiucha: [() => `
    <g class="corpo flutua">${tubo('M-20,-14C-34,-10 -30,0 -42,2', '#efe6ff', 7)}
      <path d="M-24,-66L20,-69L22,-42C38,-42 52,-34 52,-22C52,-8 36,-5 16,-7C-8,-9 -22,-10 -24,-30Z" fill="var(--el)"/>
      <path d="M24,-41C40,-40 51,-33 50,-22C49,-11 38,-8 28,-8C36,-18 34,-30 24,-41Z" fill="#ff9fb4" stroke-width="3"/>
      <path d="M-29,-80L23,-84L24,-65L-29,-61Z" fill="#efe6ff"/>${traco('M-17,-80v17M-4,-81v17M9,-82v17', '#8d7cc6')}
      ${olho(-5, -46, 7.5)}${olho(13, -47, 7.5)}${traco('M0,-31q6,5 11,0')}
    </g>`, () => `
    <g class="corpo flutua">
      ${tubo('M-26,-68C-50,-76 -56,-56 -72,-66', '#efe6ff', 10)}
      ${tubo('M-24,-20C-40,-12 -34,2 -52,4', '#efe6ff', 7)}
      <path d="M-30,-112L22,-116L24,-62C42,-60 62,-52 62,-34C62,-16 42,-12 20,-14C-6,-16 -28,-18 -30,-44Z" fill="var(--el)"/>
      <path d="M26,-61C44,-58 61,-50 60,-34C59,-20 46,-15 32,-15C43,-28 40,-48 26,-61Z" fill="#ff9fb4" stroke-width="3"/>
      <path d="M-30,-44C-28,-24 -14,-17 2,-15C-8,-26 -10,-36 -8,-48Z" fill="#ff9fb4" stroke-width="3"/>
      <path d="M-30,-58L24,-62V-50L-30,-46Z" fill="#ffcf33" stroke-width="3"/>
      <path d="M-36,-130L26,-134L27,-112L-36,-107Z" fill="#efe6ff"/>${traco('M-23,-129v19M-10,-130v19M3,-131v19M15,-132v19', '#8d7cc6')}
      ${olho(-6, -86, 9)}${olho(15, -87, 9)}${traco('M-1,-69q7,7 14,-1')}
      <circle cx="38" cy="-36" r="8" fill="#ffcf33" stroke-width="3"/>${traco('M36,-36h0.1M41,-36h0.1', T, 3)}
    </g><g class="punho">${tubo('M24,-76C44,-90 52,-72 68,-84', '#efe6ff', 10)}</g>`, () => `
    <g class="corpo flutua">
      ${em(-32, 2, [-1, 1], `<path d="M-26,-104L18,-108L20,-56C36,-54 52,-46 52,-30C52,-14 36,-10 16,-12C-8,-14 -24,-16 -26,-40Z" fill="#ffcf33"/>
        <path d="M22,-55C38,-52 51,-44 50,-30C49,-18 38,-13 26,-13C36,-24 34,-42 22,-55Z" fill="#ff9fb4" stroke-width="3"/>
        <path d="M-31,-122L22,-126L23,-104L-31,-99Z" fill="#fff"/>${traco('M-19,-121v19M-6,-122v19M8,-123v19', '#d99a00')}
        ${olho(-2, -78, 9)}${olho(16, -79, 8)}${traco('M2,-62q7,6 13,-1')}`)}
      ${em(26, -4, 1.06, `<path d="M-26,-104L18,-108L20,-56C36,-54 52,-46 52,-30C52,-14 36,-10 16,-12C-8,-14 -24,-16 -26,-40Z" fill="var(--el)"/>
        <path d="M22,-55C38,-52 51,-44 50,-30C49,-18 38,-13 26,-13C36,-24 34,-42 22,-55Z" fill="#ff9fb4" stroke-width="3"/>
        <path d="M-31,-122L22,-126L23,-104L-31,-99Z" fill="#efe6ff"/>${traco('M-19,-121v19M-6,-122v19M8,-123v19', '#8d7cc6')}
        ${olho(-4, -78, 9)}${olho(15, -79, 9)}${traco('M0,-62q7,6 13,-1')}`)}
      <path d="M-4,-44C-30,-66 -34,-26 -4,-40C26,-26 22,-66 -4,-44Z" fill="#ff6b5e"/><circle cx="-4" cy="-43" r="7" fill="#fff"/>
    </g>`],

  // broto -> repolho de punhos -> colosso de folhas abertas
  repolhao: [() => `
    ${perna(-12, 'a', '#d8efb0', '#5b7f2b', 14)}${perna(12, 'b', '#d8efb0', '#5b7f2b', 14)}
    <g class="corpo">${folha(-6, -66, -38, 0.75, '#8fd16a')}${folha(6, -66, 34, 0.85, '#6fbf52')}
      <path d="M0,-8C-32,-6 -44,-28 -36,-48C-34,-68 -10,-76 4,-72C30,-74 44,-54 38,-36C38,-16 22,-7 0,-8Z" fill="var(--el)"/>
      <path d="M-35,-46C-32,-64 -14,-72 0,-70C-18,-56 -24,-30 -12,-10C-30,-12 -40,-30 -35,-46Z" fill="#2b7a3b" stroke-width="3"/>
      ${olho(2, -44, 7.5)}${olho(22, -44, 7.5)}${traco('M8,-28q6,4 12,0')}
    </g>`, () => `
    ${perna(-18, 'a', '#d8efb0', '#5b7f2b', 20)}${perna(18, 'b', '#d8efb0', '#5b7f2b', 20)}
    <g class="corpo">
      ${folha(-34, -70, -72, 0.95, '#2b7a3b')}${folha(-26, -90, -38, 0.8, '#2b7a3b')}${folha(26, -92, 40, 0.75, '#2b7a3b')}
      <path d="M0,-14C-40,-10 -58,-38 -48,-64C-54,-88 -30,-104 -12,-98C0,-112 26,-108 34,-94C54,-90 60,-66 50,-52C56,-26 30,-10 0,-14Z" fill="var(--el)"/>
      <path d="M-46,-62C-50,-86 -30,-100 -12,-96C-30,-76 -34,-44 -20,-18C-42,-22 -52,-44 -46,-62Z" fill="#2b7a3b" stroke-width="3"/>
      <path d="M50,-54C44,-38 26,-26 4,-26C16,-14 34,-16 44,-26C52,-34 54,-44 50,-54Z" fill="#8fd16a" stroke-width="3"/>
      ${traco('M-42,-58q8,-2 10,-14M-38,-40q8,-2 10,-10M-8,-98q10,8 8,20', '#c4eca0')}
      ${olho(4, -66, 8)}${olho(28, -66, 8)}${bravo(-6, -81, 11, -75)}${bravo(39, -80, 23, -75)}${traco('M6,-46q12,-7 22,0')}
      <path d="M-46,-46q-22,0 -24,18q2,16 20,12q14,-6 12,-22z" fill="#8fd16a"/>
    </g><g class="punho"><path d="M46,-48q22,-2 28,14q2,20 -18,18q-18,-2 -20,-20z" fill="#8fd16a"/></g>`, () => `
    ${perna(-22, 'a', '#d8efb0', '#3f5f1c', 26)}${perna(22, 'b', '#d8efb0', '#3f5f1c', 26)}
    <g class="corpo">
      ${folha(-26, -58, -96, 1.02, '#1f6331')}${folha(-26, -76, -62, 1.1, '#2b7a3b')}${folha(-16, -88, -28, 1.02, '#1f6331')}${folha(4, -92, 3, 0.95, '#2b7a3b')}${folha(22, -88, 32, 1.02, '#1f6331')}${folha(32, -76, 64, 0.96, '#2b7a3b')}
      <path d="M-14,-108C-20,-124 -6,-130 2,-122C8,-134 24,-128 20,-116C30,-110 22,-98 12,-102H-6C-12,-100 -18,-102 -14,-108Z" fill="#ffcf33"/>
      <path d="M0,-18C-38,-14 -52,-40 -44,-66C-48,-90 -24,-106 4,-104C36,-106 54,-84 48,-60C52,-32 32,-14 0,-18Z" fill="var(--el)"/>
      <path d="M-40,-44C-24,-24 26,-24 46,-46C44,-26 26,-18 0,-20C-22,-20 -36,-30 -40,-44Z" fill="#8fd16a" stroke-width="3"/>
      ${olho(0, -72, 9)}${olho(28, -72, 9)}${bravo(-14, -90, 10, -82)}${bravo(43, -90, 21, -82)}
      <path d="M2,-48q13,-9 26,0q-13,9 -26,0z" fill="#fff" stroke-width="3"/>
      <path d="M-42,-60C-66,-58 -76,-38 -76,-14C-74,4 -46,4 -44,-14C-46,-28 -44,-36 -36,-40Z" fill="#5fb84c"/>${traco('M-66,-6v8M-56,-4v8')}
    </g><g class="punho"><path d="M44,-60C68,-58 80,-38 80,-14C78,4 50,4 48,-14C50,-28 46,-36 38,-40Z" fill="#5fb84c"/>${traco('M60,-4v8M70,-6v8')}</g>`],

  // cabinho -> serpente com rabo de tomada -> três cabeças numa régua
  fiozo: (() => {
    const cabo = (d, w = 20) => `${tubo(d, 'var(--el)', w)}`;
    const cabeca = (x, y, s, feroz, g = 0) => em(x, y, s, `<path d="M36,-28h20M34,-14h20" fill="none" stroke-width="12"/><path d="M38,-28h17M36,-14h17" fill="none" stroke="#cfd8e2" stroke-width="5"/>
      <path d="M-18,-6C-24,-28 -12,-46 10,-46H24C36,-46 40,-38 40,-22C40,-6 36,2 24,2H0C-10,2 -16,2 -18,-6Z" fill="var(--el)"/>
      <path d="M-18,-6C-24,-28 -12,-46 10,-46C-2,-34 -6,-14 2,2C-10,2 -16,2 -18,-6Z" fill="#c98a00" stroke="none"/>
      ${olho(9, -26, 7.5)}${olho(27, -26, 7)}${feroz ? bravo(0, -39, 15, -35) + bravo(36, -39, 22, -35) : ''}${traco('M11,-10q8,5 16,0')}`, g);
    return [() => `<g class="corpo ondula">${cabo('M-46,-10C-20,0 28,0 28,-14C28,-28 -14,-20 -12,-44')}
      <path d="M-40,-9C-18,-2 14,-3 22,-12" fill="none" stroke="#ffe68a" stroke-width="3.5"/>${cabeca(-8, -40, 0.95)}</g>`,
    () => `<g class="corpo ondula">
      <path d="M-52,-24l-22,-8q-8,16 2,30l22,-2z" fill="#fff"/>${traco('M-68,-18h0.1M-62,-10h0.1', T, 5)}
      ${cabo('M-52,-12C-30,4 34,2 42,-12C48,-26 -40,-26 -42,-40C-42,-56 34,-46 30,-66C26,-80 -10,-70 -8,-92', 22)}
      <path d="M-46,-10C-26,2 26,0 36,-11M-34,-40C-26,-46 16,-44 24,-60" fill="none" stroke="#ffe68a" stroke-width="3.5"/>
      <path d="M-20,-116l-26,-4l14,-7l-12,-15l28,8zM-22,-94l-24,8l10,-14z" fill="#fff"/>
      ${cabeca(-4, -88, 1.08, true)}</g>`,
    () => `<g class="corpo ondula">
      ${cabo('M-22,-26C-54,-40 -58,-60 -48,-80', 18)}${cabeca(-44, -78, [-0.86, 0.86], true, -6)}
      ${cabo('M24,-26C48,-32 42,-44 36,-52', 18)}
      ${cabo('M0,-26C-14,-52 18,-66 -2,-90', 22)}
      <path d="M-26,-118l-20,-12l15,-3l-4,-14l24,14zM16,-132l6,-14l8,16z" fill="#fff"/>
      ${cabeca(0, -86, 1.12, true)}${cabeca(38, -40, 0.84, true, 6)}
      <path d="M-64,-30H58Q66,-30 66,-20V-6Q66,0 58,0H-64Q-72,0 -72,-8V-22Q-72,-30 -64,-30Z" fill="#fff"/>
      <g><circle cx="-48" cy="-15" r="9" fill="#dfe6ea" stroke-width="3"/><circle cx="-20" cy="-15" r="9" fill="#dfe6ea" stroke-width="3"/><circle cx="8" cy="-15" r="9" fill="#dfe6ea" stroke-width="3"/>${traco('M-51,-15h0.1M-45,-15h0.1M-23,-15h0.1M-17,-15h0.1M5,-15h0.1M11,-15h0.1', T, 4)}<path d="M32,-22h22v14h-22z" fill="#ff6b5e" stroke-width="3"/></g></g>`];
  })(),

  // prendedor com um par de asas -> libélula de quatro asas e cauda -> besourão de pinça
  prendelas: [() => `
    <g class="corpo flutua">${asa(-6, -48, 0.8, 0, '#f4fbd6')}
      <path d="M-26,-18L18,-52L30,-44L-14,-8Z" fill="#c98f55"/><path d="M-30,-30L12,-64L38,-60L32,-50L-20,-20Z" fill="#eab876"/>
      <circle cx="-2" cy="-36" r="8" fill="#cfd8e2"/><circle cx="-2" cy="-36" r="3" fill="${T}" stroke="none"/>
      ${olho(19, -57, 8, 3)}${asa(0, -46, 0.85, 18, 'var(--el)', 'b')}</g>`, () => `
    <g class="corpo flutua">
      <path d="M-20,-44L-34,-34L-42,-40L-52,-28L-60,-32L-80,-8L-54,-14L-50,-20L-38,-18L-32,-26L-12,-28Z" fill="var(--el)"/>${traco('M-36,-34l5,9M-53,-28l5,8')}
      ${asa(-2, -58, 1.05, -34, '#f4fbd6')}${asa(4, -62, 1.15, 0, '#f4fbd6')}
      <path d="M-26,-26L34,-70L48,-60L-12,-14Z" fill="#c98f55"/><path d="M-32,-40L22,-84L58,-80L50,-68L-20,-28Z" fill="#eab876"/>
      <circle cx="0" cy="-49" r="10" fill="#cfd8e2"/><circle cx="0" cy="-49" r="4" fill="${T}" stroke="none"/>
      <path d="M32,-82q4,-24 24,-26M20,-82q-4,-22 10,-34" fill="none" stroke-width="5"/><circle cx="57" cy="-108" r="5" fill="#ffcf33"/><circle cx="31" cy="-117" r="5" fill="#ffcf33"/>
      ${olho(34, -75, 9, 3)}${bravo(23, -88, 43, -84)}
      ${asa(-4, -54, 1.0, -18, 'var(--el)', 'b')}${asa(4, -58, 1.15, 26, 'var(--el)', 'b')}</g>`, () => `
    <g class="corpo flutua">
      ${asa(-6, -72, 1.35, -22, '#f4fbd6')}${asa(4, -76, 1.4, 16, '#f4fbd6')}
      <path d="M-40,-46L-84,-30L-46,-24Z" fill="#ffcf33"/>
      <path d="M-24,-26L-34,-6L-42,-2M-4,-20L-8,-2L-16,2M16,-22L18,-4L10,0" fill="none" stroke-width="7"/>
      <path d="M-54,-46C-52,-78 -14,-88 18,-72C32,-60 30,-34 14,-26C-18,-14 -52,-20 -54,-46Z" fill="var(--el)"/>
      <path d="M-52,-46C-30,-54 0,-54 26,-50M-44,-64C-24,-70 0,-70 22,-66" fill="none" stroke="#5f7010" stroke-width="4"/>
      <path d="M-46,-34C-24,-22 4,-24 20,-32" fill="none" stroke="#dff0a0" stroke-width="4"/>
      <path d="M10,-74C22,-108 64,-116 82,-86L68,-76C56,-92 40,-88 34,-66Z" fill="#eab876"/>
      <path d="M10,-30C26,-6 62,-4 82,-32L68,-42C56,-28 40,-28 32,-42Z" fill="#c98f55"/>
      <circle cx="22" cy="-52" r="17" fill="#cfd8e2"/><path d="M22,-52m-9,0a9,9 0 1 1 9,9" fill="none"/>
      ${olho(36, -68, 9, 3)}${bravo(25, -82, 47, -76)}
      ${asa(-14, -64, 1.2, -4, '#c6de54', 'b')}</g>`],

  // pedra de amolar -> mó com aro e braços -> engrenagem dupla de guerra
  moenda: (() => {
    const mo = (r, dentes, aro) => `<g class="roda">${dentes}<circle cx="0" cy="0" r="${r}" fill="#b8aa8a"/>
      <path d="M${-r * 0.7},${-r * 0.7}A${r},${r} 0 1 0 ${r * 0.7},${r * 0.7}A${r * 1.13},${r * 1.13} 0 0 1 ${-r * 0.7},${-r * 0.7}Z" fill="var(--el)" stroke="none"/>
      ${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${i * 60 + 12})" d="M${r * 0.5},0L${r * 0.9},${r * 0.18}" fill="none" stroke="#6d6250" stroke-width="4"/>`).join('')}
      ${aro ? `<circle r="${r - 1}" fill="none" stroke="${aro}" stroke-width="9"/><circle r="${r + 4}" fill="none" stroke-width="3.5"/><circle r="${r - 6}" fill="none" stroke-width="3"/>` : `<circle r="${r}" fill="none"/>`}</g>`;
    const cara = (r, feroz) => `<circle r="${r * 1.5}" fill="#4b4234"/><g class="olho"><circle cx="2" r="${r}" fill="#fff"/><circle cx="${2 + r * 0.33}" cy="1" r="${r * 0.47}" fill="${T}" stroke="none"/></g>${feroz ? bravo(-r * 0.9, -r * 1.25, r * 1.3, -r * 0.85) : ''}`;
    const pontas = (n, r, h, cor) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${(i * 360) / n})" d="M-10,${-r + 4}L-6,${-r - h}H6L10,${-r + 4}Z" fill="${cor}"/>`).join('');
    return [() => `${perna(-11, 'a', '#6d6250', '#5a503f', 14)}${perna(11, 'b', '#6d6250', '#5a503f', 14)}
      <g class="corpo">${em(0, -44, 1, mo(35, '') + cara(12))}</g>`,
    () => `${perna(-15, 'a', '#6d6250', '#5a503f', 20)}${perna(15, 'b', '#6d6250', '#5a503f', 20)}
      <path d="M-36,-62L-64,-54" fill="none" stroke-width="13"/><path d="M-36,-62L-64,-54" fill="none" stroke="#d9a066" stroke-width="6"/><path d="M-84,-58l14,-14l16,6l2,18l-14,10l-16,-6z" fill="#8f8162"/>
      <g class="corpo">${em(0, -62, 1, mo(44, '', '#e3a73a') + cara(15, true))}
        <path d="M-26,-102L-14,-124L0,-108L14,-126L28,-101Q0,-114 -26,-102Z" fill="#8f8162"/></g>
      <g class="punho"><path d="M38,-60L62,-52" fill="none" stroke-width="13"/><path d="M38,-60L62,-52" fill="none" stroke="#d9a066" stroke-width="6"/><path d="M56,-58l14,-14l16,8l0,18l-14,10l-16,-6z" fill="#8f8162"/></g>`,
    () => `${perna(4, 'a', '#6d6250', '#3f3728', 14)}${perna(34, 'b', '#6d6250', '#3f3728', 14)}
      <g class="corpo"><path d="M-50,-30L16,-72L22,-56L-44,-16Z" fill="#b9743a"/>
        ${em(-50, -28, 1, mo(20, pontas(8, 20, 9, '#8fa2b5'), '#8fa2b5'))}
        ${em(18, -68, 1, mo(48, pontas(10, 48, 17, '#cfd8e2'), '#e3a73a') + cara(17, true))}
        <path d="M-60,-50V-112" fill="none" stroke-width="6"/><path class="capa" d="M-60,-114L-26,-102L-60,-86Z" fill="#ff6b5e"/></g>`];
  })(),

  // bigorninha -> bigorna no toco -> torre de forja
  bigorno: (() => {
    const tampo = (feroz) => `<path d="M-52,-34H34C46,-34 60,-38 74,-46C72,-20 52,-2 26,0H-34C-46,-4 -52,-16 -52,-34Z" fill="#9db6c4"/>
      <path d="M-52,-34H34C46,-34 60,-38 74,-46C72,-38 66,-30 60,-26H-50Z" fill="#dbe7ee" stroke="none"/><path d="M-52,-34H34C46,-34 60,-38 74,-46C72,-20 52,-2 26,0H-34C-46,-4 -52,-16 -52,-34Z" fill="none"/>
      ${olho(2, -15, 7.5)}${olho(24, -16, 7.5)}${feroz ? bravo(-8, -27, 9, -23) + bravo(35, -28, 19, -23) : ''}`;
    return [() => `<g class="corpo firme"><path d="M-32,0L-24,-14H24L32,0Z" fill="#56707f"/><path d="M-20,-12C-14,-20 -16,-24 -24,-30H24C16,-24 14,-20 20,-12Z" fill="var(--el)"/>${em(-4, -28, 0.86, tampo(false))}</g>${martelo(-34, -64, 0.62, '')}`,
    () => `<g class="corpo firme"><path d="M-38,0C-32,-14 -34,-26 -32,-38H32C34,-26 32,-14 38,0Z" fill="#b9743a"/><path d="M-32,-38H32V-28Q0,-22 -32,-28Z" fill="#eab876" stroke-width="3"/>${traco('M-20,-20v14M0,-16v12M20,-20v14', '#7c4a24')}
      <path d="M-24,-38C-16,-48 -18,-54 -30,-60H30C18,-54 16,-48 24,-38Z" fill="var(--el)"/>${em(0, -58, 1, tampo(true))}<path d="M-52,-92H34" fill="none" stroke="#ff8a2b" stroke-width="6"/></g>${martelo(-44, -100, 0.95, '')}`,
    () => `<g class="corpo firme">
      <path d="M-68,0L-60,-62H60L68,0Z" fill="#56707f"/><path d="M-66,-60V-78H-48V-68H-30V-78H-12V-68H12V-78H30V-68H48V-78H66V-60Z" fill="var(--el)"/>
      <path d="M-24,-2V-24a24,22 0 0 1 48,0V-2Z" fill="#3b1322"/><g>${chama(-8, -3, 0.8, '#ff8a2b')}${chama(9, -3, 0.95, '#ef5a2f')}</g>
      <g><circle cx="-46" cy="-44" r="5" fill="#ffcf33" stroke-width="3"/><circle cx="46" cy="-44" r="5" fill="#ffcf33" stroke-width="3"/><circle cx="-50" cy="-14" r="5" fill="#ffcf33" stroke-width="3"/><circle cx="50" cy="-14" r="5" fill="#ffcf33" stroke-width="3"/></g>
      ${em(0, -74, 0.95, tampo(true))}</g>${em(-36, -100, [-1.05, 1.05], `<g class="martelo m2">${tubo('M0,0L32,-24', '#d9a066', 12)}<path d="M20,-34L38,-42L54,-14L36,-8Z" fill="#ffcf33"/></g>`)}${martelo(6, -108, 0.95, '', '#ffcf33')}`];
  })(),

  // pipinha -> arraia de asa larga -> pipa-mãe com asas em camadas e rabiola de filhotes
  pipaco: (() => {
    const laco = (x, y, cor) => `<path d="M${x},${y}l-12,-7l1,14zM${x},${y}l12,-7l-1,14z" fill="${cor}"/>`;
    return [() => `<g class="corpo flutua"><g class="rabo"><path d="M-14,-24C-32,-20 -26,-6 -46,-4" fill="none" stroke-width="4"/>${laco(-30, -13, '#ff6b5e')}</g>
      <path d="M14,-94L42,-52L-14,-20L-24,-72Z" fill="var(--el)"/><path d="M14,-94L6,-58L-24,-72Z" fill="#ffcf33"/><path d="M6,-58L42,-52L-14,-20Z" fill="#5a78d6"/>
      ${olho(10, -64, 7.5, 3)}${olho(27, -58, 7, 3)}${traco('M10,-46q6,4 11,1', '#fff')}</g>`,
    () => `<g class="corpo flutua"><g class="rabo"><path d="M-30,-70C-50,-62 -44,-42 -62,-38C-74,-34 -70,-22 -80,-18M-30,-62C-40,-44 -28,-32 -42,-20C-50,-14 -46,-4 -54,0" fill="none" stroke-width="4"/>${laco(-49, -54, '#ff6b5e')}${laco(-66, -36, '#ffcf33')}${laco(-36, -36, '#ffcf33')}${laco(-46, -14, '#ff6b5e')}</g>
      <path d="M68,-74C48,-88 26,-100 -8,-138C-4,-116 -10,-100 -36,-72C-14,-54 -6,-38 -8,-14C22,-42 46,-60 68,-74Z" fill="var(--el)"/>
      <path d="M-8,-138C-4,-116 -10,-100 -36,-72L14,-78Z" fill="#ffcf33"/><path d="M-8,-14C-6,-38 -14,-54 -36,-72L14,-78Z" fill="#5a78d6"/>
      ${traco('M-36,-72L68,-74')}
      ${olho(22, -88, 8.5, 3)}${olho(44, -80, 7.5, 3)}${bravo(12, -103, 30, -98)}${bravo(56, -92, 42, -92)}${traco('M26,-64q8,4 15,-2', '#fff')}</g>`,
    () => `<g class="corpo flutua"><g class="rabo"><path d="M-30,-74C-48,-66 -46,-46 -62,-40C-70,-34 -66,-20 -76,-10" fill="none" stroke-width="4"/>
        ${em(-54, -46, 0.4, `<path d="M0,-34L28,0L0,40L-28,0Z" fill="#ff6b5e" stroke-width="8"/>`, 24)}${em(-70, -18, 0.36, `<path d="M0,-34L28,0L0,40L-28,0Z" fill="#ffcf33" stroke-width="9"/>`, 14)}</g>
      <path d="M-8,-84L-66,-138L-52,-96L-84,-88L-34,-68L-54,-30L-34,-34L-38,0L4,-54Z" fill="#ff6b5e"/>
      <path d="M12,-86L-24,-142L-20,-102L-48,-104L-16,-74L-34,-44L-14,-46L-8,-8L26,-58Z" fill="#ffcf33"/>
      <path d="M80,-72C56,-90 40,-104 14,-142C14,-112 8,-94 -12,-74C8,-58 18,-40 20,-10C42,-40 58,-58 80,-72Z" fill="var(--el)"/>
      <path d="M20,-10C18,-40 8,-58 -12,-74L30,-76Z" fill="#5a78d6"/>${traco('M-12,-74L80,-72')}
      ${olho(34, -90, 9.5, 3)}${olho(57, -80, 8, 3)}${bravo(23, -108, 44, -101)}${bravo(70, -92, 53, -93)}
      <path d="M36,-64q12,6 24,-3q-10,16 -24,3z" fill="#fff" stroke-width="3"/></g>`];
  })(),

  // picolé -> casquinha de chocolate -> duplo com coroa de gelo
  picolino: [() => `
    ${perna(-10, 'a', '#e9c48f', '#c98f55', 18)}${perna(10, 'b', '#e9c48f', '#c98f55', 18)}
    <g class="corpo"><path d="M-27,-18V-72A27,27 0 0 1 27,-72V-18Q22,-10 17,-16Q10,-22 5,-14Q0,-7 -5,-14Q-10,-22 -16,-15Q-22,-9 -27,-18Z" fill="var(--el)"/>
      <path d="M-27,-18V-42Q0,-33 27,-42V-18Q22,-10 17,-16Q10,-22 5,-14Q0,-7 -5,-14Q-10,-22 -16,-15Q-22,-9 -27,-18Z" fill="#ff86a6" stroke-width="3"/>${traco('M-17,-50V-72Q-16,-82 -8,-87', '#dff9ff', 5)}
      ${olho(0, -58, 7.5)}${olho(17, -58, 7)}${traco('M5,-46q5,4 9,0')}</g>`, () => `
    ${perna(-12, 'a', '#e9c48f', '#c98f55', 22)}${perna(12, 'b', '#e9c48f', '#c98f55', 22)}
    <path d="M-30,-52L-56,-34L-52,-54Z" fill="#e6fbff"/>
    <g class="corpo"><path d="M-34,-22V-92A34,34 0 0 1 8,-125C6,-114 14,-108 23,-109C21,-100 27,-94 34,-94V-22Q29,-14 23,-20Q14,-26 8,-18Q2,-10 -4,-18Q-10,-26 -18,-19Q-27,-12 -34,-22Z" fill="var(--el)"/>
      <path d="M-34,-22V-50Q0,-40 34,-50V-22Q29,-14 23,-20Q14,-26 8,-18Q2,-10 -4,-18Q-10,-26 -18,-19Q-27,-12 -34,-22Z" fill="#ff86a6" stroke-width="3"/>
      <path d="M-34,-86V-92A34,34 0 0 1 8,-125C6,-114 14,-108 23,-109C21,-100 27,-94 34,-94V-90Q27,-80 18,-88Q10,-96 2,-88Q-6,-76 -14,-88Q-24,-96 -34,-86Z" fill="#6b3a2c" stroke-width="3"/>${traco('M-18,-106l5,4M-2,-114l1,6M5,-100l5,-3', '#ffcf33', 4)}
      ${olho(0, -68, 8)}${olho(21, -68, 7.5)}${bravo(-9, -80, 6, -78)}${traco('M5,-53q6,5 12,0')}</g>
    <g class="punho"><path d="M32,-52L62,-42L46,-32Z" fill="#e6fbff"/></g>`, () => `
    ${perna(-26, 'a', '#e9c48f', '#c98f55', 22)}${perna(26, 'b', '#e9c48f', '#c98f55', 22)}
    <path d="M-50,-60L-84,-74L-70,-54L-84,-34L-50,-40Z" fill="#e6fbff"/>
    <g class="corpo"><path d="M-40,-104L-48,-140L-24,-120L-14,-146L2,-120L18,-146L26,-120L50,-138L42,-104Z" fill="#e6fbff"/>${traco('M-34,-112l-5,-14M-10,-118l-3,-14M16,-118l3,-14M38,-112l5,-12', '#4fc6dc')}
      <path d="M-54,-20V-84A27,30 0 0 1 0,-92A27,30 0 0 1 54,-84V-20Q48,-10 40,-18Q30,-26 22,-16Q14,-6 6,-16Q0,-24 -8,-16Q-16,-6 -24,-16Q-32,-26 -42,-17Q-49,-11 -54,-20Z" fill="var(--el)"/>
      <path d="M-54,-78V-84A27,30 0 0 1 0,-92A27,30 0 0 1 54,-84V-78Q44,-66 34,-78Q24,-88 14,-78Q6,-66 -2,-78Q-12,-88 -22,-76Q-32,-64 -40,-76Q-48,-84 -54,-78Z" fill="#6b3a2c" stroke-width="3"/>${traco('M-36,-98l5,4M-18,-94l2,-6M16,-96l5,4M36,-94l3,-6', '#ffcf33', 4)}
      <path d="M-54,-20V-38Q0,-26 54,-38V-20Q48,-10 40,-18Q30,-26 22,-16Q14,-6 6,-16Q0,-24 -8,-16Q-16,-6 -24,-16Q-32,-26 -42,-17Q-49,-11 -54,-20Z" fill="#ff86a6" stroke-width="3"/>
      ${olho(2, -57, 9)}${olho(29, -57, 9)}${bravo(-10, -71, 10, -67)}${bravo(42, -71, 22, -67)}${traco('M9,-41q7,5 14,0')}</g>
    <g class="punho"><path d="M50,-60L84,-76L72,-54L86,-34L50,-40Z" fill="#e6fbff"/></g>`],

  // filhote de colher de jardim -> pá com lanterna -> escavador de picaretas
  cavuco: (() => {
    const monte = '<g class="monte"><path d="M-46,0C-40,-22 -22,-18 -14,-30C-2,-40 12,-34 18,-24C34,-24 42,-14 48,0Z" fill="#8a5429"/><path d="M-24,-10l8,-4M2,-20l9,-3M20,-8l9,-2" fill="none" stroke="#d79a5e" stroke-width="3"/></g>';
    const pe = (x, h, l) => `<g class="perna ${l}"><path d="M${x},${-h}h15l3,${h}h-20z" fill="#7c4a24"/></g>`;
    return [() => `${monte}<g class="bicho-inteiro">${pe(-28, 16, 'a')}${pe(4, 16, 'b')}<g class="corpo">
        ${tubo('M-34,-32L-50,-48', '#d9a066', 10)}
        <path d="M-38,-22C-42,-46 -22,-60 0,-58C18,-58 26,-48 26,-34C26,-18 14,-10 -8,-10C-26,-10 -36,-12 -38,-22Z" fill="var(--el)"/>
        <path d="M-36,-22C-34,-15 -20,-12 -6,-12C8,-12 20,-18 23,-26C8,-19 -20,-17 -36,-22Z" fill="#f0c088" stroke="none"/>
        <path d="M20,-52C36,-54 54,-44 60,-30C48,-20 30,-20 18,-26Z" fill="#cfd8e2"/><path d="M26,-46C36,-46 46,-40 52,-33" fill="none" stroke="#fff" stroke-width="4"/>
        ${olho(8, -42, 8, 3)}</g></g>`,
    () => `${monte}<g class="bicho-inteiro">${pe(-36, 24, 'a')}${pe(6, 24, 'b')}<g class="corpo">
        ${tubo('M-42,-46L-66,-78', '#d9a066', 12)}${tubo('M-80,-76L-56,-94', '#e2473f', 13)}
        <path d="M-42,-60l-10,-30l22,16l6,-26l16,22l14,-20l4,28z" fill="#cfd8e2"/>
        <path d="M-50,-28C-56,-62 -28,-80 0,-78C24,-78 34,-64 34,-46C34,-26 16,-14 -10,-14C-34,-14 -48,-16 -50,-28Z" fill="var(--el)"/>
        <path d="M-48,-30C-46,-20 -28,-17 -8,-17C10,-17 26,-24 31,-36C10,-26 -26,-24 -48,-30Z" fill="#f0c088" stroke="none"/>${traco('M-34,-50l6,-7M-22,-56l6,-7M-28,-38l6,-7', '#7c4a24')}
        <path d="M24,-74C50,-78 76,-58 82,-24C56,-14 32,-18 20,-34Z" fill="#cfd8e2"/><path d="M32,-65C50,-63 66,-48 73,-30" fill="none" stroke="#fff" stroke-width="4"/>
        <path d="M2,-80q14,-14 28,2l-2,9l-24,2z" fill="#ffcf33"/><path d="M29,-82l15,-7v18z" fill="#fff6c2" stroke-width="3"/>
        ${olho(12, -57, 8.5, 3)}${bravo(1, -70, 19, -65)}</g></g>`,
    () => `${monte}<g class="bicho-inteiro">${pe(-54, 28, 'a')}${pe(-28, 26, 'b')}${pe(6, 26, 'a')}<g class="corpo">
        <path d="M-60,-62L-86,-104L-52,-90L-46,-132L-22,-98L-6,-140L12,-98L30,-122L30,-80Z" fill="#cfd8e2"/>
        <path d="M-68,-34C-74,-80 -36,-100 0,-96C30,-96 42,-78 42,-56C42,-30 20,-18 -14,-18C-46,-18 -66,-20 -68,-34Z" fill="var(--el)"/>
        <path d="M-66,-36C-62,-24 -36,-21 -12,-21C14,-21 32,-30 38,-44C12,-30 -36,-28 -66,-36Z" fill="#f0c088" stroke="none"/>${traco('M-52,-58l8,-9M-36,-68l8,-9M-42,-46l8,-9M-24,-56l8,-9', '#7c4a24', 4)}
        <path d="M22,-42C44,-38 66,-34 78,-14C54,2 26,-6 14,-24Z" fill="#8fa2b5"/>
        <path d="M24,-94C56,-98 84,-76 86,-40L70,-46L62,-34L50,-44L38,-34L18,-48Z" fill="#cfd8e2"/><path d="M36,-84C54,-82 70,-68 77,-54" fill="none" stroke="#fff" stroke-width="5"/>
        <path d="M-8,-98C-6,-118 28,-120 34,-98L32,-88L-8,-88Z" fill="#ffcf33"/><circle cx="24" cy="-102" r="8" fill="#fff6c2" stroke-width="3"/>
        ${olho(12, -72, 10, 3)}${bravo(-2, -88, 22, -82)}</g>
        <g class="punho">${tubo('M-6,-34L22,-8', '#d9a066', 12)}<path d="M2,2C16,0 30,-10 36,-26C40,-12 36,2 24,8C16,12 6,8 2,2Z" fill="#cfd8e2"/></g></g>`];
  })(),
};

export function svgMonstro(id, forma = 0) {
  const arte = DESENHOS[id][forma]();
  return `<svg class="monstro m-${id}" viewBox="-86 -146 172 160" style="--el:${TIPOS[CARTAS[id].tipos[0]].cor}" aria-hidden="true">
    <g class="arte">${arte}</g></svg>`;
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
