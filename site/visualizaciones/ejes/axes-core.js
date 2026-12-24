"use strict";
function runAxes(baseData,ext,index){
 const $=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg",fmt=n=>n.toLocaleString("es-MX",{maximumFractionDigits:2}),rat=ext.components.map(c=>c.ratio),by=new Map(ext.scores.map(p=>[p.id,p.values])),pts=baseData.points.map(p=>({...p,values:by.get(p.id)}));
 const max=Math.max(...pts.map(p=>Math.hypot(...p.values))),commonScale=188/max,offsetX=220,offsetY=210,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let scale=commonScale,fit=false;const xy=(x,y)=>[offsetX+x*scale,offsetY-y*scale];
 let m=0,n=1,angle=0,selected="S23E12",actual=new Map,from=new Map,raf=0,running=false,t0=0,duration=0,sourceAngle=0,destAngle=0,phase="plane",lastID=null,paused=false,elapsed=0;
 let basis=planeBasis(m,n),targetBasis=basis,travel=null;
 const imageFiles=new Map,marks=new Map;
 const paintLandscape=makeLandscape(document.querySelector(".map svg"),ext.components);
 $("landscapeMode").onchange=()=>paintLandscape(basis);
 function el(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
 const directionName=v=>landscapeName(ext.components,v);
 const componentName=i=>directionName(planeAxis(i));
 const project=p=>planeProject(p.values,basis);
 function calculate(){actual=new Map(pts.map(p=>[p.id,project(p)]))}
 for(let i=-8;i<=8;i++){let k=i*23;$("grid").append(el("line",{x1:offsetX+k,y1:10,x2:offsetX+k,y2:410,class:"grid"}),el("line",{x1:10,y1:offsetY+k,x2:430,y2:offsetY+k,class:"grid"}))}
 $("axes").append(el("line",{x1:10,y1:offsetY,x2:430,y2:offsetY,class:"axis"}),el("line",{x1:offsetX,y1:10,x2:offsetX,y2:410,class:"axis"}));
 const l1=el("text",{x:425,y:202,"text-anchor":"end",class:"axis-label"}),l2=el("text",{x:227,y:18,class:"axis-label"});$("axes").append(l1,l2);
 for(let i=0;i<12;i++){const label=componentName(i)+" · PC"+(i+1)+" · "+fmt(rat[i]*100)+"%";$("m").append(new Option(label,i));$("n").append(new Option(label,i))}
 $("m").value=m;$("n").value=n;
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
  $("angleValue").value=fmt(angle)+"°";$("angle").value=Math.round(angle);
  const abbreviate=v=>directionName(v).split(" ↔ ").map(x=>x.split(" y ")[0]).join(" ↔ ");
  l1.textContent=abbreviate(basis[0]);l2.textContent=abbreviate(basis[1]);
  $("points").dataset.basisX=JSON.stringify(basis[0]);$("points").dataset.basisY=JSON.stringify(basis[1]);
 }
 function draw(){
   for(const p of pts){const q=actual.get(p.id)||project(p),[x,y]=xy(...q),e=marks.get(p.id);e.setAttribute("cx",x);e.setAttribute("cy",y)}
   const p=pts.find(p=>p.id===selected),q=actual.get(selected)||project(p),[x,y]=xy(...q),foc=$("focus");
   const label=el("text",{x:Math.max(45,Math.min(395,x)),y:y<42?y+24:y-16,"text-anchor":"middle",class:"selected-label"});label.textContent=p.label;
   foc.replaceChildren(el("circle",{cx:x,cy:y,r:6,class:"chosen"}),el("circle",{cx:x,cy:y,r:12,class:"ring"}),label);
   $("trace").replaceChildren();if((running||paused)&&phase==="plane"&&from.has(selected)){const fraction=Math.max(0,Math.min(1,elapsed/duration)),curve=Array.from({length:33},(_,i)=>xy(...planeProject(p.values,travel(fraction*i/32))).join(",")).join(" ");$("trace").append(el("polyline",{points:curve,fill:"none",class:"trace"}))}
 }
 function renderInspector(){
   const p=pts.find(p=>p.id===selected);
   $("pick").value=selected;$("selectedTitle").textContent=p.label;$("selectedID").textContent=p.id+" · Temporada "+p.season;
   const q=actual.get(selected)||project(p);$("coordM").textContent="X: "+fmt(q[0]);$("coordN").textContent="Y: "+fmt(q[1]);
   const same=pts.filter(qp=>{const r=actual.get(qp.id)||project(qp);return Math.abs(r[0]-q[0])<1e-9&&Math.abs(r[1]-q[1])<1e-9});
   $("same").replaceChildren(...same.map(q=>new Option(q.id+" · "+q.label,q.id)));$("same").value=selected;$("same").hidden=same.length<2;$("sameLabel").hidden=same.length<2;
   if(lastID!==selected){lastID=selected;$("tags").replaceChildren(...p.motifs.map(t=>{let e=document.createElement("span");e.className="chip";e.textContent=t;return e}));paintImage();}
 }
 function paintImage(){
   let p=pts.find(p=>p.id===selected),link=index.links[selected],has=link&&/^https:\/\/www\.twoinchbrush\.com\/images\/painting\d+\.webp$/.test(link.url);
   $("imageLink").hidden=!has;if(has)$("imageLink").href=link.url;else $("imageLink").removeAttribute("href");
   $("imageNote").textContent=has?(link.match==="id_title"?"Referencia de catálogo por ID y título.":"Mismo ID; título externo distinto: "+link.catalog_title+". Comprueba antes de reutilizar."):"Sin referencia confirmada.";
   const image=imageFiles.get(selected),img=$("localPreview");
   if(image){img.src=image;img.alt="Imagen aportada por el visitante para "+p.label;img.hidden=false;$("imagePlaceholder").hidden=true;$("clearImage").hidden=false;}
   else {img.removeAttribute("src");img.alt="";img.hidden=true;$("imagePlaceholder").hidden=false;$("clearImage").hidden=true;}
 }
 function lock(on){for(const id of ["m","n","swap","travel","angle","zero","tour","zoom","same"])$(id).disabled=on}
 function stop(){cancelAnimationFrame(raf);running=false;paused=false;$("pause").disabled=true;$("pause").textContent="Pausar";lock(false)}
 function finish(){
  stop();basis=targetBasis.map(v=>v.slice());calculate();meta();draw();renderInspector();
  $("travelProgress").value=100;$("travelProgress").hidden=true;
  markStatus("Coordenadas calculadas · "+(fit?"vista ajustada al plano":"escala común 12D"));
 }
 function animatePlane(a,b){
  stop();
  if(fit){fit=false;scale=commonScale;$("zoom").textContent="Enfocar plano"}
  const previous="PC"+(m+1)+" × PC"+(n+1);
  m=a;n=b;angle=0;targetBasis=planeBasis(m,n);from=new Map(actual);travel=planeTravel(basis,targetBasis);
  $("m").value=m;$("n").value=n;
  if(reduced){finish();return}
  phase="plane";running=true;t0=performance.now();duration=2600;elapsed=0;lock(true);
  $("pause").disabled=false;$("travelProgress").hidden=false;$("travelProgress").value=0;
  markStatus("Viaje 12D · "+previous+" → PC"+(m+1)+" × PC"+(n+1)+" · proyección ortonormal");
  raf=requestAnimationFrame(step);
 }
 function animateRotation(to){
  stop();sourceAngle=angle;destAngle=to;phase="rotation";targetBasis=planeBasis(m,n,to);
  if(reduced){angle=(to+360)%360;finish();return}
  running=true;t0=performance.now();duration=1100;elapsed=0;lock(true);
  $("pause").disabled=false;markStatus("Giro dentro del plano · distancias conservadas");raf=requestAnimationFrame(step)
 }
 function step(now){
  if(!running)return;elapsed=Math.min(duration,now-t0);let z=Math.min(1,elapsed/duration),k=z*z*(3-2*z);
  if(phase==="plane") {basis=travel(z);$("travelProgress").value=z*100}
  else {angle=(sourceAngle+k*(destAngle-sourceAngle)+360)%360;basis=planeBasis(m,n,angle)}
  calculate();meta();draw();
  const q=actual.get(selected);$("coordM").textContent="X: "+fmt(q[0]);$("coordN").textContent="Y: "+fmt(q[1]);
  if(z>=1)finish();else raf=requestAnimationFrame(step);
 }
 function chooseAxis(which){
  let a=+$("m").value,b=+$("n").value;
  if(a===b){if(which==="m")b=a===n?m:n;else a=b===m?n:m}
  if(a===b){if(which==="m")b=(a+1)%12;else a=(b+1)%12}
  $("m").value=a;$("n").value=b;
  $("travel").disabled=a===m&&b===n;
  markStatus(a===m&&b===n?"Coordenadas calculadas · escala actual":"Destino preparado · pulsa Viajar para girar el plano");
 }
 $("m").onchange=()=>chooseAxis("m");$("n").onchange=()=>chooseAxis("n");
 $("travel").onclick=()=>animatePlane(+$("m").value,+$("n").value);
 $("swap").onclick=()=>animatePlane(+$("n").value,+$("m").value);
 $("angle").oninput=()=>{stop();angle=+$("angle").value;targetBasis=planeBasis(m,n,angle);finish()};
 $("zero").onclick=()=>animateRotation(0);$("tour").onclick=()=>animateRotation(angle+90);
 $("pause").onclick=()=>{if(running){cancelAnimationFrame(raf);running=false;paused=true;$("pause").textContent="Continuar";markStatus("Viaje pausado · proyección real");}else if(paused){paused=false;running=true;t0=performance.now()-elapsed;$("pause").textContent="Pausar";markStatus(phase==="plane"?"Viaje 12D · proyección ortonormal":"Giro dentro del plano");raf=requestAnimationFrame(step)}};
 $("zoom").onclick=()=>{stop();fit=!fit;scale=fit?188/Math.max(...pts.map(p=>Math.hypot(...project(p)))):commonScale;$("zoom").textContent=fit?"Escala común":"Enfocar plano";targetBasis=basis;finish()};

 $("pick").onchange=()=>{selected=$("pick").value;renderInspector();draw()};$("same").onchange=()=>{selected=$("same").value;renderInspector();draw()};
 $("localFile").onchange=()=>{let file=$("localFile").files[0];$("localFile").value="";if(!file)return;if(!["image/png","image/jpeg","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024){$("fileNote").textContent="Elige una imagen PNG, JPEG, WebP o AVIF de hasta 10 MB.";return}let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.set(selected,URL.createObjectURL(file));$("fileNote").textContent="Imagen local vinculada a "+selected+". No se sube al servidor.";paintImage()};
 $("clearImage").onclick=()=>{let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.delete(selected);paintImage()};
 window.addEventListener("pagehide",()=>{for(const v of imageFiles.values())URL.revokeObjectURL(v)});
 $("localPreview").onerror=()=>{let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.delete(selected);$("fileNote").textContent="No se pudo abrir la imagen local.";paintImage()};
 $("sourceHash").textContent="Revisión T25: "+ext.source_commit+" · paquete 12 PC: e3b4ca98203a02a4be0c622b31a03e1d375a12e973f878ec5bd3df6bd3132aa5";
 calculate();meta();renderInspector();draw();$("experience").hidden=false;$("status").hidden=true;
}
