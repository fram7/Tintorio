import type { Cara } from '../data/historia';
import type { IdNivel } from '../data/niveles';

/** El abuelo, dibujado por código. Mide 120 × 130 y se apoya abajo. */
function cuerpo(g: Cara): string {
  const piel = '#c98d62', sombra = '#b17549', cana = '#f3eee2', tinta = '#33241a';
  const ojos = g === 'orgullo'
    ? `<path d="M43 61q5 -6 10 0M67 61q5 -6 10 0" fill="none" stroke="${tinta}" stroke-width="2.6" stroke-linecap="round"/>`
    : `<circle cx="48" cy="60" r="2.9" fill="${tinta}"/><circle cx="72" cy="60" r="2.9" fill="${tinta}"/><path d="M39 63l-4 -2M39 66l-4 1M81 63l4 -2M81 66l4 1" stroke="${sombra}" stroke-width="1.6" stroke-linecap="round"/>`;
  const mano = g === 'tinto'
    ? `<path d="M84 108h17q0 13 -5 16h-7q-5 -3 -5 -16z" fill="#fffdf4" stroke="${tinta}" stroke-width="2"/><path d="M101 111q8 1 5 7q-2 3 -7 3" fill="none" stroke="${tinta}" stroke-width="2.2"/><path d="M86 109h13" stroke="#4a2a18" stroke-width="3"/><path d="M89 102q-3 -5 1 -9M96 102q-3 -5 1 -9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><ellipse cx="85" cy="118" rx="6" ry="7" fill="${piel}"/>`
    : g === 'saluda'
      ? `<path d="M92 122Q108 112 104 86" fill="none" stroke="#e9dcc0" stroke-width="13" stroke-linecap="round"/><circle cx="104" cy="80" r="8.5" fill="${piel}"/><path d="M99 75l-3 -8M103 73l-1 -9M107 73l2 -8M111 77l5 -5" stroke="${piel}" stroke-width="4" stroke-linecap="round"/>`
      : '';
  return `<path d="M14 130Q16 97 44 92h32q28 5 30 38z" fill="#7a2f22"/><path d="M30 130l8 -35h9l-7 35zM80 130l-7 -35h9l9 35z" fill="#f2b632"/><path d="M22 130l7 -28 4 -3 -6 31zM98 130l-7 -28 -4 -3 6 31z" fill="#1d5f8a"/>
    <path d="M46 92l14 15 14 -15 -5 -8H51z" fill="#fffdf4"/><path d="M50 80h20v12l-10 9 -10 -9z" fill="${sombra}"/>
    <path d="M52 95l8 7 8 -7 5 5 -10 6 1 9 -4 5 -4 -5 1 -9 -10 -6z" fill="#c8352b"/>
    <ellipse cx="35" cy="63" rx="5" ry="7.5" fill="${sombra}"/><ellipse cx="85" cy="63" rx="5" ry="7.5" fill="${sombra}"/>
    <path d="M36 48h48v20q0 24 -24 24t-24 -24z" fill="${piel}"/><path d="M36 48h6v11q-3 4 -6 4zM84 48h-6v11q3 4 6 4z" fill="${cana}"/>
    <circle cx="43" cy="71" r="4.6" fill="#d9705a" opacity=".45"/><circle cx="77" cy="71" r="4.6" fill="#d9705a" opacity=".45"/>
    ${ojos}<path d="M41 53q7 -5 13 -1M66 52q7 -4 13 1" fill="none" stroke="${cana}" stroke-width="4" stroke-linecap="round"/>
    <path d="M60 58q-7 11 -4 13t8 0q3 -2 -4 -13z" fill="${sombra}"/><path d="M52 80q8 8 16 0z" fill="#7c2d24"/>
    <path d="M60 73q-7 -3 -14 3 -4 4 -8 3 5 7 13 5 6 -1 9 -5 3 4 9 5 8 2 13 -5 -4 1 -8 -3 -7 -6 -14 -3z" fill="${cana}" stroke="#cfc6b2" stroke-width="1"/>
    <path d="M12 46Q30 37 60 37t48 9q-6 9 -48 9t-48 -9z" fill="#f4e7c3" stroke="${tinta}" stroke-width="2"/><path d="M36 43Q36 15 47 13q7 -1 13 4 6 -5 13 -4 11 2 11 30 -24 6 -48 0z" fill="#fbf1d9" stroke="${tinta}" stroke-width="2"/><path d="M36 35q24 6 48 0v8q-24 6 -48 0z" fill="${tinta}"/>
    ${mano}`;
}
export const retrato = (g: Cara) => `<svg viewBox="10 8 100 100" aria-hidden="true">${cuerpo(g)}</svg>`;

const FONDO: Record<IdNivel, string> = {
  valle: '<path d="M0 0h400v150H0z" fill="#bfe0ea"/><circle cx="330" cy="36" r="18" fill="#ffe08a"/><path d="M0 84Q70 40 140 78T290 66 400 82v68H0z" fill="#7fae8a"/><path d="M0 108Q100 74 210 104T400 98v52H0z" fill="#6aa050"/><path d="M0 128q200 -22 400 0v22H0z" fill="#4e8440"/>',
  cauca: '<path d="M0 0h400v150H0z" fill="#f2d9b0"/><circle cx="66" cy="38" r="17" fill="#f7b45a"/><path d="M0 70l60 -30 60 24 70 -34 70 30 60 -26 80 34v82H0z" fill="#a9876a"/><path d="M0 96h150l14 54H0zM400 90H262l-20 60h158z" fill="#6f9156"/><path d="M150 96l14 54h-26l-8 -54zM262 90l-20 60h24l14 -60z" fill="#8a4630"/><path d="M130 82h180" stroke="#33241a" stroke-width="2"/><path d="M288 82l6 10M302 82l-6 10M286 92h18v11h-18z" fill="#8a5730" stroke="#33241a" stroke-width="1.5"/>',
  huila: '<path d="M0 0h400v150H0z" fill="#cfe6e4"/><path d="M0 74l70 -44 50 34 70 -52 80 54 60 -30 70 40v74H0z" fill="#5f8f86"/><path d="M0 104q90 -26 180 0t220 -8v54H0z" fill="#6aa050"/><path d="M300 98q-60 14 -20 28t-50 24h100q40 -16 4 -28t10 -24z" fill="#4fa3bd"/><path d="M0 130q110 -16 230 20H0z" fill="#4e8440"/>',
  sierra: '<path d="M0 0h400v150H0z" fill="#a8d4e8"/><path d="M60 110L170 16l44 40 40 -30 106 84z" fill="#6d7f93"/><path d="M134 47l36 -31 32 29 -14 8 -14 -9 -12 11 -12 -9zM230 44l24 -18 26 21 -12 5 -13 -7 -10 8z" fill="#fff"/><path d="M0 104q120 -28 240 0t160 -4v50H0z" fill="#4e8440"/><path d="M0 128h400v22H0z" fill="#2f86a8"/><path d="M0 122q200 -8 400 4v8q-200 -10 -400 0z" fill="#f0dcae"/>',
};
/** El abuelo con el paisaje de la finca detrás. */
export const escena = (n: IdNivel, g: Cara) => `<svg class="escena" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" role="img" aria-label="El abuelo">${FONDO[n]}<g transform="translate(140 20)">${cuerpo(g)}</g></svg>`;
