// Capa arcade de «Muestreo»: Chicago 1948, Nueva York 2012, Edimburgo 1744.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor de la capa arcade copiado del modelo N3·T1 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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

  // ---------- escenas de Muestreo ----------
  const pal = {
    prensista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("papel"), sombreroLuz: T("blanco") },
    maestra: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    ministro: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("crema-suave") },
  };

  // 1 · Noche de elección de 1948: la rotativa escupe la primera edición antes de que termine el conteo.
  // "antes": el marcador con los dos nombres, que titubea sin inclinarse, y el titular tapado. "despues": el titular real y el conteo que se voltea.
  function imprenta(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("ladrillo"), T("cafe"), 5), luz = pat(`${pre}-lz`, "", T("luz"), 3);
    let rodillos = ""; for (let i = 0; i < 3; i++) { const x = 30 + i * 22; rodillos += `<g class="rod" data-x="${x}">${R(x, 34, 16, 16, T("gris"))}${R(x, 34, 16, 2, T("anil-gris"))}${R(x, 48, 16, 2, T("sombra"))}<g class="raya">${R(x + 2, 36, 2, 12, T("tinta"))}${R(x + 9, 36, 2, 12, T("tinta"))}</g></g>`; }
    const maquina = R(24, 30, 72, 26, T("tinta")) + R(24, 30, 72, 2, T("gris")) + rodillos + R(26, 56, 68, 4, T("traje")) + R(30, 60, 6, 16, T("traje")) + R(84, 60, 6, 16, T("traje"));
    let banda = ""; for (let i = 0; i < 8; i++) banda += R(0, 0, 6, 2, T("papel"), `class="hoja" opacity=".9"`);
    let pila = ""; for (let i = 0; i < 10; i++) pila += R(108, 72 - i * 2, 20, 2, i % 2 ? T("papel") : T("papel-sombra"), `class="pl" opacity="0"`);
    const radio = R(136, 22, 18, 12, T("madera")) + R(138, 24, 8, 8, T("cafe-oscuro")) + R(148, 25, 4, 2, T("oro")) + R(148, 29, 4, 2, T("oro"));
    const marcador = fin
      ? `<g>${R(128, 38, 30, 20, T("panel"))}${R(128, 38, 30, 1, T("anil-gris"))}${txt(130, 44, "TRUMAN", T("crema"), 2.6)}${txt(130, 53, "DEWEY", T("crema"), 2.6)}${R(130, 45, 2, 3, T("anil"), 'class="bt"')}${R(130, 54, 2, 3, T("salsa"), 'class="bd"')}</g>`
      : `<g>${R(128, 38, 30, 20, T("panel"))}${R(128, 38, 30, 1, T("anil-gris"))}${txt(130, 44, "TRUMAN", T("crema"), 2.6)}${txt(130, 53, "DEWEY", T("crema"), 2.6)}${R(130, 45, 2, 3, T("anil"), 'class="bt"')}${R(130, 54, 2, 3, T("salsa"), 'class="bd"')}</g>`;
    const periodico = fin
      ? `<g class="diario" opacity="0">${R(44, 6, 72, 22, T("papel"))}${R(44, 6, 72, 1, T("blanco"))}${R(44, 27, 72, 1, T("papel-sombra"))}${txt(80, 11, "CHICAGO DAILY TRIBUNE", T("tinta"), 2.4, 'text-anchor="middle"')}${R(46, 12, 68, 1, T("tinta"))}${txt(80, 18.5, "DEWEY DEFEATS", T("tinta"), 4.6, 'text-anchor="middle"')}${txt(80, 25, "TRUMAN", T("tinta"), 4.6, 'text-anchor="middle"')}</g>`
      : `<g class="diario" opacity="0">${R(44, 6, 72, 22, T("papel"))}${R(44, 6, 72, 1, T("blanco"))}${R(44, 27, 72, 1, T("papel-sombra"))}${txt(80, 11, "PRIMERA EDICION", T("tinta"), 2.4, 'text-anchor="middle"')}${R(46, 12, 68, 1, T("tinta"))}${R(52, 14.5, 56, 4, T("tinta"), 'opacity=".3"')}${txt(80, 25, "? ? ?", T("salsa"), 4, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}${luz}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 0, 200, 3, T("cafe-oscuro"))}${radio}${marcador}${R(4, 10, 14, 18, T("vidrio"))}${R(4, 10, 14, 18, T("ventana-noche"), 'opacity=".7"')}${R(10, 10, 1, 18, T("cafe-oscuro"))}</g>
      <g class="capa" data-f="0.7">${R(20, 0, 2, 20, T("gris"))}${R(14, 20, 14, 3, T("gris"))}<g class="foco">${R(16, 23, 10, 2, T("luz"))}${R(6, 25, 30, 50, `url(#${pre}-lz)`)}</g></g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${maquina}${banda}${pila}
        <g class="sujeto">${persona(pre + "-p", pal.prensista)}</g>${periodico}</g>
      ${etiqueta(4, 80, "CHICAGO 1948", 52)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 132, 48); p.st.dir = -1;
        const rayas = [...el.querySelectorAll(".raya")], hojas = [...el.querySelectorAll(".hoja")].map((h, i) => ({ h, x: 94 + i * 2, on: false }));
        const pl = [...el.querySelectorAll(".pl")], diario = el.querySelector(".diario"), foco = el.querySelector(".foco");
        const bt = el.querySelector(".bt"), bd = el.querySelector(".bd");
        let n = 0, t0 = 600, fase = "imprime", conteo = 0;
        if (REDUCIR) { p.paso(0, 16); pl.forEach((x) => x.setAttribute("opacity", 1)); diario.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          rayas.forEach((r, i) => r.setAttribute("transform", `translate(${Math.floor(t / 60 + i) % 5} 0)`));
          foco.setAttribute("opacity", Math.random() < 0.05 ? 0.6 : 1);
          conteo = Math.min(1, conteo + dt / 16000);
          if (fin) { // el conteo de la radio: Dewey arranca adelante, Truman lo alcanza con la noche
            bt.setAttribute("width", Math.round(4 + conteo * 20)); bd.setAttribute("width", Math.round(14 + conteo * 4));
          } else if (Math.random() < 0.04) { // antes: el conteo titubea, sin inclinarse hacia nadie
            bt.setAttribute("width", ri(8, 18)); bd.setAttribute("width", ri(8, 18));
          }
          if (fase === "imprime") {
            hojas.forEach((o, i) => { o.x += dt * 0.03; if (o.x > 108) o.x = 94; o.h.setAttribute("x", Math.round(o.x)); o.h.setAttribute("y", 58 - ((i * 3) % 4)); });
            t0 -= dt; if (t0 < 0) { t0 = 520; if (n < pl.length) { pl[n].setAttribute("opacity", 1); pop(pl[n]); n++; } else { fase = "titular"; golpe(diario, { escena: E, alto: 12 }); t0 = 1500; } }
          } else if (fase === "titular") { t0 -= dt; if (t0 < 0) { p.ir(112); fase = "lee"; t0 = 1600; } }
          else if (fase === "lee") { t0 -= dt; if (t0 < 0 && conteo >= 1) { if (fin) { p.reaccion("!"); E.sacudir(1); } else p.reaccion("?"); fase = "fin"; t0 = 2600; } }
          else if (fase === "fin") { t0 -= dt; if (t0 < 0) { diario.style.opacity = 0; pl.forEach((x) => x.setAttribute("opacity", 0)); n = 0; conteo = 0; p.ir(132); fase = "imprime"; t0 = 600; } }
        });
      },
    };
  }

  // 2 · Nueva York: misma maestra, cada año otro grupo, y el tablero del lugar brinca.
  // "antes": sin periódico. "despues": el ranking sale en el periódico, con nombres.
  function salonClases(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 4);
    const pizarron = R(10, 10, 60, 30, T("madera")) + R(12, 12, 56, 26, T("tinta")) + txt(16, 20, "3er GRADO", T("crema-suave"), 3.2) + R(16, 26, 30, 1, T("crema-suave"), 'opacity=".5"') + R(16, 31, 22, 1, T("crema-suave"), 'opacity=".5"');
    const tablero = `${R(88, 8, 56, 30, T("panel"))}${R(88, 8, 56, 1, T("anil-gris"))}${R(88, 37, 56, 1, T("sombra"))}${txt(116, 15, "LUGAR", T("comal-claro"), 3.2, 'text-anchor="middle"')}<g class="lugar"><text class="lt" x="116" y="32" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="12" fill="${T("crema")}">50</text></g>`;
    let pupitres = "", ninos = "";
    for (let i = 0; i < 10; i++) {
      const x = 14 + (i % 5) * 26, y = 58 + Math.floor(i / 5) * 12;
      pupitres += R(x - 2, y + 6, 14, 2, T("madera-clara")) + R(x, y + 8, 2, 4, T("madera"));
      ninos += `<g class="nino" data-i="${i}" transform="translate(${x} ${y})">${R(3, 0, 4, 4, T("piel"))}${R(3, 0, 4, 1, T("cafe-oscuro"), 'class="pelo"')}${R(2, 4, 6, 3, T("anil"), 'class="ropa"')}</g>`;
    }
    const diario = fin ? `<g class="diario" opacity="0">${R(96, 44, 44, 16, T("papel"))}${R(96, 44, 44, 1, T("blanco"))}${txt(118, 50, "RANKING", T("tinta"), 3.4, 'text-anchor="middle"')}${txt(118, 57, "CON NOMBRES", T("salsa"), 2.4, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${pizarron}${R(-20, 46, 200, 2, T("madera"))}</g>
      <g class="capa" data-f="0.7">${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}
        <g class="sujeto">${persona(pre + "-m", pal.maestra)}</g>${ninos}${pupitres}${diario}</g>
      ${etiqueta(4, 80, "NUEVA YORK 2012", 66)}`;
    const ROPA = ["anil", "salsa", "comal", "rosa", "vidrio", "suadero", "oro", "anil-gris"], PELO = ["cafe-oscuro", "negro", "oro", "cafe", "crema-suave"];
    return {
      svg,
      iniciar(el, E) {
        const m = animarPersona(el, pre + "-m", 150, 48); m.st.dir = -1;
        const ninos = [...el.querySelectorAll(".nino")], lt = el.querySelector(".lt"), lugar = el.querySelector(".lugar"), diario = el.querySelector(".diario");
        let t0 = 1600, anio = 0, ida = 0;
        const grupoNuevo = () => ninos.forEach((n, i) => { n.querySelector(".ropa").setAttribute("fill", T(ROPA[ri(0, ROPA.length - 1)])); n.querySelector(".pelo").setAttribute("fill", T(PELO[ri(0, PELO.length - 1)])); if (!REDUCIR) setTimeout(() => pop(n), i * 40); });
        grupoNuevo();
        if (REDUCIR) { m.paso(0, 16); return; }
        E.loop((t, dt) => {
          m.paso(t, dt);
          ninos.forEach((n, i) => { const y = 58 + Math.floor(i / 5) * 12 - (Math.floor(t / 400 + i * 1.7) % 6 === 0 ? 1 : 0); n.setAttribute("transform", `translate(${14 + (i % 5) * 26} ${y})`); });
          t0 -= dt;
          if (t0 < 0) {
            t0 = 2400; anio++;
            grupoNuevo();
            // el lugar de una maestra de nivel 50 con 10 alumnos: brinca de punta a punta (simulado)
            const z = (Math.random() + Math.random() + Math.random() - 1.5) * 2.1;
            const v = Math.max(3, Math.min(97, Math.round(100 / (1 + Math.exp(-1.7 * z)))));
            setTimeout(() => { lt.textContent = v; golpe(lugar, { escena: E, alto: 6 }); m.reaccion(v < 30 ? "!" : v > 70 ? "?" : "…"); }, 500);
            ida = 1 - ida; m.ir(ida ? 136 : 150);
            if (fin && anio % 3 === 0) { setTimeout(() => golpe(diario, { escena: E, alto: 16 }), 900); setTimeout(() => (diario.style.opacity = 0), 2200); }
          }
        });
      },
    };
  }

  // 3 · Edimburgo: el ministro anota las muertes de cada año; año tras año las barras rondan 30 y el total cuadra.
  // "antes": solo el cálculo (30 al año). "despues": el cálculo contra lo que pasó.
  function estudio(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 5), cielo1 = cielo(pre, T("ventana-noche"), T("anil-gris"), 8, 40, 104, 150);
    const luzP = pat(`${pre}-l1`, "", T("luz"), 5) + pat(`${pre}-l2`, "", T("luz"), 2);
    const iglesia = R(118, 26, 14, 14, T("sombra")) + R(122, 16, 6, 10, T("sombra")) + R(124, 10, 2, 6, T("sombra")) + R(108, 32, 10, 8, T("sombra")) + R(132, 30, 16, 10, T("sombra"));
    let copos = ""; for (let i = 0; i < 10; i++) copos += R(0, 0, 1, 1, T("blanco"), 'class="copo"');
    let barras = ""; for (let i = 0; i < 21; i++) barras += R(10 + i * 4, 40, 3, 0, T("comal"), `class="br" data-i="${i}"`);
    const grafica = R(8, 14, 88, 30, T("papel")) + R(8, 14, 88, 1, T("blanco")) + R(8, 43, 88, 1, T("papel-sombra")) + `<g>${barras}</g>` + R(10, 25, 84, 1, T("salsa"), 'opacity=".7"') + txt(12, 20, "MUERTES POR AÑO", T("tinta"), 2.6);
    const escritorio = R(40, 60, 70, 4, T("madera-clara")) + R(40, 64, 70, 3, T("madera")) + R(44, 67, 4, 9, T("madera")) + R(102, 67, 4, 9, T("cafe")) + R(62, 56, 20, 4, T("papel")) + R(72, 56, 1, 4, T("papel-sombra")) + `<g class="pluma">${R(78, 49, 1, 7, T("crema"))}${R(77, 48, 3, 2, T("blanco"))}</g>`;
    const vela = R(92, 50, 3, 10, T("crema")) + R(90, 59, 7, 1, T("oro")) + `<g class="llama">${R(92, 45, 3, 5, T("comal"))}${R(93, 46, 1, 3, T("luz"))}</g>`;
    const cono = `<g class="cono">${R(84, 40, 20, 20, `url(#${pre}-l1)`)}${R(70, 34, 46, 30, `url(#${pre}-l2)`)}</g>`;
    const svg = `<defs>${muro}${cielo1.defs}${luzP}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${cielo1.rects}${iglesia}${copos}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 120, 86, `url(#${pre}-mu)`)}${R(150, -10, 40, 86, `url(#${pre}-mu)`)}${R(100, -10, 50, 18, `url(#${pre}-mu)`)}${R(100, 40, 50, 36, `url(#${pre}-mu)`)}
        ${R(102, 6, 48, 2, T("madera-clara"))}${R(102, 40, 48, 2, T("madera"))}${R(102, 6, 2, 36, T("madera-clara"))}${R(148, 6, 2, 36, T("madera"))}${R(125, 8, 1, 32, T("madera"))}
        ${grafica}
        <g class="anio">${R(150, 50, 0, 0, "none")}</g></g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}
        <g class="sujeto">${persona(pre + "-p", pal.ministro)}</g>${escritorio}${vela}
        <g class="cal">${R(116, 48, 26, 12, T("papel"))}${R(116, 48, 26, 2, T("salsa"))}<text class="ca" x="129" y="58" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("tinta")}">1744</text></g>
        <g class="total" opacity="0">${R(30, 2, 100, 11, T("panel"))}${R(30, 2, 100, 1, T("anil-gris"))}${R(30, 12, 100, 1, T("sombra"))}${txt(80, 9.5, fin ? "CALCULO 630 · REAL 615" : "CALCULO: 30 AL AÑO", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g></g>
      ${cono}
      ${etiqueta(4, 80, "EDIMBURGO 1744", 62)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 52, 34);
        const brs = [...el.querySelectorAll(".br")], ca = el.querySelector(".ca"), cal = el.querySelector(".cal"), total = el.querySelector(".total");
        const pluma = el.querySelector(".pluma"), llama = el.querySelector(".llama"), cono = el.querySelector(".cono");
        const copos = [...el.querySelectorAll(".copo")].map((c) => ({ c, x: rnd(104, 150), y: rnd(8, 40), v: rnd(0.004, 0.009) }));
        let k = 0, t0 = 900, fase = "anota", lt = 0;
        // muertes simuladas alrededor de 30 al año (1,000 ministros, 3 % cada año)
        const muertes = () => { let s = 0; for (let i = 0; i < 1000; i++) if (Math.random() < 0.03) s++; return s; };
        if (REDUCIR) { p.paso(0, 16); brs.forEach((b) => { const h = Math.round(muertes() / 2.4); b.setAttribute("y", 43 - h); b.setAttribute("height", h); }); total.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          pluma.setAttribute("transform", fase === "anota" ? `translate(${Math.floor(t / 120) % 3 - 1} ${Math.floor(t / 90) % 2})` : "");
          lt -= dt; if (lt < 0) { lt = 120; const b = Math.random() < 0.15 ? 0.6 : 1; cono.setAttribute("opacity", (0.5 * b).toFixed(2)); llama.setAttribute("transform", `translate(0 ${b < 1 ? 1 : 0})`); }
          copos.forEach((o) => { o.y += o.v * dt; o.x += Math.sin((t + o.y * 90) / 700) * 0.01; if (o.y > 40) { o.y = 8; o.x = rnd(104, 150); } o.c.setAttribute("x", Math.round(o.x)); o.c.setAttribute("y", Math.round(o.y)); });
          t0 -= dt;
          if (fase === "anota" && t0 < 0) {
            if (k < brs.length) {
              const h = Math.round(muertes() / 2.4); // 30 muertes ≈ 12 px
              brs[k].setAttribute("y", 43 - h); brs[k].setAttribute("height", h); pop(brs[k]);
              ca.textContent = 1744 + k + 1; pop(cal); k++; t0 = 380;
            } else { fase = "total"; golpe(total, { escena: E, alto: 10 }); p.reaccion(fin ? "!" : "?"); t0 = 3200; }
          } else if (fase === "total" && t0 < 0) {
            brs.forEach((b) => b.setAttribute("height", 0)); total.style.opacity = 0; ca.textContent = "1744"; k = 0; fase = "anota"; t0 = 900;
          }
        });
      },
    };
  }

  const FABRICAS = { imprenta: (m) => imprenta("s1" + m[0], m), salon: (m) => salonClases("s2" + m[0], m), estudio: (m) => estudio("s3" + m[0], m) };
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
