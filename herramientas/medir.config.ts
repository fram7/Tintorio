import { defineConfig } from 'vitest/config';
// Aparte de las pruebas: esto mide, no aprueba ni reprueba. npm run medir
export default defineConfig({ test: { include: ['herramientas/medir.ts'], testTimeout: 600_000, silent: false, reporters: ['verbose'] } });
