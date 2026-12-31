# Teaser de Tintorio

- `tintorio-teaser-0.9.0.mp4`: el de hoy. Es el 0.8.2 con voces (el abuelo con Lalo; la narradora con Lina, «Colombian Warm & Confident») y dos efectos nuevos. Las frases y sus tiempos están en `VOCES` de `armar.py`; la música baja sola cuando alguien habla.
- `tintorio-teaser-0.8.2.mp4`: el mismo sin voces. Es el 0.8 con los edificios del Despacho quietos, sin que salga el vehículo, y con los sonidos nuevos del juego.
- `tintorio-teaser-0.8.mp4`: el anterior. Vertical 1080×1920, 30 cuadros por segundo, 106 segundos, sin voz. `portada.jpg` es su primer cuadro.
- `tintorio-teaser.mp4`: el anterior (0.6.2), de 87 segundos. Su guion está en el historial de git.
- Las marcas se ven en los dibujos, pero no se nombran, y lo que hay en la nevera, la alacena, el armario y la cama no se muestra: es sorpresa.
- Guion: la finca vacía, el lavado en ocho pasos, la finca crece, variedades, procesos, mejoras, las tres tiendas, los tres transportes, la visita de la moto, las cuatro fincas, el mapa propio, la casa por fuera y por dentro, las cuatro mascotas y el cierre.
- Todo lo que se ve es el juego real, grabado cuadro a cuadro con `captura/grabar.mjs` (con el juego encendido; todas de una con `bash captura/todas.sh`).
- Los textos, tiempos y sonidos están en `armar.py`. Para cambiarlos: editarlo, `python3 armar.py`, `npm run check` y `npm run render`.
- Si existe `assets/musica.mp3`, `armar.py` la pone de fondo. La de hoy se generó con ElevenLabs y repite ocho compases tres veces; `assets/musica.txt` dice cuánto dura y el cierre se ajusta a eso. Va a 100 pulsos por minuto: las tomas duran múltiplos de 0,6 s para que los cortes caigan con el golpe. Los sonidos `juego-*.mp3` son copias de `src/sonidos/`, con el pico a −2 dB. Los demás efectos son aparte (licencia de Pixabay, `assets/sonidos/CREDITS.md`).
- **Para volver a grabar una toma**, con el juego encendido: `export PLAYWRIGHT="$PWD/herramientas/node_modules/playwright-core" JUEGO=http://localhost:5188/` desde la carpeta del juego, y luego `cd video && node captura/grabar.mjs despacho 15` para ver pocos cuadros (quedan en `captura/prueba-…`), o sin el número para grabarla completa. Si cambian los dibujos del juego, hay que grabar todas.
- **Exportar** tarda unos minutos y se corta si se cierra la terminal que lo lanzó. Después se comprime con `ffmpeg` (H.264, crf 22, sonido a −14 LUFS) y se guarda con nombre nuevo, sin borrar el anterior.
- **Gusto:** máximo 120 segundos, sin afán, con textos cortos que alcancen a leerse, y mostrando el juego real. Una IA no puede oírlo: hay que pedirle a Francisco que lo escuche.
