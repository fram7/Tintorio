/** La pantalla que cubre el cambio de página: el HTML la trae puesta y aquí se muestra, se cambia o se quita. */
const capa = () => document.getElementById('cargando');
let yendo = false;

/** Muestra la pantalla de carga, si estaba guardada, y le pone el mensaje. */
export function mostrarCargando(texto = 'Colando el tinto') {
  const c = capa();
  if (!c) return;
  const dice = document.getElementById('carga-texto');
  if (dice) dice.textContent = texto;
  c.hidden = false;
  c.classList.remove('fuera');
}

/** La quita cuando ya hay algo dibujado debajo, con un desvanecido corto. */
export function terminarCarga() {
  const c = capa();
  if (!c || c.hidden || c.classList.contains('fuera')) return;
  c.classList.add('fuera');
  const esconder = () => { if (c.classList.contains('fuera')) c.hidden = true; };
  c.addEventListener('transitionend', esconder, { once: true });
  setTimeout(esconder, 450);
}

/** Deja ver la pantalla de carga antes de irse a otra página o recargar. */
export function salirCargando(ir: () => void, texto = 'Colando el tinto') {
  if (yendo) return;
  yendo = true;
  mostrarCargando(texto);
  // Un instante para que el navegador alcance a pintarla antes de cambiar de página.
  setTimeout(ir, 30);
}
