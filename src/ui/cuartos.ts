import { hayMusica, otraCancion, sonar, suena, type Sonido } from '../sonido';
import { fraseDe, frutaDice } from '../render/marcas/casa.js';
import { contesta, QUIETO } from './adornos';

/** Lo que hacen las cosas de cada cuarto cuando las tocan: las que ya vienen con la casa y las que se compran. */
type Cuadro = Keyframe & { transform?: string };
const SVG = 'http://www.w3.org/2000/svg';
/** Anima una parte sobre su propio cuerpo; `base` es el punto donde se apoya o cuelga. */
function mueve(el: Element | null, cuadros: Cuadro[], ms: number, base = '50% 100%', mas: KeyframeAnimationOptions = {}) {
  if (!el || QUIETO.matches) return;
  const s = (el as SVGGElement).style; s.transformBox = 'fill-box'; s.transformOrigin = base;
  return el.animate(cuadros, { duration: ms, easing: 'ease-in-out', ...mas });
}
const parte = (g: Element, clase: string) => g.querySelector(`.${clase}`);
/** Se mece y se va quedando quieto. */
const mece = (el: Element | null, grados: number, ms = 1500, base = '50% 0') => mueve(el, [0, 1, -0.8, 0.55, -0.35, 0.15, 0].map((k) => ({ transform: `rotate(${k * grados}deg)` })), ms, base);
const brinca = (el: Element | null, alto = 7, ms = 480) => mueve(el, [{ transform: 'none' }, { transform: `translateY(${-alto}px)`, offset: 0.3 }, { transform: 'none', offset: 0.6 }, { transform: `translateY(${-alto * 0.35}px)`, offset: 0.78 }, { transform: 'none' }], ms);
const aplasta = (el: Element | null, ms = 480) => mueve(el, [{ transform: 'none' }, { transform: 'scale(1.05, .86)', offset: 0.3 }, { transform: 'scale(.98, 1.05)', offset: 0.65 }, { transform: 'none' }], ms);
const tiembla = (el: Element | null, ms = 420) => mueve(el, [0, 2, -2, 1.6, -1.4, 0.8, 0].map((x) => ({ transform: `translateX(${x}px)` })), ms);
const nuevo = (g: Element, dibujo: string) => { const n = document.createElementNS(SVG, 'g'); n.setAttribute('pointer-events', 'none'); n.innerHTML = dibujo; g.append(n); return n; };
/** El centro de una parte, en las medidas del dibujo. */
const centro = (el: Element) => { const b = (el as SVGGElement).getBBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, abajo: b.y + b.height }; };
/** Pedacitos que salen volando y caen, o que suben si `cae` es negativo. */
function saltan(g: Element, x: number, y: number, n: number, colores: readonly string[], { lejos = 18, alto = 16, cae = 14, ms = 620, tam = 1.8 } = {}) {
  if (QUIETO.matches) return;
  const c = nuevo(g, Array.from({ length: n }, (_, i) => `<circle r="${tam * (0.7 + (i % 3) * 0.3)}" fill="${colores[i % colores.length]}"/>`).join(''));
  [...c.children].forEach((p, i) => { const dx = ((i + 0.5) / n - 0.5) * 2 * lejos; p.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: 1, easing: 'ease-out' }, { transform: `translate(${x + dx * 0.6}px, ${y - alto * (0.7 + (i % 3) * 0.25)}px)`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${x + dx}px, ${y + cae}px)`, opacity: 0 }], { duration: ms + (i % 3) * 90, fill: 'both' }); });
  setTimeout(() => c.remove(), ms + 220);
}
/** Dibujos que suben flotando y se deshacen: notas, corazones, humo. */
function suben(g: Element, x: number, y: number, dibujos: readonly string[], ms = 1500, alto = 34) {
  if (QUIETO.matches) return;
  dibujos.forEach((d, i) => { const n = nuevo(g, `<g>${d}</g>`), dx = (i - (dibujos.length - 1) / 2) * 12; n.firstElementChild!.animate([{ transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x + dx * 0.6}px, ${y - alto * 0.4}px)`, opacity: 1, offset: 0.3 }, { transform: `translate(${x + dx}px, ${y - alto}px) scale(1.1)`, opacity: 0 }], { duration: ms, delay: i * 150, fill: 'both', easing: 'ease-out' }).onfinish = () => n.remove(); });
}
const CORAZON = '<path d="M0 5C-9 -2 -4 -8 0 -4C4 -8 9 -2 0 5z" fill="#e2437a"/>', HUMO = '<circle r="6" fill="#fff" opacity=".55"/>';
const NOTAS = ['#c8352b', '#1d5f8a', '#2f6f4f'].map((c) => `<path d="M-1 0V-11L6 -13V-3" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="-3" cy="0" r="2.6" fill="${c}"/><circle cx="4" cy="-3" r="2.6" fill="${c}"/>`);
/** Las dos hojas se abren sobre sus bisagras y se cierran solas. */
function abre(g: Element, ms = 2400) {
  for (const [clase, base] of [['hoja-i', '0 50%'], ['hoja-d', '100% 50%']] as const) mueve(parte(g, clase), [{ transform: 'none' }, { transform: 'scaleX(.14)', offset: 0.16 }, { transform: 'scaleX(.14)', offset: 0.84 }, { transform: 'none' }], ms, base);
}
/** De una lista, dice otra cada vez. */
const vueltas = new Map<string, number>();
const turno = (que: string, de: number) => { const n = vueltas.get(que) ?? 0; vueltas.set(que, (n + 1) % de); return n; };
const dice = (que: string, ...frases: string[]) => frases[turno(que, frases.length)]!;
/** A qué suena cada producto; los de caja o bolsa, a madera. */
const SUENA: Record<string, Sonido> = { uva: 'brindis', manzana: 'brindis', pepsi: 'brindis', colombiana: 'brindis', coca: 'brindis', hielo: 'brindis', choco: 'muerde', frisby: 'muerde', popsy: 'muerde', saltin: 'muerde', leche: 'gota', bonyurt: 'gota', fruco: 'gota', zenu: 'metal' };
const suenaY = (s: Sonido, que: string, ...frases: string[]) => { sonar(s); return dice(que, ...frases); };

// ── Lo que se queda como lo dejaron, mientras el juego esté abierto ──
const cambiadas = new Set<string>();
let canal = 0;
const claveDe = (raiz: Element, v: Element, que: string, cuarto: string) => `${cuarto}-${que}-${[...raiz.querySelectorAll(`[data-v=${que}]`)].indexOf(v)}`;
const ponerCanal = (g: Element) => g.querySelectorAll('.canal').forEach((c, i) => (i === canal ? c.removeAttribute('display') : c.setAttribute('display', 'none')));
/** Al volver a dibujar un cuarto, las ventanas, las luces y el televisor siguen como estaban. */
export function restaurarCuarto(raiz: Element, cuarto: string) {
  for (const que of ['ventana', 'luz']) for (const v of raiz.querySelectorAll(`[data-v=${que}]`)) v.classList.toggle('cambiada', cambiadas.has(claveDe(raiz, v, que, cuarto)));
  ponerCanal(raiz);
}
function cambia(g: SVGGElement, que: string) {
  const raiz = g.ownerSVGElement!, clave = claveDe(raiz, g, que, raiz.dataset.cuarto ?? ''), si = !cambiadas.has(clave);
  if (si) cambiadas.add(clave); else cambiadas.delete(clave);
  g.classList.toggle('cambiada', si); return si;
}

const brincaTorcido = (g: Element) => mueve(g.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(-8%) rotate(-8deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], 560);
/** Las copas se levantan y chocan. */
function brindan(mesa: Element) {
  mesa.querySelectorAll('.copa').forEach((n, i) => mueve(n, [{ transform: 'none' }, { transform: `translate(${i % 2 ? -9 : 9}px, -26px) rotate(${i % 2 ? -14 : 14}deg)`, offset: 0.45 }, { transform: 'none' }], 620));
  setTimeout(() => sonar('brindis'), 270);
}

/** Cada cosa: cuánto dura ocupada, en milisegundos, y qué hace. Devuelve lo que se dice. */
const HACE: Record<string, readonly [ms: number, hacer: (g: SVGGElement, x: number) => string]> = {
  // Cocina
  fogon: [900, (g) => { sonar('fuego'); const f = parte(g, 'fuego')!, c = centro(f); mueve(f, [{ transform: 'none' }, { transform: 'scale(1.2, 1.9)', offset: 0.25 }, { transform: 'scale(.95, 1.2)', offset: 0.6 }, { transform: 'none' }], 850); saltan(g, c.x, c.y, 9, ['#ffd95a', '#f2872c', '#ffb03a'], { alto: 26, cae: -20, lejos: 14, ms: 700, tam: 1.3 }); return dice('fogon', 'Échale otro leño.', 'Con leña sabe distinto. Sabe mejor.', 'Ese fogón no se apaga desde 1962.'); }],
  olla: [1300, (g) => { sonar('olla'); mueve(parte(g, 'tapa'), [0, -7, -2, -9, -1, -5, 0].map((y, i) => ({ transform: `translateY(${y}px) rotate(${[0, -3, 2, 3, -2, 1, 0][i]}deg)` })), 850); mueve(parte(g, 'pito'), [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'translateY(-14px) scale(1.25)' }], 1200); suben(g, 36, 100, [HUMO, HUMO, HUMO], 1200, 40); return dice('olla', '¡Pssss! La Imusa ya pitó: están los fríjoles.', 'Está hirviendo. ¿Quién echó la papa?', 'Destaparla antes trae mala suerte.'); }],
  congelador: [650, (g) => { const abierta = g.classList.toggle('abierta'); sonar(abierta ? 'puerta' : 'postigo'); return abierta ? dice('congelador', '¡Qué frío tan sabroso!', '¿Quién se comió la mitad del helado?', 'Meter la cabeza aquí también refresca.') : 'Cerrado, que se derrite el helado.'; }],
  nevera: [650, (g) => { const abierta = g.classList.toggle('abierta'); sonar(abierta ? 'puerta' : 'postigo'); return abierta ? dice('nevera', '¿Quién dejó la puerta abierta?', 'Abrirla cada cinco minutos no trae comida nueva.', 'Toca lo que se te antoje.') : 'Cerrada. El hielo está caro.'; }],
  fruta: [600, (g) => { brinca(g, 14); sonar(g.dataset.p === 'zanahoria' || g.dataset.p === 'lechuga' ? 'hojas' : 'muerde'); return frutaDice(g.dataset.p!); }],
  axion: [650, (g) => { const abierto = g.classList.toggle('destapado'); sonar(abierto ? 'tapa' : 'clic'); if (abierto) brinca(g, 3, 420); return abierto ? dice('axion', 'No es Axion: son los fríjoles de ayer, con arroz.', 'Fríjoles con arroz. Calentados saben mejor.', 'En esta casa ningún tarro se bota.') : 'Bien tapado, que se le pega el olor a la leche.'; }],
  producto: [600, (g) => { const que = g.dataset.p!; brincaTorcido(g); sonar(SUENA[que] ?? 'madera'); return fraseDe(que); }],
  trago: [900, (g) => { brincaTorcido(g); brindan(g.closest('[data-v=mesalarga]')!); return `${fraseDe(g.dataset.p!)} El exceso de alcohol es perjudicial para la salud.`; }],
  sarten: [1100, (g) => { sonar('tela'); mueve(parte(g, 'arepa'), [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-27px) rotate(190deg)', offset: 0.5, easing: 'ease-in' }, { transform: 'translateY(0) rotate(360deg)' }], 900, '50% 50%'); setTimeout(() => sonar('muerde'), 880); return dice('sarten', '¡Vuelta perfecta!', 'La arepa no se voltea dos veces. Bueno, tres.', 'La primera siempre es del perro.'); }],
  'almuerzo-1': [1500, (g) => { sonar('gota'); mueve(parte(g, 'cucharon'), [0, 14, -16, 14, -12, 0].map((a) => ({ transform: `rotate(${a}deg) translateX(${-a * 0.4}px)` })), 1300, '0 100%'); saltan(g, 0, -40, 8, ['#f7dfa0', '#e0a83a', '#5da33e'], { alto: 10, cae: 2, lejos: 16 }); suben(g, 0, -46, [HUMO, HUMO], 1200, 30); return dice('sancocho', 'Le falta cilantro. Siempre le falta cilantro.', 'Sancocho que se respeta, se revuelve.', 'La presa grande ya tiene dueño.'); }],
  'almuerzo-2': [1000, (g) => { sonar('fuego'); aplasta(parte(g, 'carne')); mueve(parte(g, 'fuego'), [{ transform: 'none' }, { transform: 'scale(1.15, 1.6)', offset: 0.3 }, { transform: 'none' }], 800); suben(g, 0, -50, [HUMO, HUMO, HUMO], 1300, 36); return dice('asado', '¡Cómo chilla ese asado!', 'Otro ratico, y no se toca más.'); }],
  'almuerzo-3': [1300, (g) => { mueve(parte(g, 'rabo'), [0, 22, -22, 22, -16, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 700, '100% 100%'); mueve(parte(g, 'manzana'), [{ transform: 'none', easing: 'ease-out' }, { transform: 'translate(8px, -26px) rotate(180deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'rotate(360deg)' }], 900, '50% 50%'); return suenaY('muerde', 'lechona', 'Con arroz y arveja. No se discute.', 'El cuerito es del que madrugue.'); }],
  // Todas las ventanas y las puertas
  ventana: [350, (g) => { sonar('postigo'); return cambia(g, 'ventana') ? dice('cierra', 'Cerrada. Que no entre el sereno.', 'Cerrada. A dormir se dijo.') : dice('abre', 'Qué vista, ¿no?', 'Que entre el aire.'); }],
  luz: [250, (g) => { sonar('clic'); return cambia(g, 'luz') ? 'Luz apagada. La energía está cara.' : 'Luz prendida.'; }],
  puerta: [2500, (g) => { sonar('puerta'); abre(g); mueve(parte(g, 'quien'), [{ transform: 'translateY(40%)' }, { transform: 'translateY(40%)', offset: 0.14 }, { transform: 'none', offset: 0.3 }, { transform: 'none', offset: 0.75 }, { transform: 'translateY(40%)', offset: 0.88 }, { transform: 'translateY(40%)' }], 2400); return dice('puerta', '¿Sí? ¿A la orden?', 'Siga, siga. Está en su casa.', '¡Ya voy, ya voy!', 'Aquí no es. Es la otra.'); }],
  // Corredor
  mecedora: [3700, (g) => { mueve(parte(g, 'mece'), [0, -11, 10, -8, 7, -5, 3, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 3600, '52% 92%'); return suenaY('madera', 'mecedora', 'Se mece sola. O eso dicen.', 'Aquí se arreglaba el mundo a las cinco.', 'De estas ya hay en todas las casas. Y en todas dejan marca.'); }],
  domino: [800, (g) => { g.querySelectorAll('.ficha').forEach((f, i) => mueve(f, [{ transform: 'none' }, { transform: `translateY(${-9 - (i % 3) * 4}px) rotate(${i % 2 ? 50 : -50}deg)`, offset: 0.45 }, { transform: 'none' }], 460, '50% 50%', { delay: i * 30 })); return suenaY('madera', 'domino', '¡Doble seis!', '¡Tranca! Cuenten puntos.', 'El que pierde lava los platos.'); }],
  botella: [900, (g) => { mece(g, 16, 850, '50% 100%'); return suenaY('brindis', 'botella', 'Uno, y ya. Uno.', 'Es para las visitas.'); }],
  'descanso-1': [900, (g) => { otraCancion(); sonar('canal'); aplasta(g); mueve(parte(g, 'aguja'), [0, 90, -60, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 500, '0 100%'); if (!hayMusica()) return 'No suena: sube la música en Ajustes.'; suben(g, 0, -58, NOTAS, 1600, 38); return `Suena «${suena().nombre}»`; }],
  'descanso-2': [2000, (g) => { mueve(g, [0, 1, -0.8, 0.6, -0.4, 0.2, 0].map((k) => ({ transform: `skewX(${k * 16}deg)` })), 1900, '50% 0'); return suenaY('tela', 'hamaca', 'Diez minuticos. Solo diez.', 'El que se sienta, no se para.'); }],
  'descanso-3': [1900, (g) => { sonar('miau'); contesta(g, '¡Miau!'); parte(g, 'despierto')?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], 1700); parte(g, 'dormido')?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }], 1700); mueve(parte(g, 'rabo'), [0, 14, -10, 14, 0].map((a) => ({ transform: `rotate(${a}deg)` })), 800, '100% 100%'); return dice('siesta', 'Lo despertaste: te tocan los platos.', 'Abrió un ojo. Lo volvió a cerrar.'); }],
  'canastos-1': [900, (g) => { sonar('caen'); g.querySelectorAll('.cerezas circle').forEach((c, i) => mueve(c, [{ transform: 'none' }, { transform: `translate(${(i - 4) * 2}px, ${-12 - (i % 3) * 6}px)`, offset: 0.45 }, { transform: 'none' }], 560, '50% 50%', { delay: i * 25 })); return dice('canasto', 'Puro rojo. Ni un verde.', 'Pesa más de lo que parece.'); }],
  'canastos-2': [1500, (g) => { mece(g, 16); return suenaY('madera', 'correa', 'Acolchada. La espalda da las gracias.'); }],
  'canastos-3': [1500, (g) => { mece(g, 9); return suenaY('madera', 'faja', 'Quedó torcida. Ya se endereza.', 'La faja del abuelo no se presta.'); }],
  // Sala
  corazon: [1300, (g) => { sonar('latido'); mueve(parte(g, 'late'), [1, 1.25, 1, 1.18, 1, 1.25, 1, 1.18, 1].map((k) => ({ transform: `scale(${k})` })), 1150, '50% 60%'); return dice('corazon', 'En ti confío, y en el Recibo también.', 'Cuida la casa desde siempre.'); }],
  tapete: [800, (g) => { aplasta(g); saltan(g, 180, 258, 12, ['#d6c7a4', '#e8dcc0', '#c9b48a'], { lejos: 100, alto: 14, cae: 2, tam: 2.4, ms: 700 }); return suenaY('tela', 'tapete', '¡Achís! Hay que sacudirlo.', 'Debajo no mires.'); }],
  sofa: [700, (g) => { aplasta(g); mueve(parte(g, 'cojin'), [{ transform: 'none' }, { transform: 'translateY(-26px) rotate(200deg)', offset: 0.5 }, { transform: 'rotate(360deg)' }], 640, '50% 50%'); return suenaY('tela', 'sofa', 'Con los pies afuera, por favor.', 'El puesto del abuelo es el del rincón.'); }],
  televisor: [500, (g) => { sonar('canal'); canal = 1 - canal; const logos = g.querySelectorAll('.ident'), v = canal; logos.forEach((c, i) => (i === v ? c.removeAttribute('display') : c.setAttribute('display', 'none'))); setTimeout(() => { logos[v]!.setAttribute('display', 'none'); }, 1100); ponerCanal(g); return canal ? dice('rcn', 'RCN: la novela de las ocho. Él no es el papá.', 'RCN: ya casi se besan.') : dice('caracol', 'Caracol: juega la Selección. Silencio.', 'Caracol: ¡eso era penal!'); }],
  'fama-1': [900, (g) => { brinca(parte(g, 'termo'), 6); brinca(parte(g, 'pocillo'), 3); suben(g, 12, -40, [HUMO, HUMO], 1100, 26); return suenaY('gota', 'termo', 'Sírvete, que está recién hecho.', 'El que llega, toma tinto.'); }],
  'fama-2': [1100, (g) => { sonar('mecha'); const t = parte(g, 'tejo')!, c = centro(t); mueve(t, [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-34px) rotate(200deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'rotate(360deg)' }], 800, '50% 50%'); saltan(g, c.x, c.y, 14, ['#ffd95a', '#f2872c', '#e2433a', '#fffdf4'], { lejos: 34, alto: 26, cae: 18, tam: 2.2 }); return dice('tejo', '¡Mecha!', '¡Moñona! Pagan los otros.'); }],
  'fama-3': [900, (g) => { brinca(parte(g, 'corona'), 14, 800); saltan(g, 0, -22, 10, ['#ffe08a', '#fffdf4', '#f2c04a'], { lejos: 26, alto: 18, cae: 6, tam: 1.5 }); return suenaY('brillo', 'reina', '¡Que viva la reina!', 'Saluda con la muñeca, no con el codo.'); }],
  'fama-4': [1500, (g) => { mece(g, 14); return suenaY('metal', 'medalla', 'Primer puesto. Con notas de panela.', 'Los jueces repitieron taza.'); }],
  'fama-5': [1700, (g) => { mueve(parte(g, 'tierra'), [{ transform: 'none' }, { transform: 'translateX(-46px)' }], 520, '0 0', { iterations: 3, easing: 'linear' }); return suenaY('tela', 'globo', '¿Dónde cae? En Tokio.', '¿Dónde cae? En Pitalito. Otra vez.', '¿Dónde cae? En pleno mar.'); }],
  // Alcoba
  virgen: [1200, (g) => { sonar('brillo'); mueve(parte(g, 'halo'), [{ transform: 'none' }, { transform: 'scale(1.35)', offset: 0.4 }, { transform: 'none' }], 1000, '50% 50%'); saltan(g, 0, -20, 9, ['#ffe08a', '#fff7de'], { lejos: 24, alto: 14, cae: -6, ms: 900, tam: 1.3 }); return dice('virgen', 'Amén.', 'Que no se dañe la cosecha.'); }],
  blusa: [1500, (g) => { mece(g.firstElementChild!, 7, 1400, '50% 0%'); sonar('tela'); return dice('blusa', 'Blusa Sí. ¿Me la pongo? Sí.', 'La de bailar en las ferias.', 'Con esa, hasta el gallo voltea a mirar.'); }],
  sombrero: [900, (g) => { brinca(g, 9); sonar('tela'); return dice('sombrero', 'Sombrero aguadeño. Se guarda, no se tira.', 'Tejido a mano en iraca.', 'Con este, el abuelo no pasa desapercibido.'); }],
  camisa: [1500, (g) => { mece(g.firstElementChild!, 7, 1400, '50% 0%'); sonar('tela'); return dice('camisa', 'Camisa Arturo Calle. La de las visitas.', 'Recién planchada. No la arrugues.', 'Sirve para la misa, el banco y los grados.'); }],
  maletin: [900, (g) => { brinca(g, 6); sonar('tela'); return dice('maletin', 'Maletín Totto. Todavía tiene cuadernos del colegio.', 'Pesa más que un bulto de café.', 'Ahí caben tres mudas y un tamal.'); }],
  escaparate: [650, (g) => { const abierta = g.classList.toggle('abierta'); sonar(abierta ? 'puerta' : 'postigo'); return abierta ? dice('escaparate', 'Nada que ponerse. Como siempre.', 'Lo de los domingos no se toca.', 'Huele a naftalina y a abuela.') : 'Cerrado, que se entra la polilla.'; }],
  cama: [900, (g) => { aplasta(parte(g, 'cobija'), 700); brinca(parte(g, 'almohada'), 10, 640); saltan(g, 0, -86, 6, ['#fffdf4', '#dfeaf4'], { lejos: 24, alto: 18, cae: 14, ms: 900, tam: 2 }); return suenaY('tela', 'cama', 'Colchón Espumas del Valle. Cinco minuticos más.', 'La cobija del tigre. Con esa no hay frío que valga.'); }],
  'camarotes-1': [1900, (g) => { sonar('madera'); g.querySelectorAll('.asoma').forEach((a, i) => { a.animate([{ opacity: 1 }, { opacity: 1, offset: 0.96 }, { opacity: 0 }], { duration: 1500, delay: i * 200 }); mueve(a, [{ transform: 'translateY(8px)' }, { transform: 'none', offset: 0.2 }, { transform: 'none', offset: 0.8 }, { transform: 'translateY(8px)' }], 1500, '50% 100%', { delay: i * 200 }); }); return dice('camarote', '¿Ya amaneció?', '¡Apaguen la luz!', 'El de arriba ronca.'); }],
  'camarotes-2': [1200, (g) => { sonar('coco'); const a = parte(g, 'gallina')!, c = centro(a); contesta(g, '¡Co, co!'); brinca(a, 16, 700); saltan(g, c.x, c.y, 7, ['#d98048', '#fbf1d9', '#c8693a'], { lejos: 20, alto: 14, cae: 16, ms: 900 }); return dice('primos', 'La gallina también es prima.', 'Vinieron por dos días. Hace tres meses.'); }],
  'luna-1': [700, (g) => { const s = parte(g, 'sombra')!, n = turno('luna', 4), x = [15, -4, -15, 4][n]!; if (!QUIETO.matches) s.animate([{ transform: 'none' }, { transform: `translateX(${x - Number(s.getAttribute('cx'))}px)` }], { duration: 420, easing: 'ease-in-out' }).onfinish = () => s.setAttribute('cx', String(x)); else s.setAttribute('cx', String(x)); return suenaY('brillo', 'fase', 'Luna llena. Hoy no se siembra.', 'Menguante: a sembrar.', 'Luna nueva. A descansar.', 'Creciente: a esperar.'); }],
  'luna-2': [1000, (g) => { g.querySelectorAll('.barras rect').forEach((b, i) => mueve(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.15)', offset: 0.75 }, { transform: 'none' }], 480, '50% 100%', { delay: i * 90, fill: 'backwards' })); return suenaY('mejora', 'grafica', 'Va para arriba. Como dijo la abuela.', 'El agrónomo quedó contento.'); }],
  'luna-3': [1500, (g) => { sonar('hojas'); mece(parte(g, 'hojas'), 9, 1300, '50% 100%'); mueve(parte(g, 'corazon'), [1, 1.35, 1, 1.35, 1].map((k) => ({ transform: `scale(${k})` })), 800, '50% 50%'); suben(g, 0, -50, [CORAZON, CORAZON, CORAZON], 1500, 36); return dice('matas', 'Buenos días, mija.', 'Creció tantico. Lo vi.', 'Dice que le hables más seguido.'); }],
  // Patio
  flor: [900, (g) => { const c = centro(g); mece(g, 12, 850, '50% 100%'); saltan(g, c.x, c.y - 6, 6, ['#ec5aa8', '#ffd95a', '#fffdf4'], { lejos: 16, alto: 10, cae: 16, ms: 900, tam: 1.6 }); return suenaY('hojas', 'flor', 'Me quiere…', 'No me quiere…', 'Me quiere… mucho.'); }],
  mesalarga: [800, (g) => { brindan(g); g.querySelectorAll('.comida').forEach((c, i) => brinca(c, 3 + (i % 2) * 2)); return dice('mesa', '¡Salud! Pero con medida.', 'Hay puesto para todos.', '¡Que se repita!'); }],
  'sombra-1': [1700, (g) => { sonar('hojas'); mece(parte(g, 'copa'), 3.5, 1400, '50% 100%'); g.querySelectorAll('.guama').forEach((a, i) => mece(a, i % 2 ? 26 : -26, 1500)); saltan(g, 0, -56, 12, ['#7fbf4a', '#5da33e', '#3f8a47'], { lejos: 40, alto: 6, cae: 52, ms: 1300, tam: 2.4 }); return dice('guamo', 'Cayeron hojas, y ni una guama.', 'Buena sombra, buen café.'); }],
  'sombra-2': [900, (g) => { tiembla(parte(g, 'hojas')); return suenaY('hojas', 'sabila', '¡Fuera, mala energía!', 'Cuidado, que pincha.'); }],
  'sombra-3': [1700, (g) => { sonar('lluvia'); brinca(parte(g, 'santo'), 3); if (!QUIETO.matches) { const n = nuevo(g, '<path d="M-22 -84a9 9 0 0114 -8a11 11 0 0120 1a8 8 0 016 14h-34a8 8 0 01-6 -7z" fill="#cbd4d8"/>' + Array.from({ length: 8 }, (_, i) => `<path class="g" d="M${-17 + i * 5} -74l-1 6" stroke="#69c0e4" stroke-width="1.8" stroke-linecap="round"/>`).join('')); n.querySelectorAll('.g').forEach((d, i) => d.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(52px)', opacity: 0 }], { duration: 480, delay: (i * 137) % 400, iterations: 3, fill: 'both' })); n.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1600 }).onfinish = () => n.remove(); } return dice('isidro', 'San Isidro labrador, quita el agua y pon el sol.', 'Llovió. Se le debe un costal.'); }],
  // Taller
  colgada: [1300, (g) => { mece(g, 22, 1200); return suenaY('metal', 'colgada', 'El que la saca, la devuelve.', 'Esta sirve para todo. Mal, pero para todo.', 'Justo la que buscabas ayer.'); }],
  serrucho: [900, (g) => { mueve(g, [0, 12, -10, 12, -8, 0].map((x) => ({ transform: `translateX(${x}px)` })), 760); saltan(g, 208, 84, 10, ['#e4c98a', '#d9b070'], { lejos: 22, alto: 5, cae: 26, tam: 1.2 }); return suenaY('hojas', 'serrucho', 'Mide dos veces, corta una.', 'Quedó corto. Otra vez.'); }],
  tuerca: [900, (g) => { mueve(g, [{ transform: 'rotate(0)' }, { transform: 'rotate(720deg)' }], 850, '50% 50%', { easing: 'cubic-bezier(.2, .7, .3, 1)' }); return suenaY('metal', 'tuerca', 'Gira, pero no aprieta.', 'De esta medida no hay otra.'); }],
  caja: [600, (g) => { brinca(g, 9, 540); return suenaY('madera', 'caja', 'Suena a tornillos.', 'Aquí hay algo vivo.', 'Son galletas. No: son puntillas.'); }],
  'mecanico-1': [900, (g) => { mueve(parte(g, 'llaves'), [{ transform: 'none' }, { transform: 'translateY(-15px) rotate(14deg)', offset: 0.4 }, { transform: 'none' }], 640); tiembla(g); return suenaY('metal', 'alambre', 'Con alambre y cinta, todo sirve.', 'La llave de diez nunca está.'); }],
  'mecanico-2': [1500, (g) => { sonar('motor'); mueve(parte(g, 'pinon'), [{ transform: 'rotate(0)' }, { transform: 'rotate(1440deg)' }], 1350, '50% 50%', { easing: 'ease-in-out' }); tiembla(g, 1200); saltan(g, 14, -38, 10, ['#ffd95a', '#fffdf4', '#f2872c'], { lejos: 26, alto: 14, cae: 20, tam: 1.3, ms: 800 }); g.querySelectorAll('.tornillo').forEach((t, i) => brinca(t, 6 + i * 3, 700)); return dice('primo', '¡Prendió! Y sobraron tres tornillos.', 'Suena raro, pero anda.'); }],
  'mecanico-3': [1000, (g) => { tiembla(g); g.querySelectorAll('.pieza').forEach((q, i) => mueve(q, [{ transform: 'none' }, { transform: `translateY(${-12 - i * 5}px) rotate(${i % 2 ? 40 : -40}deg)`, offset: 0.4 }, { transform: 'none' }], 680)); return suenaY('madera', 'fragil', 'Decía frágil. Decía.', 'Eso ya venía así.'); }],
  // Afuera, los que en la finca abren la casa
  buganvil: [1300, (g) => { mece(g, 4, 1100, '50% 100%'); saltan(g, 0, -34, 12, ['#d9308a', '#ec5aa8', '#ff9fd0'], { lejos: 34, alto: 10, cae: 32, ms: 1100, tam: 2 }); return suenaY('hojas', 'buganvil', 'Botó flores hasta la carretera.', 'Presumido, el buganvil.'); }],
  orquideas: [1200, (g) => { mece(g, 4, 1100, '50% 100%'); return suenaY('brillo', 'orquideas', 'La flor nacional, y en la finca.', 'No se arrancan. Se miran.'); }],
  banca: [600, (g) => { aplasta(g); return suenaY('madera', 'banca', 'Cruje, pero aguanta.', 'Desde aquí se ve quién pasa.'); }],
};
export const respondeEnCasa = (que: string) => que in HACE;
const ocupadas = new WeakMap<Element, number>();
/** La pone a hacer lo suyo, si no está ya en eso. */
export function tocarCosa(que: string, g: SVGGElement, x: number): string {
  const [ms, hacer] = HACE[que]!, ahora = performance.now();
  if ((ocupadas.get(g) ?? 0) > ahora) return '';
  ocupadas.set(g, ahora + ms); return hacer(g, x);
}
