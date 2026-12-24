"use strict";
function runAxes(baseData,ext,index){
 const $=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg",fmt=n=>n.toLocaleString("es-MX",{maximumFractionDigits:2}),rat=ext.components.map(c=>c.ratio),by=new Map(ext.scores.map(p=>[p.id,p.values])),pts=baseData.points.map(p=>({...p,values:by.get(p.id)}));
 const max=Math.max(...pts.map(p=>Math.hypot(...p.values.map(Math.abs).sort((a,b)=>b-a).slice(0,2)))),commonScale=188/max,offsetX=220,offsetY=210,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let scale=commonScale,fit=false;const xy=(x,y)=>[offsetX+x*scale,offsetY-y*scale];
 let m=0,n=1,angle=0,selected="S23E12",actual=new Map,from=new Map,target=new Map,raf=0,running=false,t0=0,duration=0,sourceAngle=0,destAngle=0,phase="plane",lastID=null,paused=false,elapsed=0;
 const imageFiles=new Map,marks=new Map;
 const paintLandscape=makeLandscape(document.querySelector(".map svg"),ext.components);
 $("landscapeMode").onchange=()=>paintLandscape(m,n,angle);
 function el(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
 function rotate(p,a=angle){const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),x=p.values[m],y=p.values[n];return [x*c+y*s,-x*s+y*c]}
 function setTarget(){target=new Map(pts.map(p=>[p.id,rotate(p)]))}
 for(let i=-8;i<=8;i++){let k=i*23;$("grid").append(el("line",{x1:offsetX+k,y1:10,x2:offsetX+k,y2:410,class:"grid"}),el("line",{x1:10,y1:offsetY+k,x2:430,y2:offsetY+k,class:"grid"}))}
 $("axes").append(el("line",{x1:10,y1:offsetY,x2:430,y2:offsetY,class:"axis"}),el("line",{x1:offsetX,y1:10,x2:offsetX,y2:410,class:"axis"}));
 const l1=el("text",{x:425,y:202,"text-anchor":"end",class:"axis-label"}),l2=el("text",{x:227,y:18,class:"axis-label"});$("axes").append(l1,l2);
 for(let i=0;i<12;i++){const label="PC"+(i+1)+" · "+fmt(rat[i]*100)+"%";$("m").append(new Option(label,i));$("n").append(new Option(label,i))}
 $("m").value=m;$("n").value=n;
 for(const p of pts){$("pick").append(new Option(p.id+" · "+p.label,p.id));let e=el("circle",{r:2.7,class:"dot",role:"button",tabindex:"-1","data-id":p.id,"aria-label":p.id+" "+p.label});marks.set(p.id,e);$("points").append(e);e.addEventListener("click",()=>{selected=p.id;renderInspector();draw()})}
 $("pick").value=selected;
 function markStatus(message){$("phase").textContent=message}
 function meta(){paintLandscape(m,n,angle);let r=angle*Math.PI/180,co=Math.cos(r),si=Math.sin(r);$("plane").textContent="PC"+(m+1)+" × PC"+(n+1);$("share").textContent=fmt(100*(rat[m]+rat[n]))+"%";$("direction").textContent=fmt(100*(rat[m]*co*co+rat[n]*si*si))+"%";$("angleValue").value=fmt(angle)+"°";$("angle").value=Math.round(angle);l1.textContent=angle%360===0?"PC"+(m+1):"Eje x fijo";l2.textContent=angle%360===0?"PC"+(n+1):"Eje y fijo";}
 function draw(){
   for(const p of pts){const q=actual.get(p.id)||rotate(p),[x,y]=xy(...q),e=marks.get(p.id);e.setAttribute("cx",x);e.setAttribute("cy",y)}
   const p=pts.find(p=>p.id===selected),q=actual.get(selected)||rotate(p),[x,y]=xy(...q),foc=$("focus");
   const label=el("text",{x:Math.max(45,Math.min(395,x)),y:y<42?y+24:y-16,"text-anchor":"middle",class:"selected-label"});label.textContent=p.label;
   foc.replaceChildren(el("circle",{cx:x,cy:y,r:6,class:"chosen"}),el("circle",{cx:x,cy:y,r:12,class:"ring"}),label);
   $("trace").replaceChildren();if((running||paused)&&phase==="plane"&&from.has(selected)){let [a,b]=xy(...from.get(selected));$("trace").append(el("line",{x1:a,y1:b,x2:x,y2:y,class:"trace"}))}
 }
 function renderInspector(){
   const p=pts.find(p=>p.id===selected);
   $("pick").value=selected;$("selectedTitle").textContent=p.label;$("selectedID").textContent=p.id+" · Temporada "+p.season;
   $("coordM").textContent="PC"+(m+1)+": "+fmt(p.values[m]);$("coordN").textContent="PC"+(n+1)+": "+fmt(p.values[n]);
   const q=rotate(p);const same=pts.filter(qp=>Math.abs(qp.values[m]-p.values[m])<1e-9&&Math.abs(qp.values[n]-p.values[n])<1e-9);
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
 function stop(){cancelAnimationFrame(raf);running=false;paused=false;$("pause").disabled=true;$("pause").textContent="Pausar"}
 function finish(){stop();actual=new Map(target);meta();draw();renderInspector();markStatus("Coordenadas calculadas · "+(fit?"vista ajustada al plano":"escala común"))}
 function animatePlane(){stop();setTarget();if(fit)scale=188/Math.max(...pts.map(p=>Math.hypot(p.values[m],p.values[n])));from=new Map(actual);if(reduced){finish();return}phase="plane";running=true;t0=performance.now();duration=1000;$("pause").disabled=false;markStatus("Transición visual entre planos · identidad fija");raf=requestAnimationFrame(step)}
 function animateRotation(to){stop();sourceAngle=angle;destAngle=to;phase="rotation";if(reduced){angle=to%360;setTarget();finish();return}running=true;t0=performance.now();duration=900;$("pause").disabled=false;markStatus("Rotación de los puntos · distancias conservadas");raf=requestAnimationFrame(step)}
 function step(now){if(!running)return;elapsed=Math.min(duration,now-t0);let z=Math.min(1,elapsed/duration),k=z*z*(3-2*z);
  if(phase==="plane"){actual=new Map(pts.map(p=>{let a=from.get(p.id)||target.get(p.id),b=target.get(p.id);return [p.id,[a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]]}));}
  else {angle=(sourceAngle+k*(destAngle-sourceAngle))%360;setTarget();actual=new Map(target);meta();}
  draw();if(z>=1)finish();else raf=requestAnimationFrame(step);
 }
 function changeAxis(which){let a=+$("m").value,b=+$("n").value;if(a===b){if(which==="m")b=n===a?m:n;else a=m===b?n:m}m=a;n=b;$("m").value=m;$("n").value=n;meta();renderInspector();animatePlane()}
 $("m").onchange=()=>changeAxis("m");$("n").onchange=()=>changeAxis("n");$("swap").onclick=()=>{[m,n]=[n,m];$("m").value=m;$("n").value=n;meta();renderInspector();animatePlane()};
 $("angle").oninput=()=>{stop();angle=+$("angle").value;setTarget();finish()};
 $("zero").onclick=()=>animateRotation(0);$("tour").onclick=()=>animateRotation(angle+90);$("pause").onclick=()=>{if(running){cancelAnimationFrame(raf);running=false;paused=true;$("pause").textContent="Continuar";markStatus("Transición visual pausada");}else if(paused){paused=false;running=true;t0=performance.now()-elapsed;$("pause").textContent="Pausar";raf=requestAnimationFrame(step)}};
 $("zoom").onclick=()=>{stop();fit=!fit;scale=fit?188/Math.max(...pts.map(p=>Math.hypot(p.values[m],p.values[n]))):commonScale;$("zoom").textContent=fit?"Escala común":"Enfocar plano";setTarget();finish();};

 $("pick").onchange=()=>{selected=$("pick").value;renderInspector();draw()};$("same").onchange=()=>{selected=$("same").value;renderInspector();draw()};
 $("localFile").onchange=()=>{let file=$("localFile").files[0];$("localFile").value="";if(!file)return;if(!["image/png","image/jpeg","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024){$("fileNote").textContent="Elige una imagen PNG, JPEG, WebP o AVIF de hasta 10 MB.";return}let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.set(selected,URL.createObjectURL(file));$("fileNote").textContent="Imagen local vinculada a "+selected+". No se sube al servidor.";paintImage()};
 $("clearImage").onclick=()=>{let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.delete(selected);paintImage()};
 window.addEventListener("pagehide",()=>{for(const v of imageFiles.values())URL.revokeObjectURL(v)});
 $("localPreview").onerror=()=>{let prior=imageFiles.get(selected);if(prior)URL.revokeObjectURL(prior);imageFiles.delete(selected);$("fileNote").textContent="No se pudo abrir la imagen local.";paintImage()};
 $("sourceHash").textContent="Revisión T25: "+ext.source_commit+" · paquete 12 PC: e3b4ca98203a02a4be0c622b31a03e1d375a12e973f878ec5bd3df6bd3132aa5";
 setTarget();actual=new Map(target);meta();renderInspector();draw();$("experience").hidden=false;$("status").hidden=true;
}
