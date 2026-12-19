// Capa arcade de Nivel 11 · Tema 3 · Reproducibilidad: escenas de Marte 1999, Montreal 2017, Nueva Jersey 2012 y Amherst 2013.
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
          ${S}${p.extra || ""}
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

  // ---------- escenas de Reproducibilidad ----------
  const pal = {
    nav: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe"), extra: R(7, 10, 2, 7, T("anil")) },
    contra: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    inv: { saco: T("teal-pix"), sacoLuz: T("crema"), sacoSom: T("teal"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"),
      extra: R(5, 5, 3, 2, T("vidrio"), 'opacity=".7"') + R(8, 5, 3, 2, T("vidrio"), 'opacity=".7"') },
    tec: { saco: T("gris"), sacoLuz: T("anil-gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro"), extra: R(4, 12, 8, 1, T("comal")) },
    est: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("ladrillo"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro"), sombrero: T("anil"), sombreroLuz: T("vidrio") },
    novia: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro"), extra: R(3, 4, 1, 9, T("negro")) + R(12, 4, 1, 9, T("negro")) },
  };
  const anim = (el, kf, o) => (REDUCIR || !el.animate ? null : el.animate(kf, o));
  const vuelo = (el, x0, y0, x1, y1, dur, alto, fin) => {
    const t0 = performance.now();
    const paso = (t) => { const u = Math.min(1, (t - t0) / dur); el.setAttribute("transform", `translate(${Math.round(x0 + (x1 - x0) * u)} ${Math.round(y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * alto)})`); if (u < 1) requestAnimationFrame(paso); else if (fin) fin(); };
    requestAnimationFrame(paso);
  };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  // 1 · 1999: el paquete de datos viaja con «LBF·S» de un edificio a otro; la nave baja de la línea planeada hasta perder la señal.
  // "antes": los datos viajan de un edificio a otro y la nave sigue su línea. "despues": el paquete dice LBF·S, la nave baja y se pierde la señal.
  function marte(pre, modo) {
    const fin = modo === "despues";
    let estrellas = ""; for (let i = 0; i < 30; i++) estrellas += R((i * 53) % 158, (i * 31) % 50, 1, 1, i % 4 ? T("crema-suave") : T("blanco"));
    const planeta = `${R(112, 30, 60, 60, T("ladrillo"))}${R(108, 38, 4, 52, T("ladrillo"))}${R(116, 26, 52, 4, T("ladrillo"))}${R(124, 36, 10, 6, T("naranja"))}${R(146, 50, 12, 5, T("naranja"))}${R(118, 30, 6, 40, T("salsa-clara"), 'opacity=".25"')}`;
    const edif = (x, rot, c) => `${R(x, 50, 22, 24, T("piedra-oscura"))}${R(x, 50, 22, 2, T("piedra"))}${R(x + 4, 56, 4, 4, T("ventana"))}${R(x + 12, 56, 4, 4, T("ventana"))}${R(x + 8, 64, 6, 10, T("cafe-oscuro"))}${R(x + 9, 44, 2, 6, T("gris"))}${R(x + 6, 42, 8, 2, c)}${txt(x + 11, 48.5, rot, T("crema"), 2.2, 'text-anchor="middle"')}`;
    const svg = `<g class="capa" data-f="0.2">${R(-20, -10, 200, 100, T("noche"))}${estrellas}${planeta}
        <path d="M-4 8 Q 70 6 112 22" fill="none" stroke="${T("teal-pix")}" stroke-width="1" stroke-dasharray="3 2"/>
        <g class="nave">${R(-3, -2, 6, 4, T("crema"))}${R(-7, -1, 4, 2, T("anil"))}${R(3, -1, 4, 2, T("anil"))}</g>
        <g class="senal">${[0, 1, 2, 3].map((k) => R(4 + k * 3, 14 - k * 2, 2, 2 + k * 2, T("teal-pix"), `class="bar" data-k="${k}"`)).join("")}</g></g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("tinta"))}${R(-20, 74, 200, 1, T("gris"))}${edif(6, "LM", T("anil-gris"))}${edif(76, "JPL", T("teal-pix"))}
        <g class="sujeto">${persona(pre + "-c", pal.contra)}${persona(pre + "-n", pal.nav)}</g>
        <g class="paq" opacity="0">${R(0, 0, 14, 7, T("papel"))}${R(0, 0, 14, 1, T("blanco"))}${txt(7, 5.2, fin ? "LBF·S" : "DATOS", fin ? T("salsa") : T("tinta"), 2.4, 'text-anchor="middle"')}</g>
        <g class="leido" opacity="0">${R(0, 0, 14, 7, T("comal"))}${txt(7, 5.2, fin ? "N·S?" : "N·S", T("comal-texto"), 2.4, 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "SEP 1999", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const c = animarPersona(el, pre + "-c", 30, 44), n = animarPersona(el, pre + "-n", 100, 44);
        n.st.dir = -1;
        const nave = el.querySelector(".nave"), paq = el.querySelector(".paq"), leido = el.querySelector(".leido"), bars = [...el.querySelectorAll(".bar")];
        const lugar = (u, baja) => { const x = -4 + u * 116, yPlan = 8 + u * u * 14, y = yPlan + baja * u * u * 22; nave.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})`); };
        if (REDUCIR) { c.paso(0, 16); n.paso(0, 16); lugar(0.7, fin ? 1 : 0); return; }
        let u = 0, baja = 0, fase = 0, envios = 0, prox = 600;
        E.loop((t, dt) => {
          c.paso(t, dt); n.paso(t, dt);
          if (fase === 0) { u = Math.min(1, u + dt / 9000); lugar(u, baja); prox -= dt; if (prox < 0 && envios < 3) { prox = 2600; envia(); } if (u >= 1) { fase = 1; if (fin) pierde(); else setTimeout(() => { u = 0; envios = 0; prox = 600; fase = 0; }, 2200); } }
        });
        function envia() {
          envios++; c.ir(34); c.st.agacha = 1; setTimeout(() => (c.st.agacha = 0), 200);
          paq.setAttribute("opacity", 1);
          vuelo(paq, 24, 46, 82, 40, 900, 14, async () => {
            paq.setAttribute("opacity", 0); leido.setAttribute("transform", "translate(82 40)"); leido.setAttribute("opacity", 1); leido.style.opacity = 0;
            await golpe(leido, { alto: 6 }); n.reaccion(fin ? "?" : "+"); if (fin) baja += 0.34;
            setTimeout(() => { leido.getAnimations().forEach((a) => a.cancel()); leido.setAttribute("opacity", 0); }, 900);
          });
        }
        async function pierde() {
          for (let k = 3; k >= 0; k--) { bars[k].setAttribute("opacity", 0.15); await espera(260); }
          E.sacudir(0.5); n.reaccion("!"); await espera(3200);
          u = 0; baja = 0; envios = 0; prox = 600; fase = 0; bars.forEach((b) => b.setAttribute("opacity", 1));
        }
      },
    };
  }

  // 2 · Montreal, 2017: diez monitores entrenan; las semillas caen en sus ranuras y el marcador cambia de ganador.
  // "antes": diez monitores entrenan con semillas distintas; el marcador no dice nada. "despues": el marcador da ganador entre dos grupos del MISMO programa.
  function semillas(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("anil-gris"), T("gris"), 3);
    let mons = ""; for (let i = 0; i < 10; i++) { const x = 8 + (i % 5) * 20, y = i < 5 ? 8 : 30, c = i < 5 ? T("teal-pix") : T("salsa"); mons += `${R(x, y, 18, 14, c)}${R(x + 1, y + 1, 16, 12, T("sombra"))}<polyline class="cu" data-i="${i}" points="" fill="none" stroke="${T("luz")}" stroke-width="1"/>${R(x + 7, y + 14, 4, 3, T("gris"))}`; }
    const marcador = `${R(114, 8, 40, 30, T("panel"))}${R(114, 8, 40, 1, T("anil-gris"))}${txt(120, 18, "A", T("teal-pix"), 5)}${txt(144, 18, "B", T("salsa-clara"), 5)}<g class="gana" transform="translate(130 26)">${txt(0, 0, fin ? "<" : "?", T("comal-claro"), 6, 'class="flecha" text-anchor="middle"')}</g>${fin ? txt(134, 34, "MISMO", T("crema-suave"), 2.4, 'text-anchor="middle"') : ""}`;
    const mesa = R(4, 60, 100, 3, T("madera-clara")) + R(4, 63, 100, 2, T("madera")) + R(8, 65, 3, 9, T("madera")) + R(96, 65, 3, 9, T("madera"));
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${mons}${marcador}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("tinta"))}${R(-20, 74, 200, 1, T("gris"))}${mesa}
        <g class="sujeto">${persona(pre + "-h", pal.inv)}</g>
        <g class="semilla" opacity="0">${R(0, 0, 5, 6, T("comal"))}${R(1, -1, 3, 1, T("comal-claro"))}<text class="sn" x="2.5" y="5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-texto")}">1</text></g></g>
      ${etiqueta(4, 80, "MONTREAL 2017", 62)}`;
    return {
      svg,
      iniciar(el, E) {
        const h = animarPersona(el, pre + "-h", 120, 44);
        const cus = [...el.querySelectorAll(".cu")], sem = el.querySelector(".semilla"), sn = el.querySelector(".sn"), flecha = el.querySelector(".flecha");
        const techo = Array.from({ length: 10 }, () => 3 + Math.random() * 8);
        const dibuja = (i, k) => { const x0 = 9 + (i % 5) * 20, y0 = (i < 5 ? 8 : 30) + 12; let p = ""; for (let s = 0; s <= k; s++) p += `${x0 + s * 1.6},${(y0 - techo[i] * (1 - Math.exp(-s / 3))).toFixed(1)} `; cus[i].setAttribute("points", p); };
        if (REDUCIR) { h.paso(0, 16); cus.forEach((_, i) => dibuja(i, 9)); return; }
        let i = 0, prox = 500, paso = 0;
        E.loop((t, dt) => {
          h.paso(t, dt); prox -= dt;
          if (prox < 0) {
            if (i < 10) { prox = 900; siembra(i++); }
            else { prox = 2600; i = 0; marcador(); techo.forEach((_, k) => (techo[k] = 3 + Math.random() * 8)); cus.forEach((c) => c.setAttribute("points", "")); }
          }
        });
        function siembra(k) {
          const x = 15 + (k % 5) * 20, y = (k < 5 ? 8 : 30) - 6;
          h.ir(x - 4); sn.textContent = k + 1; sem.setAttribute("opacity", 1);
          vuelo(sem, h.st.x + 6, 40, x, y, 500, 10, async () => {
            sem.setAttribute("opacity", 0);
            for (let s = 0; s <= 9; s++) { dibuja(k, s); await espera(45); }
          });
        }
        async function marcador() {
          const a = techo.slice(0, 5).reduce((x, y) => x + y), b = techo.slice(5).reduce((x, y) => x + y);
          flecha.textContent = !fin ? "?" : a > b ? "<" : ">"; flecha.style.opacity = 0; await golpe(flecha, { escena: E, alto: 6 }); h.reaccion("?");
        }
      },
    };
  }

  // 3 · Nueva Jersey, 1 de agosto de 2012: el técnico instala en siete servidores y se salta el octavo; a las 9:30 todo se pone rojo.
  // "antes": el técnico pasa por los ocho servidores y nadie confirma qué versión quedó. "despues": se salta el octavo y a las 9:30 todo se pone rojo.
  function servidores(pre, modo) {
    const fin = modo === "despues";
    const piso = pat(`${pre}-pi`, T("gris"), T("anil-gris"), 2);
    let racks = ""; for (let i = 0; i < 8; i++) { const x = 6 + i * 19; racks += `${R(x, 18, 15, 46, T("panel"))}${R(x, 18, 15, 1, T("anil-gris"))}${[0, 1, 2, 3, 4].map((k) => R(x + 2, 22 + k * 8, 11, 5, T("tinta"))).join("")}${R(x + 3, 24, 3, 2, T("gris"), `class="led" data-i="${i}"`)}${txt(x + 7.5, 16, "S" + (i + 1), T("crema-suave"), 2.6, 'text-anchor="middle"')}`; }
    const reloj = `${R(118, 2, 36, 10, T("sombra"))}<text class="hora" x="136" y="9.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4.4" fill="${T("salsa")}">8:00</text>`;
    const cuenta = `${R(4, 2, 50, 10, T("sombra"))}<text class="perd" x="29" y="9.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}">$0 M</text>`;
    const svg = `<defs>${piso}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, T("tinta"))}${R(-20, 64, 200, 10, `url(#${pre}-pi)`)}${racks}${reloj}${cuenta}<rect class="alarma" x="-20" y="-10" width="200" height="84" fill="${T("salsa")}" opacity="0"/></g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("gris"))}${R(-20, 74, 200, 1, T("anil-gris"))}
        <g class="sujeto">${persona(pre + "-t", pal.tec)}</g><g class="disco" opacity="0">${R(0, 0, 5, 5, T("anil"))}${R(1, 0, 3, 2, T("crema"))}</g></g>
      ${etiqueta(4, 80, "1 AGO 2012", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const tec = animarPersona(el, pre + "-t", -20, 44);
        const leds = [...el.querySelectorAll(".led")], hora = el.querySelector(".hora"), perd = el.querySelector(".perd"), alarma = el.querySelector(".alarma"), disco = el.querySelector(".disco");
        const pinta = (i, c) => leds[i].setAttribute("fill", T(c));
        if (REDUCIR) { tec.paso(0, 16); leds.forEach((_, i) => pinta(i, !fin ? "comal" : i < 7 ? "teal-pix" : "salsa")); hora.textContent = fin ? "9:30" : "8:00"; if (!fin) perd.textContent = "$? M"; return; }
        if (!fin) perd.textContent = "$? M";
        let fase = 0, i = 0, prox = 800, dinero = 0, parp = 0;
        E.loop((t, dt) => {
          tec.paso(t, dt); prox -= dt;
          if (fase === 2) { parp += dt; dinero += dt / 100; perd.textContent = `$${Math.round(dinero)} M`; if (parp > 260) { parp = 0; const on = alarma.getAttribute("opacity") === "0"; alarma.setAttribute("opacity", on ? 0.18 : 0); pinta(7, on ? "salsa" : "tinta"); } }
          if (prox > 0) return;
          if (fase === 0) {
            if (i < (fin ? 7 : 8)) { const x = 6 + i * 19; tec.ir(x - 1); prox = 1100; const k = i++; setTimeout(async () => { tec.st.agacha = 1; disco.setAttribute("transform", `translate(${x + 5} 46)`); disco.setAttribute("opacity", 1); await espera(260); disco.setAttribute("opacity", 0); tec.st.agacha = 0; pinta(k, fin ? "teal-pix" : "comal"); pop(leds[k]); }, 760); }
            else { fase = 1; tec.ir(176); prox = 2400; }
          } else if (fase === 1 && !fin) { fase = 3; prox = 2600; hora.textContent = "9:30"; pop(hora); tec.st.x = 176; tec.ir(150); setTimeout(() => tec.reaccion("?"), 900); }
          else if (fase === 1) { fase = 2; prox = 4200; hora.textContent = "9:30"; pop(hora); E.sacudir(0.8); tec.st.x = 176; tec.ir(140); setTimeout(() => tec.reaccion("!"), 900); }
          else { fase = 0; i = 0; prox = 900; dinero = 0; perd.textContent = fin ? "$0 M" : "$? M"; hora.textContent = "8:00"; alarma.setAttribute("opacity", 0); leds.forEach((_, k) => pinta(k, "gris")); tec.st.x = -20; tec.ir(-20); }
        });
      },
    };
  }

  // 4 · Amherst, 2013: en la pantalla, el rango del promedio parpadea y deja fuera cinco filas; el correo va y viene; alguien más confirma.
  // "antes": el estudiante y el correo con los autores; la hoja no muestra nada raro. "despues": el rango del promedio parpadea y deja fuera cinco filas.
  function hoja(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("cielo-bajo"), 3);
    let filas = ""; for (let i = 0; i < 20; i++) { const y = 10 + i * 2.2; filas += `${R(66, y, 6, 1.4, T("crema-suave"), 'opacity=".5"')}${R(74, y, 24, 1.4, T("crema-suave"), 'opacity=".35"')}${R(100, y, 10, 1.4, i < 15 || !fin ? T("teal-pix") : T("salsa-clara"), `class="${i < 15 ? "dentro" : "fuera"}" opacity=".8"`)}`; }
    const monitor = `${R(60, 4, 58, 52, T("piedra-oscura"))}${R(62, 6, 54, 48, T("sombra"))}${filas}<rect class="rango" x="98.5" y="9.5" width="13" height="${fin ? 33.6 : 44.6}" fill="none" stroke="${T("comal")}" stroke-width="1"/>${R(84, 56, 10, 4, T("piedra-oscura"))}${R(78, 60, 22, 2, T("piedra"))}`;
    const ventana = `${R(124, 10, 30, 26, T("madera"))}${R(126, 12, 26, 22, T("ventana-noche"))}${R(138, 12, 1, 22, T("madera"))}${R(144, 16, 3, 3, T("crema"))}`;
    const mesa = R(50, 62, 80, 3, T("madera-clara")) + R(50, 65, 80, 2, T("madera")) + R(54, 67, 3, 7, T("madera")) + R(122, 67, 3, 7, T("madera"));
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 84, `url(#${pre}-mu)`)}${ventana}${R(6, 8, 30, 22, T("papel"))}${txt(9, 15, "TAREA:", T("tinta"), 2.6)}${txt(9, 21, "REPLICA", T("salsa"), 2.6)}${txt(9, 27, "UN PAPER", T("tinta"), 2.6)}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 20, T("cafe-oscuro"))}${R(-20, 74, 200, 1, T("cafe"))}${monitor}${mesa}
        <g class="sujeto">${persona(pre + "-h", pal.est)}${persona(pre + "-v", pal.novia)}</g>
        <g class="correo" opacity="0">${R(0, 0, 8, 5, T("blanco"))}${R(0, 0, 8, 1, T("crema-suave"))}${R(3, 2, 2, 1, T("salsa"))}</g></g>
      ${etiqueta(4, 80, "AMHERST 2013", 58)}`;
    return {
      svg,
      iniciar(el, E) {
        const h = animarPersona(el, pre + "-h", 40, 44), v = animarPersona(el, pre + "-v", 180, 44);
        const rango = el.querySelector(".rango"), fuera = [...el.querySelectorAll(".fuera")], correo = el.querySelector(".correo");
        if (REDUCIR) { h.paso(0, 16); v.paso(0, 16); return; }
        let fase = 0, prox = 1000;
        E.loop((t, dt) => {
          h.paso(t, dt); v.paso(t, dt);
          if (fin) rango.setAttribute("opacity", Math.floor(t / 400) % 2 ? 1 : 0.35);
          prox -= dt; if (prox > 0) return;
          if (fase === 0) { fase = 1; prox = 2600; correo.setAttribute("opacity", 1); h.st.agacha = 1; setTimeout(() => (h.st.agacha = 0), 300); vuelo(correo, 50, 50, 140, 20, 900, 20, () => { correo.setAttribute("opacity", 0); setTimeout(() => { correo.setAttribute("opacity", 1); vuelo(correo, 140, 20, 86, 40, 800, 16, () => correo.setAttribute("opacity", 0)); }, 600); }); }
          else if (fase === 1 && !fin) { fase = 3; prox = 2400; h.reaccion("?"); }
          else if (fase === 1) { fase = 2; prox = 2400; revela(); }
          else if (fase === 2) { fase = 3; prox = 3200; v.ir(122); setTimeout(() => v.reaccion("!"), 1900); }
          else { fase = 0; prox = 1400; v.ir(180); h.ir(40); fuera.forEach((f) => { f.getAnimations().forEach((a) => a.cancel()); f.setAttribute("opacity", 0.8); }); }
        });
        async function revela() {
          h.ir(52);
          for (const f of fuera) { f.setAttribute("opacity", 1); anim(f, [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 500, iterations: 3, easing: "steps(2,end)" }); await espera(120); }
          E.destello(0.25); h.reaccion("!");
        }
      },
    };
  }

  const FABRICAS = { marte: (m) => marte("s1" + m[0], m), semillas: (m) => semillas("s2" + m[0], m), servidores: (m) => servidores("s3" + m[0], m), hoja: (m) => hoja("s4" + m[0], m) };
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
