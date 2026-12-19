// Capa arcade de «Validación temporal»: Washington, río Colorado 1922, Greenwich 1998.
// Cada escena tiene dos modos: "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
// Motor copiado del patrón N3·T3 (escenas pixel, personajes, golpes, HUD, mosaico, sello).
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

  // ---------- escenas de Validación temporal ----------
  const pal = {
    economista: { saco: T("anil-gris"), sacoLuz: T("vidrio"), sacoSom: T("gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    agrimensor: { saco: T("madera-clara"), sacoLuz: T("oro"), sacoSom: T("madera"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe-oscuro"), sombrero: T("arena"), sombreroLuz: T("crema") },
    operador: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("oro") },
  };

  // 1 · Washington: un economista compara la cifra que se publicó en su momento con la revisada.
  // "antes": solo la hoja «publicado entonces» y un «?» en la de hoy. "despues": aparecen las dos barras, distintas, con «≠».
  function oficina(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("papel"), T("arena"), 3);
    const hoja = (x, titulo, cls) => `${R(x, 14, 34, 40, T("blanco"))}${R(x, 14, 34, 2, T("papel-sombra"))}${txt(x + 17, 21, titulo, T("tinta"), 2.6, 'text-anchor="middle"')}${R(x + 4, 24, 26, 1, T("papel-sombra"))}<rect class="${cls}" x="${x + 11}" y="50" width="12" height="0" fill="${cls === "b1" ? T("anil") : T("salsa")}"/>${R(x + 4, 50, 26, 1, T("tinta"))}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}${R(110, 8, 40, 26, T("vidrio"))}${R(110, 8, 40, 26, T("anil-gris"), 'opacity=".5"')}${R(129, 8, 2, 26, T("madera"))}${R(110, 20, 40, 2, T("madera"))}</g>
      <g class="capa" data-f="0.7">${hoja(12, "ENTONCES", "b1")}${hoja(56, "HOY", "b2")}<text class="oq" x="73" y="42" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="6" fill="${T("salsa")}" opacity="0">?</text><text class="ne" x="51" y="40" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="7" fill="${T("salsa")}" opacity="0">≠</text></g>
      <g class="capa" data-f="1">${R(-20, 64, 200, 26, T("madera"))}${R(-20, 64, 200, 2, T("madera-clara"))}${R(6, 58, 90, 6, T("madera-clara"))}${R(10, 64, 4, 12, T("cafe"))}${R(88, 64, 4, 12, T("cafe"))}
        <g class="sujeto">${persona(pre + "-p", pal.economista)}</g>
        <g class="cal">${R(112, 40, 30, 12, T("papel"))}${R(112, 40, 30, 2, T("salsa"))}<text class="ct" x="127" y="49" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("tinta")}">1975</text></g></g>
      ${etiqueta(4, 80, "WASHINGTON", 48)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 100, 36); p.st.dir = -1;
        const b1 = el.querySelector(".b1"), b2 = el.querySelector(".b2"), oq = el.querySelector(".oq"), ne = el.querySelector(".ne"), ct = el.querySelector(".ct");
        const alto = (b, h) => { b.setAttribute("y", 50 - h); b.setAttribute("height", h); };
        let t0 = 900, fase = "entonces", anio = 1975;
        if (REDUCIR) { p.paso(0, 16); alto(b1, 20); if (fin) { alto(b2, 8); ne.setAttribute("opacity", 1); ct.textContent = "HOY"; } else oq.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "entonces" && t0 < 0) { alto(b1, 20); pop(b1); p.ir(40); p.reaccion("…"); fase = "anios"; t0 = 1400; }
          else if (fase === "anios" && t0 < 0) {
            if (!fin) { oq.setAttribute("opacity", 1); pop(oq); p.reaccion("?"); fase = "espera"; t0 = 3000; }
            else if (anio < 2000) { anio += 5; ct.textContent = anio; pop(el.querySelector(".cal")); alto(b2, Math.max(8, 20 - (anio - 1975) / 2)); t0 = 500; if (anio === 1980) p.ir(76); }
            else { ct.textContent = "HOY"; golpe(ne, { escena: E, alto: 8 }); p.reaccion("!"); fase = "espera"; t0 = 3200; }
          } else if (fase === "espera" && t0 < 0) { alto(b1, 0); alto(b2, 0); oq.setAttribute("opacity", 0); ne.style.opacity = 0; anio = 1975; ct.textContent = "1975"; p.ir(100); fase = "entonces"; t0 = 900; }
        });
      },
    };
  }

  // 2 · Río Colorado: un cañón, el río y una regla de aforo; el contador de años avanza.
  // "antes": de 1905 a 1922 con el agua alta y un «?». "despues": sigue hasta 2021, el agua baja y deja la marca blanca en la roca.
  function rio(pre, modo) {
    const fin = modo === "despues";
    const cl = cielo(pre, T("comal-claro"), T("vidrio"), 0, 30);
    const roca = pat(`${pre}-ro`, T("ladrillo"), T("naranja"), 4) + pat(`${pre}-r2`, T("cafe"), T("ladrillo"), 6);
    let ondas = ""; for (let i = 0; i < 12; i++) ondas += R(0, 0, 6, 1, T("vidrio"), 'class="on"');
    const svg = `<defs>${cl.defs}${roca}</defs>
      <g class="capa" data-f="0.3">${cl.rects}${R(130, 6, 8, 8, T("ventana"))}</g>
      <g class="capa" data-f="0.6">${R(-20, 20, 70, 70, `url(#${pre}-r2)`)}${R(110, 16, 70, 74, `url(#${pre}-r2)`)}${R(-20, 30, 50, 60, `url(#${pre}-ro)`)}${R(124, 26, 60, 64, `url(#${pre}-ro)`)}
        <rect class="anillo" x="-20" y="44" width="200" height="0" fill="${T("crema")}" opacity=".85"/>
        <rect class="agua" x="-20" y="44" width="200" height="46" fill="${T("anil")}"/>${ondas}</g>
      <g class="capa" data-f="1">${R(92, 30, 3, 50, T("blanco"))}${[0, 1, 2, 3, 4].map((i) => R(95, 34 + i * 9, 3, 1, T("tinta"))).join("")}
        ${R(60, 34, 30, 6, T("madera-clara"))}${R(60, 40, 30, 2, T("madera"))}
        <g class="sujeto">${persona(pre + "-p", pal.agrimensor)}</g>
        <g class="cal">${R(4, 4, 30, 11, T("papel"))}${R(4, 4, 30, 2, T("salsa"))}<text class="ct" x="19" y="13" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("tinta")}">1905</text></g>
        <text class="rq" x="120" y="20" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="6" fill="${T("salsa")}" opacity="0">?</text>
        <g class="rec" opacity="0">${R(112, 8, 44, 11, T("salsa"))}${txt(134, 15.5, "RECORTE", T("blanco"), 3.4, 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "RIO COLORADO", 54)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 66, 6);
        const agua = el.querySelector(".agua"), anillo = el.querySelector(".anillo"), ct = el.querySelector(".ct"), rq = el.querySelector(".rq"), rec = el.querySelector(".rec");
        const ondas = [...el.querySelectorAll(".on")].map((o, i) => ({ o, x: i * 15, y: 0 }));
        let anio = 1905, t0 = 400, fase = "anios", nivel = 44;
        const pon = (y) => { nivel = y; agua.setAttribute("y", Math.round(y)); agua.setAttribute("height", 90 - Math.round(y)); anillo.setAttribute("height", Math.max(0, Math.round(y) - 44)); };
        if (REDUCIR) { p.paso(0, 16); if (fin) { pon(62); ct.textContent = "2021"; rec.setAttribute("opacity", 1); } else { ct.textContent = "1922"; rq.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt);
          ondas.forEach((w, i) => { w.x += dt * 0.02; if (w.x > 170) w.x = -10; w.o.setAttribute("x", Math.round(w.x)); w.o.setAttribute("y", Math.round(nivel + 3 + (i % 4) * 9)); });
          t0 -= dt;
          if (fase === "anios" && t0 < 0) {
            if (anio < 1922) { anio++; pon(44 + Math.sin(anio) * 1.5); t0 = 220; }
            else if (!fin) { rq.setAttribute("opacity", 1); pop(rq); p.reaccion("?"); fase = "espera"; t0 = 3000; }
            else if (anio < 2021) { anio += 3; pon(Math.min(62, 44 + (anio - 1922) / 99 * 12 + (anio > 2000 ? (anio - 2000) / 21 * 6 : 0))); t0 = 140; }
            else { anio = 2021; golpe(rec, { escena: E, alto: 8 }); p.reaccion("!"); fase = "espera"; t0 = 3200; }
            ct.textContent = anio;
          } else if (fase === "espera" && t0 < 0) { anio = 1905; ct.textContent = "1905"; pon(44); rq.setAttribute("opacity", 0); rec.style.opacity = 0; fase = "anios"; t0 = 400; }
        });
      },
    };
  }

  // 3 · Greenwich, Connecticut: un operador frente a pantallas; la ganancia sube suave.
  // "antes": la línea sube y aparece «?». "despues": en «AGO 98» la línea se desploma y la pantalla se pone roja.
  function fondo(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("noche"), T("morado"), 3);
    const pantalla = (x, cls) => `${R(x, 10, 46, 32, T("tinta"))}${R(x, 10, 46, 1, T("anil-gris"))}${R(x + 2, 12, 42, 28, T("panel"), `class="${cls}"`)}`;
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, `url(#${pre}-mu)`)}</g>
      <g class="capa" data-f="0.7">${pantalla(8, "pa")}${pantalla(58, "pb")}${pantalla(108, "pc")}
        <path class="ln" d="" fill="none" stroke="${T("comal-claro")}" stroke-width="1.2"/>
        ${txt(110, 18, "GANANCIA", T("comal-claro"), 2.6)}<text class="gn" x="131" y="32" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="5" fill="${T("crema")}">+0%</text>
        <text class="fq" x="96" y="26" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="6" fill="${T("salsa")}" opacity="0">?</text>
        <g class="ago" opacity="0">${R(66, 44, 30, 8, T("salsa"))}${txt(81, 50, "AGO 98", T("blanco"), 3, 'text-anchor="middle"')}</g></g>
      <g class="capa" data-f="1">${R(-20, 62, 200, 28, T("traje"))}${R(-20, 62, 200, 2, T("gris"))}${R(10, 56, 140, 6, T("gris"))}${R(10, 56, 140, 1, T("anil-gris"))}
        <g class="sujeto">${persona(pre + "-p", pal.operador)}</g></g>
      ${etiqueta(4, 80, "GREENWICH 1998", 60)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 72, 34);
        const ln = el.querySelector(".ln"), gn = el.querySelector(".gn"), fq = el.querySelector(".fq"), ago = el.querySelector(".ago"), pans = [...el.querySelectorAll(".pa,.pb,.pc")];
        let i = 0, t0 = 300, fase = "sube", path = "", g = 0;
        const N = 44, x = (k) => 10 + k * 2.2;
        const y = (k) => (k < 34 || !fin ? 38 - k * 0.55 + Math.sin(k * 1.3) * 1.2 : 38 - 33 * 0.55 + (k - 33) * 2.6);
        const sigue = () => { path += (path ? "L" : "M") + x(i).toFixed(1) + "," + Math.min(40, y(i)).toFixed(1); ln.setAttribute("d", path); g = fin && i >= 34 ? Math.round(40 - (i - 33) * 9) : Math.round(i * 1.2); gn.textContent = (g >= 0 ? "+" : "") + g + "%"; };
        if (REDUCIR) { p.paso(0, 16); for (i = 0; i < (fin ? N : 34); i++) sigue(); if (fin) { ago.setAttribute("opacity", 1); pans.forEach((s) => s.setAttribute("fill", T("rosa-oscuro"))); } else fq.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "sube" && t0 < 0) {
            if (i < (fin ? N : 34)) { sigue(); if (fin && i === 34) { golpe(ago, { escena: E, alto: 8 }); E.sacudir(1.5); pans.forEach((s) => s.setAttribute("fill", T("rosa-oscuro"))); p.reaccion("!"); } if (i === 12) p.ir(56); i++; t0 = fin && i > 34 ? 160 : 120; }
            else { if (!fin) { fq.setAttribute("opacity", 1); pop(fq); p.reaccion("?"); } fase = "espera"; t0 = 3000; }
          } else if (fase === "espera" && t0 < 0) { path = ""; ln.setAttribute("d", ""); i = 0; gn.textContent = "+0%"; fq.setAttribute("opacity", 0); ago.style.opacity = 0; pans.forEach((s) => s.setAttribute("fill", T("panel"))); p.ir(72); fase = "sube"; t0 = 300; }
        });
      },
    };
  }

  const FABRICAS = { oficina: (m) => oficina("v1" + m[0], m), rio: (m) => rio("v2" + m[0], m), fondo: (m) => fondo("v3" + m[0], m) };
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
