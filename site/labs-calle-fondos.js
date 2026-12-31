// Fondos de la Calle del puesto: escenas 8 bits de la cultura mexicana y latina que se ven detrás de Paco.
// Plan elegido por el autor el 29 dic 2026: hasta cuatro escenas por nivel, cada una en el tramo de su tema, Canaca
// y la señora de los tacos de canasta al arranque del Nivel 1, y la señora de nuevo al cierre del Nivel 14. Sin personas reales ni marcas: el autor
// pidió quitar lo que pudiera dar problemas de derechos; los personajes son genéricos y los letreros, propios.
// La calle (labs-calle.js) lee window.TADS_CALLE_FONDOS. Cada escena es { w, cielo?, frente }: w es el ancho que
// ocupa en unidades del mundo (60 de alto), cielo se dibuja detrás de los edificios y frente encima de ellos.
// En la portada del nivel va cada escena en el tramo de su tema; en un laboratorio, solo la de su tema (si tiene),
// antes del primer farol.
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
  // Escala (ajuste del autor, 29 dic 2026): una persona mide 14 de alto, como Paco (16). Un local o una casa mide
  // 34 (de y = 14 a 48), un carro 13 de alto y unos 32 de largo, una camioneta o una combi unos 20 de alto.
  // Local con letrero, ventana encendida y puerta. Va delante de los edificios.
  function local(x, w, pared, texto, o = {}) {
    let s = R(x, 14, w, 34, pared) + R(x, 14, w, 1, "sombra");
    s += letrero(x + w / 2, 17, texto, o.fondo || "papel", o.tinta || "tinta");
    if (o.toldo) for (let k = 0; k < w; k += 4) s += R(x + k, 29, 2, 2, o.toldo) + R(x + k + 2, 29, 2, 2, "crema");
    if (!o.sinVentana) s += R(x + 3, 33, w - 14, 9, "ventana");
    s += R(x + w - 9, 32, 6, 16, "cafe-oscuro");
    return s;
  }
  // Ventana con tele: la familia de espaldas en el sillón y la pantalla en loop de dos cuadros.
  function tele(x, a, b, rotulo) {
    const w = 38;
    let s = R(x, 14, w, 34, "ladrillo") + R(x, 14, w, 1, "sombra") + R(x + 4, 19, w - 8, 17, "ventana-noche");
    s += R(x + 12, 20, 14, 9, "gris") + R(x + 13, 21, 12, 7, "vidrio");
    s += G("calle-alt", a(x + 13, 21)) + G("calle-alt-b", b(x + 13, 21));
    s += R(x + 7, 32, 24, 4, "rosa-oscuro") + R(x + 11, 29, 3, 3, "negro") + R(x + 18, 28, 3, 4, "negro") + R(x + 24, 30, 3, 2, "negro");
    s += letrero(x + w / 2, 39, rotulo, "crema");
    return s;
  }
  const casa = (x, w, pared) => R(x, 14, w, 34, pared) + R(x, 14, w, 1, "sombra");
  // Llanta de 4 x 4.
  const llanta = (x) => R(x, 44, 4, 4, "negro") + R(x + 1, 45, 2, 2, "gris");

  // ---------- arranque del Nivel 1 ----------
  const CANACA = {
    w: 34,
    frente: (x) => {
      let s = casa(x, 34, "pared") + letrero(x + 17, 17, "CANACA", "crema");
      s += R(x + 4, 28, 10, 8, "ventana") + R(x + 5, 29, 3, 3, "comal-claro") + R(x + 4, 31, 10, 1, "gris");
      return s + R(x + 24, 32, 6, 16, "cafe-oscuro") + R(x + 28, 40, 1, 1, "oro");
    },
  };
  const senora = (x) => persona(x, { ropa: "rosa", falda: "anil-gris", mandil: "blanco", rebozo: "anil", trenza: true });
  const SENORA_TACOS = {
    w: 30,
    frente: (x) => {
      let s = senora(x + 14) + R(x + 3, 40, 10, 6, "madera") + R(x + 3, 46, 10, 2, "madera-clara");
      for (let k = 0; k < 10; k += 2) s += R(x + 3 + k, 39, 1, 2, "salsa") + R(x + 4 + k, 39, 1, 2, "blanco");
      return s + G("calle-alt", globo(x + 17, 18, ["¡Tacos de", "canasta!"])) + G("calle-alt-b", globo(x + 17, 23, ["¡Tacooos!"]));
    },
  };
  const SENORA_SE_ACABARON = {
    w: 30,
    frente: (x) => senora(x + 14) + R(x + 3, 44, 10, 4, "madera") + R(x + 3, 47, 10, 1, "madera-clara") + globo(x + 17, 18, ["¡Ya se", "acabaron!"]),
  };

  // ---------- escenas por tema ----------
  // Máximo 4 escenas por nivel, contando las del arranque (pedido del autor, 29 dic 2026). Un tema sin escena
  // deja su tramo con los edificios de siempre.
  const E = {};
  // Nivel 1 · Fundamentos: Canaca y la señora al arranque, más dos.
  E[1] = {
    alfabetizacion: { w: 26, frente: (x) => {
      let s = R(x, 22, 24, 26, "anil-gris") + R(x - 1, 20, 26, 3, "salsa");
      const c = ["rosa", "comal", "vidrio", "crema", "salsa-clara", "oro"];
      for (let k = 0; k < 6; k++) s += R(x + 2 + (k % 3) * 7, 25 + Math.floor(k / 3) * 9, 6, 8, c[k]);
      return s + R(x + 2, 43, 20, 5, "anil");
    } },
    "calidad-datos": { w: 40, frente: (x) => {
      let s = R(x, 32, 26, 12, "anil-gris") + R(x + 26, 28, 12, 16, "anil") + R(x + 28, 30, 8, 6, "vidrio");
      s += R(x + 1, 27, 22, 5, "crema") + R(x + 2, 29, 20, 1, "crema-suave") + R(x + 14, 22, 8, 5, "blanco");
      return s + llanta(x + 4) + llanta(x + 29) + globo(x + 19, 10, ["¡Fierro", "viejo!"]);
    } },
  };
  // Nivel 2 · Descripción y visualización
  E[2] = {
    "resumen-numerico": { w: 30, frente: (x) => {
      let s = R(x, 41, 14, 7, "madera") + R(x, 41, 14, 1, "madera-clara") + R(x + 3, 34, 8, 7, "crema") + R(x + 6, 36, 1, 3, "salsa") + R(x + 2, 41, 10, 1, "gris");
      return s + persona(x + 20, { ropa: "salsa", falda: "anil-gris", mandil: "blanco" }) + globo(x + 16, 16, ["¡Kilo de", "a kilo!"]);
    } },
    distribuciones: { w: 30, frente: (x) => {
      let s = R(x, 41, 30, 7, "madera") + R(x, 41, 30, 1, "madera-clara");
      [2, 4, 5, 3, 1].forEach((h, k) => { for (let j = 0; j < h; j++) s += R(x + 2 + k * 6, 39 - j * 2, 5, 2, k % 2 ? "comal" : "naranja"); });
      return s;
    } },
    "comparacion-visual": { w: 30, frente: (x) => {
      let s = casa(x, 30, "morado-claro") + letrero(x + 15, 17, "MODAS", "crema") + R(x + 5, 26, 20, 22, "ventana-noche");
      s += G("calle-alt", R(x + 12, 28, 6, 5, "anil") + R(x + 11, 33, 8, 12, "anil") + R(x + 11, 33, 8, 1, "negro") + R(x + 11, 38, 8, 1, "negro"));
      return s + G("calle-alt-b", R(x + 12, 28, 6, 5, "blanco") + R(x + 11, 33, 8, 12, "blanco") + R(x + 11, 33, 8, 1, "oro") + R(x + 11, 38, 8, 1, "oro"));
    } },
    "valores-atipicos": { w: 16, frente: (x) => persona(x + 5, { ropa: "anil", mascara: "salsa", pierna: "anil" }) + R(x + 11, 38, 2, 8, "salsa") },
  };
  // Nivel 3 · Probabilidad e inferencia
  E[3] = {
    "probabilidad-basica": { w: 30, frente: (x) => {
      let s = R(x, 41, 18, 2, "madera-clara") + R(x + 2, 43, 2, 5, "madera") + R(x + 14, 43, 2, 5, "madera");
      for (let k = 0; k < 3; k++) s += R(x + 2 + k * 5, 37, 4, 4, "papel") + R(x + 3 + k * 5, 38, 2, 2, ["salsa", "anil", "comal"][k]);
      return s + persona(x + 22, { ropa: "comal", sombrero: "manila" }) + globo(x + 18, 16, ["¡Lotería!"]);
    } },
    muestreo: { w: 26, frente: (x) => {
      let s = R(x, 41, 14, 7, "madera") + R(x + 1, 38, 5, 3, "comal") + R(x + 7, 38, 5, 3, "naranja");
      return s + persona(x + 18, { ropa: "anil", falda: "salsa", mandil: "blanco", trenza: true }) + R(x + 14, 40, 4, 1, "gris");
    } },
    incertidumbre: { w: 40, frente: (x) => {
      let s = R(x, 32, 28, 12, "crema-suave") + R(x + 28, 28, 12, 16, "crema") + R(x + 30, 30, 8, 6, "vidrio");
      for (let k = 0; k < 4; k++) s += R(x + 2 + k * 7, 24, 5, 8, "gris") + R(x + 3 + k * 7, 23, 3, 1, "piedra");
      return s + llanta(x + 4) + llanta(x + 31) + globo(x + 20, 10, ["¡El gaaas!"]);
    } },
    "pruebas-hipotesis": { w: 30, frente: (x) => {
      let s = R(x, 18, 30, 3, "salsa") + R(x, 21, 2, 27, "madera") + R(x + 28, 21, 2, 27, "madera") + R(x + 2, 40, 26, 8, "madera-clara");
      for (let k = 0; k < 4; k++) s += R(x + 5 + k * 6, 35, 2, 5, "vidrio");
      return s + letrero(x + 15, 23, "3x$10", "crema");
    } },
  };
  // Nivel 4 · Relaciones y contexto
  E[4] = {
    "relacion-visual": { w: 36, frente: (x) => {
      let s = R(x, 14, 1, 16, "gris") + R(x + 35, 14, 1, 16, "gris") + R(x, 16, 36, 1, "crema-suave");
      [["salsa", 5, 6], ["anil", 4, 8], ["comal", 5, 5], ["rosa", 4, 7]].forEach(([c, w, h], k) => { s += R(x + 4 + k * 8, 17, w, h, c); });
      return s;
    } },
    correlacion: { w: 28, frente: (x) => {
      let s = R(x, 38, 14, 7, "madera") + llanta(x + 1) + llanta(x + 9) + R(x + 10, 30, 3, 8, "gris");
      s += G("calle-alt", R(x + 10, 26, 3, 3, "crema-suave")) + G("calle-alt-b", R(x + 12, 23, 3, 3, "crema-suave"));
      return s + persona(x + 18, { ropa: "cafe", gorra: "traje" }) + globo(x + 15, 12, ["¡Fiiiiu!"]);
    } },
    confusion: { w: 26, frente: (x) => {
      let s = R(x, 41, 14, 2, "madera-clara") + R(x + 2, 43, 2, 5, "madera") + R(x + 10, 43, 2, 5, "madera");
      for (let k = 0; k < 3; k++) s += R(x + 2 + k * 4, 37, 3, 4, ["vidrio", "rosa", "comal"][k]);
      return s + persona(x + 18, { ropa: "salsa", pelo: "negro" });
    } },
    "tablas-cruzadas": { w: 34, frente: (x) => {
      let s = persona(x + 1, { ropa: "anil", gorra: "salsa" }) + persona(x + 27, { ropa: "comal", sombrero: "manila" });
      s += R(x + 9, 41, 16, 2, "madera-clara") + R(x + 11, 43, 2, 5, "madera") + R(x + 21, 43, 2, 5, "madera");
      for (let k = 0; k < 3; k++) s += R(x + 11 + k * 4, 39, 3, 2, "crema") + R(x + 12 + k * 4, 39, 1, 1, "negro");
      return s;
    } },
  };
  // Nivel 5 · Sistemas de datos modernos y SQL: cuatro de siete temas.
  E[5] = {
    "sql-preguntas": { w: 34, frente: (x) => {
      let s = local(x, 34, "anil-gris", "CIBER", { sinVentana: true }) + R(x + 3, 30, 20, 10, "ventana-noche");
      for (let k = 0; k < 2; k++) s += R(x + 4 + k * 10, 32, 8, 6, "gris") + R(x + 5 + k * 10, 33, 6, 4, "vidrio");
      return s;
    } },
    "relaciones-joins": { w: 28, frente: (x) => {
      let s = R(x + 2, 38, 9, 9, "gris") + R(x + 1, 37, 11, 2, "piedra") + R(x + 2, 47, 9, 1, "negro");
      s += G("calle-alt", R(x + 4, 33, 3, 3, "crema-suave")) + G("calle-alt-b", R(x + 6, 30, 3, 3, "crema-suave"));
      return s + persona(x + 17, { ropa: "anil", falda: "traje", mandil: "crema", trenza: true }) + globo(x + 16, 14, ["¡Tamales!"]);
    } },
    "sql-analitico": { w: 18, cielo: (x) => {
      let s = R(x + 2, 8, 14, 40, "piedra") + R(x + 1, 6, 16, 2, "piedra-oscura") + R(x + 6, 1, 6, 5, "piedra-oscura");
      s += R(x + 5, 11, 8, 8, "crema") + R(x + 8, 12, 1, 4, "negro") + R(x + 8, 15, 3, 1, "negro");
      return s + R(x + 6, 22, 6, 6, "vacio") + R(x + 7, 23, 4, 4, "oro");
    }, frente: () => "" },
    "calidad-procedencia": { w: 28, frente: (x) => {
      let s = R(x + 2, 26, 1, 21, "gris") + R(x + 2, 46, 13, 1, "gris") + R(x + 4, 45, 3, 3, "negro") + R(x + 11, 45, 3, 3, "negro");
      s += R(x + 4, 37, 11, 8, "madera-clara") + R(x + 4, 40, 11, 1, "madera") + R(x + 4, 28, 11, 8, "madera-clara") + R(x + 4, 31, 11, 1, "madera");
      return s + persona(x + 19, { ropa: "anil-gris", gorra: "traje" });
    } },
  };
  // Nivel 6 · Modelado supervisado: cuatro de cinco temas.
  E[6] = {
    "regresion-lineal": { w: 44, cielo: (x) => {
      let s = "";
      for (let k = 0; k < 7; k++) s += R(x + k * 3, 48 - (k + 1) * 5, 44 - k * 6, 5, k % 2 ? "morado-claro" : "pared");
      return s + R(x + 20, 10, 4, 3, "morado-claro");
    }, frente: () => "" },
    "regresion-multiple": { w: 34, frente: (x) => {
      let s = local(x, 34, "comal", "TORTAS", { sinVentana: true }) + R(x + 3, 28, 20, 13, "ventana");
      return s + R(x + 6, 31, 14, 3, "manila") + R(x + 6, 34, 14, 1, "salsa") + R(x + 6, 35, 14, 1, "suadero") + R(x + 6, 36, 14, 1, "rosa") + R(x + 6, 37, 14, 2, "manila");
    } },
    "modelos-interpretables": { w: 26, frente: (x) => {
      let s = R(x + 2, 35, 10, 9, "madera") + R(x + 3, 36, 8, 3, "oro") + R(x + 6, 44, 2, 4, "madera") + R(x + 12, 37, 3, 1, "gris") + R(x + 14, 35, 1, 3, "gris");
      return s + persona(x + 18, { ropa: "cafe", pierna: "cafe", gorra: "cafe", botones: "oro" });
    } },
    "preparacion-variables": { w: 28, frente: (x) => {
      let s = R(x, 37, 16, 7, "crema") + R(x, 36, 16, 1, "salsa") + llanta(x + 1) + llanta(x + 11);
      for (let k = 0; k < 3; k++) s += R(x + 3 + k * 5, 30, 1, 6, "madera-clara") + R(x + 2 + k * 5, 27, 3, 3, "comal") + R(x + 2 + k * 5, 27, 3, 1, "salsa");
      return s + persona(x + 20, { ropa: "salsa-clara", gorra: "anil" });
    } },
  };
  // Nivel 7 · Evaluación de modelos: cuatro de seis temas.
  E[7] = {
    "particion-datos": { w: 34, frente: (x) => {
      let s = local(x, 34, "arena", "PAN", { toldo: "rosa", sinVentana: true }) + R(x + 3, 33, 20, 9, "ventana");
      return s + R(x + 6, 35, 14, 5, "comal") + R(x + 6, 35, 14, 1, "salsa") + R(x + 12, 35, 1, 5, "crema");
    } },
    "matriz-confusion": { w: 30, frente: (x) => {
      let s = casa(x, 30, "pared") + R(x + 3, 18, 24, 22, "papel") + T(x + 15, 24, "LUCHA");
      s += R(x + 5, 28, 8, 9, "anil") + R(x + 6, 30, 2, 2, "crema") + R(x + 10, 30, 2, 2, "crema");
      return s + R(x + 17, 28, 8, 9, "salsa") + R(x + 18, 30, 2, 2, "negro") + R(x + 22, 30, 2, 2, "negro");
    } },
    "curvas-calibracion": { w: 30, cielo: (x) => {
      let s = R(x + 14, 4, 2, 44, "madera") + R(x + 11, 4, 8, 2, "madera-clara");
      [[4, 14], [22, 18], [7, 24], [23, 28]].forEach(([dx, y], k) => { s += R(x + dx, y, 3, 4, ["salsa", "anil", "comal", "rosa"][k]) + R(x + dx, y - 2, 3, 2, "piel"); });
      return s;
    }, frente: () => "" },
    generalizacion: { w: 30, frente: (x) => {
      let s = "";
      for (let k = 0; k < 3; k++) s += persona(x + 2 + k * 10, { ropa: "traje", pierna: "traje", sombrero: "traje", botones: "oro" });
      return s;
    } },
  };
  // Nivel 8 · Aprendizaje no supervisado
  E[8] = {
    clustering: { w: 34, frente: (x) => {
      let s = "";
      [["salsa", "naranja"], ["anil", "blanco"]].forEach(([a, b], k) => {
        const p = x + k * 18;
        s += R(p, 28, 16, 3, "rosa") + R(p + 1, 31, 1, 17, "gris") + R(p + 14, 31, 1, 17, "gris") + R(p, 41, 16, 2, "madera-clara");
        for (let j = 0; j < 3; j++) s += R(p + 2 + j * 4, 38, 3, 3, j % 2 ? b : a);
      });
      return s;
    } },
    "reduccion-dimensional": { w: 26, frente: (x) => {
      let s = R(x + 4, 36, 14, 8, "anil") + R(x + 4, 38, 14, 2, "comal") + R(x + 4, 42, 14, 1, "rosa") + R(x + 16, 31, 7, 6, "rosa") + R(x + 21, 33, 3, 2, "comal") + R(x + 18, 32, 1, 1, "negro");
      return s + R(x + 5, 44, 2, 4, "salsa") + R(x + 14, 44, 2, 4, "salsa") + R(x, 33, 5, 3, "salsa-clara") + R(x + 6, 32, 8, 4, "oro");
    } },
    "deteccion-anomalias": { w: 38, frente: (x) => {
      const pantalla = (q) => (a, b) => R(a, b, 12, 7, "noche") + R(a + 3, b + 2 + q, 5, 4, "sombra") + R(a + 4, b + 3 + q, 1, 1, "salsa") + R(a + 6, b + 3 + q, 1, 1, "salsa");
      return tele(x, pantalla(0), pantalla(1), "NOTICIAS");
    } },
  };
  // Nivel 9 · Datos temporales y experimentación
  E[9] = {
    "series-tiempo": { w: 40, cielo: (x) => {
      let s = R(x, 32, 40, 16, "pared") + R(x + 5, 26, 30, 6, "pared") + R(x + 11, 21, 18, 5, "pared") + R(x + 13, 20, 14, 2, "crema-suave");
      return s + G("calle-alt", R(x + 17, 15, 6, 4, "crema-suave")) + G("calle-alt-b", R(x + 19, 10, 6, 5, "crema-suave"));
    }, frente: () => "" },
    "validacion-temporal": { w: 34, frente: (x) => {
      let s = casa(x, 34, "morado-claro") + R(x + 4, 20, 26, 18, "ventana-noche") + R(x + 6, 32, 22, 2, "salsa");
      s += R(x + 10, 26, 5, 6, "papel") + R(x + 19, 26, 5, 6, "papel");
      for (let k = 0; k < 5; k++) s += R(x + 7 + k * 4, 34, 3, 2, k % 2 ? "comal" : "naranja");
      return s + R(x + 7, 28, 1, 4, "crema") + R(x + 7, 27, 1, 1, "comal-claro") + R(x + 26, 28, 1, 4, "crema") + R(x + 26, 27, 1, 1, "comal-claro");
    } },
    "ab-testing": { w: 54, frente: (x) => {
      let s = local(x, 26, "salsa-clara", "FONDA", { sinVentana: true }) + R(x + 3, 30, 12, 9, "negro") + T(x + 9, 37, "$75", "crema");
      return s + local(x + 28, 26, "anil-gris", "FONDA", { sinVentana: true }) + R(x + 31, 30, 12, 9, "negro") + T(x + 37, 37, "$80", "crema");
    } },
    experimentacion: { w: 30, frente: (x) => {
      let s = R(x, 14, 30, 1, "crema-suave") + R(x + 14, 15, 1, 5, "crema-suave") + R(x + 11, 20, 8, 8, "rosa");
      [[9, 22], [19, 22], [13, 17], [13, 28]].forEach(([dx, y], k) => { s += R(x + dx, y, 2, 2, ["comal", "anil", "salsa", "oro"][k]); });
      return s + nino(x + 12, "anil", { venda: "crema" }) + R(x + 17, 32, 1, 10, "madera");
    } },
  };
  // Nivel 11 · Análisis responsable y reproducible
  E[11] = {
    "etica-sesgo": { w: 30, frente: (x) => {
      let s = casa(x, 30, "pared") + R(x + 3, 18, 24, 28, "cafe");
      s += R(x + 5, 22, 20, 3, "traje") + R(x + 9, 19, 12, 3, "traje") + R(x + 6, 20, 2, 3, "rosa") + R(x + 21, 19, 3, 3, "anil");
      s += R(x + 10, 25, 10, 9, "crema") + R(x + 11, 27, 3, 3, "negro") + R(x + 16, 27, 3, 3, "negro") + R(x + 14, 30, 2, 1, "negro") + R(x + 12, 32, 6, 1, "negro");
      return s + R(x + 11, 35, 8, 8, "anil");
    } },
    comunicacion: { w: 30, frente: (x) => {
      let s = "";
      for (let k = 0; k < 3; k++) s += R(x + 2, 24 + k * 8, 12, 8, "traje") + R(x + 5, 26 + k * 8, 6, 4, "gris") + R(x + 7, 27 + k * 8, 2, 2, "negro");
      return s + persona(x + 20, { ropa: "anil", gorra: "salsa" }) + globo(x + 15, 11, ["¡Saludos!"]);
    } },
    reproducibilidad: { w: 24, frente: (x) => persona(x + 3, { ropa: "morado-claro", falda: "anil-gris", pelo: "crema-suave", rebozo: "cafe" })
      + R(x + 13, 43, 8, 4, "piedra-oscura") + R(x + 14, 47, 1, 1, "piedra-oscura") + R(x + 19, 47, 1, 1, "piedra-oscura") + R(x + 14, 42, 6, 1, "salsa") },
    "mini-proyecto": { w: 38, frente: (x) => {
      let s = R(x, 14, 38, 1, "crema-suave");
      for (let k = 0; k < 9; k++) s += R(x + 2 + k * 4, 15, 3, 3, ["rosa", "anil", "comal"][k % 3]);
      for (let k = 0; k < 2; k++) s += R(x + k * 20, 28, 18, 3, k ? "anil" : "salsa") + R(x + 1 + k * 20, 31, 1, 17, "gris") + R(x + 16 + k * 20, 31, 1, 17, "gris") + R(x + k * 20, 41, 18, 2, "madera-clara");
      return s + letrero(x + 19, 20, "KERMÉS", "crema");
    } },
  };
  // Nivel 12 · Ingeniería de productos de datos: cuatro de siete temas.
  E[12] = {
    "apis-servicio": { w: 26, frente: (x) => persona(x + 10, { ropa: "blanco", falda: "traje", mandil: "salsa-clara", trenza: true }) + R(x + 17, 40, 3, 4, "papel") + globo(x + 13, 16, ["¡Dos de", "pastor!"]) },
    empaquetado: { w: 28, frente: (x) => {
      let s = R(x + 3, 24, 1, 23, "gris") + R(x + 3, 46, 13, 1, "gris") + R(x + 5, 45, 3, 3, "negro") + R(x + 12, 45, 3, 3, "negro");
      [[38, "manila"], [30, "madera-clara"]].forEach(([y, c]) => { s += R(x + 5, y, 11, 8, c) + R(x + 5, y + 3, 11, 1, "papel-sombra"); });
      return s + persona(x + 20, { ropa: "salsa", gorra: "traje" });
    } },
    "integracion-entrega": { w: 44, frente: (x) => {
      let s = R(x, 26, 42, 18, "crema-suave") + R(x, 36, 42, 2, "anil") + R(x + 1, 25, 40, 1, "crema");
      for (let k = 0; k < 4; k++) s += R(x + 3 + k * 8, 28, 6, 6, "vidrio");
      s += R(x + 36, 28, 5, 7, "vidrio") + llanta(x + 5) + llanta(x + 32);
      return s + letrero(x + 21, 18, "RUTA 4", "crema") + globo(x + 36, 7, ["¡Súbale!"]);
    } },
    "operabilidad-minima": { w: 28, frente: (x) => {
      let s = R(x + 13, 14, 2, 34, "madera") + R(x + 8, 18, 12, 1, "madera") + R(x + 8, 28, 12, 1, "madera");
      s += G("calle-alt", R(x + 6, 15, 2, 2, "comal") + R(x + 20, 26, 2, 2, "rosa") + R(x + 12, 6, 2, 2, "comal-claro"));
      s += G("calle-alt-b", R(x + 20, 15, 2, 2, "comal-claro") + R(x + 6, 26, 2, 2, "anil") + R(x + 16, 8, 2, 2, "rosa"));
      return s + R(x + 6, 17, 4, 4, "oro") + R(x + 18, 27, 4, 4, "oro");
    } },
  };
  // Nivel 13 · Ingeniería de sistemas de IA: cuatro de seis temas.
  E[13] = {
    "modelo-sistema": { w: 46, frente: (x) => {
      let s = R(x, 48, 46, 5, "anil-gris") + R(x + 2, 42, 42, 6, "salsa") + R(x + 2, 44, 42, 1, "comal");
      s += R(x + 5, 24, 2, 18, "rosa") + R(x + 39, 24, 2, 18, "rosa") + R(x + 5, 22, 36, 4, "rosa");
      for (let k = 0; k < 6; k++) s += R(x + 8 + k * 6, 22, 2, 2, ["comal", "oro", "salsa-clara"][k % 3]);
      return s + letrero(x + 23, 27, "LUPITA", "crema");
    } },
    "contexto-conocimiento": { w: 30, cielo: (x) => R(x + 12, 14, 6, 6, "crema-suave") + R(x + 10, 20, 10, 12, "crema-suave") + R(x + 8, 32, 14, 4, "crema-suave") + R(x + 13, 16, 1, 1, "sombra") + R(x + 16, 16, 1, 1, "sombra"),
      frente: (x) => globo(x + 15, 2, ["¡Ay, mis", "hijos!"]) },
    "loops-estado": { w: 38, frente: (x) => {
      const ola = (arriba) => (a, b) => R(a, b, 12, 7, "comal") + R(a, b + 5, 12, 2, "anil") + [0, 3, 6, 9].map((d, k) => R(a + d, b + ((k % 2) === (arriba ? 0 : 1) ? 1 : 3), 2, 2, "piel")).join("");
      return tele(x, ola(true), ola(false), "¡GOOOL!");
    } },
    "harness-entorno": { w: 30, frente: (x) => {
      let s = persona(x + 18, { ropa: "traje", pierna: "traje", sombrero: "manila", botones: "oro" });
      return s + R(x + 2, 36, 12, 1, "manila") + R(x + 2, 44, 12, 1, "manila") + R(x + 2, 36, 1, 9, "manila") + R(x + 13, 36, 1, 9, "manila") + R(x + 14, 40, 4, 1, "manila");
    } },
  };
  // Nivel 14 · Operación y monitoreo responsable
  E[14] = {
    "readiness-operativo": { w: 36, frente: (x) => {
      let s = casa(x, 36, "pared") + R(x + 5, 24, 9, 8, "ventana") + R(x + 22, 24, 9, 8, "vacio") + R(x + 14, 36, 7, 12, "cafe-oscuro");
      for (let k = 0; k < 3; k++) s += R(x + 2 + k * 12, 7, 9, 7, "negro") + R(x + 3 + k * 12, 6, 7, 1, "traje");
      return s;
    } },
    monitoreo: { w: 22, frente: (x) => R(x + 10, 10, 2, 38, "gris") + R(x + 3, 12, 7, 4, "crema-suave") + R(x + 12, 12, 7, 4, "crema-suave") + R(x + 8, 18, 6, 3, "piedra-oscura") },
    incidentes: { w: 46, frente: (x) => {
      let s = persona(x + 2, { ropa: "cafe", pierna: "cafe", gorra: "cafe", botones: "oro" });
      s += R(x + 12, 37, 32, 7, "anil") + R(x + 18, 32, 18, 5, "anil") + R(x + 20, 33, 6, 4, "vidrio") + R(x + 28, 33, 6, 4, "vidrio");
      return s + llanta(x + 15) + llanta(x + 37) + G("calle-alt", T(x + 6, 29, "¡FIU!", "crema"));
    } },
    "entrega-responsable": SENORA_SE_ACABARON,
  };

  // Cada escena lleva su id («nivel/tema», o «1/canaca» y «1/senora» al arranque) para que la calle jugable
  // (labs-calle-juego.js, 31 dic 2026) sepa qué personaje se toca y qué dice (labs-calle-dialogos.js).
  CANACA.id = "1/canaca";
  SENORA_TACOS.id = "1/senora";
  Object.keys(E).forEach((n) => Object.keys(E[n]).forEach((slug) => {
    E[n][slug] = Object.assign({}, E[n][slug], { id: `${n}/${slug}` });
  }));
  window.TADS_CALLE_FONDOS = {
    arranque: { 1: [CANACA, SENORA_TACOS] },
    temas: E,
  };
})();
