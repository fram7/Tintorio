import { cajaDe, COSAS, ESCALA_AFUERA, familiaDe, pinturasDe, PUESTA_CASA, puestasEn, type CasaPrincipal, type Cuarto, type Familia, type IdPuesto, type Pintura } from '../data/casa';
import type { Region } from '../sim/mapa';
import { ALACENA, ALMOHADAS, BLUSA_SI, CABECERA, CAMISA, CANALES, CHOCORAMO, COBIJA, COLCHON, FRISBY, MECEDORA_CUERDAS, NEVERA, OLLA, PIECERA, SABANA, SOMBRERO, TOTTO, TRAGOS, YIPAO_DE_LADO } from './marcas/casa.js';

/** La casa principal, dibujada por código. Cada cuarto mide 400 × 300; «afuera» mide 480 × 400 y es lo mismo que se ve en el mapa. */
const ALTO = 300;
/** Lo que se ve de cada cuarto; afuera hay más campo alrededor. */
export const vistaDe = (c: Cuarto) => (c === 'afuera' ? { x: -27, y: 0, w: 534, h: 400 } : { x: 0, y: 0, w: 400, h: 300 });

// Trazos cortos: rectángulo, círculo, óvalo, relleno y línea.
const r = (x: number, y: number, w: number, h: number, f: string, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${rx ? ` rx="${rx}"` : ''}/>`;
const o = (x: number, y: number, q: number, f: string) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const e = (x: number, y: number, a: number, b: number, f: string) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
const l = (d: string, c: string, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rep = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const flor = (x: number, y: number, c: string, q = 2.6) => rep(5, (i) => o(+(x + Math.cos(i * 1.257) * q).toFixed(1), +(y + Math.sin(i * 1.257) * q).toFixed(1), q * 0.72, c)) + o(x, y, q * 0.6, '#ffe08a');
const mata = (x: number, y: number, a: number, c = '#38803d') => rep(7, (i) => { const g = (i - 3) * 0.42, lx = +(x + Math.sin(g) * a).toFixed(1), ly = +(y - Math.cos(g) * a).toFixed(1); return l(`M${x} ${y}Q${+(x + Math.sin(g) * a * 0.3).toFixed(1)} ${+(y - a * 0.8).toFixed(1)} ${lx} ${ly}`, i % 2 ? c : '#5da33e', 3.4); });
const matera = (x: number, y: number, c = '#c4623a') => p(`M${x - 8} ${y - 13}h16l-3 13h-10z`, c) + r(x - 9.5, y - 16, 19, 4.5, '#d97b4e', 1.5);

/** Una parte que se mueve por su cuenta, y algo fijo del cuarto que responde cuando lo tocan. */
const q = (clase: string, s: string) => `<g class="${clase}">${s}</g>`;
const V = (que: string, s: string, clase = '') => `<g class="vivo ${clase}" data-v="${que}">${s}</g>`;
const nada = (x: number, y: number, w: number, h: number) => r(x, y, w, h, 'transparent');
/** Fuego que baila sobre su base, y vapor que sube y se va. */
const llama = (x: number, y: number, dur: number, s: string) => `<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="scale" values="1 1;.88 1.22;1.08 .86;.95 1.14;1 1" dur="${dur}s" repeatCount="indefinite"/>${s}</g></g>`;
const vapor = (d: string, c = 'rgba(255,255,255,.75)', w = 2) => rep(2, (i) => `<path d="${d.split('|')[i]}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 4;0 -7" dur="1.9s" begin="${-i * 0.9}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.9s" begin="${-i * 0.9}s" repeatCount="indefinite"/></path>`);
const titila = (s: string, dur: number, desde = 0.35) => `<g>${s}<animate attributeName="opacity" values="1;${desde};1" dur="${dur}s" repeatCount="indefinite"/></g>`;
const MADERA = '#8a5730', CEDRO = '#6b3f20', CLARA = '#b9824c', NOCHE = '#33241a';

/** Una bandera ondea: la onda nace quieta en el asta y crece hacia la punta. `t` va de 0 a 1 y vuelve a empezar. */
const FASES = Array.from({ length: 9 }, (_, i) => i / 8), SOPLA = 'dur="2.4s" repeatCount="indefinite"', LARGO = 48;
const brisa = (x: number, t: number) => { const a = (x + 20) / LARGO; return 2.7 * Math.min(1, a * 1.5) * Math.sin(a * 6.6 - t * Math.PI * 2 + 0.6); };
const orilla = (x: number, w: number, y: number, t: number, atras = false) => Array.from({ length: 13 }, (_, i) => { const q = x + w * (atras ? 12 - i : i) / 12; return `${q.toFixed(1)} ${(y + brisa(q, t)).toFixed(1)}`; }).join('L');
const tela = (y: number, alto: number, x: number, w: number, t: number) => `M${orilla(x, w, y, t)}L${orilla(x, w, y + alto, t, true)}z`;
const franja = (y: number, alto: number, c: string, x = -20, w = LARGO) => `<path d="${tela(y, alto, x, w, 0)}" fill="${c}"><animate attributeName="d" ${SOPLA} values="${FASES.map((t) => tela(y, alto, x, w, t)).join(';')}"/></path>`;
/** Los dobleces de la tela: sombra donde la onda baja. */
const dobleces = (y: number, alto: number) => rep(16, (i) => { const w = LARGO / 16, x = -20 + i * w, s = (t: number) => (Math.max(0, brisa(x + w, t) - brisa(x, t)) * 0.2).toFixed(3); return `<path d="${tela(y, alto, x, w, 0)}" fill="#1a1420" opacity="${s(0)}"><animate attributeName="d" ${SOPLA} values="${FASES.map((t) => tela(y, alto, x, w, t)).join(';')}"/><animate attributeName="opacity" ${SOPLA} values="${FASES.map(s).join(';')}"/></path>`; });
/** Lo que va pintado en la mitad de la bandera sube y baja con ella. */
const escudo = (x: number, dibujo: string) => `<g transform="translate(1.5 ${brisa(x, 0).toFixed(1)})">${dibujo}<animateTransform attributeName="transform" type="translate" ${SOPLA} values="${FASES.map((t) => `1.5 ${brisa(x, t).toFixed(1)}`).join(';')}"/></g>`;
/** Una guadua acostada, con sus nudos y las puntas cortadas. */
const cana = (x: number, y: number, w: number) => r(x, y, w, 5.5, '#cdbf62', 2.7) + r(x + 2, y + 0.9, w - 4, 1.4, '#efe49a', 0.7) + rep(3, (i) => r(x + w * (i + 1) / 4 - 1, y - 0.3, 2, 6.1, '#93863a', 0.8));
const asta = (tela: string) => e(-22, -1, 8, 2.6, 'rgba(20,20,15,.3)') + r(-24, -90, 4, 90, '#f4ead2', 2) + o(-22, -91, 3.4, '#f2b632') + tela + dobleces(-87.5, 29);

/** El agua de la fuente, que nunca para: chorros que bajan, gotas en la punta y ondas en el pozo. */
const gotea = (d: string, dur: number) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 6"><animate attributeName="stroke-dashoffset" values="9;0" dur="${dur}s" repeatCount="indefinite"/></path>`;
const CAE = gotea('M0 -54Q-3 -74 -13 -53', 0.5) + gotea('M0 -54Q3 -74 13 -53', 0.5) + gotea('M-19 -50Q-25 -40 -26 -24', 0.42) + gotea('M19 -50Q25 -40 26 -24', 0.42)
  + `<circle cx="0" cy="-68" r="2.6" fill="#e8f8fb"><animate attributeName="cy" values="-66;-71;-66" dur=".7s" repeatCount="indefinite"/></circle>`
  + rep(2, (i) => `<ellipse cx="${-26 + i * 52}" cy="-22" rx="5" ry="1.6" fill="none" stroke="#d8f1f7" stroke-width="1.2"><animate attributeName="rx" values="2;11" dur="1.1s" begin="${i * 0.4}s" repeatCount="indefinite"/><animate attributeName="ry" values=".6;3" dur="1.1s" begin="${i * 0.4}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.1s" begin="${i * 0.4}s" repeatCount="indefinite"/></ellipse>`);

/** Lo que se pone en la casa. El origen es donde apoya, o el centro si cuelga de la pared. */
const D = {
  materas: rep(3, (i) => { const x = (i - 1) * 23; return `<g class="mt" data-x="${x}"><g class="planta">` + mata(x, -15, 17) + flor(x - 7, -27, ['#ec5aa8', '#e2433a', '#fffdf4'][i]!) + flor(x + 6, -31, ['#ec5aa8', '#e2433a', '#fffdf4'][i]!) + flor(x + 1, -21, ['#ff9fd0', '#ff7a5c', '#ffe9f3'][i]!) + `</g><g class="tiesto">${matera(x, 0, ['#c4623a', '#1d5f8a', '#c4623a'][i])}</g></g>`; }),
  banca: e(0, -1, 38, 3.4, 'rgba(20,20,15,.28)') + rep(2, (i) => r(-33 + i * 61, -36, 5, 30, '#8f7f33', 2)) + rep(8, (i) => r(-25.5 + i * 7, -32, 2.6, 17, '#b5a548', 1)) + cana(-36, -36, 72) + r(-34, -17, 68, 5, '#7d6f2c')
    + p('M-32 -17H32L37 -10H-37z', '#efe49a') + rep(2, (i) => l(`M${-33.5 - i * 1.6} ${-14.7 + i * 2.3}H${33.5 + i * 1.6}`, '#c4b661', 1)) + rep(2, (i) => r(-36 + i * 67, -8, 5, 8, '#a5953f', 1.5)) + cana(-38, -11, 76)
    + rep(2, (i) => r(-38 + i * 71.5, -25, 4.5, 16, '#b5a548', 2) + r(-39 + i * 70.5, -26.5, 7.5, 4.5, '#d8cb74', 2.2)),
  perro: `<g><g class="cola">${l('M-15 -15Q-25 -20 -22 -29', '#d99a4a', 4.5)}</g><g class="pata b">${r(-14, -11, 5, 11, '#d0924a', 2)}</g><g class="pata a">${r(4, -11, 5, 11, '#d0924a', 2)}</g>${e(-2, -13, 15, 8.5, '#e0a657')}<g class="pata a">${r(-7, -11, 5, 11, '#e0a657', 2)}</g><g class="pata b">${r(9, -11, 5, 11, '#e0a657', 2)}</g>${o(14, -23, 8, '#e0a657')}${e(21, -20, 5.5, 3.8, '#f0c88a')}${o(25, -21.5, 1.9, NOCHE)}${o(16, -25, 1.5, NOCHE)}${p('M9 -30l-3 11 6 -1z', '#a96c2e')}${l('M8 -17q5 4 10 2', '#c8352b', 3)}${o(13, -13, 2, '#f2b632')}</g>`,
  gallo: `<g transform="scale(.78)"><g class="cola">${rep(3, (i) => l(`M-9 -17Q${-20 - i * 1.5} ${-20 - i * 5} ${-19 + i * 3} ${-28 - i * 4}Q${-24 + i * 3} ${-34 - i * 3} ${-25 + i * 2} ${-20 - i * 3}`, ['#1f5c4c', '#2b7a5e', '#17443c'][i]!, 4))}</g><g class="pata b">${l('M-3 -10V-1h4M-3 -1h-3', '#c98d24')}</g><g class="pata a">${l('M4 -10V-1h5M4 -1h-3', '#e0a02e')}</g>${p('M-13 -20Q-10 -7 1 -7Q13 -8 13 -20L12 -34H4Q2 -23 -13 -20z', '#a8432a') + p('M2 -18Q4 -30 4 -36H13Q15 -26 14 -19Q11 -16 9 -19Q7 -15 5 -19z', '#ef9a34') + p('M-10 -19Q-2 -23 5 -17Q1 -9 -6 -11z', '#7a2c1c') + o(9, -37, 5.6, '#ef9a34') + p('M4 -42q-1 -7 3 -5q1 -6 4 -2q3 -4 4 2q3 0 1 6z', '#d8322a') + p('M14 -38l7 2.5l-7 2.5z', '#f2b632') + e(13, -30.5, 2.4, 3.6, '#d8322a') + o(11, -38, 1.5, NOCHE)}</g>`,
  mula: `<g><g class="cola">${l('M-22 -31Q-29 -26 -27 -14', '#6d4a30', 2.6) + l('M-27.5 -17L-27 -11', NOCHE, 4.5)}</g>${[[-17, 'b', '#6d4a30'], [9, 'a', '#6d4a30']].map(([x, c, f]) => `<g class="pata ${c}">${r(+x!, -20, 4.6, 18, `${f}`, 1.5) + r(+x! - 0.3, -4.5, 5.2, 4.5, NOCHE, 1)}</g>`).join('')}${p('M-23 -30Q-22 -37 -12 -36Q0 -33 11 -37Q19 -37 18 -26Q17 -17 8 -17H-14Q-23 -18 -23 -30z', '#8a6040')}${[[-21.5, 'a'], [13, 'b']].map(([x, c]) => `<g class="pata ${c}">${r(+x!, -20, 4.6, 18, '#8a6040', 1.5) + r(+x! - 0.3, -4.5, 5.2, 4.5, NOCHE, 1)}</g>`).join('')}${p('M9 -35L20 -52L27 -46L19 -24z', '#8a6040') + l('M9.5 -37L19.5 -53', NOCHE, 3.4) + p('M20 -53Q16 -66 19.5 -69Q24 -64 24 -53z', '#6d4a30') + p('M23 -53Q23 -67 27 -69Q30 -63 27 -52z', '#8a6040') + p('M18 -51Q21 -57 28 -53L38 -43Q40 -38 35 -37Q29 -37 22 -43z', '#8a6040') + p('M32 -47.5L38 -43Q40 -38 35 -37Q31 -37 29.5 -39z', '#e2cfae') + o(36.5, -41.5, 0.9, NOCHE) + o(26.5, -49, 1.6, NOCHE) + p('M-13 -37Q-2 -33 8 -37L9 -31Q-2 -28 -14 -31z', '#c8352b') + l('M-13 -33Q-2 -29.5 8.5 -33', '#f2b632', 1.4) + r(-14, -33, 20, 15, '#d9bd86', 5) + l('M-10 -29q6 3 12 0', '#b3935a', 1.2) + e(-4, -24, 2.6, 3.6, '#7a4a26') + l('M-4 -27V-21', '#d9bd86', 0.9)}</g>`,
  gato: `<g><g class="cola">${l('M-12 -12Q-23 -14 -20 -25Q-18 -31 -13 -29', '#2b2624', 4)}</g><g class="pata b">${r(-12, -9, 4, 9, '#1d1917', 2)}</g><g class="pata a">${r(3, -9, 4, 9, '#1d1917', 2)}</g>${e(-2, -11.5, 13, 6.6, '#2b2624')}${e(-3, -15, 8, 2, '#4a423e')}<g class="pata a">${r(-7, -9, 4, 9, '#2b2624', 2)}${r(-7, -2.5, 4, 2.5, '#fbf1d9', 1)}</g><g class="pata b">${r(7, -9, 4, 9, '#2b2624', 2)}${r(7, -2.5, 4, 2.5, '#fbf1d9', 1)}</g>${e(9.5, -12, 3.4, 4, '#fbf1d9')}${p('M6.5 -23l0.5 -9 6 4.5zM19 -23l0.5 -9 -6.5 4.5z', '#2b2624')}${p('M8.3 -26l0.4 -3.6 2.4 1.9zM17.6 -26l0.3 -3.6 -2.5 1.9z', '#d98f86')}${e(13, -20.5, 8, 7, '#2b2624')}${e(10.4, -21.5, 1.9, 2.2, '#a8d957')}${e(16.6, -21.5, 1.9, 2.2, '#a8d957')}${r(9.9, -23.2, 1, 3.4, '#14100e', 0.5)}${r(16.1, -23.2, 1, 3.4, '#14100e', 0.5)}${e(13.5, -17, 3.4, 2.4, '#fbf1d9')}${p('M12.4 -18.4h2.2l-1.1 1.4z', '#d98f86')}${l('M8 -17l-5 -1M8 -15.5l-5 1M19 -17l5 -1M19 -15.5l5 1', 'rgba(255,255,255,.65)', 0.8)}</g>`,
  buganvil: l('M0 0C-4 -20 6 -30 0 -48M0 -24Q14 -34 20 -46', CEDRO, 5) + rep(34, (i) => { const a = i * 2.4, q = Math.sqrt(i) * 5.2; return o(+(Math.cos(a) * q).toFixed(1), +(-46 + Math.sin(a) * q * 0.72).toFixed(1), 7, i % 4 ? ['#d9308a', '#ec5aa8', '#b81f70'][i % 3]! : '#478a38'); }),
  farol: e(0, -1, 9, 3, 'rgba(20,20,15,.3)') + r(-2, -40, 4, 40, NOCHE) + p('M-7 -40h14l3 -15h-20z', '#5f6a6c') + `<g class="luz">${o(0, -48, 21, 'rgba(255,224,138,.18)') + o(0, -48, 14, 'rgba(255,224,138,.35)') + p('M-7 -40h14l3 -15h-20z', '#ffe08a') + o(0, -46, 3, '#fffbe6')}</g>` + l('M-7 -40h14l3 -15h-20zM0 -40v-15', NOCHE, 2) + p('M-11 -55h22l-11 -7z', NOCHE),
  bandera: asta(franja(-87.5, 14.8, '#ffcd1c') + franja(-73, 7.5, '#17479e') + franja(-65.8, 7.3, '#d0202e')),
  banderaValle: asta(franja(-87, 29, '#cfd3d6') + franja(-84.5, 12, '#89c5e3', -17.5, 43) + franja(-72.5, 12, '#ffffff', -17.5, 43)),
  banderaCauca: asta(rep(3, (i) => franja(-87 + i * 9.6, 9.8, i === 1 ? '#f5c927' : '#2c8a43'))),
  banderaHuila: asta(rep(3, (i) => franja(-87 + i * 9.6, 9.8, ['#ffffff', '#2c8a43', '#f5c927'][i]!))),
  banderaMagdalena: asta(rep(6, (i) => franja(-87 + i * 4.8, 5, i % 2 ? '#d8202a' : '#1746a2')) + escudo(4, rep(10, (i) => { const a = i * Math.PI / 5, q = i % 2 ? 4.4 : 10; return o(+(2.5 + Math.sin(a) * q).toFixed(1), +(-72.6 - Math.cos(a) * q).toFixed(1), 1.4, '#fff'); }) + rep(5, (i) => { const a = i * Math.PI * 0.4; return o(+(2.5 + Math.sin(a) * 6.6).toFixed(1), +(-72.6 - Math.cos(a) * 6.6).toFixed(1), 1, '#fff'); }))),
  willys: e(0, -3, 50, 6, 'rgba(20,20,15,.32)') + YIPAO_DE_LADO,
  orquideas: rep(3, (i) => { const x = (i - 1) * 28, h = 34 + (i % 2) * 12; return r(x - 5, -h, 10, h, ['#7a5636', '#8d6742', '#6d4a2c'][i]!, 3) + mata(x, -h + 6, 13, '#2f7340') + rep(4, (k) => { const fx = x - 12 + k * 8, fy = -h - 4 - (k % 2) * 7; return e(fx - 3, fy, 3.6, 2.4, '#c58be0') + e(fx + 3, fy, 3.6, 2.4, '#c58be0') + e(fx, fy - 3.4, 2.2, 3.4, '#dcb3ee') + e(fx, fy + 2.6, 2.6, 3, '#8a2f9c') + o(fx, fy, 1.1, '#f2d25a'); }); }),
  fuente: e(0, -4, 48, 9, 'rgba(20,20,15,.3)') + p('M-46 -22h92l-5 20q-41 8 -82 0z', '#a69c8e') + e(0, -22, 46, 9, '#c4bbab') + e(0, -22, 40, 7, '#4fa3bd') + r(-5, -48, 10, 26, '#a69c8e') + p('M-20 -52h40l-7 9h-26z', '#b5ab9b') + e(0, -52, 20, 4.4, '#69c0e4') + l('M0 -54Q-3 -74 -13 -53M0 -54Q3 -74 13 -53M-19 -50Q-25 -40 -26 -24M19 -50Q25 -40 26 -24', '#d8f1f7', 2.4) + CAE + rep(5, (i) => r(-38 + i * 16, -14, 12, 7, i % 2 ? '#b8ae9f' : '#968c7e', 2)),
  naranjo: e(0, -2, 26, 6, 'rgba(20,20,15,.3)') + r(-6, -46, 12, 46, '#7a5636', 3) + rep(26, (i) => { const a = i * 2.4, q = Math.sqrt(i) * 7; return o(+(Math.cos(a) * q).toFixed(1), +(-68 + Math.sin(a) * q * 0.9).toFixed(1), 11, ['#2b5e2c', '#3f8a47', '#5da33e'][i % 3]!); }) + `<g class="frutas">${rep(11, (i) => { const a = i * 2.1 + 1, q = 9 + (i * 7) % 26; return o(+(Math.cos(a) * q).toFixed(1), +(-68 + Math.sin(a) * q * 0.9).toFixed(1), 4.4, '#f2932a'); })}</g>`,
  'almuerzo-1': e(0, -2, 28, 5, 'rgba(20,20,15,.3)') + rep(3, (i) => e(-18 + i * 18, -5, 8, 6, i % 2 ? '#8d8375' : '#a69c8e')) + q('fuego', llama(0, -3, 0.7, p('M-12 0q4 -13 7 -7q3 -10 7 -2q4 -5 6 9z', '#f2872c')) + llama(0, -3, 0.5, p('M-6 0q3 -9 6 -4q3 -2 4 4z', '#ffd95a'))) + p('M-24 -38h48q0 28 -24 28t-24 -28z', '#3b3a3a') + e(0, -38, 24, 6, '#5b5a58') + e(0, -38, 20, 4.4, '#e0a83a') + e(-7, -39, 5, 2.4, '#f7dfa0') + e(6, -38, 5, 2, '#a8622c') + o(12, -39, 2, '#5da33e') + q('cucharon', l('M4 -40L16 -58', MADERA, 3)) + vapor('M-8 -46q-4 -5 0 -9|M2 -46q-4 -5 0 -9'),
  'almuerzo-2': r(-30, -30, 60, 30, '#b8583a', 2) + rep(3, (f) => rep(4, (i) => r(-29 + i * 15 - (f % 2) * 3, -28 + f * 9.4, 13, 7.4, f % 2 ? '#c96a48' : '#a94a30', 1))) + r(-14, -20, 28, 20, NOCHE, 6) + q('fuego', llama(0, 0, 0.6, p('M-9 0q3 -13 8 -7q4 -8 10 7z', '#f2872c')) + llama(0, 0, 0.45, p('M-4 0q2 -7 4 -4q2 -3 5 4z', '#ffd95a'))) + r(-33, -34, 66, 5, '#8d8375', 2) + e(0, -37, 27, 5, '#aebac2') + q('carne', p('M-22 -38Q-18 -52 0 -51T22 -38z', '#a8521f') + l('M-13 -45l5 6M-3 -48l5 9M8 -48l5 8', '#7a3512', 2)) + vapor('M-6 -54q-4 -5 0 -9|M7 -54q-4 -5 0 -9') + rep(5, (i) => o(-20 + i * 10, -37, 3, i % 2 ? '#f7dfa0' : '#5da33e')),
  'almuerzo-3': r(-44, -26, 6, 26, CEDRO) + r(38, -26, 6, 26, CEDRO) + r(-51, -30, 102, 7, CLARA, 2) + e(0, -31, 46, 5, '#5da33e') + e(-2, -42, 36, 14, '#c9702c') + e(-2, -46, 30, 8, '#e0903f') + o(36, -44, 11, '#c9702c') + e(46, -43, 4, 5, '#a8521f') + p('M31 -53l-2 -10 9 6z', '#a8521f') + o(38, -47, 1.5, NOCHE) + q('rabo', l('M-37 -45q-8 -4 -4 -10', '#c9702c', 3)) + rep(7, (i) => o(-28 + i * 9, -33, 3, i % 2 ? '#f7dfa0' : '#ffe9a8')) + q('manzana', o(48, -38, 3.6, '#e2433a')),
  'descanso-1': r(-18, -32, 36, 5, CLARA, 2) + r(-15, -28, 4, 28, CEDRO) + r(11, -28, 4, 28, CEDRO) + r(-18, -56, 36, 24, '#8a4a24', 5) + r(-15, -53, 18, 18, '#e4c98a', 2) + rep(5, (i) => r(-14, -51 + i * 3.4, 16, 1.4, '#a88548')) + o(10, -47, 4.6, '#fbf1d9') + q('aguja', l('M10 -47l2 -3', '#c8352b', 1.4)) + o(10, -37.5, 2, '#f2c04a') + l('M12 -56L20 -66', '#aebac2', 1.8) + titila(l('M-22 -60q-4 -4 0 -8', '#c8352b', 1.8), 0.9, 0.2) + titila(l('M-27 -58q-7 -6 0 -13', '#c8352b', 1.8), 1.3, 0.1),
  'descanso-2': l('M-64 -58L-46 -38M64 -58L46 -38', '#e8dcc0', 2.6) + p('M-50 -42Q0 18 50 -42Q0 -10 -50 -42z', '#1d5f8a') + p('M-46 -36Q0 10 46 -36Q0 0 -46 -36z', '#f2b632') + p('M-40 -28Q0 2 40 -28Q0 -4 -40 -28z', '#c8352b') + rep(11, (i) => { const x = -34 + i * 6.8, y = -7 - Math.abs(i - 5) ** 1.8 * 1.35; return l(`M${x} ${y.toFixed(1)}v7`, '#fbf1d9', 1.5); }),
  'descanso-3': e(0, -5, 28, 8, '#7a4aa8') + e(0, -8, 26, 7, '#9a6ac8') + e(0, -13, 17, 8.4, '#e58a2c') + q('rabo', l('M-14 -12Q-22 -20 -12 -21', '#e58a2c', 5)) + o(13, -16, 7.6, '#e58a2c') + p('M8 -21l1 -8 6 5zM15 -23l5 -5 1 8z', '#c96f1c') + q('dormido', l('M9 -16q2 2 4 0M15 -16q2 2 4 0', NOCHE, 1.3)) + `<g class="despierto" opacity="0">${e(11, -16.4, 2, 2.3, '#a8d957') + e(17, -16.4, 2, 2.3, '#a8d957') + r(10.6, -18, 0.9, 3.4, NOCHE) + r(16.6, -18, 0.9, 3.4, NOCHE)}</g>` + l('M-6 -20q2 4 0 8M0 -21q2 4 0 8M-11 -18q2 3 0 6', '#c96f1c', 2) + `<text class="zz" x="20" y="-29" font-size="10" font-weight="800" fill="#75604c" font-family="sans-serif">z z<animateTransform attributeName="transform" type="translate" values="0 3;2 -4" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite"/></text>`,
  'canastos-1': e(0, -2, 21, 4, 'rgba(20,20,15,.28)') + p('M-20 -28h40l-6 27h-28z', '#c99a52') + rep(3, (f) => l(`M${-18.6 + f * 1.6} ${-22 + f * 7}h${37 - f * 3.2}`, '#94682c', 2)) + rep(6, (i) => l(`M${-15 + i * 6} -27L${-11 + i * 4.4} -2`, '#e0b870', 1.5)) + e(0, -28, 20, 5, '#94682c') + q('cerezas', rep(9, (i) => o(-14 + i * 3.5, -30 - (i % 3) * 2.6, 3.6, i % 4 ? '#d9352b' : '#f2932a'))) + l('M-19 -27Q0 -52 19 -27', '#94682c', 3),
  'canastos-2': o(0, -24, 2.6, NOCHE) + l('M0 -23C-20 -8 -16 24 0 25C16 24 20 -8 0 -23', '#7a4a24', 7) + l('M0 -23C-20 -8 -16 24 0 25C16 24 20 -8 0 -23', '#e4c98a', 1.6) + r(-8, 18, 16, 10, '#d9a63a', 2) + r(-4, 21, 8, 4, NOCHE, 1),
  'canastos-3': r(-24, -20, 48, 40, '#b8892e', 2) + r(-21, -17, 42, 34, '#fbf1d9') + p('M-16 -7Q0 -13 16 -7V7Q0 13 -16 7z', '#c8352b') + rep(4, (i) => l(`M${-12 + i * 8} -9v18`, '#fbf1d9', 1.5)) + r(-5, -4, 10, 8, '#f2c04a', 1) + r(-8, 12, 16, 4, '#d9a63a'),
  'camarotes-1': e(0, -2, 40, 5, 'rgba(20,20,15,.28)') + r(-39, -92, 6, 92, CEDRO, 2) + r(33, -92, 6, 92, CEDRO, 2) + rep(2, (i) => { const y = -20 - i * 44; return r(-34, y, 68, 7, MADERA) + r(-33, y - 9, 66, 10, '#fffdf4', 3) + r(-31, y - 14, 18, 8, '#dfeaf4', 3) + `<g class="asoma" opacity="0">${o(-21, y - 15, 6, '#c98a5c') + p(`M${-27.5} ${y - 17}q6.5 -9 13 0z`, NOCHE) + o(-23, y - 14.5, 0.9, NOCHE) + o(-19, y - 14.5, 0.9, NOCHE)}</g>` + r(-11, y - 11, 44, 12, i ? '#2f6f4f' : '#1d5f8a', 3) + r(-11, y - 7, 44, 3, '#f2b632'); }) + r(20, -62, 3, 62, CLARA) + r(30, -62, 3, 62, CLARA) + rep(5, (i) => r(20, -54 + i * 11, 13, 3, CLARA)),
  'camarotes-2': r(-27, -24, 40, 24, '#a8622c', 3) + r(-27, -14, 40, 3, '#7a4218') + r(-20, -24, 4, 24, '#e4c98a') + r(2, -24, 4, 24, '#e4c98a') + l('M-12 -24v-5h10v5', NOCHE, 2.6) + q('gallina', p('M8 -29Q8 -42 18 -40L22 -44Q29 -46 28 -38Q32 -26 20 -23Q10 -21 8 -29z', '#c8693a') + o(24, -41, 4.4, '#d98048') + p('M21 -45q1 -5 3 -2q2 -4 4 1l-1 3z', '#d5422f') + p('M28 -42l5 1.6 -5 2z', '#f2b632') + o(25, -42, 1, NOCHE) + p('M11 -32q7 6 13 0q-3 9 -13 0z', '#a8521f')),
  'luna-1': r(-20, -27, 40, 54, '#fffdf4', 2) + r(-20, -27, 40, 25, '#1d3f6a', 2) + o(0, -15, 8, '#ffe9a8') + `<circle class="sombra" cx="4" cy="-17" r="7.4" fill="#1d3f6a"/>` + rep(4, (i) => titila(o(-15 + i * 9.6, -22 + (i % 2) * 14, 1.1, '#fff'), 1.4 + i * 0.5, 0.15)) + r(-20, -2, 40, 5, '#c8352b') + rep(3, (f) => rep(6, (i) => o(-15 + i * 6, 8 + f * 6, 1.7, (i + f) % 5 ? '#b8ab8e' : '#c8352b'))),
  'luna-2': r(-25, -20, 50, 40, MADERA, 2) + r(-22, -17, 44, 34, '#fffdf4') + l('M-16 -12V11H17', NOCHE, 1.6) + q('barras', rep(5, (i) => r(-13 + i * 6, 10 - (4 + i * 4), 4, 4 + i * 4, ['#8fbf3a', '#5da33e'][i % 2]!))) + q('sube', l('M-12 4L-4 0L4 -5L15 -13', '#c8352b', 2)),
  'luna-3': q('hojas', mata(-8, -16, 24, '#2c6a34') + rep(7, (i) => o(-22 + i * 4.8, -26 - (i % 3) * 6, 3, i % 3 ? '#d9352b' : '#f2932a'))) + matera(-8, 0, '#1d5f8a') + r(4, -74, 28, 20, '#fffdf4', 7) + p('M10 -56l-5 9 11 -7z', '#fffdf4') + q('corazon', p('M18 -58C8 -65 13 -72 18 -67C23 -72 28 -65 18 -58z', '#d9488b')),
  'sombra-1': e(2, -2, 24, 6, 'rgba(20,20,15,.28)') + l('M0 0V-44M0 -30L-20 -56M0 -34L20 -58', '#7a5636', 7) + q('copa', rep(24, (i) => { const a = i * 2.4, k = Math.sqrt(i) * 8; return e(+(Math.cos(a) * k).toFixed(1), +(-72 + Math.sin(a) * k * 0.62).toFixed(1), 12, 8, ['#3f8a47', '#5da33e', '#7fbf4a'][i % 3]!); }) + rep(6, (i) => q('guama', l(`M${-27 + i * 11} ${-56 + (i % 2) * 6}q4 9 0 18`, '#a8b04a', 4)))),
  'sombra-2': q('hojas', rep(9, (i) => { const a = (i - 4) * 0.36; return p(`M-4 -14L${+(Math.sin(a) * 30).toFixed(1)} ${+(-14 - Math.cos(a) * 30).toFixed(1)}L4 -14z`, i % 2 ? '#7fb59a' : '#5a9678'); })) + matera(0, 0) + l('M-9 -12q9 6 18 0', '#c8352b', 2.6),
  'sombra-3': r(-20, -20, 40, 20, '#c9bfa6', 3) + rep(4, (i) => r(-18 + i * 9.4, -17 + (i % 2) * 7, 8, 6, '#a69c8e', 1.5)) + p('M-18 -20V-52Q-18 -72 0 -72Q18 -72 18 -52V-20z', '#fffdf4') + p('M-13 -20V-51Q-13 -67 0 -67Q13 -67 13 -51V-20z', '#69a8c8') + q('santo', p('M-7 -20L-5 -44H5L7 -20z', '#7a5030') + p('M-9 -22L-5 -44L-2 -22z', '#2f6f4f') + o(0, -49, 5, '#e8b98a') + p('M-4 -47q4 8 8 0l-1 6q-3 2 -6 0z', '#6b4a2c') + e(0, -53, 8, 2, '#d9c08a')) + l('M9 -20V-46', MADERA, 2) + rep(5, (i) => flor(-16 + i * 8, -18, ['#e2433a', '#fffdf4', '#f2b632'][i % 3]!, 2.2)),
  'mecanico-1': q('llaves', l('M-14 -22L-20 -33M14 -21l7 -9', '#aebac2', 3) + o(-20, -33, 3, '#aebac2')) + r(-20, -20, 40, 20, '#c8352b', 2) + r(-20, -13, 40, 2, '#8a1f18') + r(-4, -16, 8, 6, '#f2c04a', 1) + l('M-10 -20v-7h20v7', NOCHE, 2.6) + l('M-6 -4q6 -7 12 0t10 -2', '#b8892e', 1.8),
  'mecanico-2': r(-35, -30, 70, 6, CLARA, 2) + r(-31, -25, 5, 25, CEDRO) + r(26, -25, 5, 25, CEDRO) + r(-22, -48, 26, 18, '#2f7fae', 3) + o(-9, -39, 6, '#e8eef0') + o(-9, -39, 2.4, NOCHE) + r(4, -43, 8, 7, '#8d9aa0') + q('pinon', o(20, -36, 6, '#aebac2') + rep(6, (i) => r(+(20 + Math.cos(i * 1.047) * 6 - 1.6).toFixed(1), +(-36 + Math.sin(i * 1.047) * 6 - 1.6).toFixed(1), 3.2, 3.2, '#aebac2')) + o(20, -36, 2, NOCHE)) + rep(3, (i) => q('tornillo', o(-12 + i * 9, -2, 2, '#8d9aa0'))),
  'mecanico-3': r(-25, -28, 50, 28, '#c9a066', 1) + rep(3, (i) => r(-25, -27 + i * 9.4, 50, 1.4, '#94703a')) + r(-25, -28, 4, 28, '#a97f45') + r(21, -28, 4, 28, '#a97f45') + `<text x="0" y="-9" text-anchor="middle" font-size="9" font-weight="800" fill="#7c2f1c" font-family="sans-serif">FRÁGIL</text>` + q('pieza', o(-11, -34, 7, '#aebac2') + o(-11, -34, 3, '#5d676c')) + q('pieza', r(0, -40, 7, 12, '#d9a63a', 2)) + q('pieza', rep(4, (i) => l(`M${12 + i * 2.4} -28q5 -9 1 -14`, '#f2d25a', 3.4))),
  'fama-1': r(-24, -28, 48, 5, CLARA, 2) + r(-20, -24, 4, 24, CEDRO) + r(16, -24, 4, 24, CEDRO) + q('termo', r(-16, -56, 18, 28, '#c8352b', 4) + r(-16, -47, 18, 4, '#fbf1d9') + r(-12, -61, 10, 6, NOCHE, 2) + l('M2 -52q8 4 0 14', '#c8352b', 3)) + q('pocillo', r(6, -36, 11, 8, '#fffdf4', 2) + e(11.5, -36, 5, 1.8, '#5b2f14')) + vapor('M10 -40q-3 -4 0 -8|M14 -40q-3 -4 0 -8', '#b8ab8e', 1.8),
  'fama-2': r(-16, -14, 32, 14, CEDRO, 2) + r(-9, -10, 18, 6, '#f2c04a', 1) + r(-3, -28, 6, 14, '#b8892e') + p('M-14 -58h28q0 28 -14 31q-14 -3 -14 -31z', '#f2c04a') + p('M-9 -56h6q0 18 4 25q-10 -7 -10 -25z', '#ffe08a') + l('M-14 -54q-10 0 -7 9t10 6M14 -54q10 0 7 9t-10 6', '#d9a63a', 3) + q('tejo', e(0, -62, 9, 4, '#8d9aa0') + e(0, -63, 6, 2.2, '#cbd4d8')),
  'fama-3': `<g transform="rotate(-24)">${r(-30, -7, 60, 15, '#d9488b', 1)}${r(-30, -5, 60, 2, '#f2c04a')}${r(-30, 4, 60, 2, '#f2c04a')}<text x="0" y="3.4" text-anchor="middle" font-size="7" font-weight="800" fill="#fffdf4" font-family="sans-serif">REINA</text></g>` + q('corona', p('M-15 -14l3 -13 6 8 6 -10 6 10 6 -8 3 13z', '#f2c04a') + rep(3, (i) => o(-8 + i * 8, -17, 1.8, ['#c8352b', '#69c0e4', '#c8352b'][i]!))),
  'fama-4': p('M-10 -27h8l4 22h-6zM10 -27h-8l-4 22h6z', '#1d5f8a') + p('M-10 -27h4l6 22h-4z', '#c8352b') + o(0, 9, 14, '#d9a63a') + o(0, 9, 11, '#f2c04a') + e(-3.4, 9, 3.2, 5.6, '#8a5f14') + l('M-4 4q3 5 0 10', '#f2c04a', 1.2) + `<text x="5" y="13" text-anchor="middle" font-size="11" font-weight="800" fill="#7c2f1c" font-family="sans-serif">1</text>`,
  'fama-5': l('M-13 0L0 -18L13 0M0 -18V-24', CEDRO, 4) + o(0, -47, 22, '#4fa3c4') + `<clipPath id="globo"><circle cx="0" cy="-47" r="22"/></clipPath><g clip-path="url(#globo)">` + q('tierra', rep(2, (k) => `<g transform="translate(${k * 46} 0)">` + p('M-14 -58q8 -8 14 -2q-2 8 -6 9q3 6 -1 14q-7 -6 -5 -13q-4 -2 -2 -8zM6 -56q10 -2 12 6q-3 9 -8 14q-5 -6 -1 -11q-6 -3 -3 -9z', '#7fbf4a') + '</g>')) + '</g>' + l('M-20 -66Q26 -72 18 -30', '#d9a63a', 3) + l('M-6 -46Q6 -62 15 -50', '#c8352b', 1.8) + o(-6, -46, 2.2, '#c8352b') + o(15, -50, 2.2, '#c8352b'),
} as Record<IdPuesto, string>;
/** Los muebles que ya vienen en cada cuarto. */
/** La asadera de alambre, sobre las brasas, con su arepa. */
const ASADERA = (() => {
  const x = 80, y = 131.5, a = 15, b = 5.6, hilo = '#7d868b', luz = '#c9d0d3', oscuro = '#5b646a';
  // Los alambres son cuerdas paralelas del aro.
  const alambre = (s: number) => { const m = Math.sqrt(1 - s * s), en = (k: number) => `${(x + (s * 0.86 + k * m * 0.51) * a).toFixed(1)} ${(y + (s * 0.51 - k * m * 0.86) * b).toFixed(1)}`; return `M${en(-1)}L${en(1)}`; };
  const mango = l('M70 127.4L105.5 136.8Q109.8 138.2 109.4 139.8Q108.4 140.8 103.6 139.6L66.6 129.7', oscuro, 0.7);
  return `<g data-cerca="46 98 76 57">${V('sarten', nada(63, 121, 47, 21) + e(80, 140.4, 13, 1.9, '#2b211c') + rep(9, (i) => e(70.5 + i * 2.4, 140.1 - (i % 2) * 0.7, 1.5, 0.9, ['#ff8a2c', '#d9401c', '#ffc04a'][i % 3]!)) + vapor('M76 124q-2.600 -4 0 -8|M84 124q-2.600 -4 0 -8', 'rgba(150,140,120,.55)', 1.300)
    + l('M67.500 134.500l2 5.800 3.200 -4M88 136.600l2.600 4.200 2.800 -5.200M70 127.500l1.400 3', oscuro, 0.8)
    + rep(13, (i) => l(alambre(-0.93 + i * 0.155), i % 2 ? hilo : '#697277', 0.5)) + mango
    + `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="${hilo}" stroke-width=".9"/><path d="M${x - a} ${y}A${a} ${b} 0 0 1 ${x + a} ${y}" fill="none" stroke="${luz}" stroke-width=".5"/>`
    + q('arepa', e(79, 131.2, 9.8, 3.5, '#d9b061') + e(79, 129.9, 9.8, 3.5, '#f9e6b0') + e(79, 129.7, 8.4, 2.8, '#fbeec6') + rep(4, (i) => l(`M${73 + i * 3.3} ${131.4 - (i % 3 ? 0 : 0.5)}l3 -3.200`, '#a8692c', 0.8)) + e(75.4, 129, 1.5, 0.6, '#d9a45a') + e(83.6, 130.6, 1.3, 0.5, '#d9a45a')))}</g>`;
})();
/** Agranda algo sin despegarlo de donde se apoya. */
const crece = (n: number, x: number, y: number, que: string) => `<g transform="translate(${x} ${y}) scale(${n}) translate(${-x} ${-y})">${que}</g>`;
const M = {
  hule: e(0, -2, 46, 5, 'rgba(20,20,15,.25)') + r(-36, -34, 6, 34, CEDRO) + r(30, -34, 6, 34, CEDRO) + p('M-48 -42L-40 -54H40L48 -42V-28H-48z', '#e8503c') + p('M-48 -42L-40 -54H40L48 -42z', '#f2755c') + rep(7, (i) => flor(-40 + i * 13.4, -35, i % 2 ? '#fffdf4' : '#ffd95a', 2.6)) + rep(5, (i) => flor(-31 + i * 15.6, -48, i % 2 ? '#ffd95a' : '#fffdf4', 2)),
  mecedora: MECEDORA_CUERDAS,
  domino: e(0, -2, 38, 5, 'rgba(20,20,15,.25)') + r(-35, -28, 14, 5, CLARA, 2) + r(-34, -25, 3, 25, CEDRO) + r(-25, -25, 3, 25, CEDRO) + r(21, -28, 14, 5, CLARA, 2) + r(22, -25, 3, 25, CEDRO) + r(31, -25, 3, 25, CEDRO) + r(-17, -36, 5, 35, CEDRO) + r(12, -36, 5, 35, CEDRO) + V('domino', p('M-24 -36L-19 -47H19L24 -36z', '#2f6f4f') + r(-24, -36, 48, 5, MADERA, 1) + rep(5, (i) => q('ficha', r(-14 + i * 6, -44 + (i % 2) * 3, 5.4, 3, '#fffdf4', 0.6) + r(-11.6 + i * 6, -44 + (i % 2) * 3, 0.7, 3, NOCHE)))) + V('botella', nada(4, -60, 14, 18) + r(8, -54, 6, 11, '#b8661f', 1.5) + r(9.6, -58, 2.8, 5, '#8a4a14')),
  corazon: V('corazon', r(-22, -28, 44, 56, '#b8892e', 3) + r(-18, -24, 36, 48, '#7c2f1c', 1) + r(-16, -22, 32, 44, '#f7e2b0') + rep(12, (i) => l(`M0 0L${+(Math.cos(i * 0.524) * 15).toFixed(1)} ${+(Math.sin(i * 0.524) * 18).toFixed(1)}`, '#f2c04a', 1.6)) + q('late', p('M0 11C-15 0 -10 -12 0 -5C10 -12 15 0 0 11z', '#c8352b') + llama(0, -6, 0.8, p('M-3 0q3 -9 0 -11q6 3 4 11z', '#f2872c')) + l('M-8 1q8 4 16 0', '#5c7a2c', 1.8))),
  sofa: V('sofa', e(0, -2, 54, 5, 'rgba(20,20,15,.28)') + r(-52, -56, 104, 34, CEDRO, 8) + r(-47, -52, 94, 28, '#2f7f8a', 6) + r(-55, -36, 13, 34, CEDRO, 4) + r(42, -36, 13, 34, CEDRO, 4) + r(-43, -28, 86, 16, '#3a95a0', 5) + r(-1, -28, 2, 16, '#256873') + r(-42, -13, 84, 6, CEDRO) + rep(2, (i) => { const x = -24 + i * 48; return p(`M${x - 15} -54h30l-3 14 -6 -3 -6 5 -6 -5 -6 3z`, '#fffdf4') + rep(3, (k) => o(x - 7 + k * 7, -49, 1.5, '#e0d2ae')); }) + q('cojin', r(-8, -40, 16, 14, '#f2b632', 4) + flor(0, -33, '#c8352b', 3))),
  televisor: V('televisor" data-cerca="-46 -86 92 69', nada(-27, -80, 54, 80) + r(-27, -30, 54, 26, MADERA, 3) + r(-23, -26, 22, 18, CEDRO, 1) + r(1, -26, 22, 18, CEDRO, 1) + o(-4, -17, 1.6, '#f2b632') + o(4, -17, 1.6, '#f2b632') + r(-24, -4, 5, 4, CEDRO) + r(19, -4, 5, 4, CEDRO) + r(-25, -66, 50, 36, '#7a5030', 5) + r(-21, -62, 32, 28, '#26343a', 6) + CANALES + o(18, -56, 3.2, '#e8dcc0') + o(18, -47, 3.2, '#e8dcc0') + rep(3, (i) => r(14, -40 + i * 2.6, 8, 1.2, NOCHE)) + l('M0 -66L-12 -80M0 -66L13 -79', '#aebac2', 2)),
  cama: `<g data-cerca="-84 -115 168 126">${V('cama', e(0, -1, 58, 5, 'rgba(20,20,15,.28)') + CABECERA + COLCHON + q('cobija', COBIJA) + SABANA + q('almohada', ALMOHADAS) + PIECERA)}</g>`,
  virgen: V('virgen', p('M-18 28V-10Q-18 -28 0 -28Q18 -28 18 -10V28z', '#b8892e') + p('M-14 24V-9Q-14 -24 0 -24Q14 -24 14 -9V24z', '#bfe0ee') + p('M0 -16Q11 -12 10 22H-10Q-11 -12 0 -16z', '#fbf1d9') + p('M-4 -8h8l2 30h-12z', '#7a5030') + o(0, -10, 4.6, '#e8b98a') + p('M-5 -10Q0 -20 5 -10Q3 -14 0 -14Q-3 -14 -5 -10z', '#fbf1d9') + q('halo', titila(l('M-7 -15Q0 -24 7 -15', '#f2c04a', 2), 2.6, 0.45)) + rep(4, (i) => o(-9 + i * 6, 22, 2.4, i % 2 ? '#ec5aa8' : '#e2433a'))),
  escaparate: `<g class="vivo nevera ropero" data-v="escaparate" data-cerca="-78 -107 132 99">${e(0, -2, 34, 5, 'rgba(20,20,15,.3)') + r(-32, -98, 64, 94, CEDRO, 3) + p('M-34 -97Q0 -114 34 -97z', MADERA) + r(-28, -92, 56, 66, '#3a2312', 1) + r(-26, -84, 52, 2, '#d9a63a') + CAMISA + BLUSA_SI + SOMBRERO + r(6, -30, 19, 4, '#2f4f86', 1) + r(7, -34, 17, 4, '#4a6fa8', 1) + l('M7.500 -31h16M7.500 -27h16', '#d9a63a', 0.35) + q('hoja-i', r(-28, -92, 27, 66, MADERA, 2) + r(-24, -88, 19, 26, '#9c6538', 1) + r(-24, -58, 19, 28, '#9c6538', 1) + o(-4, -58, 1.8, '#f2c04a')) + q('hoja-d', r(1, -92, 27, 66, '#bcd9dd', 2) + p('M4 -40L24 -86v12L8 -36z', '#e3f1f2') + o(4, -58, 1.8, '#f2c04a')) + r(-28, -22, 56, 14, MADERA, 1) + o(-10, -15, 1.8, '#f2c04a') + o(10, -15, 1.8, '#f2c04a') + r(-30, -4, 7, 4, NOCHE) + r(23, -4, 7, 4, NOCHE)}</g>`,
  mesalarga: V('mesalarga" data-cerca="-48 -84 96 72', e(0, -2, 66, 5, 'rgba(20,20,15,.25)') + rep(4, (i) => r(-54 + i * 34, -34, 6, 34, CEDRO)) + p('M-66 -36L-58 -50H58L66 -36z', '#fffdf4') + r(-66, -36, 132, 10, '#f4ead2') + rep(11, (i) => p(`M${-66 + i * 12} -26h12l-6 6z`, i % 3 ? (i % 3 === 1 ? '#1d5f8a' : '#c8352b') : '#f2b632')) + rep(5, (i) => { const x = -48 + i * 24; return e(x, -42, 9, 3, '#e8dcc0') + q('comida', e(x, -43.5, 6, 2.4, ['#a8622c', '#f0c86a', '#5da33e', '#c8352b', '#f7eccb'][i]!)); }) + TRAGOS),
};
/** Un mueble fijo, en su sitio. */
const f = (k: keyof typeof M, x: number, y: number) => `<g transform="translate(${x} ${y})">${M[k]}</g>`;
/** Una cosa suelta, para la lista. */
export const miniatura = (id: IdPuesto) => { const k = id in COSAS ? ESCALA_AFUERA : 1, { w, h, y } = cajaDe(id, 0, 0), lado = Math.max(w, h) / k + 6; return `<svg viewBox="${-lado / 2} ${(y + h / 2) / k - lado / 2} ${lado} ${lado}" aria-hidden="true">${D[id]}</svg>`; };
/** Una cosa en su sitio. */
export const mueble = (id: IdPuesto) => (id in COSAS ? `<g transform="scale(${ESCALA_AFUERA})">${D[id]}</g>` : D[id]);

// ── La fachada ──
const TECHOS = { teja: ['#b14c2b', '#d3703f', '#e58a57', '#7c2f1c'], paja: ['#a8863c', '#d3b25e', '#e9cf86', '#7a5c20'], 'zinc-rojo': ['#9c3527', '#c04a36', '#dc6a52', '#6b1f16'], 'zinc-verde': ['#3f6b55', '#5a8d72', '#7fb093', '#28483a'], 'zinc-azul': ['#3c627c', '#5b87a3', '#86adc4', '#264254'] } as const;
type Techo = keyof typeof TECHOS;
/** Un techo de cuatro aguas visto desde arriba: el agua de atrás en sombra y la de adelante con luz. */
function techo(x: number, y: number, w: number, h: number, t: Techo): string {
  const [osc, base, luz, borde] = TECHOS[t], c = Math.round(h * 0.36), a = Math.min(26, w * 0.16), id = `t${x}-${y}-${w}`.replace(/\./g, '_'), paso = t === 'teja' ? 9 : t === 'paja' ? 5 : 8;
  const filas = t === 'teja' ? r(x, y, w, h, '#9c4326') + rep(Math.ceil(h / 9), (f) => rep(Math.ceil(w / paso) + 1, (k) => `<path d="M${x + k * paso - 1} ${y + f * 9}h${paso - 1}v6a${(paso - 1) / 2} 3.4 0 0 1 -${paso - 1} 0z" fill="${(k * 7 + f * 5) % 6 === 0 ? (f * 9 < c ? base : luz) : f * 9 < c ? osc : (k * 3 + f) % 4 ? base : '#dd7c4a'}"/>`))
    : r(x, y, w, c, osc) + r(x, y + c, w, h - c, base) + (t === 'paja' ? rep(Math.ceil(w / paso) * 3, (k) => { const px = x + (k * 7.3) % w, py = y + 2 + (k * 13) % (h - 12); return l(`M${px.toFixed(1)} ${py}v9`, k % 3 ? luz : osc, 1.4); }) : rep(Math.ceil(w / paso), (k) => r(x + k * paso, y, 2, h, k % 2 ? luz : borde + '66')));
  return `<clipPath id="${id}"><path d="M${x + a} ${y}H${x + w - a}L${x + w} ${y + h}H${x}z"/></clipPath><path d="M${x + a + 6} ${y + 8}H${x + w - a + 6}L${x + w + 7} ${y + h + 9}H${x + 7}z" fill="rgba(20,20,15,.28)"/><g clip-path="url(#${id})">${filas}</g>${l(`M${x + a} ${y + c}H${x + w - a}M${x + a} ${y + c}L${x + 1} ${y + h}M${x + w - a} ${y + c}L${x + w - 1} ${y + h}`, luz, 4)}${r(x - 1, y + h - 2, w + 2, 4, borde, 2)}`;
}
/** Un cuerpo con techo cónico de palma, como los quioscos de la Sierra. */
const quiosco = (x: number, y: number, q: number) => e(x + 6, y + 6, q, q * 0.4, 'rgba(20,20,15,.28)') + rep(5, (i) => r(x - q * 0.72 + i * q * 0.36 - 2, y - 24, 4, 27, CEDRO)) + p(`M${x} ${y - 78}L${x + q} ${y - 20}Q${x} ${y - 4} ${x - q} ${y - 20}z`, '#c9a653') + rep(13, (i) => l(`M${x} ${y - 76}L${+(x - q + 4 + i * (q * 2 - 8) / 12).toFixed(1)} ${+(y - 19 + Math.sin(i / 12 * Math.PI) * 6).toFixed(1)}`, i % 2 ? '#e4c876' : '#a07c30', 2)) + o(x, y - 78, 3.4, '#7a5c20');

const ventana = (x: number, y: number, w: number, h: number, t: Pintura, f: Familia) => r(x - 2, y - 2, w + 4, h + 4, f === 'huila' ? t.madera : t.zocalo, 1.5) + r(x, y, w, h, '#ffe9a8') + (f === 'sierra' ? rep(Math.floor(h / 4), (i) => r(x, y + i * 4, w, 1.6, t.puerta)) : r(x, y, w / 2 - 1, h, t.puerta) + r(x + w / 2 + 1, y, w / 2 - 1, h, t.puerta) + r(x + 2, y + 2, w / 2 - 5, h - 7, '#ffe9a8') + r(x + w / 2 + 3, y + 2, w / 2 - 5, h - 7, '#ffe9a8'));
const puerta = (x: number, y: number, w: number, h: number, t: Pintura) => r(x - 2.5, y - 2.5, w + 5, h + 2.5, t.zocalo, 1.5) + r(x, y, w, h, t.puerta) + r(x + 2, y + 2, w - 4, 8, '#fff7de') + rep(3, (i) => l(`M${x + 4 + i * ((w - 8) / 3)} ${y + 9}l${(w - 8) / 6} -6l${(w - 8) / 6} 6`, t.puerta, 1.4)) + r(x + w / 2 - 0.6, y + 11, 1.2, h - 11, 'rgba(30,15,8,.5)') + o(x + w / 2 + 3, y + h * 0.62, 1.3, '#f2c04a');

/** Un piso de la casa: muro, zócalo, puertas y ventanas, y su corredor con postes. */
function piso(x: number, y: number, w: number, h: number, t: Pintura, f: Familia, alto: boolean, puertaEn = 0.5): string {
  const n = Math.max(2, Math.round(w / 52)), paso = w / n, cual = Math.floor(n * puertaEn);
  let s = r(x, y, w, h, t.muro);
  if (f === 'sierra') s += rep(Math.ceil(h / 5), (i) => r(x, y + i * 5, w, 1, 'rgba(60,40,20,.18)'));
  if (f === 'huila' && !alto) s += rep(Math.ceil(w / 26), (i) => r(x + i * 26 + 4, y + 6 + (i % 3) * 7, 9, 2, 'rgba(110,60,25,.2)', 1));
  if (!alto || f !== 'sierra') s += r(x, y + h - 11, w, 11, t.zocalo);
  s += rep(n, (i) => { const cx = x + paso * (i + 0.5); return i === cual ? puerta(+(cx - 9).toFixed(1), y + h - 33, 18, 33, t) : ventana(+(cx - 9).toFixed(1), y + h - 32, 18, 18, t, f); });
  s += r(x, y, w, 7, 'rgba(30,18,8,.26)');
  // Postes: torneados y de color, de madera gruesa en el Huila, blancos en la Sierra.
  const g = f === 'huila' ? 7 : 4;
  s += rep(n + 1, (i) => { const px = +(x + i * paso - (i ? (i === n ? g : g / 2) : 0)).toFixed(1); return r(px, y, g, h, t.madera) + r(px - 2, y, g + 4, 4, t.madera) + (f === 'huila' ? r(px + 1.4, y, 1.4, h, 'rgba(255,220,170,.25)') : ''); });
  // Baranda: chambrana de macana, balaustres o el corredor abierto del Huila.
  if (f === 'cafetera') s += r(x, y + h - 15, w, 2.6, t.madera) + r(x, y + h - 2, w, 2, t.madera) + rep(Math.floor(w / 11), (i) => Math.abs(x + i * 11 + 5.5 - (x + paso * (cual + 0.5))) < 11 && !alto ? '' : l(`M${x + i * 11 + 1} ${y + h - 12}l9 9m0 -9l-9 9`, t.madera, 1.5));
  if (f === 'sierra') s += r(x, y + h - 15, w, 2.6, t.madera) + rep(Math.floor(w / 6), (i) => Math.abs(x + i * 6 + 3 - (x + paso * (cual + 0.5))) < 11 && !alto ? '' : r(x + i * 6 + 2, y + h - 13, 2, 13, t.madera));
  if (f === 'huila' && alto) s += r(x, y + h - 14, w, 3, t.madera) + rep(Math.floor(w / 9), (i) => r(x + i * 9 + 3, y + h - 12, 2.6, 12, t.madera));
  if (f === 'cafetera') s += rep(n * 2, (i) => i === cual * 2 || i === cual * 2 + 1 ? '' : flor(+(x + (i + 0.5) * paso / 2).toFixed(1), y + h - 17, ['#ec5aa8', '#e2433a', '#fffdf4'][i % 3]!, 1.9));
  return s;
}
/** El ala que sale hacia el patio, con el techo de lado. */
function ala(x: number, y: number, w: number, h: number, t: Pintura, f: Familia, k: Techo): string {
  const [osc, base, luz, borde] = TECHOS[k], m = 30;
  return r(x + 7, y + 9, w, h, 'rgba(20,20,15,.28)') + r(x, y, w / 2, h - m, osc) + r(x + w / 2, y, w / 2, h - m, base) + rep(Math.floor((h - m) / 9), (i) => r(x, y + i * 9 + 7, w, 1.8, borde + '88')) + r(x + w / 2 - 2, y, 4, h - m, luz) + p(`M${x} ${y + h - m}h${w}v4h-${w}z`, borde)
    + r(x + 3, y + h - m + 4, w - 6, m - 4, t.muro) + r(x + 3, y + h - 8, w - 6, 8, t.zocalo) + ventana(x + w / 2 - 9, y + h - 23, 18, 14, t, f) + (f === 'huila' ? r(x + 3, y + h - m + 4, 6, m - 4, t.madera) + r(x + w - 9, y + h - m + 4, 6, m - 4, t.madera) : '');
}
const BASE = 206;
/** Dónde empieza la casa por arriba y dónde está la chimenea, en casillas del patio. */
export const alturaCasa = (tamano: number) => ([92, 84, 80, 36, 6][tamano]! * PUESTA_CASA.escala + PUESTA_CASA.y) / 80;
export const chimenea = (tamano: number) => ({ x: ((164 + [176, 236, 268, 300, 312][tamano]! / 2) * PUESTA_CASA.escala + PUESTA_CASA.x) / 80, y: alturaCasa(tamano) + (tamano === 4 ? 71 : 25) * PUESTA_CASA.escala / 80 });
/** La casa por fuera, sobre fondo transparente. */
export function fachada(region: Region, tamano: number, pintura: number): string {
  const f = familiaDe(region), t = pinturasDe(region)[pintura]!, k: Techo = f === 'huila' && tamano === 0 ? 'paja' : t.techo, w = [176, 236, 268, 300, 312][tamano]!, x = 200 - w / 2, alto = 44, dos = tamano >= 3;
  let s = r(x + 6, BASE - 6, w, 14, 'rgba(20,20,15,.26)', 5);
  // Andén: tabla en la zona cafetera, piedra en el Huila y pilotes en la Sierra.
  if (f === 'sierra') s += r(x - 4, BASE - 4, w + 8, 5, '#a9733f') + rep(Math.floor(w / 40) + 1, (i) => r(x + i * ((w - 6) / Math.floor(w / 40)), BASE, 6, 9, CEDRO)) + p('M186 210h28l5 13h-38z', '#8a5730') + r(184, 213, 32, 1.6, '#c99a62') + r(182, 218, 36, 1.6, '#c99a62');
  else s += r(x - 6, BASE - 3, w + 12, 10, f === 'huila' ? '#a69c8e' : '#b98d5a', 3) + rep(Math.floor((w + 12) / 14), (i) => r(x - 5 + i * 14, BASE - 1, 12, 6, f === 'huila' ? (i % 2 ? '#b8ae9f' : '#968c7e') : i % 2 ? '#c99a62' : '#a87c4a', 1.5));
  s += piso(x, BASE - alto, w, alto, t, f, false);
  if (dos) s += r(x - 5, BASE - alto - 3, w + 10, 5, t.madera, 1) + piso(x, BASE - alto * 2 - 2, w, alto, t, f, true);
  const arriba = BASE - alto * (dos ? 2 : 1) - (dos ? 2 : 0), ht = [66, 72, 76, 74, 74][tamano]!;
  s += techo(x - 9, arriba - ht + 4, w + 18, ht, k);
  if (tamano === 2) s += r(168, arriba - 46, 64, 26, t.muro) + r(168, arriba - 46, 64, 4, 'rgba(30,18,8,.26)') + rep(3, (i) => ventana(174 + i * 19, arriba - 39, 13, 14, t, f)) + techo(160, arriba - 72, 80, 28, k); // Altillo.
  if (tamano === 4) s += r(176, arriba - 76, 48, 32, t.muro) + rep(3, (i) => ventana(181 + i * 14, arriba - 69, 10, 16, t, f)) + r(172, arriba - 47, 56, 4, t.madera) + techo(166, arriba - 100, 68, 26, k) + r(199, arriba - 112, 2, 14, NOCHE) + p(`M201 ${arriba - 112}l13 4l-13 4z`, '#c8352b');
  // Chimenea de la cocina, siempre encendida.
  s += r(x + w - 44, arriba - ht + 14, 15, 17, '#6b655c', 2) + r(x + w - 41, arriba - ht + 17, 9, 9, NOCHE, 1.5);
  // Cada región crece a su manera: la cafetera con un ala, el Huila en L y en U alrededor del patio, la Sierra con quiosco de palma.
  if (f === 'cafetera' && tamano >= 2) s += ala(8, 134, 62, 104, t, f, k);
  if (f === 'huila' && tamano >= 1) s += ala(330, 130, 64, 112, t, f, k);
  if (f === 'huila' && tamano >= 2) s += ala(6, 130, 64, 112, t, f, k);
  if (f === 'sierra' && tamano >= 2) s += quiosco(48, 232, 44);
  return s;
}

// ── Los paisajes que se ven por la ventana ──
const cerros = (y: number, a: number, c: string, k: number) => p(`M0 ${y}${rep(11, (i) => `L${i * 40} ${Math.round(y - a * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.9 + k))))}`)}V300H0z`, c);
function paisaje(region: Region): string {
  const cielo = r(0, 0, 400, 300, '#bfe3ee') + r(0, 0, 400, 60, '#a4d4e6') + e(90, 48, 40, 9, '#eef8fa') + e(120, 42, 26, 9, '#eef8fa') + e(300, 64, 36, 8, '#eef8fa');
  if (region === 'sierra') return cielo + p('M60 170L150 52L190 96L236 40L330 170z', '#7f97a5') + p('M150 52L126 84L146 78L158 92L172 78zM236 40L206 76L228 70L242 86L254 66z', '#fff') + cerros(190, 54, '#4f8a5a', 1) + r(0, 206, 400, 100, '#3f9cb5') + cerros(236, 30, '#2f6f4a', 3) + rep(5, (i) => l(`M${30 + i * 84} 240q2 -20 -2 -34`, '#6f4a28', 4) + rep(5, (j) => l(`M${28 + i * 84} 206q${(j - 2) * 9} -10 ${(j - 2) * 13} ${Math.abs(j - 2) * 5}`, '#4f9a4a', 4)));
  if (region === 'huila') return cielo + p('M90 160L180 62L214 84L250 66L340 160z', '#8d9fae') + p('M180 62L160 86L182 80L196 92L214 84L232 90L250 66L236 72L214 84z', '#fff') + cerros(178, 60, '#5b8f6a', 2) + cerros(204, 40, '#c98a5c', 5) + p('M150 300Q210 240 176 214T214 196L222 196Q200 214 226 236T236 300z', '#5fb0c4') + cerros(262, 26, '#5da33e', 1);
  if (region === 'cauca') return cielo + p('M120 170L196 66H226L300 170z', '#7d8a94') + p('M196 66H226L240 84L222 78L212 90L198 80L184 84z', '#fff') + e(218, 52, 22, 8, 'rgba(255,255,255,.75)') + e(236, 42, 16, 6, 'rgba(255,255,255,.6)') + cerros(186, 56, '#4f8a6a', 4) + cerros(218, 40, '#6fa34f', 1) + rep(7, (i) => e(20 + i * 60, 214, 7, 22, '#3c6a62'));
  return cielo + cerros(160, 62, '#6f9fae', 2) + cerros(184, 44, '#5b9068', 5) + r(0, 190, 400, 110, '#8fbf4a') + rep(44, (i) => l(`M${i * 9.4} ${206 + (i % 3) * 8}l3 -15`, i % 2 ? '#b9cf5a' : '#76a83c', 3)) + r(292, 150, 8, 48, '#6f4a28') + e(296, 146, 50, 20, '#3f7f3c') + e(286, 138, 34, 14, '#57994a');
}
const vista = (region: Region, x: number, y: number, w: number, h: number) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="60 20 280 230" preserveAspectRatio="xMidYMid slice">${paisaje(region)}</svg>`;

// ── Por dentro ──
const SUELO = 176;
function suelo(n: number, y = SUELO): string {
  const h = ALTO - y, id = `piso${n}-${y}`;
  if (n === 1) return r(0, y, 400, h, '#b5503c') + rep(5, (i) => r(0, y + (i * i) * 5 + 8, 400, 1.4, '#9a3f2e')) + rep(9, (i) => l(`M${200 + (i - 4) * 48} ${y}L${200 + (i - 4) * 96} 300`, '#9a3f2e', 1.4)) + e(210, y + 50, 120, 22, 'rgba(255,255,255,.08)');
  if (n === 2) return r(0, y, 400, h, '#a86d3c') + rep(17, (i) => p(`M${200 + (i - 8.5) * 26} ${y}h26L${200 + (i - 7.5) * 52} 300h-52z`, ['#b0733f', '#9c6235', '#bb7f49'][i % 3]!)) + rep(9, (i) => r(30 + (i * 97) % 340, y + 14 + (i * 37) % (h - 24), 16, 1.4, 'rgba(60,30,10,.35)'));
  if (n === 3) return `<pattern id="${id}" width="34" height="22" patternUnits="userSpaceOnUse">${r(0, 0, 34, 22, '#f4e6c4')}${p('M17 0L34 11L17 22L0 11z', '#2f7f7a')}${p('M17 4L28 11L17 18L6 11z', '#f4e6c4')}${o(17, 11, 3.6, '#c8352b')}${o(0, 0, 4, '#e0a03a')}${o(34, 0, 4, '#e0a03a')}${o(0, 22, 4, '#e0a03a')}${o(34, 22, 4, '#e0a03a')}</pattern><rect y="${y}" width="400" height="${h}" fill="url(#${id})"/>` + r(0, y, 400, 5, 'rgba(30,18,8,.22)');
  return r(0, y, 400, h, '#a87b4e') + rep(30, (i) => e((i * 71) % 400, y + 6 + (i * 43) % (h - 8), 5 + (i % 4) * 2, 1.7, i % 2 ? '#94683e' : '#bb8e5e'));
}
/** Muro de adentro: el color de la casa más suave, zócalo, vigas y el techo que se usa en cada región. */
function cuartoBase(region: Region, t: Pintura, n: number): string {
  const f = familiaDe(region);
  let s = r(0, 0, 400, SUELO, t.muro) + r(0, 0, 400, SUELO, 'rgba(255,250,235,.35)');
  if (f === 'sierra') s += rep(16, (i) => r(0, 26 + i * 10, 400, 1.2, 'rgba(60,40,20,.16)'));
  if (f === 'huila') s += rep(16, (i) => r((i * 89) % 380, 46 + (i * 31) % 100, 18, 2, 'rgba(110,60,25,.12)', 1));
  s += r(0, SUELO - 34, 400, 34, t.zocalo) + r(0, SUELO - 37, 400, 3.4, t.madera) + r(0, 0, 400, 26, f === 'huila' ? '#c9b06a' : f === 'sierra' ? '#9aa6ab' : '#b98a58');
  s += f === 'huila' ? rep(40, (i) => r(i * 10, 0, 1.6, 26, '#a08542')) : f === 'sierra' ? rep(34, (i) => r(i * 12, 0, 3, 26, '#7f8b90')) : rep(20, (i) => r(i * 20, 0, 1.4, 26, '#96693c'));
  s += rep(5, (i) => r(24 + i * 84, 0, 12, 30, f === 'cafetera' ? t.madera : CEDRO)) + r(0, 26, 400, 5, 'rgba(30,18,8,.25)');
  return s + suelo(n);
}
const ventanal = (region: Region, x: number, y: number, w: number, h: number, t: Pintura) => V('ventana', r(x - 6, y - 6, w + 12, h + 12, t.madera, 2) + vista(region, x, y, w, h) + r(x + w / 2 - 1.5, y, 3, h, t.madera) + r(x, y + h * 0.36, w, 2.4, t.madera) + [0, 1].map((k) => q(`postigo abierto ${k ? 'd' : 'i'}`, r(k ? x + w + 4 : x - 16, y - 4, 12, h + 8, t.puerta, 1) + rep(5, (i) => r(k ? x + w + 6 : x - 14, y + 2 + i * (h / 5), 8, 2, 'rgba(0,0,0,.2)'))) + q(`postigo cerrado ${k ? 'd' : 'i'}`, r(k ? x + w / 2 : x - 2, y - 3, w / 2 + 2, h + 6, t.puerta, 1) + rep(7, (i) => r(k ? x + w / 2 + 4 : x + 2, y + 3 + i * (h / 7), w / 2 - 6, 2, 'rgba(0,0,0,.2)')) + o(k ? x + w / 2 + 3 : x + w / 2 - 3, y + h / 2, 1.5, '#f2c04a'))).join('') + r(x - 9, y + h + 5, w + 18, 5, t.madera, 1));
/** Lo que se ve al abrir una puerta: alguien se asoma. */
const hueco = (x: number, y: number, w: number, h: number) => r(x, y, w, h, '#2b1a10') + r(x + w * 0.15, y + h * 0.1, w * 0.7, h * 0.9, '#5a3a1e') + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">` + q('quien', o(x + w / 2, y + h * 0.42, w * 0.17, '#c98a5c') + e(x + w / 2, y + h * 0.42 - w * 0.1, w * 0.3, w * 0.07, '#e6cf8d') + p(`M${x + w * 0.35} ${y + h * 0.42 - w * 0.1}q${w * 0.15} ${-w * 0.28} ${w * 0.3} 0z`, '#f0dea6') + p(`M${x + w * 0.26} ${y + h}v${-h * 0.36}q${w * 0.24} ${-w * 0.2} ${w * 0.48} 0v${h * 0.36}z`, '#1d5f8a')) + '</svg>';
const portal = (x: number, t: Pintura) => V('puerta', r(x - 5, 66, 56, SUELO - 66, t.madera, 2) + hueco(x, 92, 46, SUELO - 92)
  + [0, 1].map((k) => q(k ? 'hoja-d' : 'hoja-i', r(x + k * 23, 92, 23, SUELO - 92, t.puerta) + r(x + 4 + k * 23, 98, 15, 30, 'rgba(255,255,255,.18)', 1) + r(x + 4 + k * 23, 134, 15, 36, 'rgba(255,255,255,.18)', 1) + (k ? r(x + 23, 92, 1.4, SUELO - 92, 'rgba(30,15,8,.45)') + o(x + 27, 138, 2, '#f2c04a') : ''))).join('')
  + r(x, 71, 46, 18, '#fff7de') + rep(4, (i) => l(`M${x + 1 + i * 11.4} 88q5.7 -20 11.4 0M${x + 6.7 + i * 11.4} 72v16`, t.puerta, 1.8)));
const puertaViva = (x: number, y: number, w: number, h: number, t: Pintura) => V('puerta', puerta(x, y, w, h, t) + hueco(x, y + 11, w, h - 11) + [0, 1].map((k) => q(k ? 'hoja-d' : 'hoja-i', r(x + k * w / 2, y + 11, w / 2, h - 11, t.puerta) + (k ? r(x + w / 2 - 0.6, y + 11, 1.2, h - 11, 'rgba(30,15,8,.5)') + o(x + w / 2 + 3, y + h * 0.62, 1.3, '#f2c04a') : ''))).join(''));
const ventanaViva = (x: number, y: number, w: number, h: number, t: Pintura, f: Familia) => V('luz', ventana(x, y, w, h, t, f) + `<rect class="penumbra" x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c2733"/>`);

function fogon(region: Region): string {
  // El fogón de leña, siempre prendido.
  const barro = familiaDe(region) === 'huila' ? ['#b0623c', '#c97a50'] : familiaDe(region) === 'sierra' ? ['#8d8375', '#a69c8e'] : ['#e8dcc0', '#fbf1d9'];
  return p('M16 60h76l12 52H4z', '#5d564e') + r(34, 26, 40, 36, '#6b655c') + r(4, 110, 100, 5, NOCHE) + r(2, 146, 106, 44, barro[0]!, 3) + r(-2, 140, 114, 10, barro[1]!, 3) + r(14, 156, 32, 26, NOCHE, 8) + r(62, 156, 32, 26, NOCHE, 8) + rep(2, (i) => V('fogon', nada(14 + i * 48, 156, 32, 26) + r(18 + i * 48, 178, 24, 4, '#6b3f20', 2) + q('fuego', llama(30 + i * 48, 181, 0.62 + i * 0.13, p('M-12 0q4 -20 10 -9q4 -13 14 9z', '#f2872c')) + llama(30 + i * 48, 181, 0.45 + i * 0.09, p('M-6 0q3 -12 6 -6q3 -4 6 6z', '#ffd95a')))))
    + OLLA
    + ASADERA;
}

/** El patio de tierra, de bordes irregulares: se funde con el pasto en vez de cortarlo en cuadro. */
const PATIO = 'M34 268C60 236 120 244 176 238C240 232 330 240 398 240C452 244 474 282 466 318C474 352 450 388 398 386C350 398 306 384 262 396C214 402 176 386 126 392C70 396 20 380 16 340C4 312 14 286 34 268z';
const patio = () => `<path d="${PATIO}" fill="#b98f60" stroke="#b98f60" stroke-width="12" stroke-linejoin="round" opacity=".35"/>` + p(PATIO, '#b98f60') + rep(30, (i) => e(50 + (i * 67) % 384, 272 + (i * 29) % 108, 6, 1.8, i % 2 ? '#a57c4f' : '#c9a071')) + rep(26, (i) => { const a = i * 0.2417 + 0.1, x = Math.round(240 + Math.cos(a) * 222), y = Math.round(318 + Math.sin(a) * 74); return l(`M${x} ${y}l-3 -6M${x} ${y}l1 -8M${x} ${y}l5 -5`, i % 2 ? '#6f9b45' : '#86b055', 2); });
const casaPuesta = (region: Region, casa: CasaPrincipal) => patio() + `<g transform="translate(${PUESTA_CASA.x} ${PUESTA_CASA.y}) scale(${PUESTA_CASA.escala})">${fachada(region, casa.tamano, casa.pintura)}</g>`;
/** El piso mejora solo al ampliar la casa. */
const PISO = [0, 1, 2, 3, 3];

/** Lo que va detrás de lo que se compra, con los muebles que ya vienen. */
export function fondo(region: Region, cuarto: Cuarto, casa: CasaPrincipal): string {
  const t = pinturasDe(region)[casa.pintura]!, fam = familiaDe(region), piso = PISO[casa.tamano]!;
  switch (cuarto) {
    case 'afuera': return `<g transform="translate(-27 0) scale(1.335)">${paisaje(region)}</g>` + r(-27, 158, 534, 242, '#7fae4f') + r(-27, 158, 534, 16, '#6c9b45') + rep(80, (i) => l(`M${(i * 53) % 534 - 27} ${180 + (i * 37) % 216}l2 -5`, i % 2 ? '#94c062' : '#659140', 1.8)) + casaPuesta(region, casa);
    case 'cocina': return cuartoBase(region, t, piso) + ventanal(region, 283, 56, 60, 58, t) + fogon(region) + `<g transform="translate(23 0)">${ALACENA}</g>` + crece(1.25, 113, 182, NEVERA) + crece(1.25, 254, 228, f('hule', 254, 228) + `<g transform="translate(4 2)">${CHOCORAMO}${FRISBY}</g>`);
    case 'sala': return cuartoBase(region, t, piso) + portal(6, t) + V('tapete', e(180, 262, 118, 24, 'rgba(124,47,28,.75)') + e(180, 262, 108, 20, '#c98a3c') + e(180, 262, 84, 14, '#7c2f1c') + e(180, 262, 56, 8, '#e4c876')) + f('corazon', 140, 84) + f('televisor', 350, 214) + f('sofa', 130, 232);
    case 'alcoba': return cuartoBase(region, t, piso) + ventanal(region, 40, 56, 52, 56, t) + f('virgen', 146, 86) + f('escaparate', 346, 214) + f('cama', 176, 228) + TOTTO;
    case 'corredor': return r(0, 0, 400, SUELO, t.muro) + (fam === 'sierra' ? rep(17, (i) => r(0, i * 10, 400, 1.4, 'rgba(60,40,20,.16)')) : '') + r(0, SUELO - 32, 400, 32, t.zocalo) + r(0, SUELO - 35, 400, 3.4, t.madera) + portal(162, t) + ventanaViva(54, 76, 44, 54, t, fam) + ventanaViva(276, 76, 44, 54, t, fam) + suelo(piso) + r(0, 0, 400, 34, CEDRO) + rep(14, (i) => r(i * 30, 0, 9, 40, MADERA)) + r(0, 34, 400, 5, 'rgba(30,18,8,.3)') + f('mecedora', 108, 232) + f('domino', 96, 298);
    case 'patio': return r(0, 0, 400, 176, t.muro) + r(0, 0, 400, 34, '#b14c2b') + (t.techo === 'teja' ? rep(45, (i) => r(i * 9, 0, 7.6, 38, i % 3 ? '#d3703f' : '#c45f38', 3)) : rep(50, (i) => r(i * 8, 0, 8, 36, i % 2 ? TECHOS[t.techo][1] : TECHOS[t.techo][0]))) + r(0, 34, 400, 8, 'rgba(30,18,8,.32)') + r(0, 140, 400, 34, t.zocalo) + rep(4, (i) => puertaViva(34 + i * 96, 100, 34, 74, t)) + rep(5, (i) => r(-4 + i * 100, 36, fam === 'huila' ? 13 : 8, 142, t.madera) + r(-9 + i * 100, 36, fam === 'huila' ? 23 : 18, 8, t.madera, 2)) + r(0, 174, 400, 10, '#a69c8e') + r(0, 184, 400, 116, '#8fbf5a') + p('M150 184h100l60 116H90z', '#c4bbab') + rep(6, (f2) => rep(5, (i) => r(158 - f2 * 9 + i * (18 + f2 * 3.6), 190 + f2 * 18, 14 + f2 * 3, 12, (i + f2) % 2 ? '#d6cdbd' : '#b3a998', 3))) + rep(12, (i) => i % 2 ? '' : V('flor', nada(2 + i * 34, 172, 24, 26) + mata(14 + i * 34, 196, 15) + flor(14 + i * 34, 180, ['#ec5aa8', '#e2433a', '#f2b632'][i % 3]!, 3))) + f('mesalarga', 200, 262);
    case 'taller': return cuartoBase(region, t, piso) + ventanal(region, 40, 56, 52, 56, t)
      + r(140, 50, 130, 76, CEDRO, 2) + r(144, 54, 122, 68, '#b9824c')
      + V('colgada', nada(154, 60, 13, 56) + l('M160 66v34', '#aebac2', 5) + r(155, 94, 10, 20, '#c8352b', 2)) + V('colgada', nada(170, 58, 13, 54) + l('M176 64v30', '#aebac2', 5) + r(171, 90, 10, 20, '#1d5f8a', 2)) + V('serrucho', p('M192 70h34v8l-34 10z', '#cbd4d8') + l('M193 88l3 1 2 -2.5 3 1.5 2 -2.5 3 1.5 2 -2.5 3 1 2 -2.5 3 1 2 -2 3 1', '#8d9aa0', 1) + r(222, 68, 14, 14, MADERA, 3))
      + V('colgada', nada(238, 60, 21, 50) + l('M248 64v44', MADERA, 5) + r(238, 62, 21, 11, '#8d9aa0', 2)) + V('tuerca', o(206, 106, 9, '#8d9aa0') + rep(6, (i) => o(+(206 + Math.cos(i * 1.047) * 8).toFixed(1), +(106 + Math.sin(i * 1.047) * 8).toFixed(1), 2.2, '#8d9aa0')) + o(206, 106, 4, '#b9824c'))
      + r(322, 118, 5, 96, CEDRO) + r(380, 118, 5, 96, CEDRO) + rep(3, (i) => r(320, 142 + i * 32, 67, 5, CLARA)) + V('caja', r(330, 124, 18, 18, '#c8352b', 2)) + V('caja', r(353, 128, 22, 14, '#d9a63a', 2)) + V('caja', r(331, 158, 24, 16, '#2f6f4f', 2)) + V('tuerca', o(368, 165, 9, '#5d676c') + rep(3, (i) => l(`M${368} 165l${(Math.cos(i * 2.09) * 8).toFixed(1)} ${(Math.sin(i * 2.09) * 8).toFixed(1)}`, '#8d9aa0', 1.6)) + o(368, 165, 4, CLARA)) + V('caja', r(332, 188, 40, 18, '#c9a066', 1));
  }
}
/** Lo que queda por delante: los postes del corredor. */
export function frente(region: Region, cuarto: Cuarto, casa: CasaPrincipal): string {
  const t = pinturasDe(region)[casa.pintura]!, g = familiaDe(region) === 'huila' ? 15 : 10;
  return cuarto !== 'corredor' ? '' : [3, 397 - g].map((x) => r(x, 34, g, 266, t.madera) + r(x + 2, 34, 2, 266, 'rgba(255,255,255,.22)') + r(x - 4, 34, g + 8, 9, t.madera, 2)).join('');
}


/** La casa con su patio, lista para pintarla en el mapa. */
export function casaEnMapa(region: Region, casa: CasaPrincipal, sin: readonly IdPuesto[] = [], apagado = false): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 400" width="960" height="800">${casaPuesta(region, casa)}${puestasEn(casa, {}, 'afuera').filter((q) => !sin.includes(q.id)).map((q) => `<g transform="translate(${q.x} ${q.y})">${apagado ? mueble(q.id).replace('class="luz"', 'opacity="0"') : mueble(q.id)}</g>`).join('')}</svg>`;
}
