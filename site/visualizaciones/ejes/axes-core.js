"use strict";
function runAxes(baseData,ext,index){
 const $=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg",fmt=n=>n.toLocaleString("es-MX",{maximumFractionDigits:2}),rat=ext.components.map(c=>c.ratio),by=new Map(ext.scores.map(p=>[p.id,p.values])),pts=baseData.points.map(p=>({...p,values:by.get(p.id)}));
 const max=Math.max(...pts.map(p=>Math.hypot(...p.values))),commonScale=188/max,offsetX=220,offsetY=210,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let scale=commonScale,fit=false;const xy=(x,y)=>[offsetX+x*scale,offsetY-y*scale];
 const route=explorationRoute(),trail=[];let routeIndex=0,m=route[0][0],n=route[0][1],selected="S23E12",actual=new Map,raf=0,running=false,t0=0,duration=2600,lastID=null,elapsed=0;
 let basis=planeBasis(m,n),targetBasis=basis,travel=null;
 const imageFiles=new Map,marks=new Map;
 const VISITOR="__visitor",projection=createVisitorProjection(baseData,ext),vision=makeVisitorVision();
 let visitor=null,visitorURL=null,inference=0;
 const resolveSelection=()=>selected===VISITOR?visitor:pts.find(p=>p.id===selected);
 const visiblePoints=()=>visitor?[...pts,visitor]:pts;
 const recalcScale=()=>{scale=188/Math.max(...visiblePoints().map(p=>Math.hypot(...(fit?project(p):p.values))))};

 const paintLandscape=makeLandscape(document.querySelector(".map svg"),ext.components);
 $("landscapeMode").onchange=()=>paintLandscape(basis);
 function el(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
 const directionName=v=>landscapeName(ext.components,v);
 const project=p=>planeProject(p.values,basis);
 function calculate(){actual=new Map(visiblePoints().map(p=>[p.id,project(p)]))}
 for(let i=-8;i<=8;i++){let k=i*23;$("grid").append(el("line",{x1:offsetX+k,y1:10,x2:offsetX+k,y2:410,class:"grid"}),el("line",{x1:10,y1:offsetY+k,x2:430,y2:offsetY+k,class:"grid"}))}
 $("axes").append(el("line",{x1:10,y1:offsetY,x2:430,y2:offsetY,class:"axis"}),el("line",{x1:offsetX,y1:10,x2:offsetX,y2:410,class:"axis"}));
 const l1=el("text",{x:425,y:202,"text-anchor":"end",class:"axis-label"}),l2=el("text",{x:227,y:18,class:"axis-label"});$("axes").append(l1,l2);
 for(const p of pts){$("pick").append(new Option(p.id+" · "+p.label,p.id));let e=el("circle",{r:2.7,class:"dot",role:"button",tabindex:"-1","data-id":p.id,"aria-label":p.id+" "+p.label});marks.set(p.id,e);$("points").append(e);e.addEventListener("click",()=>{selected=p.id;renderInspector();draw()})}
 $("pick").value=selected;
 function markStatus(message){$("phase").textContent=message}
 function composition(v){
  return v.map((w,i)=>({w,i})).filter(o=>Math.abs(o.w)>.005)
   .sort((a,b)=>Math.abs(b.w)-Math.abs(a.w)).map(o=>"PC"+(o.i+1)+" "+(o.w>=0?"+":"")+fmt(o.w)).join(" · ");
 }
 function meta(){
  paintLandscape(basis);
  const [vx,vy]=planeVariance(rat,basis);
  $("plane").textContent="PC"+(m+1)+" × PC"+(n+1);
  $("share").textContent=fmt(100*(vx+vy))+"%";$("direction").textContent=fmt(100*vx)+"%";
  $("directionX").textContent=directionName(basis[0]);$("directionY").textContent=directionName(basis[1]);
  $("mixX").textContent=composition(basis[0]);$("mixY").textContent=composition(basis[1]);
  $("routeStep").textContent="Plano "+(routeIndex+1)+" de "+route.length;
  const abbreviate=v=>directionName(v).split(" ↔ ").map(x=>x.split(" y ")[0]).join(" ↔ ");
  l1.textContent=abbreviate(basis[0]);l2.textContent=abbreviate(basis[1]);
  $("points").dataset.basisX=JSON.stringify(basis[0]);$("points").dataset.basisY=JSON.stringify(basis[1]);
 }
 function draw(){
   for(const p of pts){const q=actual.get(p.id)||project(p),[x,y]=xy(...q),e=marks.get(p.id);e.setAttribute("cx",x);e.setAttribute("cy",y)}
   if(visitor){
    const [vx,vy]=xy(...project(visitor));
    const points=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2===0?9:4;return [vx+Math.cos(a)*r,vy+Math.sin(a)*r].join(",")}).join(" ");
    const star=el("polygon",{points,class:"visitor-star",role:"button","aria-label":"Tu imagen · estimación automática",tabindex:"0"});
    const choose=()=>{selected=VISITOR;renderInspector();draw()};star.addEventListener("click",choose);star.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose()}});
    $("visitorPoint").replaceChildren(star);
   }else $("visitorPoint").replaceChildren();
   const p=resolveSelection(),q=actual.get(selected)||project(p),[x,y]=xy(...q),foc=$("focus");
   const label=el("text",{x:Math.max(45,Math.min(395,x)),y:y<42?y+24:y-16,"text-anchor":"middle",class:"selected-label"});label.textContent=p.label;
   foc.replaceChildren(...(selected===VISITOR?[]:[el("circle",{cx:x,cy:y,r:6,class:"chosen"})]),el("circle",{cx:x,cy:y,r:12,class:"ring"}),label);
   const segments=[...trail.map(path=>({path,fraction:1})),...(running&&travel?[{path:travel,fraction:elapsed/duration}]:[])].slice(-3);
   const traces=segments.map(({path,fraction},index)=>{
    const curve=Array.from({length:33},(_,i)=>xy(...planeProject(p.values,path(fraction*i/32))).join(",")).join(" ");
    return el("polyline",{points:curve,fill:"none",class:"trace"+(index===segments.length-1?" trace-active":""),"data-episode":selected,
     "data-segment":index});
   });
   $("trace").replaceChildren(...traces);
   $("trailNote").textContent=segments.length?"Rastro de "+p.label+" · "+segments.length+(segments.length===1?" viaje":" viajes"):"Elige una pintura y explora para seguir su rastro.";

 }
 function renderInspector(){
   const p=resolveSelection(),own=selected===VISITOR;
   $("pick").value=selected;$("selectedTitle").textContent=p.label;$("selectedID").textContent=own?"Estimación automática · fuera del catálogo":p.id+" · Temporada "+p.season;
   $("localFile").hidden=own;$("localFileLabel").hidden=own;$("fileNote").hidden=own;$("visitorNeighbors").hidden=!own;
   if(own){
    $("visitorNearList").replaceChildren(...projection.nearest(p.values).map(v=>{const li=document.createElement("li"),btn=document.createElement("button");btn.type="button";btn.textContent=v.id+" · "+v.label;btn.onclick=()=>{selected=v.id;renderInspector();draw()};li.append(btn);return li}));
   }

   const q=actual.get(selected)||project(p);$("coordM").textContent="X: "+fmt(q[0]);$("coordN").textContent="Y: "+fmt(q[1]);
   const same=own?[p]:pts.filter(qp=>{const r=actual.get(qp.id)||project(qp);return Math.abs(r[0]-q[0])<1e-9&&Math.abs(r[1]-q[1])<1e-9});
   $("same").replaceChildren(...same.map(q=>new Option(q.id+" · "+q.label,q.id)));$("same").value=selected;$("same").hidden=same.length<2;$("sameLabel").hidden=same.length<2;
   if(lastID!==selected){lastID=selected;$("tags").replaceChildren(...p.motifs.map(t=>{let e=document.createElement("span");e.className="chip";e.textContent=t;return e}));paintImage();}
 }
 function paintImage(){
   let p=resolveSelection(),own=selected===VISITOR,link=index.links[selected],has=link&&/^https:\/\/www\.twoinchbrush\.com\/images\/painting\d+\.webp$/.test(link.url);
   $("imageLink").hidden=!has;if(has)$("imageLink").href=link.url;else $("imageLink").removeAttribute("href");
   $("imageNote").textContent=own?"Tu imagen local. Los motivos son estimaciones de IA, no etiquetas verificadas.":has?(link.match==="id_title"?"Referencia de catálogo por ID y título.":"Mismo ID; título externo distinto: "+link.catalog_title+". Comprueba antes de reutilizar."):"Sin referencia confirmada.";
   const image=own?visitorURL:imageFiles.get(selected),img=$("localPreview");
   if(image){img.src=image;img.alt="Imagen aportada por el visitante para "+p.label;img.hidden=false;$("imagePlaceholder").hidden=true;$("clearImage").hidden=own;}
   else {img.removeAttribute("src");img.alt="";img.hidden=true;$("imagePlaceholder").hidden=false;$("clearImage").hidden=true;}
 }
 function lock(on){$("travel").disabled=on;$("zoom").disabled=on;$("resetPlane").disabled=on||routeIndex===0}
 function finish(){
  cancelAnimationFrame(raf);running=false;
  if(travel){trail.push(travel);if(trail.length>3)trail.shift();travel=null}
  basis=targetBasis.map(v=>v.slice());calculate();meta();draw();renderInspector();lock(false);
  $("travelProgress").value=100;$("travelProgress").hidden=true;$("travel").removeAttribute("aria-busy");
  markStatus("Coordenadas calculadas · "+(fit?"vista ajustada al plano":"escala común 12D"));
 }
 function travelTo(nextIndex){
  if(running||routeIndex===nextIndex)return;
  if(fit){fit=false;recalcScale();$("zoom").textContent="Enfocar plano"}
  const previous="PC"+(m+1)+" × PC"+(n+1);
  routeIndex=nextIndex;[m,n]=route[routeIndex];
  targetBasis=planeBasis(m,n);travel=planeTravel(basis,targetBasis);
  if(reduced){finish();return}
  running=true;t0=performance.now();elapsed=0;lock(true);$("travel").setAttribute("aria-busy","true");
  $("travelProgress").hidden=false;$("travelProgress").value=0;
  markStatus("Viaje 12D · "+previous+" → PC"+(m+1)+" × PC"+(n+1)+" · proyección ortonormal");
  raf=requestAnimationFrame(step);
 }
 function step(now){
  if(!running)return;elapsed=Math.min(duration,Math.max(0,now-t0));let z=elapsed/duration;
  basis=travel(z);$("travelProgress").value=z*100;calculate();meta();draw();
  const q=actual.get(selected);$("coordM").textContent="X: "+fmt(q[0]);$("coordN").textContent="Y: "+fmt(q[1]);
  if(z>=1)finish();else raf=requestAnimationFrame(step);
 }
 $("travel").onclick=()=>travelTo((routeIndex+1)%route.length);
 $("resetPlane").onclick=()=>travelTo(0);
 $("zoom").onclick=()=>{if(running)return;fit=!fit;recalcScale();$("zoom").textContent=fit?"Escala común":"Enfocar plano";targetBasis=basis;finish()};

 $("pick").onchange=()=>{selected=$("pick").value;renderInspector();draw()};$("same").onchange=()=>{selected=$("same").value;renderInspector();draw()};
 $("localFile").onchange=()=>{if(selected===VISITOR)return;let file=$("localFile").files[0];$("localFile").value="";if(!file)return;if(!["image/png","image/jpeg","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024){$("fileNote").textContent="Elige una imagen PNG, JPEG, WebP o AVIF de hasta 10 MB.";return}let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.set(selected,URL.createObjectURL(file));$("fileNote").textContent="Imagen local vinculada a "+selected+". No se sube al servidor.";paintImage()};
 $("clearImage").onclick=()=>{if(selected===VISITOR)return;let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.delete(selected);paintImage()};
 function removeVisitor(){
  inference++;vision.discard();$("visitorFile").disabled=false;$("visitorClear").hidden=true;
  if(visitorURL)URL.revokeObjectURL(visitorURL);visitorURL=null;visitor=null;
  $("pick").querySelector('option[value="__visitor"]')?.remove();
  if(selected===VISITOR)selected="S23E12";lastID=null;
  recalcScale();calculate();renderInspector();draw();
 }
 $("visitorClear").onclick=()=>{removeVisitor();$("visitorStatus").textContent="Imagen retirada. Elige otro archivo para explorar."};
 $("visitorFile").onchange=async()=>{
  const file=$("visitorFile").files[0];$("visitorFile").value="";if(!file)return;
  const token=++inference;
  $("visitorFile").disabled=true;$("visitorClear").hidden=false;
  $("visitorStatus").textContent="Preparando modelo local… La primera descarga puede tardar.";
  try{
   const flags=await vision.analyze(file,phase=>{if(token===inference)$("visitorStatus").textContent=phase==="initializing"?"Modelo descargado. Preparando visión local…":"Analizando motivos de tu imagen…"});
   if(token!==inference)return;
   if(!Object.values(flags).some(Boolean))throw Error("No detecté motivos con suficiente señal. Prueba otra imagen de paisaje.");
   const values=projection.project(flags);
   if(visitorURL)URL.revokeObjectURL(visitorURL);visitorURL=URL.createObjectURL(file);
   visitor={id:VISITOR,label:"Tu imagen",motifs:projection.keys.filter(k=>flags[k]===1),values};
   if(!$("pick").querySelector('option[value="__visitor"]'))$("pick").prepend(new Option("★ Tu imagen · estimación",VISITOR));
   selected=VISITOR;lastID=null;recalcScale();calculate();renderInspector();draw();
   $("visitorStatus").textContent="¡Aquí estás! Tu estrella sigue todos los planos. Resultado aproximado.";
  }catch(e){if(token===inference){$("visitorStatus").textContent=e.message+(visitor?" Conservé tu estrella anterior.":"");$("visitorClear").hidden=!visitor}}
  finally{if(token===inference)$("visitorFile").disabled=false}
 };
 window.addEventListener("pagehide",()=>{for(const v of imageFiles.values())URL.revokeObjectURL(v);if(visitorURL)URL.revokeObjectURL(visitorURL);vision.discard()});
 $("localPreview").onerror=()=>{if(selected===VISITOR){removeVisitor();$("visitorStatus").textContent="No se pudo abrir la imagen local.";return}let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.delete(selected);$("fileNote").textContent="No se pudo abrir la imagen local.";paintImage()};
 $("sourceHash").textContent="Revisión T25: "+ext.source_commit+" · paquete 12 PC: e3b4ca98203a02a4be0c622b31a03e1d375a12e973f878ec5bd3df6bd3132aa5";
 calculate();meta();renderInspector();draw();$("experience").hidden=false;$("status").hidden=true;
}
