"""Gallery page: only «Gira el universo», embedded at the bottom with an open-in-new-tab button."""
import shutil

import pytest
from playwright.sync_api import sync_playwright

from harness.config import ROOT
from harness.smoke import _serve

AXE = ROOT / "harness/a11y/node_modules/axe-core/axe.min.js"


@pytest.mark.parametrize("width,prefix", [(390,"/"),(1440,"/mvp-ds-course/")])
def test_gallery_embeds_only_gira_el_universo(tmp_path, width, prefix):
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
            page.locator("#embed").wait_for(state="visible")
            assert page.locator("#embed-title").inner_text()=="Gira el universo. Cruza sus dimensiones."
            # Solo una visualización: ni tarjetas ni enlaces al viaje cinematográfico o a la demo.
            assert page.locator(".gallery-card").count()==0
            assert page.locator('a[href*="cinema"]').count()==0
            assert page.locator("iframe").count()==1
            # Incrustada al final del contenido principal.
            assert page.evaluate("[...document.querySelector('main').children].filter(e=>!e.hidden&&e.tagName!=='NOSCRIPT').pop().id")=="embed"
            frame_el=page.locator("#embed-frame")
            assert frame_el.get_attribute("src")=="ejes/?embebido=1"
            assert frame_el.get_attribute("title")
            # Botón en la esquina superior derecha del marco que abre la página completa en otra pestaña.
            link=page.locator("#embed-open")
            assert link.get_attribute("target")=="_blank" and "noopener" in link.get_attribute("rel")
            assert link.get_attribute("href")=="ejes/"
            assert "pestaña nueva" in link.inner_text()
            box=link.bounding_box(); frame_box=page.locator(".gallery-frame").bounding_box()
            assert box["height"]>=44
            assert abs((box["x"]+box["width"])-(frame_box["x"]+frame_box["width"]))<24
            assert box["y"]-frame_box["y"]<24
            with page.context.expect_page() as popup_info:
                link.click()
            popup=popup_info.value
            popup.locator("#experience").wait_for(state="visible")
            assert popup.url.endswith("visualizaciones/ejes/")
            assert popup.locator(".axes-header").is_visible()
            assert popup.locator(".back").get_attribute("href")=="../"
            popup.close()
            # La pieza incrustada carga sin su propio encabezado.
            frame_el.scroll_into_view_if_needed()
            frame=page.frame_locator("#embed-frame")
            frame.locator("#experience").wait_for(state="visible")
            assert frame.locator("#points circle").count()==381
            assert frame.locator(".axes-header").is_hidden()
            fb=frame_el.bounding_box()
            assert fb["width"]>=width*.85 and fb["height"]>=500
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
            if AXE.is_file():
                page.add_script_tag(path=str(AXE))
                found=page.evaluate("async () => (await axe.run(document, {exclude: [['iframe']]})).violations.filter(v => ['serious','critical'].includes(v.impact)).map(v => v.id)")
                assert found==[]
            assert all(r.startswith(base) or r.startswith("blob:") for r in requests)
            assert not errors
            page.route("**/visualizaciones/catalog.json",lambda route: route.fulfill(json={"version":1,"entries":[]}))
            page.reload()
            page.get_by_text("Todavía no hay visualizaciones disponibles.").wait_for()
            assert page.locator("#embed").is_hidden()
            page.unroute("**/visualizaciones/catalog.json")
            page.route("**/visualizaciones/catalog.json",lambda route: route.fulfill(status=503))
            page.reload()
            page.get_by_text("No se pudo abrir el catálogo.",exact=False).wait_for()
            browser.close()
    finally:
        server.shutdown()
