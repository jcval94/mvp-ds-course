// Beca: renglón discreto y ventana emergente con la solicitud (portada y beca.html).
// · Un enlace con data-beca abre la ventana sin salir de la página; sin JavaScript lleva a beca.html.
// · Un elemento con data-beca-renglon cambia a «se agotaron» cuando la base dice que las solicitudes cerraron
//   (30 solicitudes o una semana antes del inicio, ver estado_becas() en el esquema 0.18 del backend).
// · Al enviar, la Edge Function tdd-inscripcion (acción solicitar_beca, 0.4.0) guarda la solicitud y manda dos correos:
//   la confirmación a la persona y el aviso a administración. Si la función es anterior, se guarda directo en la base
//   sin correo; si la base tampoco la tiene, se ofrece mandarla por correo.
// Necesita sesion.js antes. Colores desde design/tokens (estilos en styles.css, .beca-*).
(function () {
  const CORREO = "augmentedlearninglabs@gmail.com";
  const $ = (s, r = document) => r.querySelector(s);
  const hayTDD = () => !!(window.TDD && TDD.activo);
  let estado = null;       // respuesta de estado_becas(); null si no se pudo leer (se deja pedir y la base decide)
  let dialogo = null;

  function origen() {
    let o = {}; try { o = JSON.parse(sessionStorage.getItem("tdd-origen") || "{}") || {}; } catch (_) { o = {}; }
    new URLSearchParams(location.search).forEach((v, k) => { if (/^(utm_(source|medium|campaign|content|term)|ref)$/.test(k) && v) o[k] = v.slice(0, 100); });
    return o;
  }
  const grupoPedido = () => (new URLSearchParams(location.search).get("grupo") || "").trim().slice(0, 40) || null;

  const AVISO = {
    cupo: "Ya recibimos 30 solicitudes para esta generación, así que cerramos la convocatoria.",
    fecha: "Cerramos las solicitudes una semana antes del inicio de clases para revisarlas todas.",
    sin_grupo: "Por ahora no hay una generación abierta para pedir beca.",
  };
  const cerrada = () => !!(estado && estado.abierta === false);

  // ---------- ventana ----------
  function crear() {
    if (dialogo) return dialogo;
    dialogo = document.createElement("dialog");
    dialogo.className = "beca-dialogo";
    dialogo.setAttribute("aria-labelledby", "becaTitulo");
    dialogo.addEventListener("click", (e) => { if (e.target === dialogo || e.target.closest("[data-beca-cerrar]")) dialogo.close(); });
    document.body.append(dialogo);
    return dialogo;
  }
  function mostrar(html) {
    const d = crear();
    d.innerHTML = `<div class="beca-caja">${html}</div>`;
    if (!d.open) { try { d.showModal(); } catch (_) { d.setAttribute("open", ""); } }
    const f = d.querySelector("input, textarea, button.btn-accent, button"); if (f) f.focus();
    return d;
  }
  function avisoCerrada(motivo) {
    mostrar(`<h2 id="becaTitulo">Las becas de esta generación se agotaron</h2>
      <p class="beca-aviso">${AVISO[motivo] || AVISO.cupo}</p>
      <p>Si quieres tomar el curso, todavía puedes inscribirte.</p>
      <div class="beca-acciones"><button type="button" class="btn btn-ghost" data-beca-cerrar>Cerrar</button><a class="btn btn-accent" href="inscripcion.html">Ver cómo inscribirme</a></div>`);
  }
  function confirmacion(correo, conCorreo, yaEstaba) {
    const d = mostrar(`<p class="beca-ok" aria-hidden="true">✓</p>
      <h2 id="becaTitulo">${yaEstaba ? "Ya teníamos tu solicitud" : "Recibimos tu solicitud"}</h2>
      <p class="beca-texto"></p>
      <div class="beca-acciones"><button type="button" class="btn btn-accent" data-beca-cerrar>Listo</button></div>`);
    const p = $(".beca-texto", d), b = document.createElement("b"); b.textContent = correo;
    if (yaEstaba) p.append("Te escribimos a ", b, " cuando la revisemos.");
    else if (conCorreo) p.append("Te mandamos una confirmación a ", b, ". Revisamos todas las solicitudes y te escribimos antes del inicio de clases.");
    else p.append("Revisamos todas las solicitudes y te escribimos a ", b, " antes del inicio de clases.");
  }
  function formulario() {
    const d = mostrar(`<h2 id="becaTitulo">Solicita una beca</h2>
      <p>Damos hasta 3 becas por generación para tomar las clases en vivo sin pagar. Cuéntanos tu caso y muéstranos por qué mereces un lugar.</p>
      <form class="beca-form" novalidate>
        <label class="beca-campo"><span>Nombre completo</span><input name="nombre" autocomplete="name" required maxlength="80"></label>
        <label class="beca-campo"><span>Tu Gmail</span><input name="correo" type="email" autocomplete="email" required maxlength="160" placeholder="nombre@gmail.com">
          <small>Te respondemos a este correo. Si obtienes la beca, con él entras a Mi avance.</small></label>
        <label class="beca-campo"><span>Tu caso</span><textarea name="historia" rows="5" required minlength="80" maxlength="4000"
          placeholder="Quién eres, qué quieres lograr con los datos y por qué hoy no puedes pagar el curso."></textarea>
          <small>Escribe al menos 80 caracteres.</small></label>
        <label class="beca-campo"><span>Tu evidencia</span><textarea name="evidencia" rows="2" required maxlength="1000" placeholder="https://…"></textarea>
          <small>Enlaces a lo que respalde tu caso (un proyecto, tu GitHub o LinkedIn, una carpeta de Drive compartida) o descríbelo. Sin archivos.</small></label>
        <label class="beca-acepto"><input type="checkbox" name="acepto" required><span>Tengo 18 años o más y acepto el <a href="aviso-privacidad.html" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
        <p class="beca-msg" role="status"></p>
        <div class="beca-acciones"><button type="button" class="btn btn-ghost" data-beca-cerrar>Cancelar</button><button type="submit" class="btn btn-accent">Enviar mi solicitud</button></div>
      </form>`);
    $("form", d).addEventListener("submit", (ev) => { ev.preventDefault(); enviarDesde(ev.target); });
  }

  // ---------- envío ----------
  function datosDe(f, msg) {
    const d = { nombre: f.nombre.value.trim().replace(/\s+/g, " "), correo: f.correo.value.trim().toLowerCase(),
                historia: f.historia.value.trim(), evidencia: f.evidencia.value.trim() };
    msg.className = "beca-msg err";
    if (d.nombre.length < 2) { msg.textContent = "Escribe tu nombre completo."; f.nombre.focus(); return null; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo)) { msg.textContent = "Escribe un correo válido."; f.correo.focus(); return null; }
    if (d.historia.length < 80) { msg.textContent = "Cuéntanos tu caso con un poco más de detalle (al menos 80 caracteres)."; f.historia.focus(); return null; }
    if (d.evidencia.length < 8) { msg.textContent = "Comparte un enlace o describe tu evidencia."; f.evidencia.focus(); return null; }
    if (!f.acepto.checked) { msg.textContent = "Para enviar, confirma que tienes 18 años o más y aceptas el aviso de privacidad."; f.acepto.focus(); return null; }
    return d;
  }
  function porCorreo(msg, d) {
    const cuerpo = `Nombre: ${d.nombre}\nCorreo: ${d.correo}\n\nMi caso:\n${d.historia}\n\nMi evidencia:\n${d.evidencia}`.slice(0, 1800);
    const a = document.createElement("a");
    a.href = `mailto:${CORREO}?subject=${encodeURIComponent("Solicitud de beca")}&body=${encodeURIComponent(cuerpo)}`;
    a.textContent = "mándala por correo";
    msg.className = "beca-msg err";
    msg.replaceChildren("No pudimos guardar tu solicitud en este momento. Puedes ", a, ` (a ${CORREO}) y la revisamos igual.`);
  }
  // Devuelve {resultado, correo} o {cerrada, motivo}; lanza si no se pudo guardar.
  async function enviar(d) {
    const grupo = grupoPedido();
    try {
      const r = await TDD.funcionPublica("tdd-inscripcion", { accion: "solicitar_beca", ...d, acepto: true, grupo, origen: origen() });
      if (r && (r.cerrada || r.resultado)) return r;
    } catch (e) {
      // Función anterior a 0.4.0 («Acción desconocida») o sin desplegar: se guarda directo en la base, sin correo.
      if (!(e.status === 400 && /desconocida/i.test(e.message)) && e.status !== 404 && e.status) throw e;
    }
    try {
      const r = await TDD.rpcPublico("solicitar_beca", { p_nombre: d.nombre, p_correo: d.correo, p_historia: d.historia, p_evidencia: d.evidencia, p_grupo: grupo, p_origen: origen() });
      return { resultado: r, correo: false };
    } catch (e) {
      if (e.hint && /^becas_/.test(e.hint)) return { cerrada: true, motivo: e.hint.slice(6) };
      throw e;
    }
  }
  async function enviarDesde(f) {
    const msg = $(".beca-msg", f), b = $("button[type=submit]", f);
    const d = datosDe(f, msg); if (!d) return;
    if (!hayTDD()) return porCorreo(msg, d);
    b.disabled = true; msg.className = "beca-msg"; msg.textContent = "Enviando tu solicitud…";
    try {
      const r = await enviar(d);
      if (r.cerrada) { estado = { abierta: false, motivo: r.motivo }; pintarRenglones(); return avisoCerrada(r.motivo); }
      confirmacion(d.correo, !!r.correo, r.resultado === "ya_estaba");
      f.reset();
    } catch (e) {
      b.disabled = false;
      if (e.status === 404 || e.code === "PGRST202" || !e.status) return porCorreo(msg, d);
      msg.className = "beca-msg err"; msg.textContent = `No pudimos enviar tu solicitud: ${e.message}.`;
    }
  }

  // ---------- renglón y enlaces ----------
  function pintarRenglones() {
    if (!cerrada()) return;
    document.querySelectorAll("[data-beca-renglon]").forEach((el) => {
      el.textContent = estado.motivo === "fecha" ? "Las solicitudes de beca de esta generación ya cerraron."
        : estado.motivo === "sin_grupo" ? "Por ahora no hay una generación abierta para pedir beca." : "Las becas de esta generación se agotaron.";
    });
  }
  function abrir() { if (cerrada()) avisoCerrada(estado.motivo); else formulario(); }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-beca]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || typeof HTMLDialogElement !== "function") return;
    e.preventDefault(); abrir();
  });
  async function leerEstado() {
    if (!hayTDD()) return;
    const g = grupoPedido();
    try { estado = await TDD.rpcPublico("estado_becas", g ? { p_grupo: g } : {}); } catch (_) { estado = null; }   // base sin 0.18: se deja pedir
    pintarRenglones();
    document.dispatchEvent(new CustomEvent("tdd-beca-estado", { detail: estado }));
  }
  leerEstado();
  window.TDDBeca = { abrir, enviar, confirmacion, avisoCerrada, estado: () => estado };
})();
