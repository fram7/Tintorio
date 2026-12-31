// Entrega la clave de ElevenLabs por la salida normal: guárdala en una variable, nunca la muestres.
//   export ELEVENLABS_API_KEY="$(node herramientas/clave.mjs)"       la primera que sirva
//   export ELEVENLABS_API_KEY="$(node herramientas/clave.mjs 620)"   la primera con al menos 620 créditos
// Dónde está cada clave lo dice «claves» en local.json, en orden de preferencia. Ni ese archivo ni las claves van a git.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
const local = JSON.parse(readFileSync(new URL('./local.json', import.meta.url), 'utf8')), minimo = Number(process.argv[2] ?? 1);
for (const [i, ruta] of (local.claves ?? []).entries()) {
  const archivo = ruta.replace(/^~/, homedir()), clave = existsSync(archivo) ? readFileSync(archivo, 'utf8').trim() : '';
  if (!clave) { console.error(`Clave ${i + 1}: no está`); continue; }
  const d = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': clave }, signal: AbortSignal.timeout(15000) }).then((r) => r.json()).catch(() => ({}));
  const quedan = d.character_limit === undefined ? null : d.character_limit - (d.character_count ?? 0), sinSaldo = JSON.stringify(d).includes('missing_permissions');
  if (quedan === null ? !sinSaldo : quedan < minimo) { console.error(`Clave ${i + 1}: no sirve o no alcanza`); continue; }
  console.error(`Clave ${i + 1}: ${quedan === null ? 'no deja ver el saldo' : `quedan ${quedan} créditos`}`); process.stdout.write(clave); process.exit(0);
}
process.exit(1);
