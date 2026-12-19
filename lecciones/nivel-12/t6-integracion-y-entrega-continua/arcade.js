// Capa arcade de «Nivel 12 · Integración y entrega continua». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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


  // ---------- escenas de Integración y entrega continua ----------
  const pal = {
    guardia: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    ci: { saco: "var(--teal)", sacoLuz: T("vidrio"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    red: { saco: T("naranja"), sacoLuz: T("comal-claro"), sacoSom: T("ladrillo"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
  };
  const rack = (x, nombre) => R(x, 18, 26, 54, T("tinta")) + R(x, 18, 26, 2, T("gris")) + [0, 1, 2, 3, 4, 5].map((i) => R(x + 3, 24 + i * 7, 20, 4, T("traje"))).join("") + txt(x + 13, 15, nombre, T("crema"), 2.8, 'text-anchor="middle"');

  // 1 · Cuarto de servidores de noche: db1 (principal) y db2 (réplica).
  // "antes": la réplica deja de copiar y el ingeniero teclea. "despues": db1 se vacía y cinco respaldos muestran una cruz; solo brilla la copia de 6 h.
  function noche(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 3);
    let leds = ""; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) leds += R(r ? 120 : 30, 25 + i * 7, 2, 2, "var(--lime)", `class="led${r}"`);
    let resp = ""; ["DUMP", "S3", "DISCO", "REPL", "LVM24"].forEach((t, i) => (resp += `<g class="rp" opacity="0">${R(4 + i * 22, 2, 20, 10, T("panel"))}${txt(14 + i * 22, 8, t, T("crema"), 2.2, 'text-anchor="middle"')}${txt(20 + i * 22, 11.5, "X", T("salsa"), 3, 'text-anchor="middle"')}</g>`));
    const salva = fin ? `<g class="salva" opacity="0">${R(114, 2, 40, 10, "var(--teal)")}${txt(134, 9, "COPIA 6H", T("crema"), 2.6, 'text-anchor="middle"')}</g>` : "";
    const flechas = `<g class="rep">${[0, 1, 2].map((i) => R(60 + i * 18, 40, 10, 2, T("vidrio"), `class="fl"`)).join("")}</g>`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="1">${R(-20, 72, 200, 18, T("suelo"))}${R(-20, 72, 200, 1, T("pared"))}${rack(26, "DB1")}${rack(116, "DB2")}${leds}${flechas}${resp}${salva}
        ${R(66, 56, 30, 16, T("traje"))}${R(68, 58, 26, 10, T("negro"))}<text class="cmd" x="70" y="64" font-family="'Press Start 2P',monospace" font-size="2.2" fill="var(--lime)">$ _</text>
        <g class="sujeto">${persona(pre + "-p", pal.guardia)}</g></g>
      ${etiqueta(4, 80, "31 ENE 2017", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 92, 44); p.st.dir = -1;
        const fl = [...el.querySelectorAll(".fl")], l0 = [...el.querySelectorAll(".led0")], l1 = [...el.querySelectorAll(".led1")], rps = [...el.querySelectorAll(".rp")], salva = el.querySelector(".salva"), cmd = el.querySelector(".cmd");
        let tt = 0, t0 = 2600, fase = "copia", k = 0;
        if (REDUCIR) { p.paso(0, 16); if (fin) { l0.forEach((l) => l.setAttribute("fill", T("salsa"))); rps.forEach((r) => r.setAttribute("opacity", 1)); salva.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); tt += dt; t0 -= dt;
          if (fase === "copia") fl.forEach((f, i) => f.setAttribute("opacity", Math.floor(tt / 200 + i) % 3 ? 1 : 0.2));
          if (fase === "copia" && t0 < 0) { fl.forEach((f) => f.setAttribute("fill", T("salsa"))); p.reaccion("?"); cmd.textContent = "$ rm -rf data/"; fase = fin ? "borra" : "fin"; t0 = fin ? 1400 : 2800; }
          else if (fase === "borra" && t0 < 0) { l0[k].setAttribute("fill", T("pared")); pop(l0[k]); k++; t0 = 140; if (k === 6) { p.reaccion("!"); E.sacudir(1.2); fase = "respaldos"; k = 0; t0 = 700; } }
          else if (fase === "respaldos" && t0 < 0) { if (k < 5) { rps[k].setAttribute("opacity", 1); golpe(rps[k], { escena: E, alto: 5 }); k++; t0 = 420; } else { salva.setAttribute("opacity", 1); golpe(salva, { escena: E, alto: 8 }); fase = "fin"; t0 = 3000; } }
          else if (fase === "fin" && t0 < 0) {
            fl.forEach((f) => f.setAttribute("fill", T("vidrio"))); l0.forEach((l) => l.setAttribute("fill", "var(--lime)")); rps.forEach((r) => { r.setAttribute("opacity", 0); r.style.opacity = ""; }); if (salva) { salva.setAttribute("opacity", 0); salva.style.opacity = ""; }
            cmd.textContent = "$ _"; k = 0; fase = "copia"; t0 = 2600;
          }
        });
      },
    };
  }

  // 2 · Una tubería de CI: probar → cobertura → publicar, con una caja de llaves.
  // "antes": el script baja de la nube y entra al paso de cobertura. "despues": del paso sale un hilo que lleva llaves a un servidor lejano.
  function tuberia(pre, modo) {
    const fin = modo === "despues";
    const c1 = cielo(pre, T("cielo"), T("cielo-bajo"), -10, 40);
    const paso = (x, t) => R(x, 44, 34, 16, T("panel")) + R(x, 44, 34, 1, T("anil-gris")) + txt(x + 17, 54, t, T("crema"), 2.6, 'text-anchor="middle"');
    const tubo = R(4, 50, 150, 4, T("gris")) + paso(8, "PRUEBAS") + paso(62, "COBERTURA") + paso(116, "PUBLICAR");
    const llavero = R(66, 64, 26, 8, T("madera")) + [0, 1, 2].map((i) => R(69 + i * 7, 62, 3, 6, T("oro"))).join("");
    const nube = R(64, 4, 30, 10, T("crema-suave")) + R(60, 8, 38, 6, T("crema-suave")) + txt(79, 12, "codecov.io", T("tinta"), 2.2, 'text-anchor="middle"');
    const script = `<g class="scr">${R(0, 0, 8, 10, T("papel"))}${R(1, 2, 6, 1, T("tinta"))}${R(1, 5, 5, 1, T("tinta"))}</g>`;
    const lejos = fin ? `${R(140, 4, 16, 20, T("tinta"))}${R(142, 7, 12, 2, T("salsa"))}${R(142, 12, 12, 2, T("salsa"))}<text class="dias" x="148" y="30" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("salsa")}">DIA 0</text>` : "";
    let viaje = ""; if (fin) for (let i = 0; i < 4; i++) viaje += R(0, 0, 3, 2, T("oro"), 'class="ll" opacity="0"');
    const svg = `<defs>${c1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${c1.rects}${nube}${lejos}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 16, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}${tubo}${llavero}<g class="scrpos">${script}</g>${viaje}
        <g class="sujeto">${persona(pre + "-p", pal.ci)}</g></g>
      ${etiqueta(4, 80, "ENERO 2021", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 30, 46);
        const sp = el.querySelector(".scrpos"), scr = el.querySelector(".scr"), lls = [...el.querySelectorAll(".ll")], dias = el.querySelector(".dias");
        let y = 14, t0 = 0, fase = "baja", d = 0;
        const vuelos = lls.map(() => ({ on: false, u: 0 }));
        const pon = () => sp.setAttribute("transform", `translate(75 ${Math.round(y)})`);
        if (REDUCIR) { p.paso(0, 16); y = 34; pon(); if (fin) dias.textContent = "DIA 60"; return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "baja") { y += dt * 0.012; pon(); if (y >= 34) { pop(scr); p.reaccion(fin ? "!" : "…"); fase = fin ? "fuga" : "fin"; t0 = fin ? 5200 : 2600; } }
          else if (fase === "fuga") {
            vuelos.forEach((v, i) => {
              if (!v.on && Math.random() < 0.03) Object.assign(v, { on: true, u: 0 });
              if (v.on) { v.u += dt / 1100; const x = 79 + (146 - 79) * v.u, yy = 62 - (62 - 20) * v.u - Math.sin(v.u * Math.PI) * 10; lls[i].setAttribute("x", Math.round(x)); lls[i].setAttribute("y", Math.round(yy)); lls[i].setAttribute("opacity", 1); if (v.u >= 1) { v.on = false; lls[i].setAttribute("opacity", 0); d = Math.min(60, d + 4); dias.textContent = "DIA " + d; } }
            });
            if (t0 < 0) { dias.textContent = "DIA 60"; E.sacudir(1); fase = "fin"; t0 = 2400; }
          } else if (fase === "fin" && t0 < 0) { lls.forEach((l) => l.setAttribute("opacity", 0)); vuelos.forEach((v) => (v.on = false)); if (dias) dias.textContent = "DIA 0"; d = 0; y = 14; fase = "baja"; }
        });
      },
    };
  }

  // 3 · Mapa del mundo con puntos de servidores.
  // "antes": una regla nueva lista y el botón de desplegar. "despues": todos los puntos se ponen rojos a la vez y vuelven a verde 27 minutos después.
  function mapa(pre, modo) {
    const fin = modo === "despues";
    const tierra = (x, y, w, h) => R(x, y, w, h, T("anil-gris"), 'opacity=".55"');
    const continentes = tierra(14, 14, 34, 18) + tierra(30, 32, 14, 22) + tierra(70, 12, 22, 14) + tierra(74, 26, 16, 24) + tierra(94, 12, 44, 20) + tierra(124, 40, 18, 12);
    const PTS = [[24, 20], [38, 24], [34, 40], [40, 50], [76, 18], [84, 22], [80, 34], [84, 44], [100, 18], [112, 22], [126, 20], [132, 28], [118, 26], [130, 44], [136, 48], [62, 30]];
    const puntos = PTS.map(([x, y]) => R(x, y, 3, 3, "var(--lime)", 'class="pt"')).join("");
    const cpu = `${R(108, 60, 46, 8, T("panel"))}${txt(110, 66, "CPU", T("crema"), 2.6)}${R(122, 62, 30, 4, T("traje"))}${R(122, 62, 3, 4, "var(--teal)", 'class="cpu"')}`;
    const cartel = `<g class="aviso" opacity="0">${R(52, 2, 56, 10, T("panel"))}${R(52, 2, 56, 1, T("anil-gris"))}<text class="av" x="80" y="9" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${fin ? T("salsa") : T("comal-claro")}">${fin ? "502" : "REGLA LISTA"}</text></g>`;
    const svg = `<defs></defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${continentes}</g>
      <g class="capa" data-f="0.8">${puntos}${cartel}</g>
      <g class="capa" data-f="1">${R(-20, 74, 200, 16, T("suelo"))}${R(-20, 74, 200, 1, T("pared"))}${R(60, 60, 26, 14, T("traje"))}${R(66, 62, 14, 6, T("salsa"), 'class="boton"')}${txt(73, 72, "DEPLOY", T("crema"), 2.2, 'text-anchor="middle"')}${cpu}
        <g class="sujeto">${persona(pre + "-p", pal.red)}</g></g>
      ${etiqueta(4, 80, "2 JUL 2019", 44)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 40, 46);
        const pts = [...el.querySelectorAll(".pt")], cpu = el.querySelector(".cpu"), aviso = el.querySelector(".aviso"), av = el.querySelector(".av"), boton = el.querySelector(".boton");
        let t0 = 1800, fase = "espera", w = 3;
        if (REDUCIR) { p.paso(0, 16); aviso.setAttribute("opacity", 1); if (fin) { pts.forEach((q) => q.setAttribute("fill", T("salsa"))); cpu.setAttribute("width", 30); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          pts.forEach((q, i) => q.setAttribute("opacity", Math.floor(t / 300 + i) % 4 ? 1 : 0.6));
          if (fase === "espera" && t0 < 0) { p.ir(58); golpe(aviso, { escena: E, alto: 6 }); fase = fin ? "pulsa" : "fin"; t0 = fin ? 1200 : 3000; if (!fin) p.reaccion("?"); }
          else if (fase === "pulsa" && t0 < 0) { pop(boton); pts.forEach((q) => q.setAttribute("fill", T("salsa"))); av.textContent = "502"; p.reaccion("!"); E.sacudir(1.4); fase = "arde"; t0 = 2600; }
          else if (fase === "arde") { w = Math.min(30, w + dt * 0.05); cpu.setAttribute("width", Math.round(w)); cpu.setAttribute("fill", T("salsa")); if (t0 < 0) { av.textContent = "27 MIN"; pts.forEach((q) => q.setAttribute("fill", "var(--lime)")); fase = "fin"; t0 = 2600; } }
          else if (fase === "fin" && t0 < 0) { aviso.style.opacity = 0; aviso.setAttribute("opacity", 0); aviso.style.opacity = ""; av.textContent = fin ? "502" : "REGLA LISTA"; w = 3; cpu.setAttribute("width", 3); cpu.setAttribute("fill", "var(--teal)"); p.ir(40); fase = "espera"; t0 = 1800; }
        });
      },
    };
  }

  const FABRICAS = { noche: (m) => noche("c1" + m[0], m), tuberia: (m) => tuberia("c2" + m[0], m), mapa: (m) => mapa("c3" + m[0], m) };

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
