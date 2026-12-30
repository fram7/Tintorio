/** Direcciones en sentido horario: este, sur, oeste, norte. */
export type Dir = 0 | 1 | 2 | 3;
export const DX = [1, 0, -1, 0] as const;
export const DY = [0, 1, 0, -1] as const;
export const opuesta = (d: Dir): Dir => ((d + 2) % 4) as Dir;
export const girar = (d: Dir, pasos = 1): Dir => ((((d + pasos) % 4) + 4) % 4) as Dir;
