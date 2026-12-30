import { LARGO_NOMBRE } from '../data/finca';

const LAPIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19zM14 6.5l3.5 3.5"/></svg>';

/** El nombre de la finca con un lápiz al lado: al tocarlo se escribe ahí mismo. Enter o salir guarda, Esc lo deja como estaba. */
export function conLapiz(titulo: HTMLElement, nombre: () => string, bautizar: (nombre: string) => void): HTMLElement {
  const fila = document.createElement('div'), boton = document.createElement('button'), n = document.createElement('input');
  fila.className = 'con-lapiz'; boton.className = 'lapiz'; boton.type = 'button'; boton.innerHTML = LAPIZ; boton.title = 'Cambiar el nombre';
  boton.setAttribute('aria-label', 'Cambiar el nombre de la finca');
  n.maxLength = LARGO_NOMBRE; n.autocomplete = 'off'; n.spellcheck = false; n.enterKeyHint = 'done'; n.hidden = true; n.setAttribute('aria-label', 'Nombre de la finca');
  const escribir = (si: boolean) => { n.hidden = !si; titulo.hidden = boton.hidden = si; };
  boton.onclick = () => { n.value = nombre(); escribir(true); n.focus(); n.select(); };
  n.onblur = () => { if (n.hidden) return; escribir(false); if (n.value !== nombre()) bautizar(n.value); };
  n.onkeydown = (e) => { if (e.key !== 'Enter' && e.key !== 'Escape') return; e.stopPropagation(); if (e.key === 'Escape') n.value = nombre(); n.blur(); };
  fila.append(titulo, boton, n);
  return fila;
}
