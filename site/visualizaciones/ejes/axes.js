"use strict";
// Incrustada en la galería (?embebido=1): sin encabezado propio, la galería ya lo muestra.
if(new URLSearchParams(location.search).has("embebido"))document.documentElement.classList.add("embebido");
(async()=>{
  const status=document.getElementById("status");
  try{
    const response=await fetch("../catalog.json");if(!response.ok)throw new Error("catalog");
    const catalog=await response.json();
    const base=catalog.entries.find(e=>e.id==="ross-pca"&&e.renderer==="pca-cinema-v1");
    const ext=catalog.entries.find(e=>e.id==="ross-pca-12"&&e.renderer==="pca-axes-v1");
    function approved(e,path){return e&&e.kind==="episode"&&e.data===path&&e.approval?.status==="PUBLICATION_APPROVED"&&e.approval.data_sha256===e.sha256&&e.approval.research_commit===e.source.revision}
    if(!approved(base,"data/ross-pca.json")||!approved(ext,"data/ross-pca-12.json"))throw new Error("approval");
    async function checked(e){
      const r=await fetch("../"+e.data);if(!r.ok)throw new Error("data");
      const bytes=await r.arrayBuffer(),sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
      if(sha!==e.sha256)throw new Error("hash");return JSON.parse(new TextDecoder().decode(bytes));
    }
    const [b,x,linkResponse]=await Promise.all([checked(base),checked(ext),fetch("../cinema/links.json")]);
    if(x.status!=="MEASURED_PENDING_REVIEW"||x.base_package_sha256!==base.sha256||x.source_commit!==ext.source.revision||x.dataset_sha256!==b.dataset_sha256||x.scores.length!==381||x.components.length!==12)throw new Error("contract");
    const index=linkResponse.ok?await linkResponse.json():{links:{}};
    runAxes(b,x,index);
  }catch(_){status.textContent="No se pudo verificar el mapa de 12 componentes. Regresa al catálogo e inténtalo más tarde.";}
})();
