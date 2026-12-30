"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const ns = "http://www.w3.org/2000/svg";
  const fmt = n => n.toLocaleString("es-MX", {maximumFractionDigits: 2});
  const set = (id, value) => { $(id).textContent = value; };
  const svg = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  let points = [], angle = 0, best = 0, total = 0, radius = 1, cov = [];
  let entryIndex = 0, loadToken = 0;
  // Vista previa estática de cada visualización (capturas de la página publicada, en previews/).
  const PREVIEWS = {"pca-cinema-v1":"previews/cinema.webp","pca-axes-v1":"previews/ejes.webp","pca-rotation-v1":"previews/demo.webp"};
  function eligible(e) {
    return e && ["pca-rotation-v1","pca-cinema-v1","pca-axes-v1"].includes(e.renderer) && /^data\/[a-z0-9-]+\.json$/.test(e.data) &&
      (e.kind === "synthetic" && e.approval === null ||
       e.kind === "episode" && e.approval?.status === "PUBLICATION_APPROVED" &&
       e.approval?.data_sha256 === e.sha256 && e.approval?.research_commit === e.source?.revision &&
       /^\d{4}-\d{2}-\d{2}$/.test(e.approval?.date || "") && e.approval?.evidence);
  }
  async function readJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("No se pudo leer el archivo");
    return response.json();
  }
  function project(p, a = angle) {
    const radians = a * Math.PI / 180;
    return p.cx * Math.cos(radians) + p.cy * Math.sin(radians);
  }
  function variance(a) {
    const radians = a * Math.PI / 180;
    const c = Math.cos(radians), s = Math.sin(radians);
    return 100 * (cov[0]*c*c + 2*cov[1]*s*c + cov[2]*s*s) / total;
  }
  function init(data) {
    if (!Array.isArray(data.points) || data.points.length < 3 ||
        data.points.some(p => typeof p.id !== "string" || typeof p.label !== "string" ||
        !Number.isFinite(p.x) || !Number.isFinite(p.y))) throw new Error("Puntos inválidos");
    const n = data.points.length;
    const mx = data.points.reduce((s,p)=>s+p.x,0)/n, my = data.points.reduce((s,p)=>s+p.y,0)/n;
    points = data.points.map(p=>({...p,cx:p.x-mx,cy:p.y-my}));
    cov = [
      points.reduce((s,p)=>s+p.cx*p.cx,0)/n,
      points.reduce((s,p)=>s+p.cx*p.cy,0)/n,
      points.reduce((s,p)=>s+p.cy*p.cy,0)/n
    ];
    total = cov[0]+cov[2];
    if (!(total > 0) || !Number.isFinite(total)) throw new Error("Sin variación");
    best = ((Math.atan2(2*cov[1],cov[0]-cov[2])/2*180/Math.PI)+180)%180;
    radius = Math.max(...points.map(p=>Math.hypot(p.cx,p.cy))) * 1.16;
    $("point-select").replaceChildren(...points.map(p=>new Option(p.label,p.id)));
    angle = 0;
    $("angle").value = "0";
    draw();
  }
  function draw() {
    const a = angle*Math.PI/180;
    const axis = (r,cls) => svg("line",{x1:170-145*Math.cos(r),y1:170+145*Math.sin(r),
      x2:170+145*Math.cos(r),y2:170-145*Math.sin(r),class:cls});
    $("axes").replaceChildren(axis(a,"axis-one"),axis(a+Math.PI/2,"axis-two"));
    const selection = $("point-select").value;
    const coordinate = p => ({cx:170+145*p.cx/radius,cy:170-145*p.cy/radius});
    $("points").replaceChildren(...points.flatMap(p=>{
      const at = coordinate(p);
      const selected = p.id===selection;
      return [svg("circle",{...at,r:selected?7:5,class:selected?"dot-selected":"dot","data-point":p.id}),
        ...(selected?[svg("circle",{...at,r:10,class:"ring"})]:[])];
    }));
    const pct = Math.min(100,Math.max(0,variance(angle)));
    set("degrees",fmt(angle)+"°");
    set("variance",fmt(pct)+"%");
    $("variance-fill").style.width=pct+"%";
    set("explanation","El máximo de esta nube es "+fmt(variance(best))+
      "%. Girar el eje cambia las proyecciones, no las coordenadas ni la distancia entre los puntos.");
    const p=points.find(p=>p.id===selection);
    if (p) set("point-info",p.label+": coordenadas ("+fmt(p.x)+", "+fmt(p.y)+
      "), proyección centrada "+fmt(project(p))+" sobre el eje 1.");
    $("point-table").replaceChildren(...points.map(p=>{
      const tr=document.createElement("tr");
      [p.label,fmt(p.x),fmt(p.y),fmt(project(p))].forEach((value,i)=>{
        const cell=document.createElement(i===0?"th":"td");
        if(i===0) cell.scope="row";
        cell.textContent=value;
        tr.append(cell);
      });
      return tr;
    }));
  }
  function extreme(sign) {
    $("point-select").value=points.reduce((p,q)=>sign*project(q)>sign*project(p)?q:p).id;
    draw();
  }
  $("angle").addEventListener("input",()=>{angle=Number($("angle").value);draw();});
  $("reset").addEventListener("click",()=>{$("angle").value="0";angle=0;draw();});
  $("optimal").addEventListener("click",()=>{
    // Keep keyboard/range control and computed angle consistent.
    angle=Math.round(best);$("angle").value=String(angle);draw();
  });
  $("point-select").addEventListener("change",draw);
  $("min-point").addEventListener("click",()=>extreme(-1));
  $("max-point").addEventListener("click",()=>extreme(1));
  async function select(e, index) {
    const token=++loadToken;
    entryIndex=index;
    $("experience").hidden=true;
    set("status","Cargando visualización…");
    [...$("catalog").children].forEach((b,i)=>{if(b.tagName==="BUTTON")b.setAttribute("aria-pressed",String(i===index));});
    try {
      const data=await readJson(e.data);
      if (token!==loadToken) return;
      init(data);
      set("badge",e.kind==="synthetic"?"Demostración · Datos sintéticos · No es un episodio real":e.episode+" · Resultados publicados");
      set("experience-title",e.title);
      set("question",e.question);
      set("source",e.source.description+" · Licencia: "+e.source.license+" · Revisión: "+e.source.revision);
      const url=e.source.url;
      const link=$("source-link");
      link.hidden=!(e.kind==="episode" && typeof url==="string" && /^https:\/\/github\.com\/jcval94\/[A-Za-z0-9_.-]+\/blob\/[a-f0-9]{40}\/[A-Za-z0-9_./-]+$/.test(url));
      if(!link.hidden) link.href=url; else link.removeAttribute("href");
      set("limits",e.limits);
      $("experience").hidden=false;
      set("status","Visualización "+(entryIndex+1)+" seleccionada.");
    } catch (_) {
      if(token===loadToken) set("status","No se pudo cargar la visualización. Intenta seleccionarla de nuevo.");
    }
  }
  async function start() {
    try {
      const manifest=await readJson("catalog.json");
      if (manifest.version!==1 || !Array.isArray(manifest.entries)) throw new Error("Catálogo inválido");
      const entries=manifest.entries.filter(eligible).sort((a,b)=>(["pca-cinema-v1","pca-axes-v1","pca-rotation-v1"].indexOf(a.renderer)-["pca-cinema-v1","pca-axes-v1","pca-rotation-v1"].indexOf(b.renderer)));
      if(!entries.length) {set("status","Todavía no hay visualizaciones disponibles.");return;}
      entries.forEach((e,i)=>{
        const cinema=e.renderer==="pca-cinema-v1"||e.renderer==="pca-axes-v1";
        const b=document.createElement(cinema?"a":"button");
        b.className="gallery-card";if(cinema){b.href=e.renderer==="pca-axes-v1"?"ejes/":"cinema/";b.classList.add("gallery-featured");}else{b.type="button";b.setAttribute("aria-pressed","false");}
        const title=document.createElement("strong"), desc=document.createElement("span");
        title.textContent=e.title;desc.textContent=e.kind==="synthetic"?"Demo sintética · "+e.concept:e.episode+" · "+e.concept;
        const preview=PREVIEWS[e.renderer];
        if(preview){const img=document.createElement("img");img.className="gallery-preview";img.src=preview;img.alt="";img.width=720;img.height=405;img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>img.remove());b.classList.add("has-preview");b.append(img);}
        b.append(title,desc);if(cinema){const cta=document.createElement("span");cta.className="gallery-cta";cta.textContent=e.renderer==="pca-axes-v1"?"Explorar los 12 componentes →":"Entrar al universo →";b.append(cta);}else b.addEventListener("click",()=>select(e,i));$("catalog").append(b);
      });
      if(entries[0].renderer!=="pca-rotation-v1")set("status","Episodio disponible · El universo multidimensional de Bob Ross");else await select(entries[0],0);
    } catch (_) {set("status","No se pudo abrir el catálogo. Recarga la página para reintentar.");}
  }
  start();
})();
