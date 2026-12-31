import { CanvasSource, Texture, ColorMatrixFilter, Application, Container, Graphics, Sprite, Text } from 'pixi.js';
import { esEmpaque, esGancho, esLargo, esTipoBrazo, POZO, BRAZO, giroDe, EDIFICIOS, LOTE, MATA, MUELLE, ticksPedido, valorDe, type Niveles, ROYA, SIEMBRA, VARIEDADES, VELOCIDAD, esTramo, suma, type TipoEdificio } from '../data/catalogo';
import { DX, DY, girar, type Dir } from '../sim/direcciones';
import { azar, Suelo, type Adorno } from '../sim/mapa';
import { cupoRecibo, camposCerca, lotesCerca, type Campo } from '../sim/campos';
import { llenadoDe, type Nivel } from '../sim/llenado';
import { entregaDe, type Giro, empaca, LARGO, SEPARACION, type Banda, type Boca, type Brazo, esBanda, esBrazo, esLote, esMaquina, type Entidad, type Estado, type Lote, type Muelle, type Mundo } from '../sim/mundo';
import { Atlas, CASILLA, CUADROS_BANDA, RES, type FormaBanda } from './atlas';
import type { Camara } from './camara';
import { camino } from './camino';
import { alturaCasa, casaEnMapa, chimenea } from './casona';
import { CONTESTA_MASCOTA, esMascota, MASCOTAS, type IdPuesto, type Mascota } from '../data/casa';
import { farolApagado } from '../ui/adornos';
import { DISENOS, caraDe } from './maquinas';
import { Tiras } from './tiras';
import type { Movil, Pose } from './maquinas/trazos';
import { Paseo, type Punto } from './paseo';
import { adornosDe, baseDe, carroDe, nivelCara, sitioDe, tamanoDe } from './caras';
import { crearTerreno } from './terreno';

const ESCALA = CASILLA / RES;
const ESCALA_OBJETO = ESCALA * 0.86;
const VERDE = 0x7fc35a, AMBAR = 0xf2b632, ROJO = 0xe5402f, AZUL = 0x69c0e4;
/** El letrero de quien compra va junto al vehículo, abajo a la derecha del patio (igual en los tres transportes): [adelante, lado] en píxeles. */
const LETRERO = [30, 31] as const;

export interface Animal { tipo: Mascota | 'vaca' | 'gallina' | 'pez'; s: Sprite }
/** Cómo andan por la finca: qué tan lejos, dónde empiezan, a qué paso y cuánto descansan. */
const ANDAN: Record<Mascota, { lejos: number; dx: number; paso: number; descansa: readonly [number, number] }> = { gallo: { lejos: 5, dx: 0.2, paso: 1, descansa: [1, 5] }, mula: { lejos: 7, dx: -2.2, paso: 0.8, descansa: [4, 12] }, gato: { lejos: 5, dx: 1.2, paso: 0.9, descansa: [3, 11] }, perro: { lejos: 9, dx: -1.2, paso: 1.5, descansa: [1, 5] } };
const CONTESTA: Record<Exclude<Animal['tipo'], Mascota>, string> = { vaca: '¡Muuu!', gallina: '¡Co, co, co!', pez: 'Glu, glu' };
export interface Fantasma { tipo: TipoEdificio; x: number; y: number; dir: Dir; valido: boolean; boca?: Boca; sigue?: Dir | null; dobla?: Giro; nivel?: Niveles; /** Se dibuja, no se construye. */ plano?: boolean }
/** Piezas de un edificio: base, parte que gira, contenido y aviso de problema. */
/** La banda común cambia de cara con cada mejora. */
type Aspecto = 'banda' | 'banda-1' | 'banda-2' | 'rapida';
const ASPECTOS: readonly Aspecto[] = ['banda', 'banda-1', 'banda-2'];
interface VistaEdificio { /** Piezas que van y vienen, con los segundos que lleva trabajando. */ mueve?: { s: Sprite; m: Movil; x: number; y: number }[]; /** Kilos en la pesa digital. */ letras?: Text; t: number; quieta?: boolean; marca?: Sprite; base: Sprite; gira?: Sprite; brilla?: Sprite; lleno?: Sprite; aviso?: Sprite; luz?: Sprite; barra?: Sprite; carro?: Sprite; /** La del avión. */ sombra?: Sprite; /** El distintivo de quien compra. */ vende?: Sprite; /** Lo que se le agrega al mejorarla. */ extras: Sprite[]; nivel: number; entrada?: Medidor; salida?: Medidor }
/** Barra vertical que muestra qué tan lleno está algo. */
interface Medidor { fondo: Sprite; nivel: Sprite; alto: number }
/** `entra` y `sale` son las flechas que muestran de dónde toma y dónde suelta. */
interface VistaBrazo { /** Nivel que se está mostrando. */ paso: number; base: Sprite; brazo: Sprite; carga: Sprite; entra: Sprite; sale: Sprite; filtro: Sprite; /** Donde va el icono de lo que escoge el gancho filtro. */ aro?: Sprite; sobra: Sprite }

const TIEMPO_GIRO = 170, TIEMPO_SENTIDO = 1600, TIEMPO_PULSO = 380;

/** Casillas que alcanza un brazo de más. */
const lejosDe = (b: Pick<Brazo, 'tipo'>) => BRAZO[b.tipo].alcance - 1;

/** Pone una pieza como va en ese momento. */
function posar({ s, x, y }: { s: Sprite; x: number; y: number }, p: Pose) {
  s.position.set(x + (p.x ?? 0) * ESCALA, y + (p.y ?? 0) * ESCALA); s.rotation = p.gira ?? 0; s.scale.set(ESCALA * (p.escala ?? 1)); s.alpha = p.alfa ?? 1;
}
/** Color entre `a` y `b`. */
function mezclar(a: number, b: number, t: number) {
  const c = (k: number) => Math.round((a >> k & 255) + ((b >> k & 255) - (a >> k & 255)) * t) << k;
  return c(16) | c(8) | c(0);
}

function formaDe(b: Banda): FormaBanda {
  return b.curva === b.dir ? 'recta' : girar(b.curva) === b.dir ? 'derecha' : 'izquierda';
}

export class Vista {
  private readonly tiras = new Tiras();
  readonly atlas = new Atlas();
  private readonly raiz = new Container();
  private readonly capaBandas = new Container();
  private readonly capaObjetos = new Container();
  private readonly capaEdificios = new Container();
  private readonly capaBrazos = new Container();
  private readonly capaArboles = new Container();
  private readonly capaBrillos = new Container();
  private readonly capaCampos = new Container();
  private readonly capaAdornos = new Container();
  private readonly capaGente = new Container();
  private readonly campos = new Map<Campo, { matas: Sprite[]; aviso: Sprite }>();
  private readonly gente: Sprite[] = [];
  private readonly animales: { s: Sprite; adorno: Adorno; n: number; tipo: 'vaca' | 'gallina' | 'pez' }[] = [];
  private readonly humo: { s: Sprite; x: number; y: number; n: number }[] = [];
  private readonly capaNubes = new Container();
  /** Letrero con el nombre de la finca, frente a la casa principal. */
  private readonly letrero = { caja: new Graphics(), texto: new Text({ text: '', resolution: 4, style: { fontFamily: 'Bricolage Grotesque Variable, sans-serif', fontSize: 13, fontWeight: '700', fill: 0x33241a } }) };
  private readonly capaFantasmas = new Container();
  private readonly marco = new Graphics();
  private readonly cuadricula = new Graphics();
  private readonly pulsos = new Graphics();
  private readonly guia = new Graphics();
  private listaPulsos: { x: number; y: number; lado: number; alto: number; color: number; inicio: number }[] = [];
  /** Último giro de cada pieza, para animarlo y mostrar un momento hacia dónde quedó. */
  private readonly giros = new Map<Banda | Brazo, { inicio: number; angulo: number }>();
  private readonly flechaGiro = new Map<Banda, Sprite>();
  /** Muestra la entrada y la salida de todos los brazos. */
  verSentidos = false;
  senalado: Entidad | null = null;

  private readonly bandas = new Map<Banda, Sprite>();
  private readonly tapas = new Map<Banda, { tapa: Sprite; filtro?: Sprite; primero?: Sprite }>();
  private readonly brazos = new Map<Brazo, VistaBrazo>();
  private readonly edificios = new Map<number, VistaEdificio>();
  private readonly capaAvisos = new Container();
  private readonly capaPlanos = new Container();
  /** Lo que se dibuja sin construir todavía se ve todo azul. */
  private readonly fantasmasAzules = new Container();
  private planosVistos = 0;
  private readonly alcance = new Graphics();
  private readonly texturaObjeto = new Map<string, ReturnType<Atlas['obtener']>>();
  private readonly arboles = new Map<number, Sprite>();
  private readonly objetos: Sprite[] = [];
  private readonly nubes: { sprite: Sprite; vx: number }[] = [];
  private readonly cuadros: Record<Aspecto, Record<FormaBanda, ReturnType<Atlas['obtener']>[]>>;
  private usados = 0;
  private readonly ultimaVenta = new Map<number, number>();

  constructor(private readonly app: Application, private readonly mundo: Mundo, private readonly camara: Camara) {
    const lista = (t: string, f: FormaBanda) => Array.from({ length: CUADROS_BANDA }, (_, k) => this.atlas.obtener(`${t}-${f}-${k}`));
    const formas = (t: string) => ({ recta: lista(t, 'recta'), derecha: lista(t, 'derecha'), izquierda: lista(t, 'izquierda') });
    this.cuadros = { banda: formas('banda'), 'banda-1': formas('banda-1'), 'banda-2': formas('banda-2'), rapida: formas('rapida') };
    this.raiz.addChild(
      crearTerreno(mundo.mapa), this.capaBrillos, this.cuadricula, this.alcance, this.capaCampos, this.capaAdornos, this.capaBandas, this.capaObjetos,
      this.capaEdificios, this.capaGente, this.capaBrazos, this.capaArboles, this.cables, this.capaAire, this.capaNubes, this.capaAvisos, this.capaPlanos, this.fantasmasAzules, this.guia, this.capaFantasmas, this.marco, this.pulsos,
    );
    // De gris a azul: lo claro queda celeste y lo oscuro, azul profundo.
    const azul = new ColorMatrixFilter();
    azul.matrix = [0.2, 0.36, 0.06, 0, 0.02, 0.27, 0.48, 0.08, 0, 0.17, 0.22, 0.4, 0.07, 0, 0.42, 0, 0, 0, 1, 0];
    this.capaPlanos.filters = this.fantasmasAzules.filters = [azul];
    app.stage.addChild(this.raiz);
    this.crearCuadricula(); this.crearArboles(); this.crearAmbiente();
    mundo.alCambiar = (e, c) => (c === 'alta' ? this.alta(e) : c === 'baja' ? this.baja(e) : undefined);
    mundo.alCambiarArbol = (x, y) => {
      const i = mundo.mapa.indice(x, y);
      this.arboles.get(i)?.destroy();
      this.arboles.delete(i);
      this.crearArbol(x, y);
    };
    for (const e of mundo.entidades.values()) this.alta(e);
    this.crearAdornos();
    mundo.alCambiarCampo = (c) => this.sembrarCampo(c);
    for (const c of mundo.campos) this.sembrarCampo(c);
  }

  private crearAdornos() {
    const poner = (nombre: string, x: number, y: number, capa: Container, escala = ESCALA) => {
      const s = new Sprite(this.atlas.obtener(nombre));
      s.anchor.set(0.5); s.scale.set(escala); s.position.set(x * CASILLA, y * CASILLA);
      capa.addChild(s);
      return s;
    };
    for (const a of this.mundo.mapa.adornos) {
      const principal = a.tipo === 'casa' && !this.casa, s = poner(`adorno-${a.tipo}`, a.x + a.w / 2, a.y + a.h / 2, this.capaAdornos);
      if (principal) { this.casa = s; s.visible = false; }
      const [tipo, cuantos] = a.tipo === 'corral' ? ['vaca', 3] as const : a.tipo === 'gallinero' ? ['gallina', 6] as const : a.tipo === 'casa' ? ['gallina', 3] as const : a.tipo === 'estanque' ? ['pez', 4] as const : ['pez', 0] as const;
      for (let n = 0; n < cuantos; n++) this.animales.push({ s: poner(tipo === 'pez' ? 'pez' : `${tipo}-${n % 2}`, a.x, a.y, this.capaAdornos), adorno: a, n, tipo });
      if (a.tipo === 'crater' || a.tipo === 'trapiche') for (let n = 0; n < 3; n++) this.humo.push({ s: poner('nube', a.x, a.y, this.capaNubes), x: a.x + (a.tipo === 'crater' ? a.w / 2 : 4.1), y: a.y + (a.tipo === 'crater' ? a.h / 2 : 0.6), n });
      if (a.tipo === 'casa') for (let n = 0; n < 3; n++) { const h = { s: poner('nube', a.x, a.y, this.capaNubes), x: a.x + 3.25, y: a.y + 0.45, n }; this.humo.push(h); if (principal) this.humoCasa.push(h); }
    }
  }

  private casa?: Sprite;
  private etapaCasa = '';
  private readonly humoCasa: { x: number; y: number }[] = [];
  private letreroPara = -1;
  private pintarLetrero() {
    const casa = this.mundo.mapa.adornos.find((a) => a.tipo === 'casa'), { caja, texto } = this.letrero;
    if (!casa || (texto.text === this.mundo.nombre && this.letreroPara === this.mundo.casa.tamano)) return;
    this.letreroPara = this.mundo.casa.tamano;
    if (!texto.parent) { texto.anchor.set(0.5); this.capaArboles.addChild(caja, texto); }
    texto.text = this.mundo.nombre;
    const x = (casa.x + casa.w / 2) * CASILLA, y = (casa.y + alturaCasa(this.mundo.casa.tamano) - 0.34) * CASILLA, w = texto.width + 16;
    texto.position.set(x, y);
    caja.clear().roundRect(x - w / 2 + 2, y - 8, w, 20, 4).fill({ color: 0x14140f, alpha: 0.3 }).roundRect(x - w / 2, y - 10, w, 20, 4).fill(0xfbf0da).stroke({ width: 2, color: 0x7c2f1c });
  }

  /** Las mascotas que ya haya: andan sueltas alrededor de la casa. */
  private readonly mascotas = new Map<Mascota, { s: Sprite; va: Paseo }>();
  private antesMascotas = 0;
  alVender: () => void = () => {};
  /** El animal que está en ese punto, si hay alguno. */
  animalEn(x: number, y: number): Animal | null {
    for (const [tipo, v] of this.mascotas) if (Math.hypot(v.va.x - x, v.va.y - y) < (tipo === 'mula' ? 0.95 : 0.7)) return { tipo, s: v.s };
    let mejor: Animal | null = null, cerca = Infinity;
    for (const { s, tipo } of this.animales) { const d = Math.hypot(s.x / CASILLA - x, s.y / CASILLA - y); if (s.visible && d < (tipo === 'vaca' ? 0.9 : 0.55) && d < cerca) { cerca = d; mejor = { tipo, s }; } }
    return mejor;
  }
  private globo?: { caja: Container; letras: Text; fondo: Graphics; de: Animal; hasta: number };
  /** Contesta con un globo sobre la cabeza. Las mascotas, además, se quedan quietas un momento. */
  contestar(a: Animal) {
    if (esMascota(a.tipo)) this.mascotas.get(a.tipo)?.va.quieto(CONTESTA_MASCOTA[a.tipo].quieto);
    if (!this.globo) {
      const caja = new Container(), fondo = new Graphics(), letras = new Text({ text: '', style: { fontFamily: 'sans-serif', fontWeight: '800', fontSize: 26, fill: 0x33241a } });
      letras.anchor.set(0.5); letras.scale.set(0.5); caja.addChild(fondo, letras);
      this.capaAvisos.addChild(caja); this.globo = { caja, fondo, letras, de: a, hasta: 0 };
    }
    const g = this.globo; if (g.de.s !== a.s && !g.de.s.destroyed) g.de.s.scale.set(ESCALA);
    g.de = a; g.hasta = performance.now() + 1500; g.letras.text = esMascota(a.tipo) ? CONTESTA_MASCOTA[a.tipo].dice : CONTESTA[a.tipo];
    const w = g.letras.width / 2 + 9;
    g.fondo.clear().roundRect(-w, -11, w * 2, 22, 8).fill(0xfff7de).stroke({ width: 2, color: 0x33241a }).poly([-5, 10, 5, 10, 0, 18]).fill(0xfff7de);
  }
  private seguirGlobo() {
    const g = this.globo; if (!g) return;
    const falta = g.hasta - performance.now();
    if (g.de.s.destroyed) { g.caja.visible = false; return; }
    g.caja.visible = falta > 0; g.caja.position.set(g.de.s.x, g.de.s.y - 32);
    g.de.s.scale.set(ESCALA * (falta > 900 ? 1 + 0.16 * Math.abs(Math.sin(falta / 95)) : 1)); // Brinca al contestar.
  }
  private readonly moto = new Container();
  private readonly plazo = new Graphics();
  private monedas: { x: number; y: number; dx: number; t: number }[] = [];
  private readonly saltos = new Graphics();
  /** La moto del domicilio, en casillas. El aro muestra cuánto espera todavía. */
  ponerMoto(p: { x: number; y: number; alfa: number; queda: number } | null) {
    if (!this.moto.parent) { const s = new Sprite(this.atlas.obtener('moto')); s.anchor.set(0.5, 0.47); s.scale.set(ESCALA * 0.92); this.moto.addChild(this.plazo, s); this.capaAire.addChild(this.moto); }
    this.moto.visible = !!p; if (!p) return;
    const [, s] = this.moto.children as [Graphics, Sprite];
    this.moto.position.set(p.x * CASILLA, p.y * CASILLA); this.moto.alpha = p.alfa; s.y = p.queda ? Math.sin(performance.now() / 45) * 0.3 : 0;
    this.plazo.clear(); if (p.queda) this.plazo.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.queda).stroke({ width: 3.5, color: 0xfff7de, cap: 'round' });
  }
  saltarMonedas(x: number, y: number) { for (let i = 0; i < 7; i++) this.monedas.push({ x: x * CASILLA, y: y * CASILLA - 6, dx: (i - 3) * 13, t: 0 }); if (!this.saltos.parent) this.capaAire.addChild(this.saltos); }
  private moverMonedas(segundos: number) {
    if (!this.monedas.length) return;
    this.saltos.clear(); this.monedas = this.monedas.filter((m) => (m.t += segundos * 1.1) < 1);
    for (const m of this.monedas) { const x = m.x + m.dx * m.t, y = m.y - Math.sin(m.t * Math.PI) * 42; this.saltos.circle(x, y + 0.8, 4.6).fill(0xa8791c).circle(x, y, 4.3).fill(0xf2b632).circle(x, y, 2.9).fill(0xffd95a); }
  }
  private moverMascotas(t: number) {
    const da = Math.min(0.1, Math.max(0, t - this.antesMascotas)); this.antesMascotas = t;
    const { mapa, casa } = this.mundo, a = mapa.adornos.find((z) => z.tipo === 'casa');
    if (!a) return;
    const libre = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); if (!mapa.dentro(i, j)) return false; const k = mapa.indice(i, j), e = this.mundo.en(i, j); return mapa.suelo[k] !== Suelo.Agua && mapa.suelo[k] !== Suelo.Barranco && !mapa.zona[k] && (!e || esBanda(e)); };
    for (const id of MASCOTAS) {
      let v = this.mascotas.get(id);
      if (!casa.cosas[id]) { if (v) { v.s.destroy(); this.mascotas.delete(id); } continue; }
      if (!v) {
        const { lejos, dx, paso, descansa } = ANDAN[id], cx = a.x + a.w / 2, cy = a.y + a.h;
        const elegir = (de: Punto) => {
          for (let n = 0; n < 12; n++) {
            const x = cx + (Math.random() * 2 - 1) * (a.w / 2 + lejos), y = cy + 0.3 + (Math.random() * 1.4 - 0.4) * lejos, pasos = Math.ceil(Math.hypot(x - de.x, y - de.y) * 3);
            // Si le construyeron encima, primero lo dejan salir.
            let salio = false, bien = libre(x, y);
            for (let k = 0; bien && k <= pasos; k++) { const ok = libre(de.x + (x - de.x) * k / pasos, de.y + (y - de.y) * k / pasos); if (ok) salio = true; else if (salio) bien = false; }
            if (bien) return { x, y };
          }
          return null;
        };
        const s = new Sprite(this.atlas.obtener(`${id}-0`)); s.anchor.set(0.5); s.scale.set(ESCALA); this.capaGente.addChild(s);
        v = { s, va: new Paseo(cx + dx, cy + 0.5, paso, descansa, elegir) }; this.mascotas.set(id, v);
      }
      const { s, va } = v; va.avanzar(da);
      s.position.set(va.x * CASILLA, va.y * CASILLA); s.rotation = va.rumbo;
      s.texture = this.atlas.obtener(`${id}-${va.anda || id === 'perro' ? Math.floor(t * (va.anda ? 7 : 4)) % 2 : Math.floor(t) % 2}`);
    }
  }

  /** Los animales van de un punto a otro de su sitio y descansan entre paseos. */
  private moverAnimales(t: number) {
    this.pintarLetrero(); this.crecerCasa(); this.moverMascotas(t);
    for (const { s, adorno: a, n, tipo } of this.animales) {
      const semilla = a.x * 31 + a.y * 7 + n, dura = { vaca: 9, gallina: 3.2, pez: 4 }[tipo], u = t / dura + azar(semilla, 0, 111), k = Math.floor(u);
      // Las gallinas de la casa andan por el patio de enfrente.
      const patio = a.tipo === 'casa', m = tipo === 'vaca' ? 0.9 : tipo === 'pez' ? 1 : 0.5;
      const punto = (i: number) => ({ x: a.x + m + azar(semilla, i, 112) * (a.w - m * 2), y: patio ? a.y + a.h + 0.15 + azar(semilla, i, 113) * 0.8 : a.y + (tipo === 'gallina' ? 1.6 : m) + azar(semilla, i, 113) * (a.h - m - (tipo === 'gallina' ? 1.9 : m)) });
      const p = punto(k), q = punto(k + 1), f = Math.min(1, (u - k) / (tipo === 'pez' ? 1 : 0.45)), v = f * f * (3 - 2 * f);
      s.position.set((p.x + (q.x - p.x) * v) * CASILLA, (p.y + (q.y - p.y) * v) * CASILLA);
      const rumbo = Math.atan2(q.y - p.y, q.x - p.x);
      s.rotation = f < 1 ? rumbo : rumbo + (tipo === 'gallina' ? Math.sin(t * 6 + n) * 0.25 : 0);
      if (tipo === 'pez') s.alpha = 0.55;
    }
    this.seguirGlobo();
    for (const { s, x, y, n } of this.humo) {
      const u = (t * 0.16 + n / 3) % 1;
      s.position.set((x + u * 0.9) * CASILLA, (y - u * 2.2) * CASILLA); s.scale.set(0.1 + u * 0.16); s.alpha = 0.5 * (1 - u); s.tint = 0xf6f4ee;
    }
  }

  private sembrarCampo(c: Campo) {
    const v = this.campos.get(c);
    for (const s of [...v?.matas ?? [], v?.aviso]) s?.destroy();
    this.campos.delete(c);
    if (!c.variedad) return;
    const crear = (nombre: string, x: number, y: number, capa: Container) => { const s = new Sprite(this.atlas.obtener(nombre)); s.anchor.set(0.5); s.scale.set(ESCALA); s.position.set(x * CASILLA, y * CASILLA); capa.addChild(s); return s; };
    const aviso = crear('aviso-roya', c.x + c.w / 2, c.y + c.h / 2, this.capaAvisos);
    this.campos.set(c, { aviso, matas: c.matas.map((_, i) => {
      const s = crear('mata-brote', c.x + i % c.w + 0.5, c.y + Math.floor(i / c.w) + 0.5, this.capaCampos);
      s.rotation = azar(i, c.id, 114) * 6;
      return s;
    }) });
  }

  private dibujarCampos(visible: (x: number, y: number, lado?: number) => boolean, parpadeo: boolean) {
    for (const [c, v] of this.campos) {
      const crece = c.edad / MATA.crece, roya = c.roya / ROYA.ticks, tinte = roya < 0.05 ? 0xffffff : mezclar(0xffffff, 0xd98a3c, roya);
      v.aviso.visible = parpadeo && roya > ROYA.avisa;
      const ve = visible(c.x, c.y, Math.max(c.w, c.h));
      v.matas.forEach((s, i) => {
        s.visible = ve;
        if (!ve) return;
        const m = c.matas[i]!;
        s.texture = this.texturaDe(crece < 0.3 ? 'mata-brote' : crece < 1 ? 'mata-joven' : `mata-${c.variedad}-${m >= 1 ? 'maduro' : m > 0.75 ? 'pinton' : m > 0.25 ? 'verde' : 'flor'}`);
        s.scale.set(ESCALA * (crece < 0.3 ? 0.8 + crece : crece < 1 ? 0.7 + crece * 0.6 : 1.08));
        s.tint = tinte;
      });
    }
  }

  private dibujarGente(alfa: number, visible: (x: number, y: number) => boolean) {
    let n = 0;
    for (const r of this.mundo.recibos) r.recolectores.forEach((p, i) => {
      const x = p.px + (p.x - p.px) * alfa, y = p.py + (p.y - p.py) * alfa, anda = p.x !== p.px || p.y !== p.py;
      let s = this.gente[n];
      if (!s) { s = new Sprite(this.atlas.obtener('recolector-0-0-0')); s.anchor.set(0.5); s.scale.set(ESCALA * 1.15); this.capaGente.addChild(s); this.gente.push(s); }
      n++;
      s.visible = visible(x, y);
      if (!s.visible) return;
      s.position.set(x * CASILLA, y * CASILLA);
      if (anda) s.rotation = Math.atan2(p.y - p.py, p.x - p.px);
      else if (p.fase === 'corta') s.rotation = -Math.PI / 2 + Math.sin(this.mundo.tick * 0.35 + i) * 0.3; // Escoge grano a grano.
      s.texture = this.texturaDe(`recolector-${(r.id + i) % 4}-${anda ? Math.floor(this.mundo.tick / 5) % 2 : 0}-${p.carga > 4 ? 1 : 0}`);
    });
    // Quien no tiene puesto espera frente a su casa.
    for (const [c, cuantos] of this.mundo.enCasa) for (let i = 0; i < Math.min(4, cuantos); i++) {
      let s = this.gente[n];
      if (!s) { s = new Sprite(this.atlas.obtener('recolector-0-0-0')); s.anchor.set(0.5); s.scale.set(ESCALA * 1.15); this.capaGente.addChild(s); this.gente.push(s); }
      n++;
      s.visible = visible(c.x, c.y);
      if (!s.visible) continue;
      s.position.set((c.x + 0.32 + i * 0.46) * CASILLA, (c.y + 1.86) * CASILLA);
      s.rotation = Math.PI / 2 + Math.sin(this.mundo.tick * 0.03 + i * 2 + c.id) * 0.5;
      s.texture = this.texturaDe(`recolector-${(c.id + i) % 4}-0-0`);
    }
    for (let i = n; i < this.gente.length; i++) this.gente[i]!.visible = false;
  }

  private crearCuadricula() {
    const { ancho, alto } = this.mundo.mapa;
    for (let x = 0; x <= ancho; x++) this.cuadricula.moveTo(x * CASILLA, 0).lineTo(x * CASILLA, alto * CASILLA);
    for (let y = 0; y <= alto; y++) this.cuadricula.moveTo(0, y * CASILLA).lineTo(ancho * CASILLA, y * CASILLA);
    this.cuadricula.stroke({ width: 1, color: 0xfff7de, alpha: 0.16 });
    this.cuadricula.visible = false;
  }

  private crearArboles() {
    const m = this.mundo.mapa;
    for (let y = 0; y < m.alto; y++) for (let x = 0; x < m.ancho; x++) this.crearArbol(x, y);
  }

  private crearArbol(x: number, y: number) {
      const m = this.mundo.mapa, i = m.indice(x, y), t = m.arbol[i];
      if (!t) return;
      const v = azar(x, y, 71);
      const s = new Sprite(this.atlas.obtener(t === 1 ? `arbol-1${v < 0.05 ? 'c' : v < 0.55 ? 'a' : 'b'}` : `arbol-${t}`));
      s.anchor.set(0.5);
      s.position.set((x + 0.5 + (v - 0.5) * 0.4) * CASILLA, (y + 0.5 + (azar(x, y, 72) - 0.5) * 0.4) * CASILLA);
      s.scale.set(ESCALA * (0.72 + azar(x, y, 73) * 0.4));
      this.capaArboles.addChild(s);
      this.arboles.set(i, s);
  }

  private crearAmbiente() {
    const m = this.mundo.mapa;
    for (let n = 0; n < 90; n++) {
      const y = azar(n, 1, 81) * m.alto;
      let x = Math.floor(azar(n, 6, 81) * m.ancho);
      const fin = x + m.ancho, fondo = m.region === 'cauca' ? -0.5 : m.region === 'huila' ? -0.8 : -1.2;
      while (x < fin && m.orilla(x % m.ancho, y) > fondo) x += 0.5;
      if (x >= fin) continue;
      x %= m.ancho;
      const s = new Sprite(this.atlas.obtener('brillo'));
      s.anchor.set(0.5); s.rotation = Math.PI / 2 + (azar(n, 2, 81) - 0.5) * 0.3;
      s.scale.set(ESCALA * 0.8);
      s.position.set((x + azar(n, 3, 81) * (m.region === 'cauca' || m.region === 'huila' ? 0.8 : 3)) * CASILLA, y * CASILLA);
      this.capaBrillos.addChild(s);
    }
    for (let n = 0; n < 9; n++) {
      // Sombras de nubes abajo y neblina sobre la ladera.
      const niebla = n > 4;
      const s = new Sprite(this.atlas.obtener('nube'));
      s.anchor.set(0.5); s.tint = niebla ? 0xf2f7f2 : 0x10241c; s.alpha = niebla ? 0.3 : 0.2;
      s.scale.set(3 + azar(n, 1, 91) * 2.5, 2 + azar(n, 2, 91) * 1.5);
      s.position.set((niebla ? m.ancho * 0.82 + azar(n, 3, 91) * m.ancho * 0.2 : azar(n, 3, 91) * m.ancho) * CASILLA, azar(n, 4, 91) * m.alto * CASILLA);
      this.capaNubes.addChild(s);
      this.nubes.push({ sprite: s, vx: niebla ? 0 : 7 + azar(n, 5, 91) * 6 });
    }
  }

  private alta(e: Entidad) {
    const lado = EDIFICIOS[e.tipo].lado;
    const cx = (e.x + lado / 2) * CASILLA, cy = (e.y + lado / 2) * CASILLA;
    const crear = (nombre: string, capa: Container) => {
      const s = new Sprite(this.atlas.obtener(nombre));
      s.anchor.set(0.5); s.scale.set(ESCALA); s.position.set(cx, cy);
      capa.addChild(s);
      return s;
    };
    if (esBanda(e)) {
      const s = crear('banda-recta-0', this.capaBandas);
      s.scale.set(ESCALA * 1.05); // Se traslapan un poco para que no se vea la unión.
      this.bandas.set(e, s);
      if (e.tipo !== 'banda') {
        const tapa = crear(e.tipo === 'garrucha' ? `tapa-garrucha-${e.boca}` : e.boca ? `tapa-${e.boca}` : `tapa-${e.tipo}`, this.capaEdificios);
        tapa.scale.set(ESCALA * 1.04);
        if (e.tipo === 'garrucha') this.torres.add(e);
        const filtro = e.tipo === 'filtro' ? crear('cereza', this.capaEdificios) : undefined;
        filtro?.scale.set(ESCALA * 0.72);
        const primero = e.tipo === 'divisor' || e.tipo === 'filtro' ? crear('flecha', this.capaAvisos) : undefined;
        if (primero) { primero.scale.set(ESCALA * 0.82); primero.tint = 0xffc83d; primero.visible = false; }
        this.tapas.set(e, { tapa, filtro, primero });
      }
    }
    else if (esBrazo(e)) {
      const base = crear(`${e.tipo}-base`, this.capaEdificios);
      base.rotation = entregaDe(e) * Math.PI / 2;
      const carga = crear('cereza', this.capaBrazos);
      carga.scale.set(ESCALA_OBJETO);
      const brazo = crear(`${e.tipo}-brazo`, this.capaBrazos);
      brazo.anchor.set(12 / (esLargo(e.tipo) ? 152 : 88), 0.5);
      const aro = esGancho(e.tipo) ? crear('aro-gancho', this.capaAvisos) : undefined, filtro = crear('cereza', this.capaAvisos);
      filtro.scale.set(ESCALA * 0.62);
      const entra = crear('flecha', this.capaAvisos), sale = crear('flecha', this.capaAvisos);
      entra.scale.set(ESCALA * 0.42);
      sale.scale.set(ESCALA * 0.8); sale.tint = 0xffc83d;
      const sobra = crear('marca-sobra', this.capaAvisos); sobra.scale.set(ESCALA * 0.8); sobra.position.set((e.x + 0.8) * CASILLA, (e.y + 0.8) * CASILLA); sobra.visible = false;
      this.brazos.set(e, { base, brazo, carga, entra, sale, filtro, aro, sobra, paso: 0 });
    } else {
      const nombre = esLote(e) ? `${e.tipo}-0` : e.tipo;
      const v: VistaEdificio = { base: crear(nombre, this.capaEdificios), extras: [], nivel: 0, t: azar(e.id, 1, 131) * 20 };
      const parte = (n: string, dx = 0, dy = 0) => { const s = crear(n, this.capaEdificios); s.position.set(cx + dx, cy + dy); return s; };
      if (e.tipo === 'muelle') { v.sombra = parte('avianca-sombra'); v.carro = parte('willys'); this.capaAire.addChild(v.sombra, v.carro); v.vende = parte(`vende-${e.comprador}`); }
      if (e.tipo === 'bodega') { v.lleno = parte('letrero', 0, -8); v.marca = parte('cereza', 0, -8); v.marca.scale.set(ESCALA * 1.15); v.marca.visible = false; }
      if (empaca(e)) { v.lleno = parte('letrero', -9, -17); v.lleno.scale.set(ESCALA * 0.8); v.marca = parte('cereza', -9, -17); v.marca.visible = false; }
      if (e.tipo === 'tienda') { v.lleno = parte('letrero', 17, 16); v.lleno.scale.set(ESCALA * 0.92); v.marca = parte('cereza', 17, 16); v.marca.scale.set(ESCALA * 1.02); v.marca.visible = false; }
      const d = DISENOS[e.tipo];
      if (d?.lleno) v.lleno = parte(`dentro-${e.tipo}`);
      if (d?.gira) v.gira = parte('blanco');
      if (d?.brilla) { v.brilla = parte(`brilla-${e.tipo}`); v.brilla.visible = false; }
      if (d) this.armar(e, v);
      if (e.tipo === 'muelle') this.mirarMuelle(e, v);
      if (esLote(e) && VARIEDADES[SIEMBRA[e.tipo]].roya) { v.lleno = parte('roya'); v.aviso = crear('aviso-roya', this.capaAvisos); }
      if ('uso' in e) { v.luz = crear('luz', this.capaAvisos); v.luz.position.set((e.x + lado - 0.24) * CASILLA, (e.y + 0.24) * CASILLA); }
      if (esMaquina(e) || e.tipo === 'tienda') {
        v.barra = crear('blanco', this.capaAvisos);
        v.barra.tint = 0xf2b632; v.barra.anchor.set(0, 0.5);
        v.barra.position.set((e.x + 0.12) * CASILLA, (e.y + lado - 0.08) * CASILLA);
      }
      const lleno = llenadoDe(e), alto = (lado - 0.5) * CASILLA;
      const medidor = (x: number): Medidor => {
        const poner = (ancho: number, largo: number, dy: number) => {
          const s = crear('blanco', this.capaAvisos);
          s.anchor.set(0.5, 1); s.position.set((e.x + x) * CASILLA, (e.y + 0.2) * CASILLA + alto + dy); s.setSize(ancho, largo);
          return s;
        };
        const fondo = poner(6.5, alto + 3, 1.5);
        fondo.tint = 0x2b1d14; fondo.alpha = 0.85;
        return { fondo, nivel: poner(3.8, 1, 0), alto };
      };
      if (lleno.entrada) v.entrada = medidor(0.08);
      if (lleno.salida) v.salida = medidor(lado - 0.08);
      if ('estado' in e || e.tipo === 'bodega') { v.aviso = crear('aviso-salida-llena', this.capaAvisos); v.aviso.visible = false; }
      this.edificios.set(e.id, v);
    }
  }

  private baja(e: Entidad) {
    if (esBanda(e) || esBrazo(e)) this.olvidarGiro(e);
    if (esBanda(e)) {
      const t = this.tapas.get(e);
      this.bandas.get(e)?.destroy(); t?.tapa.destroy(); t?.filtro?.destroy(); t?.primero?.destroy();
      this.bandas.delete(e); this.tapas.delete(e); this.torres.delete(e);
    } else if (esBrazo(e)) {
      const v = this.brazos.get(e);
      v?.base.destroy(); v?.brazo.destroy(); v?.carga.destroy(); v?.entra.destroy(); v?.sale.destroy(); v?.filtro.destroy(); v?.aro?.destroy(); v?.sobra.destroy();
      this.brazos.delete(e);
    } else {
      const v = this.edificios.get(e.id);
      for (const s of [...v?.extras ?? [], ...(v?.mueve ?? []).map((p) => p.s), v?.letras, v?.base, v?.gira, v?.marca, v?.lleno, v?.aviso, v?.luz, v?.barra, v?.carro, v?.sombra, v?.vende, v?.entrada?.fondo, v?.entrada?.nivel, v?.salida?.fondo, v?.salida?.nivel]) s?.destroy();
      this.edificios.delete(e.id);
    }
  }

  private dibujarMedidor(m: Medidor | undefined, n: Nivel | undefined, entrada: boolean) {
    if (!m || !n) return;
    const parte = Math.min(1, n.cantidad / n.maximo);
    m.fondo.visible = m.nivel.visible = this.camara.zoom > 0.45;
    m.nivel.setSize(3.8, Math.max(0.5, m.alto * parte));
    m.nivel.tint = entrada ? AZUL : parte >= 0.95 ? ROJO : parte >= 0.7 ? AMBAR : VERDE;
  }

  /** Le cambia la cara a una pieza según sus mejoras. */
  private evolucionar(e: Entidad, v: VistaEdificio) {
    const nivel = Object.values(e.nivel).reduce((a, n) => a + n, 0);
    if (nivel === v.nivel) return;
    v.nivel = nivel;
    for (const s of v.extras) s.destroy();
    v.extras = [];
    if (e.tipo === 'casa' || e.tipo === 'bodega' || e.tipo === 'muelle' || e.tipo === 'ensacadora' || e.tipo === 'escogida') v.base.texture = this.atlas.obtener(baseDe(e.tipo, e.nivel));
    if (e.tipo === 'casa' || e.tipo === 'bodega') return;
    if (e.tipo in DISENOS) this.armar(e, v);
    if (v.carro) v.carro.texture = this.atlas.obtener(carroDe(e.nivel));
    for (const n of adornosDe(e.nivel)) {
      const s = new Sprite(this.atlas.obtener(n));
      s.anchor.set(0.5); s.scale.set(ESCALA); s.position.copyFrom(v.base.position);
      // Justo encima de su base, para no tapar el transporte ni lo que gira.
      this.capaEdificios.addChildAt(s, this.capaEdificios.getChildIndex(v.base) + 1); v.extras.push(s);
    }
  }

  /** Le pone a una máquina la cara, lo que gira, lo que brilla y lo que lleva adentro en su nivel. */
  private armar(e: Entidad, v: VistaEdificio) {
    const d = DISENOS[e.tipo]!, n = nivelCara(e.tipo, e.nivel), s = n ? `-${n}` : '', gira = d.gira?.(n), medio = d.lado / 2;
    v.base.texture = this.atlas.obtener(caraDe(e.tipo, n));
    if (d.lleno) v.lleno!.texture = this.atlas.obtener(`dentro-${e.tipo}${s}`);
    if (d.brilla) v.brilla!.texture = this.atlas.obtener(`brilla-${e.tipo}${s}`);
    if (v.gira) {
      v.gira.visible = !!gira; v.gira.rotation = 0;
      if (gira) { v.gira.texture = this.atlas.obtener(`gira-${e.tipo}${s}`); v.gira.position.set((e.x + medio) * CASILLA + (gira.x - medio * RES) * ESCALA, (e.y + medio) * CASILLA + (gira.y - medio * RES) * ESCALA); }
    }
    this.poneMoviles(e, v, n);
  }

  /** Las piezas que van y vienen de su nivel. Van justo encima de lo que gira. */
  private poneMoviles(e: Entidad, v: VistaEdificio, n: number) {
    for (const p of v.mueve ?? []) p.s.destroy();
    v.letras?.destroy(); v.letras = undefined;
    const d = DISENOS[e.tipo]!; let encima: Sprite = v.gira ?? v.lleno ?? v.base;
    if (v.lleno && (e.tipo === 'ensacadora' || esEmpaque(e.tipo))) encima = v.gira ?? v.base; // El letrero queda por encima.
    v.mueve = [];
    for (const [k, m] of (d.mueve?.(n) ?? []).entries()) {
      if (m.muestra) continue;
      const s = new Sprite(this.atlas.obtener(`mueve-${e.tipo}-${n}-${k}`)), [ex, ey] = m.eje ?? [m.x + m.ancho / 2, m.y + m.alto / 2];
      s.anchor.set((ex - m.x) / m.ancho, (ey - m.y) / m.alto); s.scale.set(ESCALA);
      this.capaEdificios.addChildAt(s, this.capaEdificios.getChildIndex(encima) + 1); encima = s;
      const p = { s, m, x: e.x * CASILLA + ex * ESCALA, y: e.y * CASILLA + ey * ESCALA };
      posar(p, m.pose ?? {}); if (m.oculto) s.alpha = 0;
      v.mueve.push(p);
    }
    if (e.tipo === 'recibo' && n === 2) {
      const t = v.letras = new Text({ text: '0 kg', style: { fontFamily: 'sans-serif', fontWeight: '800', fontSize: 44, fill: 0x123f3a } });
      t.anchor.set(0.5); t.scale.set(0.22); t.position.set(e.x * CASILLA + 61 * ESCALA, e.y * CASILLA + 24 * ESCALA);
      this.capaEdificios.addChildAt(t, this.capaEdificios.getChildIndex(v.base) + 1);
    }
  }
  /** El puesto de cargue mira hacia donde sale el transporte. */
  private mirarMuelle(e: Muelle, v: VistaEdificio) {
    const a = e.dir * Math.PI / 2;
    v.base.rotation = a; v.carro!.rotation = v.sombra!.rotation = a;
    // El letrero va junto al vehículo, en el espacio libre de cada patio, y siempre derecho.
    const [ux, uy] = [DX[e.dir], DY[e.dir]], [adelante, lado] = LETRERO;
    v.vende!.position.set((e.x + 1.5) * CASILLA + ux * adelante - uy * lado, (e.y + 1.5) * CASILLA + uy * adelante + ux * lado); v.vende!.texture = this.atlas.obtener(`vende-${e.comprador}`);
    for (const s of v.extras) s.rotation = a;
  }

  private casaPintada = false;
  /** La casa principal se ve en el mapa como la dejan adentro: tamaño, colores y lo que hay en el patio. */
  /** Los adornos que ahora se mueven por su cuenta encima del mapa. */
  private sinAdornos: readonly IdPuesto[] = [];
  private alPintarCasa: (() => void)[] = [];
  /** Vuelve a pintar la casa sin esos adornos; `listo` avisa cuando ya se ve. */
  repintarCasa(sin: readonly IdPuesto[] = this.sinAdornos, listo?: () => void) { this.sinAdornos = sin; if (listo) this.alPintarCasa.push(listo); this.crecerCasa(); }
  private crecerCasa() {
    if (!this.casa) return;
    const { casa, mapa } = this.mundo, marca = JSON.stringify([casa.tamano, casa.pintura, casa.cosas, this.sinAdornos, farolApagado()]);
    if (marca === this.etapaCasa) return;
    this.etapaCasa = marca;
    const svg = casaEnMapa(mapa.region, casa, this.sinAdornos, farolApagado());
    const img = new Image(), s = this.casa, a = mapa.adornos.find((z) => z.tipo === 'casa')!;
    img.onload = () => {
      if (marca !== this.etapaCasa || s.destroyed) return; // Ya cambió otra vez.
      const lienzo = document.createElement('canvas'); lienzo.width = 960; lienzo.height = 800;
      lienzo.getContext('2d')!.drawImage(img, 0, 0, 960, 800);
      const antes = s.texture;
      s.texture = new Texture({ source: new CanvasSource({ resource: lienzo, autoGenerateMipmaps: true, scaleMode: 'linear' }) });
      if (this.casaPintada) antes.destroy(true);
      this.casaPintada = s.visible = true;
      s.scale.set(a.w * CASILLA / 960);
      for (const f of this.alPintarCasa.splice(0)) f();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    // El humo sale de la chimenea, que se corre al ampliar.
    const c = chimenea(casa.tamano);
    for (const h of this.humoCasa) { h.x = a.x + c.x; h.y = a.y + c.y; }
  }

  private dibujarEdificio(e: Entidad, v: VistaEdificio, segundos: number, parpadeo: boolean, seVe: boolean) {
    this.evolucionar(e, v);
    const lleno = llenadoDe(e, this.seBota);
    this.dibujarMedidor(v.entrada, lleno.entrada, true);
    this.dibujarMedidor(v.salida, lleno.salida, false);
    if (v.luz && 'uso' in e) {
      const u = e.uso.eficiencia;
      v.luz.visible = !!u && this.camara.zoom > 0.45;
      if (u) v.luz.tint = u.trabaja >= 0.9 ? 0x57c26a : u.llena > u.falta ? ROJO : AMBAR;
    }
    if ((e.tipo === 'bodega' || empaca(e)) && v.marca) {
      // El letrero dice qué guarda: apagado si está apartada pero sin nada, y «vacía» si no es de nadie.
      const de = e.tipo === 'bodega' ? this.mundo.guarda(e) ?? e.filtro : this.mundo.empacaDe(e);
      v.marca.visible = !!de; v.marca.alpha = (e.tipo === 'bodega' ? e.total : e.avance >= 0 || suma(e.entrada)) ? 1 : 0.35;
      if (de) v.marca.texture = this.texturaDe(de);
      v.lleno!.texture = this.atlas.obtener(de ? 'letrero' : 'letrero-vacio');
    }
    if (e.tipo === 'tienda') {
      // El letrero dice qué está comprando; cerrada, queda en blanco.
      v.marca!.visible = !!e.pide;
      if (e.pide) v.marca!.texture = this.texturaDe(e.pide);
      v.lleno!.texture = this.atlas.obtener(e.pide ? 'letrero' : 'letrero-vacio');
      // La barra avanza mientras llega el pedido.
      v.barra!.visible = e.viaje > 0;
      v.barra!.setSize(Math.max(0.5, 1.7 * CASILLA * (1 - Math.min(1, e.viaje / ticksPedido(e)))), 3);
      if (e.viaje === 1) this.pulso(e.x, e.y, 2, VERDE);
    }
    if (e.tipo === 'muelle') {
      if (e.viaje === MUELLE.ticksViaje && this.ultimaVenta.get(e.id) !== this.mundo.tick) { this.ultimaVenta.set(e.id, this.mundo.tick); this.pulso(e.x, e.y, 3, AMBAR); if (seVe) this.alVender(); }
      // Sale hacia donde mira, desaparece y vuelve por el mismo lado.
      const t = e.viaje / MUELLE.ticksViaje, vuela = (e.nivel.trato ?? 0) === 2, dura = vuela ? 0.12 : 0.06, fuera = e.viaje ? Math.min(1, (1 - t) / dura, t / dura) : 0;
      const lejos = sitioDe(e.nivel) + fuera * fuera * (vuela ? 190 : 45), [ux, uy] = [DX[e.dir], DY[e.dir]], k = ESCALA * tamanoDe(e.nivel), cx = (e.x + 1.5) * CASILLA + ux * lejos + uy * 3, cy = (e.y + 1.5) * CASILLA + uy * lejos - ux * 3;
      v.carro!.position.set(cx, cy - (vuela ? fuera * 14 : 0)); v.carro!.scale.set(k * (vuela ? 1 + fuera * 0.4 : 1));
      this.mirarMuelle(e, v);
      v.carro!.alpha = vuela ? Math.min(1, (1 - fuera) * 2.5) : 1 - fuera;
      // El avión deja su sombra en el suelo mientras sube.
      v.sombra!.visible = vuela; if (vuela) { v.sombra!.position.set(cx + 2 + fuera * 10, cy + 3 + fuera * 22); v.sombra!.scale.set(k); v.sombra!.alpha = 0.3 * v.carro!.alpha; }
    }
    const estado: Estado | null = e.tipo === 'bodega' ? (lleno.salida!.cantidad >= lleno.salida!.maximo * 0.95 ? 'salida-llena' : 'trabajando') : 'estado' in e ? e.estado : null;
    const trabaja = estado === 'trabajando' && (!('avance' in e) || esLote(e) || e.avance >= 0);
    // Una máquina mejorada se mueve más rápido, en la misma medida en que trabaja más rápido.
    const anima = trabaja && esMaquina(e) ? segundos * this.mundo.rapidez(e) : segundos;
    if (v.gira && trabaja) v.gira.rotation += 4 * anima;
    if (e.tipo === 'recibo') {
      // La pesa muestra el café que hay de verdad, sin saltos.
      const kilos = suma(e.salida), meta = Math.min(1, kilos / cupoRecibo(e)); v.t += (meta - v.t) * Math.min(1, segundos * 6);
      for (const p of v.mueve ?? []) posar(p, p.m.como(v.t));
      if (v.letras) { const dice = `${kilos} kg`; if (v.letras.text !== dice) v.letras.text = dice; }
    } else if (seVe && v.mueve?.length && (trabaja || v.quieta !== true)) {
      if (trabaja) v.t += anima;
      for (const p of v.mueve) if (trabaja || !p.m.oculto) posar(p, p.m.como(v.t)); else p.s.alpha = 0;
      v.quieta = !trabaja;
    }
    if (DISENOS[e.tipo]?.vivo) {
      // Quieta, se queda en el cuadro en que iba. El tanque sin nada adentro se ve vacío.
      if (trabaja) v.t += anima;
      const n = nivelCara(e.tipo, e.nivel), sinNada = e.tipo === 'tanque' && e.avance < 0 && !suma(e.entrada) && !suma(e.salida);
      if (sinNada) v.base.texture = this.atlas.obtener(caraDe('tanque', n, 'vacio'));
      else if (seVe) v.base.texture = this.tiras.cuadro(e.tipo, n, v.t) ?? this.atlas.obtener(caraDe(e.tipo, n));
    }
    if (v.brilla) { v.brilla.visible = estado === 'trabajando'; v.brilla.alpha = 0.65 + 0.35 * Math.sin(performance.now() / 260 + e.id); }
    if (esMaquina(e)) {
      const parte = Math.max(0, e.avance) / e.receta.ticks;
      const lado = EDIFICIOS[e.tipo].lado;
      v.barra!.visible = e.avance >= 0 && e.receta.ticks > 200;
      v.barra!.setSize(Math.max(0.5, (lado - 0.3) * CASILLA * parte), 3);
      if (e.tipo === 'camas') v.base.texture = this.atlas.obtener(caraDe('camas', e.nivel.ritmo, e.avance < 0 ? 'vacio' : e.receta.mejora === 'honey' || e.receta.mejora === 'natural' ? e.receta.mejora : 'bio'));
      if (e.tipo === 'marquesina') v.base.texture = this.atlas.obtener(caraDe('marquesina', e.nivel.ritmo, e.avance >= 0 && (e.receta.mejora === 'honey' || e.receta.mejora === 'natural') ? e.receta.mejora : 'seco'));
      if (e.tipo === 'cofermentador') v.base.texture = this.atlas.obtener(caraDe('cofermentador', e.nivel.ritmo, this.mundo.frutaDe(e) ?? 'vacio'));
    }
    if (esLote(e)) {
      if (v.lleno) v.lleno.alpha = e.roya / ROYA.ticks;
      if (v.aviso) v.aviso.visible = parpadeo && e.roya > ROYA.ticks * ROYA.avisa;
    } else if (v.aviso) {
      const fruta = estado === 'falta-insumo' && esMaquina(e) && this.mundo.sinFruta(e), problema = fruta || (estado !== 'trabajando' && estado !== 'falta-insumo');
      v.aviso.visible = problema && parpadeo;
      if (problema) v.aviso.texture = this.atlas.obtener(fruta ? 'aviso-sin-fruta' : `aviso-${estado}`);
    }
  }

  /** `alfa` es la fracción transcurrida entre el paso anterior y el siguiente. */
  dibujar(alfa: number, segundos: number, construyendo: boolean) {
    this.tiras.preparar();
    const { camara: c, mundo } = this;
    this.raiz.scale.set(c.zoom);
    this.raiz.position.set(c.ancho / 2 - c.x * c.escala, c.alto / 2 - c.y * c.escala);
    this.cuadricula.visible = construyendo && c.zoom > 0.7;

    const mx = c.ancho / 2 / c.escala + 1, my = c.alto / 2 / c.escala + 1;
    const x0 = c.x - mx - 1, x1 = c.x + mx, y0 = c.y - my - 1, y1 = c.y + my;
    const visible = (x: number, y: number, lado = 0) => x + lado >= x0 && x <= x1 && y + lado >= y0 && y <= y1;

    // La textura avanza media casilla por ciclo, al mismo ritmo que los objetos.
    this.moverMonedas(1 / 60);
    const cuadro = (v: number) => Math.floor(((mundo.tick + alfa) * v % SEPARACION) / SEPARACION * CUADROS_BANDA) % CUADROS_BANDA;
    const cuadroDe: Record<Aspecto, number> = { banda: cuadro(VELOCIDAD.banda), 'banda-1': cuadro(VELOCIDAD.banda * 2), 'banda-2': cuadro(VELOCIDAD.banda * 4), rapida: cuadro(VELOCIDAD.divisor) };
    const p = { x: 0, y: 0 };
    const ahora = performance.now();
    let n = 0;
    for (const [b, s] of this.bandas) {
      const v = visible(b.x, b.y);
      s.visible = v && !b.otra;
      const tapa = this.tapas.get(b);
      if (tapa?.primero) {
        const p = tapa.primero, hacia = b.primero == null ? 0 : (b.dir + b.primero) * Math.PI / 2;
        p.visible = b.primero != null && (b.tipo !== 'filtro' || (!!b.filtro && b.primero !== (b.aparta ?? 0))) && visible(b.x, b.y, 1); p.rotation = hacia;
        p.position.set((b.x + 0.5 + Math.cos(hacia) * 0.42) * CASILLA, (b.y + 0.5 + Math.sin(hacia) * 0.42) * CASILLA);
      }
      if (tapa) {
        tapa.tapa.visible = v && (b.tipo !== 'puente' || formaDe(b) === 'recta');
        if (tapa.filtro) { tapa.filtro.visible = v && !!b.filtro; if (b.filtro) tapa.filtro.texture = this.texturaDe(b.filtro); }
      }
      if (b.tipo === 'subterraneo' && tapa) tapa.tapa.texture = this.atlas.obtener(`tapa-${b.boca}${b.nivel.paso ? `-${b.nivel.paso}` : ''}`);
      if (b.tipo === 'filtro' && tapa) tapa.tapa.texture = this.atlas.obtener(`tapa-filtro${b.aparta ? `-${b.aparta}` : ''}`);
      if (b.tipo === 'garrucha' && tapa) tapa.tapa.texture = this.atlas.obtener(`tapa-garrucha-${b.otra ? 'paso' : b.boca}${b.nivel.paso ? `-${b.nivel.paso}` : ''}`);
      if (!v) continue;
      // En una torre de paso la canasta va colgada todo el camino.
      if (b.otra) { tapa!.tapa.rotation = 0; continue; }
      const aspecto: Aspecto = esTramo(b.tipo) ? ASPECTOS[b.nivel.paso ?? 0]! : 'rapida';
      s.texture = this.cuadros[aspecto][formaDe(b)][cuadroDe[aspecto]]!;
      const hacia = b.sigue ?? b.dir; // Una torre puede entregar por un lado.
      s.rotation = hacia * Math.PI / 2 + this.desvio(b, ahora);
      if (tapa) tapa.tapa.rotation = s.rotation;
      for (const o of b.objetos) {
        const pos = o.pos - (o.tick === mundo.tick ? o.avance * (1 - alfa) : 0);
        // Lo que va bajo una tapa no se asoma por el otro lado.
        if (tapa && b.tipo !== 'puente' && (b.boca === 'sale' ? pos < LARGO * 0.3 || pos > LARGO : pos > LARGO * 0.7)) continue;
        camino(hacia, b.sigue === null ? o.desde : hacia, pos / LARGO, p);
        const so = this.objetos[n] ?? this.nuevoObjeto();
        so.position.set((b.x + 0.5 + p.x) * CASILLA, (b.y + 0.5 + p.y) * CASILLA);
        so.texture = this.texturaDe(o.tipo);
        so.visible = true;
        n++;
      }
    }
    for (let i = n; i < this.usados; i++) this.objetos[i]!.visible = false;
    this.usados = n;

    this.dibujarGarruchas(alfa, visible);
    for (const [b, v] of this.brazos) this.dibujarBrazo(b, v, alfa, visible(b.x, b.y, 1), ahora);
    for (const l of mundo.lotes) this.dibujarLote(l);
    this.dibujarGente(alfa, visible);
    this.moverAnimales(performance.now() / 1000);
    this.dibujarGiros(ahora); this.marcarTorcidos(ahora); this.rotular();
    this.dibujarPulsos(ahora);
    const parpadeo = performance.now() % 1200 < 850;
    this.dibujarCampos(visible, parpadeo);
    for (const [id, v] of this.edificios) { const e = mundo.entidades.get(id)!; this.dibujarEdificio(e, v, segundos, parpadeo, visible(e.x, e.y, EDIFICIOS[e.tipo].lado)); }

    const anchoMapa = mundo.mapa.ancho * CASILLA;
    for (const nube of this.nubes) {
      nube.sprite.x += nube.vx * segundos;
      if (nube.sprite.x > anchoMapa + 700) nube.sprite.x = -700;
    }
    const t = performance.now() / 1000;
    this.capaBrillos.children.forEach((s, i) => { s.alpha = Math.max(0, Math.sin(t * 0.9 + i * 1.7)) * 0.4; });
    this.app.render();
  }

  private texturaDe(tipo: string) {
    let t = this.texturaObjeto.get(tipo);
    if (!t) this.texturaObjeto.set(tipo, (t = this.atlas.obtener(tipo)));
    return t;
  }

  private nuevoObjeto() {
    const s = new Sprite(this.atlas.obtener('cereza'));
    s.anchor.set(0.5); s.scale.set(ESCALA_OBJETO);
    this.capaObjetos.addChild(s);
    this.objetos.push(s);
    return s;
  }

  animarGiro(e: Banda | Brazo, pasos: number) {
    const inicio = performance.now();
    this.giros.set(e, { inicio, angulo: -pasos * Math.PI / 2 });
    this.pulso(e.x, e.y, 1, 0xf2b632);
    if (esBanda(e) && !this.flechaGiro.has(e)) {
      const s = new Sprite(this.atlas.obtener('flecha'));
      s.anchor.set(0.5); s.tint = 0xffc83d;
      this.capaAvisos.addChild(s);
      this.flechaGiro.set(e, s);
    }
  }

  /** Muestra un momento la entrada y la salida de un brazo recién puesto. */
  mostrarSentido(e: Brazo) { this.giros.set(e, { inicio: performance.now(), angulo: 0 }); }

  /** Brazos que quedaron al revés: se les ve la flecha y un botón de girar encima. */
  private readonly torcidos = new Map<Brazo, Container>();
  private cuadroTorcidos = 0;
  private marcarTorcidos(ahora: number) {
    if (this.cuadroTorcidos++ % 12 === 0) {
      const { brazos } = this.mundo;
      for (const [b, s] of this.torcidos) if (!brazos.has(b) || this.mundo.malPuesto(b) === null) { s.destroy({ children: true }); this.torcidos.delete(b); }
      for (const b of brazos) if (!this.torcidos.has(b) && this.mundo.malPuesto(b) !== null) {
        const c = new Container(), g = new Graphics();
        g.circle(0, 1.5, 11.5).fill({ color: 0x14140f, alpha: 0.35 }).circle(0, 0, 11).fill(0xffc83d).stroke({ width: 2, color: 0x33241a });
        g.arc(0, 0, 5.4, -2.4, 2.1).stroke({ width: 2.6, color: 0x33241a }); g.moveTo(-7.6, -5.6).lineTo(-1.2, -6.4).lineTo(-3.4, -0.6).fill(0x33241a);
        c.addChild(g); c.position.set((b.x + 0.5) * CASILLA, (b.y + 0.5) * CASILLA); this.capaAire.addChild(c); this.torcidos.set(b, c);
      }
    }
    for (const c of this.torcidos.values()) c.scale.set(1 + Math.sin(ahora / 220) * 0.1);
  }

  /** «Agarra» y «Suelta» sobre lo que queda a cada lado del brazo que se mira, se pone o se gira. */
  private readonly letreros = ([['Agarra', 0x1d5f8a], ['Suelta', 0x2f6f4f]] as const).map(([t, color]) => {
    const texto = new Text({ text: t, resolution: 4, style: { fontFamily: 'Bricolage Grotesque Variable, sans-serif', fontSize: 13, fontWeight: '700', fill: 0xffffff } }), caja = new Graphics(), c = new Container();
    texto.anchor.set(0.5); const w = texto.width + 14; caja.roundRect(-w / 2 + 1, -8, w, 21, 6).fill({ color: 0x14140f, alpha: 0.35 }).roundRect(-w / 2, -10.5, w, 21, 6).fill(color).stroke({ width: 1.6, color: 0xfff7de }); c.addChild(caja, texto); c.visible = false;
    return c;
  });
  /** El brazo que explica el tutorial; en el juego se usa el que se señala o se va a poner. */
  explicado: { x: number; y: number; dir: number; sale?: number; lejos?: number } | null = null;
  private ponible: typeof this.explicado = null;
  private rotular() {
    const s = this.senalado, giro = [...this.giros.keys()].filter(esBrazo).at(-1), b = s && esBrazo(s) ? s : giro;
    const p = this.explicado ?? this.ponible ?? (b ? { x: b.x, y: b.y, dir: b.dir, sale: entregaDe(b), lejos: lejosDe(b) } : null);
    if (!this.letreros[0]!.parent) this.capaAire.addChild(...this.letreros);
    this.letreros.forEach((l, i) => {
      l.visible = !!p && this.camara.zoom > 0.6; if (!p) return;
      const d = (i ? p.sale ?? p.dir : p.dir + 2) % 4, r = 1.25 + (p.lejos ?? 0), a = d * Math.PI / 2;
      // De arriba abajo van a la izquierda, donde ni el dedo ni las flechas los tapan.
      l.position.set((p.x + 0.5 + (d % 2 ? -1.35 : Math.cos(a) * (r + 0.25))) * CASILLA, (p.y + 0.5 + Math.sin(a) * r) * CASILLA); l.scale.set(Math.max(0.75, Math.min(1.3, 1.15 / this.camara.zoom)));
    });
  }

  /** Anillo breve que confirma dónde pasó algo. */
  pulso(x: number, y: number, lado: number, color: number, alto = lado) {
    this.listaPulsos.push({ x, y, lado, alto, color, inicio: performance.now() });
  }

  private olvidarGiro(e: Banda | Brazo) {
    this.giros.delete(e);
    if (esBanda(e)) { this.flechaGiro.get(e)?.destroy(); this.flechaGiro.delete(e); }
  }

  /** Ángulo que le falta a una pieza para terminar de girar. */
  private desvio(e: Banda | Brazo, ahora: number) {
    const g = this.giros.get(e);
    if (!g) return 0;
    const t = Math.min(1, (ahora - g.inicio) / TIEMPO_GIRO);
    return g.angulo * (1 - t) ** 3;
  }

  private readonly seBota = (t: Parameters<Mundo['seBota']>[0]) => this.mundo.seBota(t);
  private dibujarGiros(ahora: number) {
    for (const [e, g] of this.giros) {
      const t = ahora - g.inicio;
      if (t > TIEMPO_SENTIDO) { this.olvidarGiro(e); continue; }
      const s = esBanda(e) ? this.flechaGiro.get(e) : undefined;
      if (!s) continue;
      // La flecha sale por el lado nuevo, donde el dedo no la tapa.
      const a = e.dir * Math.PI / 2 + this.desvio(e, ahora);
      s.position.set((e.x + 0.5 + Math.cos(a) * 0.85) * CASILLA, (e.y + 0.5 + Math.sin(a) * 0.85) * CASILLA);
      s.rotation = a;
      s.scale.set(ESCALA * 0.72);
      s.alpha = Math.min(1, (TIEMPO_SENTIDO - t) / 300);
    }
  }

  private dibujarPulsos(ahora: number) {
    this.pulsos.clear();
    this.listaPulsos = this.listaPulsos.filter((p) => ahora - p.inicio < TIEMPO_PULSO);
    for (const p of this.listaPulsos) {
      const t = (ahora - p.inicio) / TIEMPO_PULSO, r = t * 0.35;
      this.pulsos.roundRect((p.x - r) * CASILLA, (p.y - r) * CASILLA, (p.lado + r * 2) * CASILLA, (p.alto + r * 2) * CASILLA, 7).stroke({ width: 3.5, color: p.color, alpha: 1 - t });
    }
  }

  /** Líneas que muestran la fila y la columna que el dedo tapa. */
  guiar(c: { x: number; y: number } | null) {
    this.guia.clear();
    if (!c) return;
    const { x, y } = c, k = CASILLA;
    this.guia.rect((x - 4) * k, y * k, 9 * k, k).rect(x * k, (y - 4) * k, k, 9 * k).fill({ color: 0xfff7de, alpha: 0.17 });
  }

  private dibujarBrazo(b: Brazo, v: VistaBrazo, alfa: number, visible: boolean, ahora: number) {
    v.base.visible = v.brazo.visible = visible;
    v.carga.visible = visible && b.mano !== null;
    v.filtro.visible = visible && b.filtro !== null;
    if (v.aro) v.aro.visible = visible;
    v.sobra.visible = visible && !!b.exceso;
    if (b.filtro) v.filtro.texture = this.texturaDe(b.filtro);
    v.entra.visible = v.sale.visible = visible && (this.verSentidos || this.senalado === b || this.giros.has(b) || this.torcidos.has(b));
    if (!visible) return;
    if (b.mano) v.carga.texture = this.texturaDe(b.mano);
    const paso = b.nivel.paso ?? 0;
    if (paso !== v.paso) { v.paso = paso; for (const k of ['base', 'brazo'] as const) v[k].texture = this.atlas.obtener(`${b.tipo}-${k}${paso ? `-${paso}` : ''}`); }
    const desvio = this.desvio(b, ahora), rumbo = b.dir * Math.PI / 2 + desvio, sale = entregaDe(b) * Math.PI / 2 + desvio;
    // La flecha del pie apunta a donde entrega.
    v.base.rotation = sale;
    if (v.sale.visible) for (const [s, lejos, hacia] of [[v.entra, -0.72 - lejosDe(b), rumbo], [v.sale, 0.74 + lejosDe(b), sale]] as const) {
      s.rotation = hacia;
      s.position.set((b.x + 0.5 + Math.cos(hacia) * lejos) * CASILLA, (b.y + 0.5 + Math.sin(hacia) * lejos) * CASILLA);
    }
    // 0 = sobre el origen; 1 = sobre el destino.
    const avance = Math.min(1, Math.max(0, 1 - (b.cuenta + 1 - alfa) / giroDe(b)));
    const suave = avance * avance * (3 - 2 * avance);
    const t = b.fase === 'tomar' ? 0 : b.fase === 'soltar' ? 1 : b.fase === 'ida' ? suave : 1 - suave;
    // Derecho da media vuelta; doblado, un cuarto, por el lado corto.
    const angulo = rumbo + Math.PI + t * (b.dobla === 1 ? -0.5 : b.dobla === 3 ? 0.5 : 1) * Math.PI;
    v.brazo.rotation = angulo;
    v.carga.position.set((b.x + 0.5 + Math.cos(angulo) * (1.02 + lejosDe(b))) * CASILLA, (b.y + 0.5 + Math.sin(angulo) * (1.02 + lejosDe(b))) * CASILLA);
  }

  /** Torres de garrucha puestas, el cable entre ellas y las canastas que van colgando. */
  private readonly torres = new Set<Banda>();
  private readonly capaAire = new Container();
  private readonly cables = new Graphics();
  private readonly canastas: { sombra: Sprite; canasta: Sprite; grano: Sprite }[] = [];
  private cablesDe = '';
  /** Lo que se levanta el cable sobre el suelo, en casillas. */
  private static readonly ALTO = 0.3;
  private dibujarGarruchas(alfa: number, visible: (x: number, y: number) => boolean) {
    if (!this.torres.size && !this.cablesDe) return;
    const salen = [...this.torres].flatMap((t) => { const a = t.boca === 'entra' ? t.par : t.otra; return a ? [{ t, a, dir: t.boca === 'entra' ? t.dir : t.sigue! }] : []; }), de = salen.map(({ t, a }) => `${t.x},${t.y},${a.x},${a.y}`).join(';');
    if (de !== this.cablesDe) { this.cablesDe = de; this.cables.clear(); for (const { t, a } of salen) this.tenderCable(this.cables, t, a); }
    let n = 0;
    for (const { t, dir } of salen) for (const o of t.objetos) {
      const pos = (o.pos - (o.tick === this.mundo.tick ? o.avance * (1 - alfa) : 0)) / LARGO - 0.5;
      const x = t.x + 0.5 + DX[dir] * pos, y = t.y + 0.5 + DY[dir] * pos;
      if (pos < 0.25 || !visible(x, y)) continue;
      let c = this.canastas[n];
      if (!c) {
        const crear = (nombre: string, k: number) => { const s = new Sprite(this.atlas.obtener(nombre)); s.anchor.set(0.5); s.scale.set(k); this.capaAire.addChild(s); return s; };
        c = { sombra: crear('canasta', ESCALA * 0.8), canasta: crear('canasta', ESCALA), grano: crear('cereza', ESCALA_OBJETO * 0.9) };
        c.sombra.tint = 0x101408; c.sombra.alpha = 0.3; this.canastas.push(c);
      }
      n++;
      const meneo = Math.sin(this.mundo.tick * 0.12 + o.pos * 0.3) * 0.05;
      c.sombra.position.set((x + 0.12) * CASILLA, (y + 0.45) * CASILLA); c.canasta.position.set((x + meneo) * CASILLA, (y - Vista.ALTO + 0.25) * CASILLA); c.grano.position.set(c.canasta.x, c.canasta.y + 1);
      c.grano.texture = this.texturaDe(o.tipo);
      c.sombra.visible = c.canasta.visible = c.grano.visible = true;
    }
    for (let i = n; i < this.canastas.length; i++) { const c = this.canastas[i]!; c.sombra.visible = c.canasta.visible = c.grano.visible = false; }
  }
  private tenderCable(g: Graphics, a: { x: number; y: number }, b: { x: number; y: number }) {
    const linea = (dy: number, width: number, color: number, alpha = 1) => g.moveTo((a.x + 0.5) * CASILLA, (a.y + 0.5 + dy) * CASILLA).lineTo((b.x + 0.5) * CASILLA, (b.y + 0.5 + dy) * CASILLA).stroke({ width, color, alpha });
    linea(0.42, 3, 0x101408, 0.28); linea(-Vista.ALTO, 3.6, 0x25211f); linea(-Vista.ALTO - 0.03, 1.4, 0xd9d2c0);
  }

  private dibujarLote(l: Lote) {
    const nivel = l.kilos === 0 ? 0 : Math.min(3, 1 + Math.floor((l.kilos / LOTE.maximo) * 3));
    this.edificios.get(l.id)!.base.texture = this.atlas.obtener(`${l.tipo}-${nivel}`);
  }

  /** El borrador de la fábrica, en azul. */
  mostrarPlanos() {
    const { version, lista } = this.mundo.planos;
    if (version === this.planosVistos) return;
    this.planosVistos = version;
    this.pintarFantasmas(lista.map((p) => ({ ...p, valido: true, plano: true })), this.capaPlanos);
  }

  mostrarFantasmas(lista: Fantasma[]) {
    const f = lista.length === 1 ? lista[0]! : null; this.ponible = f && f.valido && esTipoBrazo(f.tipo) ? { x: f.x, y: f.y, dir: f.dir ?? 0, sale: ((f.dir ?? 0) + (f.dobla ?? 0)) % 4, lejos: BRAZO[f.tipo].alcance - 1 } : null;
    this.pintarFantasmas(lista.filter((f) => !f.plano || !f.valido), this.capaFantasmas);
    this.pintarFantasmas(lista.filter((f) => f.plano && f.valido), this.fantasmasAzules);
    this.dibujarAlcance(lista);
  }

  private pintarFantasmas(lista: Fantasma[], capa: Container) {
    for (const s of capa.removeChildren()) s.destroy();
    for (const f of lista) {
      const lado = EDIFICIOS[f.tipo].lado, tinte = !f.valido ? 0xff6a55 : 0xffffff;
      if (f.plano) { const g = new Graphics().rect(f.x * CASILLA + 2, f.y * CASILLA + 2, lado * CASILLA - 4, lado * CASILLA - 4).fill({ color: 0x9a9a9a, alpha: 0.45 }).stroke({ width: 2, color: 0xffffff, alpha: 0.95 }); capa.addChild(g); }
      const poner = (nombre: string, dx = 0, dy = 0, escala = ESCALA, rot = 0) => {
        const s = new Sprite(this.atlas.obtener(nombre));
        s.anchor.set(0.5); s.scale.set(escala); s.rotation = rot; s.alpha = f.plano ? 0.9 : 0.72; s.tint = tinte;
        s.position.set((f.x + lado / 2 + dx) * CASILLA, (f.y + lado / 2 + dy) * CASILLA);
        capa.addChild(s);
        return s;
      };
      const rot = f.dir * Math.PI / 2;
      if (f.tipo === 'banda') { poner(`${ASPECTOS[f.nivel?.paso ?? 0]}-recta-0`, 0, 0, ESCALA, rot); poner('flecha', 0, 0, ESCALA * 0.55, rot); }
      else if (f.tipo === 'subterraneo' || f.tipo === 'divisor' || f.tipo === 'filtro' || f.tipo === 'puente' || f.tipo === 'garrucha') {
        if (f.sigue != null) { poner('tapa-garrucha-paso', 0, 0, ESCALA, 0); poner('flecha', DX[f.sigue] * 0.74, DY[f.sigue] * 0.74, ESCALA * 0.6, f.sigue * Math.PI / 2); continue; }
        poner(esTramo(f.tipo) ? 'banda-recta-0' : 'rapida-recta-0', 0, 0, ESCALA, rot);
        poner(f.tipo === 'garrucha' ? `tapa-garrucha-${f.boca ?? 'entra'}` : f.tipo === 'subterraneo' ? `tapa-${f.boca ?? 'entra'}` : `tapa-${f.tipo}`, 0, 0, ESCALA, rot);
        poner('flecha', DX[f.dir] * 0.74, DY[f.dir] * 0.74, ESCALA * 0.6, rot);
      }
      else if (esTipoBrazo(f.tipo)) {
        const mas = lejosDe({ tipo: f.tipo }), por = entregaDe(f), gira = por * Math.PI / 2;
        poner(`${f.tipo}-base${f.nivel?.paso ? `-${f.nivel.paso}` : ''}`, 0, 0, ESCALA, gira);
        const sale = poner('flecha', DX[por] * (0.74 + mas), DY[por] * (0.74 + mas), ESCALA * 0.8, gira);
        if (f.valido) sale.tint = 0xffc83d;
        sale.alpha = 1;
        poner('flecha', -DX[f.dir] * (0.72 + mas), -DY[f.dir] * (0.72 + mas), ESCALA * 0.42, rot).alpha = 0.9;
      } else { const sale = f.tipo === 'muelle', [ux, uy] = [DX[f.dir], DY[f.dir]]; poner(f.tipo in SIEMBRA ? `${f.tipo}-2` : baseDe(f.tipo, f.nivel ?? {}), 0, 0, ESCALA, sale ? rot : 0); if (sale) { const n = f.nivel ?? {}, a = sitioDe(n) / CASILLA; poner(carroDe(n), ux * a + uy * 0.09, uy * a - ux * 0.09, ESCALA * tamanoDe(n), rot); poner('flecha', ux * 1.72, uy * 1.72, ESCALA * 0.7, rot).tint = f.valido ? 0xffc83d : tinte; } }
    }
  }

  /** Muestra hasta dónde llega un recibo, al ponerlo o al marcalarlo. */
  private dibujarAlcance(lista: Fantasma[]) {
    this.alcance.clear();
    const f = lista[0], g = lista[1];
    const puesto = !f && this.senalado?.tipo === 'recibo' ? this.senalado : null;
    if (!f && !puesto) return;
    const pintar = (c: { x: number; y: number; w: number; h: number }, color: number, alpha = 0.3) => this.alcance.rect(c.x * CASILLA, c.y * CASILLA, c.w * CASILLA, c.h * CASILLA).fill({ color, alpha }).stroke({ width: 2.5, color });
    const zona = (x: number, y: number, lado: number, r: number, color: number) =>
      this.alcance.roundRect((x - r) * CASILLA, (y - r) * CASILLA, (lado + r * 2) * CASILLA, (lado + r * 2) * CASILLA, 8).fill({ color, alpha: 0.16 }).stroke({ width: 1.5, color, alpha: 0.8 });
    const r: { x: number; y: number; nivel?: Niveles } | null = puesto ?? (f?.tipo === 'recibo' ? { x: f.x, y: f.y } : null);
    if (r) {
      zona(r.x, r.y, 2, valorDe(r, 'alcance'), 0xffe27a);
      for (const c of camposCerca(this.mundo, r)) pintar(c, 0xffe27a, 0.25);
      for (const l of lotesCerca(this.mundo, r)) pintar({ ...l, w: 3, h: 3 }, 0xffe27a, 0.25);
    }
    if (!f) return;
    for (let i = 1; i < lista.length; i++) if (f.tipo === 'garrucha' && lista[i]!.tipo === 'garrucha' && lista[i]!.boca === 'sale' && (lista[i]!.x === lista[i - 1]!.x || lista[i]!.y === lista[i - 1]!.y)) this.tenderCable(this.alcance, lista[i - 1]!, lista[i]!);
    // Hasta dónde sirve el agua de cada pozo.
    if (POZO.usan.includes(f.tipo)) for (const p of this.mundo.mapa.pozos) zona(p.x, p.y, 2, POZO.alcance, 0x69c0e4);
    // Tramo enterrado entre las dos bocas.
    if (f.tipo === 'subterraneo' && g) {
      this.alcance.moveTo((f.x + 0.5) * CASILLA, (f.y + 0.5) * CASILLA).lineTo((g.x + 0.5) * CASILLA, (g.y + 0.5) * CASILLA).stroke({ width: 14, color: 0x2b1d14, alpha: 0.45 });
    }
  }

  marcar(x: number, y: number, lado: number, color: number | null, alto = lado) {
    this.marco.clear();
    if (color === null) return;
    this.marco.roundRect(x * CASILLA, y * CASILLA, lado * CASILLA, alto * CASILLA, 5).stroke({ width: 2.5, color });
  }
}
