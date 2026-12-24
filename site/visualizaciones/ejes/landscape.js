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
 const art=document.getElementById("landscape"),hud=document.getElementById("landscapeLegend"),mode=document.getElementById("landscapeMode");
 const layers=Object.fromEntries(Object.keys(wedges).map(side=>{
  const group=node("g",{"data-side":side}),scene=node("use",{});group.append(scene);art.append(group);
  return [side,{group,scene}];
 }));
 // Crop the original scenes toward the focal motif in the narrow upper/lower
 // wedges; the mask remains in graph coordinates, never transformed.
 const focalY={neutral:230,arboles:270,montanas:160,nieve:200,mar:260,lagos:275,rios:290,cascadas:265,flores:335,estructuras:272,nubes:145,rocas:320,sol:172};
 let prior="";
 const describe=side=>side.length?side.map(x=>labels[x.key]+" ("+(x.value>=0?"+":"")+x.value.toFixed(2)+")").join(" · "):"Sin motivo dominante";
 function render(m,n,angle){
  const h=landscapePoles(components,m,n,angle,false),v=landscapePoles(components,m,n,angle,true);
  const poles={left:h[0],right:h[1],bottom:v[0],top:v[1]},choice=mode.value,quad=choice==="cross";
  const visible={left:quad||choice==="horizontal",right:quad||choice==="horizontal",bottom:quad||choice==="vertical",top:quad||choice==="vertical"};
  art.style.display=choice==="off"?"none":"";
  hud.hidden=choice==="off";
  const keys=Object.fromEntries(Object.entries(poles).map(([side,p])=>[side,p[0]?.key||"neutral"]));
  const signature=[choice,...Object.values(keys)].join("|");
  if(signature!==prior){
   for(const [side,{group,scene}] of Object.entries(layers)){
    const key=keys[side];
    group.style.display=visible[side]?"":"none";
    group.setAttribute("mask","url(#ls-"+(quad?"x-":"")+side+")");
    scene.setAttribute("href","landscapes.svg#ls-scene-"+key);
    // Shift the feature toward its own pole instead of showing only the sky.
    const shift=side==="top"?90-focalY[key]*1.10:side==="bottom"?320-focalY[key]*1.10:0;
    if((side==="top"||side==="bottom")&&quad)scene.setAttribute("transform","translate(-22 "+shift+") scale(1.1)");
    else scene.removeAttribute("transform");
   }
   prior=signature;
  }
  const vertical=choice==="vertical";
  document.getElementById("landscapeNegative").textContent=(vertical?"Abajo":"Izquierda")+" · "+describe(vertical?v[0]:h[0]);
  document.getElementById("landscapePositive").textContent=(vertical?"Arriba":"Derecha")+" · "+describe(vertical?v[1]:h[1]);
  const bottom=document.getElementById("landscapeBottom"),top=document.getElementById("landscapeTop");
  bottom.hidden=!quad;top.hidden=!quad;
  bottom.textContent="Abajo · "+describe(v[0]);top.textContent="Arriba · "+describe(v[1]);
  for(const [side,key] of Object.entries(keys))art.dataset[side]=key;
  art.dataset.negative=vertical?keys.bottom:keys.left;art.dataset.positive=vertical?keys.top:keys.right;
 }
 return render;
}
