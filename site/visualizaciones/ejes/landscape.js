"use strict";
// Original procedural vector illustrations, not reproductions of paintings.
// A pole is an association with a signed PCA coefficient, not a location class.
function landscapePoles(components,m,n,angle,vertical=false){
 const radians=angle*Math.PI/180,c=Math.cos(radians),s=Math.sin(radians);
 const a=components[m].weights,b=components[n].weights;
 const coeff=Object.keys(a).map(key=>({key,value:vertical?-s*a[key]+c*b[key]:c*a[key]+s*b[key]}));
 return [-1,1].map(sign=>{
  const side=coeff.filter(x=>sign*x.value>=.15).sort((x,y)=>sign*(y.value-x.value)||x.key.localeCompare(y.key));
  return side.slice(0,3).filter(x=>sign*x.value>=.55*sign*side[0].value);
 });
}
function makeLandscape(svg,components){
 const NS="http://www.w3.org/2000/svg",labels={arboles:"Bosque",cascadas:"Cascadas",estructuras:"Construcciones",flores:"Flores",lagos:"Lagos",mar:"Mar",montanas:"Montañas",nieve:"Nieve",nubes:"Nubes",rios:"Ríos",rocas:"Rocas",sol:"Sol"};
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
 const art=document.getElementById("landscape"),hud=document.getElementById("landscapeLegend"),mode=document.getElementById("landscapeMode");
 const neg=node("use",{"mask":"url(#ls-left)"}),pos=node("use",{"mask":"url(#ls-right)"});
 art.append(neg,pos);
 let prior="";
 const describe=side=>side.length?side.map(x=>labels[x.key]+" ("+(x.value>=0?"+":"")+x.value.toFixed(2)+")").join(" · "):"Sin motivo dominante";
 function render(m,n,angle){
  const v=mode.value==="vertical",poles=landscapePoles(components,m,n,angle,v);
  art.style.display=mode.value==="off"?"none":"";
  hud.hidden=mode.value==="off";
  const keys=poles.map(p=>p[0]?.key||"neutral");
  const signature=[v,...keys].join("|");
  if(signature!==prior){
   neg.setAttribute("href","landscapes.svg#ls-scene-"+keys[0]);pos.setAttribute("href","landscapes.svg#ls-scene-"+keys[1]);
   neg.setAttribute("mask",v?"url(#ls-bottom)":"url(#ls-left)");pos.setAttribute("mask",v?"url(#ls-top)":"url(#ls-right)");
   prior=signature;
  }
  const left=document.getElementById("landscapeNegative"),right=document.getElementById("landscapePositive");
  left.textContent=(v?"Abajo":"Izquierda")+" · "+describe(poles[0]);
  right.textContent=(v?"Arriba":"Derecha")+" · "+describe(poles[1]);
  art.dataset.negative=keys[0];art.dataset.positive=keys[1];
 }
 return render;
}
