# Receta de sonido (aprobada el 30 dic 2026)

Primera versión: ondas sin filtro, pico fijo de 0.16 y sin volumen general. El autor dijo que todas, menos la del
asistente (onda senoidal), «lastiman el oído» y se sienten «muy fuertes». La segunda versión, la de este motor, la
aprobó con «de momento está bien, mantén así».

| Parte | Valor | Por qué |
|---|---|---|
| Filtro pasa-bajos | `min(1800, max(700, 3 × tono))` Hz, Q 0.3 | Quita los agudos que hacen chillón al 8 bits y al diente de sierra |
| Pico por timbre | sine 1, triangle 0.75, square 0.32, sawtooth 0.38 (× 0.22) | Las ondas con más armónicos suenan más fuertes al mismo volumen |
| Pico por tono | × `min(1.1, max(0.55, 260 / tono))` | El oído oye más fuertes los tonos agudos |
| Envolvente | sube en 8 ms, cae exponencial en `0.85 × ritmo` (30–75 ms) | Sin clics al empezar ni zumbido al terminar |
| Compresor | umbral −30 dB, razón 6 | Ninguna ráfaga de letras sube de golpe |
| Volumen general | 60 % por omisión, con control | Él puede bajarlo; se recuerda en su navegador |
| Vocales | +4 % de tono | Da contorno de habla sin melodía |
| Ritmo rápido | con menos de 55 ms por letra suena una letra sí y otra no | Evita que suene como zumbido |
| Pausas | punto, ? ! … × 6; coma, ; : × 3 | Se lee como frase, no como ráfaga |

Si alguna vez cambia algo de esta tabla, cámbialo igual en `scripts/voces.js` y en `scripts/voces.py` (la prueba del
harness compara los dos) y anota aquí qué dijo el autor.
