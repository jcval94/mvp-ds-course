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
        ["Un día manda «muchos» en vez de un número. El porton lo detiene.", (x) => R(x + 30, 18, 2, 26, "piedra") + R(x + 32, 26, 14, 2, "salsa") + R(x + 10, 26, 16, 9, "papel") + T(x + 18, 32, "muchos", "tinta", 3)],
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

  // ================= Nivel 7 · Evaluar sin engañarte =================
  const anuncio = (x, y, on) => R(x, y, 18, 7, on ? "salsa" : "piedra-oscura") + R(x + 2, y + 2, 14, 3, on ? "luz" : "piedra") + R(x + 8, y + 7, 2, 4, "piedra") + (on ? R(x - 2, y - 2, 22, 11, "luz", 0.2) : "");
  const bola = (x, n, f = "anil") => Array.from({ length: n }, (_, k) => gente(x + (k % 6) * 5, 30 + Math.floor(k / 6) * 3, f)).join("");
  const bloques = (x, cols, y = 26) => cols.map((c, k) => R(x + 6 + k * 5.2, y, 4.4, 10, c)).join("");
  const PART = ["anil", "anil", "anil", "anil", "anil", "anil", "oro", "oro", "rosa", "rosa"];
  const sobre = (x, y) => R(x, y, 16, 11, "manila") + linea(x, y, x + 8, y + 5, "manila-clara") + linea(x + 15, y, x + 8, y + 5, "manila-clara");
  const N7 = {
    "particion-datos": {
      "Train": [
        ["Don Juan tiene 100 noches anotadas.", (x) => bloques(x, Array(10).fill("papel"))],
        ["Con 60 le enseña a su sobrino a adivinar cuántos vendrán. Eso es train.", (x) => bloques(x, PART.map((c, k) => (k < 6 ? c : "papel-sombra"))) + T(x + 21, 44, "train 60", "anil", 3)],
      ],
      "Validation": [
        ["Con otras 20, el sobrino prueba trucos distintos y escoge el mejor.", (x) => bloques(x, PART.map((c, k) => (k === 6 || k === 7 ? c : "papel-sombra"))) + T(x + 43, 44, "validación", "oro", 3)],
      ],
      "Test": [
        ["Las últimas 20 se guardan en un sobre cerrado.", (x) => bloques(x, PART.map((c, k) => (k < 8 ? "papel-sombra" : c))) + sobre(x + 44, 30)],
        ["Se abre una sola vez, al final. Si lo abres antes, ya no sirve de examen.", (x) => sobre(x + 24, 26) + T(x + 32, 46, "1 sola vez", "comal-claro", 3)],
      ],
      "Cross-validation": [
        ["Divide las noches en cinco montones.", (x) => [0, 1, 2, 3, 4].map((k) => R(x + 6 + k * 11, 26, 9, 10, "papel")).join("")],
        ["Cada montón se turna para ser el examen.", (x) => [0, 1, 2].map((t) => [0, 1, 2, 3, 4].map((k) => R(x + 6 + k * 11, 18 + t * 9, 9, 7, k === t ? "oro" : "anil")).join("")).join("")],
        ["Si el puntaje brinca mucho de turno a turno, el truco no es estable.", (x) => [72, 70, 74, 45, 71].map((v, k) => barra(x + 7 + k * 11, (v - 30) / 2, v < 50 ? "salsa-clara" : "comal-claro", 7)).join("") + piso(x + 4)],
      ],
    },
    "error-regresion": {
      "MAE": [
        ["El sobrino falló por 3, por 1 y por 8 tacos.", (x) => [3, 1, 8].map((v, k) => R(x + 14 + k * 14, 40 - v * 2.5, 6, v * 2.5, "salsa-clara") + T(x + 17 + k * 14, 46, v, "crema", 3)).join("")],
        ["MAE: el promedio de las fallas, sin importar el signo. 4 tacos.", (x) => [3, 1, 8].map((v, k) => R(x + 14 + k * 14, 40 - v * 2.5, 6, v * 2.5, "salsa-clara")).join("") + R(x + 10, 30, 44, 1, "comal-claro") + T(x + 32, 26, "MAE = 4", "comal-claro", 3)],
      ],
      "MSE": [
        ["Ahora cada falla se vuelve una losa: 9, 1 y 64.", (x) => [[3, 6], [1, 2], [8, 16]].map(([v, s], k) => R(x + 8 + k * 16, 40 - s, s, s, "piedra") + T(x + 8 + k * 16 + s / 2, 46, v * v, "crema", 3)).join("")],
        ["MSE: el promedio de las losas, casi 25. La falla de 8 pesa muchísimo.", (x) => R(x + 40, 24, 16, 16, "salsa-clara") + T(x + 22, 34, "MSE ≈ 25", "comal-claro", 3)],
      ],
      "RMSE": [
        ["Se le saca raíz al MSE: unos 5 tacos.", (x) => R(x + 12, 24, 14, 14, "piedra") + flecha(x + 30, 31) + R(x + 42, 31, 10, 1, "comal-claro") + T(x + 47, 40, "≈ 5", "comal-claro", 3)],
        ["Vuelve a tacos, pero castiga más las fallas grandes que el MAE.", (x) => T(x + 32, 28, "MAE 4", "crema", 4) + T(x + 32, 38, "RMSE 5", "comal-claro", 4)],
      ],
      "R²": [
        ["Línea base: adivinar siempre el promedio de todas las noches.", (x) => ejes(x) + nube(x, noches) + R(x + 9, 29, 49, 1, "crema")],
        ["El modelo sigue mejor a las noches. R² dice qué parte del error quitó: 0.8.", (x) => ejes(x) + nube(x, noches) + R(x + 9, 29, 49, 1, "crema", 0.4) + rectaN(x) + T(x + 44, 46, "R² = 0.8", "comal-claro", 3)],
      ],
    },
    "matriz-confusion": {
      "TP": [
        ["El anuncio dice «noche alta» y llega la marabunta.", (x) => anuncio(x + 4, 18, true) + bola(x + 30, 12)],
        ["Avisó y sí pasó: verdadero positivo.", (x) => anuncio(x + 4, 18, true) + bola(x + 30, 12) + T(x + 13, 44, "TP", "comal-claro", 5)],
      ],
      "TN": [
        ["El anuncio no se prende y es noche tranquila.", (x) => anuncio(x + 4, 18, false) + bola(x + 36, 2)],
        ["No avisó y no pasó nada: verdadero negativo.", (x) => anuncio(x + 4, 18, false) + bola(x + 36, 2) + T(x + 13, 44, "TN", "comal-claro", 5)],
      ],
      "FP": [
        ["Se prende el anuncio y llegan tres gatos.", (x) => anuncio(x + 4, 18, true) + [36, 44, 52].map((p) => R(x + p, 38, 4, 3, "piedra-oscura") + R(x + p + 3, 36, 2, 2, "piedra-oscura")).join("")],
        ["Sobró carne: falso positivo.", (x) => anuncio(x + 4, 18, true) + taco(x + 36, 34) + taco(x + 42, 34) + taco(x + 48, 34) + T(x + 13, 44, "FP", "salsa-clara", 5)],
      ],
      "FN": [
        ["El anuncio no se prende… y llega la marabunta.", (x) => anuncio(x + 4, 18, false) + bola(x + 30, 12)],
        ["Se acabó la tortilla: falso negativo.", (x) => anuncio(x + 4, 18, false) + bola(x + 30, 12) + T(x + 13, 44, "FN", "salsa-clara", 5)],
      ],
    },
    "metricas-clasificacion": {
      "Precision": [
        ["De las 10 veces que se prendió el anuncio, 7 fueron noches altas.", (x) => Array.from({ length: 10 }, (_, k) => R(x + 6 + k * 5.2, 28, 4, 6, k < 7 ? "salsa" : "piedra")).join("")],
        ["Precision: de las alarmas, cuántas eran ciertas. 7 de 10.", (x) => T(x + 32, 28, "7 / (7 + 3)", "crema", 4) + T(x + 32, 40, "0.70", "comal-claro", 5)],
      ],
      "Recall": [
        ["Hubo 9 noches altas y el anuncio atrapó 7.", (x) => Array.from({ length: 9 }, (_, k) => R(x + 8 + k * 5.6, 28, 4, 6, k < 7 ? "salsa" : "piedra-oscura")).join("")],
        ["Recall: de lo que sí pasó, cuánto atrapaste. 7 de 9.", (x) => T(x + 32, 28, "7 / (7 + 2)", "crema", 4) + T(x + 32, 40, "0.78", "comal-claro", 5)],
      ],
      "Specificity": [
        ["De 20 noches tranquilas, el anuncio se quedó apagado en 17.", (x) => Array.from({ length: 20 }, (_, k) => R(x + 6 + (k % 10) * 5.2, 22 + Math.floor(k / 10) * 9, 4, 6, k < 17 ? "piedra" : "salsa")).join("")],
        ["Specificity: de las noches tranquilas, cuántas dejó en paz. 17 de 20.", (x) => T(x + 32, 28, "17 / (17 + 3)", "crema", 4) + T(x + 32, 40, "0.85", "comal-claro", 5)],
      ],
      "F1": [
        ["F1 junta precision y recall en un solo número.", (x) => T(x + 18, 30, "0.70", "crema", 4) + T(x + 32, 30, "+", "crema", 4) + T(x + 46, 30, "0.78", "crema", 4)],
        ["Si uno de los dos se cae, F1 se cae con él: no deja esconder el malo.", (x) => T(x + 32, 28, "0.95 y 0.10", "crema", 4) + T(x + 32, 40, "F1 = 0.18", "salsa-clara", 4)],
      ],
    },
    "curvas-calibracion": {
      "ROC": [
        ["Mueve la raya del puntaje de arriba hasta abajo.", (x) => [15, 32, 40, 54, 71, 88].map((v, k) => alto(x + 6 + k * 9, 2 + k * 2, ROPA[k])).join("") + R(x + 41, 18, 1, 26, "salsa") + flecha(x + 34, 16, 6)],
        ["Cada raya da un punto: aciertos contra falsas alarmas. Juntos hacen la curva ROC.", (x) => ejes(x) + Array.from({ length: 24 }, (_, i) => R(x + 9 + i * 2, Math.round(41 - 24 * Math.sqrt(i / 23)), 2, 1, "comal-claro")).join("") + linea(x + 9, 41, x + 56, 18, "piedra")],
      ],
      "PR": [
        ["Las mismas rayas, ahora con precision contra recall.", (x) => ejes(x) + Array.from({ length: 24 }, (_, i) => R(x + 9 + i * 2, Math.round(19 + 20 * Math.pow(i / 23, 2.5)), 2, 1, "comal-claro")).join("")],
        ["Sirve más cuando las noches altas son pocas, como el 15 de septiembre.", (x) => ejes(x) + Array.from({ length: 24 }, (_, i) => R(x + 9 + i * 2, Math.round(19 + 20 * Math.pow(i / 23, 2.5)), 2, 1, "comal-claro")).join("") + T(x + 44, 26, "pocas altas", "crema", 3)],
      ],
      "Umbral y costo": [
        ["Una falsa alarma cuesta carne que sobra: 200 pesos.", (x) => anuncio(x + 6, 20, true) + T(x + 44, 32, "$200", "salsa-clara", 5)],
        ["Una noche alta sin aviso cuesta clientes que se van: 800 pesos.", (x) => anuncio(x + 6, 20, false) + bola(x + 30, 6) + T(x + 44, 44, "$800", "salsa-clara", 5)],
        ["Pon la raya donde el costo total sea menor, no donde se vea más bonita.", (x) => Array.from({ length: 24 }, (_, i) => { const t = (i - 9) / 5; return R(x + 9 + i * 2, Math.round(22 + 14 * Math.exp(-t * t)), 2, 1, "comal-claro"); }).join("") + R(x + 27, 18, 1, 26, "salsa") + T(x + 28, 46, "costo mínimo", "comal-claro", 3)],
      ],
      "Calibración": [
        ["De las noches con puntaje 0.7, ¿cuántas fueron altas de verdad?", (x) => Array.from({ length: 10 }, (_, k) => R(x + 6 + k * 5.2, 28, 4, 6, "papel")).join("") + T(x + 32, 44, "puntaje 0.7", "crema", 3)],
        ["Si fueron 7 de 10, está calibrado. Si fueron 3, el modelo es un presumido.", (x) => Array.from({ length: 10 }, (_, k) => R(x + 6 + k * 5.2, 22, 4, 5, k < 7 ? "salsa" : "piedra") + R(x + 6 + k * 5.2, 32, 4, 5, k < 3 ? "salsa" : "piedra")).join("") + T(x + 32, 44, "7/10 bien · 3/10 no", "comal-claro", 3)],
      ],
    },
    generalizacion: {
      "Bias": [
        ["El sobrino dice: «siempre vienen 50».", (x) => ejes(x) + nube(x, noches) + R(x + 9, 30, 49, 1, "salsa-clara")],
        ["Falla igual todos los días, siempre para el mismo lado. Eso es bias.", (x) => ejes(x) + nube(x, noches) + R(x + 9, 30, 49, 1, "salsa-clara") + T(x + 32, 46, "regla muy simple", "comal-claro", 3)],
      ],
      "Variance": [
        ["Otro sobrino se aprende cada noche de memoria.", (x) => ejes(x) + nube(x, noches) + noches.slice(1).map(([a, b], k) => linea(x + 10 + noches[k][0] * 4.8, 42 - noches[k][1] * 2.3, x + 10 + a * 4.8, 42 - b * 2.3, "rosa")).join("")],
        ["Con otras noches, su adivinanza cambia muchísimo. Eso es variance.", (x) => ejes(x) + [[1, 4], [2, 2], [3, 6], [4, 3], [5, 8], [6, 4], [7, 9], [8, 5], [9, 8]].slice(1).map(([a, b], k, arr) => { const p = k ? arr[k - 1] : [1, 4]; return linea(x + 10 + p[0] * 4.8, 42 - p[1] * 2.3, x + 10 + a * 4.8, 42 - b * 2.3, "rosa"); }).join("")],
      ],
      "Overfitting": [
        ["Le va perfecto con las noches que ya vio…", (x) => ejes(x) + nube(x, noches) + noches.slice(1).map(([a, b], k) => linea(x + 10 + noches[k][0] * 4.8, 42 - noches[k][1] * 2.3, x + 10 + a * 4.8, 42 - b * 2.3, "rosa")).join("")],
        ["…y mal con las nuevas. Se aprendió el examen, no la calle.", (x) => ejes(x) + noches.slice(1).map(([a, b], k) => linea(x + 10 + noches[k][0] * 4.8, 42 - noches[k][1] * 2.3, x + 10 + a * 4.8, 42 - b * 2.3, "rosa")).join("") + nube(x, [[1.5, 4], [3.5, 2], [5.5, 7.5], [7.5, 5]], "salsa-clara")],
      ],
      "Regularización": [
        ["Don Juan le cobra al sobrino un peso por cada regla extra que invente.", (x) => gente(x + 14, 30, "anil") + moneda(x + 26, 30, true) + moneda(x + 32, 30, true) + moneda(x + 38, 30, true)],
        ["Se queda con pocas reglas que sí sirven. El tamaño de la multa se escoge con validación.", (x) => ejes(x) + nube(x, noches) + linea(x + 10, 38, x + 30, 30, "comal-claro") + linea(x + 30, 30, x + 54, 20, "comal-claro")],
      ],
    },
  };

  // ================= Nivel 8 · Encontrar grupos y rarezas =================
  const bandera = (x, y, f) => R(x, y, 1, 8, "crema") + R(x + 1, y, 4, 3, f);
  const GRUPOS = [[[8, 24], [12, 28], [10, 33], [15, 25], [14, 31]], [[30, 36], [34, 38], [28, 40], [33, 33]], [[48, 22], [52, 26], [50, 30], [55, 24], [54, 29]]];
  const COLG = ["salsa", "anil", "oro"];
  const puntosG = (x, col) => GRUPOS.map((g, i) => g.map(([a, b]) => R(x + a, b, 2, 2, col ? COLG[i] : "crema")).join("")).join("");
  const N8 = {
    clustering: {
      "Distancia": [
        ["¿Qué tan parecidos son dos clientes? Mide cuánto piden y a qué hora llegan.", (x) => ejes(x) + nube(x, [[2, 3], [3, 4]], "anil") + nube(x, [[8, 8]], "rosa") + linea(x + 22, 33, x + 49, 22, "comal-claro")],
        ["Si la hora va en minutos y los tacos en unidades, la hora manda. Primero escala.", (x) => T(x + 32, 28, "minutos ≫ tacos", "salsa-clara", 4) + T(x + 32, 40, "escala primero", "comal-claro", 3)],
      ],
      "K-means": [
        ["Paco clava tres banderas donde sea.", (x) => puntosG(x, false) + bandera(x + 20, 18, "salsa") + bandera(x + 40, 30, "anil") + bandera(x + 44, 16, "oro")],
        ["Cada cliente se va con la bandera más cercana.", (x) => puntosG(x, true) + bandera(x + 20, 18, "salsa") + bandera(x + 40, 30, "anil") + bandera(x + 44, 16, "oro")],
        ["Cada bandera se mueve al centro de su grupo. Se repite hasta que nadie se cambia.", (x) => puntosG(x, true) + bandera(x + 12, 20, "salsa") + bandera(x + 32, 30, "anil") + bandera(x + 52, 18, "oro")],
      ],
      "Centroides": [
        ["El centroide es el promedio de cada grupo.", (x) => puntosG(x, true) + [[12, 28], [31, 37], [52, 26]].map(([a, b]) => R(x + a - 1, b - 1, 4, 4, "crema")).join("")],
        ["Es el cliente típico del grupo, aunque nadie sea exactamente así.", (x) => R(x + 26, 22, 12, 16, "crema", 0.2) + gente(x + 30, 28, "anil", { luz: true }) + T(x + 32, 46, "cliente promedio", "comal-claro", 3)],
      ],
      "Número de grupos": [
        ["¿Dos, tres o cinco grupos? Con más grupos, siempre queda más pegadito.", (x) => [9, 5, 3, 2.5, 2].map((v, k) => barra(x + 8 + k * 10, v * 2.6, "comal", 6)).join("") + piso(x + 6, 50)],
        ["Quédate con los que se repiten con otros datos y te sirven para decidir algo.", (x) => puntosG(x, true) + T(x + 32, 46, "3 que sirven", "comal-claro", 3)],
      ],
    },
    "reduccion-dimensional": {
      "PCA": [
        ["Paco tiene alto, ancho y fondo, pero en la pared solo cabe su sombra.", (x) => alto(x + 14, 10, "anil") + R(x + 40, 18, 18, 26, "pared") + R(x + 47, 24, 5, 16, "sombra", 0.8)],
        ["PCA busca dónde poner la lámpara para que la sombra se parezca más a Paco.", (x) => R(x + 6, 20, 4, 3, "luz") + linea(x + 10, 22, x + 40, 30, "luz") + alto(x + 22, 10, "anil") + R(x + 40, 18, 18, 26, "pared") + R(x + 44, 22, 10, 18, "sombra", 0.8)],
      ],
      "Componentes": [
        ["La primera sombra mezcla estatura y panza: es una receta de varias variables.", (x) => T(x + 32, 30, "C1 = 0.7·alto + 0.6·panza", "comal-claro", 3)],
        ["La segunda va a ángulo recto de la primera y junta lo que faltó.", (x) => R(x + 12, 30, 40, 1, "comal-claro") + R(x + 31, 18, 1, 26, "rosa") + T(x + 50, 28, "C1", "comal-claro", 3) + T(x + 36, 20, "C2", "rosa", 3)],
      ],
      "Varianza explicada": [
        ["La primera sombra se queda con el 70% del dibujo; la segunda, con el 20%.", (x) => [70, 20, 7, 3].map((v, k) => barra(x + 10 + k * 12, v * 0.3, k ? "manila" : "comal-claro", 8) + T(x + 14 + k * 12, 46, v + "%", "crema", 3)).join("")],
        ["Con dos componentes ya ves el 90%. Las demás casi no agregan.", (x) => [70, 20, 7, 3].map((v, k) => barra(x + 10 + k * 12, v * 0.3, k < 2 ? "comal-claro" : "papel-sombra", 8)).join("") + T(x + 44, 22, "90%", "comal-claro", 4)],
      ],
    },
    "deteccion-anomalias": {
      "Rareza": [
        ["A las 4 de la mañana llega un astronauta y pide dos tacos.", (x) => R(x + 26, 26, 10, 14, "blanco") + R(x + 28, 28, 6, 4, "vidrio") + R(x + 36, 30, 3, 6, "piedra") + taco(x + 44, 34) + taco(x + 50, 34)],
        ["¿Raro comparado con quién? Con los clientes de la madrugada, muchísimo.", (x) => bola(x + 4, 6) + R(x + 44, 26, 10, 14, "blanco") + R(x + 46, 28, 6, 4, "vidrio") + T(x + 32, 46, "raro según la referencia", "comal-claro", 3)],
      ],
      "Aislamiento": [
        ["Paco parte la banqueta con rayas de gis al azar.", (x) => puntosG(x, false) + R(x + 60 - 4, 40, 2, 2, "salsa-clara") + R(x + 22, 18, 1, 26, "crema") + R(x + 4, 34, 56, 1, "crema")],
        ["Al cliente raro lo encierras con dos rayas; a los normales, con muchas.", (x) => puntosG(x, false) + R(x + 56, 40, 2, 2, "salsa-clara") + R(x + 54, 18, 1, 26, "comal-claro") + R(x + 54, 38, 6, 1, "comal-claro") + T(x + 40, 46, "2 rayas = raro", "comal-claro", 3)],
      ],
      "Umbral de anomalía": [
        ["Ordena a todos por rareza.", (x) => [9, 7, 6, 4, 3, 3, 2, 2, 1, 1].map((v, k) => barra(x + 6 + k * 5.2, v * 2.4, "manila", 4)).join("") + piso(x + 4)],
        ["Revisa los primeros cinco. Es una lista para revisar, no una condena.", (x) => [9, 7, 6, 4, 3, 3, 2, 2, 1, 1].map((v, k) => barra(x + 6 + k * 5.2, v * 2.4, k < 5 ? "salsa-clara" : "papel-sombra", 4)).join("") + piso(x + 4) + T(x + 18, 20, "revisar", "comal-claro", 3)],
      ],
    },
  };

  // ================= Nivel 9 · Tiempo y experimentos =================
  const serie = (x, f, col = "comal-claro", n = 52) => Array.from({ length: n }, (_, i) => R(x + 6 + i, Math.round(40 - f(i)), 1, 1, col)).join("");
  const semanal = (i) => 10 + i * 0.15 + 5 * Math.sin((i / 7) * 2 * Math.PI);
  const N9 = {
    "series-tiempo": {
      "Tendencia": [
        ["Desde que abrió el puesto, las ventas suben poquito cada mes.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, (i) => 6 + i * 0.3 + Math.sin(i * 1.3) * 2)],
        ["Esa subida de fondo, sin los brincos de cada día, es la tendencia.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, (i) => 6 + i * 0.3 + Math.sin(i * 1.3) * 2, "papel-sombra") + linea(x + 6, 34, x + 57, 19, "comal-claro")],
      ],
      "Estacionalidad": [
        ["Cada viernes sube y cada lunes baja.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, semanal)],
        ["Se repite cada semana como un reloj: eso es estacionalidad.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, semanal) + [0, 1, 2, 3, 4, 5, 6].map((k) => R(x + 7.75 + k * 7, 18, 1, 23, "luz", 0.3)).join("") + T(x + 32, 46, "cada 7 días", "comal-claro", 3)],
      ],
      "Rezago": [
        ["Lo de este viernes se parece a lo del viernes pasado.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, semanal) + R(x + 14, 22, 1, 19, "rosa") + R(x + 21, 22, 1, 19, "rosa")],
        ["Comparar hoy con hace 7 días es usar un rezago.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, semanal) + serie(x + 7, semanal, "rosa", 45) + T(x + 32, 46, "hace 7 días", "rosa", 3)],
      ],
      "Anomalía temporal": [
        ["El 15 de septiembre las ventas se disparan.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, (i) => Math.min(semanal(i) + (i === 38 ? 12 : 0), 25))],
        ["Se sale del patrón esperado en un solo lugar: es una anomalía temporal.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, semanal, "papel-sombra") + R(x + 43, 14, 2, 26, "salsa-clara", 0.5) + T(x + 44, 46, "15 sep", "salsa-clara", 3)],
      ],
    },
    "validacion-temporal": {
      "Ventanas temporales": [
        ["Para adivinar marzo solo puedes usar hasta febrero.", (x) => R(x + 6, 26, 32, 10, "anil", 0.7) + R(x + 38, 18, 1, 26, "salsa") + R(x + 40, 26, 16, 10, "rosa", 0.4) + T(x + 22, 33, "ene-feb", "crema", 3) + T(x + 48, 33, "mar", "crema", 3)],
      ],
      "Backtesting": [
        ["Haz como si fuera enero y adivina; luego como si fuera febrero, y luego marzo.", (x) => [0, 1, 2].map((k) => R(x + 6, 20 + k * 8, 16 + k * 10, 6, "anil", 0.7) + R(x + 22 + k * 10, 20 + k * 8, 8, 6, "rosa")).join("")],
        ["Así ves cómo te habría ido de verdad, varias veces seguidas.", (x) => [70, 66, 74].map((v, k) => barra(x + 16 + k * 12, (v - 40) / 1.5, "comal-claro", 8)).join("") + piso(x + 12, 40)],
      ],
      "Leakage temporal": [
        ["Usar la lluvia real de mañana para adivinar mañana sale buenísimo en papel.", (x) => R(x + 38, 18, 1, 26, "salsa") + Array.from({ length: 6 }, (_, k) => R(x + 42 + k * 3, 22 + (k % 2) * 4, 1, 2, "cielo")).join("") + flecha(x + 20, 30, 16) + T(x + 14, 30, "hoy", "crema", 3)],
        ["Pero cuando decides, mañana todavía no llega. Esa columna no existía.", (x) => R(x + 38, 18, 1, 26, "salsa") + R(x + 39, 18, 20, 26, "negro", 0.7) + T(x + 48, 32, "aún no", "salsa-clara", 3)],
      ],
    },
    "ab-testing": {
      "Asignación aleatoria": [
        ["A cada cliente se le echa un volado: águila prueba la salsa nueva, sol la de siempre.", (x) => moneda(x + 30, 20, true) + gente(x + 14, 32, "naranja") + gente(x + 44, 32, "anil")],
        ["El azar reparte parejo a los tragones y a los melindrosos en los dos lados.", (x) => R(x + 31, 20, 1, 24, "crema") + [6, 14, 22].map((p, k) => alto(x + p, k ? 4 : 10, "naranja")).join("") + [38, 46, 54].map((p, k) => alto(x + p, k === 1 ? 10 : 4, "anil")).join("")],
      ],
      "Métrica primaria": [
        ["Antes de empezar, Paco escribe qué cuenta: cuántos piden otra orden.", (x) => R(x + 14, 20, 36, 22, "papel") + T(x + 32, 30, "¿piden otra?", "tinta", 3) + T(x + 32, 38, "1 sola métrica", "tinta", 3)],
        ["Si la cambias después de ver los datos, te estás engañando solo.", (x) => R(x + 14, 20, 36, 22, "papel") + tache(x + 30, 30) + T(x + 32, 46, "no se cambia", "salsa-clara", 3)],
      ],
      "Tamaño de muestra": [
        ["Con 10 clientes por lado no se nota una diferencia chica.", (x) => [5, 6].map((v, k) => barra(x + 18 + k * 16, v * 3, k ? "naranja" : "anil", 10) + R(x + 23 + k * 16, 42 - v * 3 - 6, 1, 12, "crema")).join("") + piso(x + 14, 36)],
        ["Para ver un efecto chico entre tanto ruido hacen falta muchos más clientes.", (x) => [5, 6].map((v, k) => barra(x + 18 + k * 16, v * 3, k ? "naranja" : "anil", 10) + R(x + 23 + k * 16, 42 - v * 3 - 2, 1, 4, "crema")).join("") + piso(x + 14, 36) + T(x + 32, 46, "más n, menos ruido", "comal-claro", 3)],
      ],
      "Efecto": [
        ["Con salsa nueva, 55 de 100 piden otra orden; con la de siempre, 50.", (x) => barra(x + 18, 22, "naranja", 10) + barra(x + 36, 20, "anil", 10) + piso(x + 14, 36) + T(x + 23, 46, "55", "crema", 3) + T(x + 41, 46, "50", "crema", 3)],
        ["El efecto estimado son 5 puntos, y se reporta con su margen.", (x) => T(x + 32, 30, "+5 puntos", "comal-claro", 5) + T(x + 32, 40, "± margen", "crema", 3)],
      ],
    },
    experimentacion: {
      "Guardrails": [
        ["La salsa nueva sube las órdenes…", (x) => barra(x + 20, 22, "comal-claro", 10) + piso(x + 14, 36) + T(x + 25, 46, "órdenes", "crema", 3)],
        ["…y también las quejas de enchilados. El guardrail vigila que eso no se rompa.", (x) => barra(x + 20, 22, "comal-claro", 10) + barra(x + 36, 18, "salsa-clara", 10) + piso(x + 14, 36) + T(x + 41, 46, "quejas", "salsa-clara", 3)],
      ],
      "Múltiples pruebas": [
        ["Paco prueba 20 salsas distintas.", (x) => Array.from({ length: 20 }, (_, k) => chile(x + 6 + (k % 10) * 5.4, 24 + Math.floor(k / 10) * 8)).join("")],
        ["Por puro azar, una sale «ganadora». Con muchas pruebas, el criterio se hace más estricto.", (x) => Array.from({ length: 20 }, (_, k) => chile(x + 6 + (k % 10) * 5.4, 24 + Math.floor(k / 10) * 8) + (k === 13 ? R(x + 4 + (k % 10) * 5.4, 30, 6, 7, "luz", 0.4) : "")).join("") + T(x + 32, 46, "1 de 20 por azar", "salsa-clara", 3)],
      ],
      "Efecto práctico": [
        ["La salsa nueva sube 0.1% las órdenes. Es real…", (x) => T(x + 32, 32, "+0.1%", "comal-claro", 6)],
        ["…pero no paga ni el chile. Compara el tamaño del efecto con lo que vale la pena.", (x) => T(x + 20, 30, "+0.1%", "crema", 4) + T(x + 32, 30, "<", "crema", 4) + chile(x + 44, 26) + T(x + 32, 42, "¿vale la pena?", "comal-claro", 3)],
      ],
    },
  };

  // ================= Nivel 11 · Ética, comunicación y reproducibilidad =================
  const libreta = (x, y, lineas = 3, f = "papel") => R(x, y, 18, 14, f) + R(x, y, 2, 14, "salsa") + Array.from({ length: lineas }, (_, k) => R(x + 4, y + 3 + k * 3, 12, 1, "papel-sombra")).join("");
  const reloj = (x, y) => R(x, y, 10, 10, "papel") + R(x + 4, y + 2, 2, 4, "tinta") + R(x + 4, y + 5, 4, 1, "tinta");
  const N11 = {
    "etica-sesgo": {
      "Representación": [
        ["Paco hace la encuesta del barrio, pero solo en la mañana.", (x) => R(x + 4, 18, 26, 26, "luz", 0.2) + bola(x + 6, 6, "anil") + R(x + 34, 18, 26, 26, "noche", 0.8) + gente(x + 40, 30, "traje") + gente(x + 50, 30, "crema-suave")],
        ["El velador y la panadera de la noche no aparecen. Los datos no hablan por ellos.", (x) => R(x + 34, 18, 26, 26, "noche", 0.8) + gente(x + 40, 30, "traje", { luz: true }) + gente(x + 50, 30, "crema-suave", { luz: true }) + T(x + 17, 34, "¿y ellos?", "salsa-clara", 3)],
      ],
      "Equidad": [
        ["La tarjeta de descuento le toca más a los de traje que a los de overol.", (x) => [0, 1, 2].map((k) => gente(x + 6 + k * 8, 30, "traje") + R(x + 7 + k * 8, 26, 3, 2, "oro")).join("") + [0, 1, 2].map((k) => gente(x + 38 + k * 8, 30, "anil")).join("") + R(x + 39, 26, 3, 2, "oro")],
        ["Para hablar de equidad di qué grupo, qué resultado y qué daño: aquí, descuentos que no llegan.", (x) => T(x + 32, 26, "grupo: overol", "crema", 3) + T(x + 32, 33, "resultado: descuento", "crema", 3) + T(x + 32, 40, "daño: pagan más", "salsa-clara", 3)],
      ],
      "Daño": [
        ["Se decide quitar el puesto de la esquina porque «vende poco».", (x) => R(x + 20, 22, 24, 18, "madera", 0.8) + tache(x + 30, 28)],
        ["Sigue la ruta: Doña Mari pierde su cena barata y el velador camina diez cuadras más.", (x) => caja(x + 2, 18, 18, 8, "quitar", "papel") + enlace(x + 20, 22, x + 30, 30, "salsa-clara") + caja(x + 28, 28, 18, 7, "Mari", "papel") + enlace(x + 20, 24, x + 30, 40, "salsa-clara") + caja(x + 28, 38, 18, 7, "velador", "papel")],
      ],
      "Privacidad": [
        ["Paco quiere anotar el teléfono de cada cliente, «por si acaso».", (x) => gente(x + 14, 30, "anil") + libreta(x + 32, 24)],
        ["Si no lo necesitas, no lo pidas. Si lo pides, di para qué y cuándo lo borras.", (x) => libreta(x + 22, 24) + tache(x + 44, 26) + T(x + 32, 46, "solo lo necesario", "comal-claro", 3)],
      ],
    },
    comunicacion: {
      "Audiencia": [
        ["A Don Juan no le digas «RMSE de 4.97».", (x) => gente(x + 14, 30, "madera") + T(x + 42, 30, "RMSE 4.97", "salsa-clara", 3) + T(x + 18, 24, "?", "comal-claro", 5)],
        ["Dile: «mañana prepara entre 70 y 80 tacos». Lo que tiene que hacer, en sus palabras.", (x) => gente(x + 14, 30, "madera") + T(x + 42, 30, "70 a 80 tacos", "comal-claro", 3)],
      ],
      "Comunicación de incertidumbre": [
        ["No digas «vendrán 75».", (x) => T(x + 32, 32, "75", "salsa-clara", 8)],
        ["Di «unos 75, entre 65 y 85, si no llueve»: estimación, rango y supuesto.", (x) => recta(x) + R(x + 20, 30, 24, 8, "luz", 0.3) + marca(x + 32, 34, "comal-claro") + T(x + 32, 44, "65 · 75 · 85", "comal-claro", 3) + paraguas(x + 54, 26)],
      ],
      "Anotación": [
        ["En la gráfica hay un pico enorme.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, (i) => Math.min(semanal(i) + (i === 38 ? 12 : 0), 25))],
        ["Una flechita lo explica: «15 de septiembre, vino toda la colonia».", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, (i) => Math.min(semanal(i) + (i === 38 ? 12 : 0), 25)) + linea(x + 30, 20, x + 42, 16, "comal-claro") + T(x + 20, 22, "el Grito", "comal-claro", 3)],
      ],
      "Narrativa de datos": [
        ["Pregunta, datos, hallazgo y qué hacer: cada paso se puede revisar.", (x) => tira(x + 1, [["¿?", 10], ["datos", 12], ["hallazgo", 14], ["hacer", 12]])],
      ],
    },
    reproducibilidad: {
      "Semillas": [
        ["Paco revuelve los tickets para sacar una muestra.", (x) => R(x + 22, 26, 18, 16, "piedra") + ticket(x + 26, 18) + ticket(x + 32, 20) + linea(x + 18, 22, x + 22, 18, "crema") + linea(x + 42, 18, x + 46, 22, "crema")],
        ["Si anota la semilla 42, mañana la revuelta sale idéntica.", (x) => R(x + 22, 26, 18, 16, "piedra") + T(x + 31, 36, "42", "comal-claro", 5) + T(x + 32, 46, "misma muestra", "comal-claro", 3)],
      ],
      "Versiones": [
        ["La salsa de hoy es la receta v3, con los chiles del martes.", (x) => R(x + 10, 30, 16, 10, "comal") + R(x + 11, 30, 14, 2, "salsa") + T(x + 44, 30, "v3", "comal-claro", 5) + chile(x + 40, 36) + chile(x + 46, 36)],
        ["Cada resultado dice con qué receta y qué ingredientes se hizo.", (x) => tira(x + 2, [["v2", 12], ["v3", 12], ["salsa", 14]])],
      ],
      "Diccionario de datos": [
        ["¿La columna «cant» son tacos u órdenes?", (x) => tabla(x + 14, 20, 4, 3, { col: 1 }) + T(x + 32, 46, "¿cant = ?", "salsa-clara", 3)],
        ["El diccionario lo dice: qué significa, tipo, de dónde viene y qué no incluye.", (x) => libreta(x + 8, 22, 4) + T(x + 44, 28, "cant:", "crema", 3) + T(x + 44, 34, "tacos, entero", "comal-claro", 3)],
      ],
      "Notebook limpio": [
        ["Paco corrió las celdas en desorden: a él le sale, a nadie más.", (x) => [3, 1, 4, 2].map((n, k) => caja(x + 8 + k * 13, 26, 11, 9, n, "papel")).join("")],
        ["Reinicia y corre de arriba a abajo. Si sale igual, está limpio.", (x) => [1, 2, 3, 4].map((n, k) => caja(x + 8 + k * 13, 26, 11, 9, n, k === 3 ? "comal-claro" : "papel")).join("")],
      ],
    },
    "mini-proyecto": {
      "Pregunta del proyecto": [
        ["¿Conviene abrir los domingos?", (x) => R(x + 20, 22, 22, 18, "papel") + R(x + 20, 22, 22, 4, "salsa") + T(x + 31, 36, "DOM", "tinta") + T(x + 52, 32, "?", "comal-claro", 6)],
        ["Unidad: cada domingo. Resultado: la ganancia. Decisión: abrir o no.", (x) => T(x + 32, 26, "unidad: domingo", "crema", 3) + T(x + 32, 33, "resultado: ganancia", "crema", 3) + T(x + 32, 40, "decisión: abrir", "comal-claro", 3)],
      ],
      "Datos del proyecto": [
        ["¿Hay datos de domingos? ¿Están completos? ¿Se pueden usar?", (x) => T(x + 32, 26, "cobertura", "crema", 3) + T(x + 32, 33, "calidad", "crema", 3) + T(x + 32, 40, "permiso", "crema", 3)],
      ],
      "Análisis del proyecto": [
        ["Compara los domingos con sábados parecidos, no con el 15 de septiembre.", (x) => barra(x + 14, 16, "anil", 10) + barra(x + 30, 14, "rosa", 10) + barra(x + 46, 26, "papel-sombra", 10) + tache(x + 49, 20) + piso(x + 10, 46)],
      ],
      "Evaluación del proyecto": [
        ["Antes de ver resultados, di qué cuenta como «sí conviene» y cuándo fallaría.", (x) => libreta(x + 10, 22, 3) + T(x + 44, 28, "sí: > $300", "comal-claro", 3) + T(x + 44, 36, "falla: lluvia", "salsa-clara", 3)],
      ],
      "Comunicación del proyecto": [
        ["Cierra con la acción: abran dos domingos de prueba.", (x) => T(x + 32, 32, "2 domingos", "comal-claro", 5)],
        ["Y con el margen y la fecha: ganancia de 400 ± 200, revisamos el 15 de marzo.", (x) => T(x + 32, 26, "2 domingos", "comal-claro", 3) + T(x + 32, 33, "$400 ± 200", "crema", 3) + T(x + 32, 40, "revisar 15 mar", "crema", 3)],
      ],
    },
  };

  // ================= Nivel 12 · Del cuaderno al servicio =================
  const ventanilla = (x, y = 18) => R(x, y, 26, 24, "ladrillo") + R(x + 4, y + 6, 18, 10, "noche") + R(x + 2, y + 16, 22, 2, "madera");
  const porton = (x, cerrado) => R(x, 18, 2, 26, "piedra") + (cerrado ? R(x + 2, 26, 14, 2, "salsa") : R(x + 2, 18, 2, 10, "salsa"));
  const N12 = {
    "notebook-proyecto": {
      "Notebook frente a producción": [
        ["En la libreta de Paco la salsa sale porque ayer ya había cebolla picada.", (x) => libreta(x + 8, 22, 3) + R(x + 36, 30, 10, 6, "crema-suave") + T(x + 41, 44, "de ayer", "crema", 3)],
        ["En producción no hay «ayer»: cada paso dice qué necesita.", (x) => tira(x + 2, [["cebolla", 16], ["picar", 12], ["salsa", 14]])],
      ],
      "Ejecución reproducible": [
        ["La receta completa: estufa, ingredientes, cantidades y pasos en orden.", (x) => libreta(x + 22, 22, 4)],
        ["Otro cocinero, en otra cocina, saca la misma salsa.", (x) => gente(x + 10, 30, "anil") + gente(x + 46, 30, "rosa") + R(x + 22, 34, 8, 6, "salsa") + R(x + 34, 34, 8, 6, "salsa") + T(x + 32, 46, "igual", "comal-claro", 3)],
      ],
      "Estructura y responsabilidades": [
        ["Un cajón para tortillas, otro para salsas y otro para las cuentas.", (x) => [["tortilla", "manila"], ["salsa", "salsa"], ["cuentas", "papel"]].map(([t, f], k) => R(x + 6 + k * 19, 24, 16, 14, "madera") + R(x + 9 + k * 19, 27, 10, 4, f) + T(x + 14 + k * 19, 46, t, "crema", 3)).join("")],
        ["Si se echa a perder la salsa, no tienes que tocar las tortillas.", (x) => [["tortilla", "manila"], ["salsa", "salsa"], ["cuentas", "papel"]].map(([t, f], k) => R(x + 6 + k * 19, 24, 16, 14, "madera", k === 1 ? 1 : 0.4) + R(x + 9 + k * 19, 27, 10, 4, f)).join("") + tache(x + 31, 33)],
      ],
    },
    "codigo-contratos": {
      "Funciones y módulos": [
        ["picar(cebolla) da cebolla picada. Una función, una tarea, sin sorpresas.", (x) => R(x + 8, 28, 6, 6, "crema-suave") + flecha(x + 16, 31) + caja(x + 26, 26, 14, 10, "picar", "papel") + flecha(x + 42, 31) + R(x + 52, 30, 6, 4, "crema-suave")],
        ["Las funciones de salsas viven juntas en un módulo.", (x) => R(x + 12, 20, 40, 24, "madera", 0.5) + caja(x + 15, 23, 16, 7, "picar", "papel") + caja(x + 33, 23, 16, 7, "moler", "papel") + caja(x + 24, 33, 16, 7, "salar", "papel")],
      ],
      "Contrato de entrada y salida": [
        ["La tortilladora promete: entra masa, salen 30 tortillas de 12 centímetros.", (x) => R(x + 6, 30, 8, 6, "manila") + R(x + 18, 22, 22, 20, "piedra") + [0, 1, 2].map((k) => R(x + 44 + k * 2, 32 - k * 2, 8, 2, "manila-clara")).join("")],
        ["Si le metes arena, avisa con un error. No te da tortillas raras.", (x) => R(x + 6, 30, 8, 6, "arena") + R(x + 18, 22, 22, 20, "piedra") + R(x + 26, 26, 6, 4, "salsa") + T(x + 50, 32, "error", "salsa-clara", 3)],
      ],
      "Configuración y secretos": [
        ["El precio cambia entre el puesto del centro y el de la colonia: eso es configuración.", (x) => T(x + 18, 28, "centro", "crema", 3) + T(x + 18, 36, "$18", "comal-claro", 4) + T(x + 46, 28, "colonia", "crema", 3) + T(x + 46, 36, "$15", "comal-claro", 4)],
        ["La combinación del candado de la caja es un secreto: no se escribe en la receta.", (x) => R(x + 24, 26, 14, 12, "oro") + R(x + 27, 21, 8, 6, "piedra") + R(x + 29, 23, 4, 4, "noche") + libreta(x + 44, 24) + tache(x + 50, 28)],
      ],
    },
    testing: {
      "Unit e integration tests": [
        ["Se prueba solo el comal: ¿calienta?", (x) => R(x + 18, 32, 28, 4, "comal") + R(x + 20, 36, 2, 6, "piedra") + R(x + 42, 36, 2, 6, "piedra") + R(x + 24, 26, 2, 4, "salsa-clara", 0.6) + R(x + 36, 26, 2, 4, "salsa-clara", 0.6)],
        ["Luego comal, tortilla y carne juntos: ¿sale un taco?", (x) => R(x + 18, 32, 28, 4, "comal") + taco(x + 26, 28) + T(x + 32, 46, "piezas juntas", "comal-claro", 3)],
      ],
      "Regression, golden y failure cases": [
        ["La salsa de siempre se guarda en un frasco dorado como muestra.", (x) => R(x + 26, 22, 12, 18, "oro") + R(x + 28, 26, 8, 12, "salsa")],
        ["Cada cambio se compara con el frasco. Y también se prueba qué pasa si falta chile.", (x) => R(x + 14, 22, 12, 18, "oro") + R(x + 16, 26, 8, 12, "salsa") + T(x + 32, 32, "=") + R(x + 38, 26, 12, 14, "piedra") + R(x + 40, 30, 8, 8, "salsa") + T(x + 32, 46, "y sin chile?", "salsa-clara", 3)],
      ],
      "Fixtures y tests de schema": [
        ["Siempre se prueba con los mismos cinco tickets de juguete.", (x) => [0, 1, 2, 3, 4].map((k) => ticket(x + 8 + k * 10, 28, "rosa")).join("")],
        ["Antes de cocinar, se revisa que el pedido traiga todas sus columnas.", (x) => tabla(x + 14, 20, 3, 4) + T(x + 32, 40, "4 de 4", "comal-claro", 3)],
      ],
    },
    "apis-servicio": {
      "Request y response": [
        ["El cliente pide por la ventanilla: «3 de pastor».", (x) => ventanilla(x + 30) + gente(x + 14, 30, "anil") + T(x + 16, 24, "3 pastor", "crema", 3)],
        ["Don Juan revisa el pedido y entrega: «3 de pastor, 45 pesos».", (x) => ventanilla(x + 30) + gente(x + 14, 30, "anil") + taco(x + 20, 36, "salsa-clara") + T(x + 43, 46, "$45", "comal-claro", 3)],
      ],
      "Errores y versionado": [
        ["«Quiero 3 de unicornio.» Respuesta: 404, ese taco no existe.", (x) => ventanilla(x + 30) + gente(x + 14, 30, "rosa") + T(x + 43, 29, "404", "salsa-clara", 5)],
        ["El menú v1 y el v2 conviven un tiempo, mientras los clientes se cambian.", (x) => R(x + 10, 20, 18, 22, "papel") + T(x + 19, 32, "v1", "tinta", 4) + R(x + 36, 20, 18, 22, "comal-claro") + T(x + 45, 32, "v2", "tinta", 4)],
      ],
      "FastAPI y health check": [
        ["En la ventanilla hay un letrerito: «¿abierto?».", (x) => ventanilla(x + 20) + caja(x + 24, 12, 18, 5, "¿abierto?", "papel")],
        ["Si contesta «sí», es que el comal prende y hay tortilla: el health check.", (x) => ventanilla(x + 20) + caja(x + 24, 12, 18, 5, "sí", "comal-claro") + R(x + 26, 26, 14, 2, "luz", 0.8)],
      ],
    },
    empaquetado: {
      "Dependencias y lockfile": [
        ["La receta dice «chile». ¿Cuál chile?", (x) => libreta(x + 10, 22) + chile(x + 40, 28) + T(x + 50, 30, "?", "salsa-clara", 5)],
        ["El lockfile lo dice exacto: chile de árbol, marca tal, lote 12.", (x) => libreta(x + 10, 22, 4) + chile(x + 40, 28) + T(x + 48, 40, "lote 12", "comal-claro", 3)],
      ],
      "Imagen y contenedor": [
        ["La imagen es el puesto plegable, empacado con todo adentro.", (x) => R(x + 20, 26, 24, 14, "madera") + R(x + 20, 32, 24, 1, "madera-clara") + T(x + 32, 46, "imagen", "comal-claro", 3)],
        ["El contenedor es ese puesto ya armado en la esquina, funcionando.", (x) => R(x + 14, 18, 36, 3, "salsa") + R(x + 16, 21, 1, 21, "madera") + R(x + 47, 21, 1, 21, "madera") + R(x + 18, 32, 28, 8, "madera") + taco(x + 26, 29) + T(x + 32, 46, "contenedor", "comal-claro", 3)],
      ],
      "Runtime y artefacto": [
        ["El runtime es la esquina donde se arma: luz, gas y banqueta.", (x) => farol(x + 10) + R(x + 40, 30, 8, 12, "piedra") + R(x + 4, 42, 56, 1, "suelo")],
        ["El artefacto es el puesto empacado con su número de versión.", (x) => R(x + 20, 26, 24, 14, "madera") + caja(x + 26, 30, 12, 6, "v1.4", "papel")],
      ],
    },
    "integracion-entrega": {
      "Pipeline CI": [
        ["Cada que alguien cambia la receta, una máquina la cocina y la prueba sola.", (x) => tira(x + 2, [["cambio", 14], ["cocina", 14], ["prueba", 14]])],
      ],
      "Test/build gate y secrets": [
        ["Si la prueba falla, el porton no deja pasar la receta.", (x) => libreta(x + 6, 24) + porton(x + 34, true) + T(x + 50, 40, "falló", "salsa-clara", 3)],
        ["Las llaves de la caja viajan en sobre aparte, nunca dentro de la receta.", (x) => libreta(x + 6, 24) + sobre(x + 38, 26) + R(x + 44, 24, 4, 2, "oro")],
      ],
      "CI frente a CD": [
        ["CI: probar las recetas y juntarlas.", (x) => tira(x + 2, [["receta", 14], ["prueba", 14], ["junta", 12]])],
        ["CD: llevar la receta aprobada al puesto, con una regla clara de cuándo.", (x) => libreta(x + 6, 24) + flecha(x + 26, 31, 10) + R(x + 40, 22, 18, 3, "salsa") + R(x + 42, 25, 14, 15, "madera")],
      ],
    },
    "operabilidad-minima": {
      "Servicio y configuración por entorno": [
        ["El mismo puesto se arma en el centro y en la colonia; solo cambian precio y horario.", (x) => [10, 40].map((p) => R(x + p, 22, 16, 3, "salsa") + R(x + p + 1, 25, 14, 15, "madera")).join("") + T(x + 18, 46, "$18 · 9pm", "crema", 3) + T(x + 48, 46, "$15 · 7pm", "crema", 3)],
      ],
      "Logs y fallos de arranque": [
        ["La libreta anota: 20:01 prende el comal; 20:02, no hay gas.", (x) => libreta(x + 6, 22, 3) + T(x + 44, 26, "20:01 comal", "crema", 3) + T(x + 44, 34, "20:02 sin gas", "salsa-clara", 3)],
        ["Sin gas, el puesto no abre a medias: avisa y se detiene.", (x) => R(x + 18, 22, 28, 3, "salsa") + R(x + 20, 25, 24, 15, "madera", 0.5) + caja(x + 24, 28, 16, 6, "cerrado", "salsa", "crema")],
      ],
      "Handoff versionado": [
        ["Paco le pasa el puesto a su primo, con instrucciones.", (x) => gente(x + 8, 30, "anil") + flecha(x + 14, 33, 8) + R(x + 24, 24, 14, 14, "madera")],
        ["También cómo saber si funciona y el puesto anterior, por si hay que regresar.", (x) => gente(x + 8, 30, "anil") + flecha(x + 14, 33, 8) + R(x + 24, 24, 14, 14, "madera") + libreta(x + 40, 26, 3)],
      ],
    },
  };

  // ================= Nivel 13 · Sistemas con IA =================
  const estrella = (x, y, f = "luz") => R(x, y, 1, 1, f) + R(x - 1, y, 1, 1, f, 0.5) + R(x + 1, y, 1, 1, f, 0.5) + R(x, y - 1, 1, 1, f, 0.5) + R(x, y + 1, 1, 1, f, 0.5);
  const ESTRELLAS = [[[10, 20], [10, 30], [10, 40]], [[26, 18], [26, 26], [26, 34], [26, 42]], [[42, 22], [42, 32], [42, 40]], [[56, 30]]];
  const constelacion = (x, prendidas) => { let s = ""; for (let c = 0; c < 3; c++) for (const [a, b] of ESTRELLAS[c]) for (const [p, q] of ESTRELLAS[c + 1]) s += linea(x + a, b, x + p, q, "anil-gris"); return s + ESTRELLAS.flat().map(([a, b], k) => estrella(x + a, b, prendidas && prendidas.includes(k) ? "luz" : "crema-suave")).join(""); };
  const tarjeta = (x, y, f = "papel") => R(x, y, 10, 7, f) + R(x + 1, y + 2, 7, 1, "papel-sombra");
  const N13 = {
    "modelo-sistema": {
      "Modelo e inferencia": [
        ["Esta noche las estrellas hacen de neuronas: cada una prende a las de junto.", (x) => constelacion(x, [])],
        ["Entra una pregunta por la izquierda y la luz cruza hasta una respuesta.", (x) => constelacion(x, [1, 4, 5, 8, 10])],
        ["Pero qué pregunta llega y qué se hace con la respuesta lo decide el sistema: el puesto.", (x) => constelacion(x, [1, 4, 5, 8, 10]) + R(x + 2, 14, 60, 32, "madera", 0.15)],
      ],
      "Ventana y presupuesto de contexto": [
        ["La pizarra de Don Juan solo tiene espacio para diez pedidos.", (x) => Array.from({ length: 10 }, (_, k) => R(x + 8 + (k % 5) * 10, 22 + Math.floor(k / 5) * 10, 8, 7, "papel")).join("")],
        ["Si llegan treinta, hay que escoger, resumir o ir a buscar al cuaderno.", (x) => Array.from({ length: 10 }, (_, k) => R(x + 8 + (k % 5) * 10, 22 + Math.floor(k / 5) * 10, 8, 7, "papel")).join("") + Array.from({ length: 6 }, (_, k) => R(x + 4 + k * 10, 41, 8, 4, "salsa-clara", 0.6)).join("")],
      ],
      "App, workflow, agente y sistema": [
        ["La app es la ventanilla; el workflow, la receta; el agente, Paco decidiendo.", (x) => ventanilla(x + 2) + libreta(x + 32, 24) + gente(x + 54, 30, "anil")],
        ["El sistema es todo el puesto, con sus reglas y quién revisa.", (x) => R(x + 2, 16, 60, 28, "luz", 0.15) + ventanilla(x + 4) + libreta(x + 32, 24) + gente(x + 54, 30, "anil")],
      ],
      "Agente frente a workflow": [
        ["Workflow: siempre tortilla, carne y salsa, en ese orden.", (x) => tira(x + 2, [["tortilla", 16], ["carne", 14], ["salsa", 14]])],
        ["Agente: Paco mira qué falta y escoge qué hacer, dentro de las reglas.", (x) => gente(x + 28, 30, "anil") + [["tortilla", 6, 20], ["carne", 46, 20], ["salsa", 26, 42]].map(([t, a, b]) => T(x + a + 6, b, t, "crema", 3)).join("") + T(x + 32, 26, "?", "comal-claro", 5)],
      ],
    },
    "contexto-conocimiento": {
      "Context assembly y compaction": [
        ["Para contestar «¿hay suadero?», Paco no lee todo el cuaderno.", (x) => Array.from({ length: 12 }, (_, k) => tarjeta(x + 4 + (k % 6) * 10, 22 + Math.floor(k / 6) * 10)).join("")],
        ["Junta solo las tres notas que sirven y deja lo demás.", (x) => Array.from({ length: 12 }, (_, k) => tarjeta(x + 4 + (k % 6) * 10, 22 + Math.floor(k / 6) * 10, [2, 7, 9].includes(k) ? "comal-claro" : "papel-sombra")).join("")],
      ],
      "Output estructurado y schema": [
        ["En vez de «pues como que sí hay, poquito»…", (x) => R(x + 6, 24, 52, 10, "papel") + T(x + 32, 30, "pues como que sí…", "tinta", 3)],
        ["…Paco llena casillas: suadero, sí; kilos, 2. Así se puede revisar.", (x) => tabla(x + 18, 22, 2, 3) + T(x + 32, 40, "suadero: sí · kg: 2", "comal-claro", 3)],
      ],
      "Corpus, chunks y metadata": [
        ["Las recetas del puesto se cortan en tarjetitas.", (x) => libreta(x + 6, 22, 4) + flecha(x + 26, 29, 8) + [0, 1, 2].map((k) => tarjeta(x + 38 + (k % 2) * 12, 22 + k * 7)).join("")],
        ["Cada tarjeta lleva fecha, autor y de qué receta salió.", (x) => tarjeta(x + 24, 24) + T(x + 32, 38, "dic · Juan · salsa", "comal-claro", 3)],
      ],
      "Retrieval, reranking y abstención": [
        ["Paco busca tarjetas de «salsa» y pone las más útiles hasta arriba.", (x) => [0, 1, 2, 3].map((k) => tarjeta(x + 26, 18 + k * 7, k === 0 ? "comal-claro" : "papel")).join("")],
        ["Si ninguna sirve, dice «no sé» en lugar de inventar.", (x) => gente(x + 28, 30, "anil") + T(x + 32, 24, "no sé", "comal-claro", 4)],
      ],
    },
    "tools-skills": {
      "Contrato de tool": [
        ["La báscula: entra carne, sale cuántos kilos. Nombre, qué recibe, qué da y quién la usa.", (x) => R(x + 22, 34, 20, 4, "piedra") + R(x + 30, 38, 4, 4, "piedra") + R(x + 26, 30, 12, 4, "salsa-clara") + caja(x + 24, 20, 16, 6, "2.0 kg", "noche", "luz")],
      ],
      "Ejecución, error y retry de tool": [
        ["La báscula marca error.", (x) => R(x + 22, 34, 20, 4, "piedra") + R(x + 30, 38, 4, 4, "piedra") + caja(x + 24, 20, 16, 6, "ERR", "noche", "salsa-clara")],
        ["Paco revisa por qué, reintenta dos veces máximo y lo anota.", (x) => T(x + 18, 30, "1", "crema", 5) + T(x + 32, 30, "2", "crema", 5) + tache(x + 44, 26) + T(x + 32, 42, "y lo anota", "comal-claro", 3)],
      ],
      "Skill como procedimiento reutilizable": [
        ["La skill «abrir el puesto»: los pasos, qué herramientas usar y cómo saber que quedó bien.", (x) => libreta(x + 8, 22, 4) + R(x + 34, 30, 8, 3, "comal") + R(x + 46, 28, 6, 6, "piedra") + T(x + 46, 44, "y revisar", "comal-claro", 3)],
      ],
      "Progressive disclosure": [
        ["Paco solo ve el título de cada skill en el cajón.", (x) => [0, 1, 2, 3].map((k) => R(x + 8 + k * 13, 28, 11, 4, "papel")).join("")],
        ["Abre la receta completa solo cuando la necesita.", (x) => [0, 1, 2, 3].map((k) => R(x + 8 + k * 13, 28, 11, 4, "papel")).join("") + libreta(x + 21, 18, 4)],
      ],
    },
    "loops-estado": {
      "Agent loop": [
        ["Mirar, decidir, hacer, revisar… y otra vuelta, hasta cumplir el objetivo.", (x) => caja(x + 24, 16, 16, 6, "mirar", "papel") + caja(x + 44, 26, 16, 6, "decidir", "papel") + caja(x + 24, 36, 16, 6, "hacer", "papel") + caja(x + 4, 26, 16, 6, "revisar", "papel") + linea(x + 40, 20, x + 48, 26, "comal-claro") + linea(x + 48, 32, x + 40, 38, "comal-claro") + linea(x + 24, 38, x + 16, 32, "comal-claro") + linea(x + 16, 26, x + 24, 20, "comal-claro")],
      ],
      "Familia de loops": [
        ["Uno busca hasta encontrar, otro corrige hasta pasar la prueba y otro pregunta hasta entender.", (x) => [["buscar", 6], ["corregir", 26], ["preguntar", 46]].map(([t, a]) => R(x + a + 2, 24, 10, 10, "piedra", 0.4) + R(x + a + 4, 26, 6, 6, "tinta") + T(x + a + 7, 42, t, "crema", 3)).join("")],
      ],
      "Contexto, historial, estado y memoria": [
        ["Contexto: lo que hay en la pizarra. Historial: todo lo de hoy.", (x) => R(x + 6, 22, 20, 14, "tinta") + R(x + 7, 23, 18, 12, "noche") + libreta(x + 38, 22, 4)],
        ["Estado: cuánta carne queda. Memoria: que Doña Mari no come cebolla.", (x) => R(x + 10, 28, 14, 8, "suadero") + T(x + 17, 44, "estado", "crema", 3) + gente(x + 44, 30, "rosa") + tache(x + 52, 26) + T(x + 46, 44, "memoria", "crema", 3)],
      ],
      "Criterios de parada y budgets": [
        ["Paco podría buscar chile de árbol para siempre.", (x) => [6, 22, 38, 54].map((a) => R(x + a, 24, 8, 16, "ladrillo")).join("") + gente(x + 30, 30, "anil")],
        ["Por eso tiene reglas: máximo tres tiendas y cien pesos, y regresa.", (x) => [6, 22, 38].map((a) => R(x + a, 24, 8, 16, "ladrillo")).join("") + R(x + 54, 24, 8, 16, "ladrillo", 0.3) + T(x + 32, 46, "3 tiendas · $100", "comal-claro", 3)],
      ],
    },
    "harness-entorno": {
      "Harness engineering": [
        ["El modelo es el cocinero.", (x) => gente(x + 28, 30, "blanco")],
        ["El harness es todo lo demás: instrucciones, ingredientes, utensilios y quién prueba.", (x) => gente(x + 28, 30, "blanco") + libreta(x + 4, 22, 3) + R(x + 44, 32, 14, 4, "comal") + R(x + 2, 16, 60, 28, "madera", 0.15)],
      ],
      "Environment engineering": [
        ["En la esquina hay gas, hay luz y permiso hasta las doce. Eso es el entorno.", (x) => farol(x + 8) + R(x + 22, 30, 8, 12, "piedra") + reloj(x + 42, 24) + T(x + 47, 42, "hasta 12", "comal-claro", 3)],
      ],
      "Hooks, checkpoints y resumibilidad": [
        ["Antes de cobrar, alguien revisa la cuenta: eso es un hook.", (x) => gente(x + 14, 30, "anil") + caja(x + 30, 26, 22, 8, "revisar", "comal-claro")],
        ["Cada hora se guarda cómo va el puesto, por si se va la luz.", (x) => [0, 1, 2].map((k) => R(x + 10 + k * 16, 26, 12, 9, "papel") + T(x + 16 + k * 16, 44, ["8pm", "9pm", "10pm"][k], "crema", 3)).join("")],
      ],
      "Reconstrucción de trayectoria": [
        ["Al final del día, la libreta permite contar qué vio Paco, qué hizo y por qué.", (x) => libreta(x + 6, 22, 4) + tira(x + 26, [["vio", 8], ["hizo", 8], ["por qué", 10]])],
      ],
    },
    "interoperabilidad-delegacion": {
      "MCP e interoperabilidad": [
        ["Un mismo enchufe sirve para la licuadora, la plancha y el radio.", (x) => R(x + 28, 20, 8, 8, "papel") + R(x + 30, 22, 1, 3, "tinta") + R(x + 33, 22, 1, 3, "tinta") + linea(x + 32, 28, x + 12, 36, "crema") + linea(x + 32, 28, x + 32, 36, "crema") + linea(x + 32, 28, x + 52, 36, "crema") + R(x + 8, 36, 8, 8, "vidrio") + R(x + 28, 36, 8, 6, "piedra") + R(x + 48, 36, 8, 6, "madera")],
        ["Un contrato común conecta muchas herramientas sin cables especiales. Eso hace MCP.", (x) => R(x + 28, 20, 8, 8, "comal-claro") + T(x + 32, 40, "un contrato", "comal-claro", 3)],
      ],
      "Delegación y handoffs": [
        ["Paco manda a su primo por tortillas.", (x) => gente(x + 14, 30, "anil") + gente(x + 34, 30, "rosa") + flecha(x + 40, 33, 12)],
        ["Le dice cuántas, a dónde, con cuánto dinero y cómo saber que trajo las correctas.", (x) => libreta(x + 22, 22, 4) + T(x + 32, 44, "objetivo y aceptación", "comal-claro", 3)],
      ],
      "Límites multiagente": [
        ["Tres primos haciendo un solo taco se estorban.", (x) => gente(x + 18, 30, "rosa") + gente(x + 26, 30, "naranja") + gente(x + 34, 30, "anil") + taco(x + 28, 38)],
        ["Entre uno y otro se pierden pedidos. Más manos también cuestan coordinación.", (x) => gente(x + 10, 30, "rosa") + gente(x + 30, 30, "naranja") + gente(x + 50, 30, "anil") + ticket(x + 20, 36, "papel", "salsa") + ticket(x + 40, 36, "papel", "salsa")],
      ],
      "Blueprint de sistema de IA trazable": [
        ["Paco dibuja el plano del puesto completo.", (x) => R(x + 4, 18, 56, 26, "anil", 0.35)],
        ["Quién pide, qué se busca, con qué herramientas, cómo se revisa y dónde queda la huella.", (x) => R(x + 4, 18, 56, 26, "anil", 0.35) + tira(x + 6, [["pide", 8], ["busca", 8], ["usa", 8], ["revisa", 10], ["huella", 10]])],
      ],
    },
  };

  // ================= Nivel 14 · Operar con responsabilidad =================
  const N14 = {
    "readiness-operativo": {
      "Readiness operativo": [
        ["Antes de abrir el puesto nuevo: ¿funciona y con qué lo comparo?", (x) => [0, 1].map((k) => R(x + 10, 20 + k * 6, 4, 4, "papel") + R(x + 11, 21 + k * 6, 2, 2, "comal-claro") + R(x + 18, 21 + k * 6, 30, 2, "papel-sombra")).join("")],
        ["¿Quién puede cerrarlo y cómo vuelvo al de antes? Con las cuatro, se abre.", (x) => [0, 1, 2, 3].map((k) => R(x + 10, 20 + k * 6, 4, 4, "papel") + R(x + 11, 21 + k * 6, 2, 2, "comal-claro") + R(x + 18, 21 + k * 6, 30, 2, "papel-sombra")).join("")],
      ],
      "Baseline": [
        ["El puesto de siempre vende 80 tacos por noche con lo que cuesta hoy. Esa es la referencia.", (x) => barra(x + 18, 20, "papel-sombra", 10) + R(x + 14, 22, 36, 1, "comal-claro") + T(x + 23, 46, "80", "crema", 3) + T(x + 44, 20, "baseline", "comal-claro", 3)],
      ],
      "Rollback": [
        ["Si la salsa nueva sale mal…", (x) => R(x + 26, 26, 12, 14, "piedra") + R(x + 28, 30, 8, 8, "morado") + tache(x + 42, 26)],
        ["…en cinco minutos vuelve la de siempre, ya probada.", (x) => R(x + 26, 22, 12, 18, "oro") + R(x + 28, 26, 8, 12, "salsa") + linea(x + 48, 30, x + 42, 30, "comal-claro") + T(x + 32, 46, "5 minutos", "comal-claro", 3)],
      ],
      "Aprobación humana": [
        ["Doña Mari revisa antes de abrir, y de verdad puede decir «hoy no».", (x) => gente(x + 14, 30, "rosa") + porton(x + 30, true) + T(x + 50, 30, "hoy no", "salsa-clara", 3)],
      ],
    },
    monitoreo: {
      "Data drift": [
        ["De pronto llegan puros trabajadores de la obra nueva.", (x) => [6, 14, 22, 30, 38, 46, 54].map((p) => casco(x + p, 32)).join("")],
        ["Cambió quién llega: las entradas ya no se parecen a las de antes.", (x) => [1, 3, 5, 3, 1, 0, 0].map((h, k) => barra(x + 6 + k * 7, h * 3, "papel-sombra", 5)).join("") + [0, 0, 1, 2, 5, 4, 2].map((h, k) => barra(x + 8 + k * 7, h * 3, "naranja", 3)).join("") + piso(x + 4)],
      ],
      "Performance drift": [
        ["El pronóstico de tacos empieza a fallar más que antes.", (x) => R(x + 6, 41, 52, 1, "crema") + serie(x, (i) => 3 + (i > 30 ? (i - 30) * 0.6 : 0) + Math.sin(i) * 1.2, "salsa-clara") + T(x + 50, 22, "error", "salsa-clara", 3)],
      ],
      "Calibration drift": [
        ["El anuncio dice 70% de noche alta, pero ya solo pasa 4 de cada 10.", (x) => anuncio(x + 4, 18, true) + Array.from({ length: 10 }, (_, k) => R(x + 26 + (k % 5) * 6, 26 + Math.floor(k / 5) * 8, 4, 6, k < 4 ? "salsa" : "piedra")).join("") + T(x + 13, 40, "70%", "luz", 4)],
      ],
      "Umbral de alerta": [
        ["Si falla por más de 20 tacos tres noches seguidas, Paco avisa y se revisa.", (x) => R(x + 6, 26, 52, 1, "salsa", 0.6) + [12, 14, 18, 24, 26, 28, 13].map((v, k) => barra(x + 8 + k * 7, v, k >= 3 && k <= 5 ? "salsa-clara" : "papel-sombra", 5, 42)).join("") + T(x + 36, 22, "3 seguidas", "salsa-clara", 3)],
      ],
    },
    incidentes: {
      "Triage": [
        ["Tres problemas: se acabó el gas, se fundió un foco y faltan servilletas.", (x) => caja(x + 4, 24, 16, 8, "gas", "papel") + caja(x + 24, 24, 16, 8, "foco", "papel") + caja(x + 44, 24, 16, 8, "servill.", "papel")],
        ["Primero el que más daña y menos se puede deshacer: el gas.", (x) => caja(x + 4, 24, 16, 8, "gas", "salsa", "crema") + caja(x + 24, 24, 16, 8, "foco", "papel-sombra") + caja(x + 44, 24, 16, 8, "servill.", "papel-sombra") + T(x + 12, 40, "1º", "salsa-clara", 4)],
      ],
      "Impacto": [
        ["Quién: 40 clientes. Qué: sin tacos. Cuánto tiempo: dos horas.", (x) => T(x + 32, 26, "40 clientes", "crema", 3) + T(x + 32, 33, "sin tacos", "salsa-clara", 3) + T(x + 32, 40, "2 horas", "crema", 3)],
      ],
      "Rollback operativo": [
        ["Paso 1, apagar. Paso 2, salsa de siempre. Paso 3, probar un taco. Responsable: Don Juan.", (x) => tira(x + 2, [["apagar", 14], ["salsa", 12], ["probar", 14]]) + T(x + 32, 44, "Don Juan", "comal-claro", 3)],
      ],
      "Postmortem": [
        ["Al día siguiente: qué pasó, qué control falló y qué se cambia. Sin buscar culpables.", (x) => libreta(x + 6, 22, 4) + T(x + 44, 26, "qué pasó", "crema", 3) + T(x + 44, 33, "qué falló", "crema", 3) + T(x + 44, 40, "qué cambia", "comal-claro", 3)],
      ],
    },
    "entrega-responsable": {
      "Model card": [
        ["La tarjeta del pronóstico dice para qué sirve y con qué datos se hizo.", (x) => R(x + 18, 18, 28, 26, "papel") + R(x + 18, 18, 28, 5, "anil") + [0, 1].map((k) => R(x + 21, 26 + k * 4, 22, 1, "papel-sombra")).join("")],
        ["También qué tan bien le va y cuándo no hay que usarlo.", (x) => R(x + 18, 18, 28, 26, "papel") + R(x + 18, 18, 28, 5, "anil") + [0, 1, 2, 3].map((k) => R(x + 21, 26 + k * 4, 22, 1, "papel-sombra")).join("")],
      ],
      "Runbook": [
        ["Si el comal no prende: revisa el gas, revisa la válvula y llama a Toño.", (x) => tira(x + 2, [["gas", 10], ["válvula", 14], ["Toño", 12]])],
      ],
      "Audit log": [
        ["Cada cambio queda anotado: qué, cuándo, quién y por qué.", (x) => libreta(x + 6, 22, 4) + T(x + 44, 26, "precio $15→$18", "crema", 3) + T(x + 44, 33, "31 dic · Juan", "crema", 3) + T(x + 44, 40, "subió la carne", "comal-claro", 3)],
      ],
      "Retiro": [
        ["El pronóstico viejo se apaga, pero su libreta se guarda en el archivo.", (x) => anuncio(x + 6, 20, false) + R(x + 34, 24, 22, 18, "manila") + libreta(x + 36, 26, 2)],
      ],
    },
  };

  window.TADS_CALLE_EXPLICA = { 1: N1, 2: N2, 3: N3, 4: N4, 5: N5, 6: N6, 7: N7, 8: N8, 9: N9, 11: N11, 12: N12, 13: N13, 14: N14 };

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
