"""Public extension: transform points, preserve identity and never upload image fixtures."""
import base64
import shutil
import math
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright
from harness.config import ROOT
from harness.smoke import _serve

PNG=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aKv8AAAAASUVORK5CYII=")

@pytest.fixture
def portal(tmp_path):
    root=tmp_path/"dist"
    shutil.copytree(ROOT/"site/visualizaciones",root/"visualizaciones")
    shutil.copytree(ROOT/"design",root/"design")
    for name in ("styles.css","favicon.svg"):shutil.copy2(ROOT/"site"/name,root/name)
    return root

@pytest.mark.parametrize("width,prefix",[(390,"/"),(1440,"/mvp-ds-course/")])
def test_axes_identity_rotation_local_image(portal,width,prefix):
    server,base=_serve(portal,prefix)
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            p=b.new_page(viewport={"width":width,"height":900},has_touch=width==390,reduced_motion="reduce")
            errors=[];requests=[]
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.on("request",lambda r:requests.append(r.url))
            p.goto(base+"visualizaciones/")
            p.locator('a[href="ejes/"]').click()
            p.locator("#experience").wait_for(state="visible")
            assert p.locator("#points circle").count()==381
            assert p.locator(".toolbar button").count()==2
            assert p.locator("#resetPlane").is_disabled()
            assert p.locator("#travel").inner_text()=="Explorar"
            assert "Bosque ↔ Mar" in p.locator("#directionX").inner_text()
            assert "Lago ↔ Río" in p.locator("#directionY").inner_text()
            assert p.locator("#pick").input_value()=="S23E12"
            p.locator("#localFile").set_input_files({"name":"fixture.png","mimeType":"image/png","buffer":PNG})
            p.locator("#localPreview").wait_for(state="visible")
            old_image=p.locator("#localPreview").get_attribute("src")
            e=p.locator('[data-id="S23E12"]')
            x,y=float(e.get_attribute("cx")),float(e.get_attribute("cy"))
            axes=p.locator("#axes line").evaluate_all("(els)=>els.map(e=>[e.getAttribute('x1'),e.getAttribute('y1'),e.getAttribute('x2'),e.getAttribute('y2')])")
            p.locator("#travel").click()
            rx,ry=float(e.get_attribute("cx")),float(e.get_attribute("cy"))
            assert (x,y)!=(rx,ry) and axes==p.locator("#axes line").evaluate_all("(els)=>els.map(e=>[e.getAttribute('x1'),e.getAttribute('y1'),e.getAttribute('x2'),e.getAttribute('y2')])")
            assert p.locator("#plane").inner_text()=="PC3 × PC4"
            assert p.locator("#routeStep").inner_text()=="Plano 2 de 66"
            assert p.locator("#pick").input_value()=="S23E12"
            assert p.locator("#localPreview").get_attribute("src")==old_image
            trace=p.locator("#trace polyline")
            assert trace.count()==1
            coords=trace.get_attribute("points").split(" ")
            assert all(math.isclose(float(k),v,abs_tol=1e-7) for k,v in zip(coords[0].split(","),(x,y)))
            assert all(math.isclose(float(k),v,abs_tol=1e-7) for k,v in zip(coords[-1].split(","),(rx,ry)))
            p.locator("#travel").click()
            assert p.locator("#plane").inner_text()=="PC5 × PC6"
            assert trace.count()==2 and trace.last.get_attribute("data-episode")=="S23E12"
            p.locator("#travel").click();p.locator("#travel").click()
            assert trace.count()==3
            p.locator("#pick").select_option("S01E06");assert p.locator("#localPreview").is_hidden()
            assert trace.count()==3 and all(v=="S01E06" for v in trace.evaluate_all("(els)=>els.map(e=>e.dataset.episode)"))
            p.locator("#pick").select_option("S23E12");assert p.locator("#localPreview").get_attribute("src")==old_image
            # Return to the exact original coordinates, keeping the selected episode,
            # image and continuous last-three journey history. Explore restarts at plane 2.
            p.locator("#resetPlane").click()
            assert p.locator("#plane").inner_text()=="PC1 × PC2"
            assert p.locator("#routeStep").inner_text()=="Plano 1 de 66"
            assert p.locator("#resetPlane").is_disabled()
            assert p.locator("#pick").input_value()=="S23E12"
            assert p.locator("#localPreview").get_attribute("src")==old_image
            assert float(e.get_attribute("cx"))==x and float(e.get_attribute("cy"))==y
            assert trace.count()==3 and trace.last.get_attribute("data-episode")=="S23E12"
            p.locator("#travel").click();assert p.locator("#plane").inner_text()=="PC3 × PC4"
            p.locator("#clearImage").click();assert p.locator("#localPreview").is_hidden()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth") and not errors
            assert all(r.startswith(base) or r.startswith("blob:") for r in requests)
            p.route("**/data/ross-pca-12.json",lambda route:route.fulfill(json={}))
            p.reload();p.get_by_text("No se pudo verificar el mapa",exact=False).wait_for()
            assert p.locator("#experience").is_hidden()
            b.close()
    finally:server.shutdown()

def test_axes_transition_persists_trace(portal):
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch();p=b.new_page(viewport={"width":1440,"height":900},reduced_motion="no-preference")
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for(state="visible")
            p.locator("#travel").click()
            p.wait_for_timeout(650)
            assert p.locator("#travelProgress").is_visible() and p.locator("#travel").is_disabled()
            # The in-flight frame, points, variance, and background all use the same 12D basis.
            assert p.evaluate("""async ()=>{
              const d=await fetch('../data/ross-pca-12.json').then(r=>r.json());
              const points=document.getElementById('points'),x=JSON.parse(points.dataset.basisX),y=JSON.parse(points.dataset.basisY);
              const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),scale=188/Math.max(...d.scores.map(p=>Math.hypot(...p.values)));
              if(Math.abs(dot(x,y))>1e-9||Math.abs(dot(x,x)-1)>1e-9||Math.abs(dot(y,y)-1)>1e-9)return false;
              if(x.filter(v=>Math.abs(v)>.001).length+y.filter(v=>Math.abs(v)>.001).length<=2)return false;
              for(const rec of d.scores){
                const circle=points.querySelector('[data-id="'+rec.id+'"]');
                if(Math.abs(+circle.getAttribute('cx')-(220+scale*dot(rec.values,x)))>1e-7||
                   Math.abs(+circle.getAttribute('cy')-(210-scale*dot(rec.values,y)))>1e-7)return false;
              }
              const art=document.getElementById("landscape");
              const h=landscapeDirections(d.components,x),v=landscapeDirections(d.components,y);
              return art.dataset.left===(h[0][0]?.key||"neutral")&&art.dataset.right===(h[1][0]?.key||"neutral")&&
                     art.dataset.bottom===(v[0][0]?.key||"neutral")&&art.dataset.top===(v[1][0]?.key||"neutral");
            }""")
            assert p.locator("#trace polyline").count()==1
            p.locator("#travelProgress").wait_for(state="hidden",timeout=10000)
            assert p.locator("#travel").is_enabled()
            assert p.locator("#trace polyline").count()==1
            assert p.locator("#plane").inner_text()=="PC3 × PC4"
            assert p.evaluate("""async ()=>{
              const d=await fetch('../data/ross-pca-12.json').then(r=>r.json());
              const v=d.scores.find(p=>p.id==='S23E12').values,scale=188/Math.max(...d.scores.map(p=>Math.hypot(...p.values)));
              const actual=document.querySelector('#trace .trace-active').getAttribute('points').split(' ').map(s=>s.split(',').map(Number));
              return actual.every(([x,y],i)=>{
                const q=planeProject(v,planeTravel(planeBasis(0,1),planeBasis(2,3))(i/32));
                return Math.abs(x-(220+q[0]*scale))<1e-7&&Math.abs(y-(210-q[1]*scale))<1e-7;
              });
            }""")
            assert p.locator("#pick").input_value()=="S23E12"
            p.locator("#resetPlane").click()
            p.wait_for_function("document.querySelector('#travelProgress').value>0")
            assert p.locator("#resetPlane").is_disabled()
            p.locator("#travelProgress").wait_for(state="hidden",timeout=10000)
            assert p.locator("#plane").inner_text()=="PC1 × PC2"
            assert p.locator("#routeStep").inner_text()=="Plano 1 de 66"
            assert p.locator("#trace polyline").count()==2
            assert p.locator("#pick").input_value()=="S23E12"
            assert p.locator("#resetPlane").is_disabled()
            assert p.locator("#travel").is_enabled()
            b.close()
    finally:server.shutdown()

@pytest.mark.parametrize("width",[390,1440])
def test_landscapes_follow_signed_rotated_weights(portal,width):
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            p=b.new_page(viewport={"width":width,"height":1000},reduced_motion="reduce")
            requests=[];errors=[]
            p.on("request",lambda r:requests.append(r.url));p.on("pageerror",lambda e:errors.append(str(e)))
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for(state="visible")
            art=p.locator("#landscape")
            initial=p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            assert art.get_attribute("data-negative")=="arboles"
            assert art.get_attribute("data-positive")=="mar"
            assert "Montañas" in p.locator("#landscapeNegative").inner_text()
            assert "Mar" in p.locator("#landscapePositive").inner_text()
            assert art.locator("g[data-side]").count()==4
            assert art.locator("use").count()==52
            assert p.locator("#landscapeMode").input_value()=="cross"
            assert art.get_attribute("data-bottom")=="lagos"
            assert art.get_attribute("data-top")=="rios"
            assert "Abajo" in p.locator("#landscapeBottom").inner_text()
            assert "Arriba" in p.locator("#landscapeTop").inner_text()
            assert art.locator("g[data-side]").evaluate_all("(els)=>els.every(e=>e.getAttribute('mask').startsWith('url(#ls-x-')&&getComputedStyle(e).display !== 'none')")
            # Mask maxima really occupy the labelled side.
            assert p.locator("#ls-left-g").get_attribute("x1")=="1"
            assert p.locator("#ls-right-g").get_attribute("x1")=="0"
            p.locator("#landscapeMode").select_option("vertical")
            assert art.get_attribute("data-negative")=="lagos"
            assert art.get_attribute("data-positive")=="rios"
            assert "Abajo" in p.locator("#landscapeNegative").inner_text()
            assert p.locator("#landscapeTop").is_hidden()
            assert art.locator("g[data-side=left]").evaluate("(e)=>getComputedStyle(e).display")== "none"
            p.locator("#landscapeMode").select_option("off")
            assert not art.is_visible()
            assert initial==p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            p.locator("#landscapeMode").select_option("horizontal")
            p.locator("#travel").click()
            updated=p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            assert initial!=updated
            assert p.evaluate("""async ()=>{
              const d=await fetch('../data/ross-pca-12.json').then(r=>r.json());
              const art=document.getElementById('landscape'),h=landscapeDirections(d.components,planeAxis(2));
              return art.dataset.negative===(h[0][0]?.key||'neutral')&&art.dataset.positive===(h[1][0]?.key||'neutral')&&
               landscapeDirections(d.components,planeAxis(11))[0].length===0;
            }""")
            # Numerically verify every ordered PC pair and 8 angles against independent sorting.
            assert p.evaluate("""async ()=>{
              const d=await fetch('../data/ross-pca-12.json').then(r=>r.json());
              for(let m=0;m<12;m++)for(let n=0;n<12;n++)if(m!==n)for(let a=0;a<360;a+=45)for(const v of [false,true]){
                const r=a*Math.PI/180,x=d.components[m].weights,y=d.components[n].weights;
                const vals=Object.entries(x).map(([k,w])=>[k,v?-Math.sin(r)*w+Math.cos(r)*y[k]:Math.cos(r)*w+Math.sin(r)*y[k]]);
                const out=landscapePoles(d.components,m,n,a,v);
                for(const [i,sgn] of [[0,-1],[1,1]]){
                  const ranked=vals.filter(([k,w])=>sgn*w>=.15).sort((a,b)=>sgn*(b[1]-a[1]));
                  if((out[i][0]?.key||null)!==(ranked[0]?.[0]||null))return false;
                }
              }return true;
            }""")
            assert not errors and all(r.startswith(base) for r in requests)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            b.close()
    finally:server.shutdown()

def test_landscape_sprite_is_complete_and_local():
    import xml.etree.ElementTree as ET
    root=ET.parse(ROOT/"site/visualizaciones/ejes/landscapes.svg").getroot()
    ns="{http://www.w3.org/2000/svg}"
    expected={"neutral","arboles","cascadas","estructuras","flores","lagos","mar","montanas","nieve","nubes","rios","rocas","sol"}
    assert {e.attrib["id"].removeprefix("ls-scene-") for e in root.iter(ns+"g") if e.attrib.get("id","").startswith("ls-scene-")}==expected
    allowed={"svg","defs","linearGradient","stop","g","rect","path","circle","ellipse"}
    for element in root.iter():
        assert element.tag.removeprefix(ns) in allowed
        assert not any(k.lower().startswith("on") or "href" in k for k in element.attrib)
        assert all("url(" not in v or v.startswith("url(#ls-") for v in element.attrib.values())


def test_all_plane_pairs_are_orthonormal(portal):
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch();p=b.new_page(reduced_motion="reduce")
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for()
            result=p.evaluate("""async ()=>{
              const d=await fetch('../data/ross-pca-12.json').then(r=>r.json());
              const rat=d.components.map(c=>c.ratio);
              const both=planeTravel(planeBasis(0,1),planeBasis(2,4))(.5);
              if(both.some(v=>v.filter(x=>Math.abs(x)>.1).length!==2))return {error:"independent directions must turn together"};
              const route=explorationRoute();
              if(route.length!==66||new Set(route.map(String)).size!==66||String(route[0])!=="0,1"||
                route.some((p,i)=>p[0]>=p[1]||p.some(x=>route[(i+1)%66].includes(x))))return {error:"exploration route"};
              const pairs=[];for(let i=0;i<12;i++)for(let j=0;j<12;j++)if(i!==j)pairs.push([i,j]);
              let count=0,maxError=0;
              // 132 ordered origin pairs x 132 ordered destinations; include reverse and common axes.
              for(const a of pairs)for(const b of pairs){
                const from=planeBasis(...a),to=planeBasis(...b),path=planeTravel(from,to);
                if(JSON.stringify(path(0))!==JSON.stringify(from)||JSON.stringify(path(1))!==JSON.stringify(to))return {error:"endpoints",a,b};
                for(const t of [.13,.33,.50,.67,.87]){
                  const [x,y]=path(t),err=Math.max(Math.abs(planeDot(x,x)-1),Math.abs(planeDot(y,y)-1),Math.abs(planeDot(x,y)));
                  maxError=Math.max(maxError,err);if(!Number.isFinite(err)||err>1e-9)return {error:err,a,b,t};
                  const [vx,vy]=planeVariance(rat,[x,y]);if(vx<0||vy<0||vx+vy>1+1e-9)return {error:"variance"};
                  count++;
                }
              }
              // Antipodes and rotated source frames, including a 180-degree sign reversal.
              for(const angle of [90,180,245])for(const a of pairs){
                const from=planeBasis(...a,angle),to=planeBasis(...a),path=planeTravel(from,to);
                for(const t of [.1,.5,.9]){
                  const [x,y]=path(t);
                  if(Math.abs(planeDot(x,y))>1e-9||Math.abs(planeNorm(x)-1)>1e-9||Math.abs(planeNorm(y)-1)>1e-9)return {error:"rotated",angle,a,t};
                }
              }
              return {count,maxError};
            }""")
            assert result["count"]==132*132*5
            assert result["maxError"]<1e-9
            b.close()
    finally:server.shutdown()

@pytest.mark.parametrize("width",[320,390,1440])
def test_pole_cards_and_chart_do_not_jump(portal,width):
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            p=b.new_page(viewport={"width":width,"height":900},reduced_motion="reduce")
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for()
            # All endpoint combinations: fixed cards and chart position, with no clipping.
            result=p.evaluate("""async ()=>{
              await document.fonts.ready;
              const els=[document.querySelector('.map'),document.querySelector('#landscapeLegend'),...document.querySelectorAll('.pole-card')];
              const box=e=>{const r=e.getBoundingClientRect();return [r.x,r.y+scrollY,r.width,r.height]};
              const initial=els.map(box);
              let max=0,overflow=0;
              for(let i=0;i<66;i++){
                document.querySelector('#travel').click();
                els.forEach((e,j)=>{const r=box(e);max=Math.max(max,...r.map((v,k)=>Math.abs(v-initial[j][k])))});
                for(const e of document.querySelectorAll('.pole-card,.pole-row,.direction-legend>div')){
                  if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)overflow++;
                }
              }
              return {max,overflow};
            }""")
            assert result["max"]<=1 and result["overflow"]==0,result
            # In a real animated journey, the reserved progress bar and direction
            # names must not push the chart or the four pole cards down.
            p.emulate_media(reduced_motion="no-preference")
            p.reload();p.locator("#experience").wait_for();p.evaluate("document.fonts.ready")
            p.evaluate("""()=>{window.layoutBoxes=()=>[...document.querySelectorAll('.map,#landscapeLegend,.pole-card')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y+scrollY,r.width,r.height]});window.initialBoxes=layoutBoxes()}""")
            p.locator("#travel").click()
            p.wait_for_function("document.querySelector('#travelProgress').value>0")
            while p.locator("#travel").is_disabled():
                assert p.evaluate("()=>layoutBoxes().every((r,i)=>r.every((v,j)=>Math.abs(v-initialBoxes[i][j])<=1))")
                p.wait_for_timeout(100)
            assert p.locator("#landscapeLegend .pole-card").count()==4
            assert p.locator("#landscapeLegend .pole-row").count()==12
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            b.close()
    finally:server.shutdown()

@pytest.mark.parametrize("width",[390,1440])
def test_ai_landscape_assets_follow_plane_and_fallback(portal,width):
    import hashlib,json
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            p=b.new_page(viewport={"width":width,"height":1000},reduced_motion="reduce")
            requested=[];errors=[]
            p.on("request",lambda r:requested.append(r.url));p.on("pageerror",lambda e:errors.append(str(e)))
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for(state="visible")
            p.wait_for_function("document.getElementById('landscape').dataset.artReady==='13'")
            art=p.locator("#landscape")
            assert p.locator("#landscapeStyle").input_value()=="ai"
            assert art.get_attribute("data-style")=="ai"
            assert art.locator("image").count()==52
            assert art.locator("image").evaluate_all("(es)=>es.every(e=>e.getAttribute('href').startsWith('art/')&&e.getAttribute('href').endsWith('.webp'))")
            assert art.locator("use").evaluate_all("(es)=>es.every(e=>getComputedStyle(e).display==='none')")
            paths={Path(r).name for r in requested if "/art/" in r and r.endswith(".webp")}
            assert len(paths)==13
            assert p.evaluate("""async ()=>{const keys=['arboles','montanas','lagos','mar','cascadas','rios','nieve','nubes','estructuras','flores','rocas','sol','neutral'];return (await Promise.all(keys.map(async k=>{const i=new Image();i.src='art/'+k+'.webp';await i.decode();return i.naturalWidth>=600&&i.naturalWidth<=800&&i.naturalHeight>=600&&i.naturalHeight<=800}))).every(Boolean)}""")
            # The imagery is interpretive; style changes cannot alter data.
            original=p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            p.locator("#landscapeStyle").select_option("vector")
            assert art.get_attribute("data-style")=="vector"
            assert art.locator("image").evaluate_all("(es)=>es.every(e=>getComputedStyle(e).display==='none')")
            assert art.locator("use").evaluate_all("(es)=>es.every(e=>getComputedStyle(e).display!=='none')")
            assert original==p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            p.locator("#landscapeStyle").select_option("ai")
            p.locator("#travel").click()
            assert art.get_attribute("data-style")=="ai"
            assert p.locator("#plane").inner_text()!="PC1 × PC2"
            p.locator("#resetPlane").click()
            assert p.locator("#plane").inner_text()=="PC1 × PC2"
            assert original==p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert not errors and all(r.startswith(base) for r in requested)
            p.close()
            # Fault injection: an unavailable local tile should retain the vector,
            # not leave a missing background nor break the graph.
            p=b.new_page(viewport={"width":width,"height":1000},reduced_motion="reduce")
            p.route("**/art/mar.webp",lambda route:route.abort())
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for(state="visible")
            p.wait_for_function("document.getElementById('landscape').dataset.artFailed==='1' && document.getElementById('landscape').dataset.artReady==='12'")
            assert p.locator('#landscape g[data-motif="mar"] use').evaluate_all("(es)=>es.every(e=>getComputedStyle(e).display!=='none')")
            assert p.locator('#landscape g[data-motif="mar"] image').evaluate_all("(es)=>es.every(e=>getComputedStyle(e).display==='none')")
            assert p.locator("#points circle").count()==381
            p.locator("#travel").click();assert p.locator("#points circle").count()==381
            b.close()
    finally:server.shutdown()


@pytest.mark.parametrize("width,height",[(320,640),(390,844),(1440,900)])
def test_map_first_layout_and_visible_travel(portal,width,height):
    """The main action must preserve the user's view of the actual plot."""
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            page=browser.new_page(viewport={"width":width,"height":height},has_touch=width<500)
            page.goto(base+"visualizaciones/ejes/")
            page.locator("#experience").wait_for(state="visible")
            page.wait_for_function("document.querySelector('#landscapeSource').textContent.includes('Óleos originales')")
            rects=page.evaluate("""()=>Object.fromEntries(['.map svg','#travel','#resetPlane','.visitor-panel',
                '.inspector','.map-settings'].map(sel=>{const r=document.querySelector(sel).getBoundingClientRect();
                return [sel,{top:r.top,bottom:r.bottom,width:r.width,height:r.height,left:r.left}]}))""")
            plot=rects[".map svg"]
            assert plot["top"]<height*.34,rects
            assert plot["bottom"]<=height+1,rects
            assert abs(plot["width"]/plot["height"]-440/420)<.01
            assert rects["#travel"]["bottom"]<=plot["top"] and rects["#resetPlane"]["bottom"]<=plot["top"]
            assert rects[".visitor-panel"]["top"]>plot["bottom"]
            if width<500:
                assert plot["width"]>=width*.90
                assert rects[".inspector"]["top"]>plot["bottom"]
            else:
                assert plot["height"]>=height*.70
                assert rects[".inspector"]["left"]>plot["left"]+plot["width"]
            assert rects[".map-settings"]["top"]>plot["bottom"]
            assert page.locator("#points circle").count()==381
            initial=page.evaluate("scrollY")
            page.locator("#travel").click()
            assert page.evaluate("Math.abs(scrollY-"+str(initial)+")<=1")
            page.wait_for_function("!document.querySelector('#travel').disabled")
            assert page.locator("#plane").inner_text()=="PC3 × PC4"
            assert page.locator("#trace polyline").count()==1
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            r=page.locator(".map svg").bounding_box()
            assert r["y"]>=0 and r["y"]+r["height"]<=height+1
            page.locator("#resetPlane").click()
            page.wait_for_function("!document.querySelector('#travel').disabled")
            assert page.locator("#plane").inner_text()=="PC1 × PC2"
            browser.close()
    finally:
        server.shutdown()
