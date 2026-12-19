// Capa arcade de «Formatos modernos»: genes 2020, Reddit 2015, Okta 2024.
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


  // ---------- utilidades de escena del nivel 5 ----------
  const NS = "http://www.w3.org/2000/svg";
  function nodo(padre, html, clase = "") { const g = document.createElementNS(NS, "g"); if (clase) g.setAttribute("class", clase); g.innerHTML = html; padre.appendChild(g); return g; }
  // Objetos que vuelan en arco de un punto a otro (cheques, monedas, tarjetas).
  function volar(lista, el, x0, y0, x1, y1, dur, arco, fin) { lista.push({ el, x0, y0, x1, y1, t: 0, dur, arco, fin }); el.setAttribute("transform", `translate(${x0} ${y0})`); }
  function mover(lista, dt) {
    for (let i = lista.length - 1; i >= 0; i--) {
      const o = lista[i]; o.t += dt; const k = Math.min(1, o.t / o.dur);
      const x = o.x0 + (o.x1 - o.x0) * k, y = o.y0 + (o.y1 - o.y0) * k - Math.sin(Math.PI * k) * o.arco;
      o.el.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`);
      if (k >= 1) { lista.splice(i, 1); if (o.fin) o.fin(); }
    }
  }
  const tx = (x, y, s, f, size, cls = "", ex = "") => `<text ${cls ? `class="${cls}"` : ""} x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  function tablero(x, y, w, titulo, cls, color = T("comal-claro")) {
    return `${R(x, y, w, 15, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 14, w, 1, T("sombra"))}${R(x + 2, y + 2, 1, 1, T("oro"))}${R(x + w - 3, y + 2, 1, 1, T("oro"))}${tx(x + w / 2, y + 6, titulo, T("crema-suave"), 2.6, "", 'text-anchor="middle"')}${tx(x + w / 2, y + 12.5, "0", color, 4.2, cls, 'text-anchor="middle"')}`;
  }
  const ROPA = [["anil", "vidrio", "anil-gris"], ["salsa", "salsa-clara", "rosa-oscuro"], ["comal", "comal-claro", "naranja"], ["rosa", "salsa-clara", "rosa-oscuro"], ["suadero", "madera-clara", "cafe"]];
  function vestir(svg, id, k) { const c = ROPA[k % ROPA.length], rs = svg.querySelectorAll(`#${id} .tronco > rect`); if (rs[0]) rs[0].setAttribute("fill", T(c[0])); if (rs[1]) rs[1].setAttribute("fill", T(c[1])); if (rs[2]) rs[2].setAttribute("fill", T(c[2])); }


  const pal = {
    cientifica: { saco: T("blanco"), sacoLuz: T("blanco"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
    investigador: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    ingeniero: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
  };

  // 1 · Laboratorio: la lista de genes en pantalla; algunas celdas se vuelven fechas.
  // "antes": las celdas se convierten y la investigadora duda. "despues": el pizarrón cambia los nombres y las celdas ya no se convierten.
  function laboratorio(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("teal-soft, #e2f2ef"), T("piedra"), 3);
    const GEN = ["SEPT1", "TP53", "MARCH1", "BRCA1", "SEPT9"], NUEVO = ["SEPTIN1", "TP53", "MARCHF1", "BRCA1", "SEPTIN9"];
    const FECHA = ["1-SEP", null, "1-MAR", null, "9-SEP"];
    let celdas = ""; GEN.forEach((g, i) => { celdas += `<g class="celda" data-i="${i}">${R(62, 18 + i * 8, 46, 7, T("blanco"))}<text class="ct" x="65" y="${23.5 + i * 8}" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("tinta")}">${g}</text></g>`; });
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 52, 200, 2, T("madera"))}
        ${R(6, 6, 44, 28, T("tinta"))}${R(8, 8, 40, 24, T("panel"))}
        <g class="piz1">${tx(28, 16, "SEPT1", T("crema"), 3.2, "", 'text-anchor="middle"')}${tx(28, 26, "MARCH1", T("crema"), 3.2, "", 'text-anchor="middle"')}</g>
        <g class="piz2" opacity="0">${tx(28, 16, "SEPTIN1", T("lime, #c8f36a"), 3.2, "", 'text-anchor="middle"')}${tx(28, 26, "MARCHF1", T("lime, #c8f36a"), 3.2, "", 'text-anchor="middle"')}</g>
        ${R(120, 8, 10, 20, T("vidrio"), 'opacity=".7"')}${R(122, 4, 6, 4, T("vidrio"))}${R(134, 14, 8, 14, T("salsa-clara"), 'opacity=".7"')}${R(136, 10, 4, 4, T("salsa-clara"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        ${R(56, 10, 58, 52, T("gris"))}${R(58, 12, 54, 48, T("anil-gris"))}${R(60, 14, 50, 44, T("tinta"))}${celdas}${R(76, 62, 18, 4, T("gris"))}${R(70, 66, 30, 2, T("gris"))}
        ${R(40, 68, 90, 4, T("madera-clara"))}${R(44, 72, 4, 4, T("madera"))}${R(122, 72, 4, 4, T("madera"))}
        <g class="sujeto">${persona(pre + "-p", pal.cientifica)}</g>
        <g class="banner" opacity="0">${R(20, 30, 120, 13, T("tinta"))}${R(20, 30, 120, 1, T("lime, #c8f36a"))}${tx(80, 38.5, "27 GENES RENOMBRADOS", T("lime, #c8f36a"), 3.2, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "LABORATORIO 2020", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 126, 48); p.st.dir = -1;
        const celdas = [...el.querySelectorAll(".celda")], piz1 = el.querySelector(".piz1"), piz2 = el.querySelector(".piz2"), banner = el.querySelector(".banner");
        let k = 0, t0 = 900, fase = "abre";
        const pon = (i, txtv, mal) => { const c = celdas[i]; c.querySelector(".ct").textContent = txtv; c.querySelector("rect").setAttribute("fill", mal ? T("salsa-clara") : T("blanco")); };
        if (REDUCIR) { p.paso(0, 16); if (!fin) FECHA.forEach((f, i) => f && pon(i, f, true)); else { NUEVO.forEach((g, i) => pon(i, g, false)); piz1.setAttribute("opacity", 0); piz2.setAttribute("opacity", 1); banner.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "abre" && t0 < 0) {
            t0 = 650;
            if (k < celdas.length) { const i = k++; pop(celdas[i]); if (FECHA[i]) { setTimeout(() => { pon(i, FECHA[i], true); pop(celdas[i]); E.destello(0.08); }, 300); } }
            else { fase = fin ? "renombra" : "duda"; t0 = 500; }
          } else if (fase === "duda" && t0 < 0) { p.ir(112); p.reaccion("?"); fase = "fin"; t0 = 3200; }
          else if (fase === "renombra" && t0 < 0) { piz1.setAttribute("opacity", 0); piz2.setAttribute("opacity", 1); golpe(piz2, { escena: E, alto: 6 }); p.reaccion("!"); celdas.forEach((c, i) => setTimeout(() => { pon(i, NUEVO[i], false); pop(c); }, 300 + i * 120)); setTimeout(() => { golpe(banner, { escena: E, alto: 10 }); E.sacudir(1); }, 900); fase = "fin"; t0 = 3800; }
          else if (fase === "fin" && t0 < 0) {
            celdas.forEach((c, i) => pon(i, GEN[i], false)); piz1.setAttribute("opacity", 1); piz2.setAttribute("opacity", 0); piz2.style.opacity = ""; banner.style.opacity = 0; p.ir(126); k = 0; fase = "abre"; t0 = 900;
          }
        });
      },
    };
  }

  // 2 · Lotes: el servidor manda paquetes de cien que llenan un anaquel; algunos se pierden.
  // "antes": el anaquel se llena y el letrero dice TODOS. "despues": la lupa recorre el anaquel y marca huecos que se juntan en un tramo.
  function lotesEsc(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 5);
    let leds = ""; for (let i = 0; i < 6; i++) leds += R(12 + (i % 2) * 8, 28 + Math.floor(i / 2) * 10, 3, 2, T("comal"), `class="led" data-i="${i}"`);
    let slots = ""; for (let i = 0; i < 30; i++) { const x = 70 + (i % 10) * 8, y = 18 + Math.floor(i / 10) * 16; slots += `${R(x, y + 10, 7, 1, T("madera"))}<g class="slot" data-i="${i}" opacity="0">${R(x, y + 2, 7, 8, T("comal"))}${R(x, y + 2, 7, 1, T("comal-claro"))}${R(x + 3, y + 5, 1, 2, T("cafe"))}</g><g class="hueco" data-i="${i}" opacity="0">${R(x, y + 2, 7, 8, "none", `stroke="${T("salsa")}" stroke-width="1"`)}</g>`; }
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.5">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(66, 14, 88, 52, T("madera"))}${R(68, 16, 84, 48, T("cafe-oscuro"))}${slots}
        <g class="letrero">${R(92, 4, 40, 9, T("panel"))}${tx(112, 10.5, "TODOS", T("comal-claro"), 3, "", 'text-anchor="middle"')}</g></g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        ${R(6, 22, 26, 54, T("tinta"))}${R(6, 22, 26, 2, T("gris"))}${leds}${R(10, 60, 18, 2, T("gris"))}${R(10, 66, 18, 2, T("gris"))}${tx(19, 19, "API", T("crema-suave"), 3, "", 'text-anchor="middle"')}
        <g class="sujeto">${persona(pre + "-p", pal.investigador)}</g><g class="vuelan"></g>
        <g class="lupa" opacity="0">${R(0, 0, 10, 10, "none", `stroke="${T("crema")}" stroke-width="2"`)}${R(9, 9, 4, 2, T("madera-clara"))}</g>
        <g class="banner" opacity="0">${R(30, 70, 100, 10, T("tinta"))}${R(30, 70, 100, 1, T("salsa"))}${tx(80, 77, "HUECOS EN RÁFAGAS", T("salsa"), 3, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "REDDIT 2015", 50)}`;
    const PIERDE = [3, 13, 14, 15, 17, 26]; // tramo con huecos juntos (ilustrativo)
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 40, 48);
        const slotsE = [...el.querySelectorAll(".slot")], huecos = [...el.querySelectorAll(".hueco")], leds = [...el.querySelectorAll(".led")];
        const vuelan = el.querySelector(".vuelan"), lupa = el.querySelector(".lupa"), banner = el.querySelector(".banner"), letrero = el.querySelector(".letrero");
        const aire = []; let k = 0, t0 = 400, fase = "manda", j = 0;
        const pos = (i) => [70 + (i % 10) * 8, 18 + Math.floor(i / 10) * 16 + 2];
        if (REDUCIR) { p.paso(0, 16); slotsE.forEach((s, i) => !PIERDE.includes(i) && s.setAttribute("opacity", 1)); if (fin) { PIERDE.forEach((i) => huecos[i].setAttribute("opacity", 1)); banner.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt); t0 -= dt;
          leds.forEach((l, i) => l.setAttribute("fill", (Math.floor(t / 180) + i) % 3 ? T("comal") : T("luz")));
          if (fase === "manda" && t0 < 0) {
            t0 = 260;
            if (k < 30) {
              const i = k++, [x, y] = pos(i), pq = nodo(vuelan, R(0, 0, 7, 8, T("comal")) + R(0, 0, 7, 1, T("comal-claro")));
              if (PIERDE.includes(i)) volar(aire, pq, 30, 40, 50 + (i % 3) * 4, 30, 400, 12, () => { pq.remove(); const puf = nodo(vuelan, R(48 + (i % 3) * 4, 30, 3, 3, T("crema-suave"))); pop(puf); setTimeout(() => puf.remove(), 300); });
              else volar(aire, pq, 30, 40, x, y, 600, 16, () => { pq.remove(); slotsE[i].setAttribute("opacity", 1); pop(slotsE[i]); });
            } else { fase = fin ? "lupa" : "duda"; t0 = 900; pop(letrero); }
          } else if (fase === "duda" && t0 < 0) { p.reaccion("?"); fase = "fin"; t0 = 3000; }
          else if (fase === "lupa") {
            lupa.setAttribute("opacity", 1);
            if (t0 < 0) { t0 = 140;
              if (j < 30) { const [x, y] = pos(j); lupa.setAttribute("transform", `translate(${x - 2} ${y - 1})`); if (PIERDE.includes(j)) { huecos[j].setAttribute("opacity", 1); pop(huecos[j]); E.destello(0.1); } j++; }
              else { lupa.setAttribute("opacity", 0); golpe(banner, { escena: E, alto: 8 }); E.sacudir(1); p.reaccion("!"); fase = "fin"; t0 = 3400; }
            }
          } else if (fase === "fin" && t0 < 0) {
            slotsE.forEach((s) => s.setAttribute("opacity", 0)); huecos.forEach((h) => h.setAttribute("opacity", 0)); banner.style.opacity = 0; k = 0; j = 0; fase = "manda"; t0 = 600;
          }
        });
      },
    };
  }

  // 3 · Almacén: archivos chiquitos bajan por una banda hacia un almacén que cobra por cada uno.
  // "antes": todo entra al almacén y salen monedas. "despues": patitos procesan cada archivo antes y casi no salen monedas.
  function almacen(pre, modo) {
    const fin = modo === "despues";
    const cielo1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 60);
    let banda = ""; for (let i = 0; i < 14; i++) banda += R(4 + i * 8, 46, 6, 1, T("gris"), `class="rod" data-i="${i}"`);
    const pato = (x) => `<g class="pato" transform="translate(${x} 36)">${R(0, 3, 7, 4, T("ventana"))}${R(4, 0, 4, 4, T("ventana"))}${R(8, 1, 2, 1, T("comal"))}${R(6, 1, 1, 1, T("negro"))}${R(1, 7, 1, 2, T("comal"))}${R(5, 7, 1, 2, T("comal"))}</g>`;
    const svg = `<defs>${cielo1.defs}</defs>
      <g class="capa" data-f="0.3">${cielo1.rects}${R(-20, 60, 200, 30, T("noche"))}</g>
      <g class="capa" data-f="0.7">${R(112, 14, 46, 46, T("pared"))}${R(108, 10, 54, 6, T("anil-gris"))}${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => R(116 + c * 10, 22 + r * 10, 6, 5, T("ventana"))).join("")).join("")}${tx(135, 14.5, "ALMACÉN", T("crema"), 2.6, "", 'text-anchor="middle"')}${R(128, 50, 14, 10, T("tinta"))}
        ${tablero(4, 2, 50, "$ POR DÍA", "cn1", T("comal-claro"))}</g>
      <g class="capa" data-f="1">${R(-20, 60, 200, 30, T("suelo"))}${R(-20, 60, 200, 1, T("pared"))}
        ${R(2, 47, 112, 4, T("traje"))}${banda}${R(6, 51, 3, 9, T("gris"))}${R(104, 51, 3, 9, T("gris"))}
        ${fin ? pato(30) + pato(58) + pato(84) : ""}
        <g class="sujeto">${persona(pre + "-p", pal.ingeniero)}</g><g class="vuelan"></g>
        <g class="banner" opacity="0">${R(14, 18, 92, 13, T("tinta"))}${R(14, 18, 92, 1, T("lime, #c8f36a"))}${tx(60, 26.5, "7.5 BILLONES", T("lime, #c8f36a"), 4, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "OKTA 2024", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 60, 58); p.st.dir = 1;
        const vuelan = el.querySelector(".vuelan"), cn1 = el.querySelector(".cn1"), banner = el.querySelector(".banner"), rods = [...el.querySelectorAll(".rod")], patos = [...el.querySelectorAll(".pato")];
        const aire = []; let k = 0, t0 = 300, fase = "fluye", gasto = 0;
        if (REDUCIR) { p.paso(0, 16); cn1.textContent = fin ? "40" : "2000"; if (fin) banner.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt); t0 -= dt;
          rods.forEach((r, i) => r.setAttribute("x", 4 + ((i * 8 + Math.floor(t / 40)) % 112)));
          if (fase === "fluye" && t0 < 0) {
            t0 = 330;
            if (k < 24) {
              const i = k++, arch = nodo(vuelan, R(0, 0, 5, 6, T("papel")) + R(0, 0, 5, 1, T("anil")) + R(1, 2, 3, 1, T("gris")));
              if (fin) {
                const d = patos[i % 3], dx = +d.getAttribute("transform").match(/\d+/)[0];
                volar(aire, arch, -6, 40, dx + 1, 32, 700, 4, () => {
                  arch.remove(); pop(d);
                  const blq = nodo(vuelan, R(0, 0, 4, 3, T("lime, #c8f36a")));
                  volar(aire, blq, dx + 2, 32, 130, 50, 600, 14, () => { blq.remove(); gasto += 2; cn1.textContent = String(gasto); });
                });
              } else {
                volar(aire, arch, -6, 40, 132, 50, 1300, 6, () => {
                  arch.remove(); gasto += 85; cn1.textContent = String(gasto);
                  const m = nodo(vuelan, R(0, 0, 3, 3, T("oro")) + R(1, 1, 1, 1, T("luz")));
                  volar(aire, m, 135, 50, 20 + Math.random() * 30, 12, 700, 20, () => m.remove());
                });
              }
            } else { fase = "cierre"; t0 = 1500; }
          } else if (fase === "cierre" && t0 < 0) {
            if (fin) { golpe(banner, { escena: E, alto: 10 }); E.sacudir(1); p.reaccion("!"); } else { p.reaccion("$"); setTimeout(() => p.reaccion("?"), 1000); }
            fase = "fin"; t0 = 3400;
          } else if (fase === "fin" && t0 < 0) { banner.style.opacity = 0; gasto = 0; cn1.textContent = "0"; k = 0; fase = "fluye"; t0 = 300; }
        });
      },
    };
  }

  const FABRICAS = { laboratorio: (m) => laboratorio("f1" + m[0], m), lotes: (m) => lotesEsc("f2" + m[0], m), almacen: (m) => almacen("f3" + m[0], m) };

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
