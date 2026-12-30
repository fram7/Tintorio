/** Lo que dice el panel de controles. Cada aparato ve solo lo suyo. */
export interface GrupoControles { titulo: string; filas: readonly (readonly [teclas: string, hace: string])[] }

/** Teclas entre espacios; lo que va entre comillas se escribe sin recuadro. */
export const conTeclado = (mac: boolean): GrupoControles[] => {
  const mando = mac ? 'Cmd' : 'Ctrl';
  return [
    { titulo: 'Lo de siempre', filas: [
      ['Clic', 'Poner la pieza que llevas, o abrir la que tocas'],
      [mac ? 'Clic-derecho' : 'Clic-derecho', mac ? 'Quitar una pieza, o soltar la que llevas (o Control y clic)' : 'Quitar una pieza, o soltar la que llevas'],
      ['R', 'Girar la pieza'],
      ['Esc', 'Soltar o cerrar'],
      [`${mando} Z`, 'Deshacer; con Shift, rehacer'],
      ['Espacio', 'Pausar y seguir'],
    ] },
    { titulo: 'Mover el mapa', filas: [
      ['W A S D', 'Moverse; también con las flechas'],
      [mac ? 'Dos-dedos' : 'Arrastrar', mac ? 'Moverse; también arrastrando' : 'Moverse, sin nada en la mano'],
      [mac ? 'Pellizcar' : 'Rueda', 'Acercar y alejar'],
      ['0', 'Volver a la casa'],
    ] },
    { titulo: 'Construir', filas: [
      ['Q “y” E', 'Cambiar de pestaña'],
      ['1 “a” 9', 'Escoger una pieza'],
      ['Clic-derecho', 'En el menú: escoger su nivel'],
      ['X', 'Quitar varias, arrastrando'],
      ['V', 'Pasar a otro sitio la que señalas'],
      [`${mando} C`, 'Copiar la que señalas'],
      ['Doble-clic', 'Girar una banda o un brazo'],
    ] },
    { titulo: 'Planos y pedazos', filas: [
      ['C', 'Copiar un pedazo de la finca'],
      [`${mando} X`, 'Cortar un pedazo'],
      ['Shift', 'Al poner: solo la dibuja'],
      ['P', 'Dibujar siempre, sin gastar'],
      ['B', 'Comprar lo dibujado que toques'],
      ['Enter', 'Comprar todo lo dibujado'],
    ] },
    { titulo: 'Paneles', filas: [['M', 'Mejoras'], ['F', 'Pantalla completa'], ['H', 'Estos controles']] },
  ];
};

export const CON_DEDOS: readonly GrupoControles[] = [
  { titulo: 'Mover el mapa', filas: [['Un-dedo', 'Arrastra para moverte, sin nada en la mano'], ['Dos-dedos', 'Muévete y acércate, aunque lleves una pieza']] },
  { titulo: 'Construir', filas: [
    ['Tocar', 'Escoge una pieza del menú y toca donde va'],
    ['Otro-toque', 'En la pieza del menú: la gira antes de ponerla'],
    ['Sostener', 'Una pieza del menú: escoge su nivel al ponerla'],
    ['Arrastrar', 'Con una banda: la traza por donde pase el dedo'],
    ['Listo', 'Suelta lo que llevas en la mano'],
  ] },
  { titulo: 'Lo que ya pusiste', filas: [
    ['Tocar', 'Abre su ficha: mejorar, girar, reubicar y copiar'],
    ['Otro-toque', 'Gira una banda o un brazo'],
    ['Quitar', 'La X roja del menú: toca o arrastra. Devuelve todo'],
  ] },
];
