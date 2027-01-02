import { sinGuardado } from './save/almacen';
import '@fontsource-variable/bricolage-grotesque';
import { Application } from 'pixi.js';
import { Controles } from './controles';
import { Camara } from './render/camara';
import { Vista } from './render/vista';
import { escenarioCarga, escenarioLinea } from './sim/escenarios';
import { Mapa } from './sim/mapa';
import { codigoDe, leerCodigo, type MapaLibre } from './data/libre';
import { HERENCIA } from './data/catalogo';
import { Mundo, TPS } from './sim/mundo';
import { cargar, deOtroMapa, guardar, resumen } from './save/partida';
import { armarMuestra } from './sim/muestra';
import { abrirClase, CLASE, CLASES_VISTAS, claseAbierta, ACTUAL, libreAbierto, anotarHistoria, APUNTE, mapaDe, copiarPartida, puestoLibre, ultima, ULTIMA, sinJugar, enEscuela, ESCUELA, marcarEscuela, vieneDeEscuela, atraso, CARTAS, enVenta, historia, AVANCE, escogida, leerReloj, PARTIDAS, pasar, ponerPruebas, PRUEBAS, PUBLICO, recordar, RELOJ, USADOS, nombreParaFinca, anotarNombre } from './save/fincas';
import { Interfaz } from './ui/interfaz';
import { abrirEscuela } from './ui/escuela';
import { mostrarCargando, salirCargando, terminarCarga } from './ui/cargando';
import { AvisoPlata, Domicilio } from './ui/visitas';
import { version } from '../package.json';
import { Datos, Observador } from './datos';
import './ui/estilos.css';
import { despertar, sonar } from './sonido';

const opciones = new URLSearchParams(PUBLICO ? '' : location.search);
const carga = opciones.has('carga');
const partida = opciones.has('linea') || carga ? PARTIDAS.find((p) => p.id === 'libre-valle')! : escogida(opciones);
const { region, clave: CLAVE, nivel, libre } = partida;
/** El mapa que trae el enlace que alguien compartió. Funciona también en la versión publicada. */
const compartido = leerCodigo(new URLSearchParams(location.search).get('mapa') ?? '');

/** De qué página viene: solo el nombre del sitio, nunca la dirección completa. */
const llegada = () => { let viene = 'directo'; try { if (document.referrer) viene = new URL(document.referrer).hostname; } catch { /* Sin dato. */ } return { viene: viene === location.hostname ? 'el juego' : viene, en_marco: window !== window.parent }; };
/** Corre de una vez lo que la finca hizo sola, por tandas para que la pantalla no se congele. */
async function ponerseAlDia(m: Mundo, pasos: number) {
  mostrarCargando('La finca se pone al día');
  let gano = 0;
  while (pasos > 0) { const n = Math.min(pasos, 2400); await new Promise((r) => setTimeout(r)); gano += m.ponerAlDia(n); pasos -= n; }
  return gano;
}

async function iniciar() {
  const app = new Application();
  await app.init({
    resizeTo: window, background: 0x6f9156, antialias: false, preference: 'webgl',
    resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true, autoStart: false,
  });
  app.ticker.stop();
  document.getElementById('mundo')!.append(app.canvas);

  const datos = new Datos(PUBLICO && !PRUEBAS ? import.meta.env.VITE_DATOS_URL ?? '' : '', import.meta.env.VITE_DATOS_CLAVE ?? '', localStorage, { version, tactil: matchMedia('(pointer: coarse)').matches, pantalla: Math.min(innerWidth, innerHeight) < 500 ? 'celular' : innerWidth < 1100 ? 'mediana' : 'grande' });
  const clase = compartido ? null : claseAbierta();
  if (clase) return abrirEscuela(app, document.getElementById('ui')!, datos, { estrena: false, apunte: null, clase, anotar: () => {}, salir: () => { abrirClase(null); salirCargando(() => location.reload()); } });
  if (!compartido && (enEscuela() || opciones.has('escuela'))) {
    const valle = PARTIDAS[0]!, estrena = sinJugar(valle);
    return abrirEscuela(app, document.getElementById('ui')!, datos, {
      estrena, apunte: localStorage.getItem(APUNTE), anotar: (a) => { try { localStorage.setItem(APUNTE, a); } catch (e) { console.error('No se pudo guardar la clase', e); } },
      salir: (s) => {
        // Nunca se pisa un Valle ya jugado, aunque se haya empezado en otra pestaña.
        if (s !== 'vuelve' && sinJugar(valle)) { if (s === 'nueva') localStorage.removeItem(valle.clave); else localStorage.setItem(valle.clave, s.finca); recordar(valle.id); }
        localStorage.removeItem(APUNTE); marcarEscuela('lista'); void datos.enviar(); salirCargando(() => { location.href = location.pathname; });
      },
    });
  }

  let mundo = opciones.has('linea') ? escenarioLinea() : new Mundo(mapaDe(partida), nivel);
  // La partida normal se guarda sola; las de prueba no la tocan.
  let guardando = !carga && !opciones.has('linea');
  const original = mapaDe(partida);
  let fallo = sinGuardado;
  /** Lo guardado que no se pudo abrir. */
  let danada: string | null = null, mudada = false;
  const estrenar = () => {
    if (nivel) mundo.estrenar(nivel, nombreParaFinca(nivel) ?? undefined);
    else if (libre) mundo.estrenarLibre(libre, nombreParaFinca(null) ?? undefined);
    else { mundo.monedas = HERENCIA; mundo.bautizar(nombreParaFinca(null) ?? 'Mi finca libre'); }
  };
  if (guardando) try {
    const g = localStorage.getItem(CLAVE);
    danada = g;
    // Al cambiar la forma de las fincas se guarda aparte cómo estaba.
    if (g && deOtroMapa(g, region)) { localStorage.setItem(`${CLAVE}-mapa-anterior`, g); mudada = true; }
    if (!g) estrenar();
    fallo = sinGuardado || (!!g && !cargar(mundo, g));
  } catch (e) { console.error(e); fallo = true; }
  if (fallo) {
    guardando = false; // No se pisa una partida que no se pudo abrir.
    mundo = new Mundo(mapaDe(partida), nivel); // Pudo quedar a medio llenar.
    estrenar();
  }
  // Las fincas de antes traen el nombre genérico: se les da uno de la lista, una sola vez.
  const nombreViejo = (m: Mundo) => { const n = m.nivel, c = m.campos[0]; return !n ? m.nombre === 'Mi finca libre' || (!!c && m.nombre === `Finca ${c.nombre}`) : n.id !== 'valle' && m.nombre === n.finca; };
  let renombrada = false;
  if (!fallo && guardando && nombreViejo(mundo)) { const n = nombreParaFinca(mundo.nivel); if (n) { mundo.nombre = n; renombrada = true; } }
  // Las otras fincas siguen trabajando mientras se juega en una: al volver se ponen al día. Un mapa libre cerrado se queda como se dejó.
  let reloj = leerReloj(), solo = 0, gano = 0;
  if (guardando && danada && !libre) { solo = atraso(reloj, resumen(danada).reloj); if (solo > 1200) gano = await ponerseAlDia(mundo, solo); }
  mundo.sinFondo = !!libre?.infinito || (PRUEBAS && !!nivel && guardando);
  /** Un mapa libre sin empezar, listo para guardar. */
  const recien = (l: MapaLibre) => { const m = new Mundo(Mapa.libre(l)); m.estrenarLibre(l, nombreParaFinca(null) ?? undefined); return guardar(m, Mapa.libre(l), reloj, Date.now()); };
  let contado = mundo.tick;
  const guardarAhora = (): boolean => { if (guardando) try { reloj += mundo.tick - contado; contado = mundo.tick; localStorage.setItem(RELOJ, String(reloj)); localStorage.setItem(CLAVE, guardar(mundo, original, reloj, Date.now())); return true; } catch (e) { console.error('No se pudo guardar', e); } return false; };
  if (renombrada) guardarAhora();
  setInterval(guardarAhora, 10_000);
  addEventListener('pagehide', guardarAhora);
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardarAhora(); });

  const camara = new Camara(mundo.mapa.inicio.x, mundo.mapa.inicio.y, mundo.mapa.ancho, mundo.mapa.alto);
  const medir = () => { camara.ancho = app.screen.width; camara.alto = app.screen.height; camara.limitar(); };
  medir();
  app.renderer.on('resize', medir);

  const vista = new Vista(app, mundo, camara);
  const controles = new Controles(app.canvas, mundo, camara, vista);
  const interfaz = new Interfaz(document.getElementById('ui')!, vista.atlas, mundo, camara, {
    tocarPieza: (h) => controles.tocarPieza(h),
    escoger: (h) => controles.escoger(h),
    cerrarInfo: () => controles.cerrarInfo(),
    deshacer: () => controles.deshacer(),
    rehacer: () => controles.rehacer(),
    comprar: (id) => { const si = mundo.comprar(id); if (si) sonar('logro'); return si; },
    reiniciar: () => { anotarNombre(mundo.nombre); guardando = false; if (libre) localStorage.setItem(CLAVE, recien(libre)); else localStorage.removeItem(CLAVE); salirCargando(() => location.reload()); },
    filtrar: (t) => controles.filtrar(t),
    recibir: (r, vs) => controles.recibir(r, vs),
    copiar: () => controles.copiar(),
    mover: () => controles.mover(),
    usar: (g) => controles.usar(g),
    plano: () => controles.cambiarPlano(),
    comprarPlanos: () => controles.comprarPlanos(),
    alternarSolo: () => controles.alternarSolo(),
    borrarPlano: () => controles.borrarPlano(),
    girar: () => controles.girarFijada(),
    invertir: () => controles.invertirFijada(),
    vaciar: (linea) => controles.vaciarFijada(linea),
    fumigar: () => controles.fumigar(),
    sembrar: (v) => controles.sembrar(v),
    arrancar: () => controles.arrancar(),
    venderA: (c) => controles.venderA(c),
    priorizar: (por) => controles.priorizar(por),
    apartarPor: (por) => controles.apartarPor(por),
    doblar: (por) => controles.doblar(por),
    soloExceso: (si) => controles.soloExceso(si),
    pedir: (q) => controles.pedir(q),
    mejorar: (p, todas) => controles.mejorar(p, todas),
    bautizar: (n) => { mundo.bautizar(n); anotarNombre(mundo.nombre); guardarAhora(); },
    crearLibre: (l) => {
      const ya = PARTIDAS.find((p) => p.libre && codigoDe(p.libre) === codigoDe(l)), p = ya ?? puestoLibre();
      if (!ya && !libreAbierto()) return 'Los mapas libres se abren al completar las cuatro fincas.';
      if (!p) return 'Ya tienes doce mapas guardados. Borra uno para crear este.';
      if (sinGuardado) return 'Tu navegador no deja guardar, así que no se puede crear.';
      try { guardarAhora(); if (!ya) { localStorage.setItem(p.clave, recien(l)); mira.uso('libre'); } recordar(p.id); if (compartido && enEscuela()) marcarEscuela(null); } catch (e) { console.error(e); if (!ya) localStorage.removeItem(p.clave); return 'No hay espacio para guardar otro mapa. Borra alguno que no uses.'; }
      void datos.enviar(); salirCargando(() => { location.href = location.pathname; });
      return null;
    },
    borrarLibre: (id) => { const p = PARTIDAS.find((x) => x.id === id); if (!p?.libre || id === partida.id) return; try { const g = localStorage.getItem(p.clave); if (g) anotarNombre((JSON.parse(g) as { nombre?: string }).nombre ?? ''); } catch { /* Si no se puede leer, igual se borra. */ } localStorage.removeItem(p.clave); p.libre = null; },
    copiarLibre: (id) => { const p = PARTIDAS.find((x) => x.id === id); if (!p?.libre || (id === partida.id && !guardarAhora())) return null; try { return copiarPartida(p); } catch (e) { console.error(e); return null; } },
    cerrarLibre: () => { if (!guardarAhora() && guardando) return false; recordar(ultima()); salirCargando(() => { location.href = location.pathname; }); return true; },
    viajar: (id) => { guardarAhora(); recordar(id); salirCargando(() => { location.href = location.pathname; }); },
    comprarFinca: (n) => {
      if (!nivel || !guardando || !enVenta(n) || mundo.monedas < n.vale) return false;
      mundo.monedas -= n.vale; mira.anotar('compra_finca', { compra: n.id }); anotarHistoria({ compradas: [...historia().compradas, n.id] }); guardarAhora();
      return true;
    },
    completar: () => { guardarAhora(); const si = !!nivel && guardando && pasar(nivel.id); if (si) mira.anotar('completa'); return si; },
    opinar: (que) => { mira.anotar('opina', { que }); void datos.enviar(); },
    datos,
    probar: (si) => { guardarAhora(); ponerPruebas(si); salirCargando(() => { location.href = location.pathname; }); },
    armar: async () => {
      const m = new Mundo(mapaDe(partida), nivel);
      if (nivel) m.estrenar(nivel, nombreParaFinca(nivel) ?? undefined);
      armarMuestra(m);
      guardando = false;
      await ponerseAlDia(m, 72_000);
      localStorage.setItem(CLAVE, guardar(m, original, reloj));
      salirCargando(() => location.reload(), 'La finca se pone al día');
    },
    borrarTodo: () => { guardando = false; datos.olvidar(); for (const k of [...PARTIDAS.map((p) => p.clave), ACTUAL, ULTIMA, AVANCE, RELOJ, CARTAS, USADOS, ESCUELA, APUNTE, CLASE, CLASES_VISTAS]) localStorage.removeItem(k); salirCargando(() => { location.href = location.pathname; }); },
    escuela: () => { guardarAhora(); localStorage.removeItem(APUNTE); if (marcarEscuela('curso')) salirCargando(() => { location.href = location.pathname; }); },
    clase: (id) => { guardarAhora(); if (abrirClase(id)) salirCargando(() => location.reload()); },
    velocidad: (v) => controles.ritmo(v),
    irA: (x, y) => { camara.x = x; camara.y = y; camara.limitar(); },
    senalar: (a) => vista.pulso(a.x, a.y, a.lado, 0xf2b632, a.alto),
    guardar: guardarAhora,
    reabrir: () => { guardando = false; salirCargando(() => { location.href = location.pathname; }); },
  }, partida.id, carga || opciones.has('medir'));
  controles.interfaz = interfaz;
  const mira = new Observador(datos, mundo, partida.id, () => controles.velocidad, interfaz.primeros, llegada());
  if (datos.activo) {
    for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, () => mira.toco(), { capture: true, passive: true });
    setInterval(() => { if (!document.hidden) mira.mirar(2); }, 2000);
    setInterval(() => void datos.enviar(), 30_000);
    // En el celular casi nunca se cierra: se esconde. Lo que no alcance a salir se manda la próxima vez.
    document.addEventListener('visibilitychange', () => { if (document.hidden) { mira.estado('sale'); void datos.enviar(); } });
    controles.alFallar = (motivo) => mira.noPudo(motivo);
    controles.alDeshacer = () => mira.uso('deshacer');
    // Solo botones con nombre fijo: aquí nunca entra algo escrito por quien juega.
    const BOTONES: Record<string, string> = { 'Árbol': 'arbol', Mapa: 'mapa', 'Guía': 'guia', Ajustes: 'ajustes', Planos: 'planos', Copiar: 'copiar', Reubicar: 'mover', Girar: 'girar', 'Leer los términos': 'terminos', 'Guardar una copia': 'respaldo', Mejoras: 'arbol', Controles: 'controles', Cocina: 'casa', Corredor: 'casa', Sala: 'casa', Alcoba: 'casa', Patio: 'casa', Taller: 'casa' };
    addEventListener('click', (e) => { const b = (e.target as Element | null)?.closest?.('button'), t = b?.querySelector('strong')?.textContent ?? b?.textContent?.trim() ?? ''; if (Object.hasOwn(BOTONES, t)) mira.uso(BOTONES[t]!); }, { capture: true });
    const cuadro = () => { mira.cuadro(); requestAnimationFrame(cuadro); }; requestAnimationFrame(cuadro);
    let errores = 0;
    addEventListener('error', (e) => { if (!/^ResizeObserver/.test(e.message) && errores++ < 5) mira.anotar('error', { que: String(e.message).slice(0, 160) }); });
  }
  // Lo que suena: los toques del menú, lo que se pone, se quita o gira, y las ventas a la vista.
  for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, despertar, { capture: true, passive: true });
  addEventListener('click', (e) => { if ((e.target as Element | null)?.closest?.('button')) sonar('boton'); }, { capture: true });
  const pinta = mundo.alCambiar; mundo.alCambiar = (e, c) => { pinta(e, c); sonar(c === 'alta' ? 'poner' : c === 'baja' ? 'quitar' : 'girar'); };
  vista.alVender = () => sonar('venta');
  const plata = new AvisoPlata(() => interfaz.ocupada); document.getElementById('ui')!.append(plata.marco);
  mundo.alRecord = (monto, quien) => { if (!enEscuela()) plata.mostrar(monto, quien); };
  const domicilio = new Domicilio(mundo, vista, (t) => interfaz.destello(t, true), (x, y) => { const p = camara.escala; return Math.abs(x - camara.x) * p < camara.ancho / 2 && Math.abs(y - camara.y) * p < camara.alto / 2; });
  controles.tocarVisita = (x, y) => domicilio.tocar(x, y);
  interfaz.alCambiarBarra = (abajo, arriba, izquierda, derecha) => { camara.margenAbajo = abajo; camara.margenArriba = arriba; camara.margenIzquierda = izquierda; camara.margenDerecha = derecha; camara.limitar(); };
  if (Math.min(innerWidth, innerHeight) < 500) { camara.zoom = 1.1; camara.limitar(); }
  // Una finca sin empezar abre mostrando completos el primer cafetal y la casa, no un potrero vacío.
  const primero = mundo.campos[0], casa = mundo.mapa.adornos.find((a) => a.tipo === 'casa');
  if (primero && casa && !mundo.entidades.size && !mundo.campos.some((c) => c.variedad)) {
    const x0 = Math.min(primero.x, casa.x), x1 = Math.max(primero.x + primero.w, casa.x + casa.w), cabe = camara.ancho / camara.escala;
    if (Math.min(innerWidth, innerHeight) < 500 || cabe < x1 - x0 + 1) { camara.zoom *= Math.min(1, cabe / (x1 - x0 + 1)); camara.x = (x0 + x1) / 2; camara.y = Math.max(primero.y + primero.h, casa.y + casa.h) + 1; camara.limitar(); }
  }
  controles.usarTacto(matchMedia('(pointer: coarse)').matches);
  controles.escoger(null);
  controles.ritmo(1);
  const presentar = () => { if (nivel && mundo.tick === 0) interfaz.estrenar(); else { if (vieneDeEscuela()) marcarEscuela(null); interfaz.avisarTerminos(); } };
  /** Aparta la partida dañada y vuelve a guardar. Si no se puede apartar, no se toca. */
  const apartar = () => {
    try { localStorage.setItem(`${CLAVE}-danada-${Date.now()}`, danada!); } catch (e) { console.error(e); return false; }
    guardando = true;
    guardarAhora();
    return true;
  };
  if (fallo) interfaz.avisarDanada(danada !== null ? apartar : null, presentar); else if (mudada) interfaz.avisarMudanza(); else if (compartido) { history.replaceState(null, '', location.pathname); interfaz.invitar(compartido, () => { if (enEscuela()) salirCargando(() => location.reload()); else presentar(); }); } else presentar();
  if (solo > 1200 && !fallo) interfaz.contarAusencia(Math.round(solo / 1200), gano);
  if (carga) { escenarioCarga(mundo); camara.zoom = 0; camara.limitar(); }

  // En el celular, el gesto de volver primero suelta la herramienta y avisa antes de salir de la partida.
  let atento = false;
  addEventListener('click', () => {
    if (atento || !matchMedia('(pointer: coarse)').matches) return;
    atento = true;
    history.pushState('jugando', '');
  });
  addEventListener('popstate', () => {
    atento = false;
    controles.escoger(null);
    interfaz.destello('Vuelve otra vez para salir');
  });

  const PASO = 1 / TPS;
  let previo = performance.now(), acumulado = 0, ultimaLectura = 0, cuadros = 0, trabajo = 0, pintado = false;
  const cuadro = (ahora: number) => {
    const segundos = Math.min(0.25, Math.max(0, (ahora - previo) / 1000));
    previo = ahora;
    const t0 = performance.now();
    const ritmo = interfaz.enCartel ? 0 : controles.velocidad; // Mientras se lee un cartel, la finca espera.
    acumulado += segundos * ritmo;
    while (acumulado >= PASO) { mundo.paso(); acumulado -= PASO; }
    controles.cuadro(segundos);
    if (ritmo && !enEscuela()) domicilio.avanzar(segundos);
    vista.dibujar(acumulado / PASO, segundos * ritmo, controles.herramienta !== null);
    if (!pintado) { pintado = true; terminarCarga(); }
    trabajo += performance.now() - t0;
    cuadros++;
    if (ahora - ultimaLectura > 250) {
      controles.mostrarInfo();
      interfaz.actualizar();
      interfaz.pintarMinimapa();
      const dt = ahora - ultimaLectura;
      interfaz.medir(`${Math.round(cuadros * 1000 / dt)} fps · ${(trabajo / cuadros).toFixed(1).replace('.', ',')} ms · ${mundo.contarObjetos()} objetos`);
      ultimaLectura = ahora; cuadros = 0; trabajo = 0;
    }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  if (import.meta.env.DEV) Object.assign(window, { pachorio: { mundo, camara, controles, domicilio, plata } });
}

iniciar().catch((error: unknown) => {
  console.error(error);
  terminarCarga();
  document.getElementById('ui')!.textContent = 'No se pudo iniciar el juego. Revisa que el navegador tenga WebGL activo.';
});
