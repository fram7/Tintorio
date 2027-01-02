import { PatioVivo } from './ui/adornos';
import { CONTESTA_MASCOTA, type Mascota } from './data/casa';
import type { Giro } from './sim/mundo';
import { conTuneles, nivelPara, type Tramo } from './trazo';
import { esTramo, esGancho, esTipoBrazo, esEmpaque, precioHasta, transporteDe, pistasDe, type Niveles, ALCANCE, alcanceDe, EDIFICIOS, type Pista, type TipoBanda, type TipoBrazo, SIEMBRA, type Filtro, type TipoEdificio, type TipoLote, type Variedad, type IdComprador, type Insumo } from './data/catalogo';
import type { Camara } from './render/camara';
import type { Fantasma, Vista } from './render/vista';
import { DX, DY, girar, type Dir } from './sim/direcciones';
import { empaca, esBanda, esBrazo, esLote, reemplaza, vaEnPar, type Boca, type Brazo, type Entidad, type Mundo, type Recibo } from './sim/mundo';
import { Suelo } from './sim/mapa';
import { subirBajarNiveles } from './sim/planos';
import type { Plano } from './sim/planos';
import { sonar } from './sonido';
import { type Herramienta, type Interfaz } from './ui/interfaz';

/** En el Mac, Control y clic es clic derecho. */
const ES_MAC = /Mac/.test(navigator.platform);

/** `wheelDelta` no es estándar, pero es lo único que separa un trackpad de una rueda. */
type Rueda = Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'> & { wheelDeltaY?: number };
/** Dos dedos en el trackpad (o un Magic Mouse), y no la rueda de un ratón, que avanza a saltos. */
export const esTrackpad = (e: Rueda) => e.deltaMode === 0 && (e.deltaX !== 0 || (e.wheelDeltaY ? e.wheelDeltaY === -3 * e.deltaY : Number.isInteger(e.deltaY) && Math.abs(e.deltaY) < 40));

/** Las mejoras de una pieza, si tiene. */
const conNivel = (n?: Niveles) => (n && Object.values(n).some((x) => x) ? { nivel: { ...n } } : {});
/** Lo que se hace arrastrando sobre la fábrica. */
export type Gesto = 'copiar' | 'mover' | 'cortar' | 'comprar' | 'subir' | 'bajar';

interface Punto { x: number; y: number }

/** Traza una ruta en L; el primer tramo sigue el eje por el que se empezó a arrastrar. */
export function rutaEnL(a: Punto, b: Punto, primeroX: boolean, dir: Dir): (Punto & { dir: Dir })[] {
  const ruta: (Punto & { dir: Dir })[] = [];
  let { x, y } = a;
  const tramo = (ejeX: boolean) => {
    while (ejeX ? x !== b.x : y !== b.y) {
      const s = Math.sign(ejeX ? b.x - x : b.y - y);
      const d = (ejeX ? (s > 0 ? 0 : 2) : s > 0 ? 1 : 3) as Dir;
      ruta.push({ x, y, dir: d });
      if (ejeX) x += s; else y += s;
    }
  };
  tramo(primeroX); tramo(!primeroX);
  ruta.push({ x, y, dir: ruta.at(-1)?.dir ?? dir });
  return ruta;
}

/** Piezas con dirección: el menú muestra hacia dónde quedarán. */
export type Dirigible = TipoBanda | TipoBrazo | 'muelle';
const esDirigible = (t: string | null | undefined): t is Dirigible => !!t && t in EDIFICIOS && !!EDIFICIOS[t as TipoEdificio].gira;
/** Piezas puestas que giran al tocarlas. Al tocar un filtro o un gancho se escoge su producto, y una boca suelta perdería su par. */
const esGirable = (t: string | undefined): t is Dirigible => esDirigible(t) && t !== 'filtro' && t !== 'muelle' && !vaEnPar(t) && !esGancho(t);
/** Al tocarlas con el ratón la ficha queda quieta, porque tiene botones. */
const seFija = (t: string | undefined) => t === 'campo' || (!!t && t in EDIFICIOS);
const llevaFiltro = (t: string | undefined) => t === 'filtro' || esGancho(t) || t === 'bodega' || esEmpaque(t);

/** Cuánto se puede correr el dedo, en píxeles, sin dejar de ser un toque. */
const TOLERANCIA = 14;
/** Zona de toque mínima de una pieza que se puede girar. */
const ZONA_TOQUE = 48;
/** Franja del borde donde el mapa avanza solo mientras se arrastra una pieza. */
const BORDE = 36;
const CREMA = 0xfff7de, AMARILLO = 0xf2b632, ROJO = 0xc8352b, AZUL = 0x1f5f9e;

const vibrar = (patron: number | number[]) => { navigator.vibrate?.(patron); };

export class Controles {
  herramienta: Herramienta = null;
  velocidad = 1;
  /** Con el modo plano se dibuja la fábrica sin gastar. */
  plano = false;
  /** Con Shift hundido se dibuja en borrador sin entrar al modo plano. */
  private get sombra() { return this.teclas.has('ShiftLeft') || this.teclas.has('ShiftRight'); }
  private get dibuja() { return this.plano || this.sombra; }
  /** Lo que se copió de una pieza, además de su tipo y su giro. */
  private copia: { tipo: TipoEdificio; filtro?: Filtro | null; exceso?: boolean; dobla?: Giro; primero?: Giro | null; aparta?: Giro | null; comprador?: IdComprador; pide?: Insumo | null; nivel?: Niveles } | null = null;
  /** Cada pieza recuerda su dirección, que es la que muestra el menú. */
  private readonly dirs: Record<Dirigible, Dir> = { banda: 0, subterraneo: 0, divisor: 0, filtro: 0, puente: 0, garrucha: 0, brazo: 0, largo: 0, gancho: 0, ganchoLargo: 0, muelle: 0 };
  private cursor: { px: number; py: number } | null = null;
  private inicio: Punto | null = null;
  private primeroX: boolean | null = null;
  private quitando = false;
  private paneo: { px: number; py: number; movido: boolean; boton: number } | null = null;
  private readonly teclas = new Set<string>();
  /** Dedos sobre el mapa y último estado del gesto de dos dedos. */
  private readonly dedos = new Map<number, { px: number; py: number }>();
  private pellizco: { px: number; py: number; distancia: number } | null = null;
  private tacto = false;
  /** Dónde empezó el toque, dónde va el dedo y si ya se corrió lo suficiente para ser arrastre. */
  private bajada: { px: number; py: number } | null = null;
  private dedo = { px: 0, py: 0 };
  private movido = false;
  /** Con el dedo, sostener una pieza puesta abre su ficha aunque se esté construyendo. */
  private sostener: ReturnType<typeof setTimeout> | null = null;
  private largoHecho = false;
  /** Cuánto sube la pieza sobre el dedo al arrastrarla, para que no la tape. */
  private alza = 0;
  /** Banda o brazo que se girará si el toque no se vuelve arrastre. */
  private girable: Punto | null = null;
  /** Lo último que se tocó sin herramienta: se muestra su información. */
  private seleccion: Punto | null = null;
  /** La persona escogió la dirección; ya no se adivina. */
  private dirManual = false;
  /** Con el dedo se construye o quita al soltar, para poder corregir o pasar a dos dedos. */
  private pendiente = false;
  private previa = 1;
  /** Pieza que se está pasando de sitio. */
  private mudando: Entidad | null = null;
  /** Herramienta de la pestaña Planos que se está usando, y desde dónde se está marcando. */
  private gesto: Gesto | null = null;
  private esquina: Punto | null = null;
  /** El pincel está comprando lo que toca. */
  private pintando = false;
  /** Piezas y borradores que se están corriendo, y la casilla desde donde se tomaron. */
  private llevando: { es: Entidad[]; planos: Plano[]; desde: Punto } | null = null;
  /** El pedazo copiado, con las casillas contadas desde el cursor. */
  private bloque: Plano[] | null = null;
  /** Con el ratón se gira con doble clic, para no girar algo por accidente. */
  private ultimoClic = { x: -1, y: -1, t: 0 };
  /** Cuándo fue el último movimiento de rueda o trackpad, y cuál de los dos era: un mismo gesto no cambia a la mitad. */
  private rueda = { hasta: 0, trackpad: false };
  interfaz!: Interfaz;
  /** Quien juega intentó algo que no se puede. */
  alFallar: (motivo: string) => void = () => {};

  private readonly patio: PatioVivo;
  constructor(lienzo: HTMLCanvasElement, private readonly mundo: Mundo, private readonly camara: Camara, private readonly vista: Vista) {
    this.patio = new PatioVivo(mundo, camara, vista, lienzo);
    lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
    lienzo.addEventListener('pointerdown', (e) => {
      lienzo.setPointerCapture(e.pointerId);
      this.usarTacto(e.pointerType !== 'mouse');
      if (e.pointerType === 'touch') {
        this.dedos.set(e.pointerId, { px: e.clientX, py: e.clientY });
        if (this.dedos.size > 1) return this.empezarPellizco();
      }
      if (this.dedos.size <= 1) { this.largoHecho = false; this.cancelarSostener(); }
      this.deriva = { x: 0, y: 0 };
      this.cursor = this.bajada = this.dedo = { px: e.clientX, py: e.clientY };
      this.movido = !this.tacto;
      this.alza = 0;
      this.girable = null;
      const boton = ES_MAC && e.button === 0 && e.ctrlKey ? 2 : e.button;
      if (boton !== 0) { this.cancelarTrazo(); this.paneo = { px: e.clientX, py: e.clientY, movido: false, boton }; return; }
      const c = this.casilla()!;
      if (this.gesto === 'comprar') { this.mundo.historial.abrir(); this.pintando = true; this.pintar(c, true); return; }
      if (this.gesto) { this.esquina = c; return; }
      this.empezarSostener(c);
      this.girable = this.buscarGirable(c);
      if (!this.herramienta || (this.girable && !this.traza)) { this.paneo = { px: e.clientX, py: e.clientY, movido: false, boton: 0 }; return; }
      if (this.tacto && !this.traza) { this.pendiente = true; return; }
      if (this.herramienta === 'demoler') { this.mundo.historial.abrir(); this.quitando = true; this.borrar(c, true); }
      else if (this.traza) { this.inicio = c; this.primeroX = null; }
      else this.poner(this.herramienta, c);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (this.tacto && e.pointerType === 'mouse') return; // El ratón vuelve a mandar al hacer clic.
      if (this.dedos.has(e.pointerId)) this.dedos.set(e.pointerId, { px: e.clientX, py: e.clientY });
      if (this.pellizco) return this.pedirPellizco();
      if (this.tacto) {
        if (!this.bajada) return;
        this.dedo = { px: e.clientX, py: e.clientY };
        const lejos = Math.hypot(e.clientX - this.bajada.px, e.clientY - this.bajada.py);
        if (!this.movido) {
          if (lejos < TOLERANCIA) return; // Un dedo nunca queda quieto del todo: sigue siendo un toque.
          this.movido = true;
          this.cancelarSostener();
          if (this.paneo) { this.paneo.px = e.clientX; this.paneo.py = e.clientY; this.paneo.movido = true; }
        }
        if (this.pendiente && this.herramienta && this.herramienta !== 'demoler') {
          const tope = Math.min(100, EDIFICIOS[this.herramienta].lado * camara.escala / 2 + 30);
          this.alza = Math.max(this.alza, Math.min(tope, (lejos - TOLERANCIA) * 1.5));
        }
      }
      const antes = this.casilla();
      this.cursor = { px: e.clientX, py: e.clientY - this.alza };
      if (this.pendiente && this.herramienta === 'demoler') {
        this.pendiente = false;
        this.mundo.historial.abrir();
        this.quitando = true;
      }
      if (this.paneo) {
        const dx = e.clientX - this.paneo.px, dy = e.clientY - this.paneo.py;
        if (!this.paneo.movido && Math.hypot(dx, dy) < 5) return;
        this.paneo.movido = true;
        camara.mover(-dx / camara.escala, -dy / camara.escala);
        if (this.seleccion) this.cerrarInfo();
        this.paneo.px = e.clientX; this.paneo.py = e.clientY;
        return;
      }
      if (this.pintando) { const ahora = this.casilla()!; for (const p of rutaEnL(antes ?? ahora, ahora, true, 0)) this.pintar(p); }
      if (this.quitando) {
        const ahora = this.casilla()!;
        for (const p of rutaEnL(antes ?? ahora, ahora, true, 0)) this.borrar(p);
      }
    });
    lienzo.addEventListener('pointerup', (e) => {
      this.dedos.delete(e.pointerId);
      if (this.pellizco) { if (!this.dedos.size) this.pellizco = null; return; }
      if (this.largoHecho) { this.largoHecho = false; this.pendiente = false; this.cancelarTrazo(); this.paneo = null; this.levantar(); return; }
      if (this.tacto && !this.bajada) return;
      if (!this.tacto) this.cursor = { px: e.clientX, py: e.clientY };
      // Arrastrar la pieza de vuelta al menú es arrepentirse.
      if (this.sobreMenu()) { this.pendiente = false; this.cancelarTrazo(); }
      if (this.pintando) { this.pintando = false; this.mundo.historial.cerrar(); this.levantar(); return; }
      if (this.esquina) { if (!this.sobreMenu() && e.button === 0) this.soltarZona(this.casilla()!); this.esquina = null; this.levantar(); return; }
      if (this.pendiente) {
        const c = this.casilla()!, h = this.herramienta;
        this.pendiente = false;
        if (h === 'demoler') { if (this.quitarEn(c)) vibrar(12); } else if (h) this.poner(h, c);
      }
      const boton = this.paneo?.boton === 2 && e.button === 0 ? 2 : e.button; // Control y clic.
      if (this.paneo?.boton === boton) {
        // Clic derecho sin arrastrar: suelta la herramienta o quita lo señalado.
        if (boton === 2 && !this.paneo.movido) {
          const c = this.casilla()!;
          if (this.herramienta || this.gesto) this.escoger(null); else if (this.mundo.en(c.x, c.y) || this.mundo.planos.en(c.x, c.y)) this.quitarEn(c);
        }
        if (boton === 0 && !this.paneo.movido) {
          // Un toque sobre una banda o un brazo lo gira, con cualquier herramienta.
          // Con el dedo, el primer toque abre la ficha y los siguientes giran.
          const g = this.girable, ya = g && this.seleccion && this.mundo.en(g.x, g.y) === this.mundo.en(this.seleccion.x, this.seleccion.y);
          if (g && (!this.tacto || this.herramienta || ya || !this.mundo.en(g.x, g.y) || this.torcido(g))) this.girarClic(g);
          if (!this.herramienta) this.seleccionar(this.girable ?? this.casilla()!);
        }
        this.paneo = null;
      }
      if (boton !== 0) return;
      if (this.quitando) { this.quitando = false; this.mundo.historial.cerrar(); }
      if (this.inicio) this.terminarTrazo();
      this.levantar();
    });
    lienzo.addEventListener('pointercancel', (e) => {
      this.dedos.delete(e.pointerId);
      if (!this.dedos.size) this.pellizco = null;
      this.soltarTodo();
      this.levantar();
    });
    lienzo.addEventListener('pointerleave', () => { if (!this.tacto && !this.paneo && !this.inicio) this.cursor = null; });
    lienzo.addEventListener('wheel', (e) => {
      e.preventDefault();
      const paso = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      // El pellizco del trackpad llega como rueda con Control.
      if (!e.ctrlKey && !e.metaKey) {
        if (e.timeStamp > this.rueda.hasta || e.deltaX) this.rueda.trackpad = esTrackpad(e);
        this.rueda.hasta = e.timeStamp + 250;
        if (this.rueda.trackpad) { this.deriva = { x: 0, y: 0 }; camara.mover(e.deltaX / camara.escala, e.deltaY / camara.escala); return; }
      }
      camara.acercar(Math.exp(-Math.max(-120, Math.min(120, paso)) * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY);
    }, { passive: false });
    // Pellizcar sobre un panel no agranda la página.
    window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
    // Safari no manda el pellizco como rueda, sino con sus propios eventos.
    let antes = 1;
    const gesto = (e: Event) => {
      e.preventDefault();
      if (this.tacto || this.dedos.size) return;
      const { scale, clientX, clientY } = e as Event & { scale: number; clientX: number; clientY: number };
      if (e.type === 'gesturechange' && e.target === lienzo) camara.acercar(scale / antes, clientX, clientY);
      antes = scale;
    };
    window.addEventListener('gesturestart', gesto, { passive: false });
    window.addEventListener('gesturechange', gesto, { passive: false });
    window.addEventListener('keydown', (e) => this.tecla(e));
    // Con Cmd oprimida el Mac no avisa cuándo se sueltan las otras teclas: la cámara seguiría sola.
    window.addEventListener('keyup', (e) => { if (e.key === 'Meta') this.teclas.clear(); else this.teclas.delete(e.code); });
    window.addEventListener('blur', () => { this.teclas.clear(); this.dedos.clear(); this.pellizco = null; this.soltarTodo(); this.levantar(); });
  }

  /** Dirección de la pieza escogida. */
  get dir(): Dir { return esDirigible(this.herramienta) ? this.dirs[this.herramienta] : 0; }
  private set dir(d: Dir) { if (esDirigible(this.herramienta)) this.dirs[this.herramienta] = d; }

  /** Un dedo levantado no señala nada. */
  private levantar() { this.cancelarSostener(); this.largoHecho = false; this.bajada = null; this.girable = null; if (this.tacto) this.cursor = null; }

  private sobreMenu() { return this.tacto && this.movido && this.interfaz.sobreBarra(this.dedo.px, this.dedo.py); }

  /** Banda o brazo que se giraría al tocar aquí. Con el dedo se perdona caer al lado. */
  private buscarGirable(c: Punto): Punto | null {
    if (this.mudando) return null;
    const h = this.herramienta;
    const dibujada = this.mundo.planos.en(c.x, c.y);
    if (h === 'demoler') return null;
    if (dibujada) return esGirable(dibujada.tipo) && (!h || h === dibujada.tipo) ? c : null;
    if (h === 'filtro') return null;
    if (h && reemplaza(h, this.mundo.en(c.x, c.y))) return null; // Se cambia una pieza por la otra.
    if (esGirable(this.mundo.en(c.x, c.y)?.tipo) || (!h && this.torcido(c))) return c; // Un gancho al revés también se arregla con un toque.
    if (!this.tacto) return null;
    // Solo se corrige el toque si en esa casilla no había nada más que hacer.
    if (h) { const o = this.origen(h, c); if (!this.impide(h, o)) return null; }
    if (this.mundo.en(c.x, c.y)) return null;
    const p = this.camara.aMundo(this.cursor!.px, this.cursor!.py);
    const margen = Math.max(6, (ZONA_TOQUE - this.camara.escala) / 2) / this.camara.escala;
    let mejor: Punto | null = null, cerca = Math.min(1, margen);
    for (let y = c.y - 1; y <= c.y + 1; y++) for (let x = c.x - 1; x <= c.x + 1; x++) {
      if (!esGirable(this.mundo.en(x, y)?.tipo)) continue;
      const d = Math.hypot(Math.max(x - p.x, 0, p.x - x - 1), Math.max(y - p.y, 0, p.y - y - 1));
      if (d <= cerca) { cerca = d; mejor = { x, y }; }
    }
    return mejor;
  }

  /** Lo que hay en una casilla: una pieza o un campo. */
  private cosaEn(c: Punto) { return this.mundo.en(c.x, c.y) ?? this.mundo.campoEn(c.x, c.y); }

  /** La casa cafetera, desde donde se maneja toda la finca. */
  private enCasa({ x, y }: Punto) { const { zona, adornos } = this.mundo.mapa, z = this.mundo.mapa.dentro(x, y) ? zona[this.mundo.mapa.indice(x, y)]! : 0; return z > 100 && adornos[z - 101]!.tipo === 'casa'; }

  /** Tocar el terreno vacío, o lo mismo otra vez, cierra la información. */
  /** Lo que llega de visita, como la moto del domicilio. Devuelve true si lo tocaron. */
  tocarVisita: (x: number, y: number) => boolean = () => false;
  private seleccionar(c: Punto) {
    if (this.cursor) { const q = this.camara.aMundo(this.cursor.px, this.cursor.py); if (this.tocarVisita(q.x, q.y)) return; }
    if (this.cursor) { const q = this.camara.aMundo(this.cursor.px, this.cursor.py), a = this.vista.animalEn(q.x, q.y); if (a) { this.vista.contestar(a); return sonar(a.tipo in CONTESTA_MASCOTA ? CONTESTA_MASCOTA[a.tipo as Mascota].suena : ({ vaca: 'muu', gallina: 'coco', pez: 'glu' } as const)[a.tipo as 'vaca' | 'gallina' | 'pez']); } }
    if (this.cursor) { const q = this.camara.aMundo(this.cursor.px, this.cursor.py), id = this.patio.en(q.x, q.y); if (id) { this.cerrarInfo(); const dice = this.patio.tocar(id, this.cursor.px); if (dice) this.interfaz.destello(dice, true); return; } }
    if (this.enCasa(c)) { this.cerrarInfo(); return this.interfaz.abrirFinca(); }
    const dibujada = !this.girable && this.mundo.planos.en(c.x, c.y);
    if (dibujada) {
      this.cerrarInfo();
      const { tipo, x, y } = dibujada, m = this.mundo, falta = m.costoDe(tipo, [dibujada])[0]! - m.monedas;
      let puesta = false;
      this.enGrupo(() => { puesta = m.planos.comprar(dibujada); });
      if (puesta) { this.vista.pulso(x, y, EDIFICIOS[tipo].lado, CREMA); if (this.tacto) vibrar(12); return; }
      const no = !m.disponible(tipo) ? 'primero hay que desbloquearla en Mejoras' : m.impedimento(tipo, x, y, true) ?? `te faltan ${falta} ${falta === 1 ? 'moneda' : 'monedas'}${m.planos.activo ? ' y se compra sola' : ''}`;
      return this.interfaz.destello(`${EDIFICIOS[tipo].nombre} en borrador: ${no}`, true);
    }
    const e = this.cosaEn(c), s = this.seleccion, antes = s && this.cosaEn(s);
    // Con ratón la información sigue al cursor: solo se fija para poder escoger el filtro.
    this.seleccion = e && (e !== antes || this.girable) && (this.tacto || seFija(e.tipo)) ? c : null;
    this.interfaz.tocado();
    this.mostrarInfo();
    this.destapar();
  }

  /** Lo que falta mover el mapa para que la ficha no tape lo que se tocó. */
  private deriva = { x: 0, y: 0 };
  private destapar() {
    this.deriva = { x: 0, y: 0 };
    const s = this.seleccion, e = s && this.cosaEn(s), r = this.tacto && e ? this.interfaz.marcoInfo() : null;
    if (!e || !r) return;
    const { camara: k } = this, [w, h] = 'w' in e ? [e.w, e.h] : [EDIFICIOS[e.tipo].lado, EDIFICIOS[e.tipo].lado];
    const x = (e.x - k.x) * k.escala + k.ancho / 2, y = (e.y - k.y) * k.escala + k.alto / 2, x2 = x + w * k.escala, y2 = y + h * k.escala;
    if (x > r.right || x2 < r.left || y > r.bottom || y2 < r.top) return;
    // A lo ancho hay sitio al lado; a lo alto, encima.
    if (k.ancho - r.right > 200) this.deriva.x = (x - r.right - 14) / k.escala; else this.deriva.y = (y2 - r.top + 14) / k.escala;
  }

  /** La información quedó fija porque se tocó esa pieza. */
  mostrarInfo() {
    const c = this.senalada();
    this.interfaz.describir(c?.x ?? -1, c?.y ?? -1, !!c && c === this.seleccion);
  }

  /** Suelta la herramienta y deja abierto el selector de producto de un filtro o un brazo. */
  private abrirFiltro(c: Punto) {
    this.escoger(null);
    this.seleccion = c;
    this.interfaz.tocado();
    this.mostrarInfo();
  }

  private get piezaFijada() {
    const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y);
    return esBanda(e) || esBrazo(e) ? e : null;
  }

  /** Cambia lo que trae la tienda abierta. */
  pedir(que: Insumo | null) {
    const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y);
    const t = e?.tipo === 'tienda' ? e : e?.tipo === 'cofermentador' ? this.interfaz.tiendaDe(e) : null;
    if (t) this.mundo.pedir(t, que);
    this.mostrarInfo();
  }

  priorizar(por: Giro | null) {
    const e = this.piezaFijada;
    if (esBanda(e)) this.enGrupo(() => this.mundo.priorizar(e, por));
    this.mostrarInfo();
  }
  apartarPor(por: Giro) {
    const e = this.piezaFijada;
    if (esBanda(e)) this.enGrupo(() => this.mundo.apartarPor(e, por));
    this.mostrarInfo();
  }

  doblar(por: Giro) {
    const e = this.piezaFijada;
    if (esBrazo(e)) { this.enGrupo(() => this.mundo.doblar(e, por)); this.vista.mostrarSentido(e); if (this.tacto) vibrar(12); }
    this.mostrarInfo();
  }

  soloExceso(si: boolean) {
    const e = this.piezaFijada;
    if (esBrazo(e)) this.enGrupo(() => this.mundo.soloExceso(e, si));
    this.mostrarInfo();
  }

  filtrar(t: Filtro | null) {
    const e = this.piezaFijada ?? (this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y));
    if (e && (esBanda(e) || esBrazo(e) || e.tipo === 'bodega' || empaca(e))) this.enGrupo(() => this.mundo.filtrar(e, t));
    this.mostrarInfo();
  }

  /** Cambia las variedades que corta el Recibo abierto. */
  recibir(r: Recibo, vs: Variedad[] | null) {
    this.enGrupo(() => this.mundo.recibeVariedades(r, vs));
    this.mostrarInfo();
  }

  fumigar() {
    const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y);
    const campo = this.seleccion && this.mundo.campoEn(this.seleccion.x, this.seleccion.y);
    if (esLote(e)) this.mundo.fumigar(e); else if (!e && campo) this.mundo.fumigar(campo);
    this.mostrarInfo();
  }

  /** Siembra, cambia o reinicia el cultivo que está abierto. */
  sembrar(v: Variedad) {
    const s = this.seleccion, e = s && this.mundo.en(s.x, s.y), campo = s && !e ? this.mundo.campoEn(s.x, s.y) : null;
    if (campo) { this.enGrupo(() => this.mundo.sembrar(campo, v)); this.vista.pulso(campo.x, campo.y, campo.w, CREMA, campo.h); }
    else if (esLote(e)) { const t = (Object.keys(SIEMBRA) as TipoLote[]).find((k) => SIEMBRA[k] === v)!; this.enGrupo(() => this.mundo.construir(t, e.x, e.y)); this.vista.pulso(e.x, e.y, 3, CREMA); }
    if (this.tacto) vibrar(10);
    this.mostrarInfo();
  }

  arrancar() { if (this.seleccion) this.quitarEn(this.seleccion); this.mostrarInfo(); }

  venderA(c: IdComprador) {
    const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y);
    if (e?.tipo === 'muelle') this.mundo.venderA(e, c);
    this.mostrarInfo();
  }

  /** Mejora la pieza que está abierta, o todas las que van igual. */
  mejorar(p: Pista, todas = false) {
    const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y);
    if (!e) return;
    const suben: Entidad[] = [];
    this.enGrupo(() => { for (const o of this.mundo.suben(e, p, todas)) if (this.mundo.mejorar(o, p)) suben.push(o); });
    if (suben.length) sonar('mejora');
    for (const o of suben) this.vista.pulso(o.x, o.y, EDIFICIOS[o.tipo].lado, AMARILLO);
    if (suben.length && this.tacto) vibrar(12);
    this.mostrarInfo();
  }

  /** Las torres y las bocas no giran como una banda: solo cambia de lado la que entrega. */
  private girarPar(e: Entidad) {
    if (!esBanda(e)) return;
    let que: ReturnType<Mundo['girarPar']> = null;
    this.enGrupo(() => { que = this.mundo.girarPar(e); });
    const lados = ['la derecha', 'abajo', 'la izquierda', 'arriba'], q = que as ReturnType<Mundo['girarPar']>;
    this.interfaz.destello(q === 'lado' ? `Entrega hacia ${lados[e.sigue ?? e.dir]}` : q === 'suelta' ? `Mira hacia ${lados[e.dir]}` : q === 'fija' ? 'Esta no gira. Para cambiar el sentido, tócala y usa «Invertir»' : 'Aquí no se puede girar: hay otra en la misma línea', q === 'lado' || q === 'suelta');
  }
  /** Voltea el sentido del cable o del túnel que está abierto en la ficha. */
  invertirFijada() {
    const s = this.seleccion, e = s && this.mundo.en(s.x, s.y); if (!e || !esBanda(e)) return;
    let bien = false; this.enGrupo(() => { bien = this.mundo.invertirPar(e); });
    if (bien) sonar('girar');
    this.interfaz.destello(bien ? 'Va al revés: acomoda las bandas de las puntas' : 'Aquí no se puede invertir: hay otra en la misma línea', bien); this.mostrarInfo();
  }
  girarFijada() { const s = this.seleccion, e = s && this.mundo.en(s.x, s.y); if (e && vaEnPar(e.tipo)) this.girarPar(e); else if (this.seleccion && e) this.girarEn(this.seleccion); this.mostrarInfo(); }

  /** Bota lo que lleva la pieza de la ficha, o toda su línea de bandas. */
  vaciarFijada(linea: boolean) {
    const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y);
    if (e && e.tipo === 'bodega') {
      const kg = e.total;
      this.enGrupo(() => this.mundo.vaciarBodega(e));
      this.interfaz.destello(kg ? `Botaste ${kg.toLocaleString('de-DE')} kg. Con deshacer vuelven` : 'Lista para guardar otra cosa', true);
      return this.mostrarInfo();
    }
    if (!e || !(esBanda(e) || esBrazo(e))) return;
    let n = 0;
    this.enGrupo(() => { for (const o of linea && esBanda(e) ? this.mundo.linea(e) : [e]) { const k = this.mundo.lleva(o).length; if (this.mundo.vaciar(o)) n += k; } });
    if (n) { this.interfaz.destello(`Botaste ${n} ${n === 1 ? 'cosa' : 'cosas'}. Con deshacer vuelven`, true); if (this.tacto) vibrar(12); }
    this.mostrarInfo();
  }

  cerrarInfo() { this.seleccion = null; this.interfaz.describir(-1, -1, false); }

  /** Casilla cuya información se muestra. */
  senalada(): Punto | null {
    const s = this.seleccion;
    if (!this.tacto && !seFija((s && this.cosaEn(s))?.tipo)) return this.casilla();
    return s && this.cosaEn(s) ? s : null;
  }

  usarTacto(si: boolean) {
    this.tacto = si;
    this.interfaz.usarTacto(si);
  }

  private soltarTodo() {
    if (this.quitando || this.pintando) this.mundo.historial.cerrar();
    this.cancelarSostener();
    this.pintando = false;
    this.paneo = null; this.quitando = false; this.pendiente = false; this.esquina = null;
    this.cancelarTrazo();
  }

  private cancelarSostener() { if (this.sostener !== null) { clearTimeout(this.sostener); this.sostener = null; } }

  /** Sostener una pieza puesta con el dedo abre su ficha sin tener que soltar antes la herramienta. */
  private empezarSostener(c: Punto) {
    this.cancelarSostener();
    if (!this.tacto || !this.herramienta || (!this.mundo.en(c.x, c.y) && !this.mundo.campoEn(c.x, c.y))) return;
    this.sostener = setTimeout(() => {
      this.sostener = null;
      if (!this.bajada || this.movido || this.pellizco) return;
      const p = this.casilla(); if (!p) return;
      if (!this.mundo.en(p.x, p.y) && !this.mundo.campoEn(p.x, p.y)) return;
      this.largoHecho = true; this.pendiente = false; this.girable = null; this.cancelarTrazo(); this.paneo = null;
      this.escoger(null);
      this.seleccion = p; this.interfaz.tocado(); this.mostrarInfo(); this.destapar();
      vibrar(12);
    }, 520);
  }

  private leerPellizco() {
    const [a, b] = [...this.dedos.values()];
    return a && b ? { px: (a.px + b.px) / 2, py: (a.py + b.py) / 2, distancia: Math.max(20, Math.hypot(a.px - b.px, a.py - b.py)) } : null;
  }

  private empezarPellizco() {
    this.soltarTodo();
    this.levantar();
    this.pellizco = this.leerPellizco();
  }

  /** Los eventos de los dos dedos llegan por separado: se juntan en un solo cuadro para saber si van juntos o pellizcan. */
  private pellizcoPendiente = false;
  private pedirPellizco() {
    if (this.pellizcoPendiente) return;
    this.pellizcoPendiente = true;
    requestAnimationFrame(() => { this.pellizcoPendiente = false; if (this.pellizco) this.moverPellizco(); });
  }

  private moverPellizco() {
    const ahora = this.leerPellizco(), antes = this.pellizco!;
    if (!ahora) return; // Queda un solo dedo: se espera a que lo levante.
    const dx = ahora.px - antes.px, dy = ahora.py - antes.py, centro = Math.hypot(dx, dy), cambio = ahora.distancia - antes.distancia, tacto = Math.abs(cambio);
    // Los dedos juntos mueven el mapa; al separarse o juntarse, acercan o alejan sin correrlo.
    if (tacto > centro * 1.15 && tacto > 0.35) this.camara.acercar(ahora.distancia / antes.distancia, ahora.px, ahora.py);
    else if (centro > 0.35) this.camara.mover(-dx / this.camara.escala, -dy / this.camara.escala);
    else { this.pellizco = ahora; return; }
    if (this.seleccion) this.cerrarInfo();
    this.pellizco = ahora;
  }

  private get traza() { if (this.mudando) return false; const h = this.herramienta; return !!h && h !== 'demoler' && !!EDIFICIOS[h].traza; }

  private enGrupo(hacer: () => void) {
    this.mundo.historial.abrir();
    hacer();
    this.mundo.historial.cerrar();
  }

  /** Primero se borra lo dibujado. En modo plano no se toca lo construido. */
  private borrar(c: Punto, campos = false) { return this.mundo.planos.quitar(c.x, c.y) || (!this.plano && this.mundo.demoler(c.x, c.y, campos)); }

  private quitarEn(c: Punto) {
    let quito = false;
    this.enGrupo(() => { quito = this.borrar(c, true); });
    return quito;
  }

  /** Un brazo mal puesto se acomoda con un solo toque o clic. */
  private torcido(c: Punto) { const e = this.mundo.en(c.x, c.y); return esBrazo(e) && !this.mundo.giradoAMano(e) && this.mundo.malPuesto(e) !== null; }
  private acomodo = 0;
  private girarClic(c: Punto) {
    // Quien le da dos veces por costumbre no lo vuelve a dañar.
    if (performance.now() - this.acomodo < 450) return;
    if (this.torcido(c)) { this.acomodo = performance.now(); return this.girarEn(c); }
    if (this.tacto) return this.girarEn(c);
    const u = this.ultimoClic, t = performance.now(), doble = u.x === c.x && u.y === c.y && t - u.t < 400;
    this.ultimoClic = { ...c, t: doble ? 0 : t };
    if (doble) this.girarEn(c);
  }

  private girarEn(c: Punto, pasos = 1) {
    const dibujada = this.mundo.planos.en(c.x, c.y);
    if (dibujada) {
      this.enGrupo(() => this.mundo.planos.rotar(c.x, c.y, pasos));
      if (esDirigible(dibujada.tipo)) this.dirs[dibujada.tipo] = girar(dibujada.dir, pasos);
      if (this.tacto) vibrar(12);
      return;
    }
    const b = this.mundo.en(c.x, c.y), bien = esBrazo(b) && !this.mundo.giradoAMano(b) ? this.mundo.malPuesto(b) : null;
    if (bien !== null) pasos = (bien - (b as Brazo).dir + 4) % 4; // De una hacia donde sirve.
    this.enGrupo(() => this.mundo.rotar(c.x, c.y, pasos));
    const e = this.mundo.en(c.x, c.y);
    if (e?.tipo === 'muelle') { this.dirs.muelle = e.dir; this.vista.pulso(e.x, e.y, 3, 0xf2b632); this.interfaz.destello(`El ${transporteDe(e).nombre} sale hacia ${['la derecha', 'abajo', 'la izquierda', 'arriba'][e.dir]}`, true); if (this.tacto) vibrar(12); return; }
    if (!esBanda(e) && !esBrazo(e)) return;
    this.dirs[e.tipo] = e.dir; // El menú muestra el lado en que quedó.
    this.vista.animarGiro(e, pasos);
    if (this.tacto) vibrar(12);
  }

  /** Tocar en el menú la pieza ya escogida la gira; las que no giran se sueltan. */
  tocarPieza(h: Exclude<Herramienta, null>) {
    if (this.herramienta !== h) return this.escoger(h);
    if (!this.tacto || !esDirigible(h)) return this.escoger(null);
    this.dir = girar(this.dir);
    this.dirManual = true;
    vibrar(8);
  }

  /** `R` gira lo que se señala; si no hay nada, la pieza que se va a poner. */
  private girarTecla(pasos: number) {
    if (this.mudando) return this.girarEn(this.mudando, pasos);
    const c = this.casilla(), t = c && (this.mundo.planos.en(c.x, c.y) ?? this.mundo.en(c.x, c.y))?.tipo;
    const par = c && !this.herramienta && !this.plano ? this.mundo.en(c.x, c.y) : null;
    if (par && vaEnPar(par.tipo)) return this.girarPar(par);
    if (c && esDirigible(t) && !vaEnPar(t) && !this.inicio && !(this.herramienta && this.herramienta !== 'demoler' && reemplaza(this.herramienta, this.mundo.en(c.x, c.y)))) return this.girarEn(c, pasos);
    this.dir = girar(c && esDirigible(this.herramienta) ? this.dirPara(this.herramienta, c) : this.dir, pasos);
    this.dirManual = true;
  }

  /** Lado en que quedaría la pieza en esa casilla: el que se escogió o el que mejor encaja con lo que hay. */
  private rumboPara(h: TipoEdificio, c: Punto): { dir: Dir; dobla?: Giro } {
    if (this.mudando && 'dir' in this.mudando) return this.mudando;
    const e = this.mundo.en(c.x, c.y);
    if (reemplaza(h, e) && e && 'dir' in e) return e;
    if (this.dirManual) return { dir: this.dir, dobla: this.copia?.tipo === h ? this.copia.dobla : 0 };
    if (esTipoBrazo(h)) return (this.dibuja ? null : this.mundo.sugerir(c.x, c.y, h)) ?? { dir: (this.dibuja ? this.mundo.planos.sugerirDir(c.x, c.y, h) : null) ?? this.dir };
    if (h === 'divisor' || h === 'filtro') for (let d = 0 as Dir; d < 4; d++) {
      const b = this.mundo.en(c.x - DX[d], c.y - DY[d]);
      if (esBanda(b) && b.dir === d) return { dir: d as Dir };
    }
    return { dir: this.dir };
  }
  private dirPara(h: TipoEdificio, c: Punto): Dir { return this.rumboPara(h, c).dir; }
  /** Lo que dobla el brazo que se pone ahí, si va en el sentido que le toca. */
  private doblaPara(h: TipoEdificio, c: Punto, dir: Dir): { dobla?: Giro } {
    const r = esTipoBrazo(h) ? this.rumboPara(h, c) : null;
    return r?.dobla && r.dir === dir ? { dobla: r.dobla } : {};
  }

  alDeshacer: () => void = () => {};
  deshacer() { this.alDeshacer(); this.soltarTodo(); this.avisarFalta(this.mundo.historial.deshacer()); }
  rehacer() { this.soltarTodo(); this.avisarFalta(this.mundo.historial.rehacer()); }
  private avisarFalta(n: number) { if (n) this.interfaz.destello(`Te faltan ${n} monedas para volver a ponerlo`); }

  private tecla(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return; // Está escribiendo el nombre de la finca.
    if (this.interfaz.enCasa && !this.interfaz.enCartel) { if (e.code === 'Escape' && !e.repeat) this.interfaz.cerrarPanel(); return; }
    if (this.interfaz.enCartel) { if (e.code === 'Escape' && !e.repeat) this.interfaz.cerrarPanel(); return; } // El juego espera.
    if ((e.metaKey || e.ctrlKey) && !e.altKey && ['z', 'y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (e.key.toLowerCase() === 'y' || e.shiftKey) this.rehacer(); else this.deshacer();
      return;
    }
    // Copiar y cortar, como en todas partes: sobre una pieza la toma, y si no, se marca un pedazo.
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && 'cx'.includes(e.key.toLowerCase()) && !String(getSelection())) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.key.toLowerCase() === 'x') this.usar('cortar'); else if (!this.copiarSenalada()) this.usar('copiar');
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '+' || e.key === '=' || e.key === '-') {
      this.camara.acercar(e.key === '-' ? 1 / 1.2 : 1.2, this.cursor?.px ?? this.camara.ancho / 2, this.cursor?.py ?? this.camara.alto / 2);
      return;
    }
    this.teclas.add(e.code);
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    if (/^[1-9]$/.test(e.key) && this.interfaz.usarUtil(Number(e.key))) return;
    const directa = e.key.toUpperCase() === 'X' ? 'demoler' : this.interfaz.porTecla(e.key);
    if (directa && directa !== 'demoler' && !this.plano && !this.mundo.disponible(directa)) return this.interfaz.ofrecer(directa);
    if (directa) return this.escoger(this.herramienta === directa ? null : directa);
    if (e.code === 'KeyP') return this.cambiarPlano();
    if (e.code === 'KeyE' || e.code === 'KeyQ') return this.interfaz.otroGrupo(e.code === 'KeyE' ? 1 : -1);
    if (e.code === 'KeyH') return this.interfaz.alternarControles();
    if (e.code === 'KeyC') return this.usar('copiar');
    if (e.code === 'KeyB') return this.usar('comprar');
    if (e.code === 'Enter') return this.comprarPlanos();
    if (e.code === 'KeyV') { const c = this.casilla(), b = c && this.mundo.en(c.x, c.y); if (b) this.mudar(b); return; }
    if (e.code === 'KeyM') return this.interfaz.alternarMejoras();
    if (e.code === 'KeyF') { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => {}); return; }
    if (e.key === '0') { const { x, y } = this.mundo.mapa.inicio; this.deriva = { x: x - this.camara.x, y: y - this.camara.y }; return; }
    if (e.code === 'Backspace' || e.code === 'Delete') {
      const c = this.casilla();
      if (c && !this.inicio && !this.sobreMenu() && (this.mundo.en(c.x, c.y) || this.mundo.planos.en(c.x, c.y))) this.quitarEn(c);
      return;
    }
    if (e.code === 'KeyR') this.girarTecla(e.shiftKey ? -1 : 1);
    else if (e.code === 'Escape') { if (this.inicio) this.cancelarTrazo(); else if (!this.interfaz.cerrarPanel()) { if (this.plano && !this.herramienta && !this.gesto) this.cambiarPlano(false); else this.escoger(null); } }
    else if (e.code === 'Space') this.ritmo(this.velocidad ? 0 : this.previa);
  }

  private copiarSenalada(): boolean {
    const c = this.casilla(), b = c && (this.mundo.planos.en(c.x, c.y) ?? this.mundo.en(c.x, c.y));
    if (b) this.copiarPieza(b);
    return !!b;
  }

  /** Copia la pieza abierta: queda en la mano, con su giro y su filtro. */
  copiar() { const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y); if (e) this.copiarPieza(e); }

  /** Toma la pieza abierta para ponerla en otro sitio. */
  mover() { const e = this.seleccion && this.mundo.en(this.seleccion.x, this.seleccion.y); if (e) this.mudar(e); }

  private mudar(e: Entidad) {
    if (esLote(e)) return;
    if (vaEnPar(e.tipo)) return this.interfaz.destello('Las bocas no se mueven: quítalas y vuelve a trazar');
    if (this.plano) this.cambiarPlano(false);
    this.escoger(e.tipo);
    this.mudando = e;
    if (this.tacto) { vibrar(10); this.interfaz.destello('Toca el nuevo sitio', true); }
  }

  /** Toma una herramienta de Planos; otra vez, la suelta. */
  usar(g: Gesto) {
    const si = this.gesto !== g;
    this.escoger(null); this.cerrarInfo();
    if (!si) return;
    if (g === 'comprar' && !this.mundo.planos.lista.length) return this.interfaz.destello('No hay borradores por comprar');
    if ((g === 'subir' || g === 'bajar') && !this.mundo.topePiezas) return this.interfaz.destello('En esta finca nada tiene niveles');
    this.gesto = g;
    this.interfaz.marcarGesto(g);
  }

  /** Compra el borrador que toca el pincel. Solo avisa lo que falta al empezar, no en cada casilla. */
  private pintar(c: Punto, avisa = false) {
    const m = this.mundo, p = m.planos.en(c.x, c.y);
    if (!p) return;
    if (m.planos.comprar(p)) { this.vista.pulso(p.x, p.y, EDIFICIOS[p.tipo].lado, CREMA); if (this.tacto) vibrar(8); }
    else if (avisa) this.interfaz.destello(this.porQueNo(p));
  }

  private porQueNo(p: Plano) {
    const m = this.mundo, n = m.costoDe(p.tipo, [p])[0]! - m.monedas;
    return !m.disponible(p.tipo) ? 'Primero desbloquéala en Mejoras' : m.impedimento(p.tipo, p.x, p.y, true) ?? `Te faltan ${n} ${n === 1 ? 'moneda' : 'monedas'}`;
  }

  /** Compra de una vez todos los borradores que alcancen. */
  comprarPlanos() {
    const { planos } = this.mundo;
    if (!planos.lista.length) return this.interfaz.destello('No hay borradores por comprar');
    this.escoger(null);
    let n = 0;
    this.enGrupo(() => { n = planos.comprarTodo(); });
    const quedan = planos.lista.length, falta = planos.costo() - this.mundo.monedas;
    if (n && this.tacto) vibrar(12);
    this.interfaz.destello(`${n ? `${n === 1 ? 'Compraste 1 pieza' : `Compraste ${n} piezas`}` : 'No alcanza para ninguna'}${quedan ? `. ${quedan === 1 ? 'Queda 1' : `Quedan ${quedan}`}${falta > 0 ? `: te faltan ${falta} monedas` : ''}` : ''}`, n > 0);
  }

  /** Que los borradores se compren solos, o que esperen. */
  alternarSolo() {
    const { planos } = this.mundo;
    planos.activo = !planos.activo;
    this.interfaz.destello(planos.activo ? 'Automático: los borradores se compran apenas alcance' : 'Los borradores esperan a que los compres', true);
  }

  private marcada(c: Punto) { const a = this.esquina ?? c; return { x: Math.min(a.x, c.x), y: Math.min(a.y, c.y), x2: Math.max(a.x, c.x), y2: Math.max(a.y, c.y) }; }
  private bloqueEn(c: Punto) { return this.bloque!.map((p) => ({ ...p, x: p.x + c.x, y: p.y + c.y })); }
  private cabe(p: Plano) {
    const { lado } = EDIFICIOS[p.tipo];
    for (let y = p.y; y < p.y + lado; y++) for (let x = p.x; x < p.x + lado; x++) if (this.mundo.en(x, y)) return false;
    return !this.mundo.impedimento(p.tipo, p.x, p.y, true);
  }

  /** Lo que se corre queda en otro lado: por qué no cabe, o null. */
  private impideLlevar(dx: number, dy: number) {
    const { es, planos } = this.llevando!, m = this.mundo;
    return m.impideMudar(es, dx, dy) ?? planos.map((p) => m.impedimento(p.tipo, p.x + dx, p.y + dy, true)).find((x) => x) ?? null;
  }

  /** Al soltar: se toma lo marcado o se pone lo que se lleva. */
  private soltarZona(c: Punto) {
    if (this.llevando) {
      const { es, planos, desde } = this.llevando, dx = c.x - desde.x, dy = c.y - desde.y, no = this.impideLlevar(dx, dy);
      if (no) { this.interfaz.destello(`No caben todas: ${no.replace(/^./, (l) => l.toLowerCase())}`); if (this.tacto) vibrar([10, 50, 10]); return; }
      this.enGrupo(() => {
        this.mundo.mudar(es, dx, dy);
        if (planos.length) this.mundo.planos.cambiar(this.mundo.planos.lista.map((p) => (planos.includes(p) ? { ...p, x: p.x + dx, y: p.y + dy } : p)));
      });
      this.llevando = null;
      if (this.tacto) vibrar(12);
      return;
    }
    if (this.bloque) {
      const caben = this.bloqueEn(c).filter((p) => this.cabe(p));
      let espera = 0;
      this.enGrupo(() => { for (const p of caben) if (this.dibuja) this.mundo.planos.poner(p); else if (!this.mundo.planos.ponerYa(p)) espera++; });
      const no = this.bloque.length - caben.length;
      if (!caben.length) { this.interfaz.destello('Aquí no cabe'); if (this.tacto) vibrar([10, 50, 10]); return; }
      if (this.tacto) vibrar(12);
      if (espera || no) this.interfaz.destello([espera && `${espera} en borrador, por comprar`, no && `${no} no ${no === 1 ? 'cupo' : 'cupieron'}`].filter(Boolean).join('. '), !no);
      return;
    }
    const z = this.marcada(c), dentro = (p: { tipo: TipoEdificio; x: number; y: number }) => { const l = EDIFICIOS[p.tipo].lado; return p.x <= z.x2 && p.y <= z.y2 && p.x + l > z.x && p.y + l > z.y; };
    const cx = Math.floor((z.x + z.x2) / 2), cy = Math.floor((z.y + z.y2) / 2);
    const es = [...this.mundo.entidades.values()].filter((e) => !esLote(e) && dentro(e)), planos = this.mundo.planos.lista.filter(dentro);
    const piezas: Plano[] = [...es, ...planos].map((e) => ({
      tipo: e.tipo, x: e.x - cx, y: e.y - cy, dir: 'dir' in e ? e.dir : 0,
      ...('boca' in e && e.boca && { boca: e.boca }), ...('sigue' in e && e.sigue != null && { sigue: e.sigue }), ...('filtro' in e && e.filtro && { filtro: e.filtro }), ...('exceso' in e && e.exceso && { exceso: true }), ...('dobla' in e && e.dobla && { dobla: e.dobla }), ...('primero' in e && e.primero != null && { primero: e.primero }), ...('aparta' in e && e.aparta && { aparta: e.aparta }),
      ...('comprador' in e && e.comprador && { comprador: e.comprador }), ...('pide' in e && e.pide !== undefined && { pide: e.pide }), ...conNivel(e.nivel),
    }));
    if (!piezas.length) return this.interfaz.destello(`Ahí no hay piezas: arrastra sobre lo que quieras ${this.gesto}`);
    if (this.gesto === 'subir' || this.gesto === 'bajar') { this.cambiarNivel(es, planos, this.gesto === 'subir'); return; }
    if (this.gesto === 'mover') { this.llevando = { es, planos, desde: { x: cx, y: cy } }; if (this.tacto) vibrar(10); return; }
    if (this.gesto === 'cortar') this.enGrupo(() => {
      for (const e of es) this.mundo.demoler(e.x, e.y);
      if (planos.length) this.mundo.planos.cambiar(this.mundo.planos.lista.filter((p) => !planos.includes(p)));
    });
    this.bloque = piezas;
    if (this.gesto === 'copiar' || this.gesto === 'cortar') this.interfaz.marcarGesto(this.gesto, true);
    if (this.tacto) { vibrar(10); this.interfaz.destello(`${piezas.length} ${piezas.length === 1 ? 'pieza' : 'piezas'} en la mano. Toca dónde ponerlas`, true); }
  }

  /** Sube o baja un nivel a las piezas y borradores marcados. Lo puesto cobra o devuelve, normalito. */
  private cambiarNivel(es: Entidad[], planos: Plano[], sube: boolean) {
    const m = this.mundo, conNivel = es.filter((e) => pistasDe(e.tipo).length), conNivelPlanos = planos.filter((p) => pistasDe(p.tipo).length);
    if (!m.topePiezas) return this.interfaz.destello('En esta finca nada tiene niveles');
    if (!conNivel.length && !conNivelPlanos.length) return this.interfaz.destello('Ahí no hay piezas que tengan nivel');
    let piezas = 0, borradores = 0, falta = false;
    this.enGrupo(() => {
      if (conNivelPlanos.length) {
        const { lista, cambiados } = subirBajarNiveles(m.planos.lista, conNivelPlanos, sube, m.topePiezas);
        if (cambiados) { m.planos.cambiar(lista); borradores += cambiados; }
      }
      for (const e of conNivel) {
        let movio = false;
        for (const pista of pistasDe(e.tipo)) {
          if (sube) {
            if ((e.nivel[pista] ?? 0) >= m.topePiezas) continue;
            if (m.mejorar(e, pista)) movio = true;
            else if (m.precioMejora(e, pista) !== null) falta = true;
          } else if (m.bajarNivel(e, pista)) movio = true;
        }
        if (movio) piezas++;
      }
    });
    const total = piezas + borradores;
    if (!total) return this.interfaz.destello(sube ? (falta ? 'No alcanza la plata para subir' : 'Ya están al tope de nivel') : 'Ya están en nivel 1');
    if (this.tacto) vibrar(12);
    this.interfaz.destello(`${sube ? 'Subieron' : 'Bajaron'} ${total} ${total === 1 ? 'pieza' : 'piezas'} de nivel${falta ? '. No alcanzó la plata para todas' : ''}`, true);
  }

  private copiarPieza(b: Entidad | Plano) {
    if (!this.plano && !this.mundo.disponible(b.tipo)) return;
    if (esDirigible(b.tipo) && 'dir' in b) this.dirs[b.tipo] = b.dir;
    this.escoger(esLote(b as Entidad) ? 'lote' : b.tipo);
    this.dirManual = 'dir' in b;
    this.copia = { tipo: b.tipo, filtro: 'filtro' in b ? b.filtro : null, exceso: 'exceso' in b && !!b.exceso, ...('dobla' in b && b.dobla && { dobla: b.dobla }), primero: 'primero' in b ? b.primero : null, aparta: 'aparta' in b ? b.aparta : null, comprador: 'comprador' in b ? b.comprador : undefined, pide: 'pide' in b ? b.pide : undefined, ...(!esLote(b as Entidad) && conNivel(b.nivel)) };
    const n = this.copia.nivel, cuesta = this.mundo.precioDe(b.tipo) + precioHasta(b.tipo, n);
    if (n) this.interfaz.copiado = `${EDIFICIOS[b.tipo].nombre} con sus mejoras: ${cuesta} ${cuesta === 1 ? 'moneda' : 'monedas'}${EDIFICIOS[b.tipo].traza ? ' por casilla' : ''}`;
    if (this.tacto) { vibrar(10); this.interfaz.destello(`Copiado: ${EDIFICIOS[b.tipo].nombre}. Toca dónde ponerlo`, true); }
  }

  cambiarPlano(si = !this.plano) {
    this.plano = si;
    if (!si && this.herramienta && this.herramienta !== 'demoler' && !this.mundo.disponible(this.herramienta)) this.escoger(null);
    this.cancelarTrazo(); this.cerrarInfo();
    this.interfaz.marcarPlano(si);
  }

  borrarPlano() { this.soltarTodo(); this.enGrupo(() => this.mundo.planos.cambiar([])); }

  /** Por qué no cabe ahí. Que falte plata no lo impide: queda en borrador. */
  private impide(h: TipoEdificio, c: Punto) {
    if (h === 'puente' && !this.dibuja && !this.mudando && !this.mundo.disponible(h)) return 'Para cruzar el agua, desbloquea el Puente en Mejoras';
    return this.mudando ? this.mundo.impideMudar([this.mudando], c.x - this.mudando.x, c.y - this.mudando.y) : this.mundo.impedimento(h, c.x, c.y, true);
  }
  /** Al trazar una banda, sobre el agua va un puente; y al trazar un puente, en tierra y en el camino va banda. */
  private tipoEn(h: TipoEdificio, p: Punto & { boca?: Boca }, largo: number): TipoEdificio {
    if (p.boca && (h === 'banda' || h === 'puente')) return 'subterraneo'; // Pasa por debajo de lo que encontró.
    if (largo < 2 || this.mudando || (h !== 'banda' && h !== 'puente') || !this.mundo.mapa.dentro(p.x, p.y)) return h;
    const s = this.mundo.mapa.suelo[this.mundo.mapa.indice(p.x, p.y)], moja = s === Suelo.Agua;
    return moja ? (esBanda(this.mundo.en(p.x, p.y)) ? h : 'puente') : h === 'puente' ? 'banda' : h;
  }
  /** Lo que va costando un trazo, casilla por casilla. */
  private costosDe(h: TipoEdificio, ruta: readonly Punto[]): number[] {
    const tipos = ruta.map((p) => this.tipoEn(h, p, ruta.length)), va = new Map<TipoEdificio, number>(), n = new Map<TipoEdificio, number>();
    const suyos = new Map([...new Set(tipos)].map((t) => [t, this.mundo.costoDe(t, this.conCopia(t, ruta.filter((_, i) => tipos[i] === t)))]));
    return tipos.map((t) => { const k = n.get(t) ?? 0; n.set(t, k + 1); va.set(t, suyos.get(t)![k]!); return [...va.values()].reduce((a, b) => a + b, 0); });
  }
  /** Por qué una pareja no llega de una punta a la otra, o null. */
  private noLlega(h: TipoEdificio, ruta: readonly Tramo[]) {
    const [a, b] = ruta;
    if (h === 'garrucha' && a && b && a.boca === 'entra' && this.torreEn(a)?.boca === 'sale') return 'Por ese lado ya llega el cable: síguelo hacia otro';
    if (h === 'garrucha') return null; // El cable pasa por encima de todo, y las torres de más se ponen solas.
    return vaEnPar(h) && a && b ? this.mundo.noCruza(h, a.x, a.y, a.dir, Math.abs(b.x - a.x) + Math.abs(b.y - a.y)) : null;
  }
  /** Las mejoras con las que se pone: las de lo copiado, o las escogidas en el menú. Lo que sale solo al trazar una banda va a la par con ella. */
  private conQue(tipo: TipoEdificio): Niveles | undefined {
    const h = this.herramienta, de = h && h !== 'demoler' && h !== tipo && esTramo(h) && esTramo(tipo) ? h : tipo;
    const n = this.copia?.tipo === de ? this.copia.nivel : this.mundo.naceCon(de);
    return n && Object.keys(n).length ? n : undefined;
  }
  /** Los mismos puntos con sus mejoras, para sacar el precio. */
  private conCopia<T extends Punto>(tipo: TipoEdificio, puntos: readonly T[]) { const n = this.conQue(tipo); return n ? puntos.map((p) => ({ ...p, nivel: this.masAlto(n, (p as { nivel?: Niveles }).nivel) })) : puntos; }
  private masAlto(a: Niveles = {}, b: Niveles = {}): Niveles { return b.paso ? { ...a, paso: Math.max(a.paso ?? 0, b.paso) } : a; }
  /** Construye o dibuja la pieza, con lo que se haya copiado. Devuelve false si quedó esperando plata. */
  private colocar(tipo: TipoEdificio, p: Punto, dir: Dir, boca?: Boca, esperar = false, sigue?: Dir | null, propio?: Niveles): boolean {
    const { filtro, exceso, primero, aparta, comprador, pide } = this.copia?.tipo === tipo ? this.copia : {}, nivel = this.conQue(tipo);
    const pieza: Plano = { tipo, x: p.x, y: p.y, dir, ...(boca && { boca }), ...(sigue != null && { sigue }), ...(filtro && { filtro }), ...(exceso && { exceso }), ...this.doblaPara(tipo, p, dir), ...(primero != null && { primero }), ...(aparta && { aparta }), ...(comprador && { comprador }), ...(pide !== undefined && { pide }), ...conNivel(this.masAlto(nivel, propio)) };
    if (!this.dibuja) {
      const si = this.mundo.planos.ponerYa(pieza, esperar);
      // Quien puso el brazo antes que la máquina no tiene que devolverse a girarlo. Lo copiado queda tal cual.
      if (si && !this.copia && !esTipoBrazo(tipo)) for (const b of this.mundo.acomodarBrazos(p.x, p.y, EDIFICIOS[tipo].lado)) { this.vista.mostrarSentido(b); this.vista.pulso(b.x, b.y, 1, AMARILLO); }
      return si;
    }
    this.mundo.planos.poner(pieza);
    return true;
  }

  private avisarEspera(n: number) {
    if (!n) return;
    const falta = this.mundo.planos.costo() - this.mundo.monedas;
    this.interfaz.destello(`${n === 1 ? 'Queda' : `${n} quedan`} en borrador: ${this.mundo.planos.activo ? `se ${n === 1 ? 'compra' : 'compran'} al juntar` : 'te faltan'} ${Math.max(1, falta)}${this.mundo.planos.activo ? ' más' : '. Cómpralo después en Planos'}`, true);
  }

  escoger(h: Herramienta) {
    this.cancelarTrazo();
    this.herramienta = h;
    this.copia = null; this.mudando = null; this.bloque = null; this.esquina = null;
    this.llevando = null; this.gesto = null;
    this.interfaz.marcarGesto(null);
    this.dirManual = false;
    this.seleccion = null;
    if (this.tacto) this.cursor = null;
    this.interfaz.marcarHerramienta(h);
  }

  ritmo(v: number) {
    if (v) this.previa = v;
    this.velocidad = v;
    this.interfaz.marcarVelocidad(v);
  }

  private cancelarTrazo() { this.inicio = null; this.primeroX = null; }

  casilla(): Punto | null {
    if (!this.cursor) return null;
    const p = this.camara.aMundo(this.cursor.px, this.cursor.py);
    return { x: Math.floor(p.x), y: Math.floor(p.y) };
  }

  /** El cursor señala el centro del edificio. */
  private origen(tipo: TipoEdificio, c: Punto): Punto {
    // Al resembrar, la mata nueva cae justo sobre el lote que se señala.
    const e = this.mundo.en(c.x, c.y);
    if (tipo in SIEMBRA && esLote(e)) return { x: e.x, y: e.y };
    const d = Math.floor((EDIFICIOS[tipo].lado - 1) / 2), o = { x: c.x - d, y: c.y - d };
    // En la primera línea, lo que se toca donde brilla cae justo ahí. Si al lado no cabe, también.
    const q = this.mudando ? null : this.interfaz?.iman, s = q?.tipo === tipo ? q.sitio : undefined, m = s?.lado === 1 ? 1 : 0;
    if (s && c.x >= s.x - m && c.x < s.x + s.lado + m && c.y >= s.y - m && c.y < s.y + s.lado + m && (!m || this.mundo.impedimento(tipo, o.x, o.y))) return { x: s.x, y: s.y };
    return o;
  }

  private poner(tipo: TipoEdificio, c: Punto) {
    const o = this.origen(tipo, c);
    if (llevaFiltro(tipo) && this.mundo.en(c.x, c.y)?.tipo === tipo) return this.abrirFiltro(c);
    const dir = this.dirPara(tipo, c);
    const motivo = this.impide(tipo, o);
    if (motivo) return this.rechazar(motivo, o, EDIFICIOS[tipo].lado);
    if (this.mudando) {
      const e = this.mudando;
      this.enGrupo(() => this.mundo.mudar([e], o.x - e.x, o.y - e.y));
      this.escoger(null);
      return this.confirmar(o, EDIFICIOS[tipo].lado);
    }
    let puesta = true;
    this.enGrupo(() => { puesta = this.colocar(tipo, o, dir); });
    if (!puesta) this.avisarEspera(1);
    if (esDirigible(tipo)) this.dirs[tipo] = dir;
    const e = this.mundo.en(o.x, o.y);
    if (esBrazo(e)) { if (this.dirManual || this.copia) this.mundo.marcarAMano(e); this.vista.mostrarSentido(e); }
    this.confirmar(o, EDIFICIOS[tipo].lado);
    // Con el dedo, una pieza suelta no deja el menú abierto para poner otra: se suelta y queda puesta.
    // Un toque más a la pieza abre su ficha. Las trazas sí siguen para trazar más.
    if (this.tacto && !EDIFICIOS[tipo].traza && !this.dibuja) {
      this.escoger(null);
      return;
    }
    if (!puesta) return;
    if ((tipo === 'filtro' && !this.dibuja && !this.copia?.filtro) || (tipo === 'tienda' && !this.dibuja && !this.copia)) this.abrirFiltro(c);
  }

  /** Con el dedo ya no queda fantasma que explique lo que pasó: se avisa al soltar. */
  private rechazar(motivo: string, c: Punto, lado: number) {
    this.alFallar(motivo);
    // Con el ratón, el motivo ya se ve al pasar; el del puente se dice siempre, porque deja la línea cortada.
    if (!this.tacto) { if (motivo.includes('Puente')) this.interfaz.destello(motivo); return; }
    this.interfaz.destello(motivo);
    this.vista.pulso(c.x, c.y, lado, ROJO);
    vibrar([10, 50, 10]);
  }

  private confirmar(c: Punto, lado: number) {
    if (!this.tacto) return;
    this.vista.pulso(c.x, c.y, lado, CREMA);
    vibrar(10);
  }

  private rutaActual(): Tramo[] {
    const c = this.casilla(), h = this.herramienta as TipoEdificio;
    if (!this.inicio || !c) return [];
    const dx = Math.abs(c.x - this.inicio.x), dy = Math.abs(c.y - this.inicio.y);
    if (dx + dy === 0) this.primeroX = null;
    else if (this.primeroX === null) this.primeroX = dx >= dy;
    if (dx + dy === 0) return [{ ...c, dir: this.dirPara(h, c) }];
    if (vaEnPar(h)) return this.rutaEnPar(h, this.inicio, c);
    const ruta = rutaEnL(this.inicio, c, this.primeroX ?? true, this.dir);
    return (h === 'banda' || h === 'puente') && this.mundo.disponible('subterraneo') ? conTuneles(this.mundo, ruta) : ruta;
  }

  /** Dos bocas en línea recta, hasta donde alcance. */
  private rutaEnPar(tipo: TipoEdificio, a: Punto, b: Punto): Tramo[] {
    if (tipo === 'garrucha') return this.rutaGarrucha(a, b);
    const x = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y), va = x ? b.x - a.x : b.y - a.y;
    const dir = (x ? (va > 0 ? 0 : 2) : va > 0 ? 1 : 3) as Dir, k = Math.min(alcanceDe(tipo, { paso: Math.min(2, this.mundo.topePiezas) }), Math.abs(va)), nivel = nivelPara(k, 2), n = nivel?.paso ? { nivel } : {};
    return [{ x: a.x, y: a.y, dir, boca: 'entra', ...n }, { x: a.x + DX[dir] * k, y: a.y + DY[dir] * k, dir, boca: 'sale', ...n }];
  }

  /** La torre de garrucha que hay ahí, puesta o en borrador. */
  private torreEn(p: Punto) { const e = this.mundo.en(p.x, p.y) ?? this.mundo.planos.en(p.x, p.y); return e?.tipo === 'garrucha' ? e : null; }

  /** De torre en torre. En diagonal pone una torre en la esquina, y desde una torre puesta sigue el cable. */
  private rutaGarrucha(a: Punto, b: Punto): Tramo[] {
    const dx = b.x - a.x, dy = b.y - a.y, tope = ALCANCE.garrucha!, fin = { x: b.x, y: b.y }, hacia = (p: Punto, q: Punto) => (q.x !== p.x ? (q.x > p.x ? 0 : 2) : q.y > p.y ? 1 : 3) as Dir;
    /** Si el cable no llega de una vez, pone torres por el camino: lo más lejos que se pueda y donde haya suelo firme. */
    const conTorres = (esquinas: Punto[]) => esquinas.flatMap((q, i) => {
      if (!i) return [q];
      const salen: Punto[] = [], d = hacia(esquinas[i - 1]!, q);
      for (let p = esquinas[i - 1]!; ;) {
        const falta = Math.abs(q.x - p.x) + Math.abs(q.y - p.y), en = (k: number) => ({ x: p.x + DX[d] * k, y: p.y + DY[d] * k });
        if (falta <= tope) return [...salen, q];
        let k = tope;
        while (k > 1 && this.impide('garrucha', en(k))) k--;
        p = en(k > 1 ? k : tope); salen.push(p);
      }
    });
    const armar = (esquinas: Punto[]): Tramo[] => conTorres(esquinas).map((p, i, puntos) => {
      const t = this.torreEn(p), llega = i ? hacia(puntos[i - 1]!, p) : null, sale = puntos[i + 1] ? hacia(p, puntos[i + 1]!) : null;
      if (llega === null) return t?.boca === 'sale' && sale !== girar(t.dir, 2) ? { x: p.x, y: p.y, dir: t.dir, boca: 'sale', sigue: sale } : { x: p.x, y: p.y, dir: sale!, boca: 'entra' };
      // Al llegar a una torre de la que ya sale un cable, las dos líneas quedan unidas.
      const sigue = sale ?? (t?.boca === 'entra' ? t.dir : t?.sigue ?? null);
      return { x: p.x, y: p.y, dir: llega, boca: 'sale', sigue: sigue === girar(llega, 2) ? null : sigue };
    });
    // Un temblor de la mano no cuenta como diagonal.
    if (Math.min(Math.abs(dx), Math.abs(dy)) < 3) return armar([a, Math.abs(dx) >= Math.abs(dy) ? { x: fin.x, y: a.y } : { x: a.x, y: fin.y }]);
    const porX = armar([a, { x: fin.x, y: a.y }, fin]), porY = armar([a, { x: a.x, y: fin.y }, fin]), sirve = (r: Tramo[]) => !this.noLlega('garrucha', r) && !r.slice(1).some((p) => this.impide('garrucha', p));
    const [una, otra] = this.primeroX ?? true ? [porX, porY] : [porY, porX];
    return !sirve(una) && sirve(otra) ? otra : una;
  }

  private terminarTrazo() {
    const ruta = this.rutaActual(), tipo = this.herramienta as TipoEdificio;
    if (ruta.length === 1 && this.girable) { this.girarClic(this.girable); this.cancelarTrazo(); return; }
    let motivo: string | null = null, falla: Punto | null = null;
    this.mundo.historial.abrir();
    // Una boca sin la otra no sirve: o caben las dos o no se pone ninguna.
    const corte = this.noLlega(tipo, ruta), media = vaEnPar(tipo) && (!!corte || ruta.some((p) => this.impide(tipo, p)));
    const juntas = vaEnPar(tipo) && !this.dibuja && this.mundo.costoDe(tipo, this.conCopia(tipo, ruta)).at(-1)! > this.mundo.monedas;
    let espera = 0, sinPar = false;
    ruta.forEach((p, i) => {
      const e = this.mundo.en(p.x, p.y), tipo = this.tipoEn(this.herramienta as TipoEdificio, p, ruta.length);
      if (ruta.length > 1 && (tipo === 'banda' || tipo === 'puente') && esBanda(e)) {
        // Trazar por encima no borra divisores, filtros ni subterráneas.
        if (e.tipo !== 'banda') return;
        // Al terminar sobre otra banda, se une a ella sin girarla.
        if (i === ruta.length - 1 && !(e.tipo !== tipo && e.dir === p.dir)) return;
      }
      // Las bocas que se ponen solas también van juntas: o alcanza para las dos o esperan las dos.
      if (!corte && !vaEnPar(this.herramienta as TipoEdificio) && p.boca === 'entra') sinPar = !this.dibuja && this.mundo.costoDe(tipo, this.conCopia(tipo, [p, ruta[i + 1]!])).at(-1)! > this.mundo.monedas;
      const no = this.impide(tipo, p) ?? corte;
      if (no) { if (motivo && media) motivo = no; motivo ??= no; falla ??= p; } else if (media) falla ??= p; else if (!this.colocar(tipo, p, p.dir, p.boca, juntas || (!!p.boca && sinPar), p.sigue, p.nivel)) espera++;
    });
    this.mundo.historial.cerrar();
    this.avisarEspera(espera);
    if (ruta.length > 1) this.dir = ruta.at(-1)!.dir;
    if (motivo && falla) this.rechazar(motivo, falla, 1); else if (ruta.length) this.confirmar(ruta.at(-1)!, 1);
    this.cancelarTrazo();
  }

  cuadro(segundos: number) {
    const v = (this.teclas.has('ShiftLeft') ? 34 : 17) * segundos / Math.sqrt(this.camara.zoom);
    const t = (...c: string[]) => (c.some((k) => this.teclas.has(k)) ? 1 : 0);
    const dx = t('KeyD', 'ArrowRight') - t('KeyA', 'ArrowLeft'), dy = t('KeyS', 'ArrowDown') - t('KeyW', 'ArrowUp');
    if (dx || dy) this.camara.mover(dx * v, dy * v);

    this.avanzarEnBorde(segundos);
    if (this.deriva.x || this.deriva.y) {
      const { x, y } = this.deriva, parte = Math.hypot(x, y) < 0.02 ? 1 : Math.min(1, segundos * 12);
      this.camara.mover(x * parte, y * parte);
      this.deriva = { x: x * (1 - parte), y: y * (1 - parte) };
    }

    if (this.mudando && this.mundo.entidades.get(this.mudando.id) !== this.mudando) this.escoger(null); // Se deshizo mientras tanto.
    const c = this.sobreMenu() ? null : this.casilla(), h = this.herramienta;
    // Mientras el dedo no se mueva, el toque va a girar: no se muestra una pieza encima.
    const porGirar = this.tacto && this.bajada && !this.movido ? this.girable : null;
    let error: string | null = null, sugerencia: string | null = null;
    const fantasmas: Fantasma[] = [];
    if (c && h && h !== 'demoler' && !porGirar) {
      const lista: Tramo[] = this.inicio ? this.rutaActual() : [{ ...this.origen(h, c), dir: this.dirPara(h, c) }];
      const corte = this.noLlega(h, lista), costos = this.costosDe(h, lista), plata = this.dibuja || this.mudando ? Infinity : this.mundo.monedas;
      for (const [i, p] of lista.entries()) {
        const puesta = this.mundo.en(c.x, c.y);
        if (!this.mudando && llevaFiltro(h) && puesta?.tipo === h) { sugerencia = h === 'bodega' ? 'Toca para escoger qué guarda' : esEmpaque(h) ? 'Toca para escoger qué empaca' : 'Toca para escoger qué lleva'; continue; }
        const girable = !this.mudando && !this.inicio && !this.tacto && !reemplaza(h, puesta) && esGirable(puesta?.tipo);
        if (girable) { sugerencia = 'Doble clic para girar'; continue; }
        const tipo = this.tipoEn(h, p, lista.length), motivo = this.impide(tipo, p) ?? corte, espera = (costos[i] ?? 0) > plata;
        error ??= motivo;
        // La vista previa ya muestra si la boca será entrada o salida, como quedará al ponerla.
        const boca = p.boca ?? (vaEnPar(tipo) && !this.mudando ? this.mundo.bocaPara(tipo, p.x, p.y, p.dir) : undefined);
        fantasmas.push({ tipo, ...p, ...(boca && { boca }), ...conNivel(this.mudando ? this.mudando.nivel : this.masAlto(this.conQue(tipo), (p as Tramo).nivel ?? undefined)), ...this.doblaPara(tipo, p, p.dir), valido: !motivo, plano: (this.dibuja && !this.mudando) || (espera && !motivo) });
        if (espera && !motivo) sugerencia = lista.length === 1 ? `Te faltan ${costos[i]! - plata}: queda en borrador` : `Te alcanza para ${costos.filter((n) => n <= plata).length} de ${lista.length}; el resto queda en borrador`;
        else if (this.mudando && !motivo) sugerencia = this.tacto ? 'Suelta en el nuevo sitio' : 'Clic en el nuevo sitio. Esc para dejarla';
        else if (this.sombra && !this.plano && !motivo && lista.length === 1) sugerencia = 'Con Shift queda en borrador, sin gastar';
      }
      if (error) sugerencia = null;
    }
    if (this.inicio && fantasmas.length > 1 && !error && !sugerencia && h && h !== 'demoler') { const n = this.costosDe(h, fantasmas).at(-1)!; sugerencia = `${(h === 'banda' || h === 'puente') && fantasmas.some((f) => f.boca) ? 'Pasa por debajo' : `${fantasmas.length} ${h === 'garrucha' ? 'torres' : 'casillas'}`}: ${n > 0 ? `${n} ${n === 1 ? 'moneda' : 'monedas'}` : n ? `te devuelve ${-n}` : 'gratis'}`; }
    if (c && this.bloque && (!this.tacto || this.esquina)) for (const p of this.bloqueEn(c)) fantasmas.push({ ...p, valido: this.cabe(p), plano: true });
    if (this.llevando?.es.some((e) => this.mundo.entidades.get(e.id) !== e)) this.llevando = null; // Se deshizo mientras tanto.
    if (c && this.llevando && (!this.tacto || this.esquina)) {
      const { es, planos, desde } = this.llevando, dx = c.x - desde.x, dy = c.y - desde.y, valido = !this.impideLlevar(dx, dy);
      for (const e of es) fantasmas.push({ tipo: e.tipo, x: e.x + dx, y: e.y + dy, dir: 'dir' in e ? e.dir : 0, valido, ...('dobla' in e && e.dobla && { dobla: e.dobla }), ...('boca' in e && e.boca && { boca: e.boca }), ...('sigue' in e && e.sigue != null && { sigue: e.sigue }) });
      for (const p of planos) fantasmas.push({ ...p, x: p.x + dx, y: p.y + dy, valido, plano: true });
    }
    if (this.gesto) sugerencia = this.ayudaGesto(c);
    this.vista.mostrarPlanos();
    this.vista.mostrarFantasmas(fantasmas);
    this.vista.guiar(this.tacto && this.movido && h && fantasmas.length ? c : null);
    const adivina = esTipoBrazo(h) && !this.dirManual;
    this.interfaz.mostrarDir(esDirigible(h) && c && !this.inicio && !sugerencia ? { ...this.dirs, [h]: this.dirPara(h, c) } : this.dirs, adivina ? h : null);
    this.interfaz.avisar(h, error, sugerencia);
    this.interfaz.marcarHistorial();

    if (this.gesto || this.mudando) {
      const libre = this.gesto && !this.bloque && !this.llevando, e = this.mudando, p = this.gesto === 'comprar' && c ? this.mundo.planos.en(c.x, c.y) : null;
      const caja = this.llevando && [...this.llevando.es, ...this.llevando.planos].map((o) => ({ x: o.x, y: o.y, x2: o.x + EDIFICIOS[o.tipo].lado - 1, y2: o.y + EDIFICIOS[o.tipo].lado - 1 })).reduce((a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2) }));
      const z = caja ?? (p ? { x: p.x, y: p.y, x2: p.x + EDIFICIOS[p.tipo].lado - 1, y2: p.y + EDIFICIOS[p.tipo].lado - 1 } : libre && this.gesto !== 'comprar' && c && (!this.tacto || this.esquina) ? this.marcada(c) : null);
      if (e) this.vista.marcar(e.x, e.y, EDIFICIOS[e.tipo].lado, AMARILLO);
      else if (z) this.vista.marcar(z.x, z.y, z.x2 - z.x + 1, this.gesto === 'cortar' ? ROJO : this.gesto === 'bajar' ? AZUL : AMARILLO, z.y2 - z.y + 1);
      else this.vista.marcar(0, 0, 0, null);
      this.vista.verSentidos = false; this.vista.senalado = null;
      return;
    }
    const m = porGirar ?? (this.tacto && !h && !(c && !this.movido) ? this.senalada() : c);
    const marcable = m && this.mundo.mapa.dentro(m.x, m.y) && (!h || h === 'demoler' || porGirar);
    const e = marcable ? this.mundo.en(m.x, m.y) : null;
    const campo = marcable && !e ? this.mundo.campoEn(m.x, m.y) : null;
    if (campo) this.vista.marcar(campo.x, campo.y, campo.w, h === 'demoler' ? ROJO : AMARILLO, campo.h);
    else if (marcable) this.vista.marcar(e?.x ?? m.x, e?.y ?? m.y, e ? EDIFICIOS[e.tipo].lado : 1, h === 'demoler' ? ROJO : e ? AMARILLO : CREMA);
    else this.vista.marcar(0, 0, 0, null);
    this.vista.verSentidos = esDirigible(h) && h !== 'muelle';
    this.vista.senalado = e;
  }

  private ayudaGesto(c: Punto | null): string {
    const g = this.gesto!, clic = this.tacto ? 'Toca' : 'Clic';
    if (g === 'comprar') {
      const p = c && this.mundo.planos.en(c.x, c.y);
      if (!this.mundo.planos.lista.length) return 'Ya no quedan borradores';
      if (!p) return `${clic} o arrastra sobre los borradores para comprarlos`;
      const n = this.mundo.costoDe(p.tipo, [p])[0]!;
      return this.mundo.disponible(p.tipo) && !this.mundo.impedimento(p.tipo, p.x, p.y, false, p) ? `${EDIFICIOS[p.tipo].nombre}: ${n ? `${n} ${n === 1 ? 'moneda' : 'monedas'}` : 'gratis'}` : `${EDIFICIOS[p.tipo].nombre}: ${this.porQueNo(p).replace(/^./, (l) => l.toLowerCase())}`;
    }
    if (this.llevando) {
      const { desde } = this.llevando, no = c && (!this.tacto || this.esquina) && this.impideLlevar(c.x - desde.x, c.y - desde.y);
      return no ? `No caben todas: ${no.replace(/^./, (l) => l.toLowerCase())}` : `${clic} en el nuevo sitio`;
    }
    if (this.bloque) { const n = c ? this.mundo.planos.costo(this.bloqueEn(c)) : 0; return `${clic} donde las quieras${n > 0 ? `: cuestan ${n}` : ', las veces que quieras'}`; }
    if (g === 'subir' || g === 'bajar') return `Arrastra sobre piezas o borradores para ${g}les un nivel${g === 'bajar' ? ': a las puestas les devuelve la plata' : ''}`;
    return `Arrastra sobre lo que quieras ${g}${g === 'cortar' ? ': se quita, te devuelve la plata y queda en la mano' : ''}`;
  }

  /** Al arrastrar una pieza hasta el borde de la pantalla, el mapa sigue avanzando. */
  private avanzarEnBorde(segundos: number) {
    if (!this.tacto || !this.movido || !this.bajada || !(this.inicio || this.pendiente) || this.sobreMenu()) return;
    const { dedo: d, bajada: b, camara: c } = this;
    // Solo cuenta si el dedo va hacia ese borde, no si salió de él.
    const empuje = (va: number, sale: number) => (va < BORDE && sale - va > 20 ? 1 - Math.max(0, va) / BORDE : 0);
    const abajo = c.alto - c.margenAbajo;
    const dx = empuje(c.ancho - d.px, c.ancho - b.px) - empuje(d.px, b.px);
    const dy = empuje(abajo - d.py, abajo - b.py) - empuje(d.py, b.py);
    if (dx || dy) c.mover(dx * segundos * 380 / c.escala, dy * segundos * 380 / c.escala);
  }
}
