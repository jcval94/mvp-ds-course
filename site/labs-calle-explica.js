// La calle explica (pedido del autor, 31 dic 2026: «que se expliquen los conceptos a partir de lo que está pasando
// en la calle con Paco, aunque sea muy absurdo… impleméntalo desde el nivel 1»).
// En un laboratorio, cuando Paco llega al farol de un concepto, Don Juan saca su pizarrón en la banqueta y la calle
// cuenta el concepto en 3 o 4 cuadros con un texto corto. Se puede repetir con Enter frente al farol o con el
// botón «La calle lo explica» del pie. labs-calle-juego.js lo reproduce; aquí solo están los dibujos y los textos.
// Cada cuadro es [texto, dibujo(x)] y el dibujo usa coordenadas del mundo (60 de alto): el pizarrón mide 64 x 32 y
// empieza en (x, 14). Textos visibles: propuesta para el autor.
(function () {
  const R = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--tq-${f})"${o == null ? "" : ` fill-opacity="${o}"`}/>`;
  const T = (x, y, t, f = "crema", s = 4) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="var(--tq-${f})" font-family="var(--font-pixel)">${String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</text>`;
  // Piezas chicas para el pizarrón.
  const gente = (x, y, ropa = "anil", o = {}) => R(x + 1, y, 2, 2, "piel") + R(x + 1, y, 2, 1, o.pelo || "cafe-oscuro") + R(x, y + 2, 4, 3, ropa) + R(x + 1, y + 5, 1, 2, "traje") + R(x + 2, y + 5, 1, 2, "traje") + (o.luz ? R(x - 1, y - 1, 6, 9, "luz", 0.3) : "");
  const ticket = (x, y, f = "papel", marca) => R(x, y, 6, 8, f) + R(x + 1, y + 2, 4, 1, "papel-sombra") + R(x + 1, y + 4, 3, 1, "papel-sombra") + (marca ? R(x + 4, y + 6, 1, 1, marca) : "");
  const taco = (x, y, relleno = "suadero") => R(x, y + 1, 5, 2, "comal-claro") + R(x + 1, y, 3, 1, "comal-claro") + R(x + 1, y + 1, 3, 1, relleno);
  const celda = (x, y, f = "papel", o) => R(x, y, 8, 4, f, o) + R(x, y + 4, 8, 1, "papel-sombra", 0.6);
  const tabla = (x, y, filas, cols, resalta = {}) => {
    let s = "";
    for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) {
      const on = resalta.fila === r || resalta.col === c || (resalta.celda && resalta.celda[0] === r && resalta.celda[1] === c);
      s += celda(x + c * 9, y + r * 5, on ? "comal-claro" : r === 0 ? "crema-suave" : "papel");
    }
    return s;
  };
  // Persona de estatura h (1 a 6) para ordenar por altura.
  const alto = (x, h, ropa) => R(x + 1, 37 - h - 4, 2, 2, "piel") + R(x + 1, 37 - h - 4, 2, 1, "cafe-oscuro") + R(x, 37 - h - 2, 4, h + 2, ropa) + R(x + 1, 37, 1, 3, "traje") + R(x + 2, 37, 1, 3, "traje");
  const chile = (x, y) => R(x, y + 1, 2, 3, "salsa") + R(x + 1, y, 1, 1, "comal");
  const flecha = (x, y, w = 8) => R(x, y, w, 1, "crema") + R(x + w - 2, y - 1, 1, 3, "crema");
  const tache = (x, y) => R(x, y, 1, 1, "salsa") + R(x + 1, y + 1, 1, 1, "salsa") + R(x + 2, y + 2, 1, 1, "salsa") + R(x + 2, y, 1, 1, "salsa") + R(x, y + 2, 1, 1, "salsa");
  const ROPA = ["anil", "rosa", "comal", "salsa-clara", "morado-claro", "anil-gris", "naranja", "crema-suave"];

  const N1 = {
    // ---------- Alfabetización de datos ----------
    alfabetizacion: {
      "Observación": [
        ["Llega un cliente y pide tres tacos.", (x) => gente(x + 8, 32, "rosa") + ticket(x + 20, 30) + T(x + 44, 28, "3 tacos")],
        ["Su pedido se anota en un solo renglón.", (x) => ticket(x + 6, 30) + flecha(x + 16, 34) + tabla(x + 28, 22, 4, 3, { fila: 2 })],
        ["Una fila = un pedido. Esa es la observación.", (x) => tabla(x + 14, 20, 5, 4, { fila: 2 }) + T(x + 32, 46, "1 fila = 1 pedido", "comal-claro")],
      ],
      "Variable": [
        ["Don Juan anota de cada pedido lo mismo: qué taco y cuántos.", (x) => tabla(x + 14, 20, 5, 4)],
        ["La columna «taco» guarda una sola característica.", (x) => tabla(x + 14, 20, 5, 4, { col: 1 }) + T(x + 32, 46, "1 columna = 1 variable", "comal-claro")],
        ["Si mezclas cantidad y sabor en una columna, ya no se puede sumar.", (x) => tabla(x + 14, 20, 5, 4, { col: 1 }) + tache(x + 25, 30)],
      ],
      "Tabla": [
        ["Tickets sueltos por toda la banqueta…", (x) => ticket(x + 4, 34) + ticket(x + 16, 28) + ticket(x + 30, 36) + ticket(x + 44, 26) + ticket(x + 54, 33)],
        ["…se acomodan en renglones y columnas.", (x) => tabla(x + 14, 20, 5, 4)],
        ["Cada celda es un dato: un pedido y una variable.", (x) => tabla(x + 14, 20, 5, 4, { celda: [2, 2] }) + T(x + 32, 46, "fila × columna = celda", "comal-claro")],
      ],
      "Población": [
        ["Pregunta: ¿qué piden los clientes de hoy?", (x) => { let s = ""; for (let k = 0; k < 9; k++) s += gente(x + 4 + k * 6.5, 28 + (k % 2) * 4, ROPA[k % 8]); return s; }],
        ["La población son todos los clientes de hoy, sin faltar ninguno.", (x) => { let s = R(x + 2, 25, 60, 15, "luz", 0.18); for (let k = 0; k < 9; k++) s += gente(x + 4 + k * 6.5, 28 + (k % 2) * 4, ROPA[k % 8]); return s + T(x + 32, 46, "todos = población", "comal-claro"); }],
      ],
      "Muestra": [
        ["De todos los clientes de hoy…", (x) => { let s = ""; for (let k = 0; k < 9; k++) s += gente(x + 4 + k * 6.5, 28 + (k % 2) * 4, ROPA[k % 8]); return s; }],
        ["…Paco solo alcanzó a preguntarle a tres.", (x) => { let s = ""; for (let k = 0; k < 9; k++) s += gente(x + 4 + k * 6.5, 28 + (k % 2) * 4, ROPA[k % 8], { luz: k === 1 || k === 4 || k === 7 }); return s; }],
        ["Eso es una muestra. Si los tres eran del turno de la noche, no hablan por la mañana.", (x) => { let s = ""; for (let k = 0; k < 9; k++) s += gente(x + 4 + k * 6.5, 28 + (k % 2) * 4, ROPA[k % 8], { luz: k === 1 || k === 4 || k === 7 }); return s + T(x + 32, 46, "3 de 9 = muestra", "comal-claro"); }],
      ],
    },
    // ---------- Tipos de variables ----------
    "tipos-variables": {
      "Numérica": [
        ["Tres tacos de pastor.", (x) => taco(x + 16, 30, "salsa-clara") + taco(x + 24, 30, "salsa-clara") + taco(x + 32, 30, "salsa-clara")],
        ["Más dos de suadero: cinco. Con números sí se suma.", (x) => taco(x + 6, 30, "salsa-clara") + taco(x + 12, 30, "salsa-clara") + taco(x + 18, 30, "salsa-clara") + T(x + 28, 33, "+") + taco(x + 32, 30) + taco(x + 38, 30) + T(x + 50, 33, "= 5", "comal-claro")],
      ],
      "Categórica": [
        ["Pastor, suadero y canasta.", (x) => taco(x + 12, 30, "salsa-clara") + taco(x + 28, 30) + taco(x + 44, 30, "crema-suave") + T(x + 14, 42, "pastor", "crema", 3) + T(x + 30, 42, "suadero", "crema", 3) + T(x + 46, 42, "canasta", "crema", 3)],
        ["Revuélvelos: ninguno va primero. No tienen orden.", (x) => taco(x + 44, 30, "salsa-clara") + taco(x + 12, 30) + taco(x + 28, 30, "crema-suave") + T(x + 32, 46, "sin orden", "comal-claro")],
        ["¿El promedio entre pastor y suadero? No existe.", (x) => taco(x + 16, 30, "salsa-clara") + T(x + 32, 33, "+") + taco(x + 40, 30) + T(x + 32, 44, "÷ 2 = ?", "salsa-clara")],
      ],
      "Ordinal": [
        ["Salsa: poco, medio y mucho picante.", (x) => chile(x + 14, 30) + chile(x + 28, 30) + chile(x + 31, 30) + chile(x + 44, 30) + chile(x + 47, 30) + chile(x + 50, 30)],
        ["Sí tienen orden: mucho pica más que medio.", (x) => chile(x + 14, 30) + chile(x + 28, 30) + chile(x + 31, 30) + chile(x + 44, 30) + chile(x + 47, 30) + chile(x + 50, 30) + flecha(x + 18, 38, 30)],
        ["Pero no sabes cuánto más. Es ordinal.", (x) => chile(x + 14, 30) + chile(x + 28, 30) + chile(x + 31, 30) + chile(x + 44, 30) + chile(x + 47, 30) + chile(x + 50, 30) + T(x + 32, 46, "¿cuánto más? ?", "comal-claro")],
      ],
      "Fecha": [
        ["El pedido llegó el lunes en la noche.", (x) => R(x + 20, 22, 22, 18, "papel") + R(x + 20, 22, 22, 4, "salsa") + T(x + 31, 36, "LUN", "tinta")],
        ["Y se pagó el miércoles.", (x) => R(x + 6, 22, 22, 18, "papel") + R(x + 6, 22, 22, 4, "salsa") + T(x + 17, 36, "LUN", "tinta") + flecha(x + 30, 31) + R(x + 40, 22, 22, 18, "papel") + R(x + 40, 22, 22, 4, "salsa") + T(x + 51, 36, "MIÉ", "tinta")],
        ["Restar fechas da tiempo: dos días. Sumarlas no da nada.", (x) => T(x + 32, 30, "MIÉ − LUN = 2 días", "comal-claro") + T(x + 32, 40, "LUN + MIÉ = ?", "salsa-clara")],
      ],
      "Texto": [
        ["El cliente dice: «sin cebolla, porfa, y harto limón».", (x) => gente(x + 10, 32, "comal") + R(x + 18, 20, 40, 10, "papel") + T(x + 38, 27, "sin cebolla porfa", "tinta", 3)],
        ["Eso es texto libre: cada quien lo dice distinto.", (x) => R(x + 4, 18, 56, 7, "papel") + T(x + 32, 23, "sin cebolla porfa", "tinta", 3) + R(x + 4, 27, 56, 7, "papel") + T(x + 32, 32, "SIN cebollita!!", "tinta", 3) + R(x + 4, 36, 56, 7, "papel") + T(x + 32, 41, "no cebolla", "tinta", 3)],
        ["Para contarlo, lo pasas a una categoría: «sin cebolla».", (x) => R(x + 4, 18, 56, 7, "papel") + T(x + 32, 23, "sin cebolla porfa", "tinta", 3) + flecha(x + 26, 30, 12) + R(x + 14, 34, 36, 8, "comal-claro") + T(x + 32, 40, "sin cebolla", "tinta", 3)],
      ],
    },
    // ---------- Calidad de datos ----------
    "calidad-datos": {
      "Faltantes": [
        ["Un ticket llegó con la cantidad borrada por la salsa.", (x) => ticket(x + 22, 26, "papel", "salsa") + R(x + 23, 29, 4, 3, "salsa", 0.8)],
        ["¿Pones cero? Sería decir que no pidió nada.", (x) => ticket(x + 10, 26) + T(x + 13, 42, "0", "salsa-clara", 6) + tache(x + 18, 40)],
        ["Lo honesto es marcarlo como faltante: no sabemos.", (x) => ticket(x + 22, 26) + T(x + 25, 42, "?", "comal-claro", 6) + T(x + 48, 34, "faltante", "comal-claro")],
      ],
      "Duplicados": [
        ["Dos tickets iguales: dos órdenes de tres de suadero.", (x) => ticket(x + 16, 28) + ticket(x + 36, 28)],
        ["¿Son el mismo pedido o dos clientes con el mismo antojo?", (x) => gente(x + 14, 32, "rosa") + gente(x + 40, 32, "rosa") + T(x + 32, 24, "?", "comal-claro", 6)],
        ["Revisa el folio y la hora antes de borrar: si coinciden, es duplicado.", (x) => ticket(x + 16, 28, "papel", "comal") + T(x + 32, 34, "=") + ticket(x + 40, 28, "papel", "comal") + T(x + 32, 46, "mismo folio", "comal-claro")],
      ],
      "Rangos inválidos": [
        ["Este ticket dice: menos tres tacos.", (x) => ticket(x + 22, 26) + T(x + 44, 32, "−3", "salsa-clara", 6)],
        ["Nadie se come menos tres tacos. El valor no es posible.", (x) => ticket(x + 22, 26) + T(x + 44, 32, "−3", "salsa-clara", 6) + tache(x + 40, 36)],
        ["Se marca como inválido. No se inventa que eran tres.", (x) => ticket(x + 22, 26, "papel", "salsa") + T(x + 46, 34, "inválido", "comal-claro")],
      ],
      "Sesgo de medición": [
        ["Paco cuenta clientes desde su farol.", (x) => R(x + 2, 22, 30, 20, "luz", 0.25) + gente(x + 8, 32, "anil") + gente(x + 18, 32, "rosa") + gente(x + 40, 32, "comal") + gente(x + 52, 32, "salsa-clara")],
        ["Los que quedan en lo oscuro no se anotan.", (x) => R(x + 2, 22, 30, 20, "luz", 0.25) + gente(x + 8, 32, "anil") + gente(x + 18, 32, "rosa") + R(x + 34, 22, 28, 20, "sombra", 0.6) + gente(x + 40, 32, "comal") + gente(x + 52, 32, "salsa-clara")],
        ["Siempre faltan los mismos: eso es sesgo de medición.", (x) => R(x + 2, 22, 30, 20, "luz", 0.25) + T(x + 17, 46, "2 contados", "comal-claro", 3) + R(x + 34, 22, 28, 20, "sombra", 0.6) + T(x + 48, 46, "2 perdidos", "salsa-clara", 3)],
      ],
    },
    // ---------- Preparación básica ----------
    "preparacion-basica": {
      "Filtrar": [
        ["Hoy solo interesan los pedidos para llevar.", (x) => { let s = ""; for (let k = 0; k < 7; k++) s += gente(x + 4 + k * 8, 32, k % 3 ? "anil" : "comal"); return s; }],
        ["Pasa el filtro quien trae bolsa naranja; los demás se quedan fuera.", (x) => { let s = R(x + 30, 22, 1, 20, "crema"); for (let k = 0; k < 7; k++) s += gente(k % 3 ? x + 2 + k * 5 : x + 36 + k * 4, 32, k % 3 ? "anil" : "comal"); return s; }],
        ["Al filtrar, di cuántos quedaron fuera: aquí, cuatro.", (x) => { let s = R(x + 30, 22, 1, 20, "crema"); for (let k = 0; k < 7; k++) s += gente(k % 3 ? x + 2 + k * 5 : x + 36 + k * 4, 32, k % 3 ? "anil" : "comal"); return s + T(x + 15, 46, "4 fuera", "salsa-clara", 3) + T(x + 46, 46, "3 dentro", "comal-claro", 3); }],
      ],
      "Ordenar": [
        ["La fila de clientes está revuelta.", (x) => [3, 6, 1, 5, 2, 4].map((h, k) => alto(x + 6 + k * 9, h * 2, ROPA[h])).join("")],
        ["Se ordena de bajito a alto: cambia su lugar, no quiénes son.", (x) => [1, 2, 3, 4, 5, 6].map((h, k) => alto(x + 6 + k * 9, h * 2, ROPA[h])).join("") + T(x + 32, 46, "mismas personas", "comal-claro", 3)],
      ],
      "Agrupar": [
        ["Tacos sueltos de tres sabores.", (x) => ["salsa-clara", "suadero", "crema-suave", "suadero", "salsa-clara", "suadero"].map((c, k) => taco(x + 4 + k * 10, 28 + (k % 2) * 6, c)).join("")],
        ["Se juntan por sabor…", (x) => taco(x + 6, 28, "salsa-clara") + taco(x + 6, 33, "salsa-clara") + taco(x + 26, 23, "suadero") + taco(x + 26, 28, "suadero") + taco(x + 26, 33, "suadero") + taco(x + 46, 33, "crema-suave")],
        ["…y de cada grupo dices qué resumes: aquí, cuántos hay.", (x) => taco(x + 6, 28, "salsa-clara") + taco(x + 6, 33, "salsa-clara") + taco(x + 26, 23, "suadero") + taco(x + 26, 28, "suadero") + taco(x + 26, 33, "suadero") + taco(x + 46, 33, "crema-suave") + T(x + 9, 44, "2") + T(x + 29, 44, "3") + T(x + 49, 44, "1")],
      ],
      "Transformar": [
        ["Cada taco cuesta quince pesos.", (x) => taco(x + 14, 30) + T(x + 36, 34, "$15", "comal-claro")],
        ["Cantidad por precio da el total del pedido: una columna nueva.", (x) => tabla(x + 10, 20, 4, 3) + R(x + 37, 20, 8, 20, "comal-claro", 0.9) + T(x + 41, 46, "total", "comal-claro", 3)],
        ["La regla se escribe para que cualquiera la repita: total = cantidad × 15.", (x) => T(x + 32, 32, "total = cant. × 15", "comal-claro")],
      ],
    },
  };


  // ================= Nivel 2 · Pedidos del puesto =================
  // Más piezas para el pizarrón.
  const linea = (x1, y1, x2, y2, f = "crema") => { let s = ""; const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let k = 0; k <= n; k++) s += R(Math.round(x1 + ((x2 - x1) * k) / n), Math.round(y1 + ((y2 - y1) * k) / n), 1, 1, f); return s; };
  const barra = (x, h, f = "comal", w = 6, base = 42) => R(x, base - h, w, h, f);
  const piso = (x, w = 56, y = 42) => R(x, y, w, 1, "crema");
  const fulcro = (x, y) => R(x, y, 1, 1, "oro") + R(x - 1, y + 1, 3, 1, "oro") + R(x - 2, y + 2, 5, 1, "oro");
  const paloma = (x, y) => R(x, y, 3, 2, "gris") + R(x + 2, y - 1, 1, 1, "gris") + R(x + 3, y - 1, 1, 1, "naranja");
  const palitos = (x, y, n) => { let s = ""; for (let k = 0; k < n; k++) { const g = Math.floor(k / 5), i = k % 5; s += i === 4 ? R(x + g * 9 - 1, y + 3, 8, 1, "crema") : R(x + g * 9 + i * 2, y, 1, 6, "crema"); } return s; };
  const farol = (x, y = 22) => R(x, y, 1, 20, "piedra") + R(x - 1, y - 2, 3, 2, "luz");
  const globo = (x, y, f) => R(x, y, 3, 3, f) + R(x + 1, y + 3, 1, 1, "crema");
  const casco = (x, y) => gente(x, y, "naranja", { pelo: "oro" });
  // Subibaja: pedidos en una tabla de 0 a 20 tacos; el apoyo va donde está la media.
  const subibaja = (x, vals) => { const p = (v) => x + 8 + v * 2.4, m = vals.reduce((a, b) => a + b, 0) / vals.length; const vistos = {}; return R(x + 6, 36, 52, 1, "madera") + vals.map((v) => { const k = (vistos[v] = (vistos[v] || 0) + 1); return R(Math.round(p(v)), 35 - k * 2, 2, 2, "suadero"); }).join("") + fulcro(Math.round(p(m)), 37); };
  const recta = (x, y = 34) => R(x + 4, y, 56, 1, "crema");
  const marca = (x, y, f = "suadero") => R(x, y - 1, 2, 2, f);
  // Huacales: barras con forma de caja de madera.
  const huacal = (x, h, w = 6) => R(x, 42 - h, w, h, "madera") + (h > 2 ? R(x + 1, 43 - h, w - 2, 1, "madera-clara") : "");
  const TARDE = [2, 4, 7, 9, 6, 4, 2];
  const N2 = {
    "resumen-numerico": {
      "Media": [
        ["Cuatro pedidos: 2, 3, 3 y 4 tacos. Paco los sube a un subibaja.", (x) => subibaja(x, [2, 3, 3, 4]) + T(x + 44, 26, "media = 3", "comal-claro", 3)],
        ["Llega un pedido de 20 tacos. Para equilibrar, el apoyo se recorre a la derecha.", (x) => subibaja(x, [2, 3, 3, 4, 20])],
        ["La media es 6.4 tacos. Nadie pidió eso: un solo pedido grande la jaló.", (x) => subibaja(x, [2, 3, 3, 4, 20]) + T(x + 32, 46, "media = 6.4", "comal-claro")],
      ],
      "Mediana": [
        ["Los clientes se forman según cuántos tacos pidieron.", (x) => [2, 3, 3, 4, 5].map((h, k) => alto(x + 10 + k * 9, h * 2, ROPA[k])).join("")],
        ["El de en medio es la mediana: 3 tacos.", (x) => R(x + 27, 22, 8, 20, "luz", 0.35) + [2, 3, 3, 4, 5].map((h, k) => alto(x + 10 + k * 9, h * 2, ROPA[k])).join("") + T(x + 31, 46, "mediana = 3", "comal-claro", 3)],
        ["Llega el de 20 tacos al final. La mediana apenas se mueve: 3.5.", (x) => R(x + 23, 22, 17, 20, "luz", 0.35) + [2, 3, 3, 4, 5, 11].map((h, k) => alto(x + 6 + k * 9, h * 2, ROPA[k])).join("") + T(x + 31, 46, "mediana = 3.5", "comal-claro", 3)],
      ],
      "Moda": [
        ["Paco anota en la pared un palito por cada orden que piden.", (x) => palitos(x + 4, 22, 7) + palitos(x + 24, 22, 11) + palitos(x + 52, 22, 3) + T(x + 10, 34, "pastor", "crema", 3) + T(x + 32, 34, "suadero", "crema", 3) + T(x + 52, 34, "canasta", "crema", 3)],
        ["Suadero junta más palitos: es la moda.", (x) => R(x + 24, 20, 22, 16, "luz", 0.3) + palitos(x + 4, 22, 7) + palitos(x + 24, 22, 11) + palitos(x + 52, 22, 3) + T(x + 32, 44, "moda = suadero", "comal-claro", 3)],
        ["Las palomas ya lo sabían: todas comen junto al de suadero.", (x) => palitos(x + 24, 22, 11) + paloma(x + 24, 38) + paloma(x + 29, 40) + paloma(x + 34, 38) + paloma(x + 39, 40) + paloma(x + 8, 40)],
      ],
      "Rango": [
        ["El pedido más chico fue de 1 taco y el más grande de 9.", (x) => farol(x + 10) + farol(x + 32) + T(x + 10, 46, "1", "comal-claro") + T(x + 32, 46, "9", "comal-claro")],
        ["Paco cuelga un cable de un farol al otro. Eso mide el rango: 9 − 1 = 8.", (x) => farol(x + 10) + farol(x + 32) + R(x + 11, 22, 21, 1, "crema") + T(x + 22, 30, "8", "comal-claro")],
        ["Llega uno de 30 tacos y el cable tiene que llegar hasta la otra esquina.", (x) => farol(x + 6) + farol(x + 58) + R(x + 7, 22, 51, 1, "crema") + T(x + 32, 30, "30 − 1 = 29", "salsa-clara") + T(x + 32, 46, "solo cuentan los extremos", "comal-claro", 3)],
      ],
      "Varianza": [
        ["La media es 4 tacos. Cada pedido se para a su distancia de la media.", (x) => recta(x) + fulcro(x + 30, 35) + [2, 3, 5, 8].map((v) => marca(x + 8 + v * 4.5, 33)).join("") + T(x + 30, 44, "media 4", "comal-claro", 3)],
        ["Cada distancia se vuelve una losa cuadrada: el que está lejos rompe la banqueta.", (x) => [[2, 4], [1, 2], [1, 2], [4, 8]].map(([d, s], k) => R(x + 6 + k * 13, 40 - s, s, s, "piedra") + T(x + 6 + k * 13 + s / 2, 44, d, "crema", 3)).join("")],
        ["La varianza es la losa promedio. Sale en tacos al cuadrado, que nadie se come.", (x) => R(x + 26, 26, 6, 6, "piedra") + T(x + 29, 40, "5.5 tacos²", "comal-claro")],
      ],
      "Desviación estándar": [
        ["Tacos al cuadrado no le sirven a nadie en la fila.", (x) => R(x + 26, 22, 10, 10, "piedra") + T(x + 31, 40, "tacos²", "crema") + tache(x + 44, 36)],
        ["Se le saca raíz a la losa y vuelve a tacos: ± 2.3.", (x) => R(x + 16, 22, 10, 10, "piedra") + flecha(x + 30, 27) + R(x + 42, 27, 10, 1, "comal-claro") + T(x + 47, 36, "2.3 tacos", "comal-claro", 3)],
        ["Casi todos los pedidos quedan entre 2 y 6 tacos: media 4, ± 2.3.", (x) => R(x + 18, 26, 26, 12, "luz", 0.3) + recta(x) + fulcro(x + 30, 35) + [2, 3, 5, 8].map((v) => marca(x + 8 + v * 4.5, 33)).join("") + T(x + 31, 46, "4 ± 2.3", "comal-claro")],
      ],
      "Percentiles": [
        ["Cien clientes en fila hasta la esquina, de menos a más tacos.", (x) => { let s = ""; for (let k = 0; k < 20; k++) s += R(x + 4 + k * 3, 40 - Math.round(2 + k * 0.6), 2, Math.round(2 + k * 0.6), ROPA[k % 8]); return s; }],
        ["Paco clava un banderín en el cliente 90.", (x) => { let s = ""; for (let k = 0; k < 20; k++) s += R(x + 4 + k * 3, 40 - Math.round(2 + k * 0.6), 2, Math.round(2 + k * 0.6), ROPA[k % 8]); return s + R(x + 58, 18, 1, 10, "crema") + R(x + 54, 18, 4, 3, "salsa"); }],
        ["Percentil 90: 90 de cada 100 pidieron 7 tacos o menos.", (x) => R(x + 4, 22, 53, 20, "luz", 0.2) + T(x + 32, 34, "p90 = 7 tacos", "comal-claro")],
      ],
    },
    distribuciones: {
      "Histograma": [
        ["Los clientes llegan a cualquier hora de la tarde.", (x) => [3, 9, 14, 17, 21, 24, 27, 31, 36, 40, 44, 49, 55].map((p, k) => gente(x + p, 30 + (k % 3) * 3, ROPA[k % 8])).join("")],
        ["Don Juan pone un huacal por hora y cada quien se mete en el suyo.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2)).join("") + piso(x + 3)],
        ["La altura de cada huacal dice cuántos llegaron en esa hora.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2) + T(x + 7 + k * 8, 46, h, "crema", 3)).join("")],
      ],
      "Densidad": [
        ["Los mismos huacales de la tarde.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2)).join("") + piso(x + 3)],
        ["Don Juan les echa encima la lona del tianguis.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2)).join("") + Array.from({ length: 28 }, (_, i) => { const t = (i - 13.5) / 6, h = Math.round(19 * Math.exp(-t * t / 2)); return R(x + 4 + i * 2, 41 - h, 2, 1, "rosa"); }).join("")],
        ["La lona siempre es del mismo tamaño: área uno. Si sube en un lado, baja en otro.", (x) => Array.from({ length: 28 }, (_, i) => { const t = (i - 13.5) / 6, h = Math.round(19 * Math.exp(-t * t / 2)); return R(x + 4 + i * 2, 42 - h, 2, h, "rosa", 0.7); }).join("") + T(x + 32, 46, "área = 1", "comal-claro", 3)],
      ],
      "Forma": [
        ["De lejos, los huacales parecen los cerros del fondo.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2)).join("") + Array.from({ length: 28 }, (_, i) => { const t = (i - 13.5) / 6, h = Math.round(19 * Math.exp(-t * t / 2)); return R(x + 4 + i * 2, 41 - h, 2, 1, "piedra"); }).join("")],
        ["Una cima, dos cimas, plana o chueca: eso es la forma.", (x) => [[1, 3, 5, 3, 1], [4, 1, 1, 4, 1], [3, 3, 3, 3, 3], [5, 3, 2, 1, 1]].map((c, g) => c.map((h, k) => barra(x + 3 + g * 15 + k * 2.4, h * 2, "comal", 2, 36)).join("")).join("")],
        ["Antes de sacar un promedio, mira la forma.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2)).join("") + T(x + 32, 46, "primero la forma", "comal-claro", 3)],
      ],
      "Sesgo": [
        ["Casi todos piden 2 o 3 tacos.", (x) => [3, 9, 8, 4, 2, 1].map((h, k) => barra(x + 4 + k * 7, h * 2)).join("") + piso(x + 3)],
        ["De vez en cuando llega un tragón por 15, y la cola se estira hasta la esquina.", (x) => [3, 9, 8, 4, 2, 1, 1, 0, 0, 1].map((h, k) => barra(x + 4 + k * 5, h * 2, "comal", 4)).join("") + piso(x + 3) + paloma(x + 50, 37)],
        ["La cola apunta a los tragones. Por eso la media se va más lejos que la mediana.", (x) => [3, 9, 8, 4, 2, 1, 1, 0, 0, 1].map((h, k) => barra(x + 4 + k * 5, h * 2, "comal", 4)).join("") + R(x + 16, 18, 1, 24, "crema") + R(x + 24, 18, 1, 24, "salsa-clara") + T(x + 14, 46, "mediana", "crema", 3) + T(x + 32, 46, "media", "salsa-clara", 3)],
      ],
      "Multimodalidad": [
        ["Pasa un camello por la calle.", (x) => R(x + 14, 30, 30, 6, "arena") + R(x + 18, 24, 7, 6, "arena") + R(x + 32, 24, 7, 6, "arena") + R(x + 44, 24, 3, 10, "arena") + R(x + 44, 22, 6, 3, "arena") + [15, 21, 36, 42].map((p) => R(x + p, 36, 2, 6, "arena")).join("")],
        ["Las llegadas al puesto también tienen dos jorobas: la comida y la salida de la oficina.", (x) => [1, 4, 8, 5, 2, 1, 3, 7, 9, 4, 1].map((h, k) => barra(x + 4 + k * 5, h * 2, "comal", 4)).join("") + piso(x + 3) + T(x + 16, 46, "14 h", "crema", 3) + T(x + 44, 46, "19 h", "crema", 3)],
        ["Dos jorobas suelen ser dos grupos mezclados. Sepáralos antes de promediar.", (x) => [1, 4, 8, 5, 2].map((h, k) => barra(x + 4 + k * 5, h * 2, "naranja", 4)).join("") + [1, 3, 7, 9, 4, 1].map((h, k) => barra(x + 29 + k * 5, h * 2, "anil", 4)).join("") + piso(x + 3)],
      ],
      "Bins": [
        ["Con dos huacales, toda la tarde se ve igual.", (x) => huacal(x + 6, 18, 24) + huacal(x + 32, 16, 24) + piso(x + 4)],
        ["Con veinte huacales, cada uno tiene uno o ningún cliente: puro ruido.", (x) => [1, 0, 2, 1, 0, 1, 2, 1, 3, 0, 2, 1, 0, 2, 1, 0, 1, 0, 1, 1].map((h, k) => huacal(x + 4 + k * 2.8, h * 4, 2)).join("") + piso(x + 3)],
        ["Con siete se ve la tarde. Prueba varios anchos antes de creerle a uno.", (x) => TARDE.map((h, k) => huacal(x + 4 + k * 8, h * 2)).join("") + piso(x + 3)],
      ],
    },
    "comparacion-visual": {
      "Gráfico de barras": [
        ["Don Juan apila tortillas: una pila por sabor vendido.", (x) => [["salsa-clara", 9], ["suadero", 13], ["crema-suave", 5]].map(([c, n], k) => { let s = ""; for (let i = 0; i < n; i++) s += R(x + 10 + k * 16, 40 - i * 1.5, 10, 1, i % 2 ? "manila" : "manila-clara"); return s + R(x + 10 + k * 16, 41, 10, 1, c); }).join("")],
        ["Todas salen del mismo comal. Por eso se comparan a ojo.", (x) => R(x + 6, 42, 52, 2, "comal") + [9, 13, 5].map((n, k) => R(x + 10 + k * 16, 41 - n * 1.5, 10, n * 1.5, "manila")).join("")],
        ["Si una pila empieza arriba de una caja, parece más alta de lo que es.", (x) => R(x + 6, 42, 52, 2, "comal") + R(x + 10, 41 - 13.5, 10, 13.5, "manila") + R(x + 40, 32, 12, 10, "madera") + R(x + 41, 24, 10, 8, "manila") + tache(x + 54, 22)],
      ],
      "Boxplot": [
        ["Los pedidos del día, de menos a más tacos.", (x) => recta(x) + [1, 2, 2, 3, 3, 3, 4, 4, 5, 6, 14].map((v, k) => marca(x + 6 + v * 3.7, 33 - (k % 2) * 3)).join("")],
        ["El puesto se pone donde cae la mitad de en medio; la raya del comal es la mediana.", (x) => recta(x) + R(x + 13, 26, 13, 12, "madera", 0.8) + R(x + 17, 26, 1, 12, "comal-claro") + T(x + 19, 46, "mitad de en medio", "crema", 3)],
        ["Los palos del toldo llegan a los pedidos normales. El de 14 tacos queda afuera, solito.", (x) => recta(x) + R(x + 13, 26, 13, 12, "madera", 0.8) + R(x + 17, 26, 1, 12, "comal-claro") + R(x + 10, 32, 3, 1, "crema") + R(x + 26, 32, 6, 1, "crema") + gente(x + 56, 30, "salsa-clara")],
      ],
      "Violin plot": [
        ["Los globos del globero se juntan donde hay más pedidos.", (x) => [[29, 18], [27, 22], [31, 22], [25, 26], [29, 26], [33, 26], [27, 30], [31, 30], [29, 34]].map(([a, b], k) => globo(x + a, b, ROPA[k % 8])).join("") + R(x + 30, 38, 1, 4, "crema")],
        ["Si dibujas la silueta del racimo por los dos lados, sale un violín.", (x) => [2, 4, 7, 10, 8, 5, 3, 2].map((w, k) => R(x + 31 - w, 18 + k * 3, w * 2, 3, "morado-claro")).join("") + R(x + 31, 16, 1, 28, "crema")],
        ["Lo ancho dice dónde se concentran los pedidos; lo flaco, dónde casi no hay.", (x) => [2, 4, 7, 10, 8, 5, 3, 2].map((w, k) => R(x + 21 - w, 18 + k * 3, w * 2, 3, "morado-claro")).join("") + T(x + 46, 28, "muchos", "comal-claro", 3) + T(x + 46, 40, "pocos", "crema", 3)],
      ],
      "ECDF": [
        ["Cada pedido es un escalón de la escalera del edificio, del más chico al más grande.", (x) => [1, 2, 2, 3, 5, 6, 8, 9].map((v, k) => R(x + 8 + v * 5, 40 - k * 3, 5, 3 + k * 3, "ladrillo")).join("")],
        ["Al subir, cada escalón dice qué parte de los pedidos ya quedó abajo.", (x) => [1, 2, 2, 3, 5, 6, 8, 9].map((v, k) => R(x + 8 + v * 5, 40 - k * 3, 5, 3 + k * 3, "ladrillo")).join("") + T(x + 30, 46, "a la mitad: 50%", "comal-claro", 3)],
        ["En la azotea ya están todos: el cien por ciento.", (x) => [1, 2, 2, 3, 5, 6, 8, 9].map((v, k) => R(x + 8 + v * 5, 40 - k * 3, 5, 3 + k * 3, "ladrillo")).join("") + R(x + 55, 10, 1, 8, "crema") + R(x + 56, 10, 4, 3, "salsa") + T(x + 26, 24, "100%", "comal-claro")],
      ],
    },
    "valores-atipicos": {
      "Outliers": [
        ["Un ticket dice: 40 tacos.", (x) => ticket(x + 20, 26) + T(x + 42, 34, "40", "salsa-clara", 6)],
        ["Es muy raro. Antes de borrarlo, Paco pregunta.", (x) => ticket(x + 12, 26) + gente(x + 34, 30, "anil") + T(x + 44, 26, "?", "comal-claro", 6)],
        ["Era el almuerzo de toda la obra de enfrente. Raro no quiere decir falso.", (x) => [6, 14, 22, 30, 38, 46, 54].map((p) => casco(x + p, 32)).join("") + T(x + 32, 46, "raro ≠ error", "comal-claro", 3)],
      ],
      "Leverage": [
        ["Paco amarra un tendedero entre los pedidos de la tarde.", (x) => [[10, 36], [16, 34], [22, 33], [28, 31], [34, 30]].map(([a, b]) => marca(x + a, b)).join("") + linea(x + 6, 37, x + 40, 29)],
        ["Un solo pedido, lejos, a medianoche, jala todo el tendedero.", (x) => [[10, 36], [16, 34], [22, 33], [28, 31], [34, 30]].map(([a, b]) => marca(x + a, b)).join("") + marca(x + 58, 40, "salsa-clara") + linea(x + 6, 33, x + 58, 39)],
        ["Por estar solo y lejos, ese punto pesa más que los demás. Eso es leverage.", (x) => marca(x + 58, 40, "salsa-clara") + linea(x + 6, 33, x + 58, 39) + T(x + 30, 24, "mucho jalón", "comal-claro", 3)],
      ],
      "Error de captura": [
        ["Ticket: 300 tacos a las 25:00 horas.", (x) => ticket(x + 10, 26) + T(x + 40, 28, "300", "crema", 5) + T(x + 40, 38, "25:00", "salsa-clara", 5)],
        ["No existen las 25:00 horas. No es raro: rompe la regla del reloj.", (x) => R(x + 24, 20, 16, 16, "papel") + R(x + 31, 23, 2, 6, "tinta") + R(x + 31, 28, 5, 2, "tinta") + tache(x + 44, 22)],
        ["Es error de captura: se marca y se pregunta quién lo anotó.", (x) => ticket(x + 14, 26, "papel", "salsa") + T(x + 42, 34, "error de captura", "comal-claro", 3)],
      ],
      "Caso raro válido": [
        ["Llega una quinceañera y pide 120 tacos.", (x) => R(x + 22, 30, 10, 10, "rosa") + R(x + 25, 24, 4, 4, "piel") + R(x + 24, 22, 6, 2, "oro") + T(x + 46, 32, "120", "comal-claro", 6)],
        ["Trae folio, anticipo y hora de entrega.", (x) => ticket(x + 12, 26, "papel", "comal") + ticket(x + 24, 26, "manila", "comal") + ticket(x + 36, 26, "papel", "comal")],
        ["Es raro, pero real. Se queda en los datos y se explica en una nota.", (x) => R(x + 22, 30, 10, 10, "rosa") + R(x + 25, 24, 4, 4, "piel") + R(x + 24, 22, 6, 2, "oro") + T(x + 46, 34, "se queda", "comal-claro", 3)],
      ],
    },
  };

  // ================= Nivel 3 · Probabilidad e incertidumbre =================
  const paraguas = (x, y, f = "anil") => R(x - 1, y - 4, 6, 1, f) + R(x, y - 5, 4, 1, f) + R(x + 2, y - 3, 1, 3, "crema");
  const foco = (x, y, on) => (on ? R(x - 2, y - 2, 7, 7, "luz", 0.35) : "") + R(x, y, 3, 3, on ? "luz" : "gris") + R(x + 1, y + 3, 1, 1, "piedra");
  const ejes = (x) => R(x + 8, 18, 1, 25, "crema") + R(x + 8, 42, 50, 1, "crema");
  const nube = (x, pts, f = "suadero") => pts.map(([a, b]) => R(x + 9 + a * 4.8, 41 - b * 2.3, 2, 2, f)).join("");
  const moneda = (x, y, aguila) => R(x, y, 4, 4, "oro") + R(x + 1, y + 1, 2, 2, aguila ? "cafe" : "manila-clara");
  const red = (x, y, w, f = "crema") => R(x, y, w, 1, f) + R(x, y - 2, 1, 4, f) + R(x + w - 1, y - 2, 1, 4, f);
  const pescado = (x, y) => R(x, y, 4, 2, "oro") + R(x + 4, y - 1, 1, 4, "oro");
  const alarma = (x, y, suena) => R(x, y, 8, 5, "papel") + R(x + 3, y + 1, 2, 2, suena ? "salsa" : "gris") + (suena ? R(x - 3, y + 1, 2, 1, "salsa") + R(x + 9, y + 1, 2, 1, "salsa") + R(x - 4, y + 3, 2, 1, "salsa") + R(x + 10, y + 3, 2, 1, "salsa") : "");
  const humo = (x, y) => R(x, y, 3, 2, "gris", 0.7) + R(x + 2, y - 3, 4, 2, "gris", 0.6) + R(x, y - 6, 3, 2, "gris", 0.5);
  const campana = (x, ancho = 6, alto = 20, f = "rosa", desde = 0, hasta = 28) => Array.from({ length: 28 }, (_, i) => { const t = (i - 13.5) / ancho, h = Math.round(alto * Math.exp(-t * t / 2)); return i >= desde && i < hasta ? R(x + 4 + i * 2, 42 - h, 2, h, f, 0.8) : R(x + 4 + i * 2, 41 - h, 2, 1, "crema"); }).join("");
  const nueve = (x, marcar, cosa) => Array.from({ length: 9 }, (_, k) => gente(x + 4 + k * 6.5, 30 + (k % 2) * 3, ROPA[k % 8], { luz: marcar.includes(k) }) + (cosa && cosa.includes(k) ? cosa.dibujo(x + 4 + k * 6.5, 30 + (k % 2) * 3) : "")).join("");
  const conParaguas = Object.assign([1, 4, 6], { dibujo: (a, b) => paraguas(a, b) });
  const N3 = {
    "probabilidad-basica": {
      "Evento": [
        ["Empieza a llover sobre la calle.", (x) => nueve(x, [], null) + Array.from({ length: 14 }, (_, k) => R(x + 3 + k * 4.4, 16 + (k % 3) * 4, 1, 2, "cielo")).join("")],
        ["El evento es «trae paraguas»: se iluminan solo los que cumplen.", (x) => nueve(x, [1, 4, 6], conParaguas)],
        ["Tres de nueve: la probabilidad del evento es 3/9.", (x) => nueve(x, [1, 4, 6], conParaguas) + T(x + 32, 46, "P = 3/9", "comal-claro")],
      ],
      "Complemento": [
        ["Ahora apaga a los del paraguas.", (x) => nueve(x, [], conParaguas)],
        ["Los que quedan, los que se mojan, son el complemento.", (x) => nueve(x, [0, 2, 3, 5, 7, 8], conParaguas)],
        ["6/9 se mojan y 3/9 no. Juntos suman todo: 1.", (x) => nueve(x, [0, 2, 3, 5, 7, 8], conParaguas) + T(x + 32, 46, "3/9 + 6/9 = 1", "comal-claro")],
      ],
      "Independencia": [
        ["De todos los clientes, la mitad le pone salsa.", (x) => Array.from({ length: 8 }, (_, k) => gente(x + 4 + k * 7, 30, ROPA[k % 8]) + (k % 2 ? chile(x + 5 + k * 7, 24) : "")).join("") + T(x + 32, 46, "4 de 8", "comal-claro", 3)],
        ["Entre los que comen con la izquierda, también la mitad.", (x) => R(x + 30, 22, 26, 20, "luz", 0.3) + Array.from({ length: 8 }, (_, k) => gente(x + 4 + k * 7, 30, ROPA[k % 8]) + (k % 2 ? chile(x + 5 + k * 7, 24) : "")).join("") + T(x + 43, 46, "2 de 4", "comal-claro", 3)],
        ["Saber que es zurdo no cambia la salsa: son independientes.", (x) => T(x + 32, 28, "1/2 = 1/2", "comal-claro", 5) + T(x + 32, 40, "independientes", "crema", 3)],
      ],
      "Probabilidad condicional": [
        ["De 10 clientes, 5 piden refresco: 5/10.", (x) => Array.from({ length: 10 }, (_, k) => gente(x + 3 + k * 6, 30, ROPA[k % 8]) + ([0, 2, 3, 4, 8].includes(k) ? R(x + 4 + k * 6, 26, 2, 3, "salsa") : "")).join("")],
        ["Ahora solo mira a los 4 que pidieron para llevar.", (x) => R(x + 1, 22, 26, 20, "luz", 0.3) + Array.from({ length: 10 }, (_, k) => gente(x + 3 + k * 6, 30, ROPA[k % 8]) + ([0, 2, 3, 4, 8].includes(k) ? R(x + 4 + k * 6, 26, 2, 3, "salsa") : "")).join("")],
        ["De esos 4, 3 piden refresco. El de abajo ya no es 10, es 4: P = 3/4.", (x) => T(x + 32, 30, "P(refresco | llevar)", "crema", 3) + T(x + 32, 40, "3/4", "comal-claro", 6)],
      ],
    },
    "variables-aleatorias": {
      "Bernoulli": [
        ["¿Llovió hoy? Si sí, el foco del farol se prende.", (x) => foco(x + 30, 26, true) + T(x + 32, 44, "sí = 1", "comal-claro", 3)],
        ["Si no, se queda apagado.", (x) => foco(x + 30, 26, false) + T(x + 32, 44, "no = 0", "crema", 3)],
        ["Una sola prueba con dos salidas, 1 o 0: eso es una Bernoulli.", (x) => foco(x + 18, 26, true) + foco(x + 42, 26, false) + T(x + 20, 40, "1", "comal-claro") + T(x + 44, 40, "0")],
      ],
      "Binomial": [
        ["Siete días, siete focos.", (x) => [1, 0, 0, 1, 0, 1, 0].map((v, k) => foco(x + 6 + k * 8, 26, !!v)).join("")],
        ["La binomial cuenta cuántos se prendieron: 3 de 7.", (x) => [1, 0, 0, 1, 0, 1, 0].map((v, k) => foco(x + 6 + k * 8, 26, !!v)).join("") + T(x + 32, 44, "3 de 7", "comal-claro")],
        ["Repite muchas semanas y esas cuentas forman su propia gráfica.", (x) => [1, 4, 8, 9, 6, 3, 1, 0].map((h, k) => barra(x + 6 + k * 7, h * 2, "luz", 5)).join("") + piso(x + 4) + T(x + 8, 46, "0", "crema", 3) + T(x + 57, 46, "7", "crema", 3)],
      ],
      "Normal": [
        ["Los clientes se forman por estatura en huacales.", (x) => [1, 3, 6, 8, 6, 3, 1].map((h, k) => huacal(x + 4 + k * 8, h * 2.4)).join("") + piso(x + 3)],
        ["Sale una campana: la media al centro.", (x) => campana(x) + R(x + 32, 18, 1, 24, "salsa-clara")],
        ["La desviación estándar dice qué tan ancha es la campana.", (x) => campana(x, 9, 11, "anil") + campana(x, 3, 22, "rosa") + T(x + 32, 46, "angosta y ancha", "comal-claro", 3)],
      ],
      "Poisson": [
        ["¿Cuántas palomas se paran en el cable en un minuto?", (x) => R(x + 4, 22, 56, 1, "piedra") + paloma(x + 14, 20) + paloma(x + 34, 20)],
        ["Casi siempre 1 o 2; a veces 0; muy rara vez 6.", (x) => [3, 7, 6, 3, 1, 0, 1].map((h, k) => barra(x + 6 + k * 8, h * 2.5, "gris", 6)).join("") + piso(x + 4) + T(x + 9, 46, "0", "crema", 3) + T(x + 57, 46, "6", "crema", 3)],
        ["Contar llegadas en una ventana fija de tiempo es una Poisson.", (x) => R(x + 4, 22, 56, 1, "piedra") + paloma(x + 14, 20) + R(x + 22, 16, 24, 26, "luz", 0.2) + T(x + 34, 46, "1 minuto", "comal-claro", 3)],
      ],
    },
    muestreo: {
      "Variabilidad muestral": [
        ["Don Juan prueba la salsa con una cuchara: pica 6.", (x) => R(x + 10, 30, 16, 10, "comal") + R(x + 11, 30, 14, 2, "salsa") + R(x + 28, 28, 12, 1, "crema") + T(x + 48, 32, "6", "salsa-clara", 6)],
        ["Otra cucharada pica 7. Otra, 5.", (x) => R(x + 10, 30, 16, 10, "comal") + R(x + 11, 30, 14, 2, "salsa") + T(x + 36, 32, "7", "salsa-clara", 6) + T(x + 50, 32, "5", "salsa-clara", 6)],
        ["Misma olla, cucharadas distintas. Es normal: variabilidad muestral.", (x) => [6, 7, 5, 6, 8, 6].map((v, k) => marca(x + 8 + v * 5, 30 - k * 2, "salsa")).join("") + recta(x, 34)],
      ],
      "Sesgo de selección": [
        ["Paco pregunta «¿te gusta el picante?» en la puerta de la tienda de salsas.", (x) => R(x + 38, 18, 20, 24, "ladrillo") + R(x + 44, 30, 8, 12, "madera") + chile(x + 46, 22) + gente(x + 30, 32, "anil") + gente(x + 22, 32, "rosa")],
        ["Todos dicen que sí.", (x) => R(x + 38, 18, 20, 24, "ladrillo") + R(x + 44, 30, 8, 12, "madera") + gente(x + 30, 32, "anil") + gente(x + 22, 32, "rosa") + gente(x + 14, 32, "comal") + T(x + 22, 26, "sí sí sí", "comal-claro", 3)],
        ["Solo preguntó a quien ya iba por salsa. Eso es sesgo de selección.", (x) => R(x + 38, 18, 20, 24, "ladrillo") + R(x + 2, 22, 30, 20, "sombra", 0.6) + gente(x + 8, 32, "morado-claro") + gente(x + 20, 32, "naranja") + T(x + 17, 46, "a ellos no", "salsa-clara", 3)],
      ],
      "Ley de los grandes números": [
        ["Paco echa cuatro volados: tres águilas. ¡75%!", (x) => [1, 1, 0, 1].map((a, k) => moneda(x + 16 + k * 8, 28, !!a)).join("") + T(x + 32, 44, "3 de 4", "comal-claro", 3)],
        ["Sigue echando: la cuenta brinca mucho al principio…", (x) => R(x + 4, 30, 56, 1, "crema", 0.4) + linea(x + 4, 22, x + 10, 36) + linea(x + 10, 36, x + 16, 25) + linea(x + 16, 25, x + 22, 33) + linea(x + 22, 33, x + 30, 28)],
        ["…y con cientos de volados se calma cerca de la mitad.", (x) => R(x + 4, 30, 56, 1, "crema", 0.4) + linea(x + 4, 22, x + 10, 36) + linea(x + 10, 36, x + 16, 25) + linea(x + 16, 25, x + 22, 33) + linea(x + 22, 33, x + 30, 28) + linea(x + 30, 28, x + 44, 31) + linea(x + 44, 31, x + 60, 30) + T(x + 50, 40, "50%", "comal-claro", 3)],
      ],
    },
    incertidumbre: {
      "Error estándar": [
        ["Cada cucharada de salsa pica distinto: de 3 a 9.", (x) => [3, 5, 9, 4, 7, 8, 6, 5].map((v, k) => marca(x + 6 + v * 5, 26 - (k % 3) * 2, "salsa")).join("") + recta(x, 30)],
        ["Diez cocineros prueban cinco cucharadas cada uno y dan su promedio.", (x) => [5.6, 6.2, 5.9, 6.4, 6.0, 5.8].map((v, k) => marca(x + 6 + v * 5, 38 - (k % 3) * 2, "comal-claro")).join("") + recta(x, 42)],
        ["Los promedios bailan menos que las cucharadas. Ese baile es el error estándar.", (x) => [3, 5, 9, 4, 7, 8, 6, 5].map((v, k) => marca(x + 6 + v * 5, 26 - (k % 3) * 2, "salsa")).join("") + recta(x, 30) + [5.6, 6.2, 5.9, 6.4, 6.0, 5.8].map((v, k) => marca(x + 6 + v * 5, 38 - (k % 3) * 2, "comal-claro")).join("") + recta(x, 42)],
      ],
      "Intervalo de confianza": [
        ["Paco avienta una red para atrapar el pescado dorado: la media verdadera.", (x) => pescado(x + 30, 30) + red(x + 20, 34, 22)],
        ["Con el mismo método, casi todas las redes lo atrapan…", (x) => R(x + 32, 16, 1, 28, "oro", 0.5) + [[20, 18], [24, 22], [18, 26], [22, 30], [26, 34], [40, 38], [21, 42]].map(([a, b]) => red(x + a, b, 18, a === 40 ? "salsa-clara" : "crema")).join("")],
        ["…pero esta red, en particular, o lo atrapó o no. El 95% habla del método.", (x) => R(x + 32, 16, 1, 28, "oro", 0.5) + red(x + 40, 38, 18, "salsa-clara") + T(x + 20, 30, "95% de las redes", "comal-claro", 3)],
      ],
      "Bootstrap": [
        ["Los tickets del día van a una cubeta.", (x) => R(x + 22, 26, 18, 16, "piedra") + R(x + 21, 25, 20, 2, "piedra-oscura") + ticket(x + 26, 18) + ticket(x + 32, 20)],
        ["Paco saca uno, lo anota y lo regresa. Así, una y otra vez.", (x) => R(x + 22, 26, 18, 16, "piedra") + R(x + 21, 25, 20, 2, "piedra-oscura") + ticket(x + 44, 22) + flecha(x + 42, 34, 6) + T(x + 52, 40, "y de vuelta", "crema", 3)],
        ["Cada vuelta da otro promedio. Lo que varían dice qué tan seguro estás.", (x) => [2, 5, 9, 10, 7, 3, 1].map((h, k) => barra(x + 6 + k * 8, h * 2, "manila", 6)).join("") + piso(x + 4)],
      ],
    },
    "pruebas-hipotesis": {
      "Hipótesis": [
        ["Se corre el rumor: la salsa nueva vende más.", (x) => gente(x + 14, 32, "rosa") + gente(x + 22, 32, "anil") + T(x + 42, 28, "¿vende más?", "comal-claro", 3)],
        ["Historia aburrida (H0): vende igual. Historia nueva (H1): vende más.", (x) => T(x + 18, 28, "H0", "crema", 6) + T(x + 18, 38, "igual", "crema", 3) + T(x + 46, 28, "H1", "comal-claro", 6) + T(x + 46, 38, "más", "comal-claro", 3)],
        ["Los datos dicen cuál historia aguanta.", (x) => tabla(x + 14, 20, 4, 4) + T(x + 32, 46, "evidencia", "comal-claro", 3)],
      ],
      "p-value": [
        ["Imagina un mundo donde la salsa nueva vende igual (H0).", (x) => campana(x, 6, 20, "rosa", 30, 0)],
        ["Lo que vimos cae muy en la orilla de ese mundo.", (x) => campana(x, 6, 20, "rosa", 24, 28) + R(x + 52, 18, 1, 24, "salsa-clara")],
        ["El p-value es esa orillita: qué tan raro sería verlo si H0 fuera cierta.", (x) => campana(x, 6, 20, "rosa", 24, 28) + R(x + 52, 18, 1, 24, "salsa-clara") + T(x + 32, 24, "p = 0.03", "comal-claro")],
      ],
      "Error tipo I": [
        ["Suena la alarma de humo del puesto.", (x) => alarma(x + 28, 20, true) + R(x + 10, 36, 44, 6, "comal")],
        ["Era Don Juan asando cebollas. No había incendio.", (x) => alarma(x + 28, 20, true) + R(x + 10, 36, 44, 6, "comal") + humo(x + 30, 32) + R(x + 22, 34, 4, 2, "crema-suave")],
        ["Alarma sin incendio: error tipo I. Rechazaste H0 y H0 era cierta.", (x) => alarma(x + 28, 20, true) + T(x + 32, 40, "falsa alarma", "salsa-clara")],
      ],
      "Error tipo II": [
        ["Se quema una tortilla en el comal.", (x) => alarma(x + 28, 18, false) + R(x + 10, 36, 44, 6, "comal") + R(x + 26, 33, 10, 3, "negro") + humo(x + 30, 30)],
        ["La alarma no suena.", (x) => alarma(x + 28, 18, false) + R(x + 10, 36, 44, 6, "comal") + R(x + 26, 33, 10, 3, "negro") + humo(x + 30, 30) + T(x + 50, 22, "…", "crema", 6)],
        ["Había problema y no lo detectó: error tipo II.", (x) => alarma(x + 28, 20, false) + T(x + 32, 40, "alarma dormida", "salsa-clara")],
      ],
      "Potencia": [
        ["Una alarma vieja solo suena con humo negro.", (x) => alarma(x + 18, 24, false) + humo(x + 40, 34)],
        ["Una más sensible suena también con poquito humo.", (x) => alarma(x + 18, 24, true) + humo(x + 40, 34)],
        ["Potencia: qué tanto suena cuando sí hay problema. Más datos, más potencia.", (x) => alarma(x + 28, 20, true) + T(x + 32, 40, "detecta lo real", "comal-claro", 3)],
      ],
    },
  };

  // ================= Nivel 4 · Relaciones entre variables =================
  const subeJunto = [[1, 2], [2, 3], [3, 3], [4, 5], [5, 6], [6, 6], [7, 8], [8, 9], [9, 9]];
  const regado = [[1, 4], [2, 8], [3, 2], [4, 6], [5, 3], [6, 9], [7, 5], [8, 7], [9, 4]];
  const N4 = {
    "relacion-visual": {
      "Scatterplot": [
        ["De cada cliente: cuántos tacos pidió y cuánto esperó.", (x) => gente(x + 14, 32, "anil") + ticket(x + 24, 28) + T(x + 46, 30, "tacos", "crema", 3) + T(x + 46, 38, "espera", "crema", 3)],
        ["Un punto por cliente: tacos a lo ancho, espera a lo alto.", (x) => ejes(x) + nube(x, subeJunto)],
      ],
      "Tendencia": [
        ["En la nube se ve que con más tacos, más espera.", (x) => ejes(x) + nube(x, subeJunto)],
        ["Una línea resume el centro de la nube. No toca a todos, y está bien.", (x) => ejes(x) + nube(x, subeJunto) + linea(x + 10, 38, x + 54, 19, "comal-claro")],
      ],
      "Forma de relación": [
        ["Al principio, cada taco más suma poquita espera.", (x) => ejes(x) + nube(x, [[1, 1], [2, 1.5], [3, 2], [4, 2.5], [5, 3]])],
        ["Cuando el comal se llena, la espera se dispara.", (x) => ejes(x) + nube(x, [[1, 1], [2, 1.5], [3, 2], [4, 2.5], [5, 3], [6, 4.5], [7, 6.5], [8, 9]]) + T(x + 30, 24, "curva", "comal-claro", 3)],
        ["Recta, curva o meseta: mira la forma antes de calcular.", (x) => linea(x + 4, 40, x + 20, 24) + linea(x + 24, 40, x + 32, 38) + linea(x + 32, 38, x + 40, 24) + linea(x + 44, 40, x + 50, 26) + R(x + 50, 26, 10, 1, "crema")],
      ],
      "Grupos": [
        ["Todos los puntos juntos parecen una nube revuelta.", (x) => ejes(x) + nube(x, [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7], [4, 8], [5, 8.5], [6, 9]])],
        ["Píntalos: de día en azul, de noche en naranja.", (x) => ejes(x) + nube(x, [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], "anil") + nube(x, [[3, 7], [4, 8], [5, 8.5], [6, 9]], "naranja")],
        ["Cada grupo tiene su propia nube y su propia historia.", (x) => ejes(x) + nube(x, [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], "anil") + nube(x, [[3, 7], [4, 8], [5, 8.5], [6, 9]], "naranja") + T(x + 50, 30, "2 grupos", "comal-claro", 3)],
      ],
    },
    correlacion: {
      "Dirección": [
        ["Más calor, más aguas frescas: suben juntas.", (x) => ejes(x) + nube(x, subeJunto, "naranja") + T(x + 40, 46, "positiva", "comal-claro", 3)],
        ["Más lluvia, menos clientes: una sube y la otra baja.", (x) => ejes(x) + nube(x, subeJunto.map(([a, b]) => [a, 10 - b]), "anil") + T(x + 40, 46, "negativa", "comal-claro", 3)],
      ],
      "Fuerza": [
        ["Puntos pegaditos a una línea: relación fuerte.", (x) => ejes(x) + nube(x, subeJunto)],
        ["Puntos regados: relación débil, aunque vayan para el mismo lado.", (x) => ejes(x) + nube(x, [[1, 1], [2, 6], [3, 3], [4, 7], [5, 4], [6, 9], [7, 5], [8, 9], [9, 6]])],
      ],
      "Pearson": [
        ["Pearson mide qué tan pegados a una recta están los puntos: de −1 a 1.", (x) => ejes(x) + nube(x, subeJunto) + T(x + 44, 26, "r = 0.97", "comal-claro", 3)],
        ["Puntos regados por todos lados: cerca de 0.", (x) => ejes(x) + nube(x, regado) + T(x + 44, 26, "r ≈ 0", "crema", 3)],
        ["Ojo: los puntos de un columpio forman una curva perfecta y Pearson da casi 0.", (x) => ejes(x) + nube(x, [[1, 9], [2, 6], [3, 4], [4, 2.5], [5, 2], [6, 2.5], [7, 4], [8, 6], [9, 9]]) + T(x + 32, 24, "r ≈ 0", "salsa-clara", 3)],
      ],
      "Spearman": [
        ["Spearman olvida cuánto vale cada uno y usa su lugar en la fila.", (x) => [1, 2, 3, 4, 5].map((h, k) => alto(x + 10 + k * 9, h * 2, ROPA[k]) + T(x + 12 + k * 9, 46, k + 1, "crema", 3)).join("")],
        ["Si siempre que uno sube el otro también, aunque sea en curva, Spearman da 1.", (x) => ejes(x) + nube(x, [[1, 1], [2, 1.2], [3, 1.6], [4, 2.2], [5, 3], [6, 4.5], [7, 6.5], [8, 9]]) + T(x + 30, 24, "ρ = 1", "comal-claro", 3)],
      ],
      "Correlación y extremos": [
        ["Sin el señor de los 40 tacos, casi no hay relación.", (x) => ejes(x) + nube(x, [[1, 3], [2, 5], [3, 2], [4, 4], [5, 3], [3, 4]]) + T(x + 44, 26, "r ≈ 0.1", "crema", 3)],
        ["Con él, la correlación brinca. Investiga ese punto antes de creerle.", (x) => ejes(x) + nube(x, [[1, 3], [2, 5], [3, 2], [4, 4], [5, 3], [3, 4]]) + nube(x, [[9.5, 9.5]], "salsa-clara") + T(x + 32, 24, "r ≈ 0.8", "salsa-clara", 3)],
      ],
    },
    confusion: {
      "Causalidad": [
        ["Cuando llueve, la calle se llena de paraguas.", (x) => nueve(x, [], Object.assign([0, 1, 2, 3, 4, 5, 6, 7, 8], { dibujo: (a, b) => paraguas(a, b) }))],
        ["Pero quitarle los paraguas a todos no detiene la lluvia.", (x) => nueve(x, [], null) + Array.from({ length: 14 }, (_, k) => R(x + 3 + k * 4.4, 16 + (k % 3) * 4, 1, 2, "cielo")).join("")],
        ["Ir juntos no es causar. Para hablar de causa hace falta comparar con un contraste.", (x) => T(x + 32, 28, "juntos ≠ causa", "comal-claro") + T(x + 32, 38, "compara", "crema", 3)],
      ],
      "Confusores": [
        ["Los días que se venden más paraguas, también se vende más caldo.", (x) => paraguas(x + 18, 30) + R(x + 36, 30, 10, 8, "comal") + R(x + 37, 30, 8, 2, "naranja")],
        ["¿El paraguas da hambre? No: la lluvia mueve a los dos. Es el confusor.", (x) => Array.from({ length: 10 }, (_, k) => R(x + 4 + k * 6, 16 + (k % 3) * 3, 1, 2, "cielo")).join("") + linea(x + 32, 26, x + 20, 34) + linea(x + 32, 26, x + 44, 34) + paraguas(x + 18, 40) + R(x + 42, 36, 8, 6, "comal")],
        ["Compara solo días con lluvia entre sí, y la relación se desaparece.", (x) => R(x + 4, 18, 56, 24, "cielo", 0.15) + T(x + 32, 32, "mismo clima", "comal-claro")],
      ],
      "Sesgo de agregación": [
        ["Juntando todo, a la señora le regresan más clientes que a Don Juan.", (x) => barra(x + 16, 16, "rosa", 10) + barra(x + 34, 12, "anil", 10) + piso(x + 10, 40) + T(x + 21, 46, "señora", "crema", 3) + T(x + 39, 46, "Don Juan", "crema", 3)],
        ["Pero de día y de noche, por separado, gana Don Juan.", (x) => barra(x + 6, 18, "rosa", 6) + barra(x + 13, 22, "anil", 6) + barra(x + 36, 8, "rosa", 6) + barra(x + 43, 11, "anil", 6) + piso(x + 4) + T(x + 13, 46, "día", "crema", 3) + T(x + 43, 46, "noche", "crema", 3)],
        ["Don Juan atiende casi todo de noche, cuando regresan menos. Juntar los grupos engaña.", (x) => R(x + 32, 18, 28, 24, "noche", 0.8) + gente(x + 40, 30, "anil") + gente(x + 48, 30, "anil") + gente(x + 10, 30, "rosa") + gente(x + 18, 30, "rosa")],
      ],
    },
    "tablas-cruzadas": {
      "Proporciones": [
        ["De 20 clientes de noche, 5 pidieron refresco.", (x) => Array.from({ length: 20 }, (_, k) => R(x + 6 + (k % 10) * 5, 24 + Math.floor(k / 10) * 9, 3, 6, k < 5 ? "salsa" : "anil-gris")).join("")],
        ["Proporción: 5 entre 20, o sea 25%. El de abajo es todo el grupo.", (x) => T(x + 32, 28, "5 / 20", "crema", 6) + T(x + 32, 40, "= 25%", "comal-claro", 5)],
      ],
      "Riesgo relativo": [
        ["Sin salsa del diablo, a 1 de cada 20 le da hipo.", (x) => Array.from({ length: 20 }, (_, k) => R(x + 6 + (k % 10) * 5, 24 + Math.floor(k / 10) * 9, 3, 6, k < 1 ? "morado-claro" : "anil-gris")).join("")],
        ["Con salsa del diablo, a 4 de cada 20.", (x) => Array.from({ length: 20 }, (_, k) => R(x + 6 + (k % 10) * 5, 24 + Math.floor(k / 10) * 9, 3, 6, k < 4 ? "morado-claro" : "salsa-clara")).join("")],
        ["Riesgo relativo: 4/20 entre 1/20 = 4. Cuatro veces más hipo.", (x) => T(x + 32, 30, "(4/20) ÷ (1/20)", "crema", 3) + T(x + 32, 40, "= 4", "comal-claro", 6)],
      ],
      "Odds": [
        ["Con salsa del diablo: 4 con hipo y 16 sin hipo.", (x) => Array.from({ length: 20 }, (_, k) => R(x + 6 + (k % 10) * 5, 24 + Math.floor(k / 10) * 9, 3, 6, k < 4 ? "morado-claro" : "salsa-clara")).join("")],
        ["Odds: los que sí entre los que no. 4 a 16 = 0.25.", (x) => T(x + 32, 30, "4 / 16 = 0.25", "comal-claro", 5) + T(x + 32, 40, "odds", "crema", 3)],
        ["No es lo mismo que la proporción: 4 de 20 = 0.20.", (x) => T(x + 32, 28, "odds 0.25", "comal-claro", 4) + T(x + 32, 38, "proporción 0.20", "crema", 4)],
      ],
    },
  };

  // ================= Nivel 5 · Datos en serio: SQL, joins y tablas =================
  const caja = (x, y, w, h, t, f = "papel", tf = "tinta", s = 3) => R(x, y, w, h, f) + (t ? T(x + w / 2, y + h / 2 + 1.3, t, tf, s) : "");
  const tira = (x, cajas) => cajas.map(([t, w], k, a) => { const px = x + a.slice(0, k).reduce((s, [, ww]) => s + ww + 4, 0); return caja(px, 26, w, 9, t, k === a.length - 1 ? "comal-claro" : "papel") + (k ? R(px - 4, 30, 3, 1, "crema") : ""); }).join("");
  const enlace = (x1, y1, x2, y2, f = "comal-claro") => linea(x1, y1, x2, y2, f);
  const N5 = {
    "arquitectura-datos": {
      "Unidad y granularidad": [
        ["Una tabla tiene una fila por noche: «el martes, 80 tacos».", (x) => tabla(x + 14, 22, 4, 2, { fila: 1 }) + T(x + 50, 30, "noche", "comal-claro", 3)],
        ["Otra tiene una fila por noche y por cliente.", (x) => tabla(x + 10, 18, 6, 3, { fila: 2 }) + T(x + 50, 30, "noche +", "comal-claro", 3) + T(x + 50, 35, "cliente", "comal-claro", 3)],
        ["Antes de sumar, di qué es una fila. Si no, cuentas noches como si fueran clientes.", (x) => T(x + 32, 30, "1 fila = ¿qué?", "comal-claro", 5)],
      ],
      "Esquema y claves": [
        ["Cada cliente frecuente tiene su credencial con número.", (x) => R(x + 20, 24, 24, 14, "papel") + R(x + 22, 26, 6, 7, "piel") + T(x + 37, 31, "#17", "tinta", 4)],
        ["Los pedidos guardan ese número, no el nombre: hay tres Juanes en la colonia.", (x) => tabla(x + 4, 20, 4, 2, { col: 0 }) + tabla(x + 38, 20, 4, 2, { col: 1 }) + enlace(x + 12, 27, x + 47, 27) + enlace(x + 12, 32, x + 47, 37)],
        ["El esquema dice qué tipo lleva cada columna; la llave une tablas sin confusiones.", (x) => tabla(x + 4, 20, 4, 2, { col: 0 }) + tabla(x + 38, 20, 4, 2, { col: 1 }) + enlace(x + 12, 27, x + 47, 27) + T(x + 32, 46, "llave", "comal-claro", 3)],
      ],
    },
    "sql-preguntas": {
      "Consulta orientada a pregunta": [
        ["Primero la pregunta: ¿cuántos de pastor se vendieron el viernes?", (x) => caja(x + 6, 24, 52, 10, "¿pastor el viernes?", "papel")],
        ["Eliges columnas, filtras filas, y sale una tablita que contesta.", (x) => tabla(x + 2, 18, 5, 3) + flecha(x + 31, 30) + tabla(x + 42, 26, 2, 2, { fila: 1 })],
      ],
      "Agregación y grupos": [
        ["Cien tickets sueltos de la noche.", (x) => Array.from({ length: 24 }, (_, k) => R(x + 4 + (k % 12) * 4.8, 24 + Math.floor(k / 12) * 8, 3, 5, "papel")).join("")],
        ["Se agrupan por sabor: quedan 3 renglones.", (x) => tabla(x + 18, 22, 4, 3) + T(x + 32, 46, "100 → 3 filas", "comal-claro", 3)],
        ["Al agrupar cambia qué es una fila. Di sobre cuántos cuentas: 40 de 100.", (x) => T(x + 32, 30, "40 / 100", "comal-claro", 6)],
      ],
    },
    "relaciones-joins": {
      "Semántica de JOIN y anti-join": [
        ["Una lista de clientes y una de pedidos.", (x) => [0, 1, 2, 3].map((k) => gente(x + 6, 18 + k * 6, ROPA[k])).join("") + [0, 1, 2].map((k) => ticket(x + 50, 18 + k * 8)).join("")],
        ["INNER JOIN: solo quien aparece en las dos.", (x) => [0, 1, 2, 3].map((k) => gente(x + 6, 18 + k * 6, ROPA[k], { luz: k < 2 })).join("") + [0, 1, 2].map((k) => ticket(x + 50, 18 + k * 8)).join("") + enlace(x + 12, 20, x + 49, 22) + enlace(x + 12, 26, x + 49, 30)],
        ["LEFT: todos los clientes, aunque no pidan. ANTI: solo los que nunca pidieron.", (x) => [0, 1, 2, 3].map((k) => gente(x + 6, 18 + k * 6, ROPA[k], { luz: k >= 2 })).join("") + T(x + 20, 34, "vacío", "crema", 3) + T(x + 44, 46, "anti-join", "comal-claro", 3)],
      ],
      "Cardinalidad de JOIN": [
        ["Un cliente, una credencial: uno a uno.", (x) => gente(x + 14, 30, "anil") + enlace(x + 20, 33, x + 40, 33) + R(x + 42, 30, 8, 6, "papel")],
        ["Un cliente, muchos pedidos: uno a muchos.", (x) => gente(x + 14, 30, "anil") + [24, 32, 40].map((b) => enlace(x + 20, 33, x + 42, b) + ticket(x + 44, b - 4)).join("")],
        ["Muchos clientes y muchas salsas: muchos a muchos. Ahí hay que tener cuidado.", (x) => [24, 32, 40].map((a) => gente(x + 12, a - 4, "rosa") + [26, 34, 42].map((b) => enlace(x + 18, a - 1, x + 46, b - 2, "salsa-clara")).join("")).join("") + [26, 34, 42].map((b) => chile(x + 48, b - 4)).join("")],
      ],
      "Explosión de filas en un JOIN": [
        ["Paco tiene 3 pedidos y 4 promociones.", (x) => [0, 1, 2].map((k) => ticket(x + 8 + k * 8, 26)).join("") + [0, 1, 2, 3].map((k) => R(x + 38 + k * 6, 28, 4, 6, "oro")).join("")],
        ["Las juntas por su nombre y salen 12 filas: 3 × 4.", (x) => Array.from({ length: 12 }, (_, k) => R(x + 8 + (k % 6) * 8, 22 + Math.floor(k / 6) * 9, 6, 7, "salsa-clara")).join("") + T(x + 32, 46, "3 × 4 = 12", "salsa-clara", 3)],
        ["Sus tacos se cuentan cuatro veces. Compara conteos antes y después de cada JOIN.", (x) => T(x + 32, 30, "3 → 12 ?", "salsa-clara", 6) + T(x + 32, 42, "revisa conteos", "comal-claro", 3)],
      ],
    },
    "sql-analitico": {
      "CTE trazable": [
        ["La receta en pasos con nombre: limpios, del viernes, por sabor.", (x) => tira(x + 2, [["limpios", 16], ["viernes", 16], ["sabor", 16]])],
        ["Cada paso dice cuántas filas tiene. Si algo se pierde, se ve dónde.", (x) => tira(x + 2, [["100", 12], ["92", 12], ["30", 12], ["3", 12]])],
      ],
      "Funciones de ventana": [
        ["Los clientes siguen formados, cada uno en su lugar.", (x) => [0, 1, 2, 3, 4, 5].map((k) => gente(x + 6 + k * 9, 30, k < 3 ? "salsa-clara" : "suadero")).join("")],
        ["Ahora cada uno trae en la mano el total de su sabor, sin perder su lugar.", (x) => [0, 1, 2, 3, 4, 5].map((k) => gente(x + 6 + k * 9, 30, k < 3 ? "salsa-clara" : "suadero") + T(x + 8 + k * 9, 27, k < 3 ? "9" : "7", "comal-claro", 3)).join("")],
        ["La ventana calcula por grupo y deja todas las filas.", (x) => R(x + 4, 22, 26, 20, "luz", 0.2) + R(x + 31, 22, 27, 20, "luz", 0.35) + T(x + 32, 46, "6 filas siguen", "comal-claro", 3)],
      ],
      "Rezagos y fecha de corte": [
        ["Junto a lo de hoy anotas lo que vendiste ayer: eso es LAG.", (x) => tabla(x + 10, 20, 5, 3, { col: 2 }) + T(x + 36, 46, "ayer", "comal-claro", 3)],
        ["Anotar lo de mañana parece buena idea…", (x) => tabla(x + 10, 20, 5, 3, { col: 2 }) + R(x + 37, 20, 8, 25, "salsa-clara", 0.6) + T(x + 41, 46, "mañana", "salsa-clara", 3)],
        ["…pero el martes en la noche no sabes el miércoles. El corte tapa el futuro.", (x) => tabla(x + 10, 20, 5, 3) + R(x + 36, 18, 1, 28, "salsa") + R(x + 37, 20, 22, 25, "negro", 0.7) + T(x + 48, 34, "corte", "salsa-clara", 3)],
      ],
    },
    "tabla-analitica": {
      "Población y ventanas": [
        ["¿A quién estudias? A los clientes que vinieron en enero.", (x) => R(x + 4, 24, 18, 10, "anil", 0.7) + T(x + 13, 31, "ene", "crema", 3)],
        ["Miras su historia hasta el 1 de febrero: esas son las variables.", (x) => R(x + 4, 24, 18, 10, "anil", 0.7) + R(x + 22, 24, 18, 10, "comal", 0.7) + T(x + 13, 31, "ene", "crema", 3) + T(x + 31, 31, "historia", "crema", 3)],
        ["Y después ves si regresan en febrero: esa es la respuesta. Las ventanas no se enciman.", (x) => R(x + 4, 24, 18, 10, "anil", 0.7) + R(x + 22, 24, 18, 10, "comal", 0.7) + R(x + 41, 24, 18, 10, "rosa", 0.7) + R(x + 40, 20, 1, 18, "salsa") + T(x + 50, 31, "feb", "crema", 3)],
      ],
      "ABT temporal": [
        ["Pedidos, clientes y clima llegan de tres lados.", (x) => tabla(x + 2, 18, 3, 2) + tabla(x + 24, 18, 3, 2) + tabla(x + 46, 18, 3, 2)],
        ["Terminan en una fila por cliente y fecha de corte, con su respuesta al final.", (x) => enlace(x + 10, 34, x + 30, 40) + enlace(x + 32, 34, x + 32, 40) + enlace(x + 54, 34, x + 34, 40) + tabla(x + 8, 40, 1, 5, { col: 4 })],
      ],
      "Deduplicación por entidad": [
        ["Doña Mari se cambió de teléfono tres veces.", (x) => [0, 1, 2].map((k) => R(x + 8 + k * 18, 26, 14, 9, "papel") + T(x + 15 + k * 18, 32, ["ene", "mar", "jun"][k], "tinta", 3)).join("")],
        ["No borres por parecido. Ordena por fecha y quédate con la última versión válida.", (x) => [0, 1, 2].map((k) => R(x + 8 + k * 18, 26, 14, 9, k === 2 ? "comal-claro" : "papel", k === 2 ? 1 : 0.4) + T(x + 15 + k * 18, 32, ["ene", "mar", "jun"][k], "tinta", 3)).join("") + T(x + 50, 44, "la última", "comal-claro", 3)],
      ],
    },
    "fuentes-modernas": {
      "CSV frente a Parquet": [
        ["En CSV, para saber las propinas lees cada ticket completo.", (x) => Array.from({ length: 5 }, (_, k) => R(x + 8, 20 + k * 5, 48, 4, "papel") + R(x + 44, 20 + k * 5, 8, 4, "oro")).join("")],
        ["En Parquet hay un cajón por columna: abres solo el de propinas.", (x) => [0, 1, 2, 3].map((k) => R(x + 8 + k * 13, 20, 11, 24, k === 3 ? "oro" : "madera", k === 3 ? 1 : 0.5)).join("") + T(x + 51, 46, "propina", "comal-claro", 3)],
      ],
      "API paginada": [
        ["El proveedor manda la lista de clientes de diez en diez hojas.", (x) => [0, 1, 2].map((k) => R(x + 14 + k * 4, 22 + k * 3, 16, 14, "papel")).join("") + T(x + 48, 32, "pág. 1", "crema", 3)],
        ["Pides la que sigue hasta que te contesta «ya no hay».", (x) => [0, 1, 2, 3, 4].map((k) => R(x + 4 + k * 11, 26, 9, 10, "papel")).join("") + T(x + 32, 44, "fin", "comal-claro", 3)],
        ["Si se cae, reintentas pocas veces y quitas los repetidos.", (x) => [0, 1, 2].map((k) => R(x + 4 + k * 11, 26, 9, 10, "papel")).join("") + R(x + 37, 26, 9, 10, "salsa-clara") + T(x + 50, 31, "x2", "salsa-clara", 3) + T(x + 32, 44, "sin repetidos", "comal-claro", 3)],
      ],
      "DuckDB y Polars": [
        ["Dos cocineros, la misma receta: uno la escribe en SQL y otro en columnas.", (x) => gente(x + 14, 30, "anil") + gente(x + 44, 30, "rosa") + T(x + 16, 26, "SQL", "comal-claro", 3) + T(x + 46, 26, "cols", "comal-claro", 3)],
        ["Llegan al mismo plato. Usa el que te deje la receta más clara.", (x) => gente(x + 14, 30, "anil") + gente(x + 44, 30, "rosa") + taco(x + 28, 32) + T(x + 30, 44, "mismo resultado", "comal-claro", 3)],
      ],
    },
    "calidad-procedencia": {
      "Contrato y esquema": [
        ["El tortillero promete: kilos en número, fecha y nada vacío.", (x) => R(x + 18, 20, 28, 22, "papel") + R(x + 21, 24, 22, 1, "papel-sombra") + R(x + 21, 28, 22, 1, "papel-sombra") + R(x + 21, 32, 16, 1, "papel-sombra")],
        ["Un día manda «muchos» en vez de un número. El portón lo detiene.", (x) => R(x + 30, 18, 2, 26, "piedra") + R(x + 32, 26, 14, 2, "salsa") + R(x + 10, 26, 16, 9, "papel") + T(x + 18, 32, "muchos", "tinta", 3)],
      ],
      "Integridad de datos": [
        ["En la puerta hay reglas: folio único, cantidad positiva y cliente que exista.", (x) => R(x + 30, 18, 2, 26, "piedra") + T(x + 46, 26, "único", "crema", 3) + T(x + 46, 32, "> 0", "crema", 3) + T(x + 46, 38, "existe", "crema", 3)],
        ["Cada ticket pasa y se marca: bien, o en qué regla falló.", (x) => [0, 1, 2, 3].map((k) => ticket(x + 8 + k * 13, 26, "papel", k === 2 ? "salsa" : "comal")).join("") + T(x + 34, 44, "falló: > 0", "salsa-clara", 3)],
      ],
      "Linaje y snapshot": [
        ["El total del viernes salió de tickets, limpieza y suma.", (x) => tira(x + 2, [["tickets", 16], ["limpia", 14], ["suma", 14]])],
        ["Se toma una foto fechada de los datos para repetir el cálculo igual mañana.", (x) => R(x + 20, 20, 24, 18, "papel") + R(x + 22, 22, 20, 12, "anil-gris") + R(x + 28, 18, 8, 2, "papel") + T(x + 32, 44, "foto 31 dic", "comal-claro", 3)],
      ],
    },
  };

  // ================= Nivel 6 · Modelos que se pueden explicar =================
  const noches = [[1, 2], [2, 3.5], [3, 3], [4, 5], [5, 5.5], [6, 6], [7, 7.5], [8, 7], [9, 9]];
  const rectaN = (x, f = "comal-claro") => linea(x + 10, 37, x + 54, 19, f);
  const N6 = {
    "regresion-lineal": {
      "Ajuste": [
        ["Cada noche: cuánta gente pasó y cuántos tacos se vendieron.", (x) => ejes(x) + nube(x, noches)],
        ["La recta que queda más cerca de todos los puntos es el ajuste.", (x) => ejes(x) + nube(x, noches) + rectaN(x)],
      ],
      "Pendiente": [
        ["Camina un paso a la derecha sobre la recta: diez personas más.", (x) => ejes(x) + rectaN(x) + R(x + 26, 31, 10, 1, "crema")],
        ["La recta sube dos escalones: veinte tacos más. Esa subida es la pendiente.", (x) => ejes(x) + rectaN(x) + R(x + 26, 31, 10, 1, "crema") + R(x + 36, 27, 1, 4, "salsa-clara") + T(x + 46, 34, "+20", "salsa-clara", 3)],
      ],
      "Intercepto": [
        ["Alarga la recta hasta donde no pasa nadie.", (x) => ejes(x) + linea(x + 9, 38, x + 54, 19, "comal-claro") + R(x + 7, 37, 3, 3, "salsa")],
        ["Ahí dice «4 tacos con cero personas». No pasa: el intercepto solo sostiene la recta.", (x) => ejes(x) + linea(x + 9, 38, x + 54, 19, "comal-claro") + R(x + 7, 37, 3, 3, "salsa") + T(x + 22, 30, "4 tacos", "salsa-clara", 3)],
      ],
      "Residuales": [
        ["De cada punto a la recta hay una distancia: el residual.", (x) => ejes(x) + nube(x, noches) + rectaN(x) + R(x + 29, 30, 1, 3, "salsa-clara") + R(x + 44, 23, 1, 3, "anil")],
        ["Arriba de la recta, vendiste más de lo esperado. Abajo, menos.", (x) => ejes(x) + nube(x, noches) + rectaN(x) + T(x + 22, 22, "+ arriba", "anil", 3) + T(x + 46, 40, "− abajo", "salsa-clara", 3)],
      ],
      "Supuestos": [
        ["Pinta solo los residuales, alrededor de cero.", (x) => R(x + 6, 30, 52, 1, "crema") + [[1, 1], [2, -1], [3, 0.5], [4, -0.5], [5, 1], [6, -1], [7, 0], [8, 1], [9, -1]].map(([a, b]) => marca(x + 4 + a * 5.5, 30 - b * 4)).join("")],
        ["Si forman una U, la recta no era la forma correcta.", (x) => R(x + 6, 30, 52, 1, "crema") + [[1, 4], [2, 2], [3, 0], [4, -1.5], [5, -2], [6, -1.5], [7, 0], [8, 2], [9, 4]].map(([a, b]) => marca(x + 4 + a * 5.5, 30 - b * 3, "salsa-clara")).join("")],
        ["Si se abren como abanico, el error crece con la noche. Hay que revisarlo.", (x) => R(x + 6, 30, 52, 1, "crema") + [[1, 0.3], [2, -0.5], [3, 0.8], [4, -1.2], [5, 1.6], [6, -2], [7, 2.5], [8, -3], [9, 3.4]].map(([a, b]) => marca(x + 4 + a * 5.5, 30 - b * 3, "salsa-clara")).join("")],
      ],
    },
    "regresion-multiple": {
      "Variables explicativas": [
        ["Los tacos no dependen solo de la gente: también del partido y de la lluvia.", (x) => gente(x + 8, 30, "anil") + R(x + 26, 26, 12, 8, "anil-gris") + R(x + 28, 28, 8, 4, "cielo") + paraguas(x + 50, 34)],
        ["Cada variable entra a la cuenta con su propia pendiente.", (x) => T(x + 32, 28, "tacos = a·gente", "comal-claro", 3) + T(x + 32, 34, "+ b·partido", "comal-claro", 3) + T(x + 32, 40, "− c·lluvia", "comal-claro", 3)],
      ],
      "Interacción": [
        ["Sin partido, cada persona pide unos dos tacos.", (x) => ejes(x) + linea(x + 10, 38, x + 54, 30, "anil")],
        ["Con partido, cada persona pide más: la recta sube más empinada.", (x) => ejes(x) + linea(x + 10, 38, x + 54, 30, "anil") + linea(x + 10, 37, x + 54, 18, "naranja") + T(x + 50, 24, "partido", "naranja", 3)],
        ["Que la pendiente cambie según el partido es una interacción.", (x) => ejes(x) + linea(x + 10, 38, x + 54, 30, "anil") + linea(x + 10, 37, x + 54, 18, "naranja") + T(x + 30, 46, "gente × partido", "comal-claro", 3)],
      ],
      "Colinealidad": [
        ["Gente en la calle y coches estacionados suben y bajan juntos.", (x) => [2, 4, 3, 6, 5].map((h, k) => barra(x + 6 + k * 11, h * 3, "anil", 4) + barra(x + 11 + k * 11, h * 3, "piedra", 4)).join("") + piso(x + 4)],
        ["El modelo no sabe a cuál darle el crédito y sus pendientes se ponen nerviosas.", (x) => T(x + 20, 30, "gente ?", "salsa-clara", 4) + T(x + 44, 30, "coches ?", "salsa-clara", 4) + T(x + 32, 42, "información repetida", "crema", 3)],
      ],
    },
    clasificacion: {
      "Clase": [
        ["¿Este cliente va a regresar la otra semana?", (x) => gente(x + 28, 30, "anil") + T(x + 32, 24, "?", "comal-claro", 6)],
        ["Solo hay dos respuestas: regresa o no regresa. Son las clases.", (x) => [0, 1, 2, 3, 4, 5].map((k) => gente(x + 6 + k * 9, 30, k % 2 ? "anil" : "piedra")).join("") + T(x + 18, 44, "sí", "comal-claro", 3) + T(x + 46, 44, "no", "crema", 3)],
      ],
      "Score": [
        ["El modelo le pone a cada cliente un puntaje.", (x) => [32, 71, 15, 88, 54, 40].map((v, k) => gente(x + 6 + k * 9, 30, ROPA[k]) + T(x + 8 + k * 9, 27, v, "comal-claro", 3)).join("")],
        ["Y los forma del menos al más probable de regresar.", (x) => [15, 32, 40, 54, 71, 88].map((v, k) => alto(x + 6 + k * 9, 2 + k * 2, ROPA[k]) + T(x + 8 + k * 9, 46, v, "comal-claro", 3)).join("")],
      ],
      "Umbral": [
        ["Paco pinta una raya en el puntaje 50.", (x) => [15, 32, 40, 54, 71, 88].map((v, k) => alto(x + 6 + k * 9, 2 + k * 2, ROPA[k])).join("") + R(x + 32, 18, 1, 26, "salsa")],
        ["A los de la derecha les toca tarjeta de cliente frecuente.", (x) => R(x + 33, 18, 26, 26, "luz", 0.3) + [15, 32, 40, 54, 71, 88].map((v, k) => alto(x + 6 + k * 9, 2 + k * 2, ROPA[k])).join("") + R(x + 32, 18, 1, 26, "salsa")],
        ["Si mueves la raya, cambia a cuántos les toca. El umbral es una decisión.", (x) => R(x + 24, 18, 35, 26, "luz", 0.3) + [15, 32, 40, 54, 71, 88].map((v, k) => alto(x + 6 + k * 9, 2 + k * 2, ROPA[k])).join("") + R(x + 23, 18, 1, 26, "salsa") + flecha(x + 26, 16, 6)],
      ],
      "Probabilidad": [
        ["El puntaje se aplasta en una S que va de 0 a 1.", (x) => ejes(x) + Array.from({ length: 24 }, (_, i) => R(x + 9 + i * 2, Math.round(41 - 22 / (1 + Math.exp(-(i - 12) / 2.5))), 2, 1, "comal-claro")).join("")],
        ["0.8 quiere decir: según el modelo, de 10 clientes así regresan unos 8.", (x) => Array.from({ length: 10 }, (_, k) => gente(x + 3 + k * 6, 30, k < 8 ? "anil" : "piedra")).join("") + T(x + 32, 44, "p = 0.8", "comal-claro", 3)],
      ],
    },
    "modelos-interpretables": {
      "Árbol de decisión": [
        ["Primera pregunta: ¿llueve?", (x) => caja(x + 22, 18, 20, 8, "¿llueve?", "papel")],
        ["Si sí: ¿hay partido? Si no: ¿es quincena?", (x) => caja(x + 22, 16, 20, 7, "¿llueve?", "papel") + enlace(x + 28, 23, x + 16, 28, "crema") + enlace(x + 36, 23, x + 48, 28, "crema") + caja(x + 4, 28, 24, 7, "¿partido?", "papel") + caja(x + 38, 28, 24, 7, "¿quincena?", "papel")],
        ["Cada camino termina en una hoja con la decisión: doble comal o normal.", (x) => caja(x + 22, 16, 20, 7, "¿llueve?", "papel") + caja(x + 4, 28, 24, 7, "¿partido?", "papel") + caja(x + 38, 28, 24, 7, "¿quincena?", "papel") + caja(x + 2, 38, 12, 6, "doble", "comal-claro") + caja(x + 16, 38, 12, 6, "normal", "papel-sombra")],
      ],
      "Reglas": [
        ["Un camino del árbol se lee como regla: SI llueve Y hay partido…", (x) => T(x + 32, 28, "SI llueve", "crema") + T(x + 32, 36, "Y partido", "crema")],
        ["…ENTONCES prende doble comal. Se puede leer en voz alta y revisar.", (x) => T(x + 32, 26, "SI llueve Y partido", "crema", 3) + T(x + 32, 36, "→ doble comal", "comal-claro", 4)],
      ],
      "Importancia": [
        ["La pregunta de la lluvia es la que más ordena las noches.", (x) => [[18, "lluvia"], [10, "partido"], [5, "quincena"]].map(([w, t], k) => R(x + 26, 22 + k * 7, w * 1.8, 5, k ? "manila" : "comal-claro") + T(x + 14, 26 + k * 7, t, "crema", 3)).join("")],
        ["Importancia describe al modelo. No prueba que la lluvia cause las ventas.", (x) => [[18, "lluvia"], [10, "partido"], [5, "quincena"]].map(([w, t], k) => R(x + 26, 22 + k * 7, w * 1.8, 5, k ? "manila" : "comal-claro") + T(x + 14, 26 + k * 7, t, "crema", 3)).join("") + T(x + 32, 46, "no es causa", "salsa-clara", 3)],
      ],
    },
    "preparacion-variables": {
      "Encoding": [
        ["Sabor: pastor, suadero o canasta. El modelo solo entiende números.", (x) => taco(x + 12, 30, "salsa-clara") + taco(x + 28, 30) + taco(x + 44, 30, "crema-suave") + T(x + 32, 44, "¿números?", "salsa-clara", 3)],
        ["Una columna por sabor, con 1 si es y 0 si no.", (x) => T(x + 14, 24, "pas", "crema", 3) + T(x + 32, 24, "sua", "crema", 3) + T(x + 50, 24, "can", "crema", 3) + T(x + 14, 32, "1") + T(x + 32, 32, "0") + T(x + 50, 32, "0") + T(x + 14, 40, "0") + T(x + 32, 40, "1") + T(x + 50, 40, "0")],
      ],
      "Scaling": [
        ["La gente va de 0 a 200; la lluvia, de 0 a 1. La gente grita más fuerte.", (x) => barra(x + 14, 24, "anil", 10) + barra(x + 40, 2, "rosa", 10) + piso(x + 8, 48)],
        ["Se centran y escalan con los números del entrenamiento: ahora hablan igual.", (x) => barra(x + 14, 12, "anil", 10) + barra(x + 40, 12, "rosa", 10) + piso(x + 8, 48) + T(x + 32, 46, "misma escala", "comal-claro", 3)],
      ],
      "Leakage": [
        ["Para adivinar quién compra, alguien metió la columna «dejó propina».", (x) => tabla(x + 10, 20, 5, 3, { col: 2 }) + T(x + 40, 46, "propina", "salsa-clara", 3)],
        ["La propina se deja después de comprar. El modelo estaría viendo el futuro.", (x) => R(x + 32, 18, 1, 26, "salsa") + T(x + 18, 30, "compra", "crema", 3) + T(x + 46, 30, "propina", "salsa-clara", 3) + flecha(x + 22, 36, 20)],
      ],
    },
  };

  window.TADS_CALLE_EXPLICA = { 1: N1, 2: N2, 3: N3, 4: N4, 5: N5, 6: N6 };

  // ---------- Minijuegos (elegidos por el autor el 31 dic 2026) ----------
  // Se juegan en el pizarrón al tocar por segunda vez la escena de su tema. Cada vez sale distinto (azar), para
  // que el alumno vea que el resultado cambia y aprenda a desconfiar de una sola corrida. Cada juego devuelve sus
  // cuadros [texto, dibujo(x)]; «lucha» además pide que el alumno clasifique.
  const azar = Math.random;
  const normal = () => { let t = 0; for (let k = 0; k < 6; k++) t += azar(); return t / 6; };
  const barras = (x, cuentas, color, max) => cuentas.map((c, k) => R(x + 6 + k * 9, 42 - Math.round((c / max) * 22), 7, Math.round((c / max) * 22), color) + T(x + 9.5 + k * 9, 46, c, "crema", 3)).join("");
  const fruta = (x, y, t, c = "naranja") => R(x, y, t, t, c) + R(x + Math.floor(t / 2), y - 1, 1, 1, "cafe");
  const JUEGOS = {
    "2/distribuciones": () => {
      const tam = Array.from({ length: 24 }, () => Math.min(5, Math.floor(normal() * 6)));
      const cuentas = [0, 0, 0, 0, 0, 0];
      tam.forEach((t) => { cuentas[t] += 1; });
      return [
        ["Veinticuatro naranjas revueltas, de todos tamaños.", (x) => tam.map((t, k) => fruta(x + 4 + (k % 12) * 5, 24 + Math.floor(k / 12) * 9, 2 + Math.round(t / 2))).join("")],
        ["Las acomodo por tamaño, de chiquitas a grandotas…", (x) => tam.map((t, k) => fruta(x + 6 + t * 9 + (k % 2) * 3, 40 - Math.floor(k / 6) * 4, 2 + Math.round(t / 2))).join("")],
        ["…y cada pila es una barra: un histograma. Tócalo otra vez y salen otras naranjas.", (x) => barras(x, cuentas, "naranja", Math.max(...cuentas))],
      ];
    },
    "7/curvas-calibracion": () => [1, 4, 8, 13].map((v) => [`Vuelta ${v} de 13 para cada uno de los cuatro voladores.`, (x) => R(x + 31, 16, 2, 30, "madera") + [0, 1, 2, 3].map((k) => R(x + 32 + Math.round(Math.cos(v + k * 1.57) * (4 + v)), 18 + v * 2, 3, 3, ["salsa", "anil", "comal", "rosa"][k])).join("") + T(x + 50, 44, `${v * 4}/52`, v === 13 ? "comal-claro" : "crema", 3)])
      .concat([["Cuatro por trece: cincuenta y dos. Lo prometido coincide con lo que pasó: está calibrado.", (x) => R(x + 31, 16, 2, 30, "madera") + T(x + 32, 30, "52 = 52", "comal-claro")]]),
    "9/ab-testing": () => {
      const p = [0.55, 0.5], ventas = [0, 0], llegan = [0, 0], cuadros = [];
      [20, 60, 100].forEach((meta) => {
        while (llegan[0] + llegan[1] < meta) { const f = azar() < 0.5 ? 0 : 1; llegan[f] += 1; if (azar() < p[f]) ventas[f] += 1; }
        const v = ventas.slice(), l = llegan.slice();
        cuadros.push([`Llevan ${meta} clientes repartidos al azar: $75 vendió ${v[0]} de ${l[0]}, $80 vendió ${v[1]} de ${l[1]}.`, (x) => R(x + 10, 42 - Math.round((v[0] / 60) * 24), 14, Math.round((v[0] / 60) * 24), "salsa-clara") + R(x + 40, 42 - Math.round((v[1] / 60) * 24), 14, Math.round((v[1] / 60) * 24), "anil") + T(x + 17, 46, "$75", "crema", 3) + T(x + 47, 46, "$80", "crema", 3)]);
      });
      const d = Math.abs(ventas[0] / llegan[0] - ventas[1] / llegan[1]);
      cuadros.push([d < 0.1 ? "La diferencia es chiquita: con cien clientes todavía puede ser suerte. Toca otra vez y compara." : "Esta vez la diferencia es clara, pero tócalo otra vez: con pocos clientes cambia mucho.", cuadros[2][1]]);
      return cuadros;
    },
    "9/experimentacion": () => {
      const golpes = Array.from({ length: 6 }, () => Math.round(azar() * 50));
      const atina = golpes.filter((g) => Math.abs(g - 26) < 6).length;
      return [
        ["Ojos vendados y tres vueltas: nadie sabe dónde quedó la piñata.", (x) => R(x + 26, 16, 1, 6, "gris") + R(x + 22, 22, 9, 7, "rosa") + R(x + 8, 34, 3, 3, "piel") + R(x + 8, 35, 3, 1, "crema")],
        ["Seis palazos al azar…", (x) => R(x + 26, 16, 1, 6, "gris") + R(x + 22, 22, 9, 7, "rosa") + golpes.map((g) => R(x + 4 + g, 31, 2, 2, "comal-claro")).join("")],
        [`…y ${atina} le dieron. Como nadie eligió dónde pegar, nadie hizo trampa: así se experimenta.`, (x) => R(x + 22, 22, 9, 7, atina ? "rosa-oscuro" : "rosa") + T(x + 32, 44, `${atina} de 6`, "comal-claro")],
      ];
    },
    "12/integracion-entrega": () => {
      const pruebas = Array.from({ length: 6 }, () => azar() > 0.12);
      const todas = pruebas.every(Boolean);
      return [
        ["Seis pasajeros se suben a la Ruta 4. Cada uno es una prueba.", (x) => pruebas.map((_, k) => gente(x + 6 + k * 9, 30, ROPA[k])).join("")],
        ["El chofer revisa que todos pagaron.", (x) => pruebas.map((ok, k) => gente(x + 6 + k * 9, 30, ROPA[k]) + (ok ? R(x + 7 + k * 9, 24, 2, 2, "comal-claro") : tache(x + 7 + k * 9, 24))).join("")],
        [todas ? "Todas las pruebas pasaron: el micro arranca. ¡Súbale!" : "Una prueba falló: el micro no arranca hasta arreglarla.", (x) => R(x + 8, 26, 48, 14, "crema-suave") + R(x + 8, 32, 48, 2, "anil") + R(x + 12, 40, 4, 4, "negro") + R(x + 46, 40, 4, 4, "negro") + T(x + 32, 24, todas ? "¡arranca!" : "no arranca", todas ? "comal-claro" : "salsa-clara", 3)],
      ];
    },
    "8/clustering": () => {
      const col = ["salsa", "anil", "comal"], frutas = Array.from({ length: 12 }, (_, k) => col[k % 3]).sort(() => azar() - 0.5);
      return [
        ["Doce frutas revueltas en el tianguis.", (x) => frutas.map((c, k) => fruta(x + 4 + k * 5, 30 + (k % 2) * 4, 3, c)).join("")],
        ["Nadie dice cómo acomodarlas: se juntan las parecidas.", (x) => col.map((c, g) => [0, 1, 2, 3].map((k) => fruta(x + 6 + g * 20 + (k % 2) * 5, 28 + Math.floor(k / 2) * 6, 3, c)).join("")).join("")],
        ["Salieron tres grupos sin etiquetas: eso es clustering.", (x) => col.map((c, g) => R(x + 4 + g * 20, 26, 14, 14, "luz", 0.15) + [0, 1, 2, 3].map((k) => fruta(x + 6 + g * 20 + (k % 2) * 5, 28 + Math.floor(k / 2) * 6, 3, c)).join("")).join("")],
      ];
    },
  };
  // ¿Rudo o técnico? (Nivel 7): pasan seis luchadores y el alumno los clasifica con los botones del pie. Casi
  // siempre el rudo va de rojo, pero no siempre: por eso hay errores, y la matriz los cuenta.
  JUEGOS["7/matriz-confusion"] = () => {
    const luchas = Array.from({ length: 6 }, () => { const rudo = azar() < 0.5; return { rudo, rojo: azar() < (rudo ? 0.8 : 0.25) }; });
    const mascara = (x, rojo) => R(x + 26, 22, 12, 12, rojo ? "salsa" : "anil") + R(x + 28, 26, 3, 2, "crema") + R(x + 33, 26, 3, 2, "crema") + R(x + 31, 22, 2, 12, "oro") + R(x + 26, 34, 12, 8, rojo ? "salsa" : "anil", 0.7);
    return {
      preguntas: luchas.map((l, k) => [`Luchador ${k + 1} de 6: ¿rudo o técnico?`, (x) => mascara(x, l.rojo)]),
      verdad: luchas.map((l) => l.rudo),
      final: (resp) => {
        const m = [[0, 0], [0, 0]];
        resp.forEach((r, k) => { m[luchas[k].rudo ? 0 : 1][r ? 0 : 1] += 1; });
        const bien = m[0][0] + m[1][1];
        return [`Acertaste ${bien} de 6. Arriba los rudos de verdad, abajo los técnicos; a la izquierda lo que tú dijiste rudo.`, (x) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => R(x + 18 + b * 15, 18 + a * 12, 14, 11, a === b ? "comal-claro" : "salsa-clara", 0.8) + T(x + 25 + b * 15, 26 + a * 12, m[a][b], "tinta", 5)).join("") + T(x + 32, 46, "matriz de confusión", "crema", 3)];
      },
    };
  };
  window.TADS_CALLE_JUEGOS = JUEGOS;
})();
