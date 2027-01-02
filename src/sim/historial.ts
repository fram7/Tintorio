import type { Filtro, Pista, Inventario, Variedad } from '../data/catalogo';
import { copiar, type Campo, type Siembra } from './campos';
import type { Dir } from './direcciones';
import type { Plano } from './planos';
import type { Carga, Banda, Giro, Bodega, Maquina, Muelle, Brazo, Entidad, Mundo, Recibo } from './mundo';

export type Accion =
  | { clase: 'alta' | 'baja'; e: Entidad }
  | { clase: 'giro'; e: Banda | Brazo | Muelle; antes: Dir; despues: Dir }
  | { clase: 'filtro'; e: Banda | Brazo | Bodega | Maquina; antes: Filtro | null; despues: Filtro | null }
  | { clase: 'recibo'; e: Recibo; antes: Variedad[] | null; despues: Variedad[] | null }
  | { clase: 'primero'; e: Banda; antes: Giro | null; despues: Giro | null }
  | { clase: 'aparta'; e: Banda; antes: Giro; despues: Giro }
  | { clase: 'dobla'; e: Brazo; antes: Giro; despues: Giro }
  | { clase: 'exceso'; e: Brazo; despues: boolean }
  | { clase: 'siembra'; c: Campo; antes: Siembra; despues: Siembra; pago: number }
  | { clase: 'plano'; antes: readonly Plano[]; despues: readonly Plano[] }
  | { clase: 'vaciado'; e: Banda | Brazo; antes: Carga }
  | { clase: 'bodega'; e: Bodega; antes: Inventario; filtro: Filtro | null }
  | { clase: 'pago'; monto: number }
  | { clase: 'cable'; e: Banda; n: number }
  | { clase: 'rumbo'; e: Banda; antes: Dir | null; despues: Dir | null }
  | { clase: 'inverso'; e: Banda; antes: Dir | null }
  | { clase: 'mudanza'; es: readonly Entidad[]; dx: number; dy: number }
  | { clase: 'nivel'; e: Entidad; pista: Pista; antes: number; despues: number; monto: number }
  | { clase: 'tala'; x: number; y: number; arbol: number };

const MAXIMO = 100;

/** Guarda lo que hizo el jugador en grupos: trazar una banda completa es un solo paso. */
export class Historial {
  private hechos: Accion[][] = [];
  private deshechos: Accion[][] = [];
  private grupo: Accion[] | null = null;
  private aplicando = false;

  constructor(private readonly mundo: Mundo) {}

  get puedeDeshacer() { return this.hechos.length > 0; }
  get puedeRehacer() { return this.deshechos.length > 0; }

  get abierto() { return this.grupo !== null; }

  abrir() { this.cerrar(); this.grupo = []; }

  cerrar() {
    const g = this.grupo;
    this.grupo = null;
    if (!g?.length) return;
    this.hechos.push(g);
    if (this.hechos.length > MAXIMO) this.hechos.shift();
    this.deshechos = [];
  }

  /** Solo se registra lo que pasa dentro de un grupo abierto. */
  anotar(a: Accion) { if (this.grupo && !this.aplicando) this.grupo.push(a); }

  /** Devuelven las monedas que faltan para poder hacerlo; 0 si se hizo. */
  deshacer() { return this.mover(this.hechos, this.deshechos, true); }
  rehacer() { return this.mover(this.deshechos, this.hechos, false); }

  private mover(de: Accion[][], a: Accion[][], atras: boolean) {
    this.cerrar();
    const g = de.at(-1);
    if (!g) return 0;
    // Volver a poner lo que se quitó cuesta lo que se había devuelto: puede que ya se haya gastado.
    const cuesta = g.reduce((n, a) => n + (a.clase === 'pago' || a.clase === 'nivel' ? a.monto : a.clase === 'siembra' ? a.pago : 0), 0) * (atras ? -1 : 1);
    if (cuesta > 0 && cuesta > this.mundo.monedas) return cuesta - this.mundo.monedas;
    de.pop();
    this.mundo.planos.activo = false; // Si no, volvería a construir lo que se acaba de deshacer.
    this.aplicando = true;
    for (const accion of atras ? [...g].reverse() : g) this.aplicar(accion, atras);
    this.aplicando = false;
    a.push(g);
    return 0;
  }

  /** Hace varios cambios que se anotan como uno solo. */
  callado(hacer: () => void) { const antes = this.aplicando; this.aplicando = true; hacer(); this.aplicando = antes; }

  private aplicar(a: Accion, atras: boolean) {
    const m = this.mundo;
    if (a.clase === 'giro') m.orientar(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'filtro') m.filtrar(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'recibo') m.recibeVariedades(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'primero') m.priorizar(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'aparta') m.apartarPor(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'dobla') m.doblar(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'exceso') m.soloExceso(a.e, a.despues !== atras);
    else if (a.clase === 'plano') m.planos.cambiar(atras ? a.antes : a.despues);
    else if (a.clase === 'mudanza') m.trasladar(a.es, atras ? -a.dx : a.dx, atras ? -a.dy : a.dy);
    else if (a.clase === 'vaciado') m.cargar(a.e, atras ? a.antes : null);
    else if (a.clase === 'bodega') m.llenarBodega(a.e, atras ? a.antes : {}, atras ? a.filtro : null);
    else if (a.clase === 'rumbo') m.ponerRumbo(a.e, atras ? a.antes : a.despues);
    else if (a.clase === 'inverso') m.invertir(a.e, atras ? a.antes : null);
    else if (a.clase === 'cable') m.enrollar(a.e, atras ? -a.n : a.n);
    else if (a.clase === 'pago') m.monedas += atras ? a.monto : -a.monto;
    else if (a.clase === 'nivel') m.ponerNivel(a.e, a.pista, atras ? a.antes : a.despues, atras ? -a.monto : a.monto);
    else if (a.clase === 'siembra') { Object.assign(a.c, copiar(atras ? a.antes : a.despues)); m.monedas += atras ? a.pago : -a.pago; m.alCambiarCampo(a.c); }
    else if (a.clase === 'tala') m.ponerArbol(a.x, a.y, atras ? a.arbol : 0);
    else if ((a.clase === 'alta') === atras) m.retirar(a.e);
    else m.insertar(a.e);
  }
}
