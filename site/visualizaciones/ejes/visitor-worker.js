"use strict";
// All input pixels stay inside this worker. Only immutable inference assets are fetched.
const CDN="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
const MODEL="https://huggingface.co/Xenova/siglip-base-patch16-224/resolve/4649052661e53c7000355844105f8a1792088239/onnx/vision_model_quantized.onnx";
const WASM_SHA="71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4";
const hex=buffer=>Array.from(new Uint8Array(buffer),v=>v.toString(16).padStart(2,"0")).join("");
let loaded;
async function verified(url,hash,expectedBytes){
 const options={credentials:"omit",referrerPolicy:"no-referrer",redirect:"follow"};
 const response=await fetch(url,options);if(!response.ok)throw Error("download");
 const bytes=await response.arrayBuffer();
 if(expectedBytes&&bytes.byteLength!==expectedBytes)throw Error("length");
 if(hex(await crypto.subtle.digest("SHA-256",bytes))!==hash)throw Error("integrity");
 return bytes;
}
async function prepare(id){
 const configResponse=await fetch("visitor-model.json");if(!configResponse.ok)throw Error("config");
 const c=await configResponse.json();
 if(c.schema!==1||c.labels.length!==12||c.weights.length!==12||c.thresholds.length!==12||c.weights.some(w=>w.length!==768||w.some(x=>!Number.isFinite(x)))||c.thresholds.some(x=>!Number.isFinite(x)))throw Error("config");
 const [wasm,weights]=await Promise.all([
  verified(CDN+"ort-wasm-simd-threaded.wasm",WASM_SHA),verified(MODEL,c.sha256,c.bytes)
 ]);
 postMessage({id,phase:"initializing"});
 // Pinned small JS/MJS files are served from this site. Avoid executing remote
 // JavaScript and the blob-module loader deadlock seen during Chromium QA.
 importScripts("ort.wasm.min.js");ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.initTimeout=30000;
 ort.env.wasm.wasmPaths={mjs:new URL("ort-wasm-simd-threaded.mjs",self.location.href).href};
 ort.env.wasm.wasmBinary=wasm;
 const session=await ort.InferenceSession.create(weights,{executionProviders:["wasm"],graphOptimizationLevel:"basic"});
 return {session,c};
}
self.onmessage=async({data})=>{
 const {id,pixels}=data;
 try{
  if(!(pixels instanceof Float32Array)||pixels.length!==3*224*224)throw Error("pixels");
  if(!loaded)loaded=prepare(id).catch(e=>{loaded=null;throw e});
  const {session,c}=await loaded;
  postMessage({id,phase:"analyzing"});
  const result=await session.run({pixel_values:new ort.Tensor("float32",pixels,[1,3,224,224])});
  const raw=result.pooler_output.data,norm=Math.hypot(...raw);
  if(raw.length!==768||!Number.isFinite(norm)||norm===0)throw Error("embedding");
  const flags=Object.fromEntries(c.labels.map((label,i)=>{
   const score=c.weights[i].reduce((total,w,j)=>total+w*raw[j]/norm,0);
   return [label,Number(score>=c.thresholds[i])];
  }));
  postMessage({id,flags});
 }catch(e){console.warn("Local vision:", e.message);postMessage({id,error:"No se pudo cargar o ejecutar el modelo local."})}
};
