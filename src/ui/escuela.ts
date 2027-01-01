import type { Application } from 'pixi.js';
import { EDIFICIOS, type TipoEdificio } from '../data/catalogo';
import { DERECHO, LECCIONES, RECIBO, REVES, REVES2, SACA, SOBRA, type Leccion } from '../data/escuela';
import { CLASES, type IdClase, type Paso } from '../data/clases';
import type { Datos } from '../datos';
import { CASILLA } from '../render/atlas';
import { Camara } from '../render/camara';
import { DISENOS, figura } from '../render/maquinas';
import { Vista } from '../render/vista';
import { NIVELES } from '../data/niveles';
import { cargar, guardar } from '../save/partida';
import { completarPaso, terrenoDeClase } from '../sim/clases';
import { Mapa, REGIONES } from '../sim/mapa';
import { esBrazo, Mundo, TPS, type Maquina } from '../sim/mundo';
import { callarAbuelo, despertar, hablando, hablar } from '../sonido';
import { hayVoz, vozDeFrase } from '../voz';
import { escena, retrato } from './abuelo';
import { salirCargando, terminarCarga } from './cargando';

const MANO = '<svg class="mano" viewBox="0 0 40 48" aria-hidden="true"><path d="M13 27V8a4 4 0 018 0v13l2-1a4 4 0 016 2 4 4 0 016 3v8c0 8-5 13-12 13-6 0-9-2-12-7L4 29c-2-4 3-7 6-4z" fill="#fff7de" stroke="#33241a" stroke-width="3" stroke-linejoin="round"/></svg>';
const crear = <K extends keyof HTMLElementTagNameMap>(e: K, clase = '', html = '') => { const n = document.createElement(e); n.className = clase; n.innerHTML = html; return n; };

/** Cómo se sale: con lo armado como finca del Valle, con el Valle desde cero, o de vuelta a la finca que ya se tenía. */
export type Salida = { finca: string } | 'nueva' | 'vuelve';
export interface Clase {
  /** Todavía no se ha jugado el Valle: lo que se arme puede quedar como finca. */ estrena: boolean;
  /** Dónde se iba, si se cerró a la mitad. */ apunte: string | null; /** Una clase aparte, de un café especial. */ clase?: IdClase | null; anotar: (apunte: string) => void; salir: (s: Salida) => void;
}
/** Lo guardado a mitad de la clase, si todavía sirve. */
function retomar(apunte: string | null): { n: number; m: Mundo } | null {
  try {
    const d = JSON.parse(apunte ?? 'null') as { id: string; finca: string } | null, n = LECCIONES.findIndex((x) => x.id === d?.id), m = new Mundo(Mapa.de(NIVELES[0]!.region), NIVELES[0]!);
    return d && n > 0 && cargar(m, d.finca) ? { n, m } : null;
  } catch { return null; }
}
/** Enseña a jugar sin dejar que nada salga mal: una instrucción a la vez, una sola pieza en el menú y el sitio marcado. */
export function abrirEscuela(app: Application, raiz: HTMLElement, datos: Datos, { estrena, apunte, clase = null, anotar: apuntar, salir }: Clase) {
  const valle = NIVELES[0]!, { inicio } = REGIONES[valle.region], original = Mapa.de(valle.region), especial = clase && CLASES[clase], pasos: readonly Paso[] = especial ? especial.pasos : LECCIONES, iba = especial ? null : retomar(apunte), m = iba?.m ?? (especial ? terrenoDeClase() : new Mundo(Mapa.de(valle.region), valle)), camara = new Camara(inicio.x, inicio.y, m.mapa.ancho, m.mapa.alto), vista = new Vista(app, m, camara), campo = m.campos[0]!;
  if (!iba && !especial) m.estrenar(valle);
  vista.verSentidos = true;
  document.body.classList.add('en-escuela');

  const capa = crear('div', 'esc-capa'), blanco = crear('div', 'esc-blanco'), cartel = crear('section', 'esc-dice panel'), barra = crear('section', 'esc-barra panel');
  const cara = crear('div', 'esc-cara', retrato('saluda')), texto = crear('div'), dice = crear('p'), haz = crear('strong'), pie = crear('div', 'esc-pie'), va = crear('i'), avance = crear('div', 'esc-avance'), saltar = crear('button', '', 'Saltar'), oir = crear('button', 'oir', 'Callar');
  texto.append(dice, haz); avance.append(va); pie.append(avance, oir, saltar); cartel.append(cara, texto, pie); texto.setAttribute('aria-live', 'polite');
  raiz.append(capa, blanco, cartel, barra);

  let n = iba?.n ?? 0, elegida = false, lista = false, desde = performance.now(), sembrado = 0, puestas = 0, trazando = false, fin = false;
  const anotar = (evento: string, mas: Record<string, string | number> = {}) => clase ? undefined : datos.anotar(evento, { finca: 'escuela', ...mas });
  const l = (): Paso => pasos[n]!;
  const cerca = (px: number, py: number) => { const s = l().sitio!, c = camara.aMundo(px, py), a = Math.max(0.8, 30 / camara.escala); return c.x >= s.x - a && c.x <= s.x + s.w + a && c.y >= s.y - a && c.y <= s.y + s.h + a; };
  const reiniciar = (e: HTMLElement, clase: string) => { e.classList.remove(clase); void e.offsetWidth; e.classList.add(clase); };

  function dibujo(t: TipoEdificio, lado: number) {
    if (t in DISENOS) return figura(t, 0, lado);
    if (t !== 'brazo') return vista.atlas.icono(t === 'banda' ? 'banda-recta-6' : t, lado);
    // Igual que en el menú: la pinza donde toma y la flecha donde suelta.
    const c = crear('canvas'), g = c.getContext('2d')!; c.width = c.height = 96;
    g.drawImage(vista.atlas.icono('brazo-base', 64), 14, 12);
    g.save(); g.translate(46, 44); g.rotate(Math.PI); g.drawImage(vista.atlas.icono('brazo-brazo', 58), -8, -28); g.restore();
    if (lado < 192) g.drawImage(vista.atlas.icono('flecha', 64), 46, 17, 54, 54); // En el sitio ya va la flecha grande.
    return c;
  }
  /** El dibujo de lo que va a quedar, con su flecha si tiene rumbo. */
  function fantasma(q: Leccion) {
    const c = crear('div', 'esc-fantasma'), t = q.pieza;
    if (!t || t === 'demoler') return c;
    for (let i = 0; i < (q.modo === 'traza' ? q.sitio!.w : 1); i++) {
      const g = dibujo(t, 192), celda = crear('span'); celda.append(g);
      // La flecha mira a donde debe ir, no a como va a quedar el brazo que se pone al revés a propósito.
      if (q.dir !== undefined && q.id !== 'otro-brazo' && q.id !== 'ultimo-brazo') celda.append(crear('b', '', '<svg viewBox="0 0 24 24"><path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="#ffc83d" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
      c.append(celda);
    }
    return c;
  }
  for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, despertar, { capture: true, passive: true });
  // El abuelo lee lo que va diciendo el letrero, una sola vez.
  let leido = '', sinVoz = false;
  const lee = (texto: string) => { if (texto === leido) return; leido = texto; const id = vozDeFrase(texto); if (!sinVoz && hayVoz(id)) hablar(id, () => {}); else callarAbuelo(); };
  oir.onclick = () => { sinVoz = !sinVoz; oir.textContent = sinVoz ? 'Oír' : 'Callar'; if (sinVoz) callarAbuelo(); else { const t = leido; leido = ''; lee(t); } };
  function pintar() {
    const q = l();
    if (!lista || q.logra) lee(lista ? q.logra! : `${q.dice} ${q.haz ?? ''}`.trim());
    dice.textContent = lista && q.logra ? q.logra : q.dice; haz.textContent = lista ? '' : q.haz ?? ''; haz.hidden = !haz.textContent;
    va.style.width = `${(n + +lista) / pasos.length * 100}%`; avance.setAttribute('aria-label', `Lección ${n + 1} de ${pasos.length}`);
    blanco.replaceChildren(); blanco.hidden = lista || !q.sitio; barra.replaceChildren(); barra.className = 'esc-barra panel';
    if (q.sitio) { blanco.append(fantasma(q)); if (elegida || !q.pieza) blanco.insertAdjacentHTML('beforeend', MANO); }
    blanco.classList.toggle('listo', elegida || !q.pieza); blanco.classList.toggle('traza', q.modo === 'traza');
    if (q.pieza && !lista) {
      const t = q.pieza, b = crear('button', t === 'demoler' ? 'quitar' : '');
      b.append(t === 'demoler' ? crear('span', 'equis', '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#c8352b" stroke-width="5" stroke-linecap="round"/></svg>') : dibujo(t, 128), crear('span', '', t === 'demoler' ? 'Quitar' : EDIFICIOS[t].corto ?? EDIFICIOS[t].nombre));
      b.setAttribute('aria-pressed', String(elegida)); b.onclick = () => { elegida = true; pintar(); };
      const ayuda = crear('p', '', elegida ? (q.modo === 'traza' ? 'Ahora arrastra por donde brilla' : 'Ahora toca donde brilla') : 'Primero toca aquí');
      if (elegida) barra.append(b, ayuda); else { barra.append(b, ayuda); b.insertAdjacentHTML('beforeend', MANO); b.classList.add('sugerida'); }
    } else if (!q.modo) {
      if (lista) { const b = crear('button', 'seguir-esc sugerida', 'Seguir'); b.onclick = siguiente; barra.append(b); b.focus({ preventScroll: true }); } else barra.append(crear('p', 'espera', 'Espera un momentico…'));
    } else barra.append(crear('p', '', lista ? '¡Muy bien!' : 'Toca donde brilla'));
  }
  function siguiente() {
    anotar('escuela', { numero: n + 1, leccion: l().id, tardo: Math.round((performance.now() - desde) / 1000) });
    desde = performance.now(); elegida = lista = false; n++;
    if (n >= pasos.length) { n = pasos.length - 1; return terminar(); }
    if (l().id === 'quita') { m.construir('banda', SOBRA.x, SOBRA.y, 0); vista.pulso(SOBRA.x, SOBRA.y, 1, 0xf2b632); }
    if (!clase && l().id === 'vende') { const e = m.en(SACA.x, SACA.y); if (e && 'entrada' in e) (e as Maquina).entrada.humedo = Math.max(36, (e as Maquina).entrada.humedo ?? 0); } // Casi lleno: nadie espera varios minutos.
    if (sembrado) { sembrado = 0; campo.edad = Math.max(campo.edad, 1200); campo.matas = campo.matas.map(() => 1); }
    if (!clase) apuntar(JSON.stringify({ id: l().id, finca: guardar(m, original) }));
    pintar();
  }
  function cumplir() {
    if (lista) return;
    lista = true; pintar(); reiniciar(cartel, 'bien');
    const espera = l().id === 'siembra' ? 2300 : l().logra ? 2600 : 750, tope = performance.now() + 9000;
    // Si celebra en voz alta, se le deja terminar.
    const sigue = () => { if (fin) return; if (l().logra && hablando() && performance.now() < tope) setTimeout(sigue, 200); else siguiente(); };
    if (l().modo) setTimeout(sigue, espera);
  }
  function hacer(px: number, py: number) {
    const q = l(), s = q.sitio;
    if (lista || !s || !q.modo) return;
    if (q.pieza && !elegida) { reiniciar(barra, 'no'); return; }
    if (!cerca(px, py)) { reiniciar(blanco, 'aqui'); return; }
    if (q.id === 'siembra') { m.sembrar(campo, 'castillo'); sembrado = performance.now(); cumplir(); }
    else if (q.id in DERECHO) { // Igual que en el juego: un toque y queda hacia donde sirve.
      const e = m.en(s.x, s.y); if (!esBrazo(e)) return;
      const pasos = (DERECHO[q.id]! - e.dir + 4) % 4; m.rotar(s.x, s.y, pasos); vista.animarGiro(e, pasos); cumplir();
    }
    else if (q.modo === 'quita') { m.demoler(s.x, s.y); vista.pulso(s.x, s.y, 1, 0xf2b632); cumplir(); }
    else if (q.modo === 'pon' && q.pieza !== 'demoler' && m.construir(q.pieza!, s.x, s.y, q.dir)) { vista.pulso(s.x, s.y, s.w, 0xf2b632, s.h); if (clase) completarPaso(m, clase, q); cumplir(); }
  }
  /** La banda se completa hasta donde vaya el dedo; si lo suelta, sigue desde ahí. */
  function trazar(px: number, py: number) {
    const s = l().sitio!, c = camara.aMundo(px, py);
    if (lista || !elegida) return;
    if (!cerca(px, py)) return;
    for (const hasta = Math.min(s.w, Math.floor(c.x - s.x) + 1); puestas < hasta; puestas++) m.construir('banda', s.x + puestas, s.y, 0);
    [...blanco.querySelectorAll<HTMLElement>('.esc-fantasma span')].forEach((x, i) => { x.style.visibility = i < puestas ? 'hidden' : ''; });
    if (puestas >= s.w) cumplir();
  }
  capa.onpointerdown = (e) => { if (l().modo === 'traza') { if (!elegida) return void reiniciar(barra, 'no'); if (!cerca(e.clientX, e.clientY)) return void reiniciar(blanco, 'aqui'); trazando = true; capa.setPointerCapture(e.pointerId); trazar(e.clientX, e.clientY); } else hacer(e.clientX, e.clientY); };
  capa.onpointermove = (e) => { if (trazando && l().modo === 'traza') trazar(e.clientX, e.clientY); };
  capa.onpointerup = capa.onpointercancel = () => { trazando = false; };

  /** Al final, o al saltar con algo ya armado: quien juega decide si esa es su finca. */
  function terminar(completa = true) {
    fin = true; blanco.hidden = true; callarAbuelo(); if (especial) return repasar(especial.nombre, especial.repaso); if (completa) { va.style.width = '100%'; anotar('escuela_termina', {}); }
    for (const [p, dir] of [[REVES, 1], [REVES2, 2]] as const) { const e = m.en(p.x, p.y); if (esBrazo(e)) m.orientar(e, dir); } // Si se salta justo ahí, no quedan al revés.
    if (m.en(SOBRA.x, SOBRA.y)) m.demoler(SOBRA.x, SOBRA.y);
    const fondo = crear('div', 'cartel'), caja = crear('section', 'panel del-abuelo'), ul = crear('ul'), abajo = crear('div', 'pie'), titulo = completa ? 'Fin del tutorial' : '¿Seguimos desde aquí?';
    const boton = (t: string, que: string, s: () => Salida, clase = '') => { const b = crear('button', clase, t); b.onclick = () => { anotar('escuela_sigue', { que }); salir(s()); }; abajo.append(b); return b; };
    const cuenta = !estrena ? 'Esto era solo para practicar: tu finca está como la dejaste.' : completa ? 'Esta finca ya recoge, lava, empaca y vende sola. ¿La dejas lista y sigues desde aquí, o prefieres empezar de nuevo?' : 'Lo que llevas puede quedarse en tu finca. El menú te va mostrando la pieza que sigue.';
    if (completa) for (const t of ['Una máquina hace algo, un Brazo lo agarra y la Banda lo lleva. Todo el juego es eso', 'Si un Brazo queda al revés le sale un botón amarillo: tócalo y se acomoda', 'Arrastra para mover el mapa y pellizca o usa la rueda para acercar', 'Lo que brilla en el menú es lo que sigue, y arriba siempre dice qué hacer', 'En Guía ves dibujado el camino de cada café, máquina por máquina']) { const li = crear('li'); li.textContent = t; ul.append(li); }
    const primero = estrena ? boton('Seguir con esta finca', 'sigue', () => ({ finca: guardar(m, original) })) : boton('Volver a mi finca', 'vuelve', () => 'vuelve');
    if (estrena) boton('Empezar de nuevo', 'nueva', () => 'nueva');
    caja.append(crear('div', '', escena('valle', 'orgullo')), crear('h2', '', titulo), crear('p', '', cuenta), ...(completa ? [ul] : []), abajo);
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', titulo); fondo.append(caja); raiz.append(fondo); primero.focus();
  }
  /** El cierre de una clase aparte: lo que conviene recordar, y a hacerlo en la finca. */
  function repasar(nombre: string, repaso: readonly string[]) {
    va.style.width = '100%';
    const fondo = crear('div', 'cartel'), caja = crear('section', 'panel del-abuelo'), ul = crear('ul'), abajo = crear('div', 'pie'), titulo = `Ya sabes hacer ${nombre.toLowerCase()}`;
    for (const t of [...repaso, 'Saca también el cisco de la trilladora: si se llena, para']) { const li = crear('li'); li.textContent = t; ul.append(li); }
    const vuelve = crear('button', '', 'Volver a mi finca'), otra = crear('button', '', 'Repetir'); vuelve.onclick = () => salir('vuelve'); otra.onclick = () => salirCargando(() => location.reload()); abajo.append(vuelve, otra);
    caja.append(crear('div', '', escena('valle', 'orgullo')), crear('h2', '', titulo), crear('p', '', 'Ahora hazlo en tu finca, que está como la dejaste.'), ul, abajo);
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', titulo); fondo.append(caja); raiz.append(fondo); vuelve.focus();
  }
  saltar.onclick = () => { if (fin) return; if (clase) return salir('vuelve'); anotar('escuela_salta', { numero: n + 1, leccion: l().id }); if (!estrena) salir('vuelve'); else if (!n) salir('nueva'); else terminar(false); };

  const PASO = 1 / TPS;
  let previo = performance.now(), acumulado = 0, primera = true, pintado = false;
  const medir = () => { camara.ancho = app.screen.width; camara.alto = app.screen.height; };
  medir(); app.renderer.on('resize', medir);
  const cuadro = (ahora: number) => {
    const seg = Math.min(0.25, Math.max(0, (ahora - previo) / 1000)); previo = ahora; // Al preguntar si se queda, la finca espera.
    const q = l(), v = lista || q.modo ? 2 : q.id === 'vende' ? 7 : 4;
    // Dónde agarra y dónde suelta, justo cuando se está hablando de eso.
    const b = q.sitio && q.sitio.w === 1 ? m.en(q.sitio.x, q.sitio.y) : null;
    vista.explicado = esBrazo(b) ? { x: b.x, y: b.y, dir: b.dir } : q.pieza === 'brazo' && q.id !== 'otro-brazo' && q.id !== 'ultimo-brazo' ? { x: q.sitio!.x, y: q.sitio!.y, dir: q.dir! } : null;
    if (!fin) acumulado += seg * v;
    while (acumulado >= PASO) { m.paso(); acumulado -= PASO; }
    if (sembrado) { const u = (ahora - sembrado) / 1000; campo.edad = Math.max(campo.edad, 1200 * Math.min(1, 0.1 + u)); if (u < 2.4) campo.matas = campo.matas.map((_, i) => Math.max(0, Math.min(1, (u - 0.7 - (i % campo.w) * 0.06) * 1.2))); else sembrado = 0; }
    if (!q.modo && !lista && ahora - desde > 3500) {
      const r = m.en(RECIBO.x, RECIBO.y);
      if (q.id === 'recogen' ? !!r && 'salida' in r && (r.salida.cereza ?? 0) >= 4 : Object.keys(m.vendido).length > 0) cumplir();
    }
    // La cámara va sola a lo que toca mirar, entre el letrero y el menú.
    const arriba = cartel.offsetHeight + 24, abajo = barra.offsetHeight + 24, libre = Math.max(120, camara.alto - arriba - abajo), z = Math.min(2.6, camara.ancho / (q.ver.w * CASILLA), libre / (q.ver.h * CASILLA)), k = primera ? 1 : 1 - Math.exp(-seg * 5);
    camara.margenArriba = arriba; camara.margenAbajo = abajo;
    camara.zoom += (z - camara.zoom) * k;
    camara.x += (q.ver.x + q.ver.w / 2 - camara.x) * k; camara.y += (q.ver.y + q.ver.h / 2 + (abajo - arriba) / 2 / camara.escala - camara.y) * k;
    camara.limitar(); primera = false;
    if (q.sitio) { const s = q.sitio, e = camara.escala; Object.assign(blanco.style, { left: `${camara.ancho / 2 + (s.x - camara.x) * e}px`, top: `${camara.alto / 2 + (s.y - camara.y) * e}px`, width: `${s.w * e}px`, height: `${s.h * e}px` }); }
    vista.dibujar(acumulado / PASO, seg * v, false);
    if (!pintado) { pintado = true; terminarCarga(); }
    requestAnimationFrame(cuadro);
  };
  pintar(); requestAnimationFrame(cuadro);
  if (import.meta.env.DEV) Object.assign(window, { escuela: { mundo: m, camara, leccion: l } });
}
