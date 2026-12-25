"""Browser UI contract with deterministic worker fixtures; real weights are tested separately."""
import hashlib
import json
import shutil
from playwright.sync_api import sync_playwright
from harness.config import ROOT
from harness.smoke import _serve
HERE=ROOT/"site/visualizaciones/ejes"
def test_visitor_pins_and_parameters():
    expected={
      "ort.wasm.min.js":"65e09376df69107e881b5c34d2d37aed333a366b6d941073ec518168e269b87d",
      "ort-wasm-simd-threaded.mjs":"6e2180c97c109434ba67f1b83454cc48c5f812e79990094ed0cc3cffeabe18b0"}
    for name,digest in expected.items():assert hashlib.sha256((HERE/name).read_bytes()).hexdigest()==digest
    config=json.loads((HERE/"visitor-model.json").read_text())
    assert config["sha256"]=="ef14a954f3d57e1806666432bd9785004c1dc27100aa260eee0cb0f10a5de058"
    assert len(config["labels"])==len(config["thresholds"])==len(config["weights"])==12
    assert all(len(w)==768 for w in config["weights"])

def test_visitor_upload_placement_and_travel(tmp_path):
    import struct,zlib
    def chunk(kind,data):
        return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data))
    file=tmp_path/"test.png"
    file.write_bytes(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",2,2,8,6,0,0,0))+chunk(b"IDAT",zlib.compress((b"\0"+b"\xff\x80\x00\xff"*2)*2))+chunk(b"IEND",b""))
    portal=tmp_path/"dist";shutil.copytree(ROOT/"site/visualizaciones",portal/"visualizaciones");shutil.copytree(ROOT/"design",portal/"design");shutil.copy2(ROOT/"site/styles.css",portal/"styles.css")
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in (320,390,1440):
                context=browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce")
                external=[];errors=[]
                context.route("https://**/*",lambda route:(external.append(route.request.url),route.abort()))
                context.route("**/visitor-worker.js",lambda route:route.fulfill(content_type="application/javascript",body="""self.onmessage=({data})=>{
                  const flags=Object.fromEntries(["arboles","cascadas","estructuras","flores","lagos","mar","montanas","nieve","nubes","rios","rocas","sol"].map(k=>[k,Number(["montanas","nieve","rocas"].includes(k))]));
                  postMessage({id:data.id,phase:"downloading",loaded:1048576,total:2097152});
                  setTimeout(()=>postMessage({id:data.id,phase:"initializing"}),350);
                  setTimeout(()=>postMessage({id:data.id,phase:"analyzing"}),700);
                  setTimeout(()=>postMessage({id:data.id,flags}),1100);}"""))
                page=context.new_page();page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(base+"visualizaciones/ejes/")
                page.locator("#experience").wait_for(state="visible")
                assert page.locator("#points circle").count()==381
                assert page.locator("#visitorPoint polygon").count()==0
                assert external==[]
                page.locator("#visitorFile").set_input_files(str(file))
                page.locator("#visitorLoading").wait_for(state="visible")
                page.wait_for_function("document.querySelector('#visitorLoadingPhase').textContent.includes('Descargando')")
                page.wait_for_function("document.querySelector('#visitorLoadingProgress').value===1048576")
                page.wait_for_function("document.querySelector('#visitorLoadingPhase').textContent.includes('Inicializando')")
                page.wait_for_function("document.querySelector('#visitorLoadingPhase').textContent.includes('Analizando')")
                page.wait_for_function("!document.querySelector('#visitorFile').disabled",timeout=20000)
                assert not page.locator("#visitorLoading").is_visible()
                assert page.locator("#visitorPoint polygon").count()==1,page.locator("#visitorStatus").inner_text()
                assert page.locator("#pick").input_value()=="__visitor"
                assert page.evaluate("document.activeElement.id==='mapStage'")
                assert page.evaluate("""()=>{const m=document.querySelector('.map svg').getBoundingClientRect();return m.top>=0&&m.bottom<=innerHeight+1}""")
                assert page.locator("#selectedID").inner_text().startswith("Estimación automática")
                assert page.locator("#localPreview").is_visible()
                assert page.locator("#visitorNearList li").count()==5
                assert page.locator("#points circle").count()==381
                assert page.locator("#nearestTitle").inner_text()
                assert page.locator("#nearestLink").get_attribute("href").startswith("https://www.twoinchbrush.com/images/painting")
                assert page.locator("#nearestPreview").is_hidden()
                assert page.locator("#nearestPlaceholder").is_visible()
                assert page.evaluate("""async ()=>{
                  const base=await fetch('../data/ross-pca.json').then(r=>r.json()),ext=await fetch('../data/ross-pca-12.json').then(r=>r.json());
                  const proj=createVisitorProjection(base,ext),flags=Object.fromEntries(proj.keys.map(k=>[k,+['montanas','nieve','rocas'].includes(k)]));
                  const nearby=proj.nearest(proj.project(flags),381),first=nearby[0],ties=nearby.filter(v=>Math.abs(v.distance-first.distance)<1e-9);
                  return document.querySelector('#nearestTitle').textContent===first.id+' · '+first.label&&document.querySelector('#nearestTies').options.length===ties.length&&document.querySelector('#nearestTies').hidden===(ties.length<2)
                }""")
                a=page.locator("#visitorPoint polygon").get_attribute("points")
                page.locator("#travel").click()
                assert page.locator("#visitorPoint polygon").get_attribute("points")!=a
                assert page.locator("#trace polyline").count()==1
                page.locator("#nearestSelect").click()
                assert page.locator("#pick").input_value()!="__visitor"
                assert page.locator("#visitorPoint polygon").count()==1
                page.locator("#localFile").set_input_files(str(file))
                assert page.locator("#nearestPreview").is_visible()
                assert page.locator("#nearestPreview").get_attribute("src").startswith("blob:")
                page.locator("#pick").select_option("__visitor")
                assert page.locator("#visitorNeighbors").is_visible()
                # Cancel a replacement without losing the existing result.
                page.locator("#visitorFile").set_input_files(str(file))
                page.locator("#visitorLoading").wait_for(state="visible")
                page.locator("#visitorCancel").click()
                assert not page.locator("#visitorLoading").is_visible()
                assert page.locator("#visitorPoint polygon").count()==1
                assert page.locator("#nearestPreview").is_visible()
                assert page.locator("#visitorFile").is_enabled()
                assert page.locator("#travel").is_enabled()
                # Invalid input produces an accessible error and can be dismissed.
                page.locator("#visitorFile").set_input_files({"name":"bad.png","mimeType":"image/png","buffer":b"bad"})
                page.wait_for_function("document.querySelector('#visitorLoadingTitle').textContent==='No se pudo ubicar la imagen'")
                page.locator("#visitorCancel").click()
                assert page.locator("#visitorPoint polygon").count()==1
                assert page.locator("#visitorFile").is_enabled()
                page.locator("#visitorClear").click()
                assert page.locator("#visitorPoint polygon").count()==0
                assert page.locator("#points circle").count()==381
                assert not page.locator("#visitorNeighbors").is_visible()
                assert external==[] and errors==[]
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
                context.close()
            browser.close()
    finally:server.shutdown()
