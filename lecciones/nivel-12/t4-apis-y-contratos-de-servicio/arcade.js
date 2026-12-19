// Capa arcade de «Nivel 12 · APIs y contratos de servicio». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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


  // ---------- escenas de APIs y contratos ----------
  const pal = {
    dev: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    oficina: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    ing: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
  };

  // 1 · Una app de terceros pide su línea de tiempo de noche.
  // "antes": las peticiones pasan y luego vuelven con error, sin explicación. "despues": vuelven como suspendidas y aparece el letrero de retiro.
  function apps(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 4), cielo1 = cielo(pre, T("ventana-noche"), T("anil-gris"), 8, 34, 116, 150);
    let filas = ""; for (let i = 0; i < 5; i++) filas += `<text class="renglon" x="24" y="${22 + i * 6}" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">GET /timeline 200</text>`;
    const monitor = R(18, 12, 76, 40, T("traje")) + R(20, 14, 72, 36, T("tinta")) + filas + R(52, 52, 8, 6, T("gris")) + R(44, 58, 24, 2, T("gris"));
    const letrero = fin ? `<g class="aviso" opacity="0">${R(30, 2, 100, 11, T("panel"))}${R(30, 2, 100, 1, T("anil-gris"))}${R(30, 12, 100, 1, T("sombra"))}${txt(80, 9.5, "APP RETIRADA · 19 ENE", T("salsa"), 3.4, 'text-anchor="middle"')}</g>`
      : `<g class="aviso" opacity="0">${R(36, 2, 88, 11, T("panel"))}${R(36, 2, 88, 1, T("anil-gris"))}${R(36, 12, 88, 1, T("sombra"))}${txt(80, 9.5, "QUE PASA?", T("comal-claro"), 3.4, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}${cielo1.defs}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(114, 6, 38, 30, T("madera"))}${cielo1.rects}${R(132, 8, 1, 26, T("madera"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${R(8, 60, 100, 4, T("madera-clara"))}${R(8, 64, 100, 3, T("madera"))}${R(12, 67, 4, 9, T("madera"))}${R(100, 67, 4, 9, T("cafe"))}${monitor}
        <g class="sujeto">${persona(pre + "-p", pal.dev)}</g>${letrero}</g>
      ${etiqueta(4, 80, "ENERO 2023", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 120, 48); p.st.dir = -1;
        const filas = [...el.querySelectorAll(".renglon")], aviso = el.querySelector(".aviso");
        let t0 = 900, fase = "bien", k = 0;
        const pinta = (s, c) => filas.forEach((f) => { f.textContent = s; f.setAttribute("fill", c); });
        if (REDUCIR) { p.paso(0, 16); pinta(fin ? "SUSPENDED" : "GET /timeline ???", T("salsa")); aviso.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "bien" && t0 < 0) { filas[k % 5].textContent = "GET /timeline 200"; pop(filas[k % 5]); k++; t0 = 380; if (k > 9) { fase = "falla"; k = 0; t0 = 400; } }
          else if (fase === "falla" && t0 < 0) {
            const f = filas[k % 5]; f.textContent = fin ? "401 SUSPENDED" : "GET /timeline ERR"; f.setAttribute("fill", T("salsa")); pop(f); k++; t0 = 300;
            if (k === 5) { p.reaccion(fin ? "!" : "?"); p.ir(104); golpe(aviso, { escena: E, alto: 10 }); if (fin) E.sacudir(1); fase = "fin"; t0 = 3200; }
          } else if (fase === "fin" && t0 < 0) { aviso.style.opacity = 0; pinta("GET /timeline 200", T("comal-claro")); p.ir(120); fase = "bien"; k = 0; t0 = 900; }
        });
      },
    };
  }

  // 2 · Oficina de escrituras: el número de la liga sube.
  // "antes": cada número devuelve un papel tapado. "despues": cada número devuelve el documento de otra persona y el sitio se apaga.
  function liga(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    let archiveros = ""; for (let i = 0; i < 3; i++) { const x = 112 + i * 15; archiveros += R(x, 34, 13, 42, T("anil-gris")) + R(x, 34, 13, 1, T("vidrio")) + R(x + 4, 42, 5, 1, T("crema")) + R(x + 4, 56, 5, 1, T("crema")) + R(x + 4, 70, 5, 1, T("crema")) + R(x, 48, 13, 1, T("gris")) + R(x, 62, 13, 1, T("gris")); }
    const pantalla = R(10, 10, 92, 46, T("traje")) + R(12, 12, 88, 42, T("crema")) + R(12, 12, 88, 6, T("crema-suave")) + `<text class="url" x="15" y="16.5" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("tinta")}">…/doc?n=000000075</text>`;
    let docs = ""; for (let i = 0; i < 4; i++) docs += `<g transform="translate(${16 + i * 21} 22)"><g class="doc" opacity="0">${R(0, 0, 18, 26, T("blanco"))}${R(0, 0, 18, 1, T("papel-sombra"))}${fin ? R(2, 3, 12, 2, T("tinta")) + R(2, 8, 14, 1, T("gris")) + R(2, 11, 10, 1, T("gris")) + R(2, 14, 13, 1, T("gris")) + R(2, 19, 8, 3, T("anil")) : R(2, 4, 14, 18, T("crema-suave")) + txt(9, 16, "?", T("gris"), 5, 'text-anchor="middle"')}</g></g>`;
    const cuenta = fin ? `<g class="cnt">${R(30, 60, 70, 9, T("panel"))}<text class="ct" x="65" y="66.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">0</text></g>` : "";
    const sello = fin ? `<g class="sello2" opacity="0">${R(24, 26, 64, 14, T("salsa"))}${R(26, 28, 60, 10, "none", `stroke="${T("crema")}" stroke-width="1"`)}${txt(56, 35.5, "SITIO APAGADO", T("crema"), 3.6, 'text-anchor="middle"')}</g>` : "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${archiveros}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("madera"))}${R(-20, 76, 200, 1, T("madera-clara"))}${pantalla}${docs}${cuenta}
        <g class="sujeto">${persona(pre + "-p", pal.oficina)}</g>${sello}</g>
      ${etiqueta(4, 80, "MAYO 2019", 42)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 92, 48); p.st.dir = -1;
        const url = el.querySelector(".url"), docs = [...el.querySelectorAll(".doc")], ct = el.querySelector(".ct"), sello = el.querySelector(".sello2");
        let n = 75, t0 = 800, k = 0, fase = "pide";
        if (REDUCIR) { p.paso(0, 16); docs.forEach((d) => d.setAttribute("opacity", 1)); if (fin) { ct.textContent = "885,000,000+"; sello.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "pide" && t0 < 0) {
            n++; url.textContent = "…/doc?n=" + String(n).padStart(9, "0");
            const d = docs[k % 4]; d.setAttribute("opacity", 1); pop(d); k++; t0 = 520;
            if (fin) ct.textContent = k < 8 ? String(k) : (Math.min(885, k * 60) + ",000,000+");
            if (k === 4 && !fin) p.reaccion("?");
            if (k === 6 && fin) p.reaccion("!");
            if (k >= (fin ? 16 : 8)) { fase = "fin"; t0 = 3000; if (fin) { ct.textContent = "885,000,000+"; golpe(sello, { escena: E, alto: 12 }); E.sacudir(1); } }
          } else if (fase === "fin" && t0 < 0) { docs.forEach((d) => d.setAttribute("opacity", 0)); if (sello) sello.style.opacity = 0; n = 75; k = 0; fase = "pide"; t0 = 800; }
        });
      },
    };
  }

  // 3 · Seis torres DNS unidas por la red troncal a un centro de datos.
  // "antes": los paquetes fluyen y un ingeniero corre un comando. "despues": la red se corta y las torres se retiran todas a la vez.
  function dns(pre, modo) {
    const fin = modo === "despues";
    const T6 = [[14, 20], [44, 12], [118, 12], [146, 22], [24, 46], [136, 46]], C0 = [80, 52];
    let lineas = "", torres = "", paq = "";
    T6.forEach(([x, y], i) => {
      lineas += `<line class="lin" x1="${x + 3}" y1="${y + 10}" x2="${C0[0]}" y2="${C0[1]}" stroke="${T("anil")}" stroke-width="1" stroke-dasharray="2 1"/>`;
      torres += `<g class="torre">${R(x, y + 2, 6, 12, T("gris"))}${R(x + 2, y - 2, 2, 4, T("gris"))}<g class="bandera">${R(x + 4, y - 4, 6, 3, "var(--teal)")}</g>${txt(x + 3, y + 19, "DNS", T("crema"), 2.4, 'text-anchor="middle"')}</g>`;
      paq += R(0, 0, 2, 2, "var(--lime)", 'class="pq"');
    });
    const centro = R(66, 50, 28, 22, T("anil-gris")) + R(66, 50, 28, 2, T("vidrio")) + R(70, 56, 4, 3, T("luz")) + R(78, 56, 4, 3, T("luz")) + R(86, 56, 4, 3, T("luz")) + R(76, 64, 8, 8, T("tinta")) + txt(80, 48, "CENTRO DE DATOS", T("crema"), 2.4, 'text-anchor="middle"');
    const aviso = `<g class="aviso" opacity="0">${R(44, 2, 72, 9, T("panel"))}${R(44, 2, 72, 1, T("anil-gris"))}${txt(80, 8, fin ? "SIN DNS · ~6 H" : "MANTENIMIENTO", fin ? T("salsa") : T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs></defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${R(-20, 30, 200, 1, T("cielo-bajo"))}</g>
      <g class="capa" data-f="0.7">${lineas}${torres}${centro}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${paq}
        <g class="sujeto">${persona(pre + "-p", pal.ing)}</g>${aviso}</g>
      ${etiqueta(4, 80, "OCTUBRE 2021", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 104, 48);
        const pqs = [...el.querySelectorAll(".pq")], lins = [...el.querySelectorAll(".lin")], bands = [...el.querySelectorAll(".bandera")], aviso = el.querySelector(".aviso");
        let tt = 0, t0 = 4200, fase = "fluye", k = 0;
        if (REDUCIR) { p.paso(0, 16); if (fin) { lins.forEach((l) => l.setAttribute("stroke", T("pared"))); bands.forEach((b) => b.setAttribute("transform", "translate(0 8)")); } aviso.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); tt += dt; t0 -= dt;
          pqs.forEach((q, i) => { const [x, y] = T6[i]; const u = fase === "fluye" || !fin ? ((tt / 1400 + i / 6) % 1) : 0; q.setAttribute("x", Math.round(x + 3 + (C0[0] - x - 3) * u)); q.setAttribute("y", Math.round(y + 10 + (C0[1] - y - 10) * u)); q.setAttribute("opacity", fase === "fluye" || !fin ? 1 : 0); });
          if (fase === "fluye" && t0 < 0) { golpe(aviso, { escena: E, alto: 8 }); p.reaccion(fin ? "!" : "…"); fase = fin ? "corta" : "fin"; t0 = fin ? 500 : 2600; }
          else if (fase === "corta" && t0 < 0) {
            lins[k].setAttribute("stroke", T("pared")); bands[k].setAttribute("transform", "translate(0 8)"); bands[k].querySelector("rect").setAttribute("fill", T("salsa")); pop(bands[k].querySelector("rect")); k++; t0 = 260;
            if (k === 6) { E.sacudir(1.2); p.ir(80); fase = "fin"; t0 = 3200; }
          } else if (fase === "fin" && t0 < 0) {
            aviso.style.opacity = 0; lins.forEach((l) => l.setAttribute("stroke", T("anil"))); bands.forEach((b) => { b.setAttribute("transform", ""); b.querySelector("rect").setAttribute("fill", "var(--teal)"); });
            p.ir(104); k = 0; fase = "fluye"; t0 = 4200;
          }
        });
      },
    };
  }

  const FABRICAS = { apps: (m) => apps("a1" + m[0], m), liga: (m) => liga("a2" + m[0], m), dns: (m) => dns("a3" + m[0], m) };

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
