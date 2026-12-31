import { I, L, O, P, R } from './arte.js';

/** El celular con Nequi abierto. Los textos que cambian llevan clase: hora, hola, monto y de. */
export const CELULAR = (()=>{const T=(s,x,y,t,f,m='')=>`<text x="${x}" y="${y}" font-size="${t}" fill="${f}" font-family="Bricolage Grotesque Variable,system-ui,sans-serif" font-weight="500" ${m}>${s}</text>`,m='text-anchor="middle"';return `<svg viewBox="0 0 412 840" width="100%" height="100%">${R(0,150,6,60,'#111',2)}${R(406,240,6,90,'#111',2)}${R(3,0,406,840,'#0d0d10',62)}${R(7,4,398,832,'#3a3a40',58)}${R(10,7,392,826,'#0d0d10',55)}<clipPath id="pan"><rect x="18" y="15" width="376" height="810" rx="46"/></clipPath><g clip-path="url(#pan)">${R(18,15,376,810,'#fff')}${P('M18 240L160 330L394 258V200H18z','#da0081')}${P('M18 15H394V240L306 312L48 284L18 230z','#200020')}
${T('12:30',44,62,19,'#fff','class="hora" style="font-weight:700"')}${P('M318 50h20l-10 12zM344 62V50l-12 12zM352 48h9v15h-9z','#fff')}${R(146,30,120,34,'#000',17)}${R(34,84,40,40,'#4a2a4c',6)}${O(54,99,7,'none')}${L('M54 93a6 6 0 1 0 .1 0M43 118q11 -14 22 0','#cdb8ce',2)}${T('Hola',90,111,22,'#fff','class="hola"')}${O(352,102,5,'#ff4a5a')}
${T('¡Te llegó plata!',206,164,21,'#fff',m)}<text class="monto" x="206" y="208" font-size="40" fill="#fff" ${m} font-family="Bricolage Grotesque Variable,system-ui,sans-serif" font-weight="800">$ 4.8</text>${T('De Differente Coffee',206,238,17,'#fff',m+' class="de"')}${R(152,250,108,27,'none',5,'stroke="#fff" stroke-width="1.6"')}${T('Tu plata',206,269,15,'#fff',m)}
${I('nequi',138,350,136,43)}
</g></svg>`})();
