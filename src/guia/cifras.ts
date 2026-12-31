/** El tablero de «Quién lo hizo». Medido en los registros de las dos IA el 31 de diciembre de 2026, hasta publicar la 0.9.0. Las horas no cuentan pausas de más de 10 minutos. */
const DIAS = ['28 dic', '29 dic', '30 dic', '31 dic'], HORAS = [3.6, 7, 5.8, 4.8], VERSIONES = [0, 14, 12, 4];
const IA = [['Claude Opus 5.6, de Anthropic', 461, '#1f7a4a'], ['DeepSeek V4.1 Flash', 234, '#d98a1f']] as const;
const suma = (l: readonly number[]) => l.reduce((a, b) => a + b, 0), coma = (n: number) => String(n).replace('.', ',');

const panel = (cuanto: string, que: string, dentro: string) => `<div class="panel"><h3><b>${cuanto}</b>${que}</h3>${dentro}</div>`;
const porDia = (l: readonly number[]) => `<dl class="dias">${l.map((n, i) => `<div><dt>${DIAS[i]}</dt><dd>${coma(n)}<i style="--alto:${(n / Math.max(...l)).toFixed(3)};animation-delay:${i * 90}ms"></i></dd></div>`).join('')}</dl>`;
const reparto = `<div class="reparto" aria-hidden="true">${IA.map(([, n, color]) => `<i style="--parte:${n};--color:${color}"></i>`).join('')}</div><ul class="leyenda">${IA.map(([quien, n, color]) => `<li><i style="--color:${color}"></i>${quien}<b>${n} M</b></li>`).join('')}</ul>`;
/** Cien granos de café: el rojo es lo que escribió la IA. */
const granos = `<svg class="granos" viewBox="0 0 300 78" role="img" aria-label="De cada 100 tokens, 99 fueron de lectura y 1 de escritura">${Array.from({ length: 100 }, (_, i) => `<g transform="translate(${7.5 + (i % 20) * 15} ${8 + Math.floor(i / 20) * 15.5}) rotate(${(i * 47) % 60 - 30})"><ellipse rx="5" ry="6.4" fill="${i === 99 ? '#c8352b' : '#1f7a4a'}"/><path d="M0 -4Q2 -1.5 0 0T0 4"/></g>`).join('')}</svg><ul class="leyenda"><li><i style="--color:#1f7a4a"></i>Leer la conversación y el código<b>99</b></li><li><i style="--color:#c8352b"></i>Escribir<b>1</b></li></ul>`;

export const CIFRAS = panel(`${Math.round(suma(HORAS))} horas`, 'de trabajo con la IA, en 4 días', porDia(HORAS))
  + panel(`${suma(VERSIONES)} versiones`, 'desde la primera que se numeró', porDia(VERSIONES))
  + panel(`${suma(IA.map(([, n]) => n))} millones`, 'de tokens, entre las dos IA', reparto)
  + panel('1 de cada 100', 'tokens fue para escribir: unos 5 millones', granos)
  + '<dl class="tiras"><div><dt>15.000</dt><dd>líneas de código</dd></div><div><dt>334</dt><dd>pruebas automáticas</dd></div><div><dt>4</dt><dd>fincas para jugar</dd></div></dl>';
