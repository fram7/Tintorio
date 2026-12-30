# Teaser de Tintorio

- `tintorio-teaser.mp4`: vertical 1080×1920, 30 cuadros por segundo, 87 segundos. `portada.jpg` es su primer cuadro.
- Todo lo que se ve es el juego real, grabado cuadro a cuadro con `captura/grabar.mjs` (con el juego encendido).
- Los textos, tiempos y sonidos están en `armar.py`. Para cambiarlos: editarlo, `python3 armar.py`, `npm run check` y `npm run render`.
- Si existe `assets/musica.mp3`, `armar.py` la pone de fondo. La de hoy se generó con ElevenLabs y repite ocho compases dos veces; `assets/musica.txt` dice cuánto dura y el cierre se ajusta a eso. Los efectos de sonido son aparte (licencia de Pixabay, `assets/sonidos/CREDITS.md`).
