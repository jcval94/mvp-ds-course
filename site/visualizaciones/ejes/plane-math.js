"use strict";
// Orthogonal changes of the viewing frame in the original 12-dimensional score space.
const planeDot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
const planeNorm=a=>Math.hypot(...a);
const planeUnit=a=>{const n=planeNorm(a);return a.map(x=>x/n)};
const planeAxis=(i,dim=12)=>Array.from({length:dim},(_,k)=>+(i===k));
const planeBasis=(m,n,angle=0)=>{
 const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180),x=planeAxis(m),y=planeAxis(n);
 return [x.map((v,i)=>v*c+y[i]*s),x.map((v,i)=>-v*s+y[i]*c)];
};
const planeProject=(scores,basis)=>basis.map(v=>planeDot(scores,v));
const planeVariance=(rat,basis)=>basis.map(v=>v.reduce((sum,x,i)=>sum+rat[i]*x*x,0));
function planeRotation(from,to,fixed=[]){
 const a=planeUnit(from),b=planeUnit(to),cos=Math.max(-1,Math.min(1,planeDot(a,b)));
 const residual=b.map((x,i)=>x-cos*a[i]),length=planeNorm(residual);
 if(length<1e-12&&cos>0)return {angle:0,apply:v=>v.slice()};
 // Antipodal targets have many routes. Pick a deterministic, perpendicular PC.
 let tangent;
 if(length>=1e-12)tangent=planeUnit(residual);
 else{
  const avoid=[...fixed,a];
  const candidates=a.map((_,k)=>avoid.reduce((v,q)=>{const d=planeDot(v,q);return v.map((x,i)=>x-d*q[i])},planeAxis(k,a.length)));
  candidates.sort((x,y)=>planeNorm(y)-planeNorm(x));tangent=planeUnit(candidates[0]);
 }
 const angle=length<1e-12?Math.PI:Math.atan2(length,cos);
 return {angle,axes:[a,tangent],apply:(v,f)=>{
  const theta=f*angle,c=Math.cos(theta),s=Math.sin(theta),x=planeDot(v,a),y=planeDot(v,tangent);
  return v.map((z,i)=>z+((c-1)*x-s*y)*a[i]+(s*x+(c-1)*y)*tangent[i]);
 }};
}
function planeTravel(from,to){
 // First rotate the entire frame until the horizontal vector meets its target.
 // Then rotate the vertical vector inside the orthogonal complement of the first.
 const first=planeRotation(from[0],to[0]),mid=from.map(v=>first.apply(v,1));
 const second=planeRotation(mid[1],to[1],[to[0]]),total=first.angle+second.angle;
 const ease=t=>t*t*(3-2*t);
 // Disjoint rotation planes commute: turn both directions at once. This is
 // the common case when all four endpoint PCs differ.
 const simultaneous=first.axes&&second.axes&&first.axes.every(a=>second.axes.every(b=>Math.abs(planeDot(a,b))<1e-10));
 return fraction=>{
  if(fraction<=0)return from.map(v=>v.slice());
  if(fraction>=1||total<1e-12)return to.map(v=>v.slice());
  if(simultaneous){const f=ease(fraction);return from.map(v=>second.apply(first.apply(v,f),f))}
  const distance=fraction*total;
  if(distance<first.angle)return from.map(v=>first.apply(v,ease(distance/first.angle)));
  return mid.map(v=>second.apply(v,ease((distance-first.angle)/second.angle)));
 };
}

// Round-robin circuit over all 66 unordered pairs. Every neighboring pair,
// including the wraparound, uses four distinct PCs, so both axes travel.
function explorationRoute(){
 const ring=[0,2,4,6,8,10,11,9,7,5,3,1],route=[];
 const disjoint=(a,b)=>!a.some(x=>b.includes(x));
 for(let round=0;round<11;round++){
  const pairs=Array.from({length:6},(_,i)=>[ring[i],ring[11-i]].sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]);
  if(route.length){
   const i=pairs.findIndex(p=>disjoint(p,route.at(-1)));
   [pairs[0],pairs[i]]=[pairs[i],pairs[0]];
  }
  if(round===10&&!disjoint(pairs.at(-1),route[0])){
   const i=pairs.findIndex((p,j)=>j>0&&disjoint(p,route[0]));
   [pairs[5],pairs[i]]=[pairs[i],pairs[5]];
  }
  route.push(...pairs);
  ring.splice(1,0,ring.pop());
 }
 return route;
}
