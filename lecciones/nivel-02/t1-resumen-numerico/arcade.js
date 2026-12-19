// Capa arcade de «Resumen numérico» (estilo v2): escenas pixel con dos modos,
// "antes" (arriba del caso, sin desenlace) y "despues" (dentro de la revelación).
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
  // ---------- utilidades de escena (estructura, no coreografía) ----------
  const PAL2 = {
    anil: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    comal: { saco: T("comal"), sacoLuz: T("comal-claro"), sacoSom: T("naranja"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe") },
    traje: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("tinta"), pantSom: T("sombra"), pelo: T("cafe-oscuro") },
    salsa: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    bata: { saco: T("papel"), sacoLuz: T("blanco"), sacoSom: T("papel-sombra"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("crema-suave") },
    sombrero: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("tinta"), pantSom: T("sombra"), pelo: T("crema-suave"), sombrero: T("tinta"), sombreroLuz: T("gris") },
    granjero: { saco: T("madera"), sacoLuz: T("madera-clara"), sacoSom: T("cafe"), pant: T("cafe-oscuro"), pantSom: T("sombra"), pelo: T("negro"), sombrero: T("cafe-oscuro"), sombreroLuz: T("madera-clara") },
    rosa: { saco: T("rosa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    guarda: { saco: T("madera-clara"), sacoLuz: T("arena"), sacoSom: T("madera"), pant: T("cafe-oscuro"), pantSom: T("sombra"), pelo: T("cafe"), sombrero: T("cafe"), sombreroLuz: T("madera-clara") },
    rubia: { saco: T("morado-claro"), sacoLuz: T("rosa"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("ventana") },
  };
  const caja = (x, y, w, h, f, luz, som) => R(x, y, w, h, f) + (luz ? R(x, y, w, 1, luz) + R(x, y, 1, h, luz) : "") + (som ? R(x, y + h - 1, w, 1, som) + R(x + w - 1, y, 1, h, som) : "");
  function edificio(x, y, w, h, col, vent = T("ventana")) {
    let s = R(x, y, w, h, col) + R(x, y, 1, h, T("pared"));
    for (let yy = y + 3; yy < y + h - 3; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4)
      s += R(xx, yy, 2, 2, (xx * 7 + yy * 3) % 5 ? vent : T("ventana-noche"), 'class="vent"');
    return s;
  }
  function monitor(x, y, w, h, dentro = "") {
    return caja(x, y, w, h, T("tinta"), T("gris"), T("sombra")) + R(x + 1, y + 1, w - 2, h - 2, T("noche")) + dentro + R(x + w / 2 - 1, y + h, 2, 2, T("gris")) + R(x + w / 2 - 3, y + h + 2, 6, 1, T("gris"));
  }
  const nube2 = (x, y, i) => `<g class="nube" data-x="${x}" data-y="${y}" data-i="${i}" transform="translate(${x} ${y})">${R(0, 0, 18, 4, T("crema"))}${R(4, -3, 10, 3, T("crema"))}${R(0, 3, 18, 1, T("crema-suave"))}</g>`;
  const cerros = (y, col, picos) => picos.map(([x, w, h]) => R(x, y - h, w, h, col) + R(x + 2, y - h - 2, w - 4, 2, col) + R(x + 5, y - h - 4, Math.max(2, w - 10), 2, col)).join("");
  const pon = (el, x, y, ex = "") => el.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)})${ex}`);
  const rotulo = (el, s) => { if (el.textContent !== s) { el.textContent = s; return true; } return false; };
  // Capas con parallax: fondo, medio, frente y primer plano, más el rótulo de lugar y fecha.
  function capas(c) {
    return `<defs>${c.defs || ""}</defs>
      <g class="capa" data-f="0.3">${c.fondo || ""}</g>
      <g class="capa" data-f="0.6">${c.medio || ""}</g>
      <g class="capa" data-f="1">${c.frente || ""}</g>
      <g class="capa" data-f="1.35">${c.primer || ""}</g>
      ${c.etiqueta ? etiqueta(4, 4, c.etiqueta, Math.ceil(c.etiqueta.length * 3.8 + 10)) : ""}`;
  }
  // Reloj de guion: cada escena escribe sus propios pasos [duración, acción] y el reloj los recorre en ciclo.
  function guion(pasos) {
    let i = 0, t = 0;
    return (dt) => { t += dt; while (t >= pasos[i][0]) { t -= pasos[i][0]; const f = pasos[i][1]; i = (i + 1) % pasos.length; f(); } };
  }
  const nubesAndan = (el) => { const ns = [...el.querySelectorAll(".nube")]; return (t) => ns.forEach((n) => { const x = ((+n.dataset.x + t * 0.002 * (1 + +n.dataset.i * 0.35)) % 200) - 20; n.setAttribute("transform", `translate(${Math.round(x)} ${n.dataset.y})`); }); };

  // =================== Escenas del Tema 1 · Resumen numérico ===================
  const busto = (x, y, col, pelo, cls = "") => `<g class="${cls}" transform="translate(${x} ${y})">${R(1, 0, 4, 4, T("piel"))}${R(1, 0, 4, 1, pelo)}${R(0, 4, 6, 6, col)}${R(0, 4, 1, 6, T("blanco"), 'opacity=".25"')}</g>`;

  // 1 · Haifa, 2004: primero cada quien paga lo suyo; luego la cuenta se divide y llegan los postres.
  function escCuenta(pre, modo) {
    const fin = modo === "despues";
    const xs = [36, 52, 68, 84, 100, 116], cols = [T("anil"), T("salsa"), T("comal"), T("morado-claro"), T("anil-gris"), T("rosa")];
    const lampara = (x) => R(x, 0, 1, 10, T("gris")) + `<g class="lamp">${R(x - 5, 10, 11, 4, T("comal"))}${R(x - 3, 14, 7, 2, T("luz"))}</g>`;
    const comensales = xs.map((x, i) => busto(x, 40, cols[i], i % 2 ? T("negro") : T("cafe"), "com")).join("");
    const platos = xs.map((x, i) => `${R(x - 1, 49, 8, 2, T("blanco"))}<g class="postre" data-i="${i}" opacity="0">${R(x + 1, 45, 4, 4, T("rosa"))}${R(x + 1, 45, 4, 1, T("crema"))}${R(x + 2, 43, 2, 2, T("salsa"))}</g>`).join("");
    const nota = `<g class="nota">${caja(132, 14, 24, 20, T("papel"), T("blanco"), T("papel-sombra"))}${txt(144, 21, "CUENTA", T("tinta"), 2.8, 'text-anchor="middle"')}${R(135, 23, 18, 1, T("papel-sombra"))}<text class="div" x="144" y="31" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("salsa")}" opacity="0">÷ 6</text></g>`;
    const charola = `<g class="charola" opacity="0">${R(0, 0, 9, 1, T("gris"))}${R(2, -3, 5, 3, T("rosa"))}${R(3, -4, 2, 1, T("salsa"))}</g>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("ladrillo"), T("rosa-oscuro"), 4),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + R(6, 12, 24, 18, T("ventana-noche")) + R(17, 12, 1, 18, T("cafe-oscuro")) + R(6, 20, 24, 1, T("cafe-oscuro")),
      medio: lampara(56) + lampara(96) + nota + `<g class="tk">${caja(44, 18, 66, 12, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="77" y="26.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.6" fill="${T("comal-claro")}">${fin ? "LO SUYO: 37 C/U" : "CUENTA ÷ 6"}</text></g>`,
      frente: R(-20, 74, 200, 30, T("madera")) + R(-20, 74, 200, 1, T("madera-clara")) + comensales + R(28, 51, 104, 2, T("madera-clara")) + R(28, 53, 104, 2, T("madera")) + R(32, 55, 2, 19, T("madera")) + R(126, 55, 2, 19, T("cafe")) + platos + `<g class="sujeto">${persona(pre + "-m", PAL2.bata)}</g>` + charola,
      etiqueta: "HAIFA 2004",
    });
    return {
      svg,
      iniciar(el, E) {
        const m = animarPersona(el, pre + "-m", 146, 46), tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), div = el.querySelector(".div");
        const postres = [...el.querySelectorAll(".postre")], ch = el.querySelector(".charola"), lamps = [...el.querySelectorAll(".lamp")];
        const final = () => { postres.forEach((p) => p.setAttribute("opacity", 1)); div.setAttribute("opacity", 1); rotulo(tkt, "DIVIDIDA: 51 C/U"); };
        if (REDUCIR) { m.paso(0, 16); if (fin) final(); else { div.setAttribute("opacity", 1); rotulo(tkt, "DIVIDIDA: ? C/U"); } return; }
        let lleva = false, n = 0;
        if (!fin) { // antes: la cuenta se va a dividir; el mesero espera y nadie ha pedido postre
          const g0 = guion([
            [2200, () => { div.setAttribute("opacity", 1); pop(div); }],
            [900, async () => { rotulo(tkt, "DIVIDIDA: ? C/U"); await golpe(tk, { escena: E, alto: 10 }); }],
            [2600, () => m.ir(70)], [2600, () => { m.reaccion("?"); }], [2600, () => m.ir(146)],
            [1800, () => { div.setAttribute("opacity", 0); rotulo(tkt, "CUENTA ÷ 6"); pop(tk); }],
          ]);
          E.loop((t, dt) => { m.paso(t, dt); g0(dt); lamps.forEach((l, i) => l.setAttribute("opacity", Math.floor(t / 170 + i * 5) % 23 === 0 ? 0.55 : 1)); });
          return;
        }
        const entrega = () => { const i = n; lleva = true; ch.setAttribute("opacity", 1); m.ir(xs[i] + 4); setTimeout(() => { postres[i].setAttribute("opacity", 1); pop(postres[i]); lleva = false; ch.setAttribute("opacity", 0); n++; rotulo(tkt, `DIVIDIDA: ${Math.round(37 + (14 * n) / 6)} C/U`); pop(tk); m.ir(146); }, 1500); };
        const g = guion([
          [2200, () => { div.setAttribute("opacity", 1); pop(div); }],
          [900, async () => { rotulo(tkt, "DIVIDIDA: 37 C/U"); await golpe(tk, { escena: E, alto: 10 }); }],
          [2600, entrega], [2600, entrega], [2600, entrega], [2600, entrega], [2600, entrega], [2600, entrega],
          [3200, () => { E.sacudir(1); E.destello(0.25); m.reaccion("!"); }],
          [600, () => { n = 0; postres.forEach((p) => p.setAttribute("opacity", 0)); div.setAttribute("opacity", 0); rotulo(tkt, "LO SUYO: 37 C/U"); pop(tk); }],
        ]);
        E.loop((t, dt) => {
          m.paso(t, dt); g(dt);
          if (lleva) pon(ch, m.st.x + 10, 60);
          lamps.forEach((l, i) => l.setAttribute("opacity", Math.floor(t / 170 + i * 5) % 23 === 0 ? 0.55 : 1));
        });
      },
    };
  }

  // 2 · Plymouth, 1906: la gente echa tarjetas, el contador llega a 787 y Galton ordena la fila.
  function escFeria(pre, modo) {
    const fin = modo === "despues";
    const toldo = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(96 + i * 6, 30, 6, 6, i % 2 ? T("crema") : T("salsa"))).join("") + R(96, 36, 48, 1, T("rosa-oscuro"));
    const puesto = toldo + R(98, 37, 2, 37, T("madera")) + R(140, 37, 2, 37, T("madera")) + R(110, 56, 20, 18, T("madera")) + R(110, 56, 20, 1, T("madera-clara")) + R(117, 55, 6, 1, T("negro"));
    const buey = `<g class="buey">${R(14, 46, 34, 14, T("cafe"))}${R(14, 46, 34, 2, T("madera"))}${R(44, 42, 10, 10, T("cafe"))}${R(52, 46, 3, 4, T("piel"))}${R(46, 40, 1, 3, T("crema"))}${R(51, 40, 1, 3, T("crema"))}${R(48, 45, 1, 1, T("negro"))}${R(16, 60, 3, 8, T("cafe-oscuro"))}${R(24, 60, 3, 8, T("cafe-oscuro"))}${R(36, 60, 3, 8, T("cafe-oscuro"))}${R(42, 60, 3, 8, T("cafe-oscuro"))}${R(12, 48, 2, 8, T("cafe-oscuro"))}</g>`;
    const bascula = R(8, 68, 52, 4, T("gris")) + R(8, 68, 52, 1, T("crema-suave")) + (fin ? `<g class="peso" opacity="0">${caja(14, 24, 40, 10, T("panel"), T("anil-gris"), T("sombra"))}${txt(34, 31, "1,198 LB", T("crema"), 3.6, 'text-anchor="middle"')}</g>` : "");
    const tarjeta = `<g class="vuela" opacity="0">${R(0, 0, 3, 2, T("papel"))}</g>`;
    const fila = [1074, 1162, 1197, 1207, 1219, 1236, 1293].map((v, i) => `<g class="ft" data-i="${i}" opacity="0">${R(70 + i * 9, 18 - (v - 1050) / 18, 7, 2 + (v - 1050) / 18, i === 3 ? T("comal") : T("papel"))}</g>`).join("");
    const svg = capas({
      defs: cielo(pre, T("anil"), T("vidrio"), -10, 50).defs,
      fondo: R(-20, -10, 200, 110, T("anil")) + cielo(pre, T("anil"), T("vidrio"), -10, 50).rects + nube2(10, 8, 0) + nube2(80, 4, 1) + cerros(56, T("anil-gris"), [[-10, 40, 8], [40, 50, 5], [100, 70, 9]]),
      medio: R(-20, 56, 200, 18, T("piedra")) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => R(-6 + i * 20, 52, 2, 14, T("madera")) + R(-6 + i * 20, 56, 20, 1, T("madera-clara"))).join("") + fila,
      frente: R(-20, 74, 200, 30, T("arena")) + R(-20, 74, 200, 1, T("piedra-oscura")) + bascula + buey + puesto + `<g class="tk">${caja(102, 40, 36, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="120" y="47" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.8" fill="${T("comal-claro")}">0</text></g>` + `<g class="sujeto">${persona(pre + "-a", PAL2.granjero)}</g><g class="sujeto">${persona(pre + "-b", PAL2.rubia)}</g><g class="sujeto">${persona(pre + "-g", PAL2.sombrero)}</g>` + tarjeta,
      etiqueta: "PLYMOUTH 1906",
    });
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 64, 46), b = animarPersona(el, pre + "-b", 150, 46), gal = animarPersona(el, pre + "-g", 176, 46);
        const tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), vuela = el.querySelector(".vuela"), fts = [...el.querySelectorAll(".ft")], peso = el.querySelector(".peso"), buey = el.querySelector(".buey"), nub = nubesAndan(el);
        if (REDUCIR && !fin) { [a, b, gal].forEach((p) => p.paso(0, 16)); rotulo(tkt, "787 TARJETAS"); return; }
        if (REDUCIR) { [a, b, gal].forEach((p) => p.paso(0, 16)); rotulo(tkt, "MEDIANA 1,207"); fts.forEach((f) => f.setAttribute("opacity", 1)); peso.setAttribute("opacity", 1); return; }
        let cuenta = 0, arco = null;
        const echa = (p, x0) => () => { p.ir(104); setTimeout(() => { arco = { x: p.st.x + 12, y: 52, t: 0 }; vuela.setAttribute("opacity", 1); p.ir(x0); }, 1700); };
        const g = guion(fin ? [
          [2600, echa(a, 64)], [2600, echa(b, 150)], [2600, echa(a, 64)], [2600, echa(b, 150)], [2600, echa(a, 64)], [2600, echa(b, 150)],
          [1600, () => { gal.ir(126); }],
          [3800, () => { fts.forEach((f, i) => setTimeout(() => { f.setAttribute("opacity", 1); pop(f); }, i * 380)); gal.ir(96); }],
          [2600, async () => { rotulo(tkt, "MEDIANA 1,207"); await golpe(tk, { escena: E, alto: 10 }); gal.reaccion("!"); }],
          [3000, async () => { await golpe(peso, { escena: E, alto: 12 }); }],
          [800, () => { cuenta = 0; rotulo(tkt, "0"); fts.forEach((f) => f.setAttribute("opacity", 0)); peso.style.opacity = 0; gal.ir(176); }],
        ] : [ // antes: llegan las tarjetas y Galton se queda pensando qué número dar
          [2600, echa(a, 64)], [2600, echa(b, 150)], [2600, echa(a, 64)], [2600, echa(b, 150)], [2600, echa(a, 64)], [2600, echa(b, 150)],
          [1600, () => { gal.ir(126); }],
          [2600, () => { gal.reaccion("?"); rotulo(tkt, "787 → ?"); pop(tk); }],
          [2400, () => { cuenta = 0; rotulo(tkt, "0"); gal.ir(176); }],
        ]);
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt); gal.paso(t, dt); g(dt); nub(t);
          buey.setAttribute("transform", `translate(0 ${Math.floor(t / 700) % 2 ? 0 : -1})`);
          if (arco) { arco.t += dt / 500; const k = Math.min(1, arco.t); pon(vuela, arco.x + (119 - arco.x) * k, arco.y - Math.sin(k * Math.PI) * 10 + (55 - arco.y) * k);
            if (k >= 1) { arco = null; vuela.setAttribute("opacity", 0); cuenta++; rotulo(tkt, String([131, 262, 394, 525, 656, 787][cuenta - 1] || 787)); pop(tk); if (cuenta === 6) E.sacudir(0.8); } }
        });
      },
    };
  }

  // 3 · San Bernardino, 1948: meseras en patines, menú de 25; cierran, tachan, reabren con 9 y ventanilla.
  function escDriveIn(pre, modo) {
    const fin = modo === "despues";
    let menu = ""; for (let i = 0; i < 25; i++) menu += `<g class="pl" data-i="${i}">${R(26 + (i % 2) * 14, 36 + Math.floor(i / 2) * 2, 11 - ((i * 5) % 4), 1, i % 3 === 0 ? T("comal") : T("crema-suave"))}</g>`;
    const local = R(90, 38, 66, 36, T("crema")) + R(90, 38, 66, 2, T("salsa")) + R(96, 44, 22, 14, T("ventana")) + R(122, 44, 28, 14, T("ventana")) + R(100, 60, 50, 14, T("papel-sombra")) + R(86, 34, 74, 4, T("salsa")) + R(86, 34, 74, 1, T("salsa-clara"));
    const auto = (x, col) => `${R(x, 62, 30, 7, col)}${R(x + 6, 57, 16, 5, col)}${R(x + 8, 58, 5, 3, T("vidrio"))}${R(x + 15, 58, 5, 3, T("vidrio"))}${R(x + 3, 68, 6, 6, T("negro"))}${R(x + 21, 68, 6, 6, T("negro"))}${R(x + 28, 64, 2, 2, T("luz"))}`;
    const k = cielo(pre, T("noche"), T("morado"), -10, 40);
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("noche")) + k.rects + R(-20, 40, 200, 34, T("cielo-bajo")) + R(130, 6, 6, 6, T("luz")),
      medio: local + `<g class="neon">${caja(92, 10, 60, 14, T("tinta"), T("comal"), T("comal"))}<text class="neont" x="122" y="19.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("comal-claro")}">CARHOP</text></g>` + R(120, 24, 4, 10, T("gris")) + caja(22, 26, 34, 40, T("tinta"), T("gris"), T("sombra")) + `<text class="mt" x="39" y="32" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.2" fill="${T("crema")}">MENU 25</text>` + menu + `<g class="cerrado" opacity="0">${caja(98, 46, 48, 10, T("salsa"), T("salsa-clara"), T("rosa-oscuro"))}${txt(122, 53, "CERRADO", T("crema"), 3.6, 'text-anchor="middle"')}</g>`,
      frente: R(-20, 74, 200, 30, T("tinta")) + R(-20, 74, 200, 1, T("gris")) + `<g class="autos">${auto(-4, T("anil"))}${auto(52, T("rosa-oscuro"))}</g>` + `<g class="sujeto">${persona(pre + "-c", PAL2.rosa)}</g><g class="sujeto">${persona(pre + "-k", PAL2.anil)}</g>`,
      etiqueta: "SAN BERNARDINO 1948",
    });
    return {
      svg,
      iniciar(el, E) {
        const c = animarPersona(el, pre + "-c", 92, 46), k2 = animarPersona(el, pre + "-k", 190, 46);
        const pls = [...el.querySelectorAll(".pl")], mt = el.querySelector(".mt"), neon = el.querySelector(".neon"), neont = el.querySelector(".neont"), cerrado = el.querySelector(".cerrado"), autos = el.querySelector(".autos");
        const QUEDAN = [0, 1, 3, 6, 8, 12, 15, 19, 22]; // nueve renglones que sobreviven
        const final = () => { pls.forEach((p, i) => p.setAttribute("opacity", QUEDAN.includes(i) ? 1 : 0)); rotulo(mt, "MENU 9"); rotulo(neont, "15 CTS"); };
        if (REDUCIR) { c.paso(0, 16); k2.paso(0, 16); if (fin) final(); return; }
        let tachados = 0;
        const g = guion(!fin ? [ // antes: meseras y autos; al final, el letrero de cerrado y una duda
          [2800, () => c.ir(14)], [2800, () => c.ir(70)], [2800, () => c.ir(92)],
          [2200, async () => { await golpe(cerrado, { escena: E, alto: 12 }); c.reaccion("?"); }],
          [3200, () => { cerrado.style.opacity = 0; }],
        ] : [
          [2800, () => c.ir(14)], [2800, () => c.ir(70)], [2800, () => c.ir(92)],
          [2200, async () => { await golpe(cerrado, { escena: E, alto: 12 }); c.ir(190); autos.setAttribute("opacity", 0.25); }],
          [5200, () => { const quitar = pls.map((_, i) => i).filter((i) => !QUEDAN.includes(i)); quitar.forEach((i, j) => setTimeout(() => { pls[i].setAttribute("opacity", 0); tachados++; rotulo(mt, `MENU ${25 - tachados}`); }, j * 280)); }],
          [1800, async () => { cerrado.style.opacity = 0; rotulo(neont, "15 CTS"); await golpe(neon, { escena: E, alto: 10 }); }],
          [3000, () => { k2.ir(110); setTimeout(() => k2.reaccion("!"), 2300); }],
          [2600, () => { k2.ir(190); }],
          [600, () => { tachados = 0; pls.forEach((p) => p.setAttribute("opacity", 1)); rotulo(mt, "MENU 25"); rotulo(neont, "CARHOP"); autos.setAttribute("opacity", 1); c.ir(92); }],
        ]);
        E.loop((t, dt) => { c.paso(t, dt); k2.paso(t, dt); g(dt); neon.setAttribute("opacity", Math.floor(t / 180) % 17 === 0 ? 0.45 : 1); });
      },
    };
  }

  // 4 · Nueva York, 2022: la ley pide mínimo y máximo; el anuncio estira la barra y la persona no sabe dónde cae.
  function escNY(pre, modo) {
    const fin = modo === "despues";
    let torres = ""; [[-6, 30, 14, 44], [10, 22, 12, 52], [24, 34, 10, 40], [124, 26, 12, 48], [138, 16, 12, 58], [152, 30, 16, 44]].forEach(([x, y, w, h]) => (torres += edificio(x, y, w, h, T("tinta"))));
    const k = cielo(pre, T("morado"), T("rosa-oscuro"), -10, 60);
    const anuncio = caja(38, 12, 84, 38, T("panel"), T("anil-gris"), T("sombra")) + txt(80, 20, "SE BUSCA", T("crema"), 3.6, 'text-anchor="middle"') + `<text class="puesto" x="80" y="27" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("crema-suave")}">CUMPLIMIENTO</text>` + R(44, 35, 72, 3, T("tinta")) + `<rect class="barra" x="44" y="35" width="0" height="3" fill="${T("comal")}"/>` + `<text class="min" x="44" y="45" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("comal-claro")}"></text><text class="max" x="116" y="45" text-anchor="end" font-family="'Press Start 2P',monospace" font-size="2.8" fill="${T("comal-claro")}"></text>` + `<g class="pin" opacity="0">${R(-1, -5, 3, 4, T("salsa"))}${txt(0.5, -6, "?", T("crema"), 3, 'text-anchor="middle"')}</g>` + R(56, 50, 2, 24, T("gris")) + R(102, 50, 2, 24, T("gris"));
    const svg = capas({
      defs: k.defs,
      fondo: R(-20, -10, 200, 110, T("morado")) + k.rects + R(70, 30, 10, 10, T("comal-claro"), 'opacity=".8"'),
      medio: torres + anuncio,
      frente: R(-20, 74, 200, 30, T("tinta")) + R(-20, 74, 200, 1, T("gris")) + `<g class="sujeto">${persona(pre + "-p", PAL2.anil)}</g>`,
      etiqueta: "NUEVA YORK 2022",
    });
    const ADS = [["CUMPLIMIENTO", 173300, 359000], ["OPERACIONES", 92000, 171000], ["INGENIERIA", 73000, 152000]];
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", -20, 46), barra = el.querySelector(".barra"), mn = el.querySelector(".min"), mx = el.querySelector(".max"), puesto = el.querySelector(".puesto"), pin = el.querySelector(".pin");
        const X = (s) => 44 + ((s - 60000) / 300000) * 72;
        let ad = 0, crece = null, pinx = null;
        const mostrar = (i, ancho) => { const [n, a, b] = ADS[i]; rotulo(puesto, n); barra.setAttribute("x", X(a)); barra.setAttribute("width", Math.max(0, (X(b) - X(a)) * ancho)); rotulo(mn, "$" + Math.round(a / 1000) + "K"); rotulo(mx, "$" + Math.round(b / 1000) + "K"); mn.setAttribute("x", X(a)); mx.setAttribute("x", X(b)); };
        if (REDUCIR) { p.paso(0, 16); mostrar(0, 1); return; }
        const g = guion([
          [2400, () => { mostrar(ad, 0); crece = 0; }],
          [1800, () => { p.ir(70); }],
          [3200, () => { pinx = 0; pin.setAttribute("opacity", 1); setTimeout(() => p.reaccion("?"), 1600); }],
          [1400, () => { pin.setAttribute("opacity", 0); pinx = null; p.ir(180); }],
          [400, () => { ad = fin ? (ad + 1) % ADS.length : 0; if (!ad) p.st.x = -20; }],
        ]);
        E.loop((t, dt) => {
          p.paso(t, dt); g(dt);
          if (crece !== null) { crece = Math.min(1, crece + dt / 700); mostrar(ad, crece); if (crece === 1) { crece = null; E.sacudir(0.7); } }
          if (pinx !== null) { pinx += dt; const [, a, b] = ADS[ad]; const s = a + (b - a) * (0.5 + 0.5 * Math.sin(pinx / 260)); pon(pin, X(s), 35 - Math.abs(Math.sin(pinx / 130)) * 3); }
        });
      },
    };
  }

  // 5 · Virginia Occidental, 1985–1987: Cannell llama estado por estado y el mapa se enciende.
  function escVirginia(pre, modo) {
    const fin = modo === "despues";
    let mapa = ""; for (let i = 0; i < 50; i++) mapa += `<rect class="edo" x="${92 + (i % 10) * 6}" y="${18 + Math.floor(i / 10) * 6}" width="5" height="5" fill="${T("pared")}"/>`;
    const tel = `<g class="tel">${R(44, 48, 10, 3, T("negro"))}${R(43, 46, 3, 3, T("negro"))}${R(52, 46, 3, 3, T("negro"))}</g>`;
    const svg = capas({
      defs: pat(`${pre}-mu`, T("piedra-oscura"), T("arena"), 3),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + R(8, 12, 30, 22, T("vidrio")) + R(8, 12, 30, 1, T("blanco")) + cerros(34, T("anil-gris"), [[8, 30, 6]]) + R(22, 12, 1, 22, T("madera")),
      medio: caja(88, 10, 68, 42, T("tinta"), T("gris"), T("sombra")) + txt(122, 15.5, "50 ESTADOS", T("crema-suave"), 2.8, 'text-anchor="middle"') + mapa + `<g class="tk">${caja(96, 51, 52, 10, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="122" y="58" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3.4" fill="${T("comal-claro")}">${fin ? "ARRIBA 0/50" : "RESPUESTAS 0/50"}</text></g>`,
      frente: R(-20, 74, 200, 30, T("madera")) + R(-20, 74, 200, 1, T("madera-clara")) + `<g class="sujeto">${persona(pre + "-c", PAL2.bata)}</g>` + R(30, 51, 40, 2, T("madera-clara")) + R(30, 53, 40, 2, T("madera")) + R(32, 55, 2, 19, T("madera")) + R(66, 55, 2, 19, T("cafe")) + tel + caja(56, 44, 10, 7, T("papel"), T("blanco"), T("papel-sombra")),
      etiqueta: "W VIRGINIA 1987",
    });
    return {
      svg,
      iniciar(el, E) {
        const c = animarPersona(el, pre + "-c", 34, 23), edos = [...el.querySelectorAll(".edo")], tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), tel = el.querySelector(".tel");
        const orden = edos.map((_, i) => i).sort((p, q) => ((p * 37) % 50) - ((q * 37) % 50));
        const ETQ = fin ? "ARRIBA" : "RESPUESTAS", COL = fin ? T("comal") : T("anil-gris");
        if (REDUCIR) { c.paso(0, 16); edos.forEach((e) => e.setAttribute("fill", COL)); rotulo(tkt, `${ETQ} 50/50`); return; }
        let n = 0, prox = 900, timbre = 0, pausa = 0;
        E.loop((t, dt) => {
          c.paso(t, dt);
          if (timbre > 0) { timbre -= dt; tel.setAttribute("transform", `translate(${Math.floor(t / 50) % 2 ? 1 : 0} 0)`); } else tel.removeAttribute("transform");
          if (pausa > 0) { pausa -= dt; if (pausa <= 0) { n = 0; edos.forEach((e) => e.setAttribute("fill", T("pared"))); rotulo(tkt, `${ETQ} 0/50`); prox = 900; } return; }
          prox -= dt;
          if (prox < 0) {
            const e = edos[orden[n]]; e.setAttribute("fill", COL); n++; rotulo(tkt, `${ETQ} ${n}/50`); timbre = 160;
            if (n === 1 || n === 10 || n === 25) c.reaccion("?");
            prox = n < 5 ? 900 : n < 20 ? 260 : 120;
            if (n === 50) { golpe(tk, { escena: E, alto: 10 }); if (fin) { E.destello(0.3); c.reaccion("!"); } else c.reaccion("?"); pausa = 3600; }
          }
        });
      },
    };
  }

  // 6 · Sony, 1979: dos bandas con la misma tolerancia; los colores de San Diego se reparten parejo, los de Japón se juntan al centro.
  function escFabrica(pre, modo) {
    const fin = modo === "despues";
    const TONOS = [T("salsa-clara"), T("rosa"), T("anil"), T("vidrio"), T("comal-claro")]; // del borde bajo al borde alto; el centro es anil
    const tele = (x, y, i, cls) => `<g class="${cls}" data-i="${i}" transform="translate(${x} ${y})">${caja(0, 0, 12, 9, T("traje"), T("gris"), T("sombra"))}<rect class="scr" x="2" y="2" width="8" height="5" fill="${T("anil")}"/>${R(2, 9, 2, 1, T("tinta"))}${R(8, 9, 2, 1, T("tinta"))}</g>`;
    const banda = (y, cls) => R(-20, y + 10, 200, 3, T("gris")) + R(-20, y + 13, 200, 1, T("sombra")) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => tele(i * 24, y, i, cls)).join("");
    const svg = capas({
      defs: pat(`${pre}-mu`, T("tinta"), T("panel"), 3),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + [0, 1, 2, 3].map((i) => R(10 + i * 40, 2, 20, 6, T("ventana-noche"))).join(""),
      medio: banda(16, "t1") + banda(42, "t2") + txt(4, 33, "SAN DIEGO", T("crema-suave"), 2.8) + txt(4, 59, "JAPON", T("crema-suave"), 2.8),
      frente: R(-20, 74, 200, 30, T("suelo")) + R(-20, 74, 200, 1, T("pared")) + `<g class="tk">${caja(70, 62, 86, 11, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="113" y="69.5" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="3" fill="${T("comal-claro")}">FUERA DE +-5: 0 Y 0.3%</text></g>` + `<g class="sujeto">${persona(pre + "-c", PAL2.comal)}</g>`,
      etiqueta: "SONY 1979",
    });
    return {
      svg,
      iniciar(el, E) {
        const t1 = [...el.querySelectorAll(".t1")], t2 = [...el.querySelectorAll(".t2")], tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt"), c = animarPersona(el, pre + "-c", 20, 46);
        const pinta = (tv, sd) => { if (!fin) { tv.querySelector(".scr").setAttribute("fill", T("anil")); return; } const u = Math.random(); const k = sd ? Math.floor(u * 5) : (u < 0.68 ? 2 : u < 0.84 ? 1 : u < 0.997 ? 3 : 4); tv.querySelector(".scr").setAttribute("fill", TONOS[k]); };
        t1.forEach((tv) => pinta(tv, true)); t2.forEach((tv) => pinta(tv, false));
        if (REDUCIR) { c.paso(0, 16); return; }
        const MSG = fin ? ["FUERA DE +-5: 0 Y 0.3%", "VARIANZA: 8.3 Y 2.8", "CLIENTES: JAPON"] : ["FUERA DE +-5: 0 Y 0.3%", "MISMA TOLERANCIA", "CLIENTES: ?"];
        let m = 0;
        const g = guion([
          [3400, () => { m = 1; rotulo(tkt, MSG[1]); pop(tk); }],
          [1600, () => { c.ir(56); }],
          [2400, async () => { m = 2; rotulo(tkt, MSG[2]); c.reaccion("!"); await golpe(tk, { escena: E, alto: 8 }); }],
          [2600, () => { c.ir(20); }],
          [1800, () => { m = 0; rotulo(tkt, MSG[0]); pop(tk); }],
        ]);
        let off = 0;
        E.loop((t, dt) => {
          c.paso(t, dt); g(dt);
          off = (t * 0.012) % 24;
          const x = (i) => Math.round(((i * 24 + off) % 192) - 24);
          t1.forEach((tv, i) => { const nx = x(i); if (nx < -20 && tv.dataset.ok !== "1") { pinta(tv, true); tv.dataset.ok = "1"; } if (nx > 0) tv.dataset.ok = "0"; pon(tv, nx, 16); });
          t2.forEach((tv, i) => { const nx = x(i); if (nx < -20 && tv.dataset.ok !== "1") { pinta(tv, false); tv.dataset.ok = "1"; } if (nx > 0) tv.dataset.ok = "0"; pon(tv, nx, 42); });
        });
      },
    };
  }

  // 7 · Agosto de 2007: la línea se desploma y el medidor de sigmas sube con cada caída.
  function escBolsa(pre, modo) {
    const fin = modo === "despues";
    let mons = ""; for (let i = 0; i < 4; i++) mons += monitor(6 + i * 20, 34, 16, 12, `<polyline class="mini" data-i="${i}" fill="none" stroke="${T("salsa")}" stroke-width="1" points=""/>`);
    const grande = caja(88, 10, 66, 40, T("tinta"), T("gris"), T("sombra")) + R(89, 11, 64, 38, T("noche")) + `<polyline class="linea" fill="none" stroke="${T("comal-claro")}" stroke-width="1.2" points=""/>` + R(89, 30, 64, 1, T("anil-gris"), 'opacity=".5"');
    const svg = capas({
      defs: pat(`${pre}-mu`, T("noche"), T("tinta"), 4),
      fondo: R(-20, -10, 200, 110, `url(#${pre}-mu)`) + edificio(10, -4, 20, 30, T("panel"), T("ventana-noche")) + edificio(50, -6, 24, 32, T("panel"), T("ventana-noche")),
      medio: mons + grande + R(-20, 52, 200, 3, T("madera")) + R(-20, 52, 200, 1, T("madera-clara")),
      frente: R(-20, 74, 200, 30, T("tinta")) + R(-20, 74, 200, 1, T("gris")) + `<g class="tk">${caja(96, 54, 50, 12, T("panel"), T("anil-gris"), T("sombra"))}<text class="tkt" x="121" y="62" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="4" fill="${T("salsa-clara")}">1 SIGMA</text></g>` + `<g class="sujeto">${persona(pre + "-a", PAL2.traje)}</g><g class="sujeto">${persona(pre + "-b", PAL2.traje)}</g>`,
      etiqueta: "AGOSTO 2007",
    });
    return {
      svg,
      iniciar(el, E) {
        const a = animarPersona(el, pre + "-a", 20, 46), b = animarPersona(el, pre + "-b", 60, 46), linea = el.querySelector(".linea"), minis = [...el.querySelectorAll(".mini")], tk = el.querySelector(".tk"), tkt = el.querySelector(".tkt");
        if (REDUCIR) { a.paso(0, 16); b.paso(0, 16); rotulo(tkt, fin ? "1 EN 10^135" : "25 SIGMA"); return; }
        let caida = 0, meta = 0, nivel = 0;
        const NIV = [[0, "1 SIGMA"], [4, "3 SIGMA"], [9, "8 SIGMA"], [16, "25 SIGMA"]];
        const g = guion([
          [2600, () => { meta = 4; }], [2000, () => { meta = 9; a.ir(30); }], [2000, () => { meta = 16; b.ir(50); }],
          [3400, () => { a.reaccion(fin ? "!" : "?"); b.reaccion(fin ? "!" : "?"); if (fin) { rotulo(tkt, "1 EN 10^135"); golpe(tk, { escena: E, alto: 8 }); } }],
          [1200, () => { meta = 0; nivel = 0; rotulo(tkt, "1 SIGMA"); a.ir(20); b.ir(60); }],
        ]);
        E.loop((t, dt) => {
          a.paso(t, dt); b.paso(t, dt); g(dt);
          caida += (meta - caida) * Math.min(1, dt / 300);
          let p = ""; for (let k = 0; k <= 32; k++) { const y = 26 + Math.sin(k * 0.9 + t / 400) * 1.5 + (k > 20 ? (k - 20) / 12 * caida * 1.4 : 0); p += `${90 + k * 2},${Math.min(47, y).toFixed(1)} `; } linea.setAttribute("points", p);
          minis.forEach((l, i) => { let q = ""; for (let k = 0; k <= 7; k++) q += `${8 + i * 20 + k * 2},${Math.min(44, 39 + Math.sin(k + i + t / 500) + (k > 4 ? caida / 5 * (k - 4) : 0)).toFixed(1)} `; l.setAttribute("points", q); });
          const n = NIV.filter(([u]) => caida >= u - 0.3).length - 1;
          if (n !== nivel) { nivel = n; rotulo(tkt, NIV[n][1]); if (n === 3) { golpe(tk, { escena: E, alto: 10 }); E.destello(0.3); } else pop(tk); }
        });
      },
    };
  }

  const FABRICAS = { cuenta: (m) => escCuenta("n1" + m[0], m), feria: (m) => escFeria("n2" + m[0], m), drivein: (m) => escDriveIn("n3" + m[0], m), nuevayork: (m) => escNY("n4" + m[0], m), virginia: (m) => escVirginia("n5" + m[0], m), fabrica: (m) => escFabrica("n6" + m[0], m), bolsa: (m) => escBolsa("n7" + m[0], m) };


  function montar(div) {
    const fab = FABRICAS[div.dataset.escena];
    if (!fab) return;
    const esc = fab(div.dataset.modo === "despues" ? "despues" : "antes");
    div.innerHTML = `<svg viewBox="0 0 160 90" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${div.dataset.alt}"><g class="mundo">${esc.svg}</g></svg>`;
    const svg = div.firstChild, mundo = svg.querySelector(".mundo"), capasEl = [...svg.querySelectorAll(".capa")];
    let loopFn = null, raf = 0, ult = 0, activo = false, choque = 0;
    const E = {
      loop: (fn) => (loopFn = fn),
      sacudir: (a = 1.5) => { choque = 300 * a; },
      destello: (a) => { const f = document.createElementNS("http://www.w3.org/2000/svg", "rect"); ["x", "y"].forEach((k) => f.setAttribute(k, -20)); f.setAttribute("width", 200); f.setAttribute("height", 130); f.setAttribute("fill", T("blanco")); svg.appendChild(f); f.animate([{ opacity: Math.min(0.5, a) }, { opacity: 0 }], { duration: 260 }).finished.then(() => f.remove()); },
    };
    function cuadro(t) {
      const dt = Math.min(50, t - (ult || t)); ult = t;
      const pan = Math.round(Math.sin(t / 5200) * 3); // cámara que respira
      capasEl.forEach((c) => c.setAttribute("transform", `translate(${Math.round(-pan * +c.dataset.f)} 0)`));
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
