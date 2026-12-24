"use strict";
(async () => {
  const loadStatus=document.getElementById("loadStatus");
  try {
    const manifestResponse=await fetch("../catalog.json");
    if(!manifestResponse.ok) throw new Error("catálogo");
    const manifest=await manifestResponse.json();
    const entry=manifest.entries.find(e=>e.id==="ross-pca" && e.renderer==="pca-cinema-v1");
    if(!entry || entry.kind!=="episode" || entry.approval?.status!=="PUBLICATION_APPROVED" ||
        entry.approval.research_commit!==entry.source.revision || entry.approval.data_sha256!==entry.sha256 ||
        !/^data\/ross-pca\.json$/.test(entry.data)) throw new Error("sin autorización");
    const response=await fetch("../"+entry.data);
    if(!response.ok) throw new Error("datos");
    const bytes=await response.arrayBuffer();
    const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
    if(fingerprint!==entry.sha256) throw new Error("hash");
    const d=JSON.parse(new TextDecoder().decode(bytes));
    if(d.status!=="MEASURED_PENDING_REVIEW" || d.source_commit!==entry.source.revision ||
        d.variant!=="familias_estandarizado_381" || d.points?.length!==381 ||
        d.components?.length!==2) throw new Error("contrato");
"use strict";
const linkResponse=await fetch("links.json");
    const index=linkResponse.ok?await linkResponse.json():{links:{}};
    const pts=d.points,$=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg",f=n=>n.toLocaleString("es-MX",{maximumFractionDigits:2});const span=Math.max(...pts.map(p=>Math.hypot(p.x,p.y)))*1.08,scale=215/span,cx=x=>400+scale*x,cy=y=>255-scale*y;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,groups=new Map,stars=[];
const scenes=[
 ["EL UNIVERSO","Cada episodio es un punto.","La posición proviene de los dos primeros componentes. El tamaño aumenta con las fichas que coinciden."],
 ["LAS DIRECCIONES","No movimos las estrellas. Giramos los ejes.","Del eje perpendicular a la dirección que conserva más variación. Observa el porcentaje: el dato no cambia."],
 ["LOS EXTREMOS","Dos polos de un mismo universo.","Winter Moon (bosque, nieve y montaña) frente a Crimson Tide (mar, sol y rocas). Hay empates: no son dos categorías de estilo."],
 ["TU TURNO","El universo queda en tus manos.","Gira los ejes y elige cualquier episodio. Los mismos datos se ven de otra manera."] ];
function el(t,a){const e=document.createElementNS(ns,t);for(const[k,v]of Object.entries(a))e.setAttribute(k,v);return e}
for(let i=-10;i<=10;i++){const q=25*i;$("grid").append(el("line",{x1:400+q,y1:25,x2:400+q,y2:485,class:"gridline"}),el("line",{x1:45,y1:255+q,x2:755,y2:255+q,class:"gridline"}))}
for(const p of pts){const k=p.x.toFixed(10)+"/"+p.y.toFixed(10);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)}
for(const ps of groups.values()){const p=ps[0],e=el("circle",{cx:cx(p.x),cy:cy(p.y),r:2.1+Math.sqrt(ps.length)*1.25,class:"star","data-point":p.id,role:"button",tabindex:"0","aria-label":p.label+" · "+ps.length+" ficha(s)"});$("stars").append(e);stars.push([e,ps]); const activate=()=>{takeControl();$("pick").value=p.id;draw();$("pick").focus({preventScroll:true})};e.addEventListener("click",activate);e.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();activate()}})}
for(const p of pts)$("pick").append(new Option(p.id+" · "+p.label,p.id));
$("pick").value="S01E06";let angle=0,t=0,running=false,last=0,raf=0,scene=-1,lastSelected=null;
const W=pts.find(p=>p.id==="S01E06"),C=pts.find(p=>p.id==="S23E12");
function project(p){return p.x*Math.cos(angle)+p.y*Math.sin(angle)}
function line(a,c){return el("line",{x1:400-244*Math.cos(a),y1:255+244*Math.sin(a),x2:400+244*Math.cos(a),y2:255-244*Math.sin(a),class:c})}
function label(p,text,side){let x=cx(p.x), y=cy(p.y);const e=el("text",{x:x,y:y+25,"text-anchor":"middle",class:"star-label"});e.textContent=text;return e}
function marker(p,withLabel,side){const x=cx(p.x),y=cy(p.y),pr=project(p),ex=cx(pr*Math.cos(angle)),ey=cy(pr*Math.sin(angle));const r=[el("line",{x1:x,y1:y,x2:ex,y2:ey,class:"projection"}),el("circle",{cx:x,cy:y,r:8,class:"focus-dot"}),el("circle",{cx:x,cy:y,r:14,class:"ring-focus"})];if(withLabel)r.push(label(p,p.label,side));return r}
function draw(showBoth=false){
 $("axes").replaceChildren(line(angle,"axis1"),line(angle+Math.PI/2,"axis2"));
 let p=pts.find(q=>q.id===$("pick").value);
 $("highlights").replaceChildren(...(showBoth?[...marker(W,true,-1),...marker(C,true,1)]:marker(p,true,p.x>0?1:-1)));
 const deg=angle*180/Math.PI;$("degrees").value=f(deg)+"°";$("angle").value=Math.round(deg);
 $("ratio").textContent=f(100*(d.components[0].ratio*Math.cos(angle)**2+d.components[1].ratio*Math.sin(angle)**2))+"%";
 $("info").textContent=p.id+" · "+p.label+" · proyección "+f(project(p));
 if(lastSelected!==p.id){lastSelected=p.id; $("motifs").replaceChildren(...p.motifs.map(m=>{let e=document.createElement("span");e.className="tag";e.textContent=m;return e}));

 const same=groups.get(p.x.toFixed(10)+"/"+p.y.toFixed(10))||[p];
 $("coincident").replaceChildren(...same.map(q=>new Option(q.id+" · "+q.label,q.id)));$("coincident").value=p.id;
 $("coincident").hidden=same.length<2;$("coincidentLabel").hidden=same.length<2;
 const link=index.links?.[p.id];const valid=link&&/^https:\/\/www\.twoinchbrush\.com\/images\/painting\d+\.webp$/.test(link.url);
 $("paintingLink").hidden=!valid;
 if(valid){$("paintingLink").href=link.url;$("paintingNote").textContent=link.match==="id_title"?"Referencia por episodio y título; abre una imagen externa. Disponibilidad no garantizada.":"Mismo número de episodio, título alternativo en el catálogo: "+link.catalog_title+". Verifica la ficha antes de reutilizar.";}
 else{$("paintingLink").removeAttribute("href");$("paintingNote").textContent="No hay referencia visual confirmada.";}
 $("quickTitle").textContent=p.id+" · "+p.label; $("quickPainting").hidden=!valid; if(valid)$("quickPainting").href=link.url;else $("quickPainting").removeAttribute("href");
 }
 let n=pts.filter(q=>Math.abs(project(q)-project(p))<1e-9);$("ties").textContent=n.length>1?"Empata en esta dirección con "+(n.length-1)+" fichas.":"";

}
function setScene(i){if(i===scene)return;scene=i;$("kick").textContent="ESCENA 0"+(i+1)+" · "+scenes[i][0];$("sceneTitle").textContent=scenes[i][1];$("sceneText").textContent=scenes[i][2];$("sceneNo").textContent="0"+(i+1)+" / 04";document.querySelectorAll(".chapter").forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)))}
function eased(x){return x*x*(3-2*x)}
function at(ms){t=Math.max(0,Math.min(12000,ms));const zoom=reduced?1:eased(Math.min(1,t/2600));$("plot").setAttribute("viewBox",[220+34*zoom,57+29*zoom,480-68*zoom,358-58*zoom].join(" "));$("scrub").value=t;const i=t<3000?0:t<6500?1:t<10000?2:3;setScene(i);
 if(i===0){angle=0;stars.forEach(([e,ps])=>{let first=Math.min(...ps.map(p=>p.season));let on=t===0||reduced||t>=2800||first<=Math.max(1,t/2800*31);e.style.opacity=on?".65":".13";e.classList.toggle("lit",on&&t>0&&t<2800&&first>=t/2800*31-2)});$("progressText").textContent=t>0&&t<2800?"Iluminación por temporada · sin mover puntos":"381 fichas · "+groups.size+" posiciones únicas (hay fichas superpuestas)";}
 else {stars.forEach(([e])=>{e.style.opacity=".62";e.classList.remove("lit")});angle=i===1?(Math.PI/2)*(1-eased(Math.max(0,Math.min(1,(t-3000)/3500)))):0;$("progressText").textContent=i===1?"PC2 → PC1 · "+f(angle*180/Math.PI)+"°":i===2?"PC1 · extremos y empates":"Vista completa · controles activos";}
 if(i===2)$("pick").value=t<8250?W.id:C.id;draw(i===2);}
function stop(){running=false;$("info").setAttribute("aria-live","polite");cancelAnimationFrame(raf);$("play").textContent=reduced?(t>=12000?"Reiniciar escenas":"Siguiente escena"):(t>=12000?"▶ Repetir viaje":"▶ Continuar");}
function frame(now){if(!running)return;at(t+Math.min(100,now-last));last=now;if(t>=12000){stop();return}raf=requestAnimationFrame(frame)}
$("play").onclick=()=>{if(running){stop();return}if(reduced){at(t>=12000?0:([3000,6500,10000,12000].find(x=>x>t)||12000));return}if(t>=12000)at(0);running=true;$("info").setAttribute("aria-live","off");last=performance.now();$("play").textContent="Ⅱ Pausar";raf=requestAnimationFrame(frame)};
$("restart").onclick=()=>{stop();at(0);$("play").textContent="▶ Ver el viaje"};
$("scrub").oninput=()=>{stop();at(+$("scrub").value)};
document.querySelectorAll(".chapter").forEach((b,i)=>b.onclick=()=>{stop();at([0,3000,6500,10000][i])});
function takeControl(){stop();setScene(3);stars.forEach(([e])=>{e.style.opacity=".62";e.classList.remove("lit")});$("progressText").textContent="Exploración manual"; }
$("angle").oninput=()=>{takeControl();angle=+$("angle").value*Math.PI/180;draw()};
$("best").onclick=()=>{takeControl();angle=0;draw()};
$("pick").onchange=()=>{takeControl();draw()};$("coincident").onchange=()=>{takeControl();$("pick").value=$("coincident").value;draw()};
for(const [id,sign]of [["low",-1],["high",1]])$(id).onclick=()=>{takeControl();$("pick").value=pts.reduce((p,q)=>sign*project(q)>sign*project(p)+1e-9?q:p).id;draw()};
$("provenance").textContent="Revisión científica de origen: "+d.source_commit+" · hash del dataset: "+d.dataset_sha256+" · paquete exacto: 4983984d58b89967bd19fb62e416de0195d1b41952575d8ff9b554f9f123c5f2";
at(0);if(reduced)$("play").textContent="Siguiente escena";
$("sourceLink").href=entry.source.url;$("approvalLink").href=entry.approval.evidence;$("dataLink").href="../"+entry.data; if(/^https:\/\/github\.com\/jwilber\/Bob_Ross_Paintings\/blob\/[a-f0-9]{40}\/data\/bob_ross_paintings\.csv$/.test(index.source||""))$("paintingSource").href=index.source;
$("experience").hidden=false;$("loadStatus").hidden=true;

  } catch (_) { loadStatus.textContent="No se pudo verificar la visualización. Vuelve a la galería e inténtalo más tarde."; }
})();
