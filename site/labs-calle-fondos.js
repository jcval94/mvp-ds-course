// Fondos de la Calle del puesto: escenas 8 bits de la cultura mexicana y latina que se ven detrás de Paco.
// Plan elegido por el autor el 29 dic 2026: una escena por tema, Canaca y la señora de los tacos de canasta al
// arranque del Nivel 1, y la señora de nuevo al cierre del Nivel 14. Sin personas reales ni marcas: el autor
// pidió quitar lo que pudiera dar problemas de derechos; los personajes son genéricos y los letreros, propios.
// La calle (labs-calle.js) lee window.TADS_CALLE_FONDOS. Cada escena es { w, cielo?, frente }: w es el ancho que
// ocupa en unidades del mundo (60 de alto), cielo se dibuja detrás de los edificios y frente encima de ellos.
// En la portada del nivel va una escena por tema; en un laboratorio, solo la de su tema, antes del primer farol.
// Solo dibuja: no lee ni escribe avance.
(function () {
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--tq-${f})"/>`;
  const T = (x, y, t, f = "tinta") => `<text x="${x}" y="${y}" font-size="4" text-anchor="middle" fill="var(--tq-${f})" font-family="var(--font-pixel)">${esc(t)}</text>`;
  const G = (clase, s) => `<g class="${clase}">${s}</g>`;

  // Globo de texto centrado en cx, con la punta hacia abajo. Letra de 4 unidades: cada letra mide 4.
  function globo(cx, y, lineas) {
    const w = Math.max(...lineas.map((l) => l.length)) * 4 + 4, h = lineas.length * 5 + 2;
    let s = R(cx - w / 2, y, w, h, "crema") + R(cx - 1, y + h, 2, 2, "crema");
    lineas.forEach((l, k) => { s += T(cx, y + 5 * k + 5.5, l); });
    return `<g class="calle-globo">${s}</g>`;
  }
  // Letrero: fondo claro y texto oscuro.
  function letrero(cx, y, texto, fondo = "papel", tinta = "tinta") {
    const w = texto.length * 4 + 4;
    return R(cx - w / 2, y, w, 7, fondo) + T(cx, y + 5.5, texto, tinta);
  }
  // Persona genérica de 6 de ancho y 14 de alto, con los pies en y = 48.
  function persona(x, o = {}) {
    const piel = o.piel || "piel", ropa = o.ropa || "anil", pelo = o.pelo || "cafe-oscuro";
    let s = R(x + 1, 35, 4, 4, piel) + R(x + 1, 34, 4, 2, pelo) + R(x + 2, 36, 1, 1, "negro") + R(x + 4, 36, 1, 1, "negro");
    if (o.trenza) s += R(x, 35, 1, 6, pelo);
    s += R(x, 39, 6, 5, ropa) + R(x - 1, 39, 1, 4, ropa) + R(x + 6, 39, 1, 4, ropa) + R(x - 1, 43, 1, 1, piel) + R(x + 6, 43, 1, 1, piel);
    if (o.falda) s += R(x, 44, 6, 3, o.falda) + R(x + 1, 47, 1, 1, piel) + R(x + 4, 47, 1, 1, piel);
    else s += R(x + 1, 44, 2, 3, o.pierna || "traje") + R(x + 3, 44, 2, 3, o.pierna || "traje");
    s += R(x + 1, 47, 2, 1, "negro") + R(x + 3, 47, 2, 1, "negro");
    if (o.mandil) s += R(x + 1, 40, 4, 5, o.mandil);
    if (o.rebozo) s += R(x, 39, 6, 2, o.rebozo) + R(x + 6, 39, 1, 5, o.rebozo);
    if (o.botones) s += R(x + 1, 40, 1, 1, o.botones) + R(x + 1, 42, 1, 1, o.botones) + R(x + 4, 40, 1, 1, o.botones) + R(x + 4, 42, 1, 1, o.botones);
    if (o.mascara) s += R(x + 1, 34, 4, 5, o.mascara) + R(x + 2, 36, 1, 1, "crema") + R(x + 4, 36, 1, 1, "crema") + R(x + 3, 34, 1, 5, "crema");
    if (o.sombrero) s += R(x - 2, 34, 10, 1, o.sombrero) + R(x + 1, 31, 4, 3, o.sombrero);
    if (o.gorra) s += R(x + 1, 33, 4, 2, o.gorra) + R(x + 4, 34, 3, 1, o.gorra);
    if (o.venda) s += R(x + 1, 36, 4, 1, o.venda);
    return s;
  }
  // Niño: 5 de ancho, 10 de alto.
  function nino(x, ropa, o = {}) {
    let s = R(x + 1, 38, 3, 3, "piel") + R(x + 1, 38, 3, 1, o.pelo || "cafe-oscuro") + R(x, 41, 5, 4, ropa) + R(x + 1, 45, 1, 2, "traje") + R(x + 3, 45, 1, 2, "traje") + R(x + 1, 47, 1, 1, "negro") + R(x + 3, 47, 1, 1, "negro");
    if (o.venda) s += R(x + 1, 39, 3, 1, o.venda);
    return s;
  }
  // Local con letrero, ventana encendida y puerta. Va delante de los edificios.
  function local(x, w, pared, texto, o = {}) {
    let s = R(x, 24, w, 24, pared) + R(x, 24, w, 1, "sombra");
    s += letrero(x + w / 2, 26, texto, o.fondo || "papel", o.tinta || "tinta");
    if (o.toldo) for (let k = 0; k < w; k += 4) s += R(x + k, 34, 2, 2, o.toldo) + R(x + k + 2, 34, 2, 2, "crema");
    if (!o.sinVentana) s += R(x + 2, 36, w - 10, 8, "ventana");
    s += R(x + w - 7, 37, 5, 11, "cafe-oscuro");
    return s;
  }
  // Ventana con tele: la familia de espaldas en el sillón y la pantalla en loop de dos cuadros.
  function tele(x, a, b, rotulo) {
    const w = 36;
    let s = R(x, 22, w, 26, "ladrillo") + R(x, 22, w, 1, "sombra") + R(x + 3, 25, w - 6, 15, "ventana-noche");
    s += R(x + 11, 26, 14, 9, "gris") + R(x + 12, 27, 12, 7, "vidrio");
    s += G("calle-alt", a(x + 12, 27)) + G("calle-alt-b", b(x + 12, 27));
    s += R(x + 6, 37, 24, 3, "rosa-oscuro") + R(x + 10, 34, 3, 3, "negro") + R(x + 17, 33, 3, 4, "negro") + R(x + 23, 35, 3, 2, "negro");
    s += letrero(x + w / 2, 41, rotulo, "crema");
    return s;
  }
  const casa = (x, w, pared) => R(x, 24, w, 24, pared) + R(x, 24, w, 1, "sombra");

  // ---------- arranque del Nivel 1 ----------
  const CANACA = {
    w: 30,
    frente: (x) => {
      let s = casa(x, 30, "pared") + letrero(x + 15, 26, "CANACA", "crema");
      s += R(x + 3, 35, 8, 6, "ventana") + R(x + 4, 36, 2, 2, "comal-claro") + R(x + 3, 38, 8, 1, "gris");
      s += R(x + 14, 35, 8, 6, "vacio") + R(x + 23, 36, 5, 12, "cafe-oscuro") + R(x + 26, 41, 1, 1, "oro");
      return s;
    },
  };
  const SENORA_TACOS = {
    w: 40,
    frente: (x) => {
      let s = persona(x + 14, { ropa: "rosa", falda: "anil-gris", mandil: "blanco", rebozo: "anil", trenza: true });
      s += R(x + 3, 40, 10, 6, "madera") + R(x + 3, 46, 10, 2, "madera-clara");
      for (let k = 0; k < 10; k += 2) s += R(x + 3 + k, 39, 1, 2, "salsa") + R(x + 4 + k, 39, 1, 2, "blanco");
      s += R(x + 2, 41, 1, 3, "madera");
      s += G("calle-alt", globo(x + 22, 12, ["¡Tacos de", "canasta!"])) + G("calle-alt-b", globo(x + 22, 17, ["¡Tacooos!"]));
      return s;
    },
  };
  const SENORA_SE_ACABARON = {
    w: 40,
    frente: (x) => persona(x + 14, { ropa: "rosa", falda: "anil-gris", mandil: "blanco", rebozo: "anil", trenza: true })
      + R(x + 3, 44, 10, 4, "madera") + R(x + 3, 47, 10, 1, "madera-clara") + globo(x + 20, 14, ["¡Ya se", "acabaron!"]),
  };

  // ---------- una escena por tema ----------
  const E = {};
  // Nivel 1 · Fundamentos
  E[1] = {
    alfabetizacion: { w: 36, frente: (x) => {
      let s = R(x, 30, 20, 18, "anil-gris") + R(x - 1, 28, 22, 2, "salsa");
      const c = ["rosa", "comal", "vidrio", "crema", "salsa-clara", "oro"];
      for (let k = 0; k < 6; k++) s += R(x + 1 + (k % 3) * 6, 32 + Math.floor(k / 3) * 7, 5, 6, c[k]);
      return s + persona(x + 26, { ropa: "naranja", gorra: "anil" }) + R(x + 24, 40, 3, 4, "papel") + globo(x + 29, 18, ["¡Extra!"]);
    } },
    "tipos-variables": { w: 40, frente: (x) => {
      let s = local(x, 40, "salsa-clara", "ABARROTES", { toldo: "salsa" });
      for (let k = 0; k < 5; k++) s += R(x + 4 + k * 5, 38, 3, 5, ["comal", "anil", "rosa", "crema", "oro"][k]);
      return s + letrero(x + 15, 44, "NO FÍO", "crema");
    } },
    "calidad-datos": { w: 52, frente: (x) => {
      let s = casa(x, 28, "piedra-oscura") + R(x + 3, 30, 22, 12, "vacio") + R(x + 3, 29, 22, 1, "gris");
      s += R(x + 10, 34, 8, 8, "piel") + R(x + 10, 33, 8, 2, "cafe-oscuro") + R(x + 12, 36, 1, 1, "negro") + R(x + 15, 36, 1, 1, "negro");
      s += letrero(x + 14, 42, "NO HAY", "crema");
      const t = x + 30;
      s += R(t, 38, 13, 7, "anil-gris") + R(t + 13, 40, 8, 5, "anil") + R(t + 15, 41, 4, 2, "vidrio") + R(t + 2, 45, 4, 3, "negro") + R(t + 15, 45, 4, 3, "negro");
      s += R(t + 1, 33, 11, 5, "crema") + R(t + 2, 34, 9, 1, "crema-suave") + R(t + 4, 30, 6, 3, "blanco");
      return s + globo(t + 10, 14, ["¡Fierro", "viejo!"]);
    } },
    "preparacion-basica": { w: 48, frente: (x) => {
      let s = local(x, 40, "naranja", "TORTILLAS", { sinVentana: true });
      s += R(x + 3, 36, 26, 8, "gris") + R(x + 5, 38, 22, 3, "crema-suave");
      for (let k = 0; k < 4; k++) s += R(x + 6 + k * 5, 38, 4, 2, "manila");
      return s + persona(x + 42, { ropa: "anil", falda: "traje" }) + R(x + 41, 41, 3, 3, "papel");
    } },
  };
  // Nivel 2 · Descripción y visualización
  E[2] = {
    "resumen-numerico": { w: 36, frente: (x) => {
      let s = R(x, 40, 18, 8, "madera") + R(x, 40, 18, 1, "madera-clara");
      s += R(x + 5, 31, 8, 8, "crema") + R(x + 8, 34, 1, 3, "salsa") + R(x + 8, 34, 3, 1, "negro") + R(x + 4, 39, 10, 1, "gris");
      return s + persona(x + 24, { ropa: "salsa", falda: "anil-gris", mandil: "blanco" }) + globo(x + 24, 14, ["¡Kilo de", "a kilo!"]);
    } },
    distribuciones: { w: 34, frente: (x) => {
      let s = R(x, 42, 34, 6, "madera") + R(x, 42, 34, 1, "madera-clara");
      [3, 6, 9, 7, 4, 2].forEach((h, k) => { for (let j = 0; j < h; j++) s += R(x + 2 + k * 5, 41 - j * 2, 4, 2, k % 2 ? "comal" : "naranja"); });
      return s;
    } },
    "comparacion-visual": { w: 50, frente: (x) => {
      let s = casa(x, 22, "morado-claro") + letrero(x + 11, 26, "MODAS", "crema") + R(x + 3, 34, 16, 14, "ventana-noche");
      s += G("calle-alt", R(x + 8, 35, 6, 4, "anil") + R(x + 7, 39, 8, 8, "anil") + R(x + 7, 38, 8, 1, "negro") + R(x + 7, 42, 8, 1, "negro"));
      s += G("calle-alt-b", R(x + 8, 35, 6, 4, "blanco") + R(x + 7, 39, 8, 8, "blanco") + R(x + 7, 38, 8, 1, "oro") + R(x + 7, 42, 8, 1, "oro"));
      const v = x + 26;
      s += R(v, 42, 24, 6, "madera") + R(v, 42, 24, 1, "madera-clara");
      [["rosa-oscuro", 6], ["crema", 8], ["cafe", 5]].forEach(([c, h], k) => { s += R(v + 2 + k * 8, 33, 6, 9, "vidrio") + R(v + 3 + k * 8, 42 - h, 4, h, c); });
      return s;
    } },
    "valores-atipicos": { w: 22, frente: (x) => {
      let s = persona(x + 8, { ropa: "anil", mascara: "salsa", pierna: "anil" });
      s += R(x + 14, 38, 2, 8, "salsa") + R(x + 2, 41, 5, 6, "crema") + R(x + 3, 39, 3, 2, "crema");
      return s;
    } },
  };
  // Nivel 3 · Probabilidad e inferencia
  E[3] = {
    "probabilidad-basica": { w: 40, frente: (x) => {
      let s = R(x, 42, 22, 2, "madera-clara") + R(x + 2, 44, 2, 4, "madera") + R(x + 18, 44, 2, 4, "madera");
      for (let k = 0; k < 4; k++) s += R(x + 1 + k * 5, 37, 4, 5, "papel") + R(x + 2 + k * 5, 38, 2, 2, ["salsa", "anil", "comal", "rosa"][k]) + R(x + 3 + k * 5, 40, 1, 1, "cafe");
      return s + persona(x + 28, { ropa: "comal", sombrero: "manila" }) + globo(x + 24, 14, ["¡Lotería!"]);
    } },
    "variables-aleatorias": { w: 30, frente: (x) => {
      let s = R(x, 42, 14, 6, "madera");
      s += R(x + 1, 32, 12, 1, "gris") + R(x + 1, 32, 1, 10, "gris") + R(x + 5, 32, 1, 10, "gris") + R(x + 9, 32, 1, 10, "gris") + R(x + 12, 32, 1, 10, "gris");
      s += R(x + 6, 37, 3, 2, "comal-claro") + R(x + 8, 37, 1, 1, "naranja") + R(x + 10, 40, 3, 2, "papel");
      return s + persona(x + 20, { ropa: "cafe", sombrero: "manila" });
    } },
    muestreo: { w: 40, frente: (x) => {
      let s = R(x, 41, 18, 7, "madera") + R(x + 1, 38, 4, 3, "comal") + R(x + 6, 38, 4, 3, "naranja") + R(x + 11, 38, 4, 3, "rosa");
      s += persona(x + 24, { ropa: "anil", falda: "salsa", mandil: "blanco", trenza: true });
      s += R(x + 18, 41, 5, 1, "gris") + R(x + 17, 40, 2, 1, "naranja");
      return s + globo(x + 25, 14, ["¡Pruébele,", "güerito!"]);
    } },
    incertidumbre: { w: 40, frente: (x) => {
      let s = R(x, 37, 26, 8, "crema-suave") + R(x + 26, 39, 10, 6, "crema") + R(x + 29, 40, 5, 3, "vidrio") + R(x + 3, 45, 5, 3, "negro") + R(x + 27, 45, 5, 3, "negro");
      for (let k = 0; k < 4; k++) s += R(x + 2 + k * 6, 30, 4, 7, "gris") + R(x + 3 + k * 6, 29, 2, 1, "piedra");
      return s + globo(x + 18, 15, ["¡El gaaas!"]);
    } },
    "pruebas-hipotesis": { w: 34, frente: (x) => {
      let s = R(x, 26, 30, 2, "salsa") + R(x, 28, 2, 20, "madera") + R(x + 28, 28, 2, 20, "madera") + R(x + 2, 42, 26, 6, "madera-clara");
      for (let k = 0; k < 5; k++) s += R(x + 4 + k * 5, 37, 2, 5, "vidrio") + R(x + 4 + k * 5, 36, 2, 1, "crema");
      s += R(x + 9, 35, 4, 1, "comal") + R(x + 19, 35, 4, 1, "rosa");
      return s + letrero(x + 15, 29, "3x$10", "crema");
    } },
  };
  // Nivel 4 · Relaciones y contexto
  E[4] = {
    "relacion-visual": { w: 38, frente: (x) => {
      let s = R(x, 18, 1, 14, "gris") + R(x + 37, 16, 1, 16, "gris") + R(x, 19, 38, 1, "crema-suave");
      [["salsa", 4, 5], ["anil", 3, 7], ["comal", 5, 4], ["rosa", 4, 6], ["blanco", 3, 5]].forEach(([c, w, h], k) => { s += R(x + 3 + k * 7, 20, w, h, c); });
      return s;
    } },
    correlacion: { w: 34, frente: (x) => {
      let s = R(x, 38, 16, 7, "madera") + R(x + 2, 45, 3, 3, "negro") + R(x + 11, 45, 3, 3, "negro") + R(x + 12, 30, 3, 8, "gris");
      s += G("calle-alt", R(x + 12, 26, 3, 3, "crema-suave")) + G("calle-alt-b", R(x + 14, 23, 3, 3, "crema-suave"));
      return s + persona(x + 22, { ropa: "cafe", gorra: "traje" }) + globo(x + 20, 12, ["¡Fiiiiu!"]);
    } },
    confusion: { w: 36, frente: (x) => {
      let s = R(x, 42, 18, 2, "madera-clara") + R(x + 2, 44, 2, 4, "madera") + R(x + 14, 44, 2, 4, "madera");
      for (let k = 0; k < 4; k++) s += R(x + 2 + k * 4, 37, 3, 5, ["vidrio", "rosa", "comal", "salsa-clara"][k]) + R(x + 2 + k * 4, 36, 3, 1, "crema");
      return s + persona(x + 24, { ropa: "salsa", pelo: "negro" }) + R(x + 22, 36, 2, 3, "gris") + globo(x + 24, 15, ["¡Cura", "todo!"]);
    } },
    "tablas-cruzadas": { w: 36, frente: (x) => {
      let s = persona(x + 1, { ropa: "anil", gorra: "salsa" }) + persona(x + 29, { ropa: "comal", sombrero: "manila" });
      s += R(x + 9, 41, 18, 2, "madera-clara") + R(x + 11, 43, 2, 5, "madera") + R(x + 23, 43, 2, 5, "madera");
      for (let k = 0; k < 4; k++) s += R(x + 10 + k * 4, 39, 3, 2, "crema") + R(x + 11 + k * 4, 39, 1, 1, "negro");
      return s;
    } },
  };
  // Nivel 5 · Sistemas de datos modernos y SQL
  E[5] = {
    "arquitectura-datos": { w: 30, frente: (x) => {
      let s = R(x + 14, 14, 2, 34, "madera") + R(x + 9, 16, 12, 1, "madera");
      [18, 21, 24, 27].forEach((y, k) => { s += R(x, y, 30, 1, k % 2 ? "negro" : "gris"); });
      s += R(x + 6, 19, 1, 6, "negro") + R(x + 22, 18, 1, 8, "gris") + R(x + 12, 25, 6, 3, "traje");
      return s;
    } },
    "sql-preguntas": { w: 32, frente: (x) => {
      let s = local(x, 32, "anil-gris", "CIBER", { sinVentana: true }) + R(x + 2, 36, 22, 8, "ventana-noche");
      for (let k = 0; k < 3; k++) s += R(x + 3 + k * 7, 37, 6, 4, "gris") + R(x + 4 + k * 7, 38, 4, 2, "vidrio");
      return s;
    } },
    "relaciones-joins": { w: 34, frente: (x) => {
      let s = R(x + 2, 36, 10, 10, "gris") + R(x + 1, 35, 12, 2, "piedra") + R(x + 2, 46, 10, 2, "negro");
      s += G("calle-alt", R(x + 4, 31, 3, 3, "crema-suave")) + G("calle-alt-b", R(x + 7, 28, 3, 3, "crema-suave"));
      s += persona(x + 18, { ropa: "anil", falda: "traje", mandil: "crema", trenza: true }) + R(x + 25, 40, 5, 2, "manila") + R(x + 25, 42, 5, 1, "comal") + R(x + 25, 43, 5, 2, "manila");
      return s + globo(x + 22, 15, ["¡Tamales!"]);
    } },
    "sql-analitico": { w: 18, cielo: (x) => {
      let s = R(x + 2, 12, 14, 36, "piedra") + R(x + 1, 10, 16, 2, "piedra-oscura") + R(x + 6, 4, 6, 6, "piedra-oscura") + R(x + 8, 2, 2, 2, "oro");
      s += R(x + 5, 16, 8, 8, "crema") + R(x + 8, 17, 1, 4, "negro") + R(x + 8, 20, 3, 1, "negro");
      return s + R(x + 6, 28, 6, 6, "vacio") + R(x + 7, 29, 4, 4, "oro");
    }, frente: () => "" },
    "tabla-analitica": { w: 36, frente: (x) => {
      let s = R(x, 26, 24, 16, "negro") + R(x, 26, 24, 1, "madera");
      for (let k = 1; k < 4; k++) s += R(x + 1, 26 + k * 4, 22, 1, "gris");
      s += T(x + 12, 31, "¿CON", "crema") + T(x + 12, 36, "QUESO?", "comal-claro");
      s += R(x + 24, 40, 12, 3, "negro") + R(x + 25, 39, 10, 1, "comal") + R(x + 27, 43, 2, 5, "madera") + R(x + 32, 43, 2, 5, "madera");
      return s;
    } },
    "fuentes-modernas": { w: 30, frente: (x) => persona(x + 12, { ropa: "traje", gorra: "salsa" }) + R(x + 18, 38, 4, 6, "negro") + R(x + 19, 39, 2, 2, "gris") + globo(x + 15, 15, ["¡Diez", "pesos!"]) },
    "calidad-procedencia": { w: 34, frente: (x) => {
      let s = R(x + 2, 30, 1, 17, "gris") + R(x + 2, 46, 14, 1, "gris") + R(x + 4, 46, 3, 2, "negro") + R(x + 12, 46, 3, 2, "negro");
      s += R(x + 4, 38, 12, 8, "madera-clara") + R(x + 4, 41, 12, 1, "madera") + T(x + 10, 37, "MICH", "crema");
      s += R(x + 4, 30, 12, 7, "madera-clara") + R(x + 4, 33, 12, 1, "madera");
      return s + persona(x + 22, { ropa: "anil-gris", gorra: "traje" });
    } },
  };
  // Nivel 6 · Modelado supervisado
  E[6] = {
    "regresion-lineal": { w: 44, cielo: (x) => {
      let s = "";
      for (let k = 0; k < 7; k++) s += R(x + k * 3, 48 - (k + 1) * 5, 44 - k * 6, 5, k % 2 ? "morado-claro" : "pared");
      return s + R(x + 20, 10, 4, 3, "morado-claro");
    }, frente: () => "" },
    "regresion-multiple": { w: 36, frente: (x) => {
      let s = local(x, 36, "comal", "TORTAS", { sinVentana: true });
      s += R(x + 4, 35, 20, 3, "manila") + R(x + 4, 38, 20, 1, "salsa") + R(x + 4, 39, 20, 1, "crema") + R(x + 4, 40, 20, 1, "suadero") + R(x + 4, 41, 20, 1, "rosa") + R(x + 4, 42, 20, 2, "manila");
      return s;
    } },
    clasificacion: { w: 34, frente: (x) => {
      let s = local(x, 34, "rosa-oscuro", "DULCES", { sinVentana: true }) + R(x + 2, 35, 24, 12, "ventana-noche");
      const c = ["crema", "rosa", "cafe", "comal", "salsa-clara", "oro"];
      for (let k = 0; k < 6; k++) s += R(x + 3 + (k % 3) * 8, 36 + Math.floor(k / 3) * 6, 6, 5, "vidrio") + R(x + 4 + (k % 3) * 8, 38 + Math.floor(k / 3) * 6, 4, 3, c[k]);
      return s;
    } },
    "modelos-interpretables": { w: 30, frente: (x) => {
      let s = R(x + 2, 34, 12, 10, "madera") + R(x + 3, 35, 10, 3, "oro") + R(x + 7, 44, 2, 4, "madera") + R(x + 14, 37, 3, 1, "gris") + R(x + 16, 35, 1, 3, "gris");
      return s + persona(x + 20, { ropa: "cafe", pierna: "cafe", gorra: "cafe", botones: "oro" });
    } },
    "preparacion-variables": { w: 30, frente: (x) => {
      let s = R(x, 38, 18, 7, "crema") + R(x, 37, 18, 1, "salsa") + R(x + 2, 45, 3, 3, "negro") + R(x + 13, 45, 3, 3, "negro");
      for (let k = 0; k < 3; k++) s += R(x + 3 + k * 5, 30, 1, 7, "madera-clara") + R(x + 2 + k * 5, 26, 3, 4, "comal") + R(x + 2 + k * 5, 26, 3, 1, "salsa");
      return s + persona(x + 22, { ropa: "salsa-clara", gorra: "anil" });
    } },
  };
  // Nivel 7 · Evaluación de modelos
  E[7] = {
    "particion-datos": { w: 34, frente: (x) => {
      let s = local(x, 34, "arena", "PAN", { toldo: "rosa", sinVentana: true }) + R(x + 2, 37, 24, 8, "ventana");
      for (let k = 0; k < 5; k++) s += R(x + 4 + k * 4, 39, 3, 4, k % 2 ? "comal" : "naranja") + R(x + 4 + k * 4, 39, 3, 1, "salsa");
      return s + R(x + 12, 41, 1, 1, "crema");
    } },
    "error-regresion": { w: 32, frente: (x) => {
      let s = R(x + 2, 44, 10, 3, "gris") + R(x + 6, 32, 2, 12, "gris") + R(x + 3, 29, 8, 5, "crema") + R(x + 6, 30, 1, 2, "salsa");
      return s + letrero(x + 7, 22, "¿PESO?", "crema") + persona(x + 20, { ropa: "comal", sombrero: "manila" });
    } },
    "matriz-confusion": { w: 30, frente: (x) => {
      let s = casa(x, 30, "pared") + R(x + 2, 27, 26, 18, "papel") + T(x + 15, 32, "LUCHA");
      s += R(x + 4, 35, 8, 8, "anil") + R(x + 5, 37, 2, 2, "crema") + R(x + 9, 37, 2, 2, "crema") + R(x + 7, 35, 2, 8, "crema");
      s += R(x + 18, 35, 8, 8, "salsa") + R(x + 19, 37, 2, 2, "negro") + R(x + 23, 37, 2, 2, "negro") + R(x + 21, 35, 2, 8, "oro");
      return s + T(x + 15, 41, "VS", "salsa");
    } },
    "metricas-clasificacion": { w: 34, frente: (x) => {
      let s = R(x, 26, 34, 2, "anil") + R(x, 28, 2, 20, "madera") + R(x + 32, 28, 2, 20, "madera") + R(x + 2, 40, 30, 8, "madera-clara") + R(x + 2, 36, 30, 1, "gris");
      s += G("calle-alt", R(x + 5, 33, 4, 3, "comal") + R(x + 17, 33, 4, 3, "comal")) + G("calle-alt-b", R(x + 11, 33, 4, 3, "comal") + R(x + 23, 33, 4, 3, "comal"));
      return s + R(x + 14, 42, 6, 4, "salsa") + R(x + 16, 43, 2, 2, "crema");
    } },
    "curvas-calibracion": { w: 30, cielo: (x) => {
      let s = R(x + 14, 4, 2, 44, "madera") + R(x + 11, 4, 8, 2, "madera-clara");
      [[3, 14], [22, 18], [7, 24], [24, 28]].forEach(([dx, y], k) => { s += R(x + 15, 6, 1, 1, "crema-suave") + R(x + dx, y, 3, 4, ["salsa", "anil", "comal", "rosa"][k]) + R(x + dx, y - 2, 3, 2, "piel"); });
      return s;
    }, frente: () => "" },
    generalizacion: { w: 30, frente: (x) => {
      let s = "";
      for (let k = 0; k < 3; k++) s += persona(x + 2 + k * 10, { ropa: "traje", pierna: "traje", sombrero: "traje", botones: "oro" });
      return s + R(x + 10, 40, 5, 5, "madera-clara") + R(x + 20, 39, 2, 5, "crema-suave");
    } },
  };
  // Nivel 8 · Aprendizaje no supervisado
  E[8] = {
    clustering: { w: 48, frente: (x) => {
      let s = "";
      [["salsa", "naranja"], ["anil", "blanco"], ["gris", "piedra"]].forEach(([a, b], k) => {
        const p = x + k * 16;
        s += R(p, 32, 15, 2, "rosa") + R(p + 1, 34, 1, 14, "gris") + R(p + 13, 34, 1, 14, "gris") + R(p, 42, 15, 2, "madera-clara");
        for (let j = 0; j < 3; j++) s += R(p + 2 + j * 4, 39, 3, 3, j % 2 ? b : a);
      });
      return s;
    } },
    "reduccion-dimensional": { w: 26, frente: (x) => {
      let s = R(x + 4, 36, 14, 8, "anil") + R(x + 4, 38, 14, 2, "comal") + R(x + 4, 42, 14, 1, "rosa") + R(x + 16, 31, 7, 6, "rosa") + R(x + 21, 33, 3, 2, "comal") + R(x + 18, 32, 1, 1, "negro");
      s += R(x + 5, 44, 2, 4, "salsa") + R(x + 14, 44, 2, 4, "salsa") + R(x, 33, 5, 3, "salsa-clara") + R(x + 6, 32, 8, 4, "oro") + R(x + 8, 30, 4, 2, "anil-gris");
      return s;
    } },
    "deteccion-anomalias": { w: 40, frente: (x) => {
      let s = R(x + 3, 14, 8, 8, "negro") + R(x + 2, 13, 10, 1, "traje") + R(x + 8, 17, 6, 5, "sombra") + R(x + 9, 18, 1, 1, "salsa") + R(x + 12, 18, 1, 1, "salsa");
      const pantalla = (q) => (a, b) => R(a, b, 12, 7, "noche") + R(a + 3, b + 2 + q, 5, 4, "sombra") + R(a + 4, b + 3 + q, 1, 1, "salsa") + R(a + 6, b + 3 + q, 1, 1, "salsa");
      return s + tele(x + 4, pantalla(0), pantalla(1), "NOTICIAS");
    } },
  };
  // Nivel 9 · Datos temporales y experimentación
  E[9] = {
    "series-tiempo": { w: 40, cielo: (x) => {
      let s = R(x, 32, 40, 16, "pared") + R(x + 5, 26, 30, 6, "pared") + R(x + 11, 21, 18, 5, "pared") + R(x + 13, 20, 14, 2, "crema-suave");
      return s + G("calle-alt", R(x + 17, 15, 6, 4, "crema-suave")) + G("calle-alt-b", R(x + 19, 10, 6, 5, "crema-suave"));
    }, frente: (x) => {
      const novela = (llora) => (a, b) => R(a, b, 12, 7, "rosa-oscuro") + R(a + 2, b + 1, 3, 3, "piel") + R(a + 2, b + 4, 3, 3, "salsa") + R(a + 7, b + 1, 3, 3, "piel") + R(a + 7, b + 4, 3, 3, "anil") + (llora ? R(a + 3, b + 3, 1, 2, "vidrio") : "");
      return tele(x + 2, novela(false), novela(true), "¡NOOO!");
    } },
    "validacion-temporal": { w: 34, frente: (x) => {
      let s = casa(x, 34, "morado-claro") + R(x + 3, 28, 28, 14, "ventana-noche");
      s += R(x + 5, 38, 24, 2, "salsa") + R(x + 8, 34, 4, 4, "papel") + R(x + 21, 34, 4, 4, "papel") + R(x + 15, 35, 4, 3, "manila");
      for (let k = 0; k < 6; k++) s += R(x + 5 + k * 4, 40, 3, 2, k % 2 ? "comal" : "naranja");
      return s + R(x + 6, 31, 1, 3, "crema") + R(x + 6, 30, 1, 1, "comal-claro") + R(x + 27, 31, 1, 3, "crema") + R(x + 27, 30, 1, 1, "comal-claro");
    } },
    "ab-testing": { w: 46, frente: (x) => {
      let s = local(x, 22, "salsa-clara", "FONDA A", { sinVentana: true }) + R(x + 2, 36, 12, 8, "negro") + T(x + 8, 42, "$75", "crema");
      s += local(x + 24, 22, "anil-gris", "FONDA B", { sinVentana: true }) + R(x + 26, 36, 12, 8, "negro") + T(x + 32, 42, "$80", "crema");
      return s;
    } },
    experimentacion: { w: 30, frente: (x) => {
      let s = R(x, 14, 30, 1, "crema-suave") + R(x + 14, 15, 1, 5, "crema-suave") + R(x + 11, 20, 8, 8, "rosa");
      [[9, 22], [19, 22], [13, 17], [13, 28], [10, 27], [18, 27]].forEach(([dx, y], k) => { s += R(x + dx, y, 2, 2, ["comal", "anil", "salsa", "oro", "vidrio", "naranja"][k]); });
      return s + nino(x + 12, "anil", { venda: "crema" }) + R(x + 17, 30, 1, 11, "madera");
    } },
  };
  // Nivel 11 · Análisis responsable y reproducible
  E[11] = {
    "etica-sesgo": { w: 30, frente: (x) => {
      let s = casa(x, 30, "pared") + R(x + 2, 26, 26, 20, "cafe");
      s += R(x + 5, 29, 20, 3, "traje") + R(x + 9, 26, 12, 3, "traje") + R(x + 6, 27, 2, 3, "rosa") + R(x + 20, 26, 3, 3, "anil") + R(x + 23, 27, 2, 2, "comal");
      s += R(x + 10, 32, 10, 9, "crema") + R(x + 11, 34, 3, 3, "negro") + R(x + 16, 34, 3, 3, "negro") + R(x + 14, 37, 2, 1, "negro") + R(x + 12, 39, 6, 1, "negro");
      for (let k = 0; k < 3; k++) s += R(x + 12 + k * 2, 40, 1, 1, "crema");
      return s + R(x + 11, 42, 8, 3, "anil");
    } },
    comunicacion: { w: 32, frente: (x) => {
      let s = "";
      for (let k = 0; k < 3; k++) s += R(x + 4, 24 + k * 8, 12, 8, "traje") + R(x + 7, 26 + k * 8, 6, 4, "gris") + R(x + 9, 27 + k * 8, 2, 2, "negro");
      s += G("calle-alt", R(x + 3, 22, 2, 2, "salsa") + R(x + 15, 22, 2, 2, "anil")) + G("calle-alt-b", R(x + 3, 22, 2, 2, "comal") + R(x + 15, 22, 2, 2, "rosa"));
      return s + persona(x + 22, { ropa: "anil", gorra: "salsa" }) + globo(x + 18, 10, ["¡Saludos!"]);
    } },
    reproducibilidad: { w: 26, frente: (x) => {
      let s = persona(x + 4, { ropa: "morado-claro", falda: "anil-gris", pelo: "crema-suave", rebozo: "cafe" });
      return s + R(x + 14, 43, 8, 4, "piedra-oscura") + R(x + 15, 47, 1, 1, "piedra-oscura") + R(x + 20, 47, 1, 1, "piedra-oscura") + R(x + 15, 42, 6, 1, "salsa") + R(x + 17, 38, 2, 4, "piedra");
    } },
    "mini-proyecto": { w: 40, frente: (x) => {
      let s = R(x, 18, 40, 1, "crema-suave");
      for (let k = 0; k < 10; k++) s += R(x + 1 + k * 4, 19, 3, 3, ["rosa", "anil", "comal", "salsa-clara", "oro"][k % 5]);
      for (let k = 0; k < 2; k++) s += R(x + k * 21, 34, 18, 2, k ? "anil" : "salsa") + R(x + 1 + k * 21, 36, 1, 12, "gris") + R(x + 16 + k * 21, 36, 1, 12, "gris") + R(x + k * 21, 42, 18, 2, "madera-clara");
      return s + letrero(x + 20, 25, "KERMÉS", "crema");
    } },
  };
  // Nivel 12 · Ingeniería de productos de datos
  E[12] = {
    "notebook-proyecto": { w: 32, frente: (x) => {
      let s = local(x, 32, "salsa-clara", "TIENDITA", { sinVentana: true });
      s += R(x + 9, 35, 1, 1, "gris") + R(x + 6, 36, 8, 10, "papel");
      for (let k = 0; k < 4; k++) s += R(x + 7, 38 + k * 2, 6, 1, "papel-sombra");
      return s;
    } },
    "codigo-contratos": { w: 40, frente: (x) => {
      let s = R(x, 28, 34, 4, "madera") + R(x + 2, 26, 28, 2, "manila");
      ["salsa", "comal", "anil", "rosa", "oro"].forEach((c, k) => { s += R(x + 1 + k * 6, 32, 5, 9, c) + R(x + 2 + k * 6, 33, 3, 3, "ventana-noche"); });
      s += R(x + 31, 32, 9, 9, "anil-gris") + R(x + 33, 33, 5, 3, "vidrio") + R(x, 41, 40, 3, "madera") + R(x + 4, 44, 5, 4, "negro") + R(x + 30, 44, 5, 4, "negro");
      return s;
    } },
    testing: { w: 30, frente: (x) => {
      let s = persona(x + 12, { ropa: "traje", sombrero: "traje" }) + R(x + 3, 40, 8, 5, "anil") + R(x + 4, 41, 2, 2, "crema-suave") + R(x + 8, 41, 2, 2, "gris") + R(x + 5, 45, 1, 2, "salsa") + R(x + 8, 45, 1, 2, "negro");
      return s + globo(x + 15, 15, ["¿Toques,", "joven?"]);
    } },
    "apis-servicio": { w: 30, frente: (x) => persona(x + 12, { ropa: "blanco", falda: "traje", mandil: "salsa-clara", trenza: true }) + R(x + 19, 40, 3, 4, "papel") + globo(x + 15, 15, ["¡Dos de", "pastor!"]) },
    empaquetado: { w: 32, frente: (x) => {
      let s = R(x + 3, 26, 1, 21, "gris") + R(x + 3, 46, 13, 1, "gris") + R(x + 5, 46, 3, 2, "negro") + R(x + 12, 46, 3, 2, "negro");
      [[38, "manila"], [31, "madera-clara"], [24, "manila"]].forEach(([y, c]) => { s += R(x + 5, y, 11, 7, c) + R(x + 5, y + 3, 11, 1, "papel-sombra"); });
      return s + persona(x + 20, { ropa: "salsa", gorra: "traje" }) + globo(x + 18, 11, ["¡Ahí va", "el golpe!"]);
    } },
    "integracion-entrega": { w: 40, frente: (x) => {
      let s = R(x, 31, 34, 14, "crema-suave") + R(x, 38, 34, 2, "anil");
      for (let k = 0; k < 4; k++) s += R(x + 2 + k * 7, 32, 5, 5, "vidrio");
      s += R(x + 30, 32, 4, 5, "vidrio") + R(x + 3, 45, 5, 3, "negro") + R(x + 25, 45, 5, 3, "negro") + letrero(x + 15, 24, "RUTA 4", "crema");
      return s + globo(x + 36, 16, ["¡Súbale!"]);
    } },
    "operabilidad-minima": { w: 28, frente: (x) => {
      let s = R(x + 13, 14, 2, 34, "madera") + R(x + 8, 18, 12, 1, "madera") + R(x + 8, 28, 12, 1, "madera");
      s += G("calle-alt", R(x + 6, 15, 2, 2, "comal") + R(x + 20, 26, 2, 2, "rosa") + R(x + 12, 6, 2, 2, "comal-claro") + R(x + 4, 9, 2, 2, "salsa-clara"));
      s += G("calle-alt-b", R(x + 20, 15, 2, 2, "comal-claro") + R(x + 6, 26, 2, 2, "anil") + R(x + 16, 8, 2, 2, "rosa") + R(x + 22, 10, 2, 2, "comal"));
      return s + R(x + 6, 17, 4, 4, "oro") + R(x + 18, 27, 4, 4, "oro");
    } },
  };
  // Nivel 13 · Ingeniería de sistemas de IA
  E[13] = {
    "modelo-sistema": { w: 40, frente: (x) => {
      let s = R(x, 48, 40, 5, "anil-gris") + R(x + 2, 42, 36, 6, "salsa") + R(x + 2, 44, 36, 1, "comal");
      s += R(x + 4, 30, 2, 12, "rosa") + R(x + 34, 30, 2, 12, "rosa") + R(x + 4, 28, 32, 4, "rosa");
      for (let k = 0; k < 6; k++) s += R(x + 6 + k * 5, 28, 2, 2, ["comal", "oro", "salsa-clara"][k % 3]);
      return s + letrero(x + 20, 32, "LUPITA", "crema");
    } },
    "contexto-conocimiento": { w: 30, cielo: (x) => R(x + 12, 14, 6, 6, "crema-suave") + R(x + 10, 20, 10, 12, "crema-suave") + R(x + 8, 32, 14, 4, "crema-suave") + R(x + 13, 16, 1, 1, "sombra") + R(x + 16, 16, 1, 1, "sombra"),
      frente: (x) => globo(x + 15, 4, ["¡Ay, mis", "hijos!"]) },
    "tools-skills": { w: 32, frente: (x) => {
      let s = R(x + 2, 43, 5, 5, "negro") + R(x + 18, 43, 5, 5, "negro") + R(x + 4, 40, 17, 2, "salsa") + R(x + 9, 34, 6, 6, "piedra") + R(x + 11, 36, 2, 2, "gris");
      return s + persona(x + 24, { ropa: "anil-gris", gorra: "traje" });
    } },
    "loops-estado": { w: 50, frente: (x) => {
      const ola = (arriba) => (a, b) => R(a, b, 12, 7, "comal") + R(a, b + 5, 12, 2, "anil") + [0, 3, 6, 9].map((d, k) => R(a + d, b + ((k % 2) === (arriba ? 0 : 1) ? 1 : 3), 2, 2, "piel")).join("");
      let s = tele(x, ola(true), ola(false), "¡GOOOL!");
      s += nino(x + 38, "salsa") + G("calle-alt", R(x + 44, 45, 3, 3, "rosa")) + G("calle-alt-b", R(x + 44, 45, 3, 3, "comal"));
      return s;
    } },
    "harness-entorno": { w: 30, frente: (x) => {
      let s = persona(x + 18, { ropa: "traje", pierna: "traje", sombrero: "manila", botones: "oro" });
      return s + R(x + 2, 36, 12, 1, "manila") + R(x + 2, 44, 12, 1, "manila") + R(x + 2, 36, 1, 9, "manila") + R(x + 13, 36, 1, 9, "manila") + R(x + 14, 40, 4, 1, "manila");
    } },
    "interoperabilidad-delegacion": { w: 30, frente: (x) => {
      let s = persona(x + 2, { ropa: "anil", pelo: "negro" }) + persona(x + 22, { ropa: "salsa-clara", trenza: true });
      return s + R(x + 12, 40, 3, 3, "cafe") + R(x + 13, 38, 1, 2, "gris") + R(x + 16, 39, 2, 6, "gris");
    } },
  };
  // Nivel 14 · Operación y monitoreo responsable
  E[14] = {
    "readiness-operativo": { w: 36, frente: (x) => {
      let s = casa(x, 36, "pared") + R(x + 4, 30, 8, 6, "ventana") + R(x + 22, 30, 8, 6, "vacio");
      for (let k = 0; k < 3; k++) s += R(x + 2 + k * 12, 17, 9, 7, "negro") + R(x + 3 + k * 12, 16, 7, 1, "traje");
      return s;
    } },
    monitoreo: { w: 24, frente: (x) => {
      let s = R(x + 11, 12, 2, 36, "gris") + R(x + 4, 14, 7, 4, "crema-suave") + R(x + 13, 14, 7, 4, "crema-suave") + R(x + 3, 13, 2, 6, "piedra") + R(x + 19, 13, 2, 6, "piedra");
      return s + R(x + 9, 20, 6, 3, "piedra-oscura");
    } },
    incidentes: { w: 36, frente: (x) => {
      let s = persona(x + 4, { ropa: "cafe", pierna: "cafe", gorra: "cafe", botones: "oro" }) + R(x + 11, 37, 2, 1, "gris");
      s += R(x + 16, 38, 20, 6, "anil") + R(x + 19, 34, 12, 4, "vidrio") + R(x + 18, 44, 4, 4, "negro") + R(x + 30, 44, 4, 4, "negro");
      return s + G("calle-alt", T(x + 8, 30, "¡FIU!", "crema"));
    } },
    "entrega-responsable": SENORA_SE_ACABARON,
  };

  window.TADS_CALLE_FONDOS = {
    arranque: { 1: [CANACA, SENORA_TACOS] },
    temas: E,
  };
})();
