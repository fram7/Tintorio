import type { IdNivel } from './niveles';
import type { Variedad } from './catalogo';

/** Una finca ya armada por región, para el modo de pruebas. Cada pieza: tipo, x, y, hacia dónde mira y, si lo lleva, filtro, comprador, pedido o boca, y hacia dónde dobla la entrega. */
export interface Muestra { campos: (Variedad | null)[]; piezas: string }
export const MUESTRAS: Record<IdNivel, Muestra> = {
  valle: {
    campos: ['castillo', 'castillo'],
    piezas: 'recibo 30 45 0,casa 30 47 0,brazo 32 45 0,despulpadora 33 45 0,brazo 35 45 0,tanque 36 45 0,brazo 38 45 0,lavadora 39 45 0,brazo 41 45 0,brazo 42 47 1,brazo 41 48 2,'
      + 'muelle 38 47 0 federacion,casa 27 47 0,recibo 37 53 0,casa 37 55 0,brazo 37 52 3,puente 37 50 3,puente 37 51 3,banda 37 49 3,banda 37 48 2,banda 36 48 2,banda 35 48 2,'
      + 'banda 34 48 2,brazo 34 47 3,casa 39 57 0,brazo 33 47 1,compostera 32 48 0,brazo 34 49 0,banda 35 49 1,puente 35 50 1,puente 35 51 1,brazo 35 52 1,marquesina 42 44 0,'
      + 'ensacadora 42 48 0',
  },
  cauca: {
    campos: ['castillo', 'caturra', 'caturra', 'caturra', 'caturra', null],
    piezas: 'casa 30 60 0,recibo 33 60 0,brazo 35 60 0,despulpadoraHoney 36 60 0,brazo 38 60 0,brazo 48 60 0,muelle 55 61 0 tostadora,casa 30 63 0,brazo 37 59 3,compostera 37 57 0,'
      + 'brazo 36 58 2,trilladora 49 60 0,brazo 51 60 0,ensacadora 52 60 0,brazo 54 61 0,recibo 33 63 0,brazo 35 63 0,despulpadoraHoney 36 63 0,brazo 38 63 0,brazo 48 63 0,'
      + 'trilladora 49 63 0,brazo 51 63 0,ensacadora 52 63 0,brazo 54 63 0,casa 27 63 0,brazo 37 65 1,compostera 37 66 0,brazo 36 66 2,recibo 33 71 0,casa 30 71 0,brazo 35 71 0,'
      + 'despulpadoraHoney 36 71 0,brazo 38 71 0,marquesina 39 71 0,brazo 42 71 0,trilladora 43 71 0,brazo 45 71 0,ensacadora 46 71 0,brazo 48 71 0,banda 49 71 0,banda 50 71 0,'
      + 'banda 51 71 0,banda 52 71 0,banda 53 71 0,banda 54 71 0,banda 55 71 3,banda 55 70 3,banda 55 69 3,banda 55 68 3,banda 55 67 3,banda 55 66 3,banda 55 65 3,brazo 55 64 3,'
      + 'brazo 36 73 1,compostera 35 74 0,brazo 37 74 0,casa 30 78 0,recibo 71 66 0,casa 70 69 0,brazo 71 65 3,banda 71 64 2,garrucha 70 64 2 entra,garrucha 57 64 2 sale,'
      + 'marquesina 39 60 0,brazo 42 60 0,banda 43 60 0,banda 44 60 0,banda 45 60 0,banda 46 60 0,banda 47 60 0,marquesina 39 63 0,brazo 42 63 0,banda 43 63 0,banda 44 63 0,'
      + 'banda 45 63 0,banda 46 63 0,banda 47 63 0,gancho 37 56 3 abono,bodega 37 54 0,gancho 49 59 3 cisco,bodega 49 57 0,gancho 49 65 1 cisco,bodega 49 66 0,gancho 43 70 3 cisco,bodega 43 68 0',
  },
  huila: {
    campos: ['castillo', 'castillo', 'sl28', 'sl28', 'castillo', null, null, null, null, null, 'castillo', null],
    piezas: 'casa 33 77 0,recibo 36 77 0,brazo 38 77 0,despulpadoraHoney 39 77 0,brazo 41 77 0,marquesina 42 77 0,brazo 45 77 0,trilladora 46 77 0,brazo 48 77 0,ensacadora 49 77 0,'
      + 'brazo 51 78 0,muelle 52 78 0 tostadora,casa 30 86 0,recibo 36 80 0,brazo 38 80 0,despulpadoraHoney 39 80 0,brazo 41 80 0,marquesina 42 80 0,brazo 45 80 0,trilladora 46 80 0,'
      + 'brazo 48 80 0,ensacadora 49 80 0,brazo 51 80 0,casa 34 85 0,recibo 36 83 0,brazo 38 83 0,despulpadoraHoney 39 83 0,brazo 41 83 0,marquesina 42 83 0,brazo 45 83 0,'
      + 'trilladora 46 83 0,brazo 48 83 0,ensacadora 49 83 0,brazo 51 83 0,banda 52 83 3,banda 52 82 3,brazo 52 81 3,casa 34 92 0,gancho 39 85 1 pulpa,banda 39 86 0,banda 40 86 0,'
      + 'banda 41 86 0,banda 42 86 0,banda 43 86 0,banda 44 86 0,brazo 45 86 0,compostera 46 86 0,brazo 45 87 2,casa 33 60 0,recibo 36 60 0,brazo 38 60 0,biorreactor 39 60 0,'
      + 'brazo 41 60 0,camas 42 60 0,brazo 45 60 0,trilladora 46 60 0,brazo 48 60 0,ensacadora 49 60 0,brazo 51 61 0,muelle 52 61 0 exportador,casa 33 63 0,recibo 36 63 0,'
      + 'brazo 38 63 0,biorreactor 39 63 0,brazo 41 63 0,camas 42 63 0,brazo 45 63 0,trilladora 46 63 0,brazo 48 63 0,ensacadora 49 63 0,brazo 51 63 0,casa 30 60 0,casa 31 104 0,'
      + 'recibo 36 103 0,brazo 38 103 0,despulpadoraHoney 39 103 0,brazo 41 103 0,marquesina 42 103 0,brazo 45 103 0,trilladora 46 103 0,brazo 48 103 0,ensacadora 49 103 0,'
      + 'brazo 51 104 0,muelle 52 104 0 tostadora,casa 33 107 0,recibo 36 106 0,brazo 38 106 0,biorreactor 39 106 0,brazo 41 106 0,camas 42 106 0,brazo 45 106 0,'
      + 'trilladora 46 106 0,brazo 48 106 0,ensacadora 49 106 0,brazo 51 106 0,casa 33 118 0,casa 33 115 0,recibo 36 118 0,brazo 38 118 0,despulpadora 39 118 0,brazo 41 118 0,'
      + 'tanque 42 118 0,brazo 44 118 0,lavadora 45 118 0,brazo 47 118 0,marquesina 48 118 0,brazo 51 118 0,trilladora 52 118 0,brazo 52 120 1,zaranda 52 121 0,brazo 52 123 1,'
      + 'zaranda 52 124 0,brazo 52 126 1,ensacadora 52 127 0,brazo 52 129 1,muelle 52 130 0 tostadora,gancho 40 76 3 pulpa,bodega 40 74 0,gancho 46 88 1 abono,bodega 46 89 0,gancho 46 59 3 cisco,bodega 46 57 0,gancho 46 65 1 cisco,bodega 46 66 0,gancho 46 108 1 cisco,bodega 46 109 0,gancho 39 117 3 pulpa,bodega 39 115 0,gancho 46 76 3 cisco,bodega 46 74 0,gancho 52 117 3 cisco,bodega 52 115 0,gancho 51 121 2 pasilla,bodega 49 121 0,brazo 46 85 1,gancho 40 82 1 pulpa 1,banda 39 82 2,banda 38 82 2,banda 37 82 2,brazo 36 82 2,bodega 34 82 0,gancho 40 105 1 pulpa 1,banda 39 105 2,banda 38 105 2,banda 37 105 2,brazo 36 105 2,bodega 34 105 0,gancho 46 102 3 cisco,bodega 46 100 0,gancho 46 79 3 cisco 3,subterraneo 45 79 2 entra,subterraneo 41 79 2 sale,banda 40 79 2,banda 39 79 2,banda 38 79 2,banda 37 79 2,brazo 36 79 2,bodega 34 79 0',
  },
  sierra: {
    campos: ['castillo', 'geisha', null, 'geisha', 'castillo', null, null, null, null, null, null, null, null, null],
    piezas: 'casa 43 54 0,recibo 45 52 0,brazo 47 52 0,biorreactor 48 52 0,brazo 50 52 0,camas 51 52 0,brazo 54 52 0,trilladora 55 52 0,brazo 57 52 0,ensacadora 58 52 0,brazo 60 52 0,'
      + 'muelle 61 51 0 tostadora,casa 43 58 0,recibo 45 56 0,brazo 47 56 0,biorreactor 48 56 0,brazo 50 56 0,camas 51 56 0,brazo 54 56 0,trilladora 55 56 0,brazo 57 56 0,'
      + 'ensacadora 58 56 0,brazo 60 56 0,banda 61 56 3,banda 61 55 3,brazo 61 54 3,casa 43 60 0,recibo 62 59 0,casa 62 57 0,brazo 61 59 2,despulpadora 59 59 0,brazo 58 59 2,'
      + 'tanque 56 59 0,brazo 55 59 2,lavadora 53 59 0,brazo 52 59 2,marquesina 49 59 0,brazo 48 59 2,trilladora 46 59 0,brazo 46 61 1,zaranda 46 62 0,brazo 46 64 1,'
      + 'zaranda 46 65 0,brazo 48 65 0,tostador 49 65 0,brazo 49 67 1,empacadora 48 68 0,brazo 49 70 1,banda 49 71 0,banda 50 71 0,banda 51 71 0,brazo 52 71 0,muelle 53 69 0 federacion,largo 50 67 1,dosificadora 50 69 0,brazo 52 69 0,recibo 60 44 0,casa 58 46 0,brazo 62 44 0,'
      + 'cofermentador 63 44 0,tienda 63 41 0 naranja,brazo 63 43 1,brazo 65 44 0,secadora 66 44 0,brazo 69 44 0,trilladora 70 44 0,brazo 72 44 0,ensacadora 73 44 0,brazo 73 46 1,'
      + 'muelle 73 47 0 exportador,recibo 86 33 0,brazo 88 33 0,biorreactor 89 33 0,brazo 91 33 0,camas 92 33 0,brazo 95 33 0,trilladora 96 33 0,brazo 98 33 0,ensacadora 99 33 0,'
      + 'brazo 101 33 0,muelle 102 33 0 exportador,casa 86 35 0,casa 86 37 0,gancho 70 43 3 cisco,bodega 70 41 0,gancho 96 32 3 cisco,bodega 96 30 0,gancho 55 54 1 cisco 3,gancho 55 55 3 cisco 1,bodega 56 54 0,gancho 60 61 1 pulpa 3,banda 61 61 0,banda 62 61 0,banda 63 61 0,banda 64 61 0,brazo 65 61 0,bodega 66 61 0,gancho 47 61 1 cisco 3,banda 48 61 1,brazo 48 62 1,bodega 48 63 0,gancho 45 62 2 pasilla,bodega 43 62 0,gancho 45 66 2 pasilla 1,bodega 44 64 0',
  },
};
