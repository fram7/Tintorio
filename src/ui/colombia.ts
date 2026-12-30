import type { IdNivel } from '../data/niveles';

/** Colombia a mano alzada: de longitud y latitud a un dibujo de 372 × 411. */
const OESTE = -81.5, NORTE = 12.7, GRADO = 30;
export const ANCHO = 372, ALTO = 411;
const en = ([lon, lat]: readonly [number, number]) => [Math.round((lon - OESTE) * GRADO), Math.round((NORTE - lat) * GRADO)] as const;
type Linea = readonly (readonly [number, number])[];

const BORDE: Linea = [
  [-71.66, 12.46], [-71.14, 12.1], [-71.33, 11.85], [-71.97, 11.67], [-72.23, 11.11], [-72.6, 10.8], [-72.9, 10.45], [-73, 9.8], [-73.35, 9.2], [-72.8, 9.1], [-72.7, 8.6], [-72.4, 8.4], [-72.45, 7.42], [-71.9, 7],
  [-70.7, 7.1], [-70.1, 6.97], [-69.4, 6.1], [-67.5, 6.2], [-67.8, 5.3], [-67.85, 4.5], [-67.3, 3.35], [-67.8, 2.85], [-67.2, 2.25], [-66.87, 1.23], [-67.5, 1.9], [-69.8, 1.7], [-69.85, 1.1], [-69.2, 1], [-70.05, .55], [-70, -.2],
  [-69.4, -1.1], [-69.95, -4.2], [-70.7, -3.75], [-70.05, -2.7], [-71.4, -2.35], [-73.1, -2.3], [-73.65, -1.25], [-74.4, -.5], [-75.1, -.05], [-76.3, .4], [-77.4, .4], [-77.65, .8], [-78.85, 1.4], [-79, 1.65], [-78.6, 1.8], [-78.6, 2.3],
  [-77.7, 2.65], [-77.1, 3.85], [-77.5, 4.1], [-77.3, 4.7], [-77.5, 5.6], [-77.48, 6.7], [-77.9, 7.2], [-77.35, 7.6], [-77.4, 8.55], [-76.85, 8.1], [-76.75, 8.6], [-76.3, 8.95], [-75.7, 9.45], [-75.5, 10.6], [-74.9, 11.1], [-74.25, 11],
  [-74.2, 11.3], [-73.4, 11.25], [-72.6, 11.7], [-72.2, 12],
];
const TIERRAS: Record<IdNivel, Linea> = {
  valle: [[-77.4, 4.05], [-76.95, 3.15], [-76.2, 3.15], [-75.9, 4.2], [-75.75, 4.95], [-76.3, 4.85], [-76.7, 4.2]],
  cauca: [[-78, 2.6], [-77.5, 2], [-76.6, 1.65], [-75.95, 2.35], [-76.05, 3.1], [-76.95, 3.1], [-77.35, 3.15]],
  huila: [[-76.5, 1.65], [-75.9, 1.5], [-74.6, 3.3], [-74.85, 3.75], [-75.5, 3.2], [-75.95, 2.35]],
  sierra: [[-74.25, 11.25], [-73.2, 11.2], [-73.05, 10.6], [-73.7, 10.15], [-74.3, 10.6]],
};
const PINES: Record<IdNivel, readonly [number, number]> = { valle: [-76.4, 3.95], cauca: [-76.75, 2.5], huila: [-75.55, 2.45], sierra: [-73.7, 10.75] };
/** Dónde va el letrero de cada finca, en partes del dibujo: `lado` es el borde del que sale. */
export const LETREROS: Record<IdNivel, { lado: 'izquierda' | 'derecha'; y: number }> = {
  sierra: { lado: 'izquierda', y: 58 }, valle: { lado: 'izquierda', y: 246 }, cauca: { lado: 'izquierda', y: 322 }, huila: { lado: 'derecha', y: 300 },
};
const CORDILLERAS: Linea[] = [
  [[-77.3, 1.3], [-76.95, 2.9], [-76.55, 4.4], [-76.1, 6], [-75.95, 7.5]], [[-76.4, 2.7], [-75.8, 3.9], [-75.35, 5.2], [-75.1, 6.6], [-74.9, 7.6]], [[-75.4, 1.5], [-74.4, 3.2], [-73.7, 4.8], [-72.9, 6.2], [-73, 7.5], [-73.2, 8.7]],
];
const RIOS: Linea[] = [
  [[-76.3, 1.9], [-75.3, 2.9], [-74.8, 4.2], [-74.6, 6], [-73.9, 7.8], [-74.5, 9.3], [-74.8, 11]], [[-76.5, 2.2], [-76.4, 3.6], [-75.9, 4.9], [-75.7, 6.4], [-75.2, 7.9], [-74.5, 9.2]],
];

const punto = (p: readonly [number, number]) => en(p).join(' ');
const recta = (l: Linea) => `M${l.map(punto).join('L')}`;
/** Pasa suave por los puntos. */
const curva = (l: Linea) => { const p = l.map(en); let d = `M${p[0]!.join(' ')}`; for (let i = 1; i < p.length - 1; i++) { const [a, b] = p[i]!, [c, e] = p[i + 1]!; d += `Q${a} ${b} ${(a + c) / 2} ${(b + e) / 2}`; } return `${d}L${p.at(-1)!.join(' ')}`; };

/** El dibujo del mapa. `abiertas` son las fincas a donde ya se puede ir, y `aqui`, la que se está jugando. */
export function dibujarColombia(orden: readonly IdNivel[], abiertas: ReadonlySet<IdNivel>, aqui: IdNivel | null): string {
  const montes = CORDILLERAS.flatMap((l) => l.slice(1).flatMap(([x, y], i) => [0.15, 0.5, 0.85].map((t) => en([l[i]![0] + (x - l[i]![0]) * t, l[i]![1] + (y - l[i]![1]) * t]))));
  const ruta = orden.map((id) => PINES[id]), hasta = Math.max(1, orden.filter((id) => abiertas.has(id)).length);
  return `<svg viewBox="0 0 ${ANCHO} ${ALTO}" aria-hidden="true">
    <path d="${recta(BORDE)}Z" transform="translate(3 6)" fill="#4f8fa8" stroke="#4f8fa8" stroke-width="5" stroke-linejoin="round"/>
    <path d="${recta(BORDE)}Z" fill="#8fb566" stroke="#33241a" stroke-width="2.4" stroke-linejoin="round"/>
    ${orden.map((id) => `<path d="${recta(TIERRAS[id])}Z" fill="${abiertas.has(id) ? { valle: '#f2b632', cauca: '#e58a4c', huila: '#7fc4a0', sierra: '#eef6f8' }[id] : '#a9b98c'}" stroke="#33241a" stroke-width="1.3" stroke-linejoin="round"/>`).join('')}
    ${montes.map(([x, y]) => `<path d="M${x - 5} ${y + 3}l5-8 5 8z" fill="#5c7a45"/><path d="M${x} ${y - 5}l5 8h-5z" fill="#46603a"/>`).join('')}
    ${RIOS.map((l) => `<path d="${curva(l)}" fill="none" stroke="#3f8fb5" stroke-width="2" stroke-linecap="round"/>`).join('')}
    <path d="${recta(ruta)}" fill="none" stroke="#33241a" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" opacity=".45"/>
    ${hasta > 1 ? `<path d="${recta(ruta.slice(0, hasta))}" fill="none" stroke="#c8352b" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>` : ''}
    ${orden.map((id) => { const [x, y] = en(PINES[id]), l = LETREROS[id]; return `<path d="M${l.lado === 'izquierda' ? 104 : ANCHO - 104} ${l.y}L${x} ${y}" stroke="#33241a" stroke-width="1.6"/>`; }).join('')}
    ${orden.map((id) => { const [x, y] = en(PINES[id]); return `<circle cx="${x}" cy="${y}" r="${id === aqui ? 9 : 7}" fill="${id === aqui ? '#c8352b' : abiertas.has(id) ? '#2f6f4f' : '#8b8371'}" stroke="#fff7de" stroke-width="2.4"/>`; }).join('')}
  </svg>`;
}
