// Capa arcade de «Nivel 12 · Código modular y contratos». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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

  // ---------- escenas de «Código modular y contratos» ----------
  const pal = {
    admin: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
    dev: { saco: T("rosa-oscuro"), sacoLuz: T("rosa"), sacoSom: T("morado-claro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    ing: { saco: T("gris"), sacoLuz: T("anil-gris"), sacoSom: T("traje"), pant: T("tinta"), pantSom: T("negro"), pelo: T("cafe") },
  };
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const cartel = (cls, x, y, w, s) => `<g class="${cls}" opacity="0">${R(x, y, w, 11, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 10, w, 1, T("sombra"))}${texto(cls + "-t", x + w / 2, y + 7.5, s, T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
  const ocultar = (c) => { c.setAttribute("opacity", 0); c.style.opacity = ""; };

  // 1 · OpenSSL: un paquete con texto y largo viaja al servidor; la respuesta sale de una tira de memoria.
  // "antes": HOLA(4) y responde 4 celdas. "despues": A(500) y responde la tira completa con secretos.
  function latido(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("tinta"), 2);
    const CEL = ["H", "O", "L", "A", "K", "E", "Y", "P", "W", "D", "C", "O", "O", "K", "I", "E"];
    let tira = ""; CEL.forEach((c, i) => { const x = 18 + i * 8; tira += `<g class="cel">${R(x, 52, 7, 9, T("tinta"))}${txt(x + 3.5, 59, c, T("crema-suave"), 4, 'text-anchor="middle"')}</g>`; });
    const servidor = R(118, 10, 30, 38, T("traje")) + R(118, 10, 30, 1, T("gris")) + [0, 1, 2, 3].map((k) => R(121, 14 + k * 8, 24, 5, T("tinta")) + R(141, 16 + k * 8, 2, 1, "var(--lime)")).join("");
    const cliente = R(12, 22, 22, 15, T("traje")) + R(14, 24, 18, 11, T("ventana-noche")) + R(20, 37, 6, 4, T("traje"));
    const paquete = `<g class="paq" opacity="0">${R(0, 0, 30, 9, T("comal"))}${R(0, 0, 30, 1, T("comal-claro"))}${texto("pq", 15, 6.5, fin ? "A (500)" : "HOLA (4)", T("comal-texto"), 3, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.7">${cliente}${servidor}${R(14, 48, 134, 17, T("panel"))}${txt(18, 50.5, "MEMORIA DEL SERVIDOR", T("comal-claro"), 2.6)}${tira}${paquete}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-p", pal.admin)}</g>${cartel("c1", 42, 64, 76, "HASTA 64 KB")}</g>
      ${etiqueta(4, 80, fin ? "ABRIL 2014" : "OPENSSL 2011", 56)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 150, 48); p.st.dir = -1;
        const cel = [...el.querySelectorAll(".cel")], paq = el.querySelector(".paq"), c1 = el.querySelector(".c1");
        const luz = (n, roja) => cel.forEach((c, i) => c.firstChild.setAttribute("fill", i < n ? (i < 4 ? "var(--lime)" : T("salsa")) : T("tinta")));
        if (REDUCIR) { p.paso(0, 16); luz(fin ? 16 : 4); if (fin) c1.setAttribute("opacity", 1); return; }
        let x = 34, fase = "ida", t0 = 0, k = 0;
        E.loop((t, dt) => {
          p.paso(t, dt);
          if (fase === "ida") { paq.setAttribute("opacity", 1); x += dt * 0.05; paq.setAttribute("transform", `translate(${x.toFixed(1)} 26)`); if (x > 88) { fase = "luz"; k = 0; t0 = 0; paq.setAttribute("opacity", 0); } }
          else if (fase === "luz") { t0 -= dt; if (t0 < 0) { k++; luz(k); t0 = fin ? 90 : 220; if (k >= (fin ? 16 : 4)) { fase = "espera"; t0 = fin ? 3200 : 1600; if (fin) { golpe(c1, { escena: E, alto: 8 }); E.sacudir(1); p.reaccion("!"); } else p.reaccion("?"); } } }
          else { t0 -= dt; if (t0 < 0) { luz(0); ocultar(c1); x = 34; fase = "ida"; } }
        });
      },
    };
  }

  // 2 · npm 2016: torre de bloques sobre un bloque chiquito.
  // "antes": la torre se arma. "despues": el bloque chiquito desaparece, la torre cae, el bloque vuelve.
  function torre(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("cielo"), T("morado"), 2);
    const COL = ["anil", "salsa", "comal", "rosa", "vidrio", "oro"];
    let bloques = ""; for (let i = 0; i < 6; i++) { const w = 46 - i * 4, x = 80 - w / 2; bloques += `<g class="bq" data-i="${i}">${R(x, 62 - (i + 1) * 9, w, 8, T(COL[i]))}${R(x, 62 - (i + 1) * 9, w, 1, T("crema"), 'opacity=".5"')}</g>`; }
    const base = `<g class="lp">${R(74, 63, 12, 6, "var(--lime)")}${txt(80, 67.5, "L-PAD", T("tinta"), 2.2, 'text-anchor="middle"')}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.8"><g class="pila">${bloques}</g>${base}${R(30, 69, 100, 7, T("piedra-oscura"))}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        <g class="sujeto">${persona(pre + "-p", pal.dev)}</g>${cartel("c1", 104, 18, 50, "11 LINEAS")}${cartel("c2", 104, 32, 50, "2.5 HORAS")}</g>
      ${etiqueta(4, 80, "NPM 2016", 40)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 128, 48); p.st.dir = -1;
        const bq = [...el.querySelectorAll(".bq")], lp = el.querySelector(".lp"), c1 = el.querySelector(".c1"), c2 = el.querySelector(".c2");
        const muestra = (n) => bq.forEach((b, i) => { b.setAttribute("opacity", i < n ? 1 : 0); b.removeAttribute("transform"); });
        if (REDUCIR) { p.paso(0, 16); muestra(6); if (fin) { c1.setAttribute("opacity", 1); c2.setAttribute("opacity", 1); } return; }
        let n = 0, t0 = 600, fase = "arma", caida = 0;
        muestra(0);
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "arma" && t0 < 0) { n++; muestra(n); pop(bq[n - 1]); p.ir(n % 2 ? 120 : 132); t0 = 520; if (n >= 6) { fase = fin ? "quita" : "espera"; t0 = fin ? 900 : 2200; } }
          else if (fase === "espera" && t0 < 0) { n = 0; muestra(0); fase = "arma"; t0 = 500; }
          else if (fase === "quita" && t0 < 0) { lp.setAttribute("opacity", 0); fase = "cae"; caida = 0; p.reaccion("!"); golpe(c1, { escena: E, alto: 8 }); }
          else if (fase === "cae") { caida += dt; bq.forEach((b, i) => b.setAttribute("transform", `translate(${Math.round((i % 2 ? 1 : -1) * caida * 0.012 * (i + 1))} ${Math.min(62, Math.round(caida * caida * 0.00006 * (6 - i + 3)))}) `)); if (caida > 900) { E.sacudir(1.3); fase = "vuelve"; t0 = 1300; } }
          else if (fase === "vuelve" && t0 < 0) { lp.setAttribute("opacity", 1); pop(lp); golpe(c2, { escena: E, alto: 8 }); n = 0; muestra(0); fase = "rearma"; t0 = 400; }
          else if (fase === "rearma" && t0 < 0) { n++; muestra(n); t0 = 260; if (n >= 6) { fase = "fin"; t0 = 2600; } }
          else if (fase === "fin" && t0 < 0) { ocultar(c1); ocultar(c2); n = 0; muestra(0); fase = "arma"; t0 = 500; }
        });
      },
    };
  }

  // 3 · Uber 2016: laptop con código; una línea tiene una llave dorada.
  // "antes": el ingeniero escribe y la llave brilla. "despues": la llave viaja a la nube, salen datos, letrero.
  function llave(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("pared"), T("gris"), 3);
    let lineas = ""; for (let i = 0; i < 6; i++) lineas += R(36, 26 + i * 4, 10 + ((i * 7) % 18), 1.5, i === 3 ? T("oro") : T("vidrio"), `class="ln" opacity="0"`);
    const laptop = R(32, 22, 36, 26, T("traje")) + R(34, 24, 32, 22, T("tinta")) + R(28, 48, 44, 3, T("gris")) + lineas;
    const key = `<g class="key" opacity="0">${R(0, 0, 5, 5, T("oro"))}${R(1, 1, 3, 3, T("tinta"))}${R(5, 2, 6, 1, T("oro"))}${R(9, 3, 1, 2, T("oro"))}</g>`;
    const nube = R(116, 14, 34, 12, T("crema")) + R(120, 10, 14, 6, T("crema")) + R(130, 8, 12, 8, T("crema")) + R(116, 25, 34, 1, T("papel-sombra")) + `<g class="tapa">${R(124, 26, 18, 10, T("anil-gris"))}${R(131, 29, 4, 4, T("oro"))}</g>`;
    let datos = ""; for (let i = 0; i < 8; i++) datos += R(0, 0, 3, 3, T("salsa"), `class="dt" opacity="0"`);
    const escritorio = R(20, 51, 60, 3, T("madera-clara")) + R(20, 54, 60, 2, T("madera")) + R(24, 56, 3, 20, T("madera")) + R(73, 56, 3, 20, T("cafe"));
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(90, 6, 66, 36, T("ventana-noche"))}${R(90, 6, 66, 1, T("pared"))}</g>
      <g class="capa" data-f="0.7">${nube}${datos}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${escritorio}${laptop}${key}
        <g class="sujeto">${persona(pre + "-p", pal.ing)}</g>${cartel("c1", 92, 50, 62, "57 MILLONES")}</g>
      ${etiqueta(4, 80, "SAN FRANCISCO 2016", 76)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 8, 48);
        const ln = [...el.querySelectorAll(".ln")], key = el.querySelector(".key"), dt0 = [...el.querySelectorAll(".dt")], tapa = el.querySelector(".tapa"), c1 = el.querySelector(".c1");
        if (REDUCIR) { p.paso(0, 16); ln.forEach((l) => l.setAttribute("opacity", 1)); if (fin) { tapa.setAttribute("opacity", 0); c1.setAttribute("opacity", 1); } return; }
        let fase = "escribe", k = 0, t0 = 400, kx = 0, vida = 0;
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "escribe" && t0 < 0) { if (k < 6) { ln[k].setAttribute("opacity", 1); if (k === 3) { p.reaccion("!"); } k++; t0 = 420; } else { fase = fin ? "viaja" : "brilla"; t0 = 1800; kx = 0; } }
          else if (fase === "brilla") { ln[3].setAttribute("opacity", Math.floor(t / 250) % 2 ? 1 : 0.3); if (t0 < 0) { ln.forEach((l) => l.setAttribute("opacity", 0)); k = 0; fase = "escribe"; t0 = 600; } }
          else if (fase === "viaja") { key.setAttribute("opacity", 1); kx += dt * 0.045; const x = 50 + kx, y = 36 - kx * 0.16; key.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); if (x > 126) { key.setAttribute("opacity", 0); tapa.setAttribute("opacity", 0); fase = "datos"; vida = 0; } }
          else if (fase === "datos") { vida += dt; dt0.forEach((d, i) => { const s = Math.max(0, vida - i * 120); d.setAttribute("opacity", s > 0 && s < 900 ? 1 : 0); d.setAttribute("transform", `translate(${(130 + (i % 4) * 4 + s * 0.02).toFixed(1)} ${(30 + s * 0.03).toFixed(1)})`); }); if (vida > 1900) { fase = "letrero"; golpe(c1, { escena: E, alto: 8 }); E.sacudir(1); t0 = 3000; } }
          else if (fase === "letrero" && t0 < 0) { ocultar(c1); tapa.setAttribute("opacity", 1); ln.forEach((l) => l.setAttribute("opacity", 0)); k = 0; fase = "escribe"; t0 = 600; }
          if (fase === "escribe") p.ir(14); else if (fase === "viaja") p.ir(4);
        });
      },
    };
  }

  const FABRICAS = { latido: (m) => latido("h" + m[0], m), torre: (m) => torre("t" + m[0], m), llave: (m) => llave("k" + m[0], m) };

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
