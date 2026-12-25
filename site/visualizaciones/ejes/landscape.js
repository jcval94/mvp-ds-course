"use strict";
// Original generated oil illustrations or procedural vectors, not reproductions of paintings.
// A pole is an association with a signed PCA coefficient, not a location class.
const LANDSCAPE_LABELS={arboles:"Bosque",cascadas:"Cascadas",estructuras:"Construcciones",flores:"Flores",lagos:"Lago",mar:"Mar",montanas:"Montañas",nieve:"Nieve",nubes:"Nubes",rios:"Río",rocas:"Rocas",sol:"Sol"};
function landscapeWeights(components,direction){
 return Object.keys(components[0].weights).map(key=>({key,value:components.reduce((sum,c,i)=>sum+direction[i]*c.weights[key],0)}));
}
function landscapeDirections(components,direction){
 const coeff=landscapeWeights(components,direction);
 return [-1,1].map(sign=>{
  const side=coeff.filter(x=>sign*x.value>=.15).sort((x,y)=>sign*(y.value-x.value)||x.key.localeCompare(y.key));
  return side.slice(0,3).filter(x=>sign*x.value>=.55*sign*side[0].value);
 });
}
function landscapePoles(components,m,n,angle,vertical=false){
 return landscapeDirections(components,planeBasis(m,n,angle)[+vertical]);
}
function landscapeName(components,direction){
 return landscapeDirections(components,direction).map(pole=>{
  if(!pole.length)return "Polo tenue";
  const labels=pole.filter(x=>Math.abs(x.value)>=.8*Math.abs(pole[0].value)).slice(0,2).map(x=>LANDSCAPE_LABELS[x.key]);
  return labels.join(" y ");
 }).join(" ↔ ");
}
// A continuous visual mix of the signed motif weights, with a neutral scene
// where no motif passes the illustration threshold. Not a probability.
function landscapeBlend(components,direction,sign){
 const result={neutral:.0004};
 for(const {key,value} of landscapeWeights(components,direction))result[key]=Math.max(0,sign*value-.15)**3;
 const sum=Object.values(result).reduce((a,b)=>a+b,0);
 return Object.fromEntries(Object.entries(result).map(([k,v])=>[k,v/sum]));
}
function makeLandscape(svg,components){
 const NS="http://www.w3.org/2000/svg",labels=LANDSCAPE_LABELS;
 const node=(tag,attrs={})=>{const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e};
 const defs=svg.querySelector("defs");
 const add=(tag,attrs)=>{const e=node(tag,attrs);defs.append(e);return e};
 const masks=[
 ["ls-left",1,0,0,0],["ls-right",0,1,0,0],
 ["ls-bottom",0,0,0,1],["ls-top",0,0,1,0]
 ];
 for(const [id,x1,x2,y1,y2] of masks){
  const g=add("linearGradient",{id:id+"-g",x1,x2,y1,y2});
  [[0,0],[.30,0],[.51,.52],[.75,1],[1,1]].forEach(([offset,opacity])=>g.append(node("stop",{offset,"stop-color":"white","stop-opacity":opacity})));
  const mask=add("mask",{id,maskUnits:"userSpaceOnUse",x:0,y:0,width:440,height:420});
  mask.append(node("rect",{width:440,height:420,fill:"url(#"+id+"-g)"}));
 }
 // Soft triangular masks meet in an X. Overscan prevents a seam at outer edges.
 const feather=add("filter",{id:"ls-feather",x:"-35%",y:"-35%",width:"170%",height:"170%"});
 feather.append(node("feGaussianBlur",{stdDeviation:25}));
 const wedges={
  left:"-70,-68 220,210 -70,488",
  right:"510,-68 220,210 510,488",
  bottom:"-70,488 510,488 220,210",
  top:"-70,-68 510,-68 220,210"
 };
 for(const [side,points] of Object.entries(wedges)){
  const mask=add("mask",{id:"ls-x-"+side,maskUnits:"userSpaceOnUse",x:0,y:0,width:440,height:420});
  mask.append(node("polygon",{points,fill:"white",filter:"url(#ls-feather)"}));
 }
 const art=document.getElementById("landscape"),hud=document.getElementById("landscapeLegend"),mode=document.getElementById("landscapeMode"),style=document.getElementById("landscapeStyle");
 const focalY={neutral:230,arboles:270,montanas:160,nieve:200,mar:260,lagos:275,rios:290,cascadas:265,flores:335,estructuras:272,nubes:145,rocas:320,sol:172};
 const layers=Object.fromEntries(Object.keys(wedges).map(side=>{
  const group=node("g",{"data-side":side}),scenes={};
  for(const key of Object.keys(focalY)){
   const scene=node("g",{"data-motif":key});
   const vector=node("use",{href:"landscapes.svg#ls-scene-"+key});
   const raster=node("image",{width:440,height:420,preserveAspectRatio:"xMidYMid slice","data-illustration":key});
   raster.style.display="none";scene.append(vector,raster);scene.style.display="none";
   group.append(scene);scenes[key]={scene,vector,raster};
  }
  art.append(group);return [side,{group,scenes}];
 }));
 // Keep the vector sprite as a local fallback, including while the 13 tiles
 // are decoded. Each WebP is requested once; no image model or visitor data is
 // involved. A missing tile falls back independently instead of going blank.
 const ready=new Set(),failed=new Set(),asset=key=>"art/"+key+".webp";
 let started=false;
 function displayStyle(){
  const useAI=style.value==="ai";
  art.dataset.style=useAI?"ai":"vector";
  for(const {scenes} of Object.values(layers))for(const [key,{vector,raster}] of Object.entries(scenes)){
   const show=useAI&&ready.has(key);
   if(show&&!raster.hasAttribute("href"))raster.setAttribute("href",asset(key));
   vector.style.display=show?"none":"";
   raster.style.display=show?"":"none";
  }
  art.dataset.artReady=String(ready.size);
  art.dataset.artFailed=String(failed.size);
  // Stable accessible status, separate from the plane/pole geometry.
  const status=document.getElementById("landscapeSource");
  const label=useAI?(failed.size?"Óleos IA · respaldo vectorial en imágenes no disponibles":ready.size===13?"Óleos originales generados con IA":"Cargando óleos IA · respaldo vectorial activo"):"Ilustraciones vectoriales originales";
  if(status.textContent!==label)status.textContent=label;
 }
 function loadArt(){
  if(started)return;started=true;
  for(const key of Object.keys(focalY)){
   const img=new Image();img.decoding="async";
   img.onload=()=>{ready.add(key);displayStyle()};
   img.onerror=()=>{failed.add(key);displayStyle()};
   img.src=asset(key);
  }
 }
 style.onchange=()=>{if(style.value==="ai")loadArt();displayStyle()};
 displayStyle();if(style.value==="ai")loadArt();

 // Allocate the same three rows in each pole once. Only text changes when
 // coefficients pass the illustration threshold; the geometry stays fixed.
 const cards=Object.fromEntries(["Negative","Positive","Bottom","Top"].map(key=>{
  const card=document.getElementById("landscape"+key),title=document.createElement("strong");
  title.className="pole-title";card.append(title);
  const rows=Array.from({length:3},()=>{
   const row=document.createElement("span"),name=document.createElement("span"),value=document.createElement("span");
   row.className="pole-row";name.className="pole-name";value.className="pole-weight";row.append(name,value);card.append(row);
   return {name,value};
  });
  return [key,{card,title,rows}];
 }));
 const writeText=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 function describe(key,title,pole,visible=true){
  const c=cards[key];c.card.hidden=!visible;
  writeText(c.title,title);
  c.rows.forEach(({name,value},i)=>{
   const motif=pole[i];
   writeText(name,motif?labels[motif.key]:i===0&&!pole.length?"Sin motivo dominante":"");
   writeText(value,motif?"("+(motif.value>=0?"+":"")+motif.value.toFixed(2)+")":"");
  });
 }
 function render(basis){
  const h=landscapeDirections(components,basis[0]),v=landscapeDirections(components,basis[1]);
  const poles={left:h[0],right:h[1],bottom:v[0],top:v[1]},choice=mode.value,quad=choice==="cross";
  const visible={left:quad||choice==="horizontal",right:quad||choice==="horizontal",bottom:quad||choice==="vertical",top:quad||choice==="vertical"};
  art.style.display=choice==="off"?"none":"";
  hud.hidden=choice==="off";
  const keys=Object.fromEntries(Object.entries(poles).map(([side,p])=>[side,p[0]?.key||"neutral"]));
  for(const [side,{group,scenes}] of Object.entries(layers)){
   group.style.display=visible[side]?"":"none";
   if(!visible[side])continue;
   group.setAttribute("mask","url(#ls-"+(quad?"x-":"")+side+")");
   const vertical=side==="top"||side==="bottom";
   const weights=landscapeBlend(components,basis[+vertical],side==="left"||side==="bottom"?-1:1);
   let cumulative=0;
   for(const [key,{scene}] of Object.entries(scenes)){
    const w=weights[key];scene.style.display=w>0?"":"none";if(!w)continue;
    cumulative+=w;scene.setAttribute("opacity",w/cumulative);
    // Keep the mask fixed but place the salient part of each scene in its wedge.
    const shift=side==="top"?90-focalY[key]*1.10:side==="bottom"?320-focalY[key]*1.10:0;
    if(vertical&&quad)scene.setAttribute("transform","translate(-22 "+shift+") scale(1.1)");
    else scene.removeAttribute("transform");
   }
  }
 const vertical=choice==="vertical";
  describe("Negative",vertical?"Abajo":"Izquierda",vertical?v[0]:h[0]);
  describe("Positive",vertical?"Arriba":"Derecha",vertical?v[1]:h[1]);
  describe("Bottom","Abajo",v[0],quad);
  describe("Top","Arriba",v[1],quad);
  for(const [side,key] of Object.entries(keys))art.dataset[side]=key;
  art.dataset.negative=vertical?keys.bottom:keys.left;art.dataset.positive=vertical?keys.top:keys.right;
 }
 return render;
}
