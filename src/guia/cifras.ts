/** El tablero de «Quién lo hizo». Medido en los registros de las dos IA el 31 de diciembre de 2026. */
const VERSIONES = 31;
const IA = [['Claude Opus 5.6', 461, '#1f7a4a'], ['DeepSeek V4.1 Flash', 234, '#d98a1f']] as const;
const suma = (l: readonly number[]) => l.reduce((a, b) => a + b, 0);

const panel = (cuanto: string, que: string, dentro: string) => `<div class="panel"><h3><b>${cuanto}</b>${que}</h3>${dentro}</div>`;
const reparto = `<div class="reparto" aria-hidden="true">${IA.map(([, n, color]) => `<i style="--parte:${n};--color:${color}"></i>`).join('')}</div><ul class="leyenda">${IA.map(([quien, n, color]) => `<li><i style="--color:${color}"></i>${quien}<b>${n} M</b></li>`).join('')}</ul>`;
/** Cien granos de café: el rojo es lo que escribió la IA. */
const granos = `<svg class="granos" viewBox="0 0 300 78" role="img" aria-label="De cada 100 tokens, 99 fueron de lectura y 1 de escritura">${Array.from({ length: 100 }, (_, i) => `<g transform="translate(${7.5 + (i % 20) * 15} ${8 + Math.floor(i / 20) * 15.5}) rotate(${(i * 47) % 60 - 30})"><ellipse rx="5" ry="6.4" fill="${i === 99 ? '#c8352b' : '#1f7a4a'}"/><path d="M0 -4Q2 -1.5 0 0T0 4"/></g>`).join('')}</svg><ul class="leyenda"><li><i style="--color:#1f7a4a"></i>Leer la conversación y el código<b>99</b></li><li><i style="--color:#c8352b"></i>Escribir<b>1</b></li></ul>`;

export const CIFRAS = panel(`${VERSIONES} versiones`, 'desde la primera que se numeró', '<p class="dato">De la 0.1.0 a la 0.9.1.</p>')
  + panel(`${suma(IA.map(([, n]) => n))} millones`, 'de tokens, entre dos modelos de IA', reparto)
  + panel('1 de cada 100', 'tokens fue para escribir: unos 5 millones', granos)
  + '<dl class="tiras"><div><dt>15.000</dt><dd>líneas de código</dd></div><div><dt>337</dt><dd>pruebas automáticas</dd></div><div><dt>4</dt><dd>fincas para jugar</dd></div></dl>';
