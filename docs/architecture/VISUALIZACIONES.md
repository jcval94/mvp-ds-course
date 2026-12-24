# Galería de visualizaciones (propuesta · 24 dic 2026)

Entrada `site/visualizaciones/`, accesible desde «Cómo aprenderás». No modifica
cuentas, niveles, precios, pagos, catálogo de cursos ni deployment. Usa el
portal estático, sus tokens y una ruta relativa válida en ambos hostings.
La demo actual es sintética, no un episodio: 12 pares numéricos inventados.
No contiene obras, notas de revisión ni resultados científicos pendientes.

## Contrato de publicación

- `catalog.json` versión 1: registro estable por pieza, episodio, pregunta,
  concepto, título, renderer, archivo numérico pequeño, hash, procedencia,
  licencia, revisión, límites y aprobación. La demo usa CC0 y aprobación nula.
- `data/<id>.json`: exclusivamente puntos de coordenadas finitas, ID y etiqueta.
  El renderer `pca-rotation-v1` explica un plano de dos variables centradas:
  calcula la matriz de covarianza 2×2 y la dirección que maximiza
  la varianza proyectada. Los puntos permanecen fijos; gira el par ortogonal.
  El botón PCA redondea al grado más cercano (control de 1°).
- Para una investigación real, preparar fuera del repo público un paquete
  derivado con permiso de publicación explícito de JC para **esos bytes y
  revisión científica concreta**, licencia y fuente versionada. Validar
  si la geometría del renderer representa el resultado fielmente; no confundir
  giro en un plano ya proyectado con PCA repetido en el espacio original.
- Solo después incorporar `kind: episode` con `source.url` de un archivo GitHub
  público fijado por commit de 40 caracteres, licencia admitida,
  `approval: {status: PUBLICATION_APPROVED, date, research_commit, data_sha256,
  evidence}` (enlace público a decisión explícita). No copiar material privado,
  referencias de acceso privado, archivos provisionales o datos no licenciados.
  La evidencia es comprobada por el revisor humano antes de añadir cada pieza:
  el guardia valida estructura, coincidencia exacta de SHA y fecha, NO
  autentica al aprobador ni certifica la licencia. Una fusión técnica no aprueba
  datos. Si no hay evidencia pública transferible, no incluirlos.
- `harness/gallery.py` verifica también que no haya archivos sueltos, enlaces
  simbólicos, IDs repetidos, coordenadas no finitas, licencias desconocidas,
  rutas fuera del directorio o hashes distintos. Se ejecuta en validate y build.
  El frontend filtra estados no aptos y trata vacío/error sin inventar resultados.
- Cada visualización nueva requiere pruebas del renderer, revisión científica
  y editorial y un PR separado. No copiar figuras del atlas ni usar capturas
  de una app privada como sustituto de datos verificables.

## Comprobación

```sh
python -m pip install -r harness/requirements.txt
python -m playwright install chromium
npm install --prefix harness/a11y --no-save --no-package-lock --ignore-scripts axe-core@4.10.3
python -m pytest -q harness/tests/test_gallery.py harness/tests/test_gallery_browser.py
python -m harness all
python -m pytest -q harness/tests
python -m http.server 8000 --directory dist
```

Abrir `http://localhost:8000/visualizaciones/`. Revisar en 390 y 1440 px:
PCA aumenta varianza, puntos inmóviles, extremos distintos, flechas del
teclado, tabla y límites, estado vacío y errores, rutas relativas. No requiere
red externa ni APIs durante la interacción. El PR propone textos y ubicación;
la aprobación y merge del autor disparan el deployment normal. No hay
adquisición de multimedia ni publicación de investigaciones en este PR.

## Bitácora de validación

- Primera corrida CI 51609033630: la fábrica rechazó el enlace relativo a tokens
  desde la ruta anidada. Se ajustó la resolución a la fuente real que el build
  monta en site/design, sin omitir comprobaciones. Regresión positiva y negativa
  (archivo inexistente debe seguir fallando). Validación de contenido: 236
  conceptos, 454 ejercicios, 708 prompts y 4 datasets.
- Entorno local: inicialmente faltaba axe-core; se instaló el pin existente y
  las dos pruebas de accesibilidad previamente fallidas pasaron al repetirlas.
  No se modificaron tolerancias ni reglas de accesibilidad.
