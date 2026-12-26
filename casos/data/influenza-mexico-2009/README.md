# Datos del caso 8.10 (D08) · Cerrar la ciudad con pocos datos: influenza 2009 · partes reales del día

**Son cifras reales, no simulaciones.** Son los conteos que se publicaron cada día en abril y mayo de 2009 sobre el
brote de influenza A(H1N1) en México, tal como salieron ese día (no corregidos después), y los hechos que el caso usa
para la revelación. Cada renglón trae su fuente.

| Archivo | Contenido | Licencia |
| --- | --- | --- |
| `partes.csv` | 16 partes del 23 de abril al 12 de mayo de 2009: confirmados por laboratorio y muertes confirmadas que la OMS publicó ese día para México, y los casos sospechosos que publicaron la OPS (y el MMWR del 30 de abril) cuando los hay, con la definición que usó cada fuente | CC0 1.0 (compilación de cifras publicadas; las cifras son de sus autores, citados en cada renglón) |
| `hechos.csv` | 28 cifras y fechas con fuente: la curva por fecha de inicio de síntomas como se veía el 30 de abril y el 29 de mayo, la capacidad del laboratorio, las medidas, el efecto estimado, los costos y la ola de otoño | CC0 1.0 (compilación; mismas condiciones) |

`site/casos/8-10/datos.js` copia `partes.csv` (fecha, confirmados y sospechosos con su definición) para la página. Las
muertes están en el CSV, pero la página no las muestra día por día: el caso menciona el daño una sola vez, en la
revelación (`muertes_confirmadas_29may`, `docs/GUIA_CASOS.md`).

## Fuentes

- OMS, *Disease Outbreak News*, 24 de abril a 12 de mayo de 2009 (una URL por renglón en `partes.csv`). Ojo: varias
  direcciones llevan sufijo («2009_05_01a-en», «2009_04_30_a-en») o el número de la nota («2009DON053»).
- OPS, boletín del 26 de abril (18:00) y alertas epidemiológicas del 28 y 29 de abril y del 1 de mayo de 2009 (13:00).
- CDC, *MMWR* 58(17), 8 de mayo de 2009, «Outbreak of Swine-Origin Influenza A (H1N1) Virus Infection — Mexico,
  March–April 2009» (<https://cdc.gov/mmwr/preview/mmwrhtml/mm5817a5.htm>); versión en español del 30 de abril
  (<https://cdc.gov/mmwR/preview/mmwrhtml/mm58d0430a2ensp.htm>).
- CDC, *MMWR* 58(21), 5 de junio de 2009, «Update: Novel Influenza A (H1N1) Virus Infection — Mexico, March–May, 2009»
  (<https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5821a2.htm>). Todo el material del MMWR es de dominio público
  (<https://cdc.gov/mmwr/about.html>).
- Chowell G. et al. (2011), «Characterizing the Epidemiology of the 2009 Influenza A/H1N1 Pandemic in Mexico», *PLoS
  Medicine* 8(5): e1000436 (<https://pmc.ncbi.nlm.nih.gov/articles/PMC3101203>), y el comunicado de los NIH del 24 de
  mayo de 2011.
- Fraser C. et al. (2009), «Pandemic potential of a strain of influenza A (H1N1): early findings», *Science*
  (<https://pmc.ncbi.nlm.nih.gov/articles/3735127/>).
- Rassy D. y Smith R. D. (2013), «The economic impact of H1N1 on Mexico's tourist and pork sectors», *Health Economics*
  22(7): 824-834 (<https://ideas.repec.org/a/wly/hlthec/v22y2013i7p824-834.html>).
- Centro de Estudios de las Finanzas Públicas (Cámara de Diputados), nota 024/2009, y Reuters (6 de mayo de 2009) para la
  estimación del gobierno sobre el costo.
- Expansión (30 de abril de 2009) para el decreto de suspensión de labores del 1 al 5 de mayo; La Jornada (24 de abril de
  2009) para el anuncio de la suspensión de clases en el DF y el Estado de México.

## Lo que hay que saber de estas cifras

- **Tres definiciones de «sospechoso».** El 23 de abril la OMS cuenta neumonías en el Distrito Federal desde el 18 de
  marzo; la OPS cuenta, del 17 de abril en adelante, casos de influenza con neumonía grave en todo el país (el 26 de abril
  los llama «probables»); el MMWR del 30 de abril cuenta sospechosos del 1 de marzo al 30 de abril, con probables y
  confirmados incluidos. Por eso la página nunca dibuja los sospechosos como una serie: los da como texto de cada parte,
  con su definición.
- **El 28 de abril los sospechosos bajan** (1,455 → 1,324) porque la OPS depuró los datos, no porque hubiera menos
  enfermos (la alerta lo dice).
- **Dos fuentes, dos cifras el mismo día.** El 26 de abril la OMS publicó 18 confirmados y la OPS 25. El caso usa la
  serie de la OMS para los confirmados porque tiene casi todos los días.
- **El 5 y el 6 de mayo la OMS publica lo mismo** (822): el parte del 6 es de las 06:00 GMT y no trae cifras nuevas.
- **Días sin parte en el caso:** 24 y 25 de abril y 9 y 11 de mayo. No se interpolan.
- **La curva por fecha de inicio** del 30 de abril se describe con las cuatro cifras que publicó el MMWR (texto
  alternativo de su figura); no se reconstruyen los demás días. La del 29 de mayo, con su pico (375 el 27 de abril).
- **El efecto de las medidas** (29 a 37 %) es una estimación de Chowell et al. con un modelo y los datos de consultas del
  IMSS (cerca del 40 % de la población); es una asociación y no separa el cierre de escuelas de las demás medidas.
- **Los costos** mezclan el cierre, el miedo y las restricciones de otros países a los viajes y a la carne de cerdo; no
  son el costo del cierre solo.
