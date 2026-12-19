// Capa arcade de «Nivel 14 · Respuesta a incidentes». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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


  // ---------- escenas de Respuesta a incidentes ----------
  const pal = {
    oper: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    segu: { saco: T("ladrillo"), sacoLuz: T("naranja"), sacoSom: T("cafe-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    nube: { saco: "var(--teal)", sacoLuz: T("vidrio"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    casa: { saco: T("rosa"), sacoLuz: T("rosa"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
  };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  // 1 · Cuarto de control: mapa de líneas, pantalla de alarmas y teléfono.
  // "antes": suena el teléfono y la pantalla dice 0. "despues": reloj detenido en 14:14, líneas rojas una a una y apagón.
  function control(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("pared"), 2);
    const LIN = [[10, 14, 60, 14], [60, 14, 60, 40], [10, 40, 60, 40], [60, 40, 100, 26], [100, 26, 150, 26]];
    const lineas = LIN.map(([a, b, c, d], i) => `<line class="ln" x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--lime)" stroke-width="2"/>`).join("");
    const nodos = [[10, 14], [60, 14], [60, 40], [10, 40], [100, 26], [150, 26]].map(([x, y]) => R(x - 2, y - 2, 4, 4, T("crema"))).join("");
    const pantalla = `${R(104, 40, 46, 24, T("traje"))}${R(106, 42, 42, 18, T("negro"))}${txt(108, 49, "ALARMAS", "var(--lime)", 2.6)}<text class="cnt" x="108" y="57" font-family="'Press Start 2P',monospace" font-size="4" fill="var(--lime)">0</text><text class="reloj" x="124" y="57" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("crema-suave")}">15:30</text>`;
    const tel = `<g class="tel">${R(78, 60, 12, 6, T("salsa"))}${R(80, 57, 8, 3, T("salsa"))}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}${R(4, 6, 152, 42, T("noche"))}${lineas}${nodos}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}${R(70, 64, 86, 6, T("madera"))}${pantalla}${tel}
        <g class="sujeto">${persona(pre + "-p", pal.oper)}</g>
        <rect class="negro" x="-20" y="-10" width="200" height="100" fill="${T("sombra")}" opacity="0"/></g>
      ${etiqueta(4, 80, "14 AGO 2003", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 40, 42);
        const ln = [...el.querySelectorAll(".ln")], tel = el.querySelector(".tel"), reloj = el.querySelector(".reloj"), negro = el.querySelector(".negro");
        if (fin) reloj.textContent = "14:14";
        if (REDUCIR) { p.paso(0, 16); if (fin) { ln.forEach((l) => l.setAttribute("stroke", T("salsa"))); negro.setAttribute("opacity", 0.6); } return; }
        let t0 = 1200, fase = "suena", k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "suena") { tel.setAttribute("transform", `translate(${Math.floor(t / 80) % 2 ? 1 : -1} 0)`); if (t0 < 0) { tel.removeAttribute("transform"); p.ir(70); p.reaccion("?"); fase = fin ? "caen" : "mira"; t0 = fin ? 1600 : 3200; } }
          else if (fase === "mira" && t0 < 0) { p.ir(40); fase = "suena"; t0 = 1800; }
          else if (fase === "caen" && t0 < 0) { if (k < ln.length) { ln[k].setAttribute("stroke", T("salsa")); pop(ln[k]); k++; t0 = 520; } else { E.sacudir(1.6); negro.animate([{ opacity: 0 }, { opacity: 0.75 }], { duration: 600, fill: "forwards" }); p.reaccion("!"); fase = "oscuro"; t0 = 3200; } }
          else if (fase === "oscuro" && t0 < 0) { negro.getAnimations().forEach((a) => a.cancel()); ln.forEach((l) => l.setAttribute("stroke", "var(--lime)")); k = 0; p.ir(40); fase = "suena"; t0 = 1500; }
        });
      },
    };
  }

  // 2 · Un portal web conectado a bases de datos.
  // "antes": paquetes raros entran al portal. "despues": desde el portal se encienden decenas de bases y el contador sube.
  function portal(pre, modo) {
    const fin = modo === "despues";
    const c1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 40);
    const caja = `${R(10, 30, 34, 26, T("panel"))}${R(10, 30, 34, 3, T("anil-gris"))}${txt(13, 42, "PORTAL", T("crema"), 2.8)}${txt(13, 50, "DISPUTAS", T("crema-suave"), 2.2)}`;
    let bases = ""; for (let i = 0; i < 24; i++) { const x = 62 + (i % 8) * 11, y = 22 + Math.floor(i / 8) * 15; bases += `<g class="db">${R(x, y, 8, 10, T("anil-gris"))}${R(x, y, 8, 2, T("vidrio"))}${R(x, y + 5, 8, 1, T("tinta"))}</g>`; }
    const tubo = R(44, 42, 18, 2, T("gris"));
    let pk = ""; for (let i = 0; i < 3; i++) pk += R(0, 0, 3, 3, T("salsa"), 'class="pk" opacity="0"');
    const cont = fin ? `<text class="cnt" x="96" y="14" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("salsa")}">0 BASES</text>` : "";
    const svg = `<defs>${c1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c1.rects}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}${caja}${tubo}${bases}${pk}${cont}
        <g class="sujeto">${persona(pre + "-p", pal.segu)}</g></g>
      ${etiqueta(4, 80, "JULIO 2017", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 45, 42);
        const pks = [...el.querySelectorAll(".pk")], dbs = [...el.querySelectorAll(".db rect:first-child")], cnt = el.querySelector(".cnt");
        if (REDUCIR) { p.paso(0, 16); if (fin) { dbs.forEach((d) => d.setAttribute("fill", T("salsa"))); cnt.textContent = "51 BASES"; } return; }
        let u = 0, fase = "entra", t0 = 0, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "entra") {
            u += dt / 1400;
            pks.forEach((q, i) => { const v = (u + i * 0.3) % 1; q.setAttribute("x", Math.round(-6 + v * 22)); q.setAttribute("y", 40 + i * 2); q.setAttribute("opacity", 1); });
            if (u > 2.4) { pks.forEach((q) => q.setAttribute("opacity", 0)); p.reaccion(fin ? "!" : "?"); fase = fin ? "salta" : "pausa"; t0 = fin ? 500 : 2400; }
          } else if (fase === "salta" && t0 < 0) {
            if (k < dbs.length) { dbs[k].setAttribute("fill", T("salsa")); pop(dbs[k]); k++; cnt.textContent = Math.min(51, Math.round(k * 51 / 24)) + " BASES"; t0 = 140; }
            else { cnt.textContent = "51 BASES"; E.sacudir(1.2); fase = "pausa"; t0 = 3200; }
          } else if (fase === "pausa" && t0 < 0) { dbs.forEach((d) => d.setAttribute("fill", T("anil-gris"))); if (cnt) cnt.textContent = "0 BASES"; k = 0; u = 0; fase = "entra"; }
        });
      },
    };
  }

  // 3 · Una nube de almacenamiento sobre racks de servidores.
  // "antes": una ingeniera teclea un comando. "despues": casi todos los servidores desaparecen, los sitios se apagan y vuelven con un tope.
  function nube(pre, modo) {
    const fin = modo === "despues";
    const c1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 30);
    const nb = R(56, 4, 48, 12, T("crema-suave")) + R(50, 9, 60, 8, T("crema-suave")) + txt(80, 14, "S3", T("tinta"), 3.4, 'text-anchor="middle"');
    let racks = ""; for (let i = 0; i < 12; i++) { const x = 46 + (i % 6) * 16, y = 24 + Math.floor(i / 6) * 22; racks += `<g class="rk">${R(x, y, 14, 18, T("tinta"))}${R(x + 2, y + 3, 10, 2, "var(--lime)")}${R(x + 2, y + 8, 10, 2, "var(--lime)")}${R(x + 2, y + 13, 10, 2, "var(--lime)")}</g>`; }
    let sitios = ""; for (let i = 0; i < 5; i++) sitios += R(142, 22 + i * 9, 12, 6, T("vidrio"), 'class="st"');
    const term = `${R(4, 56, 26, 14, T("traje"))}${R(6, 58, 22, 9, T("negro"))}<text class="cmd" x="7" y="64" font-family="'Press Start 2P',monospace" font-size="2" fill="var(--lime)">$ _</text>`;
    const tope = fin ? `<g class="tope" opacity="0">${R(52, 72, 56, 9, T("comal"))}${txt(80, 78.5, "TOPE MINIMO", T("comal-texto"), 2.8, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${c1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c1.rects}${nb}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}${racks}${sitios}${term}${tope}
        <g class="sujeto">${persona(pre + "-p", pal.nube)}</g>
        <text class="hora" x="150" y="16" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("crema")}">9:37</text></g>
      ${etiqueta(4, 80, "28 FEB 2017", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 29, 42); p.st.dir = -1;
        const rks = [...el.querySelectorAll(".rk")], sts = [...el.querySelectorAll(".st")], cmd = el.querySelector(".cmd"), hora = el.querySelector(".hora"), tope = el.querySelector(".tope");
        const comando = "$ quitar --n 1";
        if (REDUCIR) { p.paso(0, 16); cmd.textContent = comando; if (fin) { rks.slice(1).forEach((r) => r.setAttribute("opacity", 0.15)); sts.forEach((s) => s.setAttribute("fill", T("pared"))); tope.setAttribute("opacity", 1); } return; }
        let fase = "teclea", t0 = 0, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "teclea" && t0 < 0) { k++; cmd.textContent = comando.slice(0, Math.min(k, comando.length)); t0 = 120; if (k > comando.length + 4) { p.reaccion(fin ? "!" : "…"); fase = fin ? "borra" : "espera"; k = 1; t0 = fin ? 300 : 2600; } }
          else if (fase === "borra" && t0 < 0) { if (k < rks.length) { rks[k].setAttribute("opacity", 0.15); k++; t0 = 90; } else { sts.forEach((s) => s.setAttribute("fill", T("pared"))); E.sacudir(1.3); fase = "horas"; k = 0; t0 = 600; } }
          else if (fase === "horas" && t0 < 0) { const H = ["10:30", "11:37", "12:26", "13:18", "13:54"]; hora.textContent = H[k]; k++; t0 = 520; if (k === H.length) { rks.forEach((r) => r.setAttribute("opacity", 1)); sts.forEach((s) => s.setAttribute("fill", T("vidrio"))); tope.setAttribute("opacity", 1); golpe(tope, { escena: E, alto: 8 }); fase = "espera"; t0 = 3200; } }
          else if (fase === "espera" && t0 < 0) { if (tope) { tope.setAttribute("opacity", 0); tope.style.opacity = ""; } hora.textContent = "9:37"; cmd.textContent = "$ _"; k = 0; fase = "teclea"; t0 = 600; }
        });
      },
    };
  }

  // 4 · Una ventana de chat sobre dos servidores.
  // "antes": llega la versión nueva y aparecen globos. "despues": los globos se llenan de elogios, se aprieta REGRESAR y un reloj avanza 24 h mientras los servidores vuelven a la versión anterior.
  function chat(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("tinta"), T("morado"), 2);
    const serv = (x, i) => `${R(x, 46, 18, 24, T("traje"))}<rect class="ver" data-i="${i}" x="${x + 3}" y="50" width="12" height="4" fill="var(--lime)"/>${R(x + 3, 58, 12, 2, T("gris"))}${R(x + 3, 63, 12, 2, T("gris"))}`;
    const ventana = `${R(44, 4, 72, 40, T("crema"))}${R(44, 4, 72, 5, T("anil-gris"))}<text class="mod" x="48" y="8" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("crema")}">MODELO V1</text>`;
    const GL = fin ? ["¡GENIAL!", "¡BRILLANTE!", "¡TIENES RAZON!", "¡PERFECTO!"] : ["HOLA", "LISTO", "CLARO", "OK"];
    let globos = ""; GL.forEach((g, i) => (globos += `<g class="gl" opacity="0">${R(i % 2 ? 76 : 48, 11 + i * 8, 36, 6, i % 2 ? T("vidrio") : T("piedra"))}${txt(i % 2 ? 78 : 50, 15.5 + i * 8, g, T("tinta"), 2.4)}</g>`));
    const reg = fin ? `<g class="reg" opacity="0">${R(118, 8, 38, 9, T("salsa"))}${txt(137, 14, "REGRESAR", T("crema"), 2.8, 'text-anchor="middle"')}</g><text class="reloj" x="137" y="26" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("comal-claro")}"></text>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${R(-20, 70, 200, 20, T("suelo"))}${R(-20, 70, 200, 1, T("pared"))}${ventana}${globos}${serv(58, 0)}${serv(84, 1)}${reg}
        <g class="sujeto">${persona(pre + "-p", pal.casa)}</g></g>
      ${etiqueta(4, 80, "ABRIL 2025", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 16, 42);
        const gls = [...el.querySelectorAll(".gl")], vers = [...el.querySelectorAll(".ver")], mod = el.querySelector(".mod"), reg = el.querySelector(".reg"), reloj = el.querySelector(".reloj");
        const nueva = () => { mod.textContent = "MODELO V2"; vers.forEach((v) => v.setAttribute("fill", T("comal"))); };
        if (REDUCIR) { p.paso(0, 16); gls.forEach((g) => g.setAttribute("opacity", 1)); if (fin) { reg.setAttribute("opacity", 1); reloj.textContent = "24 H"; } else nueva(); return; }
        let fase = "llega", t0 = 1400, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "llega" && t0 < 0) { nueva(); pop(mod); fase = "globos"; t0 = 300; }
          else if (fase === "globos" && t0 < 0) { if (k < gls.length) { gls[k].setAttribute("opacity", 1); pop(gls[k]); k++; t0 = 450; } else { p.reaccion(fin ? "!" : "?"); fase = fin ? "regresa" : "pausa"; t0 = fin ? 900 : 2800; } }
          else if (fase === "regresa" && t0 < 0) { p.ir(118); reg.setAttribute("opacity", 1); golpe(reg, { escena: E, alto: 6 }); fase = "reloj"; k = 0; t0 = 900; }
          else if (fase === "reloj" && t0 < 0) { k += 4; reloj.textContent = k + " H"; if (k === 12) vers[0].setAttribute("fill", "var(--lime)"); t0 = 260; if (k >= 24) { vers[1].setAttribute("fill", "var(--lime)"); mod.textContent = "MODELO V1"; gls.forEach((g) => g.setAttribute("opacity", 0)); fase = "pausa"; t0 = 3000; } }
          else if (fase === "pausa" && t0 < 0) { gls.forEach((g) => g.setAttribute("opacity", 0)); vers.forEach((v) => v.setAttribute("fill", "var(--lime)")); mod.textContent = "MODELO V1"; if (reg) { reg.setAttribute("opacity", 0); reg.style.opacity = ""; reloj.textContent = ""; } p.ir(16); k = 0; fase = "llega"; t0 = 1400; }
        });
      },
    };
  }

  const FABRICAS = { control: (m) => control("c1" + m[0], m), portal: (m) => portal("c2" + m[0], m), nube: (m) => nube("c3" + m[0], m), chat: (m) => chat("c4" + m[0], m) };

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
