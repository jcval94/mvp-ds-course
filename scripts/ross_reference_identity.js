"use strict";
// Browser counterpart for offline reference matching. Not loaded by the
// public gallery until an approved reference catalog exists. No network.
const RossReferenceIdentity=(()=>{
 const METHOD="ross-reference-phash-dhash-v1",CROPS=[1,.90,.80];
 const dct=Array.from({length:8},(_,k)=>Array.from({length:32},(_,n)=>Math.cos(Math.PI*(n+.5)*k/32)*(k===0?1/Math.sqrt(2):1)));
 function pixels(image,sx,sy,sw,sh,w,h){
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingQuality="high";
  ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(image,sx,sy,sw,sh,0,0,w,h);
  const rgb=ctx.getImageData(0,0,w,h).data;
  return Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{const i=4*(y*w+x);return Math.round(.299*rgb[i]+.587*rgb[i+1]+.114*rgb[i+2])}));
 }
 const bitsToHex=bits=>bits.reduce((a,b)=>(a<<1n)|BigInt(b?1:0),0n).toString(16).padStart(16,"0");
 function imageHash(image,sx,sy,sw,sh){
  const g=pixels(image,sx,sy,sw,sh,32,32);
  const temp=dct.map(row=>Array.from({length:32},(_,x)=>row.reduce((s,v,y)=>s+v*g[y][x],0)));
  const co=temp.flatMap(row=>dct.map(d=>d.reduce((s,v,x)=>s+v*row[x],0))).slice(1);
  const med=[...co].sort((a,b)=>a-b)[Math.floor(co.length/2)];
  const d=pixels(image,sx,sy,sw,sh,9,8),diff=d.flatMap(row=>row.slice(1).map((v,i)=>v>row[i]));
  return [bitsToHex(co.map(v=>v>=med)),bitsToHex(diff)];
 }
 const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,"0")).join("");
 async function features(file){
  const sha=hex(await crypto.subtle.digest("SHA-256",await file.arrayBuffer()));
  const image=await createImageBitmap(file,{imageOrientation:"from-image"});
  try{
   const w=image.width,h=image.height;if(!w||!h)throw Error("decode");
   return {sha256:sha,hashes:CROPS.map(k=>{const cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k));return imageHash(image,Math.floor((w-cw)/2),Math.floor((h-ch)/2),cw,ch)})};
  }finally{image.close()}
 }
 function pop(x){let n=0;while(x){x&=x-1n;n++}return n}
 const dist=(a,b)=>Math.min(...a.hashes.flatMap(x=>b.hashes.map(y=>pop(BigInt("0x"+x[0])^BigInt("0x"+y[0]))+pop(BigInt("0x"+x[1])^BigInt("0x"+y[1])))));
 function rank(q,idx){
  if(idx?.schema!==1||idx?.method!==METHOD||!Array.isArray(idx.records))throw Error("index version");
  const exact=idx.records.filter(r=>r.sha256===q.sha256).map(r=>r.id).sort();
  if(exact.length)return {exact,ranked:exact.map(id=>({id,distance:0}))};
  return {exact,ranked:idx.records.map(r=>({id:r.id,distance:dist(q,r)})).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id))};
 }
 function decide(r,maxDistance=18,minMargin=10){
  const {exact,ranked}=r;
  if(exact.length===1)return {status:"SAME_FILE",id:exact[0],distance:0};
  if(exact.length>1)return {status:"AMBIGUOUS",ids:exact};
  if(!ranked.length)return {status:"NO_REFERENCE"};
  const first=ranked[0],margin=(ranked[1]?.distance??127)-first.distance;
  if(first.distance>maxDistance)return {status:"NO_MATCH",distance:first.distance,margin};
  if(margin<minMargin)return {status:"AMBIGUOUS",distance:first.distance,margin,ids:ranked.filter(x=>x.distance-first.distance<minMargin).map(x=>x.id)};
  return {status:"LIKELY_SAME_IMAGE",id:first.id,distance:first.distance,margin};
 }
 return {features,dist,rank,decide,METHOD};
})();
if(typeof module!=="undefined")module.exports=RossReferenceIdentity;
