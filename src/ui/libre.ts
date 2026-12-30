import { codigoDe, leerCodigo, limpiarSemilla, REGIONES_LIBRES, SABERES, semillaAlAzar, TAMANOS_LIBRES, type MapaLibre } from '../data/libre';
import { colorMinimapa } from '../render/terreno';
import { SITIOS } from '../sim/libre';
import { Mapa, NOMBRE_ADORNO } from '../sim/mapa';

const nuevo = <K extends keyof HTMLElementTagNameMap>(que: K, clase = '', texto = '') => { const e = document.createElement(que); e.className = clase; e.textContent = texto; return e; };
export const nombreRegion = (l: MapaLibre) => REGIONES_LIBRES.find((r) => r.region === l.region)!.nombre;
/** Lo que se le cuenta a otra persona de un mapa. */
export const senasDe = (l: MapaLibre) => `${nombreRegion(l)}, ${TAMANOS_LIBRES[l.tamano].nombre.toLowerCase()}. Tecnología: ${SABERES[l.saber].nombre.toLowerCase()}${l.infinito ? ' y plata sin fin' : ''}`;
export const enlaceDe = (l: MapaLibre) => `${location.origin}${location.pathname}?mapa=${codigoDe(l)}`;

/** El mapa visto desde arriba, con sus cafetales, la casa y los sitios de la región. */
function pintar(lienzo: HTMLCanvasElement, m: Mapa) {
  lienzo.width = m.ancho; lienzo.height = m.alto;
  const g = lienzo.getContext('2d')!, img = g.createImageData(m.ancho, m.alto);
  for (let y = 0; y < m.alto; y++) for (let x = 0; x < m.ancho; x++) { const [r, v, a] = colorMinimapa(m, x, y); img.data.set([r, v, a, 255], (y * m.ancho + x) * 4); }
  g.putImageData(img, 0, 0);
  g.fillStyle = '#7a3b1d'; for (const c of m.campos) g.fillRect(c.x, c.y, c.w, c.h);
  const sitios = new Set(SITIOS[m.libre!.region].map((s) => s[0]));
  for (const a of m.adornos) if (a.tipo === 'casa' ? a === m.adornos.find((o) => o.tipo === 'casa') : sitios.has(a.tipo)) { g.fillStyle = '#fff7de'; g.fillRect(a.x - 1, a.y - 1, a.w + 2, a.h + 2); g.fillStyle = a.tipo === 'casa' ? '#c8352b' : '#f2b632'; g.fillRect(a.x, a.y, a.w, a.h); }
}

/** La pantalla para armar un mapa. `crear` devuelve por qué no se pudo, o null si ya va en camino. */
export function pantallaLibre(crear: (l: MapaLibre) => string | null, volver: () => void): HTMLElement {
  let l: MapaLibre = { region: 'vallecito', tamano: 1, saber: 0, infinito: false, semilla: semillaAlAzar() };
  const todo = nuevo('div', 'armar'), lienzo = nuevo('canvas'), dice = nuevo('p', 'trae'), filas = nuevo('div', 'filas'), falla = nuevo('p', 'falla'); lienzo.setAttribute('role', 'img'); lienzo.setAttribute('aria-label', 'Vista previa del mapa'); falla.setAttribute('role', 'status');
  const marcas: (() => void)[] = [];
  const fila = <T>(titulo: string, opciones: readonly (readonly [T, string, string?])[], lee: () => T, pone: (v: T) => void) => {
    const f = nuevo('fieldset'), caja = nuevo('div', 'opciones'), nota = nuevo('small'); f.append(nuevo('legend', '', titulo), caja, nota); f.style.setProperty('--n', String(opciones.length));
    const botones = opciones.map(([v, nombre]) => { const b = nuevo('button', '', nombre); b.type = 'button'; b.onclick = () => { pone(v); ver(); }; caja.append(b); return b; });
    marcas.push(() => { opciones.forEach(([v], i) => botones[i]!.setAttribute('aria-pressed', String(v === lee()))); nota.textContent = opciones.find(([v]) => v === lee())?.[2] ?? ''; nota.hidden = !nota.textContent; });
    filas.append(f);
  };
  fila('Región', REGIONES_LIBRES.map((r) => [r.region, r.nombre] as const), () => l.region, (region) => { l = { ...l, region }; });
  fila('Tamaño', TAMANOS_LIBRES.map((t, i) => [i as 0, t.nombre] as const), () => l.tamano, (tamano) => { l = { ...l, tamano }; });
  fila('Tecnología', SABERES.map((s, i) => [i as 0, s.nombre, s.dice] as const), () => l.saber, (saber) => { l = { ...l, saber }; });
  fila('Plata', [[false, 'Normal'], [true, 'Sin fin']] as const, () => l.infinito, (infinito) => { l = { ...l, infinito }; });
  marcas.push(() => { const n = filas.children[3]!.querySelector('small')!; n.textContent = l.infinito ? 'Construyes lo que quieras' : `Arrancas con ${SABERES[l.saber].monedas.toLocaleString('de-DE')} monedas`; n.hidden = false; });

  const f = nuevo('fieldset'), caja = nuevo('div', 'semilla'), entra = nuevo('input'), dado = nuevo('button', '', 'Otra al azar'); dado.type = 'button'; entra.type = 'text'; entra.setAttribute('aria-label', 'Semilla'); entra.autocomplete = 'off'; entra.spellcheck = false; entra.setAttribute('autocapitalize', 'characters');
  caja.append(entra, dado); f.append(nuevo('legend', '', 'Semilla'), caja, nuevo('small', '', 'La misma semilla da el mismo mapa. También puedes pegar aquí el código que te compartan.')); filas.append(f);
  entra.oninput = () => {
    // Sirve el código solo o el enlace completo.
    const c = leerCodigo(/mapa=([a-z0-9-]+)/i.exec(entra.value)?.[1] ?? entra.value);
    if (c) { l = c; return ver(); }
    // Mientras se escribe un código, el guion se deja: apenas esté completo se reconoce.
    const s = limpiarSemilla(entra.value); if (!/^[VCHS][123][123][SN]-/i.test(entra.value.trim()) && entra.value !== s) entra.value = s;
    if (s) { l = { ...l, semilla: s }; ver(false); } listo.disabled = !s;
  };
  entra.onblur = () => { entra.value = l.semilla; listo.disabled = false; };
  dado.onclick = () => { l = { ...l, semilla: semillaAlAzar() }; ver(); };

  const pie = nuevo('div', 'pie'), atras = nuevo('button', 'otro', 'Volver'), listo = nuevo('button', '', 'Crear y jugar'); atras.type = listo.type = 'button';
  atras.onclick = volver; listo.onclick = () => { falla.textContent = crear(l) ?? ''; }; pie.append(atras, listo);
  const vista = nuevo('div', 'previa'); vista.append(lienzo, dice);
  todo.append(vista, filas, falla, pie);
  let previo = '';
  const ver = (escribe = true) => {
    for (const m of marcas) m();
    if (escribe) { entra.value = l.semilla; listo.disabled = false; } falla.textContent = '';
    const clave = `${l.region}${l.tamano}${l.semilla}`; if (clave === previo) return; previo = clave;
    const m = Mapa.libre(l); pintar(lienzo, m);
    dice.replaceChildren(nuevo('strong', '', `${m.campos.length} cafetales`), document.createTextNode(SITIOS[l.region].map(([t]) => NOMBRE_ADORNO[t]).join(' · ')));
  };
  ver();
  return todo;
}
