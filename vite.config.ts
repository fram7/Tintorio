import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // Así el juego abre también con el nombre de la máquina en Tailscale, no solo con la IP.
  server: { allowedHosts: ['.ts.net'] },
  build: { rolldownOptions: { input: ['index.html', 'guia.html'] } },
});
