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

  window.TADS_CALLE_EXPLICA = { 1: N1 };
})();
