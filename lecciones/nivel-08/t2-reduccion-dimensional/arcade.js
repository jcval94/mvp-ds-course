// Capa arcade de «Nivel 8 · Reducción dimensional». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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

  // ---------- escenas de Reducción dimensional ----------
  const pal = {
    encuestador: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("negro") },
    aficionado: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro"), sombrero: T("salsa") },
    genetista: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
  };
  const icono = { bici: (x, y) => R(x, y + 3, 3, 3, T("tinta")) + R(x + 5, y + 3, 3, 3, T("tinta")) + R(x + 1, y + 2, 6, 1, T("salsa")), radio: (x, y) => R(x, y + 1, 7, 5, T("madera")) + R(x + 1, y + 2, 3, 3, T("cafe-oscuro")) + R(x + 5, y, 1, 2, T("gris")), tele: (x, y) => R(x, y, 8, 6, T("traje")) + R(x + 1, y + 1, 6, 4, T("vidrio")), refri: (x, y) => R(x + 1, y - 2, 5, 8, T("blanco")) + R(x + 1, y + 1, 5, 1, T("crema-suave")) };

  // 1 · Una calle de casas: los bienes aparecen sobre cada casa; el ingreso queda en blanco. "despues": las casas se ordenan y salen niños a la escuela.
  function aldea(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("vidrio"), T("anil-gris"), -10, 40);
    const BIENES = [["bici"], ["bici", "radio"], [], ["radio", "tele", "refri"], ["radio", "tele"]];
    const orden = [2, 0, 1, 4, 3]; // de menos a más bienes
    let casas = "";
    BIENES.forEach((b, i) => {
      casas += `<g class="casa" data-i="${i}">${R(0, 36, 22, 18, T(["arena", "piedra", "papel", "piedra-oscura", "arena"][i]))}<polygon points="-2,37 11,28 24,37" fill="${T("ladrillo")}"/>${R(8, 44, 6, 10, T("madera"))}${R(2, 40, 4, 4, T("ventana-noche"))}${R(16, 40, 4, 4, T("ventana-noche"))}<g class="bienes" opacity="0">${b.map((k, j) => icono[k](j * 8 - 1, 18)).join("")}</g>${R(0, 56, 22, 0, T("comal"), 'class="barra"')}</g>`;
    });
    let ninos = ""; if (fin) for (let i = 0; i < 9; i++) ninos += `<g class="nino" opacity="0">${R(0, 0, 3, 3, T("piel"))}${R(0, 0, 3, 1, T("negro"))}${R(-1, 3, 5, 3, T("blanco"))}${R(0, 6, 1, 2, T("traje"))}${R(2, 6, 1, 2, T("traje"))}</g>`;
    const escuela = fin ? `${R(140, 28, 22, 22, T("salsa"))}<polygon points="138,29 151,20 164,29" fill="${T("ladrillo")}"/>${R(148, 40, 6, 10, T("madera"))}${txt(141, 35, "ESCUELA", T("crema"), 2.2)}` : "";
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${R(-20, 40, 200, 40, T("arena"))}</g>
      <g class="capa" data-f="0.7">${escuela}${casas}</g>
      <g class="capa" data-f="1">${R(-20, 62, 200, 28, T("piedra-oscura"))}${R(-20, 62, 200, 1, T("piedra"))}${ninos}
        <g class="sujeto">${persona(pre + "-e", pal.encuestador)}</g>
        <g class="hoja">${R(4, 2, 58, 12, T("papel"))}${R(4, 2, 58, 1, T("blanco"))}<text class="ht" x="8" y="10" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("tinta")}">INGRESO: ?</text></g></g>
      ${etiqueta(4, 80, "INDIA · ENCUESTA", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-e", 2, 46);
        const casas = [...el.querySelectorAll(".casa")], ninos = [...el.querySelectorAll(".nino")], ht = el.querySelector(".ht");
        const xs = (pos) => 6 + pos * 26;
        const colocar = (ordenado) => casas.forEach((g, i) => g.setAttribute("transform", `translate(${xs(ordenado ? orden.indexOf(i) : i)} 0)`));
        colocar(false);
        let fase = "visita", k = 0, t0 = 600;
        const bienesN = (i) => BIENES[i].length;
        if (REDUCIR) { p.paso(0, 16); casas.forEach((g) => g.querySelector(".bienes").setAttribute("opacity", 1)); if (fin) { colocar(true); casas.forEach((g, i) => { const b = g.querySelector(".barra"); b.setAttribute("height", 2 + bienesN(i) * 2); b.setAttribute("y", 56); }); ht.textContent = "INDICE: PC1"; } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          if (fase === "visita" && t0 < 0) { if (k < casas.length) { p.ir(xs(k) + 4); const b = casas[k].querySelector(".bienes"); b.setAttribute("opacity", 1); pop(b); k++; t0 = 900; } else { p.reaccion("?"); fase = fin ? "ordena" : "espera"; t0 = fin ? 1200 : 2800; } }
          else if (fase === "ordena" && t0 < 0) { colocar(true); E.sacudir(0.6); ht.textContent = "INDICE: PC1"; casas.forEach((g, i) => { const b = g.querySelector(".barra"); b.setAttribute("height", 2 + bienesN(i) * 2); pop(b); }); fase = "ninos"; t0 = 600; k = 0; }
          else if (fase === "ninos") {
            if (t0 < 0 && k < ninos.length) { const pos = Math.min(4, Math.floor(Math.sqrt(k * 2.2))); ninos[k].dataset.x = xs(pos) + 8; ninos[k].dataset.y = 64 + (k % 3) * 4; ninos[k].setAttribute("opacity", 1); k++; t0 = 380; }
            ninos.forEach((n) => { if (n.dataset.x) { n.dataset.x = Math.min(150, +n.dataset.x + dt * 0.02); n.setAttribute("transform", `translate(${Math.round(n.dataset.x)} ${n.dataset.y})`); } });
            if (k >= ninos.length && ninos.every((n) => +n.dataset.x >= 150)) { p.reaccion("!"); fase = "espera"; t0 = 2600; }
          }
          else if (fase === "espera" && t0 < 0) { casas.forEach((g) => { g.querySelector(".bienes").setAttribute("opacity", 0); g.querySelector(".barra").setAttribute("height", 0); }); ninos.forEach((n) => { n.setAttribute("opacity", 0); delete n.dataset.x; }); colocar(false); ht.textContent = "INGRESO: ?"; p.ir(2); k = 0; fase = "visita"; t0 = 1200; }
        });
      },
    };
  }

  // 2 · Super Bowl 2001: aficionados pasan los torniquetes; la cámara descompone cada cara. "despues": el marcador de coincidencias y arrestos.
  function estadio(pre, modo) {
    const fin = modo === "despues";
    const c = cielo(pre, T("noche"), T("cielo"), -10, 40);
    let gradas = ""; for (let i = 0; i < 40; i++) gradas += R(i * 5 - 20, 14 + (i % 3) * 3, 3, 2, T(["salsa", "anil", "crema-suave"][i % 3]), 'opacity=".6"');
    const reflectores = R(10, 0, 2, 14, T("gris")) + R(6, -2, 10, 4, T("luz")) + R(146, 0, 2, 14, T("gris")) + R(142, -2, 10, 4, T("luz"));
    const torniquetes = [40, 70, 100].map((x) => R(x, 50, 3, 14, T("gris")) + R(x - 4, 54, 11, 2, T("anil-gris"))).join("");
    const camara = R(118, 20, 2, 26, T("gris")) + R(112, 18, 12, 5, T("traje")) + R(110, 19, 3, 3, T("vidrio")) + `<g class="rec">${R(121, 19, 2, 2, T("salsa"))}</g>`;
    let celdas = ""; for (let i = 0; i < 16; i++) celdas += R(132 + (i % 4) * 5, 28 + Math.floor(i / 4) * 5, 4, 4, T("crema-suave"), `class="cel"`);
    const pantalla = R(129, 24, 26, 28, T("panel")) + R(129, 24, 26, 1, T("anil-gris")) + celdas + `<g class="marca" opacity="0">${R(60, 4, 96, 12, T("panel"))}${R(60, 4, 96, 1, T("anil-gris"))}<text class="mt" x="108" y="12" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">COINCIDENCIAS 19</text></g>`;
    const svg = `<defs>${c.defs}</defs>
      <g class="capa" data-f="0.3">${c.rects}${R(-20, 12, 200, 14, T("morado"))}${gradas}${reflectores}</g>
      <g class="capa" data-f="0.7">${R(-20, 26, 200, 40, T("pared"))}${R(-20, 26, 200, 1, T("gris"))}${camara}${pantalla}</g>
      <g class="capa" data-f="1">${R(-20, 64, 200, 26, T("suelo"))}${R(-20, 64, 200, 1, T("pared"))}${torniquetes}
        <g class="sujeto">${persona(pre + "-a", pal.aficionado)}${persona(pre + "-b", Object.assign({}, pal.aficionado, { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), sombrero: T("anil") }))}</g></g>
      ${etiqueta(4, 80, "TAMPA 2001", 46)}`;
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", -10, 36), b = animarPersona(el, pre + "-b", -40, 36);
        const cel = [...el.querySelectorAll(".cel")], marca = el.querySelector(".marca"), mt = el.querySelector(".mt"), rec = el.querySelector(".rec");
        const TONOS = ["crema", "crema-suave", "piel", "suadero", "gris", "noche"];
        let t0 = 400, n = 0, fase = "pasan";
        const escanea = () => cel.forEach((q) => q.setAttribute("fill", T(TONOS[ri(0, TONOS.length - 1)])));
        if (REDUCIR) { a.paso(0, 16); b.paso(0, 16); escanea(); if (fin) marca.setAttribute("opacity", 1); return; }
        a.ir(170); b.ir(170);
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt); t0 -= dt;
          rec.setAttribute("opacity", Math.floor(t / 400) % 2);
          if (Math.floor(t / 180) % 2 && Math.random() < 0.3) escanea();
          [a, b].forEach((q) => { if (q.st.x > 160) { q.st.x = -16 - Math.random() * 30; q.ir(170); n++; } });
          if (fin && fase === "pasan" && n >= 3) { marca.style.opacity = 1; mt.textContent = "COINCIDENCIAS 19"; golpe(marca, { escena: E, alto: 8 }); fase = "arresto"; t0 = 2400; }
          else if (fin && fase === "arresto" && t0 < 0) { mt.textContent = "ARRESTOS 0"; golpe(marca, { escena: E, alto: 6 }); a.reaccion("?"); fase = "espera"; t0 = 3000; }
          else if (fin && fase === "espera" && t0 < 0) { marca.style.opacity = 0; n = 0; fase = "pasan"; }
          else if (!fin && fase === "pasan" && n >= 2 && t0 < 0) { a.reaccion("?"); t0 = 4000; }
        });
      },
    };
  }

  // 3 · Genética 2008: una nube de puntos con PC1 y PC2. "despues": los puntos se acomodan en la silueta de Europa.
  // Silueta aproximada de Europa (cuadrícula 0 a 50 × 0 a 36), dibujada a mano para la escena.
  const EUROPA = [[6, 28], [9, 27], [12, 28], [8, 31], [11, 31], [5, 25], [14, 22], [17, 20], [15, 25], [19, 23], [12, 13], [13, 16], [11, 10], [14, 9], [21, 17], [24, 15], [23, 20], [26, 18], [29, 16], [28, 21], [24, 25], [26, 28], [28, 31], [30, 24], [33, 22], [36, 20], [32, 17], [35, 15], [38, 18], [41, 16], [44, 19], [40, 23], [43, 25], [37, 27], [35, 30], [39, 30], [30, 11], [27, 8], [25, 5], [29, 4], [32, 7], [34, 10], [37, 8], [40, 11], [44, 12], [47, 15], [46, 22], [22, 11], [18, 17], [20, 28]];
  function europa(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("panel"), T("tinta"), 4);
    const COLS = ["comal", "anil", "salsa", "vidrio", "rosa", "oro"];
    let pts = ""; EUROPA.forEach((e, i) => (pts += R(0, 0, 2, 2, T(COLS[Math.min(5, Math.floor(e[0] / 9))]), `class="pt"`)));
    const pantalla = R(48, 6, 70, 54, T("madera")) + R(50, 8, 66, 50, T("noche")) + pts + txt(52, 56, "PC1 0.30%", T("crema-suave"), 2.4) + txt(86, 14, "PC2 0.15%", T("crema-suave"), 2.4);
    const adn = Array.from({ length: 10 }, (_, i) => R(18 + Math.round(Math.sin(i * 0.8) * 4), 12 + i * 4, 2, 2, T("comal")) + R(18 - Math.round(Math.sin(i * 0.8) * 4), 12 + i * 4, 2, 2, T("anil")) + R(18 - Math.abs(Math.round(Math.sin(i * 0.8) * 4)), 12.5 + i * 4, Math.abs(Math.round(Math.sin(i * 0.8) * 8)) + 2, 1, T("crema-suave"), 'opacity=".5"')).join("");
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}<g class="adn">${adn}</g></g>
      <g class="capa" data-f="0.7">${pantalla}<g class="giro" opacity="0">${R(120, 10, 36, 10, T("panel"))}${txt(122, 16.5, "GIRO 16°", T("comal-claro"), 2.8)}</g></g>
      <g class="capa" data-f="1">${R(-20, 66, 200, 24, T("piedra-oscura"))}${R(-20, 66, 200, 1, T("piedra"))}
        <g class="sujeto">${persona(pre + "-g", pal.genetista)}</g></g>
      ${etiqueta(4, 80, "EUROPA 2008", 50)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-g", 124, 38); p.st.dir = -1;
        const pts = [...el.querySelectorAll(".pt")], giro = el.querySelector(".giro"), adn = el.querySelector(".adn");
        const nube = () => pts.map(() => [70 + 22 * (Math.random() - 0.5) + 6 * gauss01(), 32 + 14 * (Math.random() - 0.5)]);
        function gauss01() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
        let pos = nube(), meta = nube(), fase = "nube", t0 = 2000;
        const mapa = () => EUROPA.map((e) => [58 + e[0] * 1.05, 12 + e[1] * 1.2]);
        const dibujar = () => pts.forEach((q, i) => { q.setAttribute("x", Math.round(pos[i][0])); q.setAttribute("y", Math.round(pos[i][1])); });
        if (REDUCIR) { pos = fin ? mapa() : meta; dibujar(); p.paso(0, 16); if (fin) giro.setAttribute("opacity", 1); return; }
        E.loop((t, dt) => {
          p.paso(t, dt); t0 -= dt;
          adn.setAttribute("transform", `translate(0 ${Math.floor(t / 300) % 2})`);
          pos = pos.map((q, i) => [q[0] + (meta[i][0] - q[0]) * Math.min(1, dt * 0.004), q[1] + (meta[i][1] - q[1]) * Math.min(1, dt * 0.004)]); dibujar();
          if (fase === "nube" && t0 < 0) { if (fin) { meta = mapa(); giro.style.opacity = 1; golpe(giro, { escena: E, alto: 6 }); fase = "mapa"; t0 = 2400; } else { meta = nube(); p.reaccion("?"); t0 = 2200; } }
          else if (fase === "mapa" && t0 < 0) { p.reaccion("!"); E.sacudir(0.6); fase = "fin"; t0 = 3200; }
          else if (fase === "fin" && t0 < 0) { meta = nube(); giro.style.opacity = 0; fase = "nube"; t0 = 2200; }
        });
      },
    };
  }

  const FABRICAS = { aldea: (m) => aldea("a" + m[0], m), estadio: (m) => estadio("e" + m[0], m), europa: (m) => europa("u" + m[0], m) };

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

