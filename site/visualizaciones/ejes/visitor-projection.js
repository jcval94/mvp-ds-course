"use strict";
// Offline transform for an image represented in the same 12 motif families.
// Uses the frozen catalog: visitor estimates never alter fit or original points.
function createVisitorProjection(base,ext){
 const keys=Object.keys(ext.components[0].weights);
 if(keys.length!==12||base.points.length!==381||ext.components.length!==12||ext.scores.length!==381)throw new Error("projection contract");
 const n=base.points.length,known=new Set(keys),rows=new Map(ext.scores.map(p=>[p.id,p.values]));
 if(rows.size!==n)throw new Error("duplicate scores");
 const means=Object.fromEntries(keys.map(k=>[k,base.points.filter(p=>p.motifs.includes(k)).length/n]));
 const scales=Object.fromEntries(keys.map(k=>[k,Math.sqrt(means[k]*(1-means[k]))]));
 if(keys.some(k=>!(scales[k]>0))||ext.components.some(c=>Object.keys(c.weights).length!==12||keys.some(k=>!Number.isFinite(c.weights[k]))))throw new Error("projection weights");
 function project(motifs){
  // Inputs are binary indicators or *calibrated* expected indicators, never
  // raw softmax/similarity scores. A supplied image has no effect on the fit.
  if(Object.keys(motifs).length!==12||keys.some(k=>!Number.isFinite(motifs[k])||motifs[k]<0||motifs[k]>1))throw new Error("motif vector");
  return ext.components.map(c=>keys.reduce((sum,k)=>sum+(motifs[k]-means[k])/scales[k]*c.weights[k],0));
 }
 const unique=new Set;
 let maxError=0;
 for(const p of base.points){
  if(unique.has(p.id)||p.motifs.some(k=>!known.has(k))||new Set(p.motifs).size!==p.motifs.length)throw new Error("projection base");
  unique.add(p.id);
  const original=rows.get(p.id);
  if(!original||original.length!==12||original.some(v=>!Number.isFinite(v)))throw new Error("projection roster");
  const reconstructed=project(Object.fromEntries(keys.map(k=>[k,+p.motifs.includes(k)])));
  maxError=Math.max(maxError,...reconstructed.map((v,i)=>Math.abs(v-original[i])));
 }
 if(maxError>1e-9)throw new Error("projection mismatch");
 function nearest(values,count=5){
  if(values.length!==12||values.some(v=>!Number.isFinite(v)))throw new Error("visitor scores");
  return base.points.map(p=>({id:p.id,label:p.label,distance:Math.hypot(...rows.get(p.id).map((v,i)=>v-values[i]))}))
   .sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,count);
 }
 return {keys,means,scales,maxError,project,nearest};
}
