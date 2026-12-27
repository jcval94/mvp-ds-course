// Celebración final de cada lección (tablero l05, fase 3). Mismo archivo en todas las lecciones.
// Marco común: Mapa del nivel. Lo propio de cada tema: su lugar en la ventana, su protagonista y su detalle.
// Decisiones del autor (16 dic): medallas de tema, de nivel y «ojo fino» (todas las taquerías a la primera);
// los bits cuentan para el Top 5 solo la primera vez que se termina cada concepto, con tope de 100 por semana;
// bits locales mientras llega l06, leídos por una sola función (Celebracion.leerBits).
// Uso en la lección: <script src="celebracion.js" data-tema="N1·T1"></script> después de arcade.js.
// No toca la lógica de la lección: escucha los botones [data-terminar] y lee las taquerías ([data-mc$="2"]).
(() => {
  if (window.Celebracion) return;
  const SCRIPT = document.currentScript;
  const SVGNS = "http://www.w3.org/2000/svg";
  const T = (n) => `var(--tq-${n})`;
  const R = (x, y, w, h, f, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const E = { lin: (t) => t, sal: (t) => 1 - (1 - t) ** 2, ent: (t) => t * t, sua: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2) };
  const tx = (x, y, s, f, size = 4, ex = "") => `<text x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const txs = (x, y, s, f, size = 4, ex = "") => tx(x + 0.8, y + 0.8, s, T("sombra"), size, ex) + tx(x, y, s, f, size, ex);
  function pat(id, a, b, k) {
    let s = `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse">${a ? R(0, 0, 4, 4, a) : ""}`;
    B4.forEach((v, i) => { if (v < k) s += R(i % 4, i >> 2, 1, 1, b); });
    return s + "</pattern>";
  }
  function cielo(pre, a, b, y0, y1) {
    let defs = "", rects = ""; const n = 5, h = Math.ceil((y1 - y0) / n);
    for (let i = 0; i < n; i++) { defs += pat(`${pre}c${i}`, a, b, i * 3 + 1); rects += R(-4, y0 + i * h, 168, h, `url(#${pre}c${i})`); }
    return { defs, rects };
  }

  // =================== niveles y temas ===================
  // Para sumar un tema de las olas 2 a 4: una entrada en NIVELES (si el nivel es nuevo) y otra en TEMAS.
  const NIVELES = {
    1: { modulo: "Datos que mienten", temas: ["N1·T1", "N1·T2", "N1·T3", "N1·T4"], cielo: ["noche", "cielo-bajo"], lomas: "morado" },
    2: { modulo: "Ver para decidir", temas: ["N2·T1", "N2·T2", "N2·T3", "N2·T4"], cielo: ["cielo-bajo", "morado-claro"], lomas: "pared" },
  };
  const P = { // protagonistas (paleta --tq-*)
    censista: { saco: T("anil-gris"), luz: T("anil"), som: T("gris"), pant: T("traje"), pelo: T("cafe-oscuro") },
    monje: { saco: T("traje"), luz: T("gris"), som: T("tinta"), pant: T("traje"), pelo: T("cafe") },
    conductor: { saco: T("salsa"), luz: T("salsa-clara"), som: T("rosa-oscuro"), pant: T("tinta"), pelo: T("negro") },
    tendera: { saco: T("comal"), luz: T("comal-claro"), som: T("suadero"), pant: T("traje"), pelo: T("cafe-oscuro"), mandil: true },
    feriante: { saco: T("madera"), luz: T("madera-clara"), som: T("cafe"), pant: T("traje"), pelo: T("crema-suave"), sombrero: T("arena"), sombreroLuz: T("crema") },
    juez: { saco: T("morado-claro"), luz: T("rosa-oscuro"), som: T("morado"), pant: T("crema-suave"), pelo: T("negro") },
    marino: { saco: T("tinta"), luz: T("anil-gris"), som: T("sombra"), pant: T("crema-suave"), pelo: T("cafe"), sombrero: T("tinta"), sombreroLuz: T("oro") },
    plataforma: { saco: T("naranja"), luz: T("comal"), som: T("suadero"), pant: T("traje"), pelo: T("negro"), sombrero: T("comal"), sombreroLuz: T("comal-claro") },
  };
  const TEMAS = {
    "N1·T1": { nivel: 1, nombre: "Alfabetización de datos", lugar: "censo", rotulo: "CENSO 1888", prota: P.censista, sig: "Tipos de variables",
      msg: "Leíste cinco tablas antes de creerles. Ya sabes preguntar qué significa cada fila y cada columna." },
    "N1·T2": { nivel: 1, nombre: "Tipos de variables", lugar: "huerto", rotulo: "BRNO 1856", prota: P.monje, sig: "Calidad de datos",
      msg: "Cinco tipos de dato y cinco trampas esquivadas. Ahora sabes que no todo número se puede sumar." },
    "N1·T3": { nivel: 1, nombre: "Calidad de datos", lugar: "placa", rotulo: "PLACA NULL", prota: P.conductor, sig: "Preparación básica",
      msg: "Encontraste huecos, copias y lecturas imposibles. Ahora desconfías de un dato antes de usarlo." },
    "N1·T4": { nivel: 1, nombre: "Preparación básica", lugar: "tienda", rotulo: "2004", prota: P.tendera, sig: "Nivel 2",
      msg: "Filtraste, ordenaste, agrupaste y transformaste con una pregunta en mente. Así se prepara una tabla." },
    "N2·T1": { nivel: 2, nombre: "Resumen numérico", lugar: "buey", rotulo: "FERIA 1906", prota: P.feriante, sig: "Distribuciones",
      msg: "Siete maneras de resumir y ninguna basta sola. Ya sabes cuándo la media engaña y la mediana no." },
    "N2·T2": { nivel: 2, nombre: "Distribuciones", lugar: "histograma", rotulo: "DIA 15", prota: P.juez, sig: "Comparación visual",
      msg: "Le viste la forma a los datos antes de resumirlos. Ahora un histograma te cuenta su historia." },
    "N2·T3": { nivel: 2, nombre: "Comparación visual", lugar: "luz", rotulo: "LUZ 1879", prota: P.marino, sig: "Valores atípicos",
      msg: "Pusiste los grupos lado a lado y viste lo que una barra esconde. Ya sabes elegir la gráfica que compara." },
    "N2·T4": { nivel: 2, nombre: "Valores atípicos", lugar: "ola", rotulo: "1995", prota: P.plataforma, sig: "Nivel 3",
      msg: "Separaste el error de captura del dato raro que sí pasó. Un valor extremo se investiga antes de borrarlo." },
  };

  // Temas de los Niveles 3 a 14: el build (scripts/build_pages.py) pone en la etiqueta el tema, su nombre, lo que
  // sigue y los temas del nivel. Comparten la escena «libreta» hasta que cada tema tenga la suya; su mensaje es
  // común y lo puede reemplazar el autor con una entrada propia en TEMAS (revisión de los 13 niveles, 27 dic 2026).
  const CIELOS = [["noche", "cielo-bajo"], ["cielo-bajo", "morado-claro"], ["ventana-noche", "cielo"], ["cielo", "morado"]];
  const LOMAS = ["morado", "pared", "gris", "tinta"];
  const PROTAS = Object.keys(P);
  (function temaDeLaEtiqueta() {
    const d = SCRIPT ? SCRIPT.dataset : {};
    const m = /^N(\d+)·T(\d+)$/.exec(d.tema || "");
    if (!m || TEMAS[d.tema] || !d.nombre) return;
    const nivel = +m[1], k = +m[2];
    const temas = (d.temas || "").split(",").filter(Boolean);
    if (!NIVELES[nivel]) NIVELES[nivel] = { temas: temas.length > 1 ? temas : [d.tema], cielo: CIELOS[nivel % CIELOS.length], lomas: LOMAS[nivel % LOMAS.length], siguiente: d.nivelSig ? +d.nivelSig : 0 };
    TEMAS[d.tema] = { nivel, nombre: d.nombre, lugar: "libreta", rotulo: `N${nivel} T${k}`, prota: P[PROTAS[(nivel + k) % PROTAS.length]], sig: d.sig || "Mi avance",
      msg: `Resolviste cada concepto de ${d.nombre} con evidencia que puedes citar.` };
    NIVELES[nivel].temas.forEach((x, i) => { if (!TEMAS[x]) TEMAS[x] = { nivel, nombre: `Tema ${i + 1}` }; });
  })();

  // =================== bits y medallas (locales hasta l06) ===================
  const CLAVE = "tads-lecciones-v1", TOPE_SEMANA = 100, BITS_SIN_DATO = 15; // botón sin data-bits: 15 (pendiente de decisión del autor)
  let memoria = null;
  const vacio = () => ({ v: 1, conceptos: {}, medallas: { tema: {}, ojo: {}, nivel: {} } });
  function leerAlmacen() {
    try { const s = localStorage.getItem(CLAVE); if (s) return JSON.parse(s); } catch (e) { /* sin almacenamiento */ }
    return memoria || vacio();
  }
  function guardar(a) { memoria = a; try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch (e) { /* queda en memoria */ } }
  function lunes(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); }
  // La única función que lee los bits de las lecciones. Con l06 solo cambia de dónde salen.
  function leerBits() {
    const a = leerAlmacen(), sem = lunes();
    let total = 0, top5Semana = 0;
    for (const k in a.conceptos) { const c = a.conceptos[k]; total += c.bits; if (c.fecha >= sem) top5Semana += c.top5; }
    return { total, top5Semana, topeSemana: TOPE_SEMANA, conceptos: a.conceptos, medallas: a.medallas };
  }
  function registrarConcepto(tema, id, bits) {
    const a = leerAlmacen(), k = `${tema}/${id}`;
    if (a.conceptos[k]) return { nuevo: false, bits: 0, top5: 0 };
    const usado = leerBits().top5Semana, top5 = Math.max(0, Math.min(bits, TOPE_SEMANA - usado));
    a.conceptos[k] = { bits, top5, fecha: Date.now() }; guardar(a);
    return { nuevo: true, bits, top5 };
  }
  function registrarMedallas(tema, ojo) {
    const a = leerAlmacen(), t = TEMAS[tema], hoy = Date.now(), nuevas = { tema: false, ojo: false, nivel: false };
    if (!a.medallas.tema[tema]) { a.medallas.tema[tema] = hoy; nuevas.tema = true; }
    if (ojo && !a.medallas.ojo[tema]) { a.medallas.ojo[tema] = hoy; nuevas.ojo = true; }
    if (t && NIVELES[t.nivel].temas.every((x) => a.medallas.tema[x]) && !a.medallas.nivel[t.nivel]) { a.medallas.nivel[t.nivel] = hoy; nuevas.nivel = true; }
    guardar(a); return { nuevas, medallas: a.medallas };
  }

  // =================== estilos ===================
  const CSS = `
.celx{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:12px;background:rgba(7,6,26,.82);font-family:var(--font,Inter),system-ui,sans-serif;color:var(--tq-crema)}
.celx *{box-sizing:border-box;min-width:0}
.celx-caja{width:min(720px,100%);max-height:100%;overflow:auto;background:var(--tq-tinta);border:4px solid;border-color:var(--tq-anil-gris) var(--tq-sombra) var(--tq-sombra) var(--tq-anil-gris);border-radius:8px;padding:10px;box-shadow:6px 6px 0 var(--tq-sombra)}
.celx-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.celx-escena{position:relative;aspect-ratio:16/9;background:var(--tq-noche);overflow:hidden;border-radius:3px}
.celx-escena svg{display:block;width:100%;height:100%;image-rendering:pixelated;shape-rendering:crispEdges}
.celx-escena::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(0,0,0,.12) 3px 4px)}
.celx-destello{position:absolute;inset:0;background:var(--tq-blanco);opacity:0;pointer-events:none;z-index:4}
.celx-hud{position:absolute;left:3%;top:6%;z-index:3;background:var(--tq-panel);border:3px solid;border-color:var(--tq-anil-gris) var(--tq-sombra) var(--tq-sombra) var(--tq-anil-gris);border-radius:3px;padding:16px 10px 7px;min-width:92px;background-image:repeating-linear-gradient(0deg,transparent 0 2px,rgba(255,255,255,.04) 2px 3px)}
.celx-hud::before,.celx-hud::after{content:"";position:absolute;top:4px;width:4px;height:4px;background:var(--tq-oro)}
.celx-hud::before{left:4px}.celx-hud::after{right:4px}
.celx-hud small{position:absolute;top:-10px;left:10px;background:var(--tq-comal);color:var(--tq-comal-texto);font-weight:800;font-size:11px;padding:1px 7px;border-radius:3px 3px 0 0;box-shadow:2px 2px 0 var(--tq-sombra)}
.celx-big{font-family:"Press Start 2P",monospace;font-size:clamp(13px,2.6vw,20px);line-height:1;text-shadow:2px 2px 0 var(--tq-sombra);display:block;white-space:nowrap}
.celx-tot{display:block;margin-top:6px;font-family:"Press Start 2P",monospace;font-size:8px;color:var(--tq-crema-suave);white-space:nowrap}
.celx-hud.bump{animation:celx-bump .22s steps(4,end)}
@keyframes celx-bump{40%{transform:translateY(-3px) scale(1.06)}100%{transform:none}}
.celx .od{display:inline-block;vertical-align:top;height:1em;overflow:hidden;line-height:1}
.celx .od .tira{display:block;transition:transform .45s cubic-bezier(.2,.9,.3,1.15)}
.celx .od .tira i{display:block;height:1em;font-style:normal}
.celx-saltar{position:absolute;right:2.5%;bottom:5%;z-index:5;font-family:"Press Start 2P",monospace;font-size:9px;background:var(--tq-sombra);color:var(--tq-crema);border:2px solid var(--tq-crema-suave);padding:8px 10px;min-height:32px;cursor:pointer}
.celx-saltar[hidden]{display:none}
.celx-baja{margin-top:10px;background:var(--tq-panel);border:3px solid;border-color:var(--tq-sombra) var(--tq-anil-gris) var(--tq-anil-gris) var(--tq-sombra);border-radius:4px;padding:12px 14px 14px}
.celx-med{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
.celx-cart{font-family:"Press Start 2P",monospace;font-size:8px;background:var(--tq-comal);color:var(--tq-comal-texto);padding:4px 6px;box-shadow:2px 2px 0 var(--tq-sombra)}
.celx-slots{display:flex;gap:6px;align-items:flex-end}
.celx-slot{width:30px;height:34px;display:grid;place-items:center;background:var(--tq-vacio);border:2px solid var(--tq-sombra);border-radius:3px;position:relative}
.celx-slot svg{width:26px;height:30px;image-rendering:pixelated;shape-rendering:crispEdges}
.celx-slot.vacio svg{opacity:.28;filter:grayscale(1)}
.celx-slot.hoy{border-color:var(--tq-comal-claro)}
.celx-slot.trofeo{width:38px;height:40px;margin-left:6px}
.celx-slot.trofeo svg{width:32px;height:34px}
.celx-slot .tag{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);font-family:"Press Start 2P",monospace;font-size:6px;color:var(--tq-crema-suave);white-space:nowrap}
.celx-slot.cae svg{animation:celx-cae .62s cubic-bezier(.3,.7,.4,1.2) both}
@keyframes celx-cae{0%{transform:translateY(-6px) scale(.8);opacity:0}25%{transform:translateY(-10px) scale(1.15);opacity:1}45%{transform:translateY(2px) scale(1.18,.8)}65%{transform:translateY(-2px) scale(.95,1.06)}100%{transform:none}}
.celx-leyenda{font-size:13px;color:var(--tq-crema-suave);margin:20px 0 0;min-height:1.4em}
.celx-leyenda b{color:var(--tq-comal-claro);font-weight:700}
.celx-msg{margin:10px 0 0;font-size:17px;line-height:1.45;min-height:3em;color:var(--tq-crema)}
.celx-msg .cursor{display:inline-block;width:.5em;height:1em;background:var(--tq-comal);vertical-align:-2px;margin-left:2px;animation:celx-parp .8s steps(1) infinite}
@keyframes celx-parp{50%{opacity:0}}
.celx-pie{margin-top:10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.celx-sig{display:inline-flex;align-items:center;gap:8px;font-family:"Press Start 2P",monospace;font-size:10px;background:var(--tq-comal);color:var(--tq-comal-texto);border:0;padding:12px 14px;min-height:44px;box-shadow:3px 3px 0 var(--tq-sombra);text-decoration:none;cursor:pointer;opacity:0;transition:opacity .25s}
.celx-sig.ver{opacity:1}
.celx-son{font-size:13px;background:transparent;color:var(--tq-crema-suave);border:2px solid var(--tq-pared);border-radius:6px;padding:8px 10px;min-height:40px;cursor:pointer}
.celx-son[aria-pressed=true]{border-color:var(--tq-comal);color:var(--tq-crema)}
.celx :focus-visible{outline:3px solid var(--tq-comal-claro);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.celx *,.celx *::before,.celx *::after{animation:none!important;transition:none!important}}`;
  function estilos() { if (document.getElementById("celx-css")) return; const s = document.createElement("style"); s.id = "celx-css"; s.textContent = CSS; document.head.appendChild(s); }

  // =================== motor mínimo ===================
  let run = null, ui = null, est = null;
  function nuevoRun(instant) {
    if (run) { run.timers.forEach(clearTimeout); cancelAnimationFrame(run.raf); }
    run = { instant, timers: [], anims: [], tickers: [], raf: 0, last: 0 };
  }
  function at(ms, fn) { if (run.instant) { fn(); return; } const r = run; r.timers.push(setTimeout(() => { if (r === run) fn(); }, ms)); }
  function anim(ms, fn, ease = E.sal, done) { if (run.instant) { fn(1); if (done) done(); return; } run.anims.push({ t0: performance.now(), ms, fn, ease, done }); kick(); }
  function tick(fn) { if (run.instant) return; run.tickers.push(fn); kick(); }
  function kick() { if (!run.raf) { run.last = performance.now(); run.raf = requestAnimationFrame(loop); } }
  function loop(now) {
    const r = run; if (!r) return;
    const dt = Math.min(50, now - r.last); r.last = now;
    const as = r.anims; r.anims = [];
    const sigue = as.filter((a) => { const k = Math.min(1, (now - a.t0) / a.ms); a.fn(a.ease(k)); if (k >= 1) { if (a.done) a.done(); return false; } return true; });
    r.anims = sigue.concat(r.anims);
    const ts = r.tickers; r.tickers = [];
    r.tickers = ts.filter((f) => f(dt, now) !== false).concat(r.tickers);
    r.raf = r.anims.length || r.tickers.length ? requestAnimationFrame(loop) : 0;
  }
  const q = (s) => ui.svg.querySelector(s);
  const qa = (s) => [...ui.svg.querySelectorAll(s)];
  const pos = (el, x, y) => el.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
  const op = (el, v) => el.setAttribute("opacity", v);
  let pool = [];
  function prepararPool() {
    const g = document.createElementNS(SVGNS, "g"); ui.svg.appendChild(g);
    pool = Array.from({ length: 48 }, () => { const r = document.createElementNS(SVGNS, "rect"); r.setAttribute("width", 1); r.setAttribute("height", 1); r.setAttribute("opacity", 0); g.appendChild(r); return { r, vida: 0 }; });
    pool.activo = false;
  }
  function chispas(x, y, { n = 12, colores = ["comal-claro", "crema"], v = 0.05, g = 0.00008, vida = 700, ang = 0, abre = Math.PI * 2 } = {}) {
    if (run.instant || !pool.length) return;
    let usadas = 0;
    for (const p of pool) {
      if (p.vida > 0) continue; if (usadas++ >= n) break;
      const a = ang - abre / 2 + Math.random() * abre, s = v * rnd(0.5, 1.2);
      Object.assign(p, { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vida, max: vida, g });
      p.r.setAttribute("fill", T(colores[ri(0, colores.length - 1)])); p.r.setAttribute("opacity", 1);
    }
    if (!pool.activo) {
      pool.activo = true;
      tick((dt) => {
        let vivas = 0;
        for (const p of pool) { if (p.vida <= 0) continue; vivas++; p.vida -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          p.r.setAttribute("x", Math.round(p.x)); p.r.setAttribute("y", Math.round(p.y)); p.r.setAttribute("opacity", p.vida > 0 ? Math.min(1, (p.vida / p.max) * 1.6) : 0); }
        if (!vivas) { pool.activo = false; return false; }
      });
    }
  }
  function destello(a = 0.35) { if (run.instant) return; const d = ui.destello; anim(260, (k) => (d.style.opacity = a * (1 - k)), E.lin, () => (d.style.opacity = 0)); }
  function sacudir(f = 3) { if (run.instant) return; anim(420, (k) => { const m = f * (1 - k) ** 2; ui.escena.style.transform = k < 1 ? `translate(${Math.round(rnd(-m, m))}px,${Math.round(rnd(-m, m))}px)` : ""; }, E.lin); }
  function golpe(el, cx, cy, { alto = 18, fuerte = false, polvo = true } = {}) {
    const base = el.getAttribute("data-base") || "";
    const T2 = (dy, sx, sy) => el.setAttribute("transform", `${base} translate(${cx} ${cy + dy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`);
    op(el, 1);
    if (run.instant) { el.setAttribute("transform", base); return; }
    T2(-alto, 0.8, 0.8);
    anim(130, (k) => T2(-alto - 4 * k, 0.8 + 0.25 * k, 0.8 + 0.25 * k), E.sal, () =>
      anim(110, (k) => T2(-alto - 4 + (alto + 4) * k, 1.05, 1.05), E.ent, () => {
        T2(0, 1.18, 0.82); if (fuerte) destello(0.35); sfx("golpe");
        const r0 = run;
        setTimeout(() => { if (r0 !== run) return;
          if (polvo) chispas(cx, cy + 4, { n: 14, colores: ["crema-suave", "papel"], v: 0.045, g: 0, vida: 420 });
          sacudir(fuerte ? 4 : 2);
          anim(220, (k) => { const s = Math.sin(k * Math.PI); T2(-2 * s, 1 - 0.04 * s, 1 + 0.05 * s); }, E.sal, () => el.setAttribute("transform", base));
        }, 100);
      }));
  }

  // ---------- personaje 16 x 28 por piezas ----------
  function persona(id, p) {
    const S = p.sombrero ? `${R(2, 1, 12, 2, p.sombrero)}${R(4, -1, 8, 2, p.sombrero)}${R(2, 1, 12, 1, p.sombreroLuz || p.sombrero)}` : "";
    return `<g id="${id}"><g class="sombra">${R(2, 28, 12, 1, T("sombra"), 'opacity=".55"')}${R(4, 29, 8, 1, T("sombra"), 'opacity=".3"')}</g>
    <g class="voltear"><g class="cuerpo">
      <g class="pi">${R(4, 20, 3, 7, p.pant)}${R(3, 26, 4, 2, T("negro"))}</g>
      <g class="pd">${R(9, 20, 3, 7, p.pant)}${R(9, 26, 4, 2, T("negro"))}</g>
      <g class="tronco">${R(3, 10, 10, 11, p.saco)}${R(3, 10, 1, 11, p.luz)}${R(12, 10, 1, 11, p.som)}${p.mandil ? R(4, 15, 8, 6, T("crema")) + R(4, 15, 8, 1, T("crema-suave")) : R(7, 10, 2, 4, T("crema"))}
        <g class="bi">${R(1, 11, 2, 9, p.luz)}${R(1, 20, 2, 2, T("piel"))}</g>
        <g class="bd">${R(13, 11, 2, 9, p.som)}${R(13, 20, 2, 2, T("piel"))}</g>
        ${R(5, 3, 6, 7, T("piel"))}${R(10, 4, 1, 6, T("suadero"), 'opacity=".35"')}${R(4, 2, 8, 2, p.pelo)}${R(4, 4, 1, 4, p.pelo)}${R(11, 4, 1, 4, p.pelo)}${S}
        <g class="ojos">${R(6, 6, 1, 1, T("negro"))}${R(9, 6, 1, 1, T("negro"))}</g>
      </g></g></g>
    <g class="reac" opacity="0">${R(6, -13, 6, 8, T("crema"))}${R(5, -12, 8, 6, T("crema"))}${R(8, -5, 2, 2, T("crema"))}${tx(7, -6.5, "!", T("salsa"), 5)}</g></g>`;
  }
  const PASOS = [[0, 0, 0, 0, 0], [-1, 1, 1, -1, -1], [-1, 1, 1, -1, 0], [0, 0, 0, 0, 0], [1, -1, -1, 1, -1], [1, -1, -1, 1, 0]];
  function figura(id, x, y, dir = 1) {
    const g = q("#" + id), cuerpo = g.querySelector(".cuerpo"), pi = g.querySelector(".pi"), pd = g.querySelector(".pd"), bi = g.querySelector(".bi"), bd = g.querySelector(".bd"), ojos = g.querySelector(".ojos"), volt = g.querySelector(".voltear"), reac = g.querySelector(".reac");
    const st = { x, y, meta: x, v: 0.03, dist: 0, dir, salto: 0, parpadeo: rnd(1500, 3500), resp: 0, brazoArriba: false, onLlega: null };
    const colocar = () => { pos(g, st.x, st.y - st.salto); volt.setAttribute("transform", st.dir < 0 ? "translate(16 0) scale(-1 1)" : ""); };
    const cuadro = (f) => { pi.setAttribute("transform", `translate(${f[0]} 0)`); pd.setAttribute("transform", `translate(${f[1]} 0)`); bi.setAttribute("transform", `translate(0 ${f[2]})`); bd.setAttribute("transform", st.brazoArriba ? "translate(0 -7)" : `translate(0 ${f[3]})`); cuerpo.setAttribute("transform", `translate(0 ${f[4]})`); };
    colocar(); cuadro(PASOS[0]);
    tick((dt) => {
      const dx = st.meta - st.x;
      if (Math.abs(dx) > 0.5) {
        const m = Math.sign(dx) * Math.min(Math.abs(dx), dt * st.v); st.x += m; st.dist += Math.abs(m); st.dir = Math.sign(dx); cuadro(PASOS[Math.floor(st.dist / 3) % 6]);
        if (Math.abs(st.meta - st.x) <= 0.5) { st.x = st.meta; cuadro(PASOS[0]); if (st.onLlega) { const f = st.onLlega; st.onLlega = null; f(); } }
      } else if (st.onLlega) { st.x = st.meta; const f = st.onLlega; st.onLlega = null; f(); }
      else { st.resp += dt; const r = st.resp % 2200 < 450 ? -1 : 0; bi.setAttribute("transform", `translate(0 ${r})`); if (!st.brazoArriba) bd.setAttribute("transform", `translate(0 ${r})`); }
      st.parpadeo -= dt; if (st.parpadeo < 0) { op(ojos, 0); if (st.parpadeo < -120) { op(ojos, 1); st.parpadeo = rnd(3000, 5000); } }
      colocar();
    });
    return {
      st,
      ir(x2, v = 0.03, fin) { st.v = v; st.meta = x2; st.onLlega = fin || null; if (run.instant) { st.x = x2; st.dir = 1; colocar(); cuadro(PASOS[0]); st.onLlega = null; if (fin) fin(); } },
      saltar(alto = 10, ms = 420) { anim(ms, (k) => { st.salto = Math.round(alto * Math.sin(k * Math.PI)); colocar(); }, E.lin, () => { st.salto = 0; colocar(); }); },
      reac() { if (run.instant) return; op(reac, 1); sfx("pop"); setTimeout(() => op(reac, 0), 900); },
      brazo(v) { st.brazoArriba = v; cuadro(PASOS[0]); },
    };
  }

  // ---------- HUD ----------
  function odo(el, valor) {
    const chars = [...String(valor)];
    let slots = [...el.querySelectorAll(":scope > .od")];
    if (slots.length !== chars.length) { el.innerHTML = ""; slots = chars.map(() => { const s = document.createElement("span"); s.className = "od"; s.setAttribute("aria-hidden", "true"); s.innerHTML = `<span class="tira">${"+0123456789".split("").map((c) => `<i>${c}</i>`).join("")}</span>`; el.appendChild(s); return s; }); }
    chars.forEach((c, i) => { const k = "+0123456789".indexOf(c); slots[i].firstChild.style.transform = `translateY(${-k}em)`; });
  }
  function pintarBits() {
    odo(ui.bits, "+" + est.ganados);
    ui.tot.textContent = `TOTAL ${est.previo + est.ganados}`;
    ui.hud.setAttribute("aria-label", `Sumaste ${est.ganados} bits. Total: ${est.previo + est.ganados}.`);
  }
  function moneda(x, y, bits) {
    const g = document.createElementNS(SVGNS, "g");
    g.innerHTML = R(1, 0, 3, 5, T("comal")) + R(0, 1, 5, 3, T("comal")) + R(1, 1, 1, 2, T("comal-claro")) + R(3, 1, 1, 3, T("suadero"));
    ui.svg.appendChild(g);
    const sumar = () => { est.ganados += bits; pintarBits(); ui.hud.classList.remove("bump"); void ui.hud.offsetWidth; if (!run.instant) ui.hud.classList.add("bump"); };
    if (run.instant) { g.remove(); sumar(); return; }
    sfx("moneda");
    const x1 = 16, y1 = 9;
    anim(520, (k) => pos(g, x + (x1 - x) * k, y + (y1 - y) * k - 18 * Math.sin(k * Math.PI)), E.sua, () => { g.remove(); sumar(); });
  }
  const MED = {
    tema: `<svg viewBox="0 0 13 15" aria-hidden="true">${R(2, 0, 3, 5, T("salsa"))}${R(8, 0, 3, 5, T("anil"))}${R(4, 4, 5, 1, T("oro"))}${R(4, 5, 5, 1, T("comal"))}${R(3, 6, 7, 7, T("comal"))}${R(2, 7, 9, 5, T("comal"))}${R(4, 13, 5, 1, T("comal"))}${R(3, 7, 2, 2, T("comal-claro"))}${R(9, 8, 1, 4, T("suadero"))}${R(5, 8, 3, 3, T("comal-claro"))}${R(6, 9, 1, 1, T("suadero"))}</svg>`,
    ojo: `<svg viewBox="0 0 13 15" aria-hidden="true">${R(2, 0, 3, 5, T("anil"))}${R(8, 0, 3, 5, T("anil-gris"))}${R(4, 4, 5, 1, T("crema"))}${R(4, 5, 5, 1, T("oro"))}${R(3, 6, 7, 7, T("oro"))}${R(2, 7, 9, 5, T("oro"))}${R(4, 13, 5, 1, T("oro"))}${R(3, 7, 2, 2, T("luz"))}${R(4, 9, 5, 1, T("crema"))}${R(3, 9, 1, 1, T("crema"))}${R(9, 9, 1, 1, T("crema"))}${R(5, 8, 3, 3, T("crema"))}${R(6, 9, 1, 1, T("tinta"))}</svg>`,
    nivel: `<svg viewBox="0 0 16 17" aria-hidden="true">${R(2, 1, 12, 1, T("luz"))}${R(2, 2, 12, 6, T("comal"))}${R(3, 8, 10, 2, T("comal"))}${R(5, 10, 6, 1, T("oro"))}${R(7, 11, 2, 2, T("oro"))}${R(4, 13, 8, 1, T("comal"))}${R(3, 14, 10, 2, T("suadero"))}${R(0, 2, 2, 4, T("comal"))}${R(14, 2, 2, 4, T("comal"))}${R(1, 6, 2, 1, T("comal"))}${R(13, 6, 2, 1, T("comal"))}${R(4, 3, 2, 3, T("luz"))}</svg>`,
  };
  function pintarSlots() {
    const n = NIVELES[est.t.nivel], m = est.medallas;
    let h = n.temas.map((tema, i) => {
      const hoy = tema === est.tema, lleno = hoy ? est.medallaPuesta : !!m.tema[tema];
      const icono = (hoy ? est.ojo || m.ojo[tema] : m.ojo[tema]) ? MED.ojo : MED.tema;
      return `<div class="celx-slot ${lleno ? "" : "vacio"} ${hoy ? "hoy" : ""}" data-tema="${tema}" role="img" aria-label="${TEMAS[tema] ? TEMAS[tema].nombre : tema}: ${lleno ? "medalla ganada" : "sin medalla aún"}">${icono}<span class="tag">T${i + 1}</span></div>`;
    }).join("");
    const nivelLleno = est.nivelPuesto || (!est.nuevas.nivel && m.nivel[est.t.nivel]);
    h += `<div class="celx-slot trofeo ${nivelLleno ? "" : "vacio"}" data-trofeo role="img" aria-label="Medalla del nivel ${est.t.nivel}: ${nivelLleno ? "ganada" : "aún no"}">${MED.nivel}<span class="tag">NIVEL</span></div>`;
    ui.slots.innerHTML = h; ui.cart.textContent = `NIVEL ${est.t.nivel}`;
  }
  function ponerMedalla() {
    est.medallaPuesta = true;
    const s = ui.slots.querySelector(`[data-tema="${est.tema}"]`); s.classList.remove("vacio");
    s.setAttribute("aria-label", `${est.t.nombre}: medalla ganada`);
    if (!run.instant) { s.classList.add("cae"); sfx("medalla"); }
    const partes = [`<b>Medalla de tema:</b> ${est.t.nombre}`];
    if (est.ojo) partes.push("<b>Ojo fino</b>: acertaste todas las taquerías a la primera");
    ui.leyenda.innerHTML = partes.join(" · ") + notaBits();
    if (est.nivelCompleto) at(run.instant ? 0 : 650, () => {
      est.nivelPuesto = true; const tr = ui.slots.querySelector("[data-trofeo]"); tr.classList.remove("vacio");
      if (!run.instant) { tr.classList.add("cae"); sfx("nivel"); }
      ui.leyenda.innerHTML = partes.join(" · ") + ` · <b>Nivel ${est.t.nivel} completo</b>` + notaBits();
    });
  }
  function notaBits() {
    if (est.repaso) return ". Ya tenías estos bits: repasar un tema no los vuelve a sumar.";
    if (est.top5 < est.totalTema) return `. Al Top 5 entran ${est.top5} de estos bits esta semana (tope de ${TOPE_SEMANA}).`;
    return ".";
  }
  function mensaje() {
    const t = est.t;
    let m = t.msg;
    if (est.nivelCompleto) m += ` Cerraste el Nivel ${t.nivel} completo.`;
    const sig = /^Nivel /.test(t.sig) ? t.sig.toUpperCase() : `SIGUE: ${t.sig.toUpperCase()}`;
    ui.sig.textContent = (est.sigUrl ? sig : "CONTINUAR") + " ▸";
    if (est.sigUrl) ui.sig.href = est.sigUrl; else ui.sig.removeAttribute("href");
    if (!est.sigUrl) m += ` Lo que sigue: ${t.sig}.`;
    const fin = () => { ui.msg.textContent = m; ui.sig.classList.add("ver"); ui.saltar.hidden = true; if (!est.enfocado) { est.enfocado = true; ui.sig.focus({ preventScroll: true }); } };
    if (run.instant) { fin(); return; }
    let i = 0; const r0 = run;
    const tipea = () => { if (r0 !== run) return; i += 2; ui.msg.innerHTML = ""; ui.msg.append(m.slice(0, i)); const c = document.createElement("span"); c.className = "cursor"; ui.msg.append(c); if (i < m.length) { if (i % 6 === 0) sfx("tic"); run.timers.push(setTimeout(tipea, 36)); } else run.timers.push(setTimeout(fin, 300)); };
    tipea();
  }

  // ---------- sonido opcional (apagado por defecto; en el sitio lo da la sonoteca) ----------
  let actx = null;
  const sonidoOn = () => { try { return localStorage.getItem("tads-sonido") === "1"; } catch (e) { return false; } };
  function sfx(n) {
    if (!ui || ui.son.getAttribute("aria-pressed") !== "true" || run.instant) return;
    if (window.Sonoteca && typeof window.Sonoteca.play === "function") { try { window.Sonoteca.play("celebracion-" + n); return; } catch (e) { /* sigue con el de prueba */ } }
    try { actx = actx || new AudioContext(); } catch (e) { return; }
    const nota = (f, t0, d, tipo = "square", vol = 0.05) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, actx.currentTime + t0); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t0 + d); o.connect(g).connect(actx.destination); o.start(actx.currentTime + t0); o.stop(actx.currentTime + t0 + d + 0.02); };
    ({ moneda: () => { nota(988, 0, 0.07); nota(1319, 0.07, 0.14); }, golpe: () => { nota(110, 0, 0.14, "triangle", 0.12); nota(70, 0.02, 0.18, "square", 0.05); }, pop: () => nota(660, 0, 0.08),
      medalla: () => { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.08, 0.14)); }, nivel: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * 0.1, 0.18, "square", 0.06)); },
      tic: () => nota(1400, 0, 0.02, "square", 0.015), campana: () => { nota(1568, 0, 0.5, "triangle", 0.08); nota(2093, 0, 0.4, "sine", 0.04); } }[n] || (() => {}))();
  }

  // =================== lo propio de cada tema: su lugar en la ventana ===================
  // Cada lugar dibuja una escena de 40 x 26 y anima su detalle mientras caen los bits (~1.3 s).
  const VX = 112, VY = 6; // esquina de la ventana
  const LUGARES = {
    censo: {
      arte: () => `${R(0, 0, 40, 26, T("pared"))}${R(0, 18, 40, 8, T("madera"))}${R(0, 18, 40, 1, T("madera-clara"))}
        ${R(14, 4, 22, 14, T("traje"))}${R(14, 4, 22, 1, T("gris"))}${[0, 1, 2].map((i) => `<g class="dial">${R(16 + i * 7, 6, 5, 5, T("crema"))}<g class="aguja" data-c="${18.5 + i * 7} 8.5">${R(18 + i * 7, 6, 1, 3, T("tinta"))}</g></g>`).join("")}
        ${R(17, 13, 16, 3, T("gris"))}${R(17, 13, 16, 1, T("anil-gris"))}<g id="cx-cont">${tx(25, 24, "0", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>
        ${[0, 1, 2].map((i) => `<g class="tarj" data-i="${i}">${R(0, 0, 9, 5, T("papel"))}${R(2, 1, 1, 1, T("tinta"))}${R(5, 2, 1, 1, T("tinta"))}${R(7, 3, 1, 1, T("tinta"))}${R(3, 3, 1, 1, T("tinta"))}</g>`).join("")}`,
      jugar() {
        const tarjs = qa(".tarj"), agujas = qa(".aguja");
        tarjs.forEach((tj, i) => { pos(tj, 2, 19 - i); at(400 + i * 380, () => anim(300, (k) => pos(tj, 2 + 15 * k, 19 - i - 6 * k), E.sua, () => {
          op(tj, 0); sfx("pop");
          agujas.forEach((a) => a.setAttribute("transform", `rotate(${(i + 1) * 120} ${a.dataset.c})`));
          q("#cx-cont text").textContent = String(i + 1);
        })); });
      },
    },
    huerto: {
      arte: () => `${R(0, 0, 40, 26, T("cielo-bajo"))}${R(0, 15, 40, 11, T("cafe"))}${R(0, 15, 40, 1, T("madera-clara"))}
        ${[4, 12, 20].map((x) => `${R(x, 7, 1, 9, T("madera-clara"))}${R(x - 2, 8, 2, 2, T("comal"))}${R(x + 1, 10, 2, 2, T("vidrio"))}${R(x - 2, 12, 2, 2, T("vidrio"))}`).join("")}
        ${R(26, 17, 6, 6, T("ladrillo"))}${R(25, 17, 8, 1, T("salsa-clara"))}${tx(29, 22, "A", T("crema"), 2.8, 'text-anchor="middle"')}
        ${R(33, 17, 6, 6, T("ladrillo"))}${R(32, 17, 8, 1, T("salsa-clara"))}${tx(36, 22, "B", T("crema"), 2.8, 'text-anchor="middle"')}
        ${Array.from({ length: 6 }, (_, i) => `<g class="chi" opacity="0">${R(0, 0, 2, 2, T(i % 2 ? "vidrio" : "comal"))}</g>`).join("")}`,
      jugar() {
        qa(".chi").forEach((c, i) => at(350 + i * 200, () => {
          const x0 = 4 + (i % 3) * 8, y0 = 9, x1 = (i % 2 ? 35 : 28) - 1, y1 = 15;
          op(c, 1); sfx("pop"); anim(320, (k) => pos(c, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 8 * Math.sin(k * Math.PI)), E.sua, () => op(c, 0));
        }));
      },
    },
    placa: {
      arte: () => `${R(0, 0, 40, 26, T("ventana-noche"))}${R(0, 20, 40, 6, T("suelo"))}${R(0, 20, 40, 1, T("gris"))}
        ${R(6, 12, 28, 7, T("salsa"))}${R(10, 8, 18, 5, T("salsa"))}${R(12, 9, 6, 3, T("vidrio"))}${R(20, 9, 6, 3, T("vidrio"))}${R(6, 12, 28, 1, T("salsa-clara"))}
        ${R(9, 18, 5, 4, T("negro"))}${R(26, 18, 5, 4, T("negro"))}${R(15, 15, 10, 4, T("papel"))}${tx(20, 18.4, "NULL", T("tinta"), 2.4, 'text-anchor="middle"')}
        <g id="cx-multas"></g>`,
      jugar() {
        const g = q("#cx-multas");
        for (let i = 0; i < 9; i++) at(300 + i * 130, () => {
          const m = document.createElementNS(SVGNS, "g"); m.innerHTML = R(0, 0, 4, 3, T("papel")) + R(1, 1, 2, 1, T("salsa")); g.appendChild(m);
          const x = 8 + ((i * 7) % 22), y1 = 8 + (i % 3) * 2 + (i > 5 ? -2 : 0);
          if (i === 8) sfx("pop");
          anim(380, (k) => pos(m, x + Math.sin(k * 6 + i) * 1.5, -4 + (y1 + 4) * k), E.ent);
        });
      },
    },
    tienda: {
      arte: () => `${R(0, 0, 40, 26, T("pared"))}${R(0, 22, 40, 4, T("suelo"))}
        ${R(2, 3, 36, 1, T("madera-clara"))}${R(2, 10, 36, 1, T("madera-clara"))}${R(2, 17, 36, 1, T("madera-clara"))}
        ${[4, 9, 24, 29, 34].map((x) => R(x, 12, 4, 5, T("anil-gris"))).join("")}${[6, 16, 26].map((x) => R(x, 5, 5, 5, T("rosa-oscuro"))).join("")}
        <g id="cx-repisa">${R(13, 11, 10, 6, T("comal"), 'opacity=".25"')}</g>
        ${Array.from({ length: 3 }, (_, i) => `<g class="caja" opacity="0">${R(0, 0, 3, 5, T("comal"))}${R(0, 0, 3, 1, T("comal-claro"))}</g>`).join("")}`,
      jugar() {
        qa(".caja").forEach((c, i) => at(350 + i * 380, () => {
          const x0 = 4, y0 = 22, x1 = 13 + i * 3.5, y1 = 12;
          op(c, 1); sfx("pop"); anim(340, (k) => pos(c, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 7 * Math.sin(k * Math.PI)), E.sua);
        }));
        at(1500, () => { const r = q("#cx-repisa rect"); if (r) r.setAttribute("opacity", ".6"); });
      },
    },
    buey: {
      arte: () => `${R(0, 0, 40, 26, T("cielo-bajo"))}${R(0, 19, 40, 7, T("arena"))}${R(0, 19, 40, 1, T("crema-suave"))}
        ${R(3, 10, 16, 7, T("madera"))}${R(17, 8, 6, 5, T("madera"))}${R(22, 9, 2, 1, T("crema"))}${R(17, 7, 1, 2, T("crema"))}${R(4, 17, 2, 3, T("cafe"))}${R(15, 17, 2, 3, T("cafe"))}${R(3, 10, 16, 1, T("madera-clara"))}${R(19, 9, 1, 1, T("negro"))}
        ${R(27, 8, 10, 10, T("crema"))}${R(27, 8, 10, 1, T("blanco"))}${R(31, 9, 2, 1, T("tinta"))}<g id="cx-aguja">${R(31.5, 9, 1, 6, T("salsa"))}</g>
        ${R(26, 21, 12, 3, T("madera-clara"))}<g id="cx-papel"></g>`,
      jugar() {
        const ag = q("#cx-aguja"), g = q("#cx-papel");
        for (let i = 0; i < 7; i++) at(300 + i * 170, () => {
          const p = document.createElementNS(SVGNS, "g"); p.innerHTML = R(0, 0, 2, 2, T("papel")); g.appendChild(p);
          const x = 28 + (i % 4) * 2;
          anim(260, (k) => pos(p, x, -2 + 22 * k), E.ent, () => op(p, 0));
          const ang = [-50, 40, -30, 25, -12, 8, 0][i];
          anim(160, (k) => ag.setAttribute("transform", `rotate(${ang * k} 32 15)`), E.sal);
        });
      },
    },
    histograma: {
      arte: () => `${R(0, 0, 40, 26, T("pared"))}${R(0, 22, 40, 4, T("arena"))}${R(4, 21, 32, 1, T("cafe"))}
        ${[2, 4, 6, 9, 14, 9, 5, 3].map((h, i) => `<g class="bar" data-h="${h}">${R(5 + i * 4, 21, 3, 0, T(i === 4 ? "comal" : "anil"))}</g>`).join("")}`,
      jugar() {
        qa(".bar").forEach((b, i) => at(300 + i * 140, () => {
          const r = b.firstChild, h = +b.dataset.h;
          anim(260, (k) => { const hh = Math.round(h * k); r.setAttribute("height", hh); r.setAttribute("y", 21 - hh); }, E.sal, () => { if (i === 4) sfx("pop"); });
        }));
      },
    },
    luz: {
      arte: () => `${R(0, 0, 40, 26, T("noche"))}${R(0, 20, 40, 6, T("suelo"))}
        ${R(3, 8, 3, 10, T("vidrio"))}${R(2, 18, 5, 2, T("gris"))}${R(34, 8, 3, 10, T("vidrio"))}${R(33, 18, 5, 2, T("gris"))}
        <g id="cx-rayo"></g><g id="cx-caja" opacity="0">${R(12, 3, 16, 1, T("crema-suave"))}${R(16, 1, 8, 5, T("comal"))}${R(19, 1, 1, 5, T("tinta"))}${R(12, 1, 1, 5, T("crema-suave"))}${R(27, 1, 1, 5, T("crema-suave"))}</g>`,
      jugar() {
        const g = q("#cx-rayo");
        for (let i = 0; i < 4; i++) at(300 + i * 280, () => {
          const r = document.createElementNS(SVGNS, "rect"); r.setAttribute("width", 3); r.setAttribute("height", 1); r.setAttribute("fill", T("luz")); g.appendChild(r);
          const y = 12 + (i % 2);
          anim(260, (k) => { r.setAttribute("x", Math.round(6 + 26 * (i % 2 ? 1 - k : k))); r.setAttribute("y", y); }, E.lin, () => r.remove());
        });
        at(1400, () => { op(q("#cx-caja"), 1); sfx("pop"); });
      },
    },
    ola: {
      arte: () => `${R(0, 0, 40, 26, T("ventana-noche"))}${R(0, 18, 40, 8, T("anil-gris"))}${R(0, 18, 40, 1, T("vidrio"))}
        ${R(26, 6, 2, 14, T("gris"))}${R(34, 6, 2, 14, T("gris"))}${R(24, 4, 14, 3, T("crema-suave"))}${R(30, 0, 1, 4, T("crema-suave"))}<g id="cx-luz">${R(29, 0, 3, 1, T("salsa"))}</g>
        <g id="cx-ola" transform="translate(0 30)">${R(4, 8, 6, 12, T("vidrio"))}${R(2, 12, 10, 8, T("vidrio"))}${R(6, 6, 3, 2, T("crema"))}${R(0, 16, 16, 4, T("anil"))}</g>`,
      jugar() {
        const o = q("#cx-ola");
        at(300, () => anim(900, (k) => { const s = Math.sin(k * Math.PI); o.setAttribute("transform", `translate(${Math.round(4 + 10 * k)} ${Math.round(14 - 12 * s)})`); }, E.lin, () => o.setAttribute("transform", "translate(0 60)")));
        at(800, () => { sfx("pop"); const l = q("#cx-luz"); let n = 0; tick((dt) => { n += dt; op(l, Math.floor(n / 150) % 2 ? 0.2 : 1); return n < 1200; }); });
      },
    },
  };

  LUGARES.libreta = {
    arte: () => `${R(0, 0, 40, 26, T("pared"))}${R(0, 21, 40, 5, T("madera"))}${R(0, 21, 40, 1, T("madera-clara"))}
      ${R(8, 3, 24, 18, T("papel"))}${R(8, 3, 2, 18, T("salsa-clara"))}${R(31, 3, 1, 18, T("papel-sombra"))}
      ${[0, 1, 2, 3].map((i) => `${R(13, 6 + i * 4, 16, 1, T("papel-pliegue"))}<g class="palomita" opacity="0">${R(11, 5 + i * 4, 1, 1, T("comal"))}${R(12, 6 + i * 4, 1, 1, T("comal"))}${R(13, 4 + i * 4, 1, 2, T("comal"))}</g>`).join("")}
      ${R(33, 8, 2, 12, T("comal"))}${R(33, 20, 2, 1, T("tinta"))}`,
    jugar() { qa(".palomita").forEach((g, i) => at(380 + i * 260, () => { op(g, 1); sfx("pop"); })); },
  };

  // =================== escena: Mapa del nivel ===================
  function arte(t) {
    const N = NIVELES[t.nivel], m = N.temas.length;
    const xs = N.temas.map((_, i) => Math.round(14 + i * (100 / (m - 1)))), ys = xs.map((_, i) => (i % 2 ? 60 : 68));
    est.xs = xs; est.ys = ys;
    const c = cielo("cxs", T(N.cielo[0]), T(N.cielo[1]), 0, 50);
    let camino = "";
    for (let i = 0; i < m - 1; i++) for (let k = 1; k < 9; k++) camino += R(Math.round(xs[i] + (xs[i + 1] - xs[i]) * k / 9) + 4, Math.round(ys[i] + (ys[i + 1] - ys[i]) * k / 9) + 3, 2, 1, T("piedra-oscura"));
    for (let k = 1; k < 7; k++) camino += R(Math.round(xs[m - 1] + (140 - xs[m - 1]) * k / 7) + 4, Math.round(ys[m - 1] + (64 - ys[m - 1]) * k / 7) + 3, 2, 1, T("piedra-oscura"));
    const nodos = N.temas.map((tema, i) => {
      const x = xs[i], y = ys[i], hecho = tema !== est.tema && est.medallas.tema[tema];
      return `<g class="nodo" data-i="${i}">${R(x, y + 2, 10, 4, T("sombra"), 'opacity=".5"')}${R(x + 1, y - 1, 8, 5, T("piedra-oscura"))}${R(x, y, 10, 3, T("piedra-oscura"))}${R(x + 1, y - 1, 8, 1, T("piedra"))}
        <g class="coin" opacity="${hecho ? 1 : 0}" data-base="">${R(x + 2, y - 9, 6, 7, T("comal"))}${R(x + 1, y - 8, 8, 5, T("comal"))}${R(x + 3, y - 8, 2, 2, T("comal-claro"))}${R(x + 7, y - 7, 1, 3, T("suadero"))}</g>
        ${tx(x + 5, y + 11, "T" + (i + 1), tema === est.tema ? T("comal-claro") : T("crema-suave"), 3.6, 'text-anchor="middle"')}</g>`;
    }).join("");
    const L = N.lomas, lomas = `${R(-4, 38, 50, 18, T(L))}${R(20, 32, 30, 8, T(L))}${R(60, 40, 60, 16, T(L))}${R(84, 34, 26, 8, T(L))}${R(120, 38, 44, 18, T(L))}`;
    const suelo = pat("cxsu", T("suelo"), T("vacio"), 3);
    const puerta = `${R(138, 40, 20, 26, T("pared"))}${R(138, 40, 20, 2, T("gris"))}${R(140, 36, 4, 4, T("pared"))}${R(152, 36, 4, 4, T("pared"))}${R(146, 36, 4, 4, T("pared"))}
      ${R(143, 50, 10, 16, T("sombra"))}<g id="cxhl">${R(143, 50, 5, 16, T("madera"))}${R(143, 50, 1, 16, T("madera-clara"))}</g><g id="cxhr">${R(148, 50, 5, 16, T("madera"))}${R(152, 50, 1, 16, T("cafe"))}</g>
      ${tx(148, 47, N.siguiente === 0 ? "FIN" : "N" + (N.siguiente || t.nivel + 1), T("comal-claro"), 3.6, 'text-anchor="middle"')}`;
    let est2 = ""; for (let i = 0; i < 16; i++) est2 += R(ri(36, 106), ri(2, 30), 1, 1, T(i % 4 ? "crema-suave" : "crema"), 'class="cxest"');
    const L2 = LUGARES[t.lugar];
    const ventana = `${R(VX - 3, VY - 3, 46, 32, T("sombra"))}${R(VX - 2, VY - 2, 44, 30, T("panel"))}${R(VX - 2, VY - 2, 44, 1, T("anil-gris"))}${R(VX - 2, VY - 2, 1, 30, T("anil-gris"))}
      <svg x="${VX}" y="${VY}" width="40" height="26" viewBox="0 0 40 26" overflow="hidden">${L2.arte()}</svg>`;
    const rotulo = `${R(VX - 2, VY + 27, 44, 7, T("panel"))}${tx(VX + 20, VY + 32.4, t.rotulo, T("comal-claro"), 3.2, 'text-anchor="middle"')}`;
    return `<defs>${c.defs}${suelo}</defs>${c.rects}${est2}${lomas}${R(-4, 52, 168, 42, "url(#cxsu)")}${R(-4, 52, 168, 1, T("gris"))}${camino}${puerta}${nodos}
      ${ventana}${rotulo}
      <g id="cxband" opacity="0">${R(0, 0, 1, 14, T("crema-suave"))}${R(1, 0, 13, 7, T("salsa"))}${R(1, 6, 13, 1, T("rosa-oscuro"))}</g>
      ${persona("cxp", t.prota)}`;
  }
  // La ventana es un <svg> anidado que recorta: las piezas de cada lugar se mueven en sus coordenadas (40 x 26).

  function jugar(t) {
    const xs = est.xs, ys = est.ys, i0 = NIVELES[t.nivel].temas.indexOf(est.tema), m = xs.length;
    const c = figura("cxp", xs[i0] - 3, ys[i0] - 29);
    qa(".cxest").forEach((s, i) => { if (i % 3 === 0) tick((dt, now) => { op(s, Math.sin(now / 400 + i) > 0.2 ? 1 : 0.35); }); });
    at(200, () => c.reac());
    LUGARES[t.lugar].jugar();
    const n = est.conceptos.length, paso = n > 5 ? 300 : 380, t0 = 1700;
    est.conceptos.forEach((cc, i) => at(t0 + i * paso, () => { c.saltar(5, 240); moneda(xs[i0] + 3, ys[i0] - 30, cc.bits); }));
    const tM = t0 + n * paso + 250;
    at(tM, () => { const coin = q(`.nodo[data-i="${i0}"] .coin`); golpe(coin, xs[i0] + 5, ys[i0] - 5, { alto: 12, fuerte: true }); chispas(xs[i0] + 5, ys[i0] - 8, { n: 20, colores: ["comal-claro", "crema", "comal"], v: 0.05, g: 0.00009, vida: 700 }); });
    at(tM + 350, ponerMedalla);
    if (est.nivelCompleto || i0 === m - 1) {
      at(tM + 800, () => {
        c.ir(141, 0.05, () => c.brazo(true));
        if (est.nivelCompleto) {
          anim(700, (k) => { pos(q("#cxhl"), -Math.round(4 * k), 0); pos(q("#cxhr"), Math.round(4 * k), 0); }, E.sal);
          at(run.instant ? 0 : 1300, () => { chispas(148, 30, { n: 26, colores: ["comal-claro", "salsa-clara", "vidrio", "crema"], v: 0.06, g: 0.00006, vida: 900 }); sfx("campana"); });
        }
      });
    } else {
      at(tM + 800, () => c.ir(xs[i0 + 1] - 3, 0.04, () => { const b = q("#cxband"); b.setAttribute("data-base", `translate(${xs[i0 + 1] + 8} ${ys[i0 + 1] - 15})`); golpe(b, 1, 14, { alto: 8, polvo: false }); c.reac(); }));
    }
    at(tM + 650, mensaje);
  }

  // =================== ventana de la celebración ===================
  function construir() {
    estilos();
    const raiz = document.createElement("div");
    raiz.className = "celx"; raiz.setAttribute("role", "dialog"); raiz.setAttribute("aria-modal", "true"); raiz.setAttribute("aria-labelledby", "celx-t");
    raiz.innerHTML = `<div class="celx-caja">
      <h2 class="celx-vh" id="celx-t"></h2>
      <div class="celx-escena"><svg viewBox="0 0 160 90" aria-hidden="true"></svg>
        <div class="celx-hud"><small>BITS</small><span class="celx-big"></span><span class="celx-tot"></span></div>
        <div class="celx-destello"></div>
        <button class="celx-saltar" type="button">SALTAR ▸</button></div>
      <div class="celx-baja">
        <div class="celx-med"><span class="celx-cart"></span><div class="celx-slots"></div></div>
        <p class="celx-leyenda" aria-live="polite"></p>
        <p class="celx-msg" aria-live="polite"></p>
        <div class="celx-pie"><a class="celx-sig" role="button" tabindex="0"></a><button class="celx-son" type="button" aria-pressed="false">♪ Sonido</button></div>
      </div></div>`;
    document.body.appendChild(raiz);
    const $ = (s) => raiz.querySelector(s);
    ui = { raiz, svg: $("svg"), escena: $(".celx-escena"), hud: $(".celx-hud"), bits: $(".celx-big"), tot: $(".celx-tot"), destello: $(".celx-destello"), saltar: $(".celx-saltar"),
      cart: $(".celx-cart"), slots: $(".celx-slots"), leyenda: $(".celx-leyenda"), msg: $(".celx-msg"), sig: $(".celx-sig"), son: $(".celx-son"), titulo: $("#celx-t") };
    ui.son.setAttribute("aria-pressed", String(sonidoOn()));
    ui.son.onclick = () => { const v = ui.son.getAttribute("aria-pressed") !== "true"; ui.son.setAttribute("aria-pressed", String(v)); try { localStorage.setItem("tads-sonido", v ? "1" : "0"); } catch (e) { /* nada */ } };
    ui.saltar.onclick = () => correr(true);
    const activarSig = (e) => { if (est.sigUrl) return; e.preventDefault(); cerrar(); };
    ui.sig.addEventListener("click", activarSig);
    ui.sig.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { if (est.sigUrl) { if (e.key === " ") { e.preventDefault(); ui.sig.click(); } return; } activarSig(e); } });
    raiz.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); if (!ui.saltar.hidden) correr(true); else cerrar(); }
      if (e.key === "Tab") { const f = [...raiz.querySelectorAll("button:not([hidden]),a.celx-sig")].filter((x) => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
  }
  function cerrar() {
    if (run) { run.timers.forEach(clearTimeout); cancelAnimationFrame(run.raf); run = null; }
    if (ui) { ui.raiz.remove(); ui = null; }
    document.documentElement.style.overflow = est && est.overflow != null ? est.overflow : "";
    if (est && est.volverA && est.volverA.focus) est.volverA.focus({ preventScroll: true });
  }
  const reducido = () => (est && est.forzarReducido) || matchMedia("(prefers-reduced-motion: reduce)").matches;
  function correr(instant) {
    nuevoRun(instant || reducido());
    ui.escena.style.transform = ""; ui.destello.style.opacity = 0;
    est.ganados = 0; est.medallaPuesta = false; est.nivelPuesto = false;
    ui.svg.innerHTML = arte(est.t); prepararPool();
    pintarBits(); pintarSlots();
    ui.leyenda.textContent = ""; ui.msg.textContent = ""; ui.sig.classList.remove("ver");
    ui.saltar.hidden = run.instant;
    jugar(est.t);
  }
  // opciones: { conceptos: [{id, bits}], ojo, nivelCompleto, previo, top5, repaso, medallas, sigUrl, volverA, forzarReducido }
  function mostrar(tema, o) {
    const t = TEMAS[tema]; if (!t) return;
    if (ui) cerrar();
    est = Object.assign({ tema, t, overflow: document.documentElement.style.overflow, nuevas: { nivel: !!o.nivelCompleto } }, o);
    est.totalTema = est.conceptos.reduce((a, c) => a + c.bits, 0);
    if (est.top5 == null) est.top5 = est.totalTema;
    construir();
    ui.titulo.textContent = `Terminaste ${t.nombre}`;
    document.documentElement.style.overflow = "hidden";
    ui.saltar.focus({ preventScroll: true });
    const empezar = () => { if (ui) correr(false); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(empezar);
  }

  // =================== enganche con la lección ===================
  function ojoFino() {
    const cajas = [...document.querySelectorAll('[data-mc$="2"]')];
    return cajas.length > 0 && cajas.every((c) => { const b = c.querySelector('button[aria-pressed="true"]'); return b && b.classList.contains("ok"); });
  }
  function enganchar(tema) {
    if (!TEMAS[tema]) return;
    const hechos = new Map(); let sesion = { bits: 0, top5: 0, nuevos: 0 };
    document.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest("[data-terminar]");
      if (!b) return;
      setTimeout(() => {
        const id = b.dataset.terminar;
        if (!b.disabled || hechos.has(id)) return;
        const bits = +(b.dataset.bits || BITS_SIN_DATO), r = registrarConcepto(tema, id, bits);
        hechos.set(id, r.bits); sesion.bits += r.bits; sesion.top5 += r.top5; if (r.nuevo) sesion.nuevos++;
        const todos = [...document.querySelectorAll("[data-terminar]")].map((x) => x.dataset.terminar);
        if (todos.every((x) => hechos.has(x))) {
          const ojo = ojoFino(), previo = leerBits().total - sesion.bits;
          const { nuevas, medallas } = registrarMedallas(tema, ojo);
          const conceptos = todos.map((x) => ({ id: x, bits: hechos.get(x) || 0 }));
          const repaso = sesion.nuevos === 0;
          setTimeout(() => mostrar(tema, { conceptos, ojo, nivelCompleto: nuevas.nivel, previo,
            top5: sesion.top5, repaso, medallas, volverA: b, sigUrl: (SCRIPT && SCRIPT.dataset.sigUrl) || "" }), REDUCIR() ? 300 : 1100);
        }
      }, 0);
    });
  }
  const REDUCIR = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.Celebracion = {
    TEMAS, NIVELES, TOPE_SEMANA,
    leerBits,
    // Para la vista previa: corre la celebración con datos de ejemplo, sin guardar nada.
    demo(tema, o = {}) {
      const base = { tema: {}, ojo: {}, nivel: {} };
      (o.hechos || []).forEach((x) => (base.tema[x] = 1));
      mostrar(tema, Object.assign({ conceptos: [], ojo: false, nivelCompleto: false, previo: 0, medallas: base }, o));
    },
    cerrar,
  };
  const tema = SCRIPT && SCRIPT.dataset.tema;
  if (tema) enganchar(tema);
})();
