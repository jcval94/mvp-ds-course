// Capa arcade de «Nivel 13 · Tools, skills y disclosure». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
(() => {
  const REDUCIR = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.REDUCIR = REDUCIR;
  const T = (n) => `var(--tq-${n})`;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // matriz de Bayer 4x4
  const R = (x, y, w, h, f, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));

  // Tramado ordenado entre dos tonos: k de 16 celdas toman el color b.
  function pat(id, a, b, k) {
    let s = `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse">${a ? R(0, 0, 4, 4, a) : ""}`;
    B4.forEach((v, i) => { if (v < k) s += R(i % 4, i >> 2, 1, 1, b); });
    return s + "</pattern>";
  }
  // Cielo en franjas tramadas entre dos tokens (un nodo por franja).
  function cielo(pre, a, b, y0, y1, x0 = -20, x1 = 180) {
    let defs = "", rects = ""; const n = 5, h = Math.ceil((y1 - y0) / n);
    for (let i = 0; i < n; i++) { const id = `${pre}-c${i}`; defs += pat(id, a, b, i * 4); rects += R(x0, y0 + i * h, x1 - x0, h, `url(#${id})`); }
    return { defs, rects };
  }
  const txt = (x, y, s, f, size = 4, ex = "") => `<text x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  // Marco de HUD con bisel y remaches para rótulos dentro de la escena.
  function etiqueta(x, y, s, w) {
    return `<g pointer-events="none">${R(x, y, w, 9, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y, 1, 9, T("anil-gris"))}${R(x, y + 8, w, 1, T("sombra"))}${R(x + w - 1, y, 1, 9, T("sombra"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${txt(x + 5, y + 6.5, s, T("crema"), 3.8)}</g>`;
  }

  // ---------- personaje de 16 x 28 por piezas ----------
  function persona(id, p) {
    const S = p.sombrero ? `<g>${R(2, 1, 12, 2, p.sombrero)}${R(4, -1, 8, 2, p.sombrero)}${R(2, 1, 12, 1, p.sombreroLuz || p.sombrero)}</g>` : "";
    return `<g id="${id}">
      <g class="sombra">${R(1, 28, 14, 1, T("sombra"), 'opacity=".5"')}${R(3, 29, 10, 1, T("sombra"), 'opacity=".3"')}</g>
      <g class="voltear"><g class="cuerpo">
        <g class="pi">${R(4, 20, 3, 7, p.pant)}${R(3, 26, 4, 2, T("negro"))}</g>
        <g class="pd">${R(9, 20, 3, 7, p.pantSom || p.pant)}${R(9, 26, 4, 2, T("negro"))}</g>
        <g class="tronco">
          ${R(3, 10, 10, 11, p.saco)}${R(3, 10, 1, 11, p.sacoLuz)}${R(12, 10, 1, 11, p.sacoSom)}${R(7, 10, 2, 5, T("crema"))}
          <g class="bi">${R(1, 11, 2, 9, p.sacoLuz)}${R(1, 20, 2, 2, T("piel"))}</g>
          <g class="bd">${R(13, 11, 2, 9, p.sacoSom)}${R(13, 20, 2, 2, T("piel"))}</g>
          ${R(5, 3, 6, 7, T("piel"))}${R(10, 4, 1, 6, T("suadero"), 'opacity=".35"')}
          ${R(4, 2, 8, 2, p.pelo)}${R(4, 4, 1, 5, p.pelo)}${R(11, 4, 1, 5, p.pelo)}
          <g class="ojos">${R(6, 6, 1, 1, T("negro"))}${R(9, 6, 1, 1, T("negro"))}</g>
          ${S}
        </g>
      </g></g>
      <g class="reac" opacity="0">${R(6, -12, 6, 8, T("crema"))}${R(5, -11, 8, 6, T("crema"))}${R(8, -4, 2, 2, T("crema"))}<text class="rt" x="9" y="-6" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("salsa")}">!</text></g>
    </g>`;
  }
  // Animador de un personaje: reposo (respira y parpadea), caminar de 6 cuadros por distancia y reacciones.
  const PASOS = [[0, 0, 0, 0, 0, 0], [-1, 0, 1, -1, 1, 1], [-1, 0, 1, -1, 0, 1], [0, 0, 0, 0, 0, 0], [1, -1, -1, 0, 1, -1], [1, -1, -1, 0, 0, -1]];
  function animarPersona(svg, id, x, y) {
    const g = svg.querySelector("#" + id), cuerpo = g.querySelector(".cuerpo"), tronco = g.querySelector(".tronco");
    const pi = g.querySelector(".pi"), pd = g.querySelector(".pd"), bi = g.querySelector(".bi"), bd = g.querySelector(".bd");
    const ojos = g.querySelector(".ojos"), volt = g.querySelector(".voltear"), reac = g.querySelector(".reac");
    const st = { x, y, meta: x, dist: 0, dir: 1, frena: 0, parpadeo: rnd(3000, 5000), reac: 0, agacha: 0 };
    const colocar = () => g.setAttribute("transform", `translate(${Math.round(st.x)} ${Math.round(st.y)})`);
    colocar();
    return {
      st,
      ir(meta) { st.meta = meta; },
      reaccion(sig) { reac.querySelector(".rt").textContent = sig; st.reac = 900; if (!REDUCIR) pop(reac); reac.setAttribute("opacity", 1); },
      paso(t, dt) {
        const dx = st.meta - st.x;
        let f = [0, 0, 0, 0, 0, 0];
        if (Math.abs(dx) > 0.5) {
          const v = Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.018);
          st.x += v; st.dist += Math.abs(v); st.dir = Math.sign(dx);
          f = PASOS[Math.floor(st.dist / 3) % 6];
          st.frena = 260;
        } else if (st.frena > 0) { st.frena -= dt; f = [0, 0, 0, 0, st.frena > 130 ? 1 : 0, 0]; }
        else { f = [0, 0, 0, 0, Math.floor(t / 1000) % 2, 0]; } // respirar
        volt.setAttribute("transform", st.dir < 0 ? "translate(16 0) scale(-1 1)" : "");
        pi.setAttribute("transform", `translate(${f[0]} ${f[1]})`); pd.setAttribute("transform", `translate(${f[2]} ${f[3]})`);
        tronco.setAttribute("transform", `translate(0 ${f[4] + st.agacha})`);
        bi.setAttribute("transform", `translate(0 ${f[5]})`); bd.setAttribute("transform", `translate(0 ${-f[5]})`);
        st.parpadeo -= dt;
        if (st.parpadeo < 0) { ojos.setAttribute("visibility", "hidden"); if (st.parpadeo < -130) { ojos.setAttribute("visibility", "visible"); st.parpadeo = rnd(3000, 5000); } }
        if (st.reac > 0) { st.reac -= dt; if (st.reac <= 0) reac.setAttribute("opacity", 0); }
        colocar();
        cuerpo.setAttribute("data-f", "1");
      },
    };
  }

  // ---------- golpes ----------
  function pop(el) {
    if (REDUCIR || !el.animate) return;
    el.style.transformBox = "fill-box"; el.style.transformOrigin = "50% 100%";
    el.animate([{ transform: "scale(.4)" }, { transform: "scale(1.25)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], { duration: 300, easing: "steps(6,end)" });
  }
  // Coreografía completa: anticipación → caída con estela → congelar con destello → aplastar y estirar → polvo → sacudida → asentar.
  async function golpe(el, { escena, polvo, color = T("crema"), alto = 18 } = {}) {
    if (REDUCIR || !el.animate) { el.style.opacity = 1; return; }
    el.style.transformBox = "fill-box"; el.style.transformOrigin = "50% 100%";
    el.style.opacity = 1;
    await el.animate([{ transform: `translate(0px,${-alto}px) scale(1.5)`, opacity: 0 }, { transform: `translate(0px,${-alto - 6}px) scale(1.35,1.55)`, opacity: 1 }], { duration: 170, easing: "ease-out", fill: "forwards" }).finished;
    if (escena && escena.estela) escena.estela(el);
    await el.animate([{ transform: `translate(0px,${-alto - 6}px) scale(1.35,1.55)` }, { transform: "translate(0px,0px) scale(1)" }], { duration: 120, easing: "cubic-bezier(.6,0,1,.6)", fill: "forwards" }).finished;
    if (escena && escena.destello) escena.destello(0.35);
    await new Promise((r) => setTimeout(r, 100));
    if (polvo) polvo();
    if (escena && escena.sacudir) escena.sacudir();
    await el.animate([{ transform: "scale(1.18,.8)" }, { transform: "scale(.94,1.08)" }, { transform: "scale(1.03,.98)" }, { transform: "scale(1)" }], { duration: 260, easing: "steps(8,end)", fill: "forwards" }).finished;
  }
  window.golpe = golpe;

  // ---------- HUD con odómetro ----------
  window.hud = function (el, valor) {
    const txt = String(valor).replace(/ /g, "\u00a0"), prev = el.dataset.v; // espacios duros: el odómetro no los colapsa
    if (prev === txt) return;
    el.dataset.v = txt; el.setAttribute("aria-label", txt); el.setAttribute("role", "status");
    const chars = [...txt];
    let slots = [...el.querySelectorAll(":scope > .od")];
    const reconstruir = slots.length !== chars.length || slots.some((s, i) => ("d" in s.dataset) !== /\d/.test(chars[i]));
    if (reconstruir) {
      el.textContent = "";
      slots = chars.map((ch) => {
        const s = document.createElement("span"); s.className = "od"; s.setAttribute("aria-hidden", "true");
        if (/\d/.test(ch)) {
          s.dataset.d = "0"; const tira = document.createElement("span"); tira.className = "tira";
          for (let d = 0; d <= 9; d++) { const i = document.createElement("i"); i.textContent = d; tira.appendChild(i); }
          s.appendChild(tira);
        } else s.textContent = ch;
        el.appendChild(s); return s;
      });
      el.offsetHeight; // fuerza el cuadro en 0 para que ruede
    }
    chars.forEach((ch, i) => {
      const s = slots[i];
      if (/\d/.test(ch)) {
        const tira = s.firstChild;
        if (REDUCIR || !prev) tira.style.transition = "none"; else { tira.style.transition = ""; tira.style.transitionDelay = (chars.length - i) * 35 + "ms"; }
        tira.style.transform = `translateY(${-ch}em)`; s.dataset.d = ch;
      } else s.textContent = ch;
    });
    if (prev && !REDUCIR && el.animate) el.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 260, delay: 520, easing: "steps(4,end)" });
  };

  // ---------- transición de mosaico tramado (bloques de 10 px, 16 pasos) ----------
  window.mosaico = function (paso, color) {
    if (REDUCIR) return Promise.resolve();
    const r = paso.getBoundingClientRect();
    const c = document.createElement("canvas"); const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = Math.ceil(r.width * dpr); c.height = Math.ceil(r.height * dpr);
    c.className = "mosaico"; paso.appendChild(c);
    const x = c.getContext("2d"); x.scale(dpr, dpr); x.fillStyle = color; x.fillRect(0, 0, r.width, r.height);
    const b = 10, ox = ri(0, 3), oy = ri(0, 3);
    return new Promise((res) => {
      let k = 0;
      const tic = () => {
        for (let yy = 0; yy * b < r.height; yy++) for (let xx = 0; xx * b < r.width; xx++) {
          if (B4[((yy + oy) % 4) * 4 + ((xx + ox) % 4)] === k) x.clearRect(xx * b, yy * b, b, b);
        }
        k++; if (k < 16) setTimeout(tic, 26); else { c.remove(); res(); }
      };
      tic();
    });
  };

  // ---------- sello «CASO CERRADO» ----------
  window.sellar = async function (panel, texto = "CASO CERRADO") {
    if (panel.querySelector(".sello")) return;
    const s = document.createElement("div"); s.className = "sello"; s.textContent = texto; s.style.opacity = REDUCIR ? 1 : 0;
    panel.appendChild(s);
    if (REDUCIR) return;
    const polvo = () => {
      for (let i = 0; i < 10; i++) {
        const p = document.createElement("i"); p.className = "polvo"; s.appendChild(p);
        const a = (i / 10) * Math.PI * 2, d = 26 + Math.random() * 18;
        p.animate([{ transform: "translate(-50%,-50%)", opacity: 0.9 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d * 0.5}px))`, opacity: 0 }], { duration: 420, easing: "steps(7,end)" }).finished.then(() => p.remove());
      }
    };
    const escena = {
      destello: (a) => { const f = document.createElement("div"); f.className = "flash"; panel.appendChild(f); f.animate([{ opacity: Math.min(0.5, a) }, { opacity: 0 }], { duration: 260 }).finished.then(() => f.remove()); },
      sacudir: () => { const fr = []; for (let k = 0; k <= 8; k++) { const amp = 6 * Math.pow(1 - k / 8, 2); fr.push({ transform: `translate(${k % 2 ? amp : -amp}px,0)` }); } panel.animate(fr, { duration: 300, easing: "steps(9,end)" }); },
    };
    await golpe(s, { escena, polvo, alto: 34 });
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const cartel = (cls, x, y, w, s) => `<g class="${cls}" opacity="0">${R(x, y, w, 11, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 10, w, 1, T("sombra"))}${texto(cls + "-t", x + w / 2, y + 7.5, s, T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
  const ocultar = (c) => { c.setAttribute("opacity", 0); c.style.opacity = ""; };

  // Escena genérica de la ola 4e: fondo tramado, utilería propia del caso, una pantalla con dos renglones y un personaje.
  // "antes" repite la secuencia sin desenlace; "despues" agrega el final, destello y letrero.
  function generica(pre, modo, cfg) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, cfg.muro[0], cfg.muro[1], cfg.muro[2]);
    const sz = cfg.scr[2] || 3, ex = cfg.scr[3] || "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${cfg.fondo || ""}</g>
      <g class="capa" data-f="0.7">${cfg.props || ""}${texto("l1", cfg.scr[0], cfg.scr[1], "", "var(--lime)", sz, ex)}${texto("l2", cfg.scr[0], cfg.scr[1] + sz + 3, "", "var(--lime)", sz, ex)}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, cfg.piso || T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${cfg.frente || ""}
        <g class="sujeto">${persona(pre + "-p", cfg.pal)}</g>${cartel("c1", cfg.cartel[0], 63, cfg.cartel[1], cfg.cartel[2])}</g>
      ${etiqueta(4, 80, cfg.eti[0], cfg.eti[1])}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", cfg.px, 48); p.st.dir = cfg.dir || 1;
        const l1 = el.querySelector(".l1"), l2 = el.querySelector(".l2"), c1 = el.querySelector(".c1");
        const pon = (s) => { l1.textContent = s[0]; l2.textContent = s[1]; const c = s[2] || "var(--lime)"; l1.setAttribute("fill", c); l2.setAttribute("fill", c); };
        const seq = fin ? cfg.antes.concat(cfg.fin) : cfg.antes;
        if (REDUCIR) { p.paso(0, 16); pon(seq[seq.length - 1]); if (cfg.estado) cfg.estado(el, fin ? 1 : 0); if (fin) c1.setAttribute("opacity", 1); return; }
        let k = -1, t0 = 300;
        E.loop((t, dt) => {
          p.paso(t, dt); if (cfg.cada) cfg.cada(el, t, k, fin && k >= cfg.antes.length);
          t0 -= dt; if (t0 > 0) return; k++;
          if (k < seq.length) {
            const s = seq[k]; pon(s); t0 = s[3] || 1100;
            if (s[4]) p.reaccion(s[4]);
            if (s[5] != null) p.ir(s[5]);
            if (fin && k === cfg.antes.length) { E.destello(0.4); E.sacudir(1.2); if (cfg.estado) cfg.estado(el, 1); }
            if (fin && k === seq.length - 1) { golpe(c1, { escena: E, alto: 8 }); t0 = 3400; }
          } else { ocultar(c1); if (cfg.estado) cfg.estado(el, 0); k = -1; t0 = 600; }
        });
      },
    };
  }

  // ---------- escenas de «Tools, skills y disclosure» ----------
  const pal = {
    dev: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    guardia: { saco: T("gris"), sacoLuz: T("anil-gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    nasa: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    operador: { saco: T("vidrio"), sacoLuz: T("blanco"), sacoSom: T("anil-gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("madera") },
  };
  const monitor = (x, y, w, h) => R(x, y, w, h, T("traje")) + R(x + 2, y + 2, w - 4, h - 4, T("negro")) + R(x + w / 2 - 4, y + h, 8, 4, T("traje")) + R(x + w / 2 - 10, y + h + 4, 20, 2, T("gris"));
  const escritorio = R(0, 56, 100, 3, T("madera-clara")) + R(0, 59, 100, 2, T("madera")) + R(4, 61, 3, 15, T("madera")) + R(93, 61, 3, 15, T("cafe"));

  // 1 · Bitcoin 2010: bloques que llegan y una pantalla que los valida.
  function bloques(pre, modo) {
    let cadena = ""; for (let i = 0; i < 5; i++) cadena += `<g class="blq">${R(104 + i * 11, 10, 9, 9, T("comal"))}${R(104 + i * 11, 10, 9, 1, T("comal-claro"))}${R(113 + i * 11, 14, 2, 1, T("oro"))}</g>`;
    return generica(pre, modo, {
      muro: [T("noche"), T("tinta"), 3], fondo: R(100, 4, 60, 22, T("panel")) + cadena + txt(130, 31, "CADENA", T("crema-suave"), 2.6, 'text-anchor="middle"'),
      props: escritorio + monitor(10, 22, 60, 32), scr: [15, 32, 3],
      pal: pal.dev, px: 76, dir: -1,
      antes: [["BLOQUE 74636", "OK", null, 1000], ["BLOQUE 74637", "OK", null, 1000], ["BLOQUE 74638", "REVISANDO...", "var(--lime)", 900, "?"], ["BLOQUE 74638", "OK", null, 1200]],
      fin: [["SALIDA:", "92,233,720,368", T("salsa"), 1300, "!"], ["SALIDA:", "92,233,720,368", T("salsa"), 900]],
      cartel: [40, 90, "184 MIL MILLONES"], eti: ["AGO 2010", 38],
      cada(el, t) { el.querySelectorAll(".blq").forEach((b, i) => b.setAttribute("opacity", (Math.floor(t / 700) % 6) > i ? 1 : 0.25)); },
    });
  }

  // 2 · DynamoDB 2015: racks con luces y un tablero de errores.
  function racks(pre, modo) {
    let rk = ""; for (let i = 0; i < 4; i++) { const x = 88 + i * 17; rk += R(x, 14, 14, 62, T("traje")) + R(x, 14, 14, 1, T("gris")); for (let j = 0; j < 7; j++) rk += R(x + 2, 18 + j * 8, 10, 5, T("tinta")) + `<rect class="led" x="${x + 10}" y="${19 + j * 8}" width="1.5" height="1.5" fill="var(--lime)"/>`; }
    const malo = (el, v) => el.querySelectorAll(".led").forEach((l, i) => l.setAttribute("fill", v && i % 3 !== 0 ? T("salsa") : "var(--lime)"));
    return generica(pre, modo, {
      muro: [T("noche"), T("morado"), 2], fondo: rk,
      props: escritorio + monitor(12, 22, 56, 32), scr: [16, 32, 3],
      pal: pal.guardia, px: 70, dir: -1,
      antes: [["ERRORES 0.1%", "RED: OK", null, 1300], ["RED: CORTE", "BREVE", T("comal-claro"), 900, "!"], ["RED: OK", "REINTENTOS...", null, 1300]],
      fin: [["ERRORES 55%", "REINTENTOS!!", T("salsa"), 1400, "!"], ["PAUSA", "METADATOS", T("comal-claro"), 1400]],
      cartel: [30, 100, "55% CON ERROR"], eti: ["US-EAST 2015", 54],
      estado: malo,
      cada(el, t, k, final) { if (!final) el.querySelectorAll(".led").forEach((l, i) => l.setAttribute("opacity", (Math.floor(t / 300) + i) % 5 ? 1 : 0.3)); },
    });
  }

  // 3 · Apolo 11: consolas de control de misión y la altura que baja.
  function control(pre, modo) {
    let cons = ""; for (let i = 0; i < 3; i++) cons += monitor(6 + i * 36, 30, 30, 22);
    const luna = `<g>${R(122, 6, 30, 30, T("piedra"))}${R(122, 6, 30, 2, T("arena"))}${R(128, 14, 5, 5, T("piedra-oscura"))}${R(140, 24, 6, 4, T("piedra-oscura"))}</g>`;
    return generica(pre, modo, {
      muro: [T("tinta"), T("panel"), 2], fondo: luna + R(0, 52, 112, 4, T("gris")),
      props: cons, scr: [46, 38, 2.8, ''],
      pal: pal.nasa, px: 118, dir: -1,
      antes: [["ALT 30000", "DESCENSO", null, 1000], ["ALT 25000", "DESCENSO", null, 1000], ["PROG 63", "OK", null, 1000, "?"]],
      fin: [["ALARMA", "1202", T("salsa"), 1300, "!"], ["GO", "GO", T("comal-claro"), 1100], ["ALARMA", "1201", T("salsa"), 900], ["EAGLE HAS", "LANDED", "var(--lime)", 1300]],
      cartel: [20, 100, "GO CON LA ALARMA"], eti: ["20 JUL 1969", 50],
    });
  }

  // 4 · Three Mile Island 1979: tablero enorme de luces.
  function panel(pre, modo) {
    let luces = ""; for (let i = 0; i < 60; i++) luces += `<rect class="lz" x="${6 + (i % 20) * 7.5}" y="${6 + Math.floor(i / 20) * 7}" width="4" height="4" fill="${T("pared")}"/>`;
    return generica(pre, modo, {
      muro: [T("piedra-oscura"), T("piedra"), 3], fondo: R(2, 2, 156, 26, T("traje")) + luces,
      props: R(8, 34, 64, 22, T("gris")) + R(10, 36, 60, 18, T("negro")) + `<rect class="valv" x="96" y="38" width="10" height="10" fill="var(--lime)"/>` + txt(101, 54, "PORV", T("crema"), 2.6, 'text-anchor="middle"') + R(84, 56, 76, 3, T("gris")),
      scr: [13, 43, 2.8],
      pal: pal.operador, px: 112, dir: -1,
      antes: [["NIVEL PRESU", "SUBE", T("comal-claro"), 1100, "!"], ["INYECCION", "ALTA", null, 1100], ["VALVULA", "SIN CORRIENTE", null, 1200]],
      fin: [["INYECCION", "BAJA", T("comal-claro"), 1200], ["VALVULA", "ABIERTA!", T("salsa"), 1400, "!"]],
      cartel: [26, 100, "ABIERTA 2 H 22 MIN"], eti: ["MAR 1979", 38],
      cada(el, t) { el.querySelectorAll(".lz").forEach((l, i) => l.setAttribute("fill", ((i * 7 + Math.floor(t / 250)) % 4) ? T("comal") : T("pared"))); },
      estado(el, v) { el.querySelector(".valv").setAttribute("fill", v ? T("salsa") : "var(--lime)"); },
    });
  }

  const FABRICAS = { bloques: (m) => bloques("b" + m[0], m), racks: (m) => racks("r" + m[0], m), control: (m) => control("k" + m[0], m), panel: (m) => panel("p" + m[0], m) };

  function montar(div) {
    const esc = FABRICAS[div.dataset.escena](div.dataset.modo === "despues" ? "despues" : "antes");
    div.innerHTML = `<svg viewBox="0 0 160 90" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${div.dataset.alt}"><g class="mundo">${esc.svg}</g></svg>`;
    const svg = div.firstChild, mundo = svg.querySelector(".mundo"), capas = [...svg.querySelectorAll(".capa")];
    let loopFn = null, raf = 0, ult = 0, activo = false, choque = 0;
    const E = {
      loop: (fn) => (loopFn = fn),
      sacudir: (a = 1.5) => { choque = 300 * a; },
      destello: (a) => { const f = document.createElementNS("http://www.w3.org/2000/svg", "rect"); ["x", "y"].forEach((k) => f.setAttribute(k, -20)); f.setAttribute("width", 200); f.setAttribute("height", 130); f.setAttribute("fill", T("blanco")); svg.appendChild(f); f.animate([{ opacity: Math.min(0.5, a) }, { opacity: 0 }], { duration: 260 }).finished.then(() => f.remove()); },
    };
    function cuadro(t) {
      const dt = Math.min(50, t - (ult || t)); ult = t;
      const pan = Math.round(Math.sin(t / 5200) * 3); // cámara que respira
      capas.forEach((c) => c.setAttribute("transform", `translate(${Math.round(-pan * +c.dataset.f)} 0)`));
      if (choque > 0) { choque -= dt; const k = 1 - choque / 450; const a = Math.round(2 * Math.pow(Math.max(0, 1 - k), 2) * (Math.floor(t / 40) % 2 ? 1 : -1)); mundo.setAttribute("transform", `translate(${a} 0)`); if (choque <= 0) mundo.removeAttribute("transform"); }
      if (loopFn) loopFn(t, dt);
      if (activo) raf = requestAnimationFrame(cuadro);
    }
    esc.iniciar(svg, E);
    if (REDUCIR) return;
    new IntersectionObserver((e) => { const v = e[0].isIntersecting; if (v && !activo) { activo = true; ult = 0; raf = requestAnimationFrame(cuadro); } else if (!v && activo) { activo = false; cancelAnimationFrame(raf); } }).observe(div);
  }
  const arrancar = () => document.querySelectorAll(".escena[data-escena]").forEach(montar);
  if (document.fonts && document.fonts.load) document.fonts.load("8px 'Press Start 2P'").then(arrancar, arrancar); else arrancar();

})();

