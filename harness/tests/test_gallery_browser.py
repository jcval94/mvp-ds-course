"""Interaction checks on the exact static assets, isolated from auth and production."""
import json
import shutil

import pytest
from playwright.sync_api import sync_playwright

from harness.config import ROOT
from harness.smoke import _serve

@pytest.mark.parametrize("width,prefix", [(390,"/"),(1440,"/mvp-ds-course/")])
def test_gallery_interaction(tmp_path, width, prefix):
    root = tmp_path / "dist"
    shutil.copytree(ROOT / "site/visualizaciones",root/"visualizaciones")
    shutil.copytree(ROOT / "design",root/"design")
    for name in ("styles.css","favicon.svg"):
        shutil.copy2(ROOT/"site"/name,root/name)
    server, base = _serve(root,prefix)
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            page=browser.new_page(viewport={"width":width,"height":844},has_touch=width==390,reduced_motion="reduce")
            requests=[]; errors=[]
            page.on("request",lambda r:requests.append(r.url))
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(base+"visualizaciones/")
            page.locator("button.gallery-card").first.click()
            page.locator("#experience").wait_for(state="visible")
            assert "sintéticos" in page.locator("#badge").inner_text().lower()
            initial=page.locator("#variance").inner_text()
            static=lambda: page.locator("[data-point]").evaluate_all("(els)=>els.map(e=>[e.dataset.point,e.getAttribute('cx'),e.getAttribute('cy')])")
            coords=static()
            page.locator("#optimal").click()
            assert static()==coords
            assert float(page.locator("#variance").inner_text().replace("%","")) > float(initial.replace("%",""))
            page.locator("#min-point").click()
            low=page.locator("#point-select").input_value()
            page.locator("#max-point").click()
            assert page.locator("#point-select").input_value()!=low
            page.locator("#angle").focus()
            page.keyboard.press("ArrowRight")
            assert static()==coords
            page.locator("summary").click()
            assert page.locator("#point-table tr").count()==12
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
            assert page.locator("#optimal").bounding_box()["height"]>=44
            assert all(r.startswith(base) for r in requests)
            assert not errors
            page.route("**/catalog.json",lambda route: route.fulfill(json={"version":1,"entries":[]}))
            page.reload()
            page.get_by_text("Todavía no hay visualizaciones disponibles.").wait_for()
            page.unroute("**/catalog.json")
            page.route("**/catalog.json",lambda route: route.fulfill(status=503))
            page.reload()
            page.get_by_text("No se pudo abrir el catálogo.",exact=False).wait_for()
            browser.close()
    finally:
        server.shutdown()
