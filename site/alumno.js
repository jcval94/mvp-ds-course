// Área del alumno: login con Google y lectura del avance que registran los cuadernos.
// La sesión y las llamadas a Supabase viven en sesion.js (compartido con el panel docente).
// La seguridad la pone la base: cada alumno solo ve lo suyo.
(function () {
  const { api, rpc } = TDD;
  const CONTACTO = "augmentedlearninglabs@gmail.com";
  // Cuadernos de cada caso en Drive. Desde el esquema 0.8 el enlace viene de la base (casos.cuaderno_url);
  // estos quedan como respaldo para bases anteriores.
  const CUADERNOS = {
    "4.1": "https://colab.research.google.com/drive/1FDzSRkcmVMEQfqrs2Q2MKSXPcZt5HsNT",
    "4.2": "https://colab.research.google.com/drive/1CLjP6uv1SOg-pBDUEfU-gMqNADigZjrw",
  };
  // Intro animada de cada caso (gancho de 1 minuto, pública): site/casos/<id>/.
  const INTROS = { "1.1": "casos/1-1/", "1.2": "casos/1-2/", "1.4": "casos/1-4/", "13.11": "casos/13-11/", "2.1": "casos/2-1/", "2.2": "casos/2-2/", "2.3": "casos/2-3/", "2.4": "casos/2-4/", "4.1": "casos/4-1/", "4.2": "casos/4-2/", "3.1": "casos/3-1/", "3.3": "casos/3-3/", "3.9": "casos/3-9/", "6.2": "casos/6-2/", "6.3": "casos/6-3/", "4.9": "casos/4-9/", "5.7": "casos/5-7/", "5.8": "casos/5-8/", "5.9": "casos/5-9/", "5.6": "casos/5-6/", "7.1": "casos/7-1/", "5.10": "casos/5-10/", "6.10": "casos/6-10/", "13.3": "casos/13-3/", "13.8": "casos/13-8/", "6.11": "casos/6-11/", "8.1": "casos/8-1/", "7.9": "casos/7-9/", "8.4": "casos/8-4/", "8.6": "casos/8-6/", "7.10": "casos/7-10/", "8.8": "casos/8-8/", "9.1": "casos/9-1/", "9.2": "casos/9-2/", "8.10": "casos/8-10/", "10.3": "casos/10-3/", "9.6": "casos/9-6/", "12.7": "casos/12-7/", "9.7": "casos/9-7/", "15.4": "casos/15-4/", "14.1": "casos/14-1/", "10.6": "casos/10-6/", "10.7": "casos/10-7/", "10.8": "casos/10-8/" };
  // Casos que se resuelven en la página, sin Colab (clases 1 a 4; docs/CASO_EN_PAGINA.md). Nunca muestran botón de Colab,
  // aunque la base traiga cuaderno_url.
  const EN_PAGINA = { "1.1": "casos/1-1/caso.html", "1.2": "casos/1-2/caso.html", "1.4": "casos/1-4/caso.html", "13.11": "casos/13-11/caso.html", "2.1": "casos/2-1/caso.html", "2.2": "casos/2-2/caso.html", "2.3": "casos/2-3/caso.html", "2.4": "casos/2-4/caso.html", "3.1": "casos/3-1/caso.html", "3.3": "casos/3-3/caso.html", "3.9": "casos/3-9/caso.html", "6.2": "casos/6-2/caso.html", "6.3": "casos/6-3/caso.html", "4.9": "casos/4-9/caso.html", "5.7": "casos/5-7/caso.html", "5.8": "casos/5-8/caso.html", "5.9": "casos/5-9/caso.html", "5.6": "casos/5-6/caso.html", "7.1": "casos/7-1/caso.html", "5.10": "casos/5-10/caso.html", "6.10": "casos/6-10/caso.html", "13.3": "casos/13-3/caso.html", "13.8": "casos/13-8/caso.html", "6.11": "casos/6-11/caso.html", "8.1": "casos/8-1/caso.html", "7.9": "casos/7-9/caso.html", "8.4": "casos/8-4/caso.html", "8.6": "casos/8-6/caso.html", "7.10": "casos/7-10/caso.html", "8.8": "casos/8-8/caso.html", "9.1": "casos/9-1/caso.html", "9.2": "casos/9-2/caso.html", "8.10": "casos/8-10/caso.html", "10.3": "casos/10-3/caso.html", "9.6": "casos/9-6/caso.html", "12.7": "casos/12-7/caso.html", "9.7": "casos/9-7/caso.html", "15.4": "casos/15-4/caso.html", "14.1": "casos/14-1/caso.html", "10.6": "casos/10-6/caso.html", "10.7": "casos/10-7/caso.html", "10.8": "casos/10-8/caso.html" };
  const ETIQUETAS = {
    preparacion: "Preparación", hipotesis: "Hipótesis", clinicas: "Clínicas", azar: "Azar", sospechosos: "Sospechosos",
    explicacion: "Explicación", pista: "Pista", revelacion: "Revelación", laboratorio: "Laboratorio", cierre: "Cierre",
    total: "Total", departamentos: "Departamentos", verificacion: "Verificación",
    mapa: "Mapa", nada: "Lo que no se encontró", balizas: "Balizas",
    quien: "¿Quién paga?", friccion: "Fricción", simulacion: "Simulación", embase: "En base",
    lineas: "Línea por línea", arbol: "Árbol", grafica: "Gráfica", busqueda: "Búsqueda", despues: "Después", sobre: "El sobre",
  };
  // Nombre de cada respuesta abierta para el alumno (las etiquetas del docente están en el panel).
  const PREGUNTAS = { hipotesis_razon: "La razón de tu hipótesis", explicacion: "Tu explicación", ejemplo: "Tu ejemplo para tu trabajo" };
  const TZ = "America/Mexico_City";

  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const etiqueta = (s) => ETIQUETAS[s] || (s.charAt(0).toUpperCase() + s.slice(1)).replace(/_/g, " ");
  const fecha = (iso) => new Date(iso).toLocaleString("es-MX", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const rtf = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });
  function relativo(iso) {
    const s = (new Date(iso) - Date.now()) / 1000, a = Math.abs(s);
    const [v, u] = a < 3600 ? [s / 60, "minute"] : a < 86400 ? [s / 3600, "hour"] : [s / 86400, "day"];
    return rtf.format(Math.round(v), u);
  }

  // scope "local": solo este navegador; "global": todas las sesiones de la cuenta.
  async function salir(scope = "local") {
    cerrarMenu();
    await TDD.cerrar(scope); mostrarEntrar();
    aviso(scope === "global" ? "Cerraste sesión en todos tus dispositivos." : "Cerraste sesión.", false);
  }

  // ---------- Menú Mi cuenta ----------
  const iniciales = (n) => String(n || "").trim().split(/\s+/).slice(0, 2).map((p) => p[0] || "").join("").toUpperCase();
  function abrirMenu(abrir) {
    $("#perfilMenu").hidden = !abrir; $("#perfilBtn").setAttribute("aria-expanded", String(abrir));
    if (abrir) { const f = $("#perfilMenu [role=menuitem]"); if (f) f.focus(); }
  }
  function cerrarMenu() { if (!$("#perfilMenu").hidden) abrirMenu(false); }
  function pintarPerfil(usuario, perfil, docente) {
    const nombre = (perfil && perfil.nombre) || usuario.user_metadata?.full_name || usuario.email;
    $("#pmNombre").textContent = nombre; $("#who").textContent = usuario.email;
    const ini = iniciales(nombre);
    const foto = usuario.user_metadata?.avatar_url || usuario.user_metadata?.picture;
    [["#avatar", "#iniciales"], ["#avatarMenu", "#inicialesMenu"]].forEach(([img, txt]) => {
      if (foto) { $(img).src = foto; $(img).hidden = false; $(txt).textContent = ""; $(img).onerror = () => { $(img).hidden = true; $(txt).textContent = ini; }; }
      else { $(img).hidden = true; $(txt).textContent = ini; }
    });
    const chips = $("#pmChips"); chips.replaceChildren();
    const chip = (a, b) => { const c = el("span"); c.append(document.createTextNode(a), el("b", null, b)); chips.append(c); };
    if (perfil) { chip("ID ", perfil.alumno_id); if (perfil.grupo) chip("Grupo ", perfil.grupo); }
    // docente: el objeto de mi_rol (0.7) o true en bases anteriores (la cuenta docente histórica = administración).
    const esAdmin = docente === true || !!(docente && docente.admin), esDocente = !!(docente && docente.docente);
    if (esAdmin) chip("", "Administración"); else if (esDocente) chip("", "Docente");
    // Acceso a los paneles: administración → admin.html; docente → docente.html.
    const destino = esAdmin ? ["admin.html", "Panel de administración"] : esDocente ? ["docente.html", "Panel docente"] : null;
    $("#pmPanel").hidden = !destino;
    if (destino) { $("#pmPanel").href = destino[0]; $("#pmPanel").textContent = destino[1]; $("#panelLink").href = destino[0]; $("#panelLink").textContent = `Abrir ${destino[1].charAt(0).toLowerCase()}${destino[1].slice(1)}`; }
  }
  $("#perfilBtn").addEventListener("click", (e) => { e.stopPropagation(); abrirMenu($("#perfilMenu").hidden); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#session")) cerrarMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#perfilMenu").hidden) { abrirMenu(false); $("#perfilBtn").focus(); } });
  $("#pmMensajes").addEventListener("click", () => { cerrarMenu(); abrirMensajes(); });

  // ---------- Vistas ----------
  function aviso(texto, error, enlace) {
    const n = $("#notice"); n.replaceChildren(); n.hidden = !texto; if (!texto) return;
    n.classList.toggle("is-error", !!error); n.append(document.createTextNode(texto));
    if (enlace) { const a = el("a", null, enlace); a.href = `mailto:${enlace}`; n.append(" ", a, "."); }
  }
  function soloVista(id) {
    ["#vistaEntrar", "#vistaAvance", "#vistaDocente", "#ayuda", "#cargando", "#tabs", "#vistaCV"].forEach((s) => { $(s).hidden = s !== id; });
  }
  function mostrarEntrar() {
    soloVista("#vistaEntrar"); $("#session").hidden = true;
    if (!TDD.activo) {
      $("#entrar").disabled = true;
      $("#entrarNota").textContent = "El acceso se activa antes del inicio de la Generación 1. Mientras tanto, tu avance se sigue guardando desde Colab.";
    }
  }

  function estadoCaso(caso, fila, vistas) {
    const limite = caso.entrega_limite ? new Date(caso.entrega_limite) : null;
    if (fila && fila.completo) {
      const tarde = limite && fila.entregado && new Date(fila.entregado) > limite;
      return tarde ? ["Entregado tarde", "s-late"] : ["Entregado", "s-done"];
    }
    if (limite && limite < new Date()) return ["Vencido", "s-late"];
    return vistas > 0 ? ["En curso", "s-progress"] : ["Sin empezar", ""];
  }

  // Cada revisión acompaña al envío que la recibió, nunca a una respuesta posterior.
  // «respuestas» viene ordenada de la más reciente a la más antigua.
  // Solo se abre sola la respuesta con comentario más reciente de todo el curso (V.abrir); las demás quedan plegadas.
  function comentarios(respuestas) {
    if (!respuestas) return null;
    if (!respuestas.length) return el("p", "fine", "Aún no hay respuestas abiertas en este caso.");
    const porPregunta = new Map();
    respuestas.forEach((r) => {
      if (!porPregunta.has(r.pregunta)) porPregunta.set(r.pregunta, []);
      porPregunta.get(r.pregunta).push(r);
    });
    const conComentario = [...porPregunta.values()].filter((envios) => envios.some((r) => r.modelo)).length;
    const d = el("details", "feedback"); d.open = !!V.abrir && respuestas.includes(V.abrir);
    d.append(el("summary", null, `Tus respuestas · ${porPregunta.size}${conComentario ? ` · ${conComentario} con comentarios de tu profesor` : ""}`));
    const envio = (r) => {
      const box = el("div", "response");
      const nivel = r.nivel != null ? `Nivel ${r.nivel} de 3 · ${5 * r.nivel} bits` : "Con comentario";
      box.append(el("span", r.modelo ? "lvl" : "lvl pending", r.modelo ? nivel : "Sin revisar aún"));
      const q = el("blockquote", "mine");
      q.append(el("span", "mine-label", `Tu respuesta · ${fecha(r.creado)}`), el("span", null, r.texto));
      box.append(q);
      if (r.modelo && r.retro) box.append(el("p", "retro", r.retro));
      return box;
    };
    const ul = el("ul");
    porPregunta.forEach(([ultima, ...anteriores], pregunta) => {
      const li = el("li");
      li.append(el("b", null, PREGUNTAS[pregunta] || etiqueta(pregunta)), envio(ultima));
      if (anteriores.length) {
        const historial = el("details");
        historial.append(el("summary", null, `Respuestas anteriores · ${anteriores.length}`));
        const lista = el("ul");
        anteriores.forEach((r) => { const item = el("li"); item.append(envio(r)); lista.append(item); });
        historial.append(lista); li.append(historial);
      }
      ul.append(li);
    });
    d.append(ul); return d;
  }

  function tarjetaCaso(caso, fila, vistasSet, retros) {
    const secciones = Array.isArray(caso.secciones) ? caso.secciones : [];
    const vistas = secciones.filter((s) => vistasSet.has(s)).length;
    const [estado, clase] = estadoCaso(caso, fila, vistas);
    const done = fila && fila.completo;
    const card = el("article", `case${done ? " done" : ""}`);

    const top = el("div", "case-top");
    const t = el("div"); t.append(el("span", "case-id", `Caso ${caso.id}${caso.modulo != null ? ` · Módulo ${caso.modulo}` : ""}`), el("h3", null, caso.titulo));
    const suClase = claseDeCaso(caso.id);
    if (suClase) t.append(el("span", "case-class", `Clase ${suClase.numero} · ${diaCorto(suClase.inicio)}`));
    top.append(t, el("span", `status ${clase}`, estado));

    const track = el("div", "track"); track.setAttribute("role", "img"); track.setAttribute("aria-label", `${vistas} de ${secciones.length} secciones resueltas`);
    let k = 0;
    secciones.forEach((s) => { const i = el("i", vistasSet.has(s) ? "on" : ""); i.title = etiqueta(s); if (vistasSet.has(s)) i.style.setProperty("--k", k++); track.append(i); });

    const siguiente = secciones.find((s) => !vistasSet.has(s));
    const meta = el("div", "track-meta");
    const izq = el("span"); izq.append(el("b", null, `${vistas} de ${secciones.length}`), document.createTextNode(" secciones"));
    const minCaso = T.data && T.data.casos && T.data.casos[caso.id] && T.data.casos[caso.id].min;
    if (minCaso && secciones.length && !done) izq.append(document.createTextNode(` · ≈ ${dur(minCaso * (1 - vistas / secciones.length))} por hacer`));
    else if (minCaso && done) izq.append(document.createTextNode(` · tiempo estimado ${dur(minCaso)}`));
    meta.append(izq, el("span", null, done ? "Caso completo" : siguiente ? `Sigue: ${etiqueta(siguiente)}` : "Falta marcar el cierre"));

    const lista = el("details", "secs");
    lista.append(el("summary", null, `Ver las ${secciones.length} secciones`));
    const ul = el("ul", "sections"); lista.append(ul);
    secciones.forEach((s) => ul.append(el("li", vistasSet.has(s) ? "on" : s === siguiente && !done ? "next" : "", etiqueta(s))));

    const foot = el("div", "case-foot");
    const due = el("span", "due");
    if (caso.entrega_limite) {
      const vencido = new Date(caso.entrega_limite) < new Date() && !done;
      due.classList.toggle("late", vencido);
      due.append(document.createTextNode("Entrega: "), el("b", null, fecha(caso.entrega_limite)), document.createTextNode(` · ${relativo(caso.entrega_limite)}`));
    } else due.textContent = "Sin fecha de entrega";
    if (done && fila.entregado) due.textContent = `Entregado ${fecha(fila.entregado)}`;
    foot.append(due);
    const acciones = el("div", "case-actions");
    if (M.on) { const q = el("button", "case-ask", "Preguntar a mi profesor"); q.type = "button"; q.addEventListener("click", () => abrirMensajes(caso.id)); acciones.append(q); }
    // Una sola acción principal: sin empezar, la intro (y el caso como enlace); con avance, el caso (en la página o en Colab).
    const empezarConIntro = !!INTROS[caso.id] && !done && !vistas;
    if (empezarConIntro) {
      const intro = el("a", "btn btn-line", "Ver la intro (1 min)");
      intro.href = INTROS[caso.id]; acciones.append(intro);
    }
    const claseCaso = empezarConIntro ? "link-btn" : "btn btn-line";
    const pagina = EN_PAGINA[caso.id];
    const enlace = pagina ? null : (caso.cuaderno_url || CUADERNOS[caso.id]);
    if (pagina) {
      const a = el("a", claseCaso, done ? "Repasar el caso" : vistas ? "Continuar el caso" : "Resolver el caso");
      a.href = pagina; acciones.append(a);
    } else if (enlace) {
      const a = el("a", claseCaso, done ? "Repasar en Colab" : vistas ? "Continuar en Colab" : "Abrir en Colab");
      a.href = enlace; a.target = "_blank"; a.rel = "noopener"; acciones.append(a);
    } else acciones.append(el("span", "muted", "Tu profesor te comparte el cuaderno"));
    foot.append(acciones);

    card.append(top, track, meta, lista);
    const c = comentarios(retros); if (c) card.append(c);
    card.append(foot);
    return card;
  }

  function anillo(pct) {
    const c = 2 * Math.PI * 52, fg = $("#ringFg");
    fg.style.strokeDasharray = c; fg.style.strokeDashoffset = c;
    requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.strokeDashoffset = c * (1 - pct); }));
    $("#ringVal").textContent = `${Math.round(pct * 100)}%`;
  }

  function stat(dl, titulo, valor, nota) {
    const d = el("div"); const dd = el("dd", null, valor); if (nota) dd.append(el("small", null, nota));
    d.append(el("dt", null, titulo), dd); dl.append(d);
  }

  function pintarAvance({ usuario, perfil, casos, filas, eventos, retros }) {
    const nombre = (perfil && perfil.nombre) || usuario.user_metadata?.full_name || usuario.email;
    $("#holaTitle").textContent = `Hola, ${String(nombre).split(" ")[0]}`;

    const propias = filas.filter((f) => f.usuario === usuario.id);
    const porCaso = new Map(propias.map((f) => [f.caso, f]));
    const vistas = new Map();
    eventos.forEach((e) => { if (e.tipo === "seccion" && e.seccion) { if (!vistas.has(e.caso)) vistas.set(e.caso, new Set()); vistas.get(e.caso).add(e.seccion); } });

    let total = 0, hechas = 0;
    casos.forEach((c) => { const s = c.secciones || []; total += s.length; hechas += s.filter((x) => (vistas.get(c.id) || new Set()).has(x)).length; });
    anillo(total ? hechas / total : 0);

    const dl = $("#stats"); dl.replaceChildren();
    const entregados = casos.filter((c) => porCaso.get(c.id)?.completo).length;
    stat(dl, "Casos entregados", `${entregados} de ${casos.length}`);
    const proxima = casos.filter((c) => c.entrega_limite && new Date(c.entrega_limite) > new Date() && !porCaso.get(c.id)?.completo)
      .sort((a, b) => new Date(a.entrega_limite) - new Date(b.entrega_limite))[0];
    stat(dl, "Próxima entrega", proxima ? `Caso ${proxima.id}` : "Nada pendiente", proxima ? `${fecha(proxima.entrega_limite)} · ${relativo(proxima.entrega_limite)}` : "");
    const ultimo = propias.map((f) => f.ultimo_evento).filter(Boolean).sort().pop();
    stat(dl, "Última actividad", ultimo ? relativo(ultimo) : "Aún no hay registros", ultimo ? fecha(ultimo) : "Abre un caso para empezar");

    Object.assign(V, { casos, porCaso, vistas, retros, abrir: (retros || []).find((r) => r.modelo) || null });
    pintarEstadoRespuestas();
    llenarFiltros(); pintarCasos();
  }

  // ---------- Clases en vivo (Google Meet) y grabaciones (esquema 0.10) ----------
  // Tiempos estimados (site/tiempos.json): si no cargan, simplemente no se muestran.
  const T = { data: null };
  const tiemposListos = fetch("tiempos.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const dur = (m) => { m = Math.round(m); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`; };
  const MIN = 60000, AVISO_MIN = 15; // la liga de Meet se resalta 15 minutos antes de empezar
  const C = { lista: [], timer: null };
  const diaCorto = (iso) => new Date(iso).toLocaleDateString("es-MX", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
  const diaLargo = (iso, tz = TZ) => new Date(iso).toLocaleString("es-MX", { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false });
  const claseDeCaso = (id) => C.lista.find((k) => k.caso === id) || null;
  const inicioClase = (c) => { const k = claseDeCaso(c.id); return k ? new Date(k.inicio).getTime() : Infinity; };

  function pintarClases(lista) {
    C.lista = Array.isArray(lista) ? lista : [];
    clearInterval(C.timer);
    $("#clases").hidden = !C.lista.length;
    if (!C.lista.length) return;
    pintarProxima();
    C.timer = setInterval(pintarProxima, 30 * 1000);
    // Las grabaciones viven en su pestaña; aquí solo el enlace, cuando ya hay clases pasadas.
    const pasadas = C.lista.filter((k) => new Date(k.fin) < new Date()).length;
    let ir = $("#irGrabadas");
    if (!ir) {
      ir = el("button", "btn btn-line grabadas-link", "Ver clases grabadas"); ir.type = "button"; ir.id = "irGrabadas";
      ir.addEventListener("click", () => { if (window.TDD_PESTANA) { window.TDD_PESTANA("clases"); window.scrollTo(0, 0); } });
      $("#claseProxima .class-actions").append(ir);
    }
    ir.hidden = !pasadas;
  }

  // ---------- Lecciones por nivel ----------
  // El índice lo escribe el build (scripts/build_pages.py → lecciones.json): título, enlace y los números de clase
  // que la lección enlaza. La fecha sale de las clases de su grupo (mis_clases), no de un segundo calendario.
  // Acceso igual que el catálogo de la portada (site/app.js): niveles 1 y 2 gratis; desde el 3, candado y la puerta
  // de Cloudflare decide al abrir. «Terminada» es la medalla de tema que la celebración guarda en este navegador.
  const NIVELES_GRATIS = [1, 2];
  const LECCIONES_LOCAL = "tads-lecciones-v1";
  // Llegada desde una lección (scripts/build_pages.py enlaza alumno.html#lecciones-nN). Se lee al cargar, porque las
  // pestañas (alumno-cv.js) limpian el hash antes de que lleguen las lecciones. Se usa una sola vez.
  let llegadaLecciones = /^#lecciones(?:-n(\d+))?$/.exec(location.hash);
  const candado = () => {
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon"); svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none"); svg.setAttribute("stroke", "currentColor"); svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    const r = document.createElementNS(ns, "rect"); [["width", 18], ["height", 11], ["x", 3], ["y", 11], ["rx", 2], ["ry", 2]].forEach(([k, v]) => r.setAttribute(k, v));
    const p = document.createElementNS(ns, "path"); p.setAttribute("d", "M7 11V7a5 5 0 0 1 10 0v4");
    svg.append(r, p); return svg;
  };
  async function pintarLecciones(clases) {
    const caja = $("#lecciones"), lista = $("#leccionesLista"); if (!caja || !lista) return;
    let indice = null;
    try { const r = await fetch("lecciones.json", { cache: "no-cache" }); if (r.ok) indice = await r.json(); } catch (_) { indice = null; }
    const lecciones = indice && Array.isArray(indice.lecciones) ? indice.lecciones : [];
    caja.hidden = !lecciones.length; if (!lecciones.length) return;
    let hechas = {};
    try { const a = JSON.parse(localStorage.getItem(LECCIONES_LOCAL) || "null"); hechas = (a && a.medallas && a.medallas.tema) || {}; } catch (_) { hechas = {}; }
    const ahora = Date.now(), propias = Array.isArray(clases) ? clases : [];
    const porNumero = new Map(propias.map((k) => [Number(k.numero), k]));
    // De las clases que enlaza la lección, la próxima de su grupo; si ya pasaron todas, la última.
    const claseDe = (l) => {
      const suyas = (l.clases || []).map((n) => porNumero.get(Number(n))).filter(Boolean).sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
      return suyas.find((k) => new Date(k.fin) > ahora) || suyas[suyas.length - 1] || null;
    };
    const proxima = propias.filter((k) => new Date(k.fin) > ahora).sort((a, b) => new Date(a.inicio) - new Date(b.inicio))[0] || null;
    const niveles = new Map();
    lecciones.forEach((l) => { const n = Number(l.nivel); if (!niveles.has(n)) niveles.set(n, []); niveles.get(n).push(l); });
    lista.replaceChildren();
    [...niveles.keys()].sort((a, b) => a - b).forEach((n) => {
      const temas = niveles.get(n).slice().sort((a, b) => a.tema - b.tema), gratis = NIVELES_GRATIS.includes(n);
      const grupo = el("details", gratis ? "lesson-level free" : "lesson-level"); grupo.dataset.nivel = String(n);
      // Llega abierto el nivel que tiene lecciones de la próxima clase; los demás, plegados.
      if (proxima && temas.some((l) => (l.clases || []).map(Number).includes(Number(proxima.numero)))) grupo.open = true;
      const resumen = el("summary"), titulo = el("h3", null, `Nivel ${n}${temas[0].nivel_titulo ? ` · ${temas[0].nivel_titulo}` : ""}`);
      const insignia = el("span", "plan-badge");
      if (gratis) insignia.textContent = "Gratis";
      else insignia.append(candado(), el("span", "sr-only", "Incluido en el curso en vivo y en Augmented Studio"));
      titulo.append(insignia);
      const terminadas = temas.filter((l) => hechas[`N${n}·T${l.tema}`]).length;
      resumen.append(titulo, el("span", "lesson-count", terminadas ? `${terminadas} de ${temas.length} terminadas` : `${temas.length} ${temas.length === 1 ? "lección" : "lecciones"}`));
      const ul = el("ul", "lesson-list");
      temas.forEach((l) => {
        const li = el("li"), a = el("a", "lesson-row"); a.href = l.href;
        const hecha = !!hechas[`N${n}·T${l.tema}`]; if (hecha) a.classList.add("done");
        const meta = el("span", "lesson-meta"), k = claseDe(l);
        if (k) meta.append(el("span", null, `Clase ${k.numero} · ${diaCorto(k.inicio)}`));
        if (hecha) meta.append(el("span", "status s-done", "Terminada"));
        a.append(el("b", null, `Tema ${l.tema} · ${l.titulo}`), meta);
        li.append(a); ul.append(li);
      });
      grupo.append(resumen, ul); lista.append(grupo);
    });
    // Llegada desde una lección: abre su nivel y baja hasta él.
    const llegada = llegadaLecciones; llegadaLecciones = null;
    if (llegada) {
      const destino = (llegada[1] && lista.querySelector(`.lesson-level[data-nivel="${Number(llegada[1])}"]`)) || caja;
      if (destino.tagName === "DETAILS") destino.open = true;
      requestAnimationFrame(() => destino.scrollIntoView({ block: "start" }));
    }
  }

  function pintarProxima() {
    const ahora = Date.now(), box = $("#claseProxima");
    const actual = C.lista.find((k) => new Date(k.inicio) - AVISO_MIN * MIN <= ahora && ahora < new Date(k.fin));
    const prox = actual || C.lista.find((k) => new Date(k.inicio) > ahora);
    const cuenta = $("#cuentaRegresiva"), meet = $("#claseMeet"); cuenta.replaceChildren();
    box.classList.toggle("live", !!actual);
    $("#claseIcs").hidden = !C.lista.some((k) => new Date(k.inicio) > ahora);
    if (!prox) {
      $("#claseKicker").textContent = "Clases en vivo";
      $("#claseTitulo").textContent = "Terminaron las clases de tu generación";
      $("#claseCuando").textContent = `Fueron ${C.lista.length} clases. Sus grabaciones siguen disponibles 12 meses en Clases grabadas.`;
      meet.hidden = true; $("#claseNota").textContent = ""; pintarMeetHoy(null, false); return;
    }
    const empezo = new Date(prox.inicio) <= ahora, horas = (new Date(prox.fin) - new Date(prox.inicio)) / 3600000;
    $("#claseKicker").textContent = actual ? (empezo ? "En vivo ahora" : "Empieza en unos minutos") : "Próxima clase en vivo";
    $("#claseTitulo").textContent = `Clase ${prox.numero} · ${prox.tema}`;
    const cuando = $("#claseCuando"); cuando.replaceChildren(el("b", null, diaLargo(prox.inicio)),
      document.createTextNode(` (hora del centro de México) · ${horas % 1 ? horas.toFixed(1) : horas} h${prox.caso ? ` · Caso ${prox.caso}` : ""}`));
    const miZona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (miZona && miZona !== TZ && new Date(prox.inicio).toLocaleString("en-US", { timeZone: miZona }) !== new Date(prox.inicio).toLocaleString("en-US", { timeZone: TZ }))
      cuando.append(document.createTextNode(`. En tu zona: ${diaLargo(prox.inicio, miZona)}.`));
    if (!actual) {
      const falta = Math.max(0, new Date(prox.inicio) - ahora), d = Math.floor(falta / 86400000), h = Math.floor(falta / 3600000) % 24, m = Math.floor(falta / MIN) % 60;
      [[d, d === 1 ? "día" : "días"], [h, h === 1 ? "hora" : "horas"], [m, "min"]].forEach(([v, t]) => { const c = el("div"); c.append(el("b", null, String(v)), el("span", null, t)); cuenta.append(c); });
    }
    meet.hidden = !prox.meet_url;
    if (prox.meet_url) { meet.href = prox.meet_url; meet.className = actual ? "btn btn-accent" : "btn btn-line"; meet.textContent = actual ? "Entrar a Google Meet" : "Liga de Google Meet"; }
    pintarAgenda();
    pintarMeetHoy(prox, !!actual);
    $("#claseNota").textContent = prox.meet_url ? "Entra con tu cuenta de Google unos minutos antes. La clase se graba y la grabación aparece en Clases grabadas." : "Tu profesor publicará aquí la liga de Google Meet.";
  }

  // El día de clase, la liga de Meet también va en «Qué sigue», junto al caso.
  const diaMx = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: TZ });
  function pintarMeetHoy(prox, enVivo) {
    const b = $("#continuarMeet"); if (!b) return;
    const hoy = !!prox && !!prox.meet_url && diaMx(prox.inicio) === diaMx(Date.now());
    b.hidden = !hoy; if (!hoy) return;
    b.href = prox.meet_url;
    b.className = `btn ${enVivo ? "btn-accent" : "btn-line"} resume-btn`;
    b.textContent = enVivo ? "Entrar a Google Meet" : `Clase de hoy · ${new Date(prox.inicio).toLocaleTimeString("es-MX", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false })}`;
  }

  // Cómo se reparte una clase de 3 horas, con minutos por parte (se pinta una sola vez).
  function pintarAgenda() {
    const cont = $("#claseAgenda");
    if (!cont || cont.dataset.listo || !T.data || !T.data.clase_en_vivo) return;
    const k = T.data.clase_en_vivo; cont.dataset.listo = "1";
    cont.querySelector("summary").textContent = `Cómo se reparte la clase (${dur(k.duracion_min)})`;
    const ul = cont.querySelector("ul"); ul.replaceChildren();
    k.partes.forEach((p) => { const li = el("li"); li.append(el("span", null, p.titulo), el("b", null, `${p.min} min`)); ul.append(li); });
    cont.hidden = false;
  }

  // Archivo .ics con las clases que faltan: se abre en Google Calendar, Outlook o el calendario del teléfono.
  function calendario() {
    const z = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc = (t) => String(t || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const ev = C.lista.filter((k) => new Date(k.fin) > new Date()).map((k) => [
      "BEGIN:VEVENT", `UID:clase-${k.id}@${location.hostname || "agentic-data-scientist"}`, `DTSTAMP:${z(new Date().toISOString())}`, `DTSTART:${z(k.inicio)}`, `DTEND:${z(k.fin)}`,
      `SUMMARY:${esc(`Clase ${k.numero} · ${k.tema} · The Agentic Data Scientist`)}`,
      k.meet_url ? `LOCATION:${esc(k.meet_url)}` : "", `DESCRIPTION:${esc(`${k.caso ? `Caso ${k.caso}. ` : ""}${k.meet_url ? `Google Meet: ${k.meet_url}` : "La liga está en Mi avance."}`)}`,
      "END:VEVENT"].filter(Boolean).join("\r\n"));
    const texto = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Augmented Learning Labs//Clases//ES", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n") + "\r\n";
    const url = URL.createObjectURL(new Blob([texto], { type: "text/calendar" }));
    const a = el("a"); a.href = url; a.download = "clases-agentic-data-scientist.ics"; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  $("#claseIcs").addEventListener("click", calendario);

  // ---------- Filtros y orden de los casos ----------
  const V = { casos: [], porCaso: new Map(), vistas: new Map(), retros: [], abrir: null };
  function pintarEstadoRespuestas() {
    $("#respuestasError").hidden = V.retros !== null;
  }
  const cargarRespuestas = (uid) => TDD.todo(`/rest/v1/respuestas?select=caso,pregunta,texto,nivel,retro,modelo,creado&usuario=eq.${uid}&order=creado.desc,id.desc`);
  const LLAVE_FILTROS = "tdd-alumno-filtros";
  const MIN_FILTROS = 6; // con pocos casos, los filtros solo estorban
  const numCaso = (id) => String(id).split(".").map((n) => Number(n) || 0);
  const porId = (a, b) => { const x = numCaso(a.id), y = numCaso(b.id); return (x[0] - y[0]) || ((x[1] || 0) - (y[1] || 0)); };
  function infoCaso(c) {
    const s = Array.isArray(c.secciones) ? c.secciones : [], vis = V.vistas.get(c.id) || new Set();
    const vistas = s.filter((x) => vis.has(x)).length, done = !!(V.porCaso.get(c.id) || {}).completo;
    const lim = c.entrega_limite ? new Date(c.entrega_limite).getTime() : null;
    return { vistas, total: s.length, done, lim, avance: s.length ? vistas / s.length : 0 };
  }
  function llenarFiltros() {
    const cont = $("#casosFiltros"); cont.hidden = V.casos.length < MIN_FILTROS;
    let guardado = {}; try { guardado = JSON.parse(localStorage.getItem(LLAVE_FILTROS) || "{}"); } catch (_) {}
    const mods = [...new Set(V.casos.map((c) => c.modulo))].sort((a, b) => (a ?? 999) - (b ?? 999));
    const fm = $("#fModulo"); fm.replaceChildren(new Option("Todos", ""), ...mods.map((m) => new Option(m != null ? `Módulo ${m}` : "Sin módulo", String(m))));
    fm.value = mods.map(String).includes(guardado.modulo) ? guardado.modulo : "";
    if (guardado.estado != null) $("#fEstado").value = guardado.estado;
    if (guardado.orden) $("#fOrden").value = guardado.orden;
    if (!$("#fEstado").value && guardado.estado == null) $("#fEstado").value = "";
  }
  function pintarCasos() {
    if (V.casos.length < MIN_FILTROS) { $("#fModulo").value = ""; $("#fEstado").value = ""; $("#fOrden").value = "sugerido"; $("#fBuscar").value = ""; }
    const fm = $("#fModulo").value, fe = $("#fEstado").value, fo = $("#fOrden").value || "sugerido", q = $("#fBuscar").value.trim().toLowerCase();
    try { localStorage.setItem(LLAVE_FILTROS, JSON.stringify({ modulo: fm, estado: fe, orden: fo })); } catch (_) {}
    let lista = V.casos.map((c) => ({ c, i: infoCaso(c) })).filter(({ c, i }) => {
      if (fm && String(c.modulo) !== fm) return false;
      if (fe === "pendientes" && i.done) return false;
      if (fe === "curso" && (i.done || !i.vistas)) return false;
      if (fe === "nuevos" && (i.done || i.vistas)) return false;
      if (fe === "entregados" && !i.done) return false;
      if (q && !`caso ${c.id} ${c.titulo}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const fecha_ = (x) => (x.i.lim == null ? Infinity : x.i.lim);
    const grupo = (x) => (x.i.done ? 3 : x.i.vistas ? 0 : x.i.lim != null ? 1 : 2); // en curso, con fecha, sin fecha, entregados
    const orden = {
      sugerido: (a, b) => grupo(a) - grupo(b) || fecha_(a) - fecha_(b) || porId(a.c, b.c),
      fecha: (a, b) => fecha_(a) - fecha_(b) || porId(a.c, b.c),
      modulo: (a, b) => porId(a.c, b.c),
      avance: (a, b) => b.i.avance - a.i.avance || porId(a.c, b.c),
      clase: (a, b) => inicioClase(a.c) - inicioClase(b.c) || porId(a.c, b.c),
    }[fo] || ((a, b) => porId(a.c, b.c));
    lista.sort(orden);
    const cont = $("#casos"); cont.replaceChildren();
    let modulo = Symbol("ninguno");
    lista.forEach(({ c }) => {
      if (fo === "modulo" && !fm && c.modulo !== modulo) { modulo = c.modulo; cont.append(el("h3", "module-head", c.modulo != null ? `Módulo ${c.modulo}` : "Sin módulo")); }
      cont.append(tarjetaCaso(c, V.porCaso.get(c.id), V.vistas.get(c.id) || new Set(), V.retros === null ? null : V.retros.filter((r) => r.caso === c.id)));
    });
    $("#casosConteo").textContent = lista.length === V.casos.length ? `${V.casos.length} casos` : `${lista.length} de ${V.casos.length} casos`;
    if (!V.casos.length) cont.append(el("p", "notice", "Todavía no hay casos publicados para tu generación."));
    else if (!lista.length) cont.append(el("p", "notice", "Ningún caso coincide con el filtro."));
  }
  ["#fModulo", "#fEstado", "#fOrden", "#fBuscar"].forEach((s) => $(s).addEventListener("input", pintarCasos));

  // ---------- Mensajes con el profesor (esquema 0.8) ----------
  const M = { on: false, lista: [] };
  async function cargarMensajes() {
    try { M.lista = await api("/rest/v1/mensajes_curso?select=id,autor_nombre,de_alumno,tipo,caso,texto,creado,leido&order=id.asc&limit=1000"); M.on = true; }
    catch (_) { M.on = false; M.lista = []; }
  }
  const sinLeer = () => M.lista.filter((m) => !m.de_alumno && !m.leido);
  function pintarBuzon() {
    $("#buzonBtn").hidden = !M.on; $("#pmMensajes").hidden = !M.on;
    const n = sinLeer().length, c = $("#buzonCount");
    c.hidden = !n; c.textContent = String(n); $("#buzonBtn").classList.toggle("has-new", !!n);
    $("#buzonBtn").setAttribute("aria-label", n ? `Mensajes: ${n} sin leer` : "Mensajes con tu profesor");
    const tira = $("#avisoMensajes"); tira.hidden = !n || $("#vistaAvance").hidden; tira.replaceChildren();
    if (n) {
      const fb = sinLeer().filter((m) => m.tipo === "feedback").length;
      const t = el("span"); t.append(el("b", null, n === 1 ? "Tienes 1 mensaje nuevo" : `Tienes ${n} mensajes nuevos`),
        document.createTextNode(fb ? ` de tu profesor${fb === n ? " con comentarios sobre tus respuestas" : ", algunos sobre tus respuestas"}.` : " de tu profesor."));
      tira.append(t, el("span", null, "Leer →"));
    }
  }
  const temaDe = (caso) => { const c = V.casos.find((x) => x.id === caso); return c ? `Caso ${c.id}` : "General"; };
  function abrirMensajes(caso) {
    const sel = $("#mensajeTema"); sel.replaceChildren(new Option("Duda general del curso", ""));
    [...new Set(V.casos.map((c) => c.modulo))].sort((a, b) => (a ?? 999) - (b ?? 999)).forEach((m) => {
      const g = document.createElement("optgroup"); g.label = m != null ? `Módulo ${m}` : "Sin módulo";
      V.casos.filter((c) => c.modulo === m).sort(porId).forEach((c) => g.append(new Option(`Caso ${c.id} · ${c.titulo}`, c.id))); sel.append(g);
    });
    sel.value = caso || "";
    const nuevos = new Set(sinLeer().map((m) => m.id));
    pintarHilo(nuevos);
    const nota = $("#mensajeNota"); nota.className = "fine"; nota.textContent = "Lo leen tus profesores del curso. Te responden aquí mismo.";
    const d = $("#dlgMensajes"); if (!d.open) d.showModal();
    const lista = $("#mensajesLista"); lista.scrollTop = lista.scrollHeight;
    if (caso) $("#mensajeTexto").focus();
    if (nuevos.size) rpc("marcar_mensajes_leidos")
      .then(() => { const t = new Date().toISOString(); M.lista.forEach((m) => { if (nuevos.has(m.id)) m.leido = t; }); pintarBuzon(); }).catch(() => {});
  }
  function pintarHilo(nuevos = new Set()) {
    const ol = $("#mensajesLista"); ol.replaceChildren();
    M.lista.forEach((m) => {
      const li = el("li", `msg ${m.de_alumno ? "mine" : "theirs"}${m.tipo === "feedback" ? " fb" : ""}${nuevos.has(m.id) ? " nuevo" : ""}`), meta = el("div", "meta");
      meta.append(el("b", null, m.de_alumno ? "Tú" : m.autor_nombre), document.createTextNode(` · ${temaDe(m.caso)}${m.tipo === "feedback" ? " · comentario a tu respuesta" : ""} · ${fecha(m.creado)}`));
      li.append(meta, el("p", null, m.texto)); ol.append(li);
    });
    if (!M.lista.length) ol.append(el("li", "empty", "Aquí aparecen los comentarios de tu profesor sobre tus respuestas y sus respuestas a tus dudas. ¿Te atoraste en un caso? Escríbele abajo."));
  }
  $("#buzonBtn").addEventListener("click", () => abrirMensajes());
  $("#avisoMensajes").addEventListener("click", () => abrirMensajes());
  $("#mensajesCerrar").addEventListener("click", () => $("#dlgMensajes").close());
  $("#dlgMensajes").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $("#mensajeForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const b = $("#mensajeEnviar"), nota = $("#mensajeNota"), texto = $("#mensajeTexto").value.trim(); if (!texto) return;
    b.disabled = true; nota.className = "fine"; nota.textContent = "Enviando…";
    try {
      await rpc("alumno_enviar_mensaje", { p_texto: texto, p_caso: $("#mensajeTema").value || null });
      $("#mensajeTexto").value = ""; await cargarMensajes(); pintarHilo(); pintarBuzon();
      const lista = $("#mensajesLista"); lista.scrollTop = lista.scrollHeight;
      nota.className = "fine"; nota.textContent = "Enviado. Te avisamos aquí cuando te respondan.";
    } catch (e) {
      nota.className = "fine is-error"; nota.textContent = e.message && !/^HTTP/.test(e.message) ? e.message : "No se pudo enviar. Intenta de nuevo.";
    } finally { b.disabled = false; }
  });

  const BANDAS = { top5: "Top 5", top20: "Top 20 %", top50: "Top 50 %", en_camino: "En camino" };
  const ORDEN = ["en_camino", "top50", "top20", "top5"];
  const PARTES = [["secciones", "Secciones"], ["hipotesis", "Hipótesis"], ["retos", "Retos"], ["casos", "Casos completos"], ["puntualidad", "A tiempo"], ["respuestas", "Respuestas"], ["practica", "Práctica"]];
  const pct = (x) => (x == null ? "—" : `${Math.round(x * 100)} %`);

  function pintarMarcador(m) {
    const sec = $("#marcador");
    if (!m || !m.inscrito) { sec.hidden = true; return; }
    sec.hidden = false;
    $("#aliasInput").value = m.alias || "";
    // Top 5
    const top = $("#top5"); top.replaceChildren();
    (m.top5 || []).forEach((t) => {
      const li = el("li", t.soy_yo ? "me" : ""); const pts = el("span", "pts", String(t.bits)); pts.append(el("small", null, " bits"));
      li.value = t.posicion;
      li.append(el("span", "pos", String(t.posicion)), el("span", "who", t.alias || "Participante"), pts); top.append(li);
    });
    if (!(m.top5 || []).length) top.append(el("li", "empty", "Aún nadie suma bits. El primer reto acertado abre la tabla."));
    if (!m.participa) document.dispatchEvent(new CustomEvent("tdd:marcador", { detail: m }));
    const main = $("#marcador .board-main");
    sec.classList.toggle("solo", !m.participa);
    $("#marcador .board-side h3").textContent = m.participa ? "Top 5" : "Top 5 · así lo ve tu grupo";
    if (!m.participa) {  // cuenta docente: solo el Top 5
      main.hidden = true; $("#aliasForm").hidden = true; $("#aliasCaja").hidden = true; return;
    }
    main.hidden = false; $("#aliasForm").hidden = false; $("#aliasCaja").hidden = false;
    $("#aliasResumen").textContent = `Apareces como «${m.alias || "Participante"}»`;
    $("#bitsVal").textContent = String(m.bits);
    // Con 0 bits, una sola línea que dice cómo ganar el primero en vez del marcador completo.
    main.classList.toggle("cero", !m.bits);
    const badge = $("#bandaBadge"); badge.className = `band-badge b-${m.banda}`;
    badge.textContent = `${BANDAS[m.banda]} · lugar ${m.posicion} de ${m.participantes}`;
    const sig = $("#siguiente"); sig.replaceChildren();
    if (!m.bits) sig.append(document.createTextNode("Ganas tu primer bit al resolver una sección de tu caso. Cada reto que aciertas vale de 8 a 24 bits, y tus bits son tu calificación."));
    else if (!m.siguiente) sig.textContent = "Vas en primer lugar. Cada reto que aciertes amplía tu ventaja.";
    else if (m.siguiente.meta === "subir") sig.append(document.createTextNode("Te faltan "), el("b", null, `${m.siguiente.bits_faltantes} bits`), document.createTextNode(" para subir un lugar."));
    else sig.append(document.createTextNode("Te faltan "), el("b", null, `${m.siguiente.bits_faltantes} bits`), document.createTextNode(` para entrar al ${BANDAS[m.siguiente.meta]}.`));
    const nivel = ORDEN.indexOf(m.banda);
    document.querySelectorAll("#escalera li").forEach((li) => {
      const i = ORDEN.indexOf(li.dataset.b); li.className = i === nivel ? "here" : i < nivel ? "done" : "";
      if (i === nivel) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    // Mezcla de bits
    const d = m.desglose || {};
    // «Práctica» existe desde el esquema 0.15: con una base anterior no se muestra.
    const partes = PARTES.filter(([k]) => k !== "practica" || d.practica != null);
    const total = partes.reduce((s, [k]) => s + (d[k] || 0), 0);
    const mix = $("#mezcla"), ley = $("#leyenda"); mix.replaceChildren(); ley.replaceChildren();
    mix.setAttribute("aria-label", partes.map(([k, n]) => `${n}: ${d[k] || 0}`).join(", "));
    partes.forEach(([k, n]) => {
      const v = d[k] || 0; if (total && v) { const i = el("i", `k-${k}`); i.style.width = `${(v / total) * 100}%`; mix.append(i); }
      const li = el("li"); li.append(el("i", `k-${k}`), document.createTextNode(`${n} `), el("b", null, String(v))); ley.append(li);
    });
    // Comparación con el grupo
    const g = m.grupo || {}; const cmp = $("#comparar"); cmp.replaceChildren();
    const tuTasa = d.retos_intentados ? d.primer_intento / d.retos_intentados : null;
    const fila = (t, v, nota) => { const w = el("div"); const dd = el("dd", null, v); if (nota) dd.append(el("small", null, ` ${nota}`)); w.append(el("dt", null, t), dd); cmp.append(w); };
    fila("Mediana del grupo", `${g.mediana_bits ?? 0} bits`, `· tú ${m.bits}`);
    fila("Aciertos al primer intento", pct(tuTasa), `· grupo ${pct(g.tasa_primer_intento)}`);
    document.dispatchEvent(new CustomEvent("tdd:marcador", { detail: m }));
  }

  // Vacío = otra ciudad al azar (la base la elige sin repetir).
  $("#aliasOtra").addEventListener("click", () => { $("#aliasInput").value = ""; $("#aliasForm").requestSubmit(); });
  $("#aliasForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const nota = $("#aliasNota"), btn = $("#aliasGuardar"), otra = $("#aliasOtra"), input = $("#aliasInput");
    if (btn.disabled) return;
    btn.disabled = otra.disabled = input.disabled = true;
    try {
      const nuevo = await rpc("poner_alias", { nuevo: $("#aliasInput").value });
      nota.className = "fine is-ok"; nota.textContent = `Listo: en el Top 5 apareces como «${nuevo || "Participante"}».`;
      if (nuevo) $("#aliasInput").value = nuevo;
      const m = await rpc("mi_marcador").catch(() => null);
      if (m) pintarMarcador(m);
    } catch (e) {
      nota.className = "fine is-error"; nota.textContent = e.message && !/^HTTP/.test(e.message) ? e.message : "No pudimos guardar tu alias. Intenta de nuevo.";
    } finally { btn.disabled = otra.disabled = input.disabled = false; }
  });

  async function cargar() {
    soloVista("#cargando");
    const usuario = await api("/auth/v1/user");
    T.data = await tiemposListos;
    $("#session").hidden = false; pintarPerfil(usuario, null, false);
    const uid = encodeURIComponent(usuario.id);
    const [perfiles, casos, filas, eventos, ultimoEvento, rolBase, marcador, retros, entregas, clases, inscripcion] = await Promise.all([
      api(`/rest/v1/perfiles?select=alumno_id,nombre,grupo&id=eq.${uid}`),
      // cuaderno_url existe desde el esquema 0.8; en bases anteriores se piden sin él.
      api("/rest/v1/casos?select=id,modulo,titulo,secciones,entrega_limite,cuaderno_url&order=modulo.asc,id.asc")
        .catch(() => api("/rest/v1/casos?select=id,modulo,titulo,secciones,entrega_limite&order=modulo.asc,id.asc")),
      api("/rest/v1/vista_avance?select=usuario,alumno_id,nombre,grupo,caso,secciones_vistas,completo,ultimo_evento,entregado"),
      api(`/rest/v1/eventos?select=caso,seccion,tipo&usuario=eq.${uid}&tipo=eq.seccion&limit=5000`),
      // Último punto de control: el evento más reciente del alumno (hora del servidor).
      api(`/rest/v1/eventos?select=caso,seccion,tipo,creado&usuario=eq.${uid}&order=creado.desc,id.desc&limit=1`).catch(() => []),
      // Rol: mi_rol (0.7) o, en bases anteriores, es_docente.
      rpc("mi_rol").catch(() => rpc("es_docente").catch(() => false)),
      // Si la base aún no tiene el esquema 0.5, el marcador simplemente no aparece.
      rpc("mi_marcador").catch(() => null),
      // Sus respuestas con su calificación (si ya la tiene), la más reciente primero.
      cargarRespuestas(uid).catch(() => null),
      // Fechas límite por grupo (0.7); si su grupo no tiene, cuenta la general del caso.
      api("/rest/v1/entregas_grupo?select=grupo,caso,limite").catch(() => []),
      // Clases en vivo y grabaciones de su grupo (0.10); en bases anteriores la sección no aparece.
      rpc("mis_clases").catch(() => []),
      // Inscripción y pagos (0.12): estado de sus cuotas; en bases anteriores no aparece nada.
      rpc("mi_inscripcion").catch(() => null),
    ]);
    const docente = rolBase && typeof rolBase === "object" ? (rolBase.admin || rolBase.docente ? rolBase : false) : rolBase === true;
    const perfil = perfiles[0] || null;
    if (perfil && perfil.grupo) {
      const propias = new Map(entregas.filter((e) => e.grupo === perfil.grupo).map((e) => [e.caso, e.limite]));
      casos.forEach((c) => { if (propias.has(c.id)) c.entrega_limite = propias.get(c.id); });
    }
    pintarPerfil(usuario, perfil, docente);
    if (!perfil && !docente) {
      soloVista(null);
      aviso(`Entraste como ${usuario.email}, pero ese correo no está inscrito en una generación. Si ya te inscribiste con otro Gmail, sal y entra con ese. Si crees que es un error, escríbenos a`, true, CONTACTO);
      return;
    }
    soloVista("#vistaAvance"); $("#ayuda").hidden = false;
    document.querySelectorAll("#ayuda .solo-colab").forEach((li) => { li.hidden = !colabYa(clases); });
    // Práctica tipo Duolingo (0.15): racha, bits de la semana y repasos. En bases anteriores la tarjeta no aparece.
    rpc("mi_practica").then((p) => {
      if (!p || (!p.disponibles && !p.repasos)) return; // sin micro-casos abiertos no hay nada que practicar
      $("#practica").hidden = false;
      if (p.repasos) { $("#practicaKicker").textContent = "Práctica · tienes repaso"; $("#practicaTitulo").textContent = `${p.repasos} micro-caso${p.repasos === 1 ? "" : "s"} por repasar`; }
      else if (p.racha) $("#practicaKicker").textContent = `Práctica · racha de ${p.racha} día${p.racha === 1 ? "" : "s"}`;
      $("#practicaNota").textContent = `${p.bits_semana} de ${p.tope_semana} bits esta semana · ${p.disponibles ? `${p.disponibles} micro-casos abiertos` : "se abren al terminar tu primera clase"}.`;
      if (p.hoy >= 5) $("#practicaBtn").textContent = "Practicar otra vez";
    }).catch(() => {});
    // Mensajes: solo para alumnos inscritos (las cuentas del equipo responden desde su panel).
    if (perfil && !docente) await cargarMensajes(); else M.on = false;
    pintarClases(clases);
    pintarLecciones(clases);
    pintarPago(inscripcion);
    pintarAccesoColab(usuario, perfil, docente, clases);
    pintarAvance({ usuario, perfil, casos, filas, eventos, retros });
    $("#respuestasReintentar").onclick = async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        V.retros = await cargarRespuestas(uid).catch(() => null);
        V.abrir = (V.retros || []).find((r) => r.modelo) || null;
        pintarEstadoRespuestas(); pintarCasos();
      } finally { btn.disabled = false; }
    };
    pintarContinuar(casos, (ultimoEvento || [])[0] || null);
    pintarBuzon();
    pintarMarcador(marcador);
    // Las pestañas «Mi CV» (alumno-cv.js), «Store» y «Clases grabadas» (alumno-store.js) se arman con los mismos datos.
    if (perfil) document.dispatchEvent(new CustomEvent("tdd:datos", { detail: { usuario, perfil, casos, filas, marcador, clases, docente } }));
    // La cuenta docente tiene su propio panel (docente.html); aquí solo el acceso.
    $("#vistaDocente").hidden = !docente;
  }

  // ---------- Qué sigue ----------
  // Usa el último evento guardado en la base: si ese caso sigue abierto, regresa ahí y nombra la siguiente sección;
  // si ya lo entregó (o no hay registros), propone el primer caso sin terminar, en el orden de las clases.
  function pintarContinuar(casos, ultimo) {
    const caja = $("#continuar"); if (!caja || !casos.length) return;
    const terminado = (c) => !!V.porCaso.get(c.id)?.completo;
    const vistasDe = (c) => V.vistas.get(c.id) || new Set();
    let caso = ultimo && casos.find((c) => c.id === ultimo.caso && !terminado(c));
    const retoma = !!caso;
    if (!caso) caso = casos.slice().sort((a, b) => inicioClase(a) - inicioClase(b)).find((c) => !terminado(c));
    const btn = $("#continuarBtn");
    if (!caso) {
      $("#continuarKicker").textContent = "Casos al día";
      $("#continuarTitulo").textContent = "Entregaste todos los casos publicados";
      $("#continuarNota").textContent = "Cuando tu profesor publique el siguiente, aparecerá aquí.";
      btn.hidden = true; caja.hidden = false; return;
    }
    const secciones = Array.isArray(caso.secciones) ? caso.secciones : [];
    const vistas = vistasDe(caso);
    const sigue = secciones.find((s) => !vistas.has(s));
    $("#continuarKicker").textContent = retoma ? "Qué sigue · donde te quedaste" : "Qué sigue";
    $("#continuarTitulo").textContent = `Caso ${caso.id} · ${caso.titulo}`;
    const partes = [`${vistas.size} de ${secciones.length} secciones`];
    if (sigue) partes.push(`sigue: ${etiqueta(sigue)}`);
    if (retoma && ultimo.creado) partes.push(`último registro ${relativo(ultimo.creado)}`);
    $("#continuarNota").textContent = partes.join(" · ");
    // Sin avance, el caso empieza por su intro; con avance, se continúa donde se resuelve (página o Colab).
    const pagina = EN_PAGINA[caso.id];
    const enlace = pagina || caso.cuaderno_url || CUADERNOS[caso.id];
    if (!vistas.size && INTROS[caso.id]) { btn.href = INTROS[caso.id]; btn.removeAttribute("target"); btn.textContent = "Empezar el caso"; btn.hidden = false; }
    else if (pagina) { btn.href = pagina; btn.removeAttribute("target"); btn.textContent = "Continuar el caso"; btn.hidden = false; }
    else if (enlace) { btn.href = enlace; btn.target = "_blank"; btn.textContent = vistas.size ? "Continuar el caso" : "Empezar el caso"; btn.hidden = false; }
    else btn.hidden = true;
    caja.hidden = false;
  }

  // ---------- Inscripción y pagos (0.12) ----------
  const pesos = (n) => "$" + Math.round(n || 0).toLocaleString("en-US");
  const plazo = (iso) => new Date(iso).toLocaleString("es-MX", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false });
  const diaCuota = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "long" });
  function pintarPago(i) {
    let box = $("#pago");
    if (!box) { box = el("section", "pay"); box.id = "pago"; box.setAttribute("aria-live", "polite"); }
    box.hidden = true; box.className = "pay"; box.replaceChildren(); $("#pagoPlegado").hidden = true;
    if (!i || !i.estado || i.plan === "manual") return;
    const texto = el("div"), acciones = [];
    const pagar = () => { if (!i.url_pago) return; const a = el("a", "btn btn-accent", "Pagar ahora"); a.href = i.url_pago; a.target = "_blank"; a.rel = "noopener"; acciones.push(a); };
    if (i.bloqueo === "pago_pendiente") {
      box.classList.add("crit");
      texto.append(el("b", null, `Tu acceso está en pausa: falta ${i.por_pagar ? i.por_pagar.toLowerCase() : "un pago"}`),
        el("span", null, "Venció el plazo para pagar. Mientras tanto no ves la liga de las clases, las grabaciones ni los niveles de pago; tu avance en Colab sigue guardándose. Al pagar, todo vuelve en unos minutos."));
      pagar();
    } else if (i.bloqueo) {
      box.classList.add("crit");
      texto.append(el("b", null, "Tu inscripción ya no está activa"), el("span", null, `${i.bloqueo === "reembolsado" ? "Tu pago se reembolsó." : "Tus pagos se cancelaron."} Si es un error, escríbenos a ${CONTACTO}.`));
    } else if (i.estado === "atrasado") {
      box.classList.add("warn");
      // Sin plazo todavía: Stripe sigue reintentando. Con plazo: Stripe ya no reintenta y corre el plazo final de 2 días.
      texto.append(el("b", null, `No pudimos cobrar ${i.por_pagar ? i.por_pagar.toLowerCase() : "tu pago"}`),
        el("span", null, i.vence_gracia
          ? `Stripe ya no volverá a intentar el cobro. Tienes hasta el ${plazo(i.vence_gracia)} (Ciudad de México) para pagar; después se pausa tu acceso a las clases y grabaciones hasta que se regularice.`
          : "Stripe volverá a intentar el cobro en los próximos días y conservas tu acceso. Si después del último intento no pasa, te avisaremos con 2 días para pagar antes de pausar tu acceso. Si se resuelve, este aviso desaparece."));
      pagar();
    } else if (i.plan === "cuotas" && i.estado === "al_corriente") {
      const fechas = (i.fechas_cuotas || []).slice(i.cuotas_pagadas || 0);
      texto.append(el("b", null, `Pagos: ${i.cuotas_pagadas || 0} de ${i.cuotas_total} · al corriente`),
        el("span", null, fechas.length ? `Próximo cobro a tu tarjeta: ${diaCuota(fechas[0])} (${pesos(i.monto_total / i.cuotas_total)} MXN).` : "Sin cobros pendientes."));
    } else if (!i.codigo) return; // pagado de contado o liquidado y sin código: nada que avisar
    if (i.codigo && !i.bloqueo) {
      texto.append(el("b", null, `Tu código de recomendación: ${i.codigo}`),
        el("span", null, "Quien se inscriba con él tiene 10 % de descuento, y tú recibes 10 % del precio de vuelta por cada persona (hasta 30 %)."));
    }
    box.append(texto, ...acciones); box.hidden = false;
    // Arriba solo si hay algo que hacer (cobro fallido o acceso en pausa); al corriente baja plegado con el código.
    const urge = box.classList.contains("crit") || box.classList.contains("warn");
    if (urge) $("#pagoArriba").append(box);
    else { $("#pagoPlegado").append(box); $("#pagoPlegado").hidden = false; }
  }

  // ---------- Acceso a Colab: el alumno genera su TDD_CLAVE (Edge Function tdd-inscripcion) ----------
  // Las clases 1 a 4 se resuelven en la página: Colab entra en la clase 5. La sección aparece una semana antes de la
  // clase 5 de su grupo (o desde ya si el grupo no tiene calendario cargado).
  const COLAB_DESDE_CLASE = 5;
  function colabYa(clases) {
    const lista = Array.isArray(clases) ? clases : [];
    if (!lista.length) return true;
    const c5 = lista.find((k) => Number(k.numero) === COLAB_DESDE_CLASE);
    return !!c5 && new Date(c5.inicio).getTime() - Date.now() <= 7 * 24 * 3600 * 1000;
  }
  function colabUrge(clases) {
    const c5 = (Array.isArray(clases) ? clases : []).find((k) => Number(k.numero) === COLAB_DESDE_CLASE);
    if (!c5) return false;
    const ahora = Date.now();
    return new Date(c5.inicio).getTime() - ahora <= 7 * 24 * 3600 * 1000 && ahora < new Date(c5.fin).getTime();
  }
  function pintarAccesoColab(usuario, perfil, docente, clases) {
    const sec = $("#acceso-colab");
    sec.hidden = !(perfil && !docente && colabYa(clases));
    if (sec.hidden) return;
    const urge = colabUrge(clases);
    sec.open = urge;
    if (urge) $("#clases").after(sec); else $("#pagoPlegado").before(sec);
    const correo = (usuario.email || "").toLowerCase();
    const tddId = correo.endsWith("@alumnos.taqueriadedatos.mx") ? perfil.alumno_id : correo;
    $("#miTddId").textContent = tddId;
    const copiar = async (v, b) => { try { await navigator.clipboard.writeText(v); b.textContent = "Copiado"; setTimeout(() => { b.textContent = "Copiar"; }, 1500); } catch (_) { b.textContent = "Cópialo a mano"; } };
    $("#copiarId").onclick = (e) => copiar(tddId, e.currentTarget);
    $("#generarClave").onclick = async (e) => {
      const b = e.currentTarget, nota = $("#claveNota");
      if ($("#copiarClave").hidden === false && !confirm("¿Generar otra clave? La anterior deja de funcionar en Colab.")) return;
      b.disabled = true; nota.textContent = "Generando…";
      try {
        const r = await TDD.funcion("tdd-inscripcion", { accion: "mi_clave" });
        $("#miTddId").textContent = r.TDD_ID; $("#miClave").textContent = r.TDD_CLAVE;
        const c = $("#copiarClave"); c.hidden = false; c.onclick = (ev) => copiar(r.TDD_CLAVE, ev.currentTarget);
        nota.textContent = "Cópiala ahora y guárdala en los Secretos de Colab como TDD_CLAVE: no se vuelve a mostrar. Si la pierdes, genera otra.";
        b.textContent = "Generar otra";
      } catch (err) {
        nota.textContent = `No pudimos generar tu clave: ${err.message}. Intenta de nuevo o escríbenos a ${CONTACTO}.`;
      } finally { b.disabled = false; }
    };
  }

  function ejemplo() {
    const caso = { id: "1.1", modulo: 1, titulo: "¿Dónde conviene blindar los aviones?", secciones: ["preparacion", "apuesta", "registro", "asistente", "faltantes", "verificacion", "firma", "revelacion", "laboratorio", "cierre"], entrega_limite: null };
    const card = tarjetaCaso(caso, null, new Set(caso.secciones.slice(0, 6)));
    card.querySelector(".case-foot").replaceChildren(el("span", "due", "Entrega: la fija tu profesor"), el("span", "btn btn-line", "Continuar el caso"));
    $("#ejemplo").append(card);
  }

  // ---------- Arranque ----------
  $("#entrar").addEventListener("click", TDD.entrar);
  $("#salir").addEventListener("click", () => salir("local"));
  $("#salirTodo").addEventListener("click", () => salir("global"));
  ejemplo();
  const retorno = TDD.tomarRetorno();
  mostrarEntrar();
  if (retorno.error) {
    const sinRegistro = /sign ?ups? not allowed|signup/i.test(retorno.error);
    aviso(sinRegistro ? "Ese correo de Google no está inscrito en una generación. Entra con el Gmail que diste al inscribirte o escríbenos a" : "No pudimos completar el inicio de sesión. Intenta de nuevo; si el problema sigue, escríbenos a", true, CONTACTO);
  }
  if (TDD.iniciar()) {
    cargar().catch((e) => {
      if (e.message === "sesion") { TDD.olvidar(); mostrarEntrar(); aviso("Tu sesión expiró. Vuelve a entrar con Google.", false); return; }
      soloVista(null); $("#session").hidden = false;
      aviso("No pudimos cargar tu avance. Revisa tu conexión y recarga la página. Si sigue fallando, escríbenos a", true, CONTACTO);
    });
  }
})();
