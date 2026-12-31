// Busca datos privados en lo que iría a GitHub (público) y en la versión armada. npm run privados
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const LOCAL = new URL('./local.json', import.meta.url), propios = existsSync(LOCAL) ? JSON.parse(readFileSync(LOCAL, 'utf8')).privados ?? [] : [];
if (!propios.length) console.log('Aviso: falta herramientas/local.json; solo se buscan los datos generales.');
const busca = [/\/Users\/\w+/, /[\w.+-]+@(gmail|hotmail|outlook|icloud|yahoo)\.\w+/i, /phx_\w{8,}/, /sk[-_](live|test|ant)\w*/, /\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+/, /BEGIN [A-Z ]*PRIVATE KEY/, ...propios.map((x) => new RegExp(x, 'i'))];
const raiz = new URL('..', import.meta.url).pathname;
const git = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: raiz, encoding: 'utf8' }).split('\0').filter(Boolean);
const dentro = (d) => (existsSync(join(raiz, d)) ? readdirSync(join(raiz, d)).flatMap((f) => (statSync(join(raiz, d, f)).isDirectory() ? dentro(join(d, f)) : [join(d, f)])) : []);
let n = 0, mal = 0;
for (const f of new Set([...git, ...dentro('publico')])) {
  if (/\.(mp4|mp3|png|jpg|webp|woff2?|zip)$/.test(f) || f.startsWith('herramientas/privados') || !existsSync(join(raiz, f))) continue;
  // El audio codificado son letras al azar: ahí cualquier palabra corta sale por casualidad.
  n++; const t = readFileSync(join(raiz, f), 'utf8').replace(/data:audio\/mpeg;base64,[\w+/=]+/g, 'audio').replace(/instagram\.com\/fram07|(?<![\w.])@fram07\b/g, 'instagram'); // Su Instagram sí es público.
  for (const r of busca) { const m = r.exec(t); if (m) { mal++; console.log(`${f}: ${m[0].slice(0, 12)}…`); } }
}
console.log(`${n} archivos revisados, ${mal} con datos privados`); process.exit(mal ? 1 : 0);
