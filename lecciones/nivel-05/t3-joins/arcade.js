// Capa arcade de «JOINs»: Washington 2020, Australia 2015, Washington 2014.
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
    funcionario: { saco: T("traje"), sacoLuz: T("gris"), sacoSom: T("tinta"), pant: T("traje"), pantSom: T("tinta"), pelo: T("cafe-oscuro") },
    analista: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("rosa-oscuro"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    cliente: { saco: T("anil"), sacoLuz: T("vidrio"), sacoSom: T("anil-gris"), pant: T("cafe"), pantSom: T("cafe-oscuro"), pelo: T("cafe") },
  };
  // 1 · Washington 2020: la máquina imprime cheques que vuelan a todas las casas.
  // "antes": un archivero sin rótulo sigue cerrado con candado. "despues": algunas casas tienen veladora y el contador de pagos a fallecidos sube.
  function cheques(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("morado"), T("pared"), 4), cielo1 = cielo(pre, T("cielo"), T("cielo-bajo"), 0, 46, 84, 162);
    const VEL = [1, 4]; // casas con veladora (solo se ven en "despues")
    let casas = "";
    for (let i = 0; i < 6; i++) {
      const x = 88 + i * 12, y = 30 - (i % 2) * 3, vel = fin && VEL.includes(i);
      casas += `<g class="casa" data-i="${i}">${R(x, y + 6, 10, 10, T("pared"))}${R(x - 1, y + 4, 12, 2, T("ladrillo"))}${R(x + 1, y + 2, 8, 2, T("ladrillo"))}${R(x + 3, y + 9, 4, 4, vel ? T("comal") : T("ventana"), 'class="vent"')}${vel ? R(x + 4, y + 7, 2, 2, T("luz"), 'class="llama"') + R(x + 2, y + 14, 6, 1, T("negro")) : ""}</g>`;
    }
    const maquina = R(6, 46, 30, 30, T("anil-gris")) + R(6, 46, 30, 2, T("vidrio")) + R(10, 52, 22, 6, T("tinta")) + R(12, 54, 2, 2, T("comal"), 'class="led"') + R(36, 58, 6, 2, T("sombra")) + R(8, 76, 4, 2, T("negro")) + R(30, 76, 4, 2, T("negro"));
    const archivero = `<g class="arch">${R(58, 54, 18, 22, T("piedra-oscura"))}${R(58, 54, 18, 1, T("piedra"))}${R(60, 57, 14, 8, T("piedra"))}${R(60, 66, 14, 8, T("piedra"))}${R(65, 60, 4, 1, T("cafe"))}${R(65, 69, 4, 1, T("cafe"))}${tx(67, 53, fin ? "DEFUNCIONES" : "ARCHIVO", T("crema-suave"), 2, "", 'text-anchor="middle"')}<g class="candado">${R(64, 62, 6, 5, T("oro"))}${R(65, 59, 4, 3, "none", `stroke="${T("oro")}" stroke-width="1"`)}</g><g class="cajon" opacity="0">${R(58, 66, 18, 9, T("piedra"))}${R(56, 74, 22, 2, T("piedra-oscura"))}${R(60, 67, 3, 4, T("papel"))}${R(64, 67, 3, 4, T("papel"))}${R(68, 67, 3, 4, T("papel"))}</g></g>`;
    const svg = `<defs>${muro}${cielo1.defs}</defs>
      <g class="capa" data-f="0.3">${R(-20, -10, 200, 100, T("noche"))}${cielo1.rects}${casas}${R(84, 46, 80, 4, T("suelo"))}</g>
      <g class="capa" data-f="0.6">${R(-20, -10, 104, 86, `url(#${pre}-mu)`)}${R(82, -10, 4, 86, T("madera"))}
        ${R(10, 8, 26, 22, T("papel"))}${R(10, 8, 26, 5, T("salsa"))}${tx(23, 12, "ABR", T("blanco"), 3, "", 'text-anchor="middle"')}${tx(23, 24, "2020", T("tinta"), 4, "", 'text-anchor="middle"')}
        ${tablero(40, 6, 40, "CHEQUES", "cn1")}${fin ? tablero(40, 24, 40, "A DIFUNTOS", "cn2", T("salsa")) : ""}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${maquina}${archivero}
        <g class="sujeto">${persona(pre + "-p", pal.funcionario)}</g><g class="vuelan"></g>
        <g class="banner" opacity="0">${R(30, 34, 100, 16, T("tinta"))}${R(30, 34, 100, 1, T("salsa"))}${R(30, 49, 100, 1, T("sombra"))}${tx(80, 45, "1.1 MILLONES", T("salsa"), 5, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "WASHINGTON 2020", 66)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 40, 48);
        const vuelan = el.querySelector(".vuelan"), cn1 = el.querySelector(".cn1"), cn2 = el.querySelector(".cn2"), led = el.querySelector(".led");
        const banner = el.querySelector(".banner"), candado = el.querySelector(".candado"), cajon = el.querySelector(".cajon");
        const casas = [...el.querySelectorAll(".casa")], aire = [];
        let t0 = 400, n = 0, dif = 0, k = 0, fase = "imprime";
        if (REDUCIR) { p.paso(0, 16); cn1.textContent = "9999"; if (fin) { cn2.textContent = "2"; banner.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt);
          led.setAttribute("fill", Math.floor(t / 300) % 2 ? T("comal") : T("salsa"));
          t0 -= dt;
          if (fase === "imprime" && t0 < 0) {
            t0 = 420;
            const i = k % 6; k++;
            const c = nodo(vuelan, R(0, 0, 6, 3, T("papel")) + R(0, 1, 6, 1, T("anil-gris")) + R(4, 0, 2, 1, T("comal")));
            const casa = casas[i], hx = 88 + i * 12 + 2, hy = 30 - (i % 2) * 3 + 6;
            volar(aire, c, 40, 56, hx, hy, 900, 22, () => {
              c.remove(); n++; cn1.textContent = String(n); pop(casa);
              if (fin && VEL.includes(i)) { dif++; cn2.textContent = String(dif); E.destello(0.12); }
            });
            if (k % 6 === 1) p.reaccion(fin && k > 12 ? "!" : "$");
            if (k >= 24) { fase = "pausa"; t0 = 1400; }
          } else if (fase === "pausa" && t0 < 0) {
            if (fin) { cajon.setAttribute("opacity", 1); candado.setAttribute("opacity", 0); pop(cajon); golpe(banner, { escena: E, alto: 10 }); E.sacudir(1); p.reaccion("!"); }
            else { p.ir(52); setTimeout(() => p.reaccion("?"), 900); }
            fase = "fin"; t0 = 3600;
          } else if (fase === "fin" && t0 < 0) {
            banner.style.opacity = 0; cajon.setAttribute("opacity", 0); candado.setAttribute("opacity", 1); p.ir(40);
            n = 0; dif = 0; k = 0; cn1.textContent = "0"; if (cn2) cn2.textContent = "0"; fase = "imprime"; t0 = 900;
          }
        });
      },
    };
  }

  // 2 · NATS 2023: las tiras de planes de vuelo entran a la máquina, que busca cada punto por su nombre en el mapa.
  // "antes": al final dos puntos lejanos con el mismo nombre se encienden y la máquina duda. "despues": principal y respaldo se detienen y salen cancelaciones.
  function radar(pre, modo) {
    const fin = modo === "despues";
    const mapa = pat(`${pre}-ma`, T("tinta"), T("ventana-noche"), 3);
    const PUNTOS = [[14, 22], [30, 14], [48, 26], [64, 16], [80, 24], [96, 12]];
    let pts = ""; PUNTOS.forEach(([x, y], i) => { pts += `<g class="pt" data-i="${i}">${R(x, y, 3, 3, T("anil-gris"))}</g>`; });
    const dup = `<g class="dup" opacity="0">${R(8, 30, 3, 3, T("salsa"))}${tx(10, 38, "PUNTO X", T("salsa"), 2.2, "", 'text-anchor="middle"')}${R(100, 30, 3, 3, T("salsa"))}${tx(102, 38, "PUNTO X", T("salsa"), 2.2, "", 'text-anchor="middle"')}</g>`;
    let tablero = ""; for (let i = 0; i < 4; i++) tablero += `<g class="vuelo" data-i="${i}">${R(126, 14 + i * 7, 30, 6, T("panel"))}<text class="vt" x="128" y="${18.6 + i * 7}" font-family="'Press Start 2P',monospace" font-size="2.6" fill="${T("lime, #c8f36a")}">${["08:40 A TIEMPO", "08:55 A TIEMPO", "09:10 A TIEMPO", "09:25 A TIEMPO"][i]}</text></g>`;
    const maquina = (x, nom, cls) => `<g class="${cls}">${R(x, 50, 22, 26, T("anil-gris"))}${R(x, 50, 22, 2, T("vidrio"))}${R(x + 3, 55, 16, 6, T("tinta"))}${tx(x + 11, 59.5, nom, T("crema-suave"), 2.2, "", 'text-anchor="middle"')}${R(x + 9, 65, 4, 4, T("comal"), 'class="luz"')}</g>`;
    const svg = `<defs>${mapa}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 100, T("noche"))}${R(4, 4, 112, 40, `url(#${pre}-ma)`)}${R(4, 4, 112, 1, T("anil-gris"))}${R(4, 43, 112, 1, T("sombra"))}
        ${R(38, 8, 20, 28, T("cafe-oscuro"), 'opacity=".5"')}${tx(48, 41, "UK", T("crema-suave"), 2.4, "", 'text-anchor="middle"')}${pts}${dup}
        <g class="avion">${R(0, 1, 6, 1, T("blanco"))}${R(2, 0, 2, 3, T("blanco"))}</g>
        ${R(122, 4, 38, 40, T("tinta"))}${tx(141, 10, "SALIDAS", T("comal-claro"), 2.6, "", 'text-anchor="middle"')}${tablero}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        ${maquina(58, "PRINCIPAL", "m1")}${maquina(86, "RESPALDO", "m2")}
        <g class="sujeto">${persona(pre + "-p", pal.funcionario)}</g><g class="vuelan"></g>
        <g class="banner" opacity="0">${R(10, 24, 110, 14, T("tinta"))}${R(10, 24, 110, 1, T("salsa"))}${tx(65, 33.5, "≈1,500 CANCELADOS", T("salsa"), 3.6, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "REINO UNIDO 2023", 70)}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", 24, 48);
        const vuelan = el.querySelector(".vuelan"), dup = el.querySelector(".dup"), avion = el.querySelector(".avion"), banner = el.querySelector(".banner");
        const pts = [...el.querySelectorAll(".pt")], vuelos = [...el.querySelectorAll(".vuelo")], m1 = el.querySelector(".m1"), m2 = el.querySelector(".m2");
        const l1 = m1.querySelector(".luz"), l2 = m2.querySelector(".luz"), aire = [];
        let k = 0, t0 = 500, fase = "tiras", ax = 0;
        const tira = () => nodo(vuelan, R(0, 0, 10, 3, T("papel")) + R(0, 0, 2, 3, T("anil")));
        const iluminar = (c) => pts.forEach((g, i) => setTimeout(() => { g.querySelector("rect").setAttribute("fill", c); pop(g); }, i * 90));
        const reset = () => { pts.forEach((g) => g.querySelector("rect").setAttribute("fill", T("anil-gris"))); dup.setAttribute("opacity", 0); [l1, l2].forEach((l) => l.setAttribute("fill", T("comal"))); vuelos.forEach((v, i) => { v.querySelector(".vt").textContent = ["08:40 A TIEMPO", "08:55 A TIEMPO", "09:10 A TIEMPO", "09:25 A TIEMPO"][i]; v.querySelector(".vt").setAttribute("fill", T("lime, #c8f36a")); }); banner.style.opacity = 0; };
        if (REDUCIR) { p.paso(0, 16); dup.setAttribute("opacity", 1); if (fin) { l1.setAttribute("fill", T("salsa")); l2.setAttribute("fill", T("salsa")); banner.setAttribute("opacity", 1); } return; }
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt); t0 -= dt;
          ax = (ax + dt * 0.02) % 110; avion.setAttribute("transform", `translate(${Math.round(6 + ax)} ${Math.round(20 + Math.sin(ax / 14) * 6)})`);
          if (fase !== "caida") l1.setAttribute("fill", Math.floor(t / 300) % 2 ? T("comal") : T("lime, #c8f36a"));
          if (fase === "tiras" && t0 < 0) {
            t0 = 1300;
            if (k < 3) { k++; const s = tira(); volar(aire, s, 30, 56, 64, 54, 600, 10, () => { s.remove(); pop(m1); iluminar(T("lime, #c8f36a")); setTimeout(() => pts.forEach((g) => g.querySelector("rect").setAttribute("fill", T("anil-gris"))), 900); }); }
            else { fase = "rara"; const s = tira(); s.querySelector("rect").setAttribute("fill", T("comal-claro")); volar(aire, s, 30, 56, 64, 54, 700, 10, () => { s.remove(); pop(m1); iluminar(T("lime, #c8f36a")); setTimeout(() => { dup.setAttribute("opacity", 1); pop(dup); E.destello(0.12); }, 800); }); t0 = 1900; }
          } else if (fase === "rara" && t0 < 0) {
            if (!fin) { p.reaccion("?"); fase = "fin"; t0 = 3200; }
            else { fase = "caida"; l1.setAttribute("fill", T("salsa")); E.sacudir(1); p.reaccion("!");
              setTimeout(() => { const s = tira(); volar(aire, s, 66, 52, 92, 54, 500, 8, () => { s.remove(); pop(m2); setTimeout(() => { l2.setAttribute("fill", T("salsa")); E.sacudir(1.2); }, 400); }); }, 700);
              vuelos.forEach((v, i) => setTimeout(() => { const vt = v.querySelector(".vt"); vt.textContent = vt.textContent.slice(0, 6) + "CANCELADO"; vt.setAttribute("fill", T("salsa")); pop(v); }, 1800 + i * 350));
              setTimeout(() => golpe(banner, { escena: E, alto: 10 }), 3400); t0 = 7000; }
          } else if (fase === "caida" && t0 < 0) { fase = "fin"; t0 = 0; }
          else if (fase === "fin" && t0 < 0) { reset(); k = 0; fase = "tiras"; t0 = 900; }
        });
      },
    };
  }

  // 3 · Washington 2014: cada tarjeta que cae en la urna sube el tablero de inscritos.
  // "antes": un solo tablero que cuenta tarjetas. "despues": otro tablero cuenta personas; las dentales se apartan.
  function inscritos(pre, modo) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, T("teal-soft, #e2f2ef"), T("piedra"), 3);
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${R(-20, 40, 200, 2, T("madera"))}
        ${R(6, 6, 64, 14, T("anil-gris"))}${tx(38, 15, "MERCADO DE SEGUROS", T("blanco"), 2.6, "", 'text-anchor="middle"')}
        ${tablero(84, 4, 70, "INSCRITOS", "cn1")}${fin ? tablero(84, 22, 70, "PERSONAS", "cn2", T("lime, #c8f36a")) : ""}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}
        ${R(52, 56, 34, 20, T("madera"))}${R(50, 54, 38, 3, T("madera-clara"))}
        <g class="urna">${R(118, 58, 18, 18, T("vidrio"))}${R(118, 58, 18, 18, T("anil-gris"), 'opacity=".4"')}${R(122, 58, 10, 2, T("sombra"))}</g>
        ${fin ? `<g class="dental">${R(142, 62, 14, 14, T("crema"))}${R(142, 62, 14, 2, T("salsa"))}${tx(149, 72, "DEN", T("salsa"), 2.4, "", 'text-anchor="middle"')}</g>` : ""}
        <g class="sujeto">${persona(pre + "-p", pal.cliente)}</g><g class="vuelan"></g>
        <g class="banner" opacity="0">${R(26, 36, 108, 14, T("tinta"))}${R(26, 36, 108, 1, T("lime, #c8f36a"))}${tx(80, 45.5, "7.1 M  →  6.7 M", T("comal-claro"), 4, "", 'text-anchor="middle"')}</g></g>
      ${etiqueta(4, 80, "WASHINGTON 2014", 66)}`;
    const PLANES = [2, 1, 1, 2, 1, 2, 1, 1];
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", -16, 48);
        const vuelan = el.querySelector(".vuelan"), cn1 = el.querySelector(".cn1"), cn2 = el.querySelector(".cn2"), banner = el.querySelector(".banner"), urna = el.querySelector(".urna"), dental = el.querySelector(".dental");
        const aire = []; let fase = "entra", t0 = 300, c = 0, tarjetas = 0, personas = 0;
        if (REDUCIR) { p.paso(0, 16); cn1.textContent = "12"; if (fin) { cn2.textContent = "8"; banner.setAttribute("opacity", 1); } return; }
        p.ir(36);
        E.loop((t, dt) => {
          p.paso(t, dt); mover(aire, dt); t0 -= dt;
          if (fase === "entra" && Math.abs(p.st.x - 36) < 1) { fase = "recibe"; t0 = 500; }
          else if (fase === "recibe" && t0 < 0) {
            const k = PLANES[c % PLANES.length];
            for (let j = 0; j < k; j++) {
              const den = j === 1, card = nodo(vuelan, R(0, 0, 7, 5, den ? T("crema") : T("vidrio")) + R(0, 0, 7, 1, den ? T("salsa") : T("anil")) + R(1, 2, 2, 2, den ? T("salsa") : T("blanco")));
              const dest = fin && den ? [146, 62] : [124, 58];
              setTimeout(() => volar(aire, card, 50, 40, dest[0], dest[1], 800, 18, () => {
                card.remove(); tarjetas++; cn1.textContent = String(tarjetas); pop(fin && den ? dental : urna);
                if (fin && den) E.destello(0.1);
              }), j * 300);
            }
            if (fin) { personas++; setTimeout(() => { cn2.textContent = String(personas); }, 900); }
            p.reaccion(k === 2 ? "2" : "1"); fase = "sale"; t0 = 1300;
          } else if (fase === "sale" && t0 < 0) { p.ir(-18); fase = "afuera"; }
          else if (fase === "afuera" && p.st.x < -16) {
            c++;
            if (c % PLANES.length === 0) { fase = "cierre"; t0 = 600; }
            else { vestir(el, pre + "-p", c); p.ir(36); fase = "entra"; }
          } else if (fase === "cierre" && t0 < 0) {
            if (fin) { golpe(banner, { escena: E, alto: 10 }); E.sacudir(1); } else pop(urna);
            fase = "fin"; t0 = 3400;
          } else if (fase === "fin" && t0 < 0) {
            banner.style.opacity = 0; tarjetas = 0; personas = 0; cn1.textContent = "0"; if (cn2) cn2.textContent = "0";
            vestir(el, pre + "-p", 0); p.ir(36); fase = "entra";
          }
        });
      },
    };
  }

  const FABRICAS = { cheques: (m) => cheques("j1" + m[0], m), radar: (m) => radar("j2" + m[0], m), inscritos: (m) => inscritos("j3" + m[0], m) };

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
