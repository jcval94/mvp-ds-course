// Un caso a la vez en las lecciones del formato nuevo (lo agrega scripts/build_pages.py).
// Se apoya en el separador de casos de cada lección (nav.casos-nav, article.concepto y
// aside.caso-cierre). Muestra solo el caso elegido; los enlaces #caso-… y #… lo cambian.
// Si algo falta, no hace nada y la lección se ve completa como antes.
(function () {
  const arts = Array.prototype.slice.call(document.querySelectorAll("article.concepto"));
  const nav = document.querySelector(".casos-nav");
  if (arts.length < 2 || !nav) return;
  const links = Array.prototype.slice.call(nav.querySelectorAll("ol a"));
  const lbl = nav.querySelector(".lbl");
  const tit = nav.querySelector(".tit");
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cierreDe = (art) => {
    const sig = art.nextElementSibling;
    return sig && sig.classList.contains("caso-cierre") ? sig : null;
  };
  const indiceDe = (hash) => {
    const id = decodeURIComponent((hash || "").replace(/^#/, "")).replace(/^caso-/, "");
    if (!id) return -1;
    return arts.findIndex((art) => art.id === id || art.contains(document.getElementById(hash.slice(1))));
  };
  let actual = -1;
  const pintar = () => {
    links.forEach((a, i) => {
      a.classList.toggle("actual", i === actual);
      if (i === actual) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
    });
    if (lbl) lbl.textContent = "CASO " + (actual + 1) + "/" + arts.length;
    if (tit) {
      const h = arts[actual].querySelector(".caso-portada h2, .c-head h2");
      tit.textContent = h ? h.textContent.trim() : "";
    }
  };
  const mostrar = (i, desplazar) => {
    if (i < 0 || i >= arts.length) return;
    actual = i;
    arts.forEach((art, k) => {
      art.classList.toggle("caso-activo", k === i);
      const c = cierreDe(art);
      if (c) c.classList.toggle("caso-activo", k === i);
    });
    pintar();
    if (desplazar) {
      const destino = arts[i].querySelector(".caso-portada") || arts[i];
      const tope = destino.getBoundingClientRect().top + scrollY - nav.getBoundingClientRect().bottom - 12;
      scrollTo({ top: Math.max(0, tope), behavior: reducir ? "auto" : "smooth" });
    }
  };
  document.body.classList.add("un-caso");
  const inicial = indiceDe(location.hash);
  mostrar(inicial >= 0 ? inicial : 0, inicial >= 0);
  addEventListener("hashchange", () => {
    const i = indiceDe(location.hash);
    if (i >= 0) mostrar(i, true);
  });
  // El indicador original mide posiciones al desplazar y al cambiar el tamaño de la ventana; con un solo
  // caso visible lo dejamos fijo en el actual (antes saltaba a «CASO 4/4» al girar el teléfono).
  let pend = false;
  const repintar = () => {
    if (pend) return;
    pend = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { pend = false; pintar(); }));
  };
  addEventListener("scroll", repintar, { passive: true });
  addEventListener("resize", repintar);
  addEventListener("orientationchange", repintar);
})();
