# Teaser de Tintorio

- `tintorio-teaser.mp4`: vertical 1080×1920, 30 cuadros por segundo, 87 segundos, sin voz. `portada.jpg` es su primer cuadro.
- Guion: la finca vacía, el lavado en ocho pasos, la finca crece, variedades, procesos, mejoras, las tres tiendas, las cuatro fincas, la casa, el perro y el gato, y el cierre.
- Todo lo que se ve es el juego real, grabado cuadro a cuadro con `captura/grabar.mjs` (con el juego encendido; todas de una con `bash captura/todas.sh`).
- Los textos, tiempos y sonidos están en `armar.py`. Para cambiarlos: editarlo, `python3 armar.py`, `npm run check` y `npm run render`.
- Si existe `assets/musica.mp3`, `armar.py` la pone de fondo. La de hoy se generó con ElevenLabs y repite ocho compases dos veces; `assets/musica.txt` dice cuánto dura y el cierre se ajusta a eso. Va a 100 pulsos por minuto: las tomas duran múltiplos de 0,6 s para que los cortes caigan con el golpe. Los sonidos `juego-*.mp3` (guau, miau, venta, mejora) los hace el propio juego en `src/sonido.ts`. Los demás efectos son aparte (licencia de Pixabay, `assets/sonidos/CREDITS.md`).
