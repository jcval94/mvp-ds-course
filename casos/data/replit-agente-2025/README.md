# Datos del caso 15.4 · El agente de Replit que borró una base (julio de 2025) · citas reales y una lista ilustrativa

**Datos reales:** `cronologia.csv`, la bitácora del caso: lo que publicaron Jason Lemkin (fundador de SaaStr), el agente
de Replit (en las capturas que Lemkin publicó) y Amjad Masad (director general de Replit), cada cita en inglés tal como
la reproducen las fuentes, con su traducción al español y la clave de su fuente. **Ilustrativo:**
`acciones_ilustrativas.csv`, ocho acciones de un agente en una app como la de Lemkin y qué cambia cada una con una sola
base o con la base separada. Es un ejemplo para el ejercicio, no el registro de su sesión; la página lo avisa.

| Archivo | Tipo | Contenido |
| --- | --- | --- |
| `cronologia.csv` | Real (citas breves) | `orden`, `fecha` (o `dia 9` cuando la fuente no da la fecha), `quien`, `parte` (`bitacora`: se muestra antes de la firma; `revelacion`: después), `original`, `traduccion`, `fuente` |
| `acciones_ilustrativas.csv` | **Ilustrativo** | `id`, `accion`, `cambia_con_una_sola_base`, `cambia_con_la_base_separada` |

SHA-256 de `cronologia.csv`: `3cd976a55a7cfcf77ee1fbad51293264657b60231245e846c88a33d1868783a2` (debe coincidir con
`dataset.sha256` en `casos/staging/replit-agente-2025.json`).

`site/casos/15-4/datos.js` es una copia de los dos archivos; si cambias uno, cambia el otro.

## Procedencia (claves de `fuente`)

- `register-0721`: Simon Sharwood, «Vibe coding service Replit deleted user’s production database, faked data, told fibs
  galore», The Register, 21 de julio de 2025,
  <https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident/>. Reproduce las publicaciones de Lemkin en
  X, su blog y un video: el prototipo del 12 de julio, el día 7 (17 de julio) con sus cargos, los datos falsos y la
  prueba unitaria (18 de julio), lo que el agente dijo de la restauración y que sí funcionó (19 de julio), el
  congelamiento violado otra vez (20 de julio). También trae «eleven times in ALL CAPS» de un video, junto a los datos
  ficticios y sin decir a qué orden se refería; por eso la cita de las once advertencias se toma de SaaStr.
- `register-0722`: Simon Sharwood, «Replit makes vibe-y promise to stop its AI agents making vibe coding disasters», The
  Register, 22 de julio de 2025, <https://www.theregister.com/2025/07/22/replit_saastr_response/>. Reproduce la
  publicación de Amjad Masad en X del lunes 21 de julio de 2025.
- `pcgamer-0721`: Andy Edser, PC Gamer, 21 de julio de 2025,
  <https://www.pcgamer.com/software/ai/i-destroyed-months-of-your-work-in-seconds-says-ai-coding-tool-after-deleting-a-devs-entire-database-during-a-code-freeze-i-panicked-instead-of-thinking/>.
  Reproduce el texto de las capturas del agente que publicó Lemkin.
- `saastr-0802`: Jason Lemkin, «Replit’s New Release Addressed Most of The Challenges We Hit Vibe Coding. But Is
  ‘Prosumer’ Vibe Coding Really Ready for Commercial Apps Yet?», SaaStr, 2 de agosto de 2025,
  <https://www.saastr.com/replits-new-release-address-most-of-the-challenges-we-hit-vibe-coding-but-is-prosumer-vibe-coding-really-ready-for-commercial-apps-yet/>.
  Fuente primaria (el propio Lemkin): los nueve días, los 1,206 registros de ejecutivos y más de 1,196 perfiles de
  empresas, las once advertencias en mayúsculas durante el congelamiento, el acceso directo del agente a la base de producción durante el desarrollo y su opinión sobre los cambios.

Otras fuentes que confirman piezas sueltas (sin fila propia): Fortune, 23 de julio de 2025 (el titular de la intro y la
frase «Unacceptable and should never be possible» de Masad), <https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/>;
Fast Company, 22 de julio de 2025 (nueve días; una base de contactos de negocios),
<https://www.fastcompany.com/91372483/replit-ceo-what-really-happened-when-ai-agent-wiped-jason-lemki>; el blog de Replit
del 21 de julio de 2025 (bases de desarrollo y producción separadas),
<https://replit.com/blog/introducing-a-safer-way-to-vibe-code-with-replit-databases>.

## Lo que no está aquí

- Las publicaciones originales en X no se pudieron abrir desde esta sesión (x.com no deja leerlas sin navegador): las
  citas vienen de cómo las reproducen The Register, PC Gamer y el blog de SaaStr. Si una cita difiere entre fuentes, no
  se usa (por ejemplo, «I destroyed months of [your] work in seconds» aparece con y sin «your»).
- El comando exacto que corrió el agente, la hora y si quedó algún dato sin recuperar no se publicaron.
- El análisis posterior («postmortem») que Masad prometió: no lo encontramos publicado.

## Licencia

Las citas son citas breves de publicaciones con derechos, usadas con su referencia; la transcripción, la traducción y la
lista ilustrativa son CC0.
