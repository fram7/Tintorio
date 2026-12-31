import { CONTESTA_MASCOTA, ESCALA_AFUERA, abierto, TAMANO_DE, acomodar, cajaDe, COSAS, cosasPara, CUARTOS, encanto, esMascota, MASCOTAS, FAMA_CASA, MUESTRA_MEJORA, nombreDe, pinturasDe, PRECIO_PINTURA, puestasEn, TAMANOS, topeCasa, type Cuarto, type IdCosa, type IdPuesto, type Mascota } from '../data/casa';
import { conLapiz } from './lapiz';
import { valorDe } from '../data/catalogo';
import { FINCA, type IdFinca } from '../data/finca';
import { NIVELES, topeFinca } from '../data/niveles';
import { sonar } from '../sonido';
import { fondo, frente, miniatura, mueble, vistaDe } from '../render/casona';
import { Paseo } from '../render/paseo';
import type { Mundo } from '../sim/mundo';

const numero = (n: number) => Math.round(n).toLocaleString('de-DE');
const nuevo = <K extends keyof HTMLElementTagNameMap>(t: K, clase = '', html = '') => { const x = document.createElement(t); x.className = clase; x.innerHTML = html; return x; };
/** La escarapela del orgullo. */
export const ORGULLO = '<svg class="orgullo" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13l-3 9 4-2 2 3 2-8zM16 13l3 9-4-2-2 3-2-8z" fill="#1d5f8a"/><circle cx="12" cy="9" r="8.4" fill="#c8352b"/><circle cx="12" cy="9" r="6" fill="#f2b632"/><path d="M12 4.6l1.3 2.8 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#fff7de"/></svg>';
const MOVIO = 'pachorio-movio';
const MIMOS: Record<Mascota, readonly string[]> = { gallo: ['Despertador infla el pecho.', 'Cantó. Son las tres de la tarde.', 'Se cree el dueño de la finca.'], mula: ['Terca se sentó. Ya se le pasará.', 'Dijo que no. Con todo el cuerpo.', 'Te quita el sombrero y se lo come.'], perro: ['Tocayo mueve la cola.', 'Se echa panza arriba y pide más.', 'Ya te trajo un palo.'], gato: ['Tinto ronronea, pero poquito.', 'Te deja una caricia. Una.', 'Tinto te mira. Y ya.'] };
/** Los premios de cada tamaño, para dar ganas de llegar. */
const DICEN = ['Dicen en la vereda que llegó gente nueva.', 'Los vecinos ya pasan a saludar.', 'El domingo hubo visita, y repitieron tinto.', 'En la vereda la ponen de ejemplo.', 'Ya le toman fotos desde la carretera.'];

/** Dónde anda cada mascota y cuánto le falta para cambiar de cuarto. */
interface Suelta { g: SVGGElement; va: Paseo; donde: Cuarto; cambia: number }
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
/** El paso y los descansos de cada mascota en el patio. */
const PASEAN: Record<Mascota, readonly [paso: number, descansa: readonly [number, number]]> = { gallo: [32, [1, 4.5]], mula: [21, [4, 11]], gato: [30, [2.5, 8]], perro: [58, [0.8, 3.5]] };

/** La casa por dentro: se entra tocándola en el mapa. */
export class CasaAbierta {
  readonly marco = nuevo('div', 'casa-abierta');
  private readonly escena = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  private readonly cuartos = nuevo('nav', 'cuartos');
  private readonly lista = nuevo('div', 'cosas');
  private readonly saldo = nuevo('strong');
  private readonly plata = nuevo('span', 'plata');
  private readonly pista = nuevo('p', 'pista', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M12 2l-3 3m3-3l3 3M12 22l-3-3m3 3l3-3M2 12l3-3m-3 3l3 3M22 12l-3-3m3 3l-3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Arrastra las cosas para moverlas</span>');
  private readonly nombre = nuevo('h2');
  private readonly avance = nuevo('p', 'avance');
  private readonly dicho = nuevo('p', 'dicho');
  private readonly barra = nuevo('div', 'mandos-cosa');
  private cuarto: Cuarto = 'afuera';
  private escogida: IdPuesto | null = null;
  private firma = '';
  private readonly cifras = nuevo('dl');
  private readonly sueltas = new Map<Mascota, Suelta>();
  private reloj = 0;

  constructor(private readonly mundo: Mundo, private readonly al: { cerrar(): void; bautizar(nombre: string): void; guardar(): void; moneda(): HTMLElement }) {
    const caja = nuevo('section', 'panel'), cab = nuevo('header'), titulo = nuevo('div'), cerrar = nuevo('button', 'cerrar', '×'), ver = nuevo('div', 'ver');
    this.marco.hidden = true; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'La casa'); caja.setAttribute('aria-modal', 'true');
    cerrar.setAttribute('aria-label', 'Salir de la casa'); cerrar.onclick = () => al.cerrar();
    this.marco.onclick = (e) => { if (e.target === this.marco) al.cerrar(); };
    titulo.append(conLapiz(this.nombre, () => mundo.nombre, (n) => { al.bautizar(n); this.nombre.textContent = mundo.nombre; }), this.avance); cab.append(titulo, this.plata, cerrar);
    this.dicho.setAttribute('role', 'status');
    ver.append(this.escena, this.barra, this.pista, this.dicho);
    caja.append(cab, this.cuartos, ver, this.lista); this.marco.append(caja);
    this.arrastrar();
  }

  get abierta() { return !this.marco.hidden; }
  abrir() { this.marco.hidden = false; this.escogida = null; this.firma = ''; this.dicho.textContent = ''; this.recibir(); this.pintar(); this.lista.scrollTop = 0; }
  /** El perro llega corriendo a donde uno esté. */
  private recibir() { const v = this.sueltas.get('perro'); if (v) this.pasar('perro', v, this.cuarto); }
  /** Los cuartos por donde anda: el perro, por toda la casa; los demás, solo afuera. */
  private andaPor(id: Mascota): Cuarto[] { return this.cuartosDe.filter((c) => id === 'perro' || c === 'afuera'); }
  /** Entra por un lado del cuarto. */
  private pasar(id: Mascota, v: Suelta, c: Cuarto) {
    v.donde = c; v.cambia = id === 'perro' ? 14 + Math.random() * 16 : 35 + Math.random() * 40;
    const izquierda = Math.random() < 0.5, y = c === 'afuera' ? 350 : 262;
    v.va = new Paseo(c === 'afuera' ? (izquierda ? 48 : 432) : izquierda ? 22 : 378, y, ...PASEAN[id], () => (c === 'afuera' ? { x: 48 + Math.random() * 384, y: 304 + Math.random() * 88 } : { x: 34 + Math.random() * 332, y: 214 + Math.random() * 76 }));
  }
  /** Las mascotas caminan por la casa mientras se la mira. */
  private soltarMascotas() {
    const capa = this.escena.querySelector('.muebles')!;
    for (const id of MASCOTAS) {
      let v = this.sueltas.get(id);
      if (!this.mundo.casa.cosas[id]) { v?.g.remove(); this.sueltas.delete(id); continue; }
      const por = this.andaPor(id);
      if (!por.length) { v?.g.remove(); continue; }
      if (!v) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.classList.add('mascota'); g.dataset.id = id; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `Consentir a ${nombreDe(id)}`);
        const { w, h } = cajaDe(id, 0, 0);
        g.innerHTML = `<rect x="${-Math.max(26, w / 2)}" y="${-Math.max(34, h)}" width="${Math.max(52, w)}" height="${Math.max(42, h + 8)}" fill="transparent"/><g class="lado"><ellipse cx="0" cy="-1" rx="${id === 'gallo' ? 10 : id === 'mula' ? 21 : 15}" ry="3.4" fill="rgba(20,20,15,.28)"/><g class="cuerpo">${mueble(id)}</g></g>`;
        v = { g, va: null!, donde: 'afuera', cambia: 0 }; this.sueltas.set(id, v);
        this.pasar(id, v, id === 'perro' ? this.cuarto : 'afuera');
      }
      if (v.donde === this.cuarto) { capa.append(v.g); this.ponerMascota(v); } else v.g.remove();
    }
    cancelAnimationFrame(this.reloj);
    if (!this.sueltas.size || QUIETO.matches) return;
    let antes = performance.now();
    const paso = (t: number) => {
      if (!this.abierta) return;
      const da = Math.min(0.1, (t - antes) / 1000); antes = t;
      for (const [id, v] of this.sueltas) {
        if ((v.cambia -= da) <= 0) {
          const otros = this.andaPor(id).filter((c) => c !== v.donde);
          if (!otros.length) v.cambia = 30; else { this.pasar(id, v, otros[Math.floor(Math.random() * otros.length)]!); if (v.donde === this.cuarto) capa.append(v.g); else v.g.remove(); }
        }
        if (v.donde === this.cuarto && v.g.parentNode) { v.va.avanzar(da); this.ponerMascota(v); }
      }
      this.reloj = requestAnimationFrame(paso);
    };
    this.reloj = requestAnimationFrame(paso);
  }
  /** La pone en su sitio, detrás de lo que está más cerca. */
  private ponerMascota({ g, va }: Suelta) {
    g.setAttribute('transform', `translate(${va.x.toFixed(1)} ${va.y.toFixed(1)})`); g.dataset.y = String(va.y);
    g.querySelector('.lado')!.setAttribute('transform', `scale(${Math.cos(va.rumbo) < 0 ? -1 : 1} 1)`);
    g.classList.toggle('anda', va.anda);
    const sigue = [...g.parentNode!.children].find((h) => h !== g && Number((h as SVGGElement).dataset.y) > va.y) ?? null;
    if (g.nextElementSibling !== sigue) g.parentNode!.insertBefore(g, sigue);
  }
  /** Un globito encima de lo que se tocó. */
  private contesta(g: Element, dice: string, alto = 0) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.classList.add('ladra'); if (alto) n.setAttribute('transform', `translate(0 ${-alto})`);
    const w = Math.max(34, dice.length * 4.3);
    n.innerHTML = `<path d="M${-w} -66h${w * 2}a8 8 0 018 8v12a8 8 0 01-8 8h${10 - w}l-8 8-4-8h${2 - w}a8 8 0 01-8-8v-12a8 8 0 018-8z" fill="#fff7de" stroke="#33241a" stroke-width="2"/><text y="-46.5" text-anchor="middle">${dice}</text>`;
    g.querySelector('.ladra')?.remove(); g.append(n); setTimeout(() => n.remove(), 1500);
  }
  /** El Yipao pita y tiembla con el motor prendido. */
  private pitar() {
    const g = this.escena.querySelector('.mueble[data-id=willys]'); if (!g) return;
    sonar('pito'); this.contesta(g, '¡Pi, piii!', 14);
    if (!QUIETO.matches) g.querySelector(':scope > g')?.animate([0, -2, 0.6, -1.6, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 170, iterations: 7 });
  }
  private apagado = false;
  /** Lo que hace cada adorno cuando lo tocan. */
  private jugar(id: IdPuesto, x?: number) {
    const g = this.escena.querySelector<SVGGElement>(`.mueble[data-id="${id}"] > g`); if (!g) return;
    if (id === 'willys') this.pitar();
    else if (id === 'materas') this.quebrar(g, x);
    else if (id === 'naranjo') this.sacudir(g);
    else if (id === 'fuente') this.pedirDeseo(g);
    else if (id === 'farol') { this.apagado = !this.apagado; sonar('clic'); this.alumbrar(); this.decir(this.apagado ? 'Farol apagado' : 'Farol prendido'); }
  }
  private alumbrar() { this.escena.querySelector('.mueble[data-id=farol] .luz')?.setAttribute('opacity', this.apagado ? '0' : '1'); }
  /** Se quiebra la matera que tocaron, y al rato ponen otra. */
  private quebrar(g: SVGGElement, x?: number) {
    const lejos = (m: Element) => { const q = m.getBoundingClientRect(); return Math.abs(q.left + q.width / 2 - x!); }, todas = [...g.querySelectorAll<SVGGElement>('.mt')];
    const m = x === undefined ? todas[Math.floor(Math.random() * todas.length)]! : todas.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
    sonar('quiebra'); this.decir('¡Uy, se quebró! Ya traen otra.');
    if (QUIETO.matches) return;
    const cx = Number(m.dataset.x), color = m.querySelector('.tiesto path')!.getAttribute('fill')!, todo = { duration: 3600 }, brota = { transform: 'scale(0)', opacity: 1, offset: 0.86, easing: 'cubic-bezier(.2, 1.5, .4, 1)' };
    const planta = m.querySelector<SVGGElement>('.planta')!, tiesto = m.querySelector<SVGGElement>('.tiesto')!;
    for (const p of [planta, tiesto]) p.style.transformOrigin = `${cx}px 0px`;
    tiesto.animate([{ opacity: 1 }, { opacity: 0, offset: 0.01 }, { opacity: 0, transform: 'scale(0)', offset: 0.85 }, brota, { transform: 'none', opacity: 1 }], todo);
    planta.animate([{ transform: 'none', opacity: 1, easing: 'ease-in' }, { transform: 'translate(3px, 9px) rotate(24deg)', opacity: 1, offset: 0.07 }, { transform: 'translate(3px, 9px) rotate(24deg)', opacity: 1, offset: 0.76 }, { transform: 'translate(3px, 9px) rotate(24deg)', opacity: 0, offset: 0.84 }, { transform: 'scale(0)', opacity: 0, offset: 0.85 }, brota, { transform: 'none', opacity: 1 }], todo);
    const trozos = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    trozos.innerHTML = `<ellipse cx="${cx}" cy="-1" rx="9" ry="2.6" fill="#5a3a22"/>${['M-4 -3L3 -4L1 3z', 'M-3 -3L4 -1L-1 3z', 'M-4 0L1 -4L4 2z', 'M-3 -2L3 -3L2 3L-2 2z', 'M-2 -3L4 0L-3 2z', 'M-3 1L0 -4L3 1z'].map((d) => `<path d="${d}" fill="${color}" stroke="#33241a" stroke-width=".5"/>`).join('')}`;
    g.append(trozos);
    trozos.querySelectorAll('path').forEach((t, k) => { const a = (k - 2.5) * 5.4, giro = (k % 2 ? 1 : -1) * (120 + k * 40); t.animate([{ transform: `translate(${cx + a * 0.4}px, -8px)`, easing: 'ease-out' }, { transform: `translate(${cx + a}px, ${-20 - (k % 3) * 4}px) rotate(${giro / 2}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${cx + a * 1.5}px, ${-1 + (k % 2) * 2}px) rotate(${giro}deg)` }], { duration: 460, fill: 'both' }); });
    trozos.animate([{ opacity: 1 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: 3000, fill: 'forwards' }).onfinish = () => trozos.remove();
  }
  /** Caen todas las naranjas, ruedan un poco y vuelven a salir. */
  private sacudir(g: SVGGElement) {
    sonar('caen'); this.decir('¡Cayeron todas! Alcanza para el jugo.');
    if (QUIETO.matches) return;
    g.animate([0, -2.2, 2.2, -1.6, 1.2, 0].map((a) => ({ transform: `scale(${ESCALA_AFUERA}) rotate(${a}deg)` })), { duration: 380 });
    g.querySelectorAll<SVGCircleElement>('.frutas circle').forEach((n, k) => {
      const cae = -4 + (k % 3) * 2.5 - Number(n.getAttribute('cy')), rueda = (k % 2 ? 1 : -1) * (3 + (k * 5) % 13), en = (dx: number, dy: number) => `translate(${dx}px, ${dy}px)`;
      n.style.transformBox = 'fill-box'; n.style.transformOrigin = 'center';
      n.animate([{ transform: en(0, 0), easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: en(0, cae), offset: 0.11, easing: 'ease-out' }, { transform: en(rueda * 0.5, cae - 9), offset: 0.15, easing: 'ease-in' }, { transform: en(rueda, cae), offset: 0.19 }, { transform: en(rueda * 1.3, cae), offset: 0.3 }, { transform: en(rueda * 1.3, cae), opacity: 1, offset: 0.72 }, { transform: en(rueda * 1.3, cae), opacity: 0, offset: 0.78 }, { transform: `${en(0, 0)} scale(0)`, opacity: 0, offset: 0.79 }, { transform: `${en(0, 0)} scale(0)`, opacity: 1, offset: 0.8, easing: 'cubic-bezier(.2, 1.4, .4, 1)' }, { transform: `${en(0, 0)} scale(1)`, opacity: 1 }], { duration: 4200, delay: 120 + k * 45 });
    });
  }
  /** Una moneda da vueltas en el aire y cae al agua. */
  private pedirDeseo(g: SVGGElement) {
    sonar('moneda'); this.decir('Pide un deseo. En voz baja.');
    if (QUIETO.matches) return;
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    n.innerHTML = '<g class="va"><g class="gira"><circle r="6" fill="#f2b632" stroke="#8a5a12" stroke-width="1.4"/><circle r="3.4" fill="#ffd95a"/></g></g><g class="salta" opacity="0"><ellipse cx="14" cy="-20" rx="9" ry="2.6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M8 -23l-4 -9M14 -24v-12M20 -23l4 -9" stroke="#e8f8fb" stroke-width="2.4" stroke-linecap="round"/></g>';
    g.append(n);
    n.querySelector('.va')!.animate([{ transform: 'translate(-34px, -8px)', easing: 'ease-out' }, { transform: 'translate(-8px, -92px)', offset: 0.5, easing: 'ease-in' }, { transform: 'translate(14px, -21px)', opacity: 1, offset: 0.98 }, { transform: 'translate(14px, -19px)', opacity: 0 }], { duration: 780, fill: 'forwards' });
    n.querySelector('.gira')!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.12)' }, { transform: 'scaleX(1)' }], { duration: 200, iterations: 4 });
    n.querySelector('.salta')!.animate([{ opacity: 1, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(-3px)', offset: 0.4 }, { opacity: 0, transform: 'translateY(2px)' }], { duration: 520, delay: 770 }).onfinish = () => n.remove();
  }
  private consentir(id: Mascota) {
    const v = this.sueltas.get(id)!, dichos = MIMOS[id];
    const { dice, suena, quieto } = CONTESTA_MASCOTA[id];
    v.va.quieto(quieto); sonar(suena);
    this.contesta(v.g, dice, id === 'mula' ? 18 : 0);
    this.decir(dichos[Math.floor(Math.random() * dichos.length)]!);
    if (QUIETO.matches) return;
    // La mula no brinca: se sienta, y se para cuando le da la gana.
    if (id === 'mula') { const c = v.g.querySelector<SVGGElement>('.cuerpo')!; c.style.transformOrigin = '-14px 0px'; c.animate([{ transform: 'none', easing: 'ease-in' }, { transform: 'translateY(5px) rotate(-17deg)', offset: 0.1 }, { transform: 'translateY(5px) rotate(-17deg)', offset: 0.85, easing: 'ease-out' }, { transform: 'none' }], { duration: 4200 }); return; }
    v.g.querySelector('.cuerpo')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 520, easing: 'ease-out' });
  }
  cerrar() { cancelAnimationFrame(this.reloj); (document.activeElement as HTMLElement | null)?.blur(); this.marco.hidden = true; }
  irAfuera() { this.cuarto = 'afuera'; }

  /** Lo que cambia solo: la plata y lo que ya alcanza. */
  actualizar() {
    if (!this.abierta) return;
    const m = this.mundo, hay = this.cuarto === 'afuera' ? m.orgullo : m.monedas, texto = m.sinFondo ? 'Sin fin' : numero(hay);
    if (this.saldo.textContent !== texto) this.saldo.textContent = texto;
    for (const b of this.lista.querySelectorAll<HTMLButtonElement>('[data-precio]')) { const no = Number(b.dataset.precio) > hay; if (b.disabled !== no) b.disabled = no; }
    // Un logro nuevo mientras se está adentro cambia la lista de lo que falta.
    if (this.cuarto === 'afuera') this.contar();
    if (this.cuarto === 'afuera' && this.van !== m.casa.hitos.length) this.listar();
  }
  private van = -1;
  /** Adentro solo hay mejoras: donde todavía no se venden, la casa se ve por fuera y ya. */
  private get cuartosDe(): Cuarto[] { return this.hayAqui.filter((c) => abierto(this.mundo.casa, this.mundo.finca, c)); }
  /** Los que puede llegar a tener en esta finca, abiertos o no. */
  private get hayAqui(): Cuarto[] {
    // Solo los cuartos donde hay algo por comprar o ya comprado.
    const m = this.mundo, sirve = (Object.keys(FINCA) as IdFinca[]).filter((id) => topeFinca(m.nivel, id) || m.finca[id]).map((id) => MUESTRA_MEJORA[id].cuarto);
    return (Object.keys(CUARTOS) as Cuarto[]).filter((c) => c === 'afuera' || sirve.includes(c));
  }
  private contar() {
    const m = this.mundo, fila = (a: string, b: string) => `<dt>${a}</dt><dd>${b}</dd>`, bodegas = [...m.bodegas];
    const html = fila('Trabajadores', numero([...m.casas].reduce((n, c) => n + m.vivenEn(c), 0)))
      + (m.campos.length ? fila('Campos sembrados', `${m.campos.filter((c) => c.variedad).length} de ${m.campos.length}`) : fila('Lotes', numero(m.lotes.size)))
      + fila('Cereza cogida', `${numero(m.totalDe(m.producido, 'cereza'))} kg`) + fila('Costales vendidos', numero(Object.values(m.vendido).reduce((a, n) => a + n, 0)))
      + (bodegas.length ? fila('En bodegas', `${numero(bodegas.reduce((n, b) => n + b.total, 0))} de ${numero(bodegas.reduce((n, b) => n + valorDe(b, 'cupo'), 0))} kg`) : '');
    if (this.cifras.innerHTML !== html) this.cifras.innerHTML = html;
  }

  private pintar(estrena?: IdPuesto) {
    const m = this.mundo, { casa } = m, fuera = this.cuarto === 'afuera', e = encanto(casa, m.nivel);
    this.nombre.textContent = m.nombre;
    // Afuera se gasta orgullo; adentro, monedas.
    this.plata.replaceChildren(fuera ? nuevo('span', 'ficha', ORGULLO) : this.al.moneda(), this.saldo, nuevo('small', '', fuera ? 'orgullo' : 'monedas'));
    const ids = Object.keys(FINCA) as IdFinca[], tope = (id: IdFinca) => Math.max(topeFinca(m.nivel, id), m.finca[id] ?? 0);
    const tiene = fuera ? e.tiene : ids.reduce((a, id) => a + (m.finca[id] ?? 0), 0), total = fuera ? e.total : ids.reduce((a, id) => a + tope(id), 0);
    this.avance.innerHTML = `<span><b>${TAMANOS[casa.tamano]!.nombre}</b> · ${fuera ? FAMA_CASA[e.puesto] : 'Mejoras de la finca'}</span>${total ? `<span><i style="--va:${Math.min(1, tiene / total)}"></i> ${tiene} de ${total}</span>` : ''}`;
    this.cuartos.replaceChildren(...this.hayAqui.map((c) => {
      const b = nuevo('button', '', CUARTOS[c]);
      if (!this.cuartosDe.includes(c)) {
        b.className = 'cerrado'; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>${CUARTOS[c]}`;
        const de = TAMANOS[TAMANO_DE[c]]!.nombre.toLowerCase(); b.setAttribute('aria-label', `${CUARTOS[c]}: se abre con la ${de}`);
        b.onclick = () => { if (this.cuarto !== 'afuera') { this.cuarto = 'afuera'; this.escogida = null; this.recibir(); this.pintar(); } this.lista.scrollTop = 0; this.decir(`${CUARTOS[c]}: se abre al ampliar a ${de}`); };
        return b;
      }
      b.setAttribute('aria-pressed', String(c === this.cuarto));
      b.onclick = () => { this.cuarto = c; this.escogida = null; this.recibir(); this.decir(''); this.pintar(); this.lista.scrollTop = 0; };
      return b;
    }));
    this.cuartos.hidden = this.hayAqui.length < 2;
    this.cuartos.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.dibujar(estrena); this.listar(); this.actualizar();
  }

  private dibujar(estrena?: IdPuesto) {
    const { casa, finca, mapa: { region } } = this.mundo, c = this.cuarto, firma = `${c}${casa.tamano}${casa.pintura}`, puestas = puestasEn(casa, finca, c), v = vistaDe(c);
    // El cuarto solo se vuelve a dibujar si cambió; los muebles, siempre.
    if (firma !== this.firma) { this.firma = firma; this.escena.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); this.escena.innerHTML = `<g>${fondo(region, c, casa)}</g><g class="muebles"></g><g pointer-events="none">${frente(region, c, casa)}</g>`; }
    this.escena.querySelector('.muebles')!.innerHTML = puestas.map(({ id, x, y }) => {
      const { w, h, y: alto } = cajaDe(id, 0, 0);
      return `<g class="mueble${id === this.escogida ? ' escogido' : ''}${id === estrena ? ' estrena' : ''}" data-id="${id}" data-y="${y}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${nombreDe(id)}. Se mueve arrastrando o con las flechas"><rect class="toque" x="${-Math.max(w, 34) / 2 - 3}" y="${alto - 4}" width="${Math.max(w, 34) + 6}" height="${Math.max(h, 30) + 8}" rx="6"/><g>${mueble(id)}</g>${id === this.escogida ? `<g class="asa" transform="translate(0 ${alto - 4})"><circle r="11"/><path d="M0 -6V6M-6 0H6M-2 -4L0 -6 2 -4M-2 4L0 6 2 4M-4 -2L-6 0 -4 2M4 -2L6 0 4 2"/></g>` : ''}</g>`;
    }).join('');
    if (QUIETO.matches) this.escena.pauseAnimations();
    this.alumbrar();
    this.soltarMascotas();
    this.escena.setAttribute('aria-label', `${CUARTOS[c]} de la casa`);
    const id = this.escogida;
    this.pista.hidden = !!id || !puestas.length || !!localStorage.getItem(MOVIO);
    this.barra.hidden = !id;
    if (!id) return;
    const b = nuevo('button', '', 'Guardar');
    b.onclick = () => { this.mundo.guardarCosa(id, true); this.escogida = null; this.al.guardar(); this.decir(`${nombreDe(id)}: queda en el cuarto de San Alejo. Sácalo cuando quieras`); this.pintar(); };
    this.barra.replaceChildren(nuevo('span', '', nombreDe(id)), b);
  }

  /** Los muebles se corren con el dedo, el ratón o las flechas. */
  private arrastrar() {
    const s = this.escena, en = (e: PointerEvent) => { const q = s.getBoundingClientRect(); const v = vistaDe(this.cuarto); return { x: v.x + (e.clientX - q.left) * v.w / q.width, y: v.y + (e.clientY - q.top) * v.h / q.height }; };
    let va: { id: IdPuesto; dx: number; dy: number; g: SVGGElement; x: number; y: number; movido: boolean; con: number } | null = null;
    s.addEventListener('pointerdown', (e) => {
      if (va) return;
      const suelta = (e.target as Element).closest<SVGGElement>('.mascota');
      if (suelta) { this.consentir(suelta.dataset.id as Mascota); return; }
      const g = (e.target as Element).closest<SVGGElement>('.mueble');
      if (!g) { if (this.escogida) { this.escogida = null; this.dibujar(); } return; }
      const id = g.dataset.id as IdPuesto, p = en(e), q = puestasEn(this.mundo.casa, this.mundo.finca, this.cuarto).find((z) => z.id === id)!;
      va = { id, g, dx: q.x - p.x, dy: q.y - p.y, x: q.x, y: q.y, movido: false, con: e.pointerId };
      s.setPointerCapture(e.pointerId); g.classList.add('alzado');
    });
    s.addEventListener('pointermove', (e) => {
      if (!va || e.pointerId !== va.con) return;
      const p = en(e), q = acomodar(va.id, p.x + va.dx, p.y + va.dy);
      if (!va.movido && Math.hypot(q.x - va.x, q.y - va.y) < 4) return;
      va.movido = true; va.x = q.x; va.y = q.y; va.g.setAttribute('transform', `translate(${q.x} ${q.y})`);
    });
    const soltar = (e: PointerEvent) => {
      if (!va || e.pointerId !== va.con) return;
      const { id, x, y, movido } = va; va = null;
      if (movido) { localStorage.setItem(MOVIO, '1'); if (this.mundo.correrCosa(id, x, y)) { const q = this.mundo.casa.cosas[id]!; this.decir(Math.hypot(q.x - x, q.y - y) > 12 ? 'Ahí no cabía: quedó en el sitio libre más cercano' : ''); } this.al.guardar(); this.escogida = id; } else this.escogida = this.escogida === id ? null : id;
      this.dibujar();
      if (!movido) this.jugar(id, e.clientX);
    };
    s.addEventListener('pointerup', soltar); s.addEventListener('pointercancel', soltar);
    s.addEventListener('keydown', (e) => {
      const suelta = (e.target as Element).closest<SVGGElement>('.mascota');
      if (suelta && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.consentir(suelta.dataset.id as Mascota); return; }
      const id = (e.target as Element).closest<SVGGElement>('.mueble')?.dataset.id as IdPuesto | undefined, d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
      if (!id || (!d && e.key !== 'Enter')) return;
      e.preventDefault();
      const q = puestasEn(this.mundo.casa, this.mundo.finca, this.cuarto).find((z) => z.id === id)!;
      if (d) { this.mundo.correrCosa(id, q.x + d[0]!, q.y + d[1]!); this.al.guardar(); }
      this.escogida = id; this.dibujar();
      this.escena.querySelector<SVGGElement>(`[data-id="${id}"]`)?.focus();
      if (!d) this.jugar(id);
    });
  }

  private callar = 0;
  private decir(t: string) {
    clearTimeout(this.callar); this.callar = window.setTimeout(() => { this.dicho.textContent = ''; }, 3500);
    this.dicho.textContent = t; if (t) this.dicho.animate([{ opacity: 0, transform: 'translate(-50%, 6px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], 180); }

  /** Compra algo y lo celebra si la casa subió de fama. */
  private comprar(hacer: () => boolean, dice: string, id?: IdPuesto) {
    const m = this.mundo, antes = encanto(m.casa, m.nivel).puesto, estaba = this.cuarto;
    if (!hacer()) return;
    this.al.guardar();
    const e = encanto(m.casa, m.nivel).puesto;
    this.decir(e > antes ? `${dice.startsWith('Ya hay') ? `${dice}. ` : ''}${FAMA_CASA[e]}. ${DICEN[e]}` : dice);
    this.escogida = estaba === 'afuera' && id && !esMascota(id) ? id : null; this.pintar(id);
    if (!id) this.escena.animate([{ transform: 'scale(.985)', filter: 'brightness(1.25)' }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'ease-out' });
  }

  private fila(dibujo: string, nombre: string, dice: string, boton: { texto: string; precio?: number; hacer?: () => void; hecho?: boolean }) {
    const f = nuevo('article'), t = nuevo('div', 'dice', `<strong>${nombre}</strong><small>${dice}</small>`), d = nuevo('span', 'mini', dibujo);
    f.append(d, t);
    if (boton.hacer) {
      const b = nuevo('button', boton.hecho ? 'suave' : '', boton.precio === undefined ? boton.texto : '');
      if (boton.precio !== undefined) { b.append(this.cuarto === 'afuera' ? nuevo('span', 'ficha', ORGULLO) : this.al.moneda(), numero(boton.precio)); b.dataset.precio = String(boton.precio); b.setAttribute('aria-label', `${boton.texto} ${nombre.toLowerCase()} por ${numero(boton.precio)} ${this.cuarto === 'afuera' ? 'de orgullo' : 'monedas'}`); }
      b.onclick = boton.hacer; f.append(b);
    } else f.append(nuevo('span', 'ya', boton.texto));
    return f;
  }

  private listar() {
    const m = this.mundo, { casa } = m, c = this.cuarto, todo = c === 'afuera' ? this.deAfuera() : this.deAdentro(c);
    this.contar();
    const guardadas = puestasEn(casa, m.finca, c, true).filter((p) => p.guardada);
    if (guardadas.length) todo.push(nuevo('h3', '', 'En el cuarto de San Alejo'), ...guardadas.map(({ id }) => this.fila(miniatura(id), nombreDe(id), 'Guardado, pero tuyo.', { texto: 'Sacar', hecho: true, hacer: () => { m.guardarCosa(id, false); this.al.guardar(); this.decir(''); this.pintar(id); } })));
    if (c === 'afuera') todo.push(nuevo('h3', '', 'Tu finca'), this.cifras);
    const donde = this.lista.scrollTop;
    this.lista.replaceChildren(...todo); this.lista.scrollTop = donde; this.van = casa.hitos.length;
  }

  /** Las mejoras de siempre, que cambian la finca. Se pagan con monedas. */
  private deAdentro(c: Cuarto): HTMLElement[] {
    const m = this.mundo, todo: HTMLElement[] = [], ids = (Object.keys(MUESTRA_MEJORA) as IdFinca[]).filter((id) => MUESTRA_MEJORA[id].cuarto === c);
    const venden = ids.filter((id) => m.precioFinca(id) !== null), tiene = ids.filter((id) => m.finca[id]);
    if (venden.length) todo.push(nuevo('h3', '', 'Mejoras para la finca'), nuevo('p', 'nota', 'Las compras una vez y ayudan a toda la finca, solas y para siempre.'), ...venden.map((id) => {
      const n = m.finca[id] ?? 0, { etapas, valores, ver } = FINCA[id], k = `${id}-${n + 1}` as IdPuesto;
      return this.fila(miniatura(k), ver(valores[n + 1]!), `${n ? `<b>Sube al nivel ${n + 1}.</b> ` : ''}${etapas[n]![0]}: ${etapas[n]![1].replace(/^./, (l) => l.toLowerCase())}`, { texto: 'Comprar', precio: m.precioFinca(id)!, hacer: () => this.comprar(() => m.mejorarFinca(id), `Listo. ${ver(valores[n + 1]!)}`, k) });
    }));
    if (tiene.length) todo.push(nuevo('h3', '', 'Ya le sirven a la finca'), ...tiene.map((id) => { const n = m.finca[id]!, { etapas, valores, ver } = FINCA[id]; return this.fila(miniatura(`${id}-${n}`), ver(valores[n]!), etapas[n - 1]![0], { texto: m.topada(id) || m.precioFinca(id) !== null ? `Nivel ${n}` : 'Al máximo' }); }));
    const sube = ids.find((id) => m.topada(id)), otra = sube && NIVELES.find((x) => topeFinca(x, sube) > (m.finca[sube] ?? 0));
    if (otra) todo.push(nuevo('p', 'nota', `${venden.length || tiene.length ? 'Las mejoras siguen' : 'Las mejoras de la casa empiezan'} ${otra.donde}.`));
    return todo;
  }

  /** La casa por fuera: solo se ve, y se paga con orgullo. */
  private deAfuera(): HTMLElement[] {
    const m = this.mundo, { casa } = m, todo: HTMLElement[] = [], precio = m.precioCasa(), sigue = TAMANOS[casa.tamano + 1];
    if (precio !== null && sigue) {
      const nuevos = this.hayAqui.filter((c) => TAMANO_DE[c] === casa.tamano + 1 && !this.cuartosDe.includes(c)).map((c) => `${c === 'sala' || c === 'alcoba' ? 'la' : 'el'} ${CUARTOS[c].toLowerCase()}`), abre = nuevos.join(' y ');
      const f = this.fila('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12L12 4l9 8M6 10v10h12V10M12 18v-6m-3 2.6L12 12l3 2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>', `Ampliar a ${sigue.nombre.toLowerCase()}`, `${sigue.dice}${abre ? ` <b>Abre ${abre}</b>` : ''}`, { texto: 'Ampliar', precio, hacer: () => this.comprar(() => m.ampliarCasa(), abre ? `Ya hay ${abre}` : sigue.dice) });
      f.classList.add('grande'); todo.push(f);
    } else if (sigue) { const n = NIVELES[topeCasa(m.nivel)]; todo.push(nuevo('p', 'nota', `${TAMANOS[casa.tamano]!.nombre}: aquí ya no crece más.${n ? ` ${n.donde.replace(/^./, (l) => l.toUpperCase())} puede ser más grande.` : ''}`)); }
    const venden = cosasPara(m.nivel).filter((id) => !casa.cosas[id]);
    if (venden.length) todo.push(nuevo('h3', '', 'Para decorar'), ...venden.map((id: IdCosa) => this.fila(miniatura(id), COSAS[id].nombre, COSAS[id].dice, { texto: 'Comprar', precio: COSAS[id].precio, hacer: () => this.comprar(() => m.comprarCosa(id), id === 'perro' ? 'Ya anda suelto por toda la casa. Tócalo para consentirlo' : esMascota(id) ? `Ya anda por el patio y por la finca. Tóca${id === 'mula' ? 'la' : 'lo'}` : 'Arrástralo para moverlo', id) })));
    const muestras = nuevo('div', 'acabados');
    pinturasDe(m.mapa.region).forEach((t, i) => {
      const puesto = casa.pintura === i, tiene = !i || casa.tiene.includes(i), vale = PRECIO_PINTURA[i]!, b = nuevo('button');
      b.innerHTML = `<i style="background:linear-gradient(${t.muro} 0 52%, ${t.zocalo} 52% 76%, ${t.madera} 76%)"></i><strong>${t.nombre}</strong><small>${puesto ? 'Puesta' : tiene ? 'Tuya' : `${vale} de orgullo`}</small>`;
      b.setAttribute('aria-pressed', String(puesto)); if (!tiene) b.dataset.precio = String(vale);
      b.onclick = () => { if (!puesto) this.comprar(() => m.pintar(i), 'Quedó como nueva'); };
      muestras.append(b);
    });
    todo.push(nuevo('h3', '', 'Pintura'), muestras);
    // Lo siguiente que da orgullo: las metas, la próxima marca de ventas y lo que falta por aprender.
    const faltan = m.logros.filter((h) => !casa.hitos.includes(h.id)), primeros = ['meta', 'vende', 'aprende'].flatMap((k) => faltan.filter((h) => h.id.startsWith(k)).slice(0, k === 'vende' ? 1 : 2));
    if (primeros.length && !m.sinFondo) { const l = nuevo('ul', 'ganar'); l.append(...primeros.map((h) => nuevo('li', '', `<span>${h.texto}</span><strong>+${h.vale}</strong>`))); todo.push(nuevo('h3', '', 'Cómo ganar orgullo'), l); }
    return todo;
  }
}
