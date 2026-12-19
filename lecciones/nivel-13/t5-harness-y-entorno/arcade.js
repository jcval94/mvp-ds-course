// Capa arcade de «Nivel 13 · Harness y entorno». Cada escena tiene dos modos: "antes" (sin desenlace) y "despues" (dentro de la revelación).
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
  const texto = (cls, x, y, s, f, size, ex = "") => `<text class="${cls}" x="${x}" y="${y}" font-family="'Press Start 2P',monospace" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
  const cartel = (cls, x, y, w, s) => `<g class="${cls}" opacity="0">${R(x, y, w, 11, T("panel"))}${R(x, y, w, 1, T("anil-gris"))}${R(x, y + 10, w, 1, T("sombra"))}${texto(cls + "-t", x + w / 2, y + 7.5, s, T("comal-claro"), 3.2, 'text-anchor="middle"')}</g>`;
  const ocultar = (c) => { c.setAttribute("opacity", 0); c.style.opacity = ""; };

  // Escena genérica de la ola 4e: fondo tramado, utilería propia del caso, una pantalla con dos renglones y un personaje.
  // "antes" repite la secuencia sin desenlace; "despues" agrega el final, destello y letrero.
  function generica(pre, modo, cfg) {
    const fin = modo === "despues";
    const muro = pat(`${pre}-mu`, cfg.muro[0], cfg.muro[1], cfg.muro[2]);
    const sz = cfg.scr[2] || 3, ex = cfg.scr[3] || "";
    const svg = `<defs>${muro}</defs>
      <g class="capa" data-f="0.4">${R(-20, -10, 200, 86, `url(#${pre}-mu)`)}${cfg.fondo || ""}</g>
      <g class="capa" data-f="0.7">${cfg.props || ""}${texto("l1", cfg.scr[0], cfg.scr[1], "", "var(--lime)", sz, ex)}${texto("l2", cfg.scr[0], cfg.scr[1] + sz + 3, "", "var(--lime)", sz, ex)}</g>
      <g class="capa" data-f="1">${R(-20, 76, 200, 14, cfg.piso || T("suelo"))}${R(-20, 76, 200, 1, T("pared"))}${cfg.frente || ""}
        <g class="sujeto">${persona(pre + "-p", cfg.pal)}</g>${cartel("c1", cfg.cartel[0], 63, cfg.cartel[1], cfg.cartel[2])}</g>
      ${etiqueta(4, 80, cfg.eti[0], cfg.eti[1])}`;
    return {
      svg,
      iniciar(el, E) {
        const p = animarPersona(el, pre + "-p", cfg.px, 48); p.st.dir = cfg.dir || 1;
        const l1 = el.querySelector(".l1"), l2 = el.querySelector(".l2"), c1 = el.querySelector(".c1");
        const pon = (s) => { l1.textContent = s[0]; l2.textContent = s[1]; const c = s[2] || "var(--lime)"; l1.setAttribute("fill", c); l2.setAttribute("fill", c); };
        const seq = fin ? cfg.antes.concat(cfg.fin) : cfg.antes;
        if (REDUCIR) { p.paso(0, 16); pon(seq[seq.length - 1]); if (cfg.estado) cfg.estado(el, fin ? 1 : 0); if (fin) c1.setAttribute("opacity", 1); return; }
        let k = -1, t0 = 300;
        E.loop((t, dt) => {
          p.paso(t, dt); if (cfg.cada) cfg.cada(el, t, k, fin && k >= cfg.antes.length);
          t0 -= dt; if (t0 > 0) return; k++;
          if (k < seq.length) {
            const s = seq[k]; pon(s); t0 = s[3] || 1100;
            if (s[4]) p.reaccion(s[4]);
            if (s[5] != null) p.ir(s[5]);
            if (fin && k === cfg.antes.length) { E.destello(0.4); E.sacudir(1.2); if (cfg.estado) cfg.estado(el, 1); }
            if (fin && k === seq.length - 1) { golpe(c1, { escena: E, alto: 8 }); t0 = 3400; }
          } else { ocultar(c1); if (cfg.estado) cfg.estado(el, 0); k = -1; t0 = 600; }
        });
      },
    };
  }

  // ---------- escenas de «Harness y entorno» ----------
  const pal = {
    analista: { saco: T("morado-claro"), sacoLuz: T("rosa-oscuro"), sacoSom: T("morado"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
    operadora: { saco: T("naranja"), sacoLuz: T("comal-claro"), sacoSom: T("ladrillo"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe") },
    animador: { saco: T("salsa"), sacoLuz: T("salsa-clara"), sacoSom: T("ladrillo"), pant: T("anil-gris"), pantSom: T("gris"), pelo: T("cafe-oscuro") },
    oficial: { saco: T("blanco"), sacoLuz: T("crema"), sacoSom: T("crema-suave"), pant: T("traje"), pantSom: T("tinta"), pelo: T("negro") },
  };
  const monitor = (x, y, w, h) => R(x, y, w, h, T("traje")) + R(x + 2, y + 2, w - 4, h - 4, T("negro")) + R(x + w / 2 - 4, y + h, 8, 4, T("traje"));
  const mesa = (x, w) => R(x, 56, w, 3, T("madera-clara")) + R(x, 59, w, 2, T("madera")) + R(x + 4, 61, 3, 15, T("madera")) + R(x + w - 7, 61, 3, 15, T("cafe"));

  // 1 · Ronin 2022: un puente con nueve guardianes y monedas que cruzan.
  function puente(pre, modo) {
    let g = ""; for (let i = 0; i < 9; i++) g += `<rect class="gd" x="${92 + i * 7}" y="20" width="5" height="7" fill="${T("anil-gris")}"/>`;
    const p = R(86, 30, 70, 4, T("madera")) + R(86, 34, 3, 16, T("cafe")) + R(153, 34, 3, 16, T("cafe")) + R(80, 50, 82, 6, T("anil-gris")) + g + `<rect class="mon" x="88" y="26" width="3" height="3" fill="${T("oro")}"/>`;
    return generica(pre, modo, {
      muro: [T("noche"), T("morado"), 2], fondo: p,
      props: mesa(0, 74) + monitor(6, 22, 60, 32), scr: [11, 32, 2.8],
      pal: pal.analista, px: 66, dir: -1,
      antes: [["RETIRO", "FIRMAS 5/9 OK", null, 1300], ["DEPOSITO", "OK", null, 1100], ["RETIRO", "FIRMAS 5/9 OK", null, 1200]],
      fin: [["RETIRO", "173,600 ETH", T("salsa"), 1300, "!"], ["FIRMA 5:", "PERMISO NOV 2021", T("comal-claro"), 1500, "?"]],
      cartel: [36, 88, "6 DIAS SIN NOTARLO"], eti: ["MAR 2022", 38],
      cada(el, t, k, final) {
        const m = el.querySelector(".mon"); m.setAttribute("x", (88 + ((t / 30) % 64)).toFixed(0));
        el.querySelectorAll(".gd").forEach((r, i) => r.setAttribute("fill", final && i < 5 ? T("salsa") : (Math.floor(t / 400) + i) % 9 < 5 ? "var(--lime)" : T("anil-gris")));
      },
    });
  }

  // 2 · Tempe 2018: avenida de noche, camioneta y la pantalla de clasificación.
  function calle(pre, modo) {
    let faro = ""; for (let i = 0; i < 4; i++) faro += R(10 + i * 44, 4, 2, 34, T("gris")) + R(6 + i * 44, 4, 10, 2, T("luz"));
    const auto = `<g class="auto">${R(96, 40, 40, 14, T("crema-suave"))}${R(102, 34, 26, 8, T("vidrio"))}${R(98, 54, 8, 4, T("negro"))}${R(126, 54, 8, 4, T("negro"))}${R(136, 44, 3, 3, T("luz"))}</g>`;
    return generica(pre, modo, {
      muro: [T("noche"), T("cielo"), 3], fondo: faro + R(-20, 58, 200, 18, T("traje")) + R(-20, 66, 200, 1, T("ventana")) + auto,
      props: R(4, 8, 70, 26, T("traje")) + R(6, 10, 66, 22, T("negro")), scr: [9, 19, 2.8],
      pal: pal.operadora, px: 76, dir: 1,
      antes: [["RADAR", "OK", null, 1100], ["LIDAR", "OK", null, 1100], ["MODO", "AUTONOMO", null, 1100, "?"]],
      fin: [["CHOQUE", "INEVITABLE", T("salsa"), 1000, "!"], ["FRENADO:", "RETENIDO 1 S", T("salsa"), 1500]],
      cartel: [30, 100, "DETECTADA 5.6 S ANTES"], eti: ["MAR 2018", 38],
      cada(el, t) { el.querySelector(".auto").setAttribute("transform", `translate(${Math.round(-((t / 40) % 30))} 0)`); },
    });
  }

  // 3 · Pixar 1998: estaciones de trabajo y el medidor del proyecto.
  function estudio(pre, modo) {
    const woody = R(20, 30, 8, 10, T("comal")) + R(19, 28, 10, 2, T("cafe")) + R(21, 40, 6, 6, T("anil"));
    const medidor = R(96, 8, 58, 8, T("negro")) + `<rect class="med" x="97" y="9" width="56" height="6" fill="var(--lime)"/>` + txt(125, 22, "PROYECTO", T("crema-suave"), 2.6, 'text-anchor="middle"');
    return generica(pre, modo, {
      muro: [T("papel"), T("arena"), 2], fondo: medidor + R(100, 30, 50, 26, T("traje")) + R(104, 34, 18, 10, T("gris")) + R(126, 34, 18, 10, T("gris")) + txt(125, 52, "CINTAS", T("crema"), 2.6, 'text-anchor="middle"'),
      props: mesa(0, 80) + monitor(6, 22, 64, 32) + `<g class="wd">${woody}</g>`, scr: [33, 30, 2.6],
      pal: pal.animador, px: 76, dir: -1,
      antes: [["WOODY/", "1,204 ARCH", null, 1300], ["HAMM/", "620 ARCH", null, 1200], ["RESPALDO", "SIN ERRORES", null, 1300]],
      fin: [["WOODY/", "88 ARCH", T("salsa"), 900, "!"], ["CINTA:", "LIMITE 4 GB", T("salsa"), 1300], ["COPIA EN", "CASA", T("comal-claro"), 1400, "?"]],
      cartel: [40, 80, "90% BORRADO"], eti: ["1998", 26],
      estado(el, v) { el.querySelector(".med").setAttribute("width", v ? 6 : 56); el.querySelector(".med").setAttribute("fill", v ? T("salsa") : "var(--lime)"); el.querySelector(".wd").setAttribute("opacity", v ? 0.2 : 1); },
    });
  }

  // 4 · FAA, enero de 2023: base principal y de respaldo, y el tablero de salidas.
  function notam(pre, modo) {
    const db = (x, n, cls) => `<g class="${cls}">${R(x, 10, 22, 4, T("anil-gris"))}${R(x, 14, 22, 18, T("gris"))}${R(x, 20, 22, 1, T("anil-gris"))}${R(x, 26, 22, 1, T("anil-gris"))}${R(x, 32, 22, 3, T("anil-gris"))}</g>` + txt(x + 11, 41, n, T("crema"), 2.4, 'text-anchor="middle"');
    let sal = ""; for (let k = 0; k < 3; k++) sal += txt(98, 54 + k * 6, ["ATL 07:20", "EWR 07:35", "ORD 07:50"][k], T("crema"), 2.6) + `<text class="est" x="154" y="${54 + k * 6}" font-family="'Press Start 2P',monospace" font-size="2.6" fill="var(--lime)" text-anchor="end">A TIEMPO</text>`;
    return generica(pre, modo, {
      muro: [T("noche"), T("tinta"), 2], fondo: db(98, "PRINCIPAL", "dbp") + db(130, "RESPALDO", "dbr") + `<rect class="sync" x="121" y="22" width="8" height="1" fill="var(--lime)"/>` + R(94, 46, 64, 22, T("negro")) + sal,
      props: mesa(0, 80) + monitor(6, 22, 64, 32), scr: [11, 32, 2.6],
      pal: pal.oficial, px: 72, dir: -1,
      antes: [["NOTAM", "PRINCIPAL OK", null, 1200], ["SYNC CON", "RESPALDO...", T("comal-claro"), 1300, "?"], ["MANTENIMIENTO", "DE RUTINA", null, 1200]],
      fin: [["ARCHIVO", "REEMPLAZADO", T("salsa"), 1200, "!"], ["SALIDAS", "EN PAUSA", T("salsa"), 1500]],
      cartel: [36, 88, "1,300+ CANCELADOS"], eti: ["ENE 2023", 38],
      cada(el, t, k, final) { el.querySelector(".sync").setAttribute("opacity", final ? 0 : Math.floor(t / 300) % 2); },
      estado(el, v) { el.querySelector(".dbp").setAttribute("opacity", v ? 0.4 : 1); el.querySelectorAll(".est").forEach((x) => { x.textContent = v ? "PAUSA" : "A TIEMPO"; x.setAttribute("fill", v ? T("salsa") : "var(--lime)"); }); },
    });
  }

  const FABRICAS = { puente: (m) => puente("q" + m[0], m), calle: (m) => calle("c" + m[0], m), estudio: (m) => estudio("e" + m[0], m), notam: (m) => notam("h" + m[0], m) };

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

