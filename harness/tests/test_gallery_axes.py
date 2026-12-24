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
