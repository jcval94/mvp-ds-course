"use strict";
// Decode locally, normalize RGB like the pinned SigLIP image processor, and
// transfer only the bounded tensor to a same-origin worker. No upload request.
function makeVisitorVision(){
 let worker=null,seq=0,pending=null,generation=0;
 function discard(){generation++;if(worker)worker.terminate();worker=null;if(pending){pending.reject(Error("cancelled"));clearTimeout(pending.timer);pending=null}}
 async function analyze(file,progress){
  if(pending)discard();
  const epoch=++generation;
  if(!["image/png","image/jpeg","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024||file.size===0)throw Error("Elige una imagen PNG, JPEG, WebP o AVIF de hasta 10 MB.");
  progress("decoding");
  let bmp;
  try{bmp=await createImageBitmap(file,{imageOrientation:"from-image",resizeWidth:224,resizeHeight:224,resizeQuality:"high"})}catch(_){throw Error("No pude leer esta imagen.")}
  if(epoch!==generation){bmp.close();throw Error("cancelled")}
  const canvas=document.createElement("canvas");canvas.width=canvas.height=224;
  const context=canvas.getContext("2d",{willReadFrequently:true});
  context.fillStyle="#fff";context.fillRect(0,0,224,224);context.drawImage(bmp,0,0,224,224);bmp.close();
  const rgba=context.getImageData(0,0,224,224).data,px=new Float32Array(3*224*224),n=224*224;
  for(let i=0;i<n;i++)for(let channel=0;channel<3;channel++)px[channel*n+i]=rgba[i*4+channel]/127.5-1;
  if(!worker){progress("downloading");worker=new Worker("visitor-worker.js")}const id=++seq;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{pending=null;discard();reject(Error("La descarga o el análisis tardaron demasiado."))},180000);
   pending={reject,timer};worker.onmessage=({data})=>{
    if(data.id!==id)return;if(data.phase){progress(data.phase,data);return}
    clearTimeout(timer);pending=null;
    if(data.error){discard();reject(Error(data.error));return}
    resolve(data.flags);
   };
   worker.onerror=()=>{clearTimeout(timer);pending=null;discard();reject(Error("El navegador no pudo ejecutar el modelo de visión."))};
   worker.postMessage({id,pixels:px},[px.buffer]);
  });
 }
 return {analyze,discard};
}
