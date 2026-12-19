// Capa arcade de «Generalización»: Boston 2016, Grandes Ligas 1970.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor de la capa arcade copiado del modelo N3 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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

  // ---------- escenas de Generalización ----------
  const pal = {
    analista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    bateador: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("blanco"), pantSom: T("crema-suave"), pelo: T("negro"), sombrero: T("tinta"), sombreroLuz: T("anil-gris") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;

  // 1 · Oficina de Quantopian: un monitor dibuja la curva de ganancias del backtest.
  // "antes": la curva solo sube. "despues": al cruzar la línea de «en vivo», se aplana y baja.
  function bolsa(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("cielo-bajo"), 4, 40, 112, 156);
    let sky = ""; [[114, 22, 6], [122, 14, 5], [129, 26, 8], [139, 18, 6], [147, 24, 7]].forEach(([x, y, w]) => (sky += R(x, y, w, 40 - y, T("sombra")) + R(x + 1, y + 3, 1, 1, T("ventana"))));
    const monitor = R(14, 8, 84, 46, T("tinta")) + R(16, 10, 80, 42, T("sombra")) + R(52, 54, 8, 6, T("gris")) + R(44, 60, 24, 2, T("gris"));
    let rejilla = ""; for (let i = 0; i < 4; i++) rejilla += R(16, 18 + i * 9, 80, 1, T("panel"));
    let seg = ""; for (let i = 0; i < 38; i++) seg += R(18 + i * 2, 0, 2, 2, T("lime-x"), `class="sg" opacity="0"`);
    const linea = fin ? `${R(64, 12, 1, 38, T("comal"), 'class="vivo" opacity="0"')}${txt(66, 16, "EN VIVO", T("comal-claro"), 2.4, 'class="vivot" opacity="0"')}` : "";
    const cartel = `<g class="cartel" opacity="0">${R(18, 12, fin ? 44 : 40, 9, T("panel"))}${txt(20, 18.5, fin ? "R2 &lt; 0.025" : "BACKTEST OK", T("crema"), 3, "")}</g>`;
    const escritorio = R(4, 62, 104, 3, T("madera-clara")) + R(8, 65, 3, 11, T("madera")) + R(100, 65, 3, 11, T("madera"));
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c.rects}${sky}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 132, 86, T("morado"))}${R(156, -10, 30, 86, T("morado"))}${R(112, -10, 44, 14, T("morado"))}${R(112, 40, 44, 36, T("morado"))}${R(110, 2, 48, 2, T("madera-clara"))}${R(110, 40, 48, 2, T("madera"))}
        ${monitor}${rejilla}${seg}${linea}${cartel}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${escritorio}<g class="sujeto">${persona(pre + "-p", pal.analista)}</g></g>
      ${etiqueta(4, 80, "BOSTON 2016", 48)}`.replace(/var\(--tq-lime-x\)/g, "var(--lime)");
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 112, 48); p.st.dir = -1;
        const sg = [...el.querySelectorAll(".sg")], cartel = el.querySelector(".cartel"), vivo = el.querySelector(".vivo"), vivot = el.querySelector(".vivot");
        let k = 0, y = 46, t0 = 500;
        const ys = [];
        const reset = () => { k = 0; y = 46; ys.length = 0; sg.forEach((s) => s.setAttribute("opacity", 0)); cartel.style.opacity = 0; if (vivo) { vivo.setAttribute("opacity", 0); vivot.setAttribute("opacity", 0); } };
        const paso = () => {
          const enVivo = fin && k >= 23;
          y += enVivo ? (Math.random() < 0.5 ? 1.2 : -0.6) * (Math.random() < 0.5 ? 1 : 0.6) : -0.9 + (Math.random() - 0.4) * 1.2;
          y = Math.max(12, Math.min(48, y));
          sg[k].setAttribute("y", Math.round(y)); sg[k].setAttribute("opacity", 1); sg[k].setAttribute("fill", enVivo ? T("salsa") : "var(--lime)");
          if (fin && k === 23) { vivo.setAttribute("opacity", 1); vivot.setAttribute("opacity", 1); pop(vivot); p.reaccion("?"); }
          k++;
        };
        if (REDUCIR) { p.paso(0, 16); while (k < sg.length) paso(); cartel.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          t0 -= dt;
          if (t0 < 0) {
            if (k < sg.length) { paso(); t0 = 140; }
            else if (cartel.style.opacity !== "1") { golpe(cartel, { escena: E, alto: 6 }); p.reaccion("!"); p.ir(p.st.x > 108 ? 100 : 112); t0 = 3000; cartel.style.opacity = "1"; }
            else { reset(); t0 = 600; }
          }
        });
      },
    };
  }

  // 2 · Estadio en 1970: el bateador, la bola y el marcador con el promedio tras 45 turnos.
  // "antes": el marcador sube y baja con cada turno hasta .400. "despues": muestra .400, el jalón a .294 y el real .346.
  function estadio(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("vidrio"), T("anil-gris"), -10, 30);
    let gradas = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 46; i++) gradas += R(-20 + i * 4 + (r % 2) * 2, 24 + r * 4, 2, 2, T(["rosa", "anil", "crema", "comal", "vidrio"][(i * 7 + r * 3) % 5]), 'opacity=".8"');
    const pasto = R(-20, 42, 200, 48, T("cafe")) + R(-20, 42, 200, 2, T("madera")) + R(30, 50, 110, 26, T("suadero"), 'opacity=".35"');
    const marcador = `${R(100, 2, 58, 24, T("tinta"))}${R(100, 2, 58, 1, T("anil-gris"))}${txt(104, 9, "CLEMENTE", T("comal-claro"), 2.6)}${texto("tb", 104, 15.5, "TURNOS 0", T("crema-suave"), 2.4)}${texto("av", 104, 23.5, ".000", T("crema"), 4.4)}${fin ? texto("av2", 154, 23.5, "", "var(--lime)", 2.6, 'text-anchor="end"') : ""}`;
    const plato = R(60, 70, 6, 2, T("blanco"));
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${R(-20, 22, 200, 20, T("pared"))}${gradas}</g>
      <g class="capa" data-f="0.6">${marcador}</g>
      <g class="capa" data-f="1">${pasto}${plato}<g class="sujeto">${persona(pre + "-p", pal.bateador)}</g>${R(0, 0, 2, 2, T("blanco"), 'class="bola" opacity="0"')}
        <g class="bat">${R(54, 52, 2, 12, T("madera-clara"))}</g></g>
      ${etiqueta(4, 80, "TEMPORADA 1970", 62)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 44, 44);
        const bola = el.querySelector(".bola"), bat = el.querySelector(".bat"), av = el.querySelector(".av"), tb = el.querySelector(".tb"), av2 = el.querySelector(".av2");
        // 45 turnos con 18 hits, como Clemente: el orden de hits es al azar
        let turnos = 0, hits = 0, bx = 170, t0 = 400, fase = "lanza", orden = [];
        const nuevaRacha = () => { orden = Array.from({ length: 45 }, (_, i) => i < 18).sort(() => Math.random() - 0.5); turnos = 0; hits = 0; };
        nuevaRacha();
        if (REDUCIR) { p.paso(0, 16); tb.textContent = "TURNOS 45"; av.textContent = ".400"; if (av2) av2.textContent = "REAL .346"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "lanza") {
            bola.setAttribute("opacity", 1); bx -= dt * 0.25; bola.setAttribute("x", Math.round(bx)); bola.setAttribute("y", Math.round(58 + Math.sin(bx / 20)));
            if (bx < 60) {
              const hit = orden[turnos]; turnos++; if (hit) hits++;
              bat.setAttribute("transform", "rotate(-70 55 63)"); setTimeout(() => bat.removeAttribute("transform"), 180);
              tb.textContent = `TURNOS ${turnos}`; av.textContent = (hits / turnos).toFixed(3).replace(/^0/, "");
              if (hit) { p.reaccion("!"); fase = "vuela"; } else { bola.setAttribute("opacity", 0); fase = "espera"; t0 = 120; }
            }
          } else if (fase === "vuela") {
            bx += dt * 0.15; bola.setAttribute("x", Math.round(bx)); bola.setAttribute("y", Math.round(58 - (bx - 60) * 0.4));
            if (bx > 160) { bola.setAttribute("opacity", 0); fase = "espera"; t0 = 120; }
          } else if (fase === "espera" && t0 < 0) {
            if (turnos >= 45) {
              golpe(av, { escena: E, alto: 6 });
              if (fin) { setTimeout(() => { av.textContent = ".294"; pop(av); av.setAttribute("fill", T("comal-claro")); }, 1200); setTimeout(() => { av2.textContent = "REAL .346"; pop(av2); p.reaccion("?"); }, 2400); }
              fase = "fin"; t0 = fin ? 5200 : 2600;
            } else { bx = 170; fase = "lanza"; }
          } else if (fase === "fin" && t0 < 0) { nuevaRacha(); av.setAttribute("fill", T("crema")); if (av2) av2.textContent = ""; bx = 170; fase = "lanza"; }
        });
      },
    };
  }

  const FABRICAS = { bolsa: (m) => bolsa("bo" + m[0], m), estadio: (m) => estadio("es" + m[0], m) };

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
