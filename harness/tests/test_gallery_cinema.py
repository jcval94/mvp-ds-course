"""Real published-exploratory data: test exact same coordinates through the cinematic journey."""
import json
import shutil
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

from harness.config import ROOT
from harness.smoke import _serve

@pytest.mark.parametrize("width,prefix",[(390,"/"),(1440,"/mvp-ds-course/")])
def test_cinematic_map(tmp_path,width,prefix):
    root=tmp_path/"dist"
    shutil.copytree(ROOT/"site/visualizaciones",root/"visualizaciones")
    shutil.copytree(ROOT/"design",root/"design")
    for name in ("styles.css","favicon.svg"):
        shutil.copy2(ROOT/"site"/name,root/name)
    server,base=_serve(root,prefix)
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            p=b.new_page(viewport={"width":width,"height":900},has_touch=width==390,reduced_motion="reduce")
            errors=[];requests=[]
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.on("request",lambda r:requests.append(r.url))
            # La galería ya no enlaza el viaje cinematográfico; la página sigue publicada y probada.
            p.goto(base+"visualizaciones/cinema/")
            p.locator("#experience").wait_for(state="visible")
            assert p.locator("#pick option").count()==381
            assert p.locator("#ratio").inner_text()=="20.91%"
            fixed=lambda:p.locator("#stars circle").evaluate_all("(els)=>els.map(e=>[e.getAttribute('cx'),e.getAttribute('cy')])")
            original=fixed()
            assert len(original)==122
            p.locator("[data-scene='1']").click()
            assert p.locator("#ratio").inner_text()=="15.93%"
            p.locator("[data-scene='2']").click()
            assert p.locator("#highlights text").count()==2
            p.locator("#pick").select_option("S23E12")
            assert "3 fichas" in p.locator("#ties").inner_text()
            old=p.locator("#paintingLink").get_attribute("href")
            p.locator("#angle").evaluate("(e)=>{e.value=90;e.dispatchEvent(new Event('input'))}")
            assert p.locator("#pick").input_value()=="S23E12" and p.locator("#paintingLink").get_attribute("href")==old
            assert p.locator("#ratio").inner_text()=="15.93%" and fixed()==original
            assert p.locator("#coincident option").count()==4
            p.locator("#coincident").select_option("S19E09")
            assert "Ebb Tide" in p.locator("#info").inner_text()
            p.locator('[data-point="S01E06"]').click()
            assert p.locator("#pick").input_value()=="S01E06"
            p.locator("#stars circle").first.focus()
            p.keyboard.press("Enter")
            assert p.locator("#pick").input_value() == p.locator("#stars circle").first.get_attribute("data-point")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert not errors
            assert all(x.startswith(base) for x in requests)
            p.route("**/catalog.json",lambda route:route.fulfill(json={"version":1,"entries":[]}))
            p.reload();p.get_by_text("No se pudo verificar la visualización.",exact=False).wait_for()
            assert p.locator("#experience").is_hidden()
            b.close()
    finally:server.shutdown()

def test_animation_controls_and_no_reduced_motion_autoplay(tmp_path):
    root=tmp_path/"dist"
    shutil.copytree(ROOT/"site/visualizaciones",root/"visualizaciones")
    shutil.copytree(ROOT/"design",root/"design")
    shutil.copy2(ROOT/"site/styles.css",root/"styles.css")
    shutil.copy2(ROOT/"site/favicon.svg",root/"favicon.svg")
    server,base=_serve(root,"/")
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            p=b.new_page(viewport={"width":920,"height":900},reduced_motion="no-preference")
            p.goto(base+"visualizaciones/cinema/")
            p.locator("#experience").wait_for(state="visible")
            assert int(p.locator("#scrub").input_value())==0
            p.locator("#play").click();p.wait_for_timeout(300);p.locator("#play").click()
            a=int(p.locator("#scrub").input_value());assert 0<a<12000
            p.wait_for_timeout(200);assert int(p.locator("#scrub").input_value())==a
            p.locator("#scrub").evaluate("(e)=>{e.value=12000;e.dispatchEvent(new Event('input'))}")
            assert p.locator("#sceneNo").inner_text()=="04 / 04"
            p.locator("#restart").click();assert int(p.locator("#scrub").input_value())==0
            b.close()
    finally:server.shutdown()
