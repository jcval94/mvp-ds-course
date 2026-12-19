// Capa arcade de «Nivel 14 · Readiness operativo». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del modelo N3·T1 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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


  // ---------- escenas de Readiness operativo ----------
  const pal = {
    prof: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    casa: { saco: T("naranja"), sacoLuz: T("comal-claro"), sacoSom: T("ladrillo"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    oficial: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("negro"), pant: T("traje"), pantSom: T("negro"), pelo: T("cafe-oscuro"), sombrero: T("traje"), sombreroLuz: T("gris") },
  };
  const reiniciar = (els) => els.forEach((e) => { if (!e) return; e.getAnimations && e.getAnimations().forEach((a) => a.cancel()); e.style.opacity = ""; e.setAttribute("opacity", 0); });

  // 1 · Salón con pizarrón de equipos. "antes": tabla con «???». "despues": las barras de equipos suben poco, casi a la altura de la del modelo de 4 variables.
  function reto(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 3);
    const H = [10, 14, 12, 18, 16, 20, 13, 11], base = 17;
    const barras = H.map((h, i) => `<rect class="bar" data-h="${h}" x="${44 + i * 9}" y="58" width="6" height="0" fill="${T("vidrio")}"/>`).join("") + `<rect class="bar" data-h="${base}" x="${120}" y="58" width="6" height="0" fill="${T("comal")}"/>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${R(36, 8, 96, 54, T("tinta"))}${R(36, 8, 96, 2, T("oro"))}${txt(84, 16, fin ? "R2 EN PRUEBA" : "TABLA: ???", T("crema"), 3, 'text-anchor="middle"')}${barras}${txt(123, 24, "4V", T("comal-claro"), 2.4, 'text-anchor="middle"')}
        ${R(-20, 72, 200, 18, T("suelo"))}${R(8, 62, 16, 10, T("madera"))}${R(10, 58, 12, 5, T("vidrio"), 'opacity=".6"')}${R(140, 62, 16, 10, T("madera"))}${R(142, 58, 12, 5, T("vidrio"), 'opacity=".6"')}
        <g class="sujeto">${persona(pre + "-p", pal.prof)}</g></g>
      ${etiqueta(4, 80, "PRINCETON 2017", 60)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 134, 44); p.st.dir = -1;
        const bars = [...el.querySelectorAll(".bar")];
        let t0 = 1200, fase = "espera", k = 0;
        const pon = (b, f) => { const h = Math.round(+b.dataset.h * f); b.setAttribute("height", h); b.setAttribute("y", 58 - h); };
        if (REDUCIR) { p.paso(0, 16); if (fin) bars.forEach((b) => pon(b, 2)); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "espera" && t0 < 0) { p.ir(112); if (!fin) { p.reaccion("?"); fase = "fin"; t0 = 3000; } else { fase = "sube"; t0 = 0; } }
          else if (fase === "sube" && t0 < 0) { if (k < bars.length) { pon(bars[k], 2); pop(bars[k]); k++; t0 = 260; } else { p.reaccion("!"); E.sacudir(0.6); fase = "fin"; t0 = 3200; } }
          else if (fase === "fin" && t0 < 0) { bars.forEach((b) => pon(b, 0)); k = 0; p.ir(134); fase = "espera"; t0 = 1600; }
        });
      },
    };
  }

  // 2 · Sala con bocinas. "antes": la app nueva llega al celular y la nube se actualiza. "despues": las bocinas fallan y la flecha de regreso aparece tachada.
  function bocinas(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("ventana-noche"), T("morado"), 2);
    const boc = (x) => `${R(x, 50, 10, 22, T("traje"))}${R(x + 2, 54, 6, 6, T("gris"))}${R(x + 3, 64, 4, 4, T("gris"))}<rect class="led" x="${x + 4}" y="51" width="2" height="1" fill="var(--lime)"/>`;
    const nube = `${R(110, 8, 30, 10, T("crema-suave"))}${R(114, 4, 20, 6, T("crema-suave"))}<text class="nt" x="125" y="15" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("tinta")}">V2</text>`;
    const regreso = fin ? `<g class="reg" opacity="0">${R(52, 6, 40, 12, T("panel"))}${txt(64, 14.5, "< S2", T("crema"), 3.2)}${R(54, 11, 36, 1, T("salsa"))}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${nube}</g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 18, T("madera"))}${boc(10)}${boc(140)}${R(40, 60, 50, 12, T("madera-clara"))}
        ${R(96, 40, 12, 20, T("negro"))}<rect class="pant" x="97" y="42" width="10" height="15" fill="var(--teal)"/><text class="pt" x="102" y="51" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.2" fill="${T("crema")}">APP</text>
        ${regreso}<g class="sujeto">${persona(pre + "-p", pal.casa)}</g></g>
      ${etiqueta(4, 80, "MAYO 2024", 40)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 60, 44);
        const leds = [...el.querySelectorAll(".led")], pant = el.querySelector(".pant"), pt = el.querySelector(".pt"), nt = el.querySelector(".nt"), reg = el.querySelector(".reg");
        let t0 = 1400, fase = "actualiza";
        if (REDUCIR) { p.paso(0, 16); pt.textContent = "V2"; if (fin) { leds.forEach((l) => l.setAttribute("fill", T("salsa"))); reg.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          nt.setAttribute("opacity", Math.floor(t / 400) % 2 ? 1 : 0.4);
          if (fase === "actualiza" && t0 < 0) { pt.textContent = "V2"; pop(pant); p.ir(80); fase = fin ? "falla" : "mira"; t0 = 1800; }
          else if (fase === "mira" && t0 < 0) { p.reaccion("?"); fase = "fin"; t0 = 2800; }
          else if (fase === "falla" && t0 < 0) { leds.forEach((l) => l.setAttribute("fill", T("salsa"))); pant.setAttribute("fill", T("salsa")); pt.textContent = "ERR"; p.reaccion("!"); E.sacudir(0.8); fase = "regreso"; t0 = 900; }
          else if (fase === "regreso" && t0 < 0) { golpe(reg, { escena: E, alto: 6 }); fase = "fin"; t0 = 3200; }
          else if (fase === "fin" && t0 < 0) { leds.forEach((l) => l.setAttribute("fill", "var(--lime)")); pant.setAttribute("fill", "var(--teal)"); pt.textContent = "APP"; reiniciar([reg]); p.ir(60); fase = "actualiza"; t0 = 1400; }
        });
      },
    };
  }

  // 3 · Búnker de alerta temprana. "antes": la pantalla anuncia lanzamiento y aparecen cinco marcas. "despues": el oficial toma el teléfono,
  // reporta falsa alarma, se ven el sol y las nubes altas junto al satélite, y el contador de misiles llegados queda en cero.
  function consola(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("pared"), 3);
    const marcas = [0, 1, 2, 3, 4].map((i) => R(96 + i * 10, 30, 4, 4, T("salsa"), 'class="mis" opacity="0"')).join("");
    const extra = fin ? `<g class="sol" opacity="0">${R(130, 4, 8, 8, T("luz"))}${R(112, 10, 16, 4, T("crema-suave"))}${R(144, 10, 10, 3, T("crema-suave"))}${R(120, 2, 6, 4, T("gris"))}</g><g class="fa" opacity="0">${R(36, 4, 58, 11, T("panel"))}${txt(65, 11.5, "FALSA ALARMA", "var(--lime)", 2.8, 'text-anchor="middle"')}</g><g class="cero" opacity="0">${R(96, 46, 50, 10, T("panel"))}${txt(121, 53, "LLEGARON: 0", T("crema"), 2.6, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${R(-20, 66, 200, 24, T("suelo"))}${R(90, 18, 66, 26, T("negro"))}${R(92, 20, 62, 22, T("panel"))}
        <text class="st" x="123" y="27" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("salsa")}" opacity="0">START</text>${marcas}
        ${R(14, 52, 70, 14, T("traje"))}${R(20, 48, 8, 4, T("negro"))}${R(70, 50, 6, 3, T("salsa-clara"))}${extra}
        <g class="sujeto">${persona(pre + "-p", pal.oficial)}</g></g>
      ${etiqueta(4, 80, "26 SEP 1983", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 40, 38);
        const st = el.querySelector(".st"), mis = [...el.querySelectorAll(".mis")], sol = el.querySelector(".sol"), fa = el.querySelector(".fa"), cero = el.querySelector(".cero");
        let t0 = 900, fase = "start", k = 0;
        if (REDUCIR) { p.paso(0, 16); st.setAttribute("opacity", 1); mis.forEach((m) => m.setAttribute("opacity", 1)); if (fin) [sol, fa, cero].forEach((x) => x.setAttribute("opacity", 1)); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase !== "fin2") st.setAttribute("opacity", Math.floor(t / 300) % 2 ? 1 : 0.2);
          if (fase === "start" && t0 < 0) { if (k < mis.length) { mis[k].setAttribute("opacity", 1); pop(mis[k]); if (k === 0) E.destello(0.3); k++; t0 = 500; } else { p.reaccion("?"); fase = fin ? "piensa" : "fin"; t0 = fin ? 1400 : 3000; } }
          else if (fase === "piensa" && t0 < 0) { p.ir(64); fase = "reporta"; t0 = 1600; }
          else if (fase === "reporta" && t0 < 0) { golpe(fa, { escena: E, alto: 4 }); p.reaccion("!"); fase = "sol"; t0 = 1200; }
          else if (fase === "sol" && t0 < 0) { golpe(sol, { escena: E, alto: 4 }); golpe(cero, { escena: E, alto: 4 }); fase = "fin"; t0 = 3200; }
          else if (fase === "fin" && t0 < 0) { mis.forEach((m) => m.setAttribute("opacity", 0)); reiniciar([sol, fa, cero]); k = 0; p.ir(40); fase = "start"; t0 = 1200; }
        });
      },
    };
  }

  // 4 · Mudanza del banco. "antes": el camión lleva cajas del edificio viejo al nuevo. "despues": fila de clientes frente a un error,
  // un centro de datos en rojo y el calendario avanza a diciembre.
  function mudanza(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 50);
    const edificio = (x, t, col) => `${R(x, 18, 34, 52, T(col))}${[0, 1, 2].map((r) => [0, 1, 2].map((q) => R(x + 4 + q * 10, 24 + r * 12, 6, 6, T("ventana"), 'opacity=".7"')).join("")).join("")}${txt(x + 17, 16, t, T("crema"), 2.6, 'text-anchor="middle"')}`;
    const dc = `<rect x="128" y="56" width="10" height="14" fill="var(--teal)"/><rect class="dc2" x="140" y="56" width="10" height="14" fill="var(--teal)"/>`;
    const camion = `<g class="cam">${R(0, 58, 26, 10, T("crema-suave"))}${R(26, 61, 8, 7, T("anil-gris"))}${R(4, 68, 5, 4, T("negro"))}${R(24, 68, 5, 4, T("negro"))}${R(4, 60, 6, 5, T("madera-clara"))}${R(12, 60, 6, 5, T("madera-clara"))}</g>`;
    const fila = fin ? [0, 1, 2, 3].map((i) => `<g class="cli" opacity="0">${R(72 + i * 8, 60, 5, 10, T(i % 2 ? "rosa-oscuro" : "anil-gris"))}${R(73 + i * 8, 56, 3, 4, T("piel"))}</g>`).join("") + `<g class="err" opacity="0">${R(70, 34, 30, 12, T("panel"))}${txt(85, 42, "ERROR", T("salsa"), 3, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("piedra-oscura"))}${edificio(4, "LLOYDS", "gris")}${edificio(118, "PROTEO", "anil-gris")}${dc}${camion}${fila}
        <g class="cal">${R(56, 4, 48, 11, T("papel"))}<text class="ct" x="80" y="11.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("tinta")}">VIE 20 ABR</text></g></g>
      ${etiqueta(4, 80, "ABRIL 2018", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const cam = el.querySelector(".cam"), ct = el.querySelector(".ct"), dc2 = el.querySelector(".dc2"), cli = [...el.querySelectorAll(".cli")], err = el.querySelector(".err");
        let x = 30, t0 = 600, fase = "viaja", k = 0;
        const MES = ["LUN 23 ABR", "JUN 2018", "SEP 2018", "DIC 2018"];
        cam.setAttribute("transform", "translate(30 0)");
        if (REDUCIR) { cam.setAttribute("transform", "translate(84 0)"); if (fin) { cli.forEach((q) => q.setAttribute("opacity", 1)); err.setAttribute("opacity", 1); dc2.setAttribute("fill", T("salsa")); ct.textContent = "DIC 2018"; } return; }
        E.loop((t, dt) => {
          t0 -= dt;
          if (fase === "viaja") { x = Math.min(84, x + dt * 0.02); cam.setAttribute("transform", `translate(${Math.round(x)} 0)`); if (x >= 84) { ct.textContent = fin ? "LUN 23 ABR" : "DOM 22 ABR"; pop(ct); fase = fin ? "falla" : "fin"; t0 = fin ? 600 : 3000; } }
          else if (fase === "falla" && t0 < 0) { dc2.setAttribute("fill", T("salsa")); golpe(err, { escena: E, alto: 6 }); fase = "fila"; t0 = 600; }
          else if (fase === "fila" && t0 < 0) { if (k < cli.length) { cli[k].setAttribute("opacity", 1); pop(cli[k]); k++; t0 = 300; } else { fase = "meses"; k = 1; t0 = 700; } }
          else if (fase === "meses" && t0 < 0) { if (k < MES.length) { ct.textContent = MES[k]; pop(ct); k++; t0 = 800; } else { fase = "fin"; t0 = 2800; } }
          else if (fase === "fin" && t0 < 0) { x = 30; cam.setAttribute("transform", "translate(30 0)"); ct.textContent = "VIE 20 ABR"; dc2.setAttribute("fill", "var(--teal)"); reiniciar([err]); cli.forEach((q) => q.setAttribute("opacity", 0)); k = 0; fase = "viaja"; t0 = 600; }
        });
      },
    };
  }

  const FABRICAS = { reto: (m) => reto("r1" + m[0], m), bocinas: (m) => bocinas("r2" + m[0], m), consola: (m) => consola("r3" + m[0], m), mudanza: (m) => mudanza("r4" + m[0], m) };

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
