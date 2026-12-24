"""Public extension: transform points, preserve identity and never upload image fixtures."""
import base64
import shutil
import math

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
            assert p.locator("#m option").count()==12
            assert p.locator("#n option").count()==12
            assert p.locator("#pick").input_value()=="S23E12"
            p.locator("#localFile").set_input_files({"name":"fixture.png","mimeType":"image/png","buffer":PNG})
            p.locator("#localPreview").wait_for(state="visible")
            old_image=p.locator("#localPreview").get_attribute("src")
            e=p.locator('[data-id="S23E12"]')
            x,y=float(e.get_attribute("cx")),float(e.get_attribute("cy"))
            axes=p.locator("#axes line").evaluate_all("(els)=>els.map(e=>[e.getAttribute('x1'),e.getAttribute('y1'),e.getAttribute('x2'),e.getAttribute('y2')])")
            p.locator("#angle").evaluate("(e)=>{e.value=90;e.dispatchEvent(new Event('input'))}")
            rx,ry=float(e.get_attribute("cx")),float(e.get_attribute("cy"))
            assert math.isclose(math.hypot(x-220,y-210),math.hypot(rx-220,ry-210),abs_tol=1e-7)
            assert (x,y)!=(rx,ry) and axes==p.locator("#axes line").evaluate_all("(els)=>els.map(e=>[e.getAttribute('x1'),e.getAttribute('y1'),e.getAttribute('x2'),e.getAttribute('y2')])")
            p.locator("#n").select_option("4")
            assert p.locator("#plane").inner_text()=="PC1 × PC5"
            assert p.locator("#pick").input_value()=="S23E12"
            assert p.locator("#localPreview").get_attribute("src")==old_image
            p.locator("#m").select_option("4")
            assert p.locator("#m").input_value()!=p.locator("#n").input_value()
            p.locator("#pick").select_option("S01E06");assert p.locator("#localPreview").is_hidden()
            p.locator("#pick").select_option("S23E12");assert p.locator("#localPreview").get_attribute("src")==old_image
            p.locator("#clearImage").click();assert p.locator("#localPreview").is_hidden()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth") and not errors
            assert all(r.startswith(base) or r.startswith("blob:") for r in requests)
            p.route("**/data/ross-pca-12.json",lambda route:route.fulfill(json={}))
            p.reload();p.get_by_text("No se pudo verificar el mapa",exact=False).wait_for()
            assert p.locator("#experience").is_hidden()
            b.close()
    finally:server.shutdown()

def test_axes_transition_pause_resume(portal):
    server,base=_serve(portal,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch();p=b.new_page(viewport={"width":1440,"height":900},reduced_motion="no-preference")
            p.goto(base+"visualizaciones/ejes/");p.locator("#experience").wait_for(state="visible")
            p.locator("#n").select_option("4")
            p.wait_for_timeout(250);p.locator("#pause").click()
            point=p.locator('[data-id="S23E12"]');x=point.get_attribute("cx")
            p.wait_for_timeout(300);assert point.get_attribute("cx")==x
            p.locator("#pause").click();p.wait_for_timeout(1000)
            assert p.locator("#pause").is_disabled()
            assert p.locator("#pick").input_value()=="S23E12"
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
            assert art.locator("use").count()==4
            assert p.locator("#landscapeMode").input_value()=="cross"
            assert art.get_attribute("data-bottom")=="lagos"
            assert art.get_attribute("data-top")=="rios"
            assert "Abajo" in p.locator("#landscapeBottom").inner_text()
            assert "Arriba" in p.locator("#landscapeTop").inner_text()
            assert art.locator("g[data-side]").evaluate_all("(els)=>els.every(e=>e.getAttribute('mask').startsWith('url(#ls-x-')&&getComputedStyle(e).display !== 'none')")
            # Rotating by 90° changes both directions together (x'=y and y'=-x).
            p.locator("#angle").evaluate("(e)=>{e.value=90;e.dispatchEvent(new Event('input'))}")
            assert art.get_attribute("data-left")=="lagos"
            assert art.get_attribute("data-right")=="rios"
            assert art.get_attribute("data-bottom")=="mar"
            assert art.get_attribute("data-top")=="arboles"
            p.locator("#angle").evaluate("(e)=>{e.value=0;e.dispatchEvent(new Event('input'))}")
            assert initial==p.locator("#points circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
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
            p.locator("#angle").evaluate("(e)=>{e.value=180;e.dispatchEvent(new Event('input'))}")
            assert art.get_attribute("data-negative")=="mar"
            assert art.get_attribute("data-positive")=="arboles"
            # The e.g. PC12 pole with tiny negative coefficients is neutral.
            p.locator("#angle").evaluate("(e)=>{e.value=0;e.dispatchEvent(new Event('input'))}")
            p.locator("#m").select_option("11")
            assert art.get_attribute("data-negative")=="neutral"
            assert art.get_attribute("data-positive")=="mar"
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
