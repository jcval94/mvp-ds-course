"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const set = (id, value) => { $(id).textContent = value; };
  // La galería muestra solo «Gira el universo» (ejes/), incrustada al final de la página.
  // Las demás piezas del catálogo se conservan en el repo, pero no se listan aquí.
  const FEATURED = {id: "ross-pca-12", renderer: "pca-axes-v1", page: "ejes/"};
  function eligible(e) {
    return e && e.id === FEATURED.id && e.renderer === FEATURED.renderer && /^data\/[a-z0-9-]+\.json$/.test(e.data) &&
      e.kind === "episode" && e.approval?.status === "PUBLICATION_APPROVED" &&
      e.approval?.data_sha256 === e.sha256 && e.approval?.research_commit === e.source?.revision &&
      /^\d{4}-\d{2}-\d{2}$/.test(e.approval?.date || "") && e.approval?.evidence;
  }
  async function start() {
    try {
      const response = await fetch("catalog.json");
      if (!response.ok) throw new Error("No se pudo leer el catálogo");
      const manifest = await response.json();
      if (manifest.version !== 1 || !Array.isArray(manifest.entries)) throw new Error("Catálogo inválido");
      const entry = manifest.entries.find(eligible);
      if (!entry) { set("status", "Todavía no hay visualizaciones disponibles."); return; }
      set("embed-episode", entry.episode);
      set("embed-title", entry.title);
      set("embed-question", entry.question);
      set("embed-concept", entry.concept);
      set("embed-limits", entry.limits);
      $("embed-open").href = FEATURED.page;
      $("embed-frame").src = FEATURED.page + "?embebido=1";
      $("embed").hidden = false;
      $("status").hidden = true;
    } catch (_) {
      set("status", "No se pudo abrir el catálogo. Recarga la página para reintentar.");
    }
  }
  start();
})();
