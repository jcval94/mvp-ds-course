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

  window.TADS_CALLE_EXPLICA = { 1: N1, 2: N2 };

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
