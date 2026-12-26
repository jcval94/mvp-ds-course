#!/usr/bin/env python3
"""Semantic browser QA for the thirteen published levels."""

from __future__ import annotations

import json
import subprocess
import sys
import csv
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
# Relative overrides are resolved from the repository, like the default.
OUTPUT = ROOT / os.environ.get("QA_SCREENSHOT_DIR", "output/qa")
BASE = "http://127.0.0.1:4174"
DOCENTE_BASE = "http://127.0.0.1:4176"
LEVEL_DIRS = {
    1: "data-class-foundations-level-1",
    2: "data-class-description-level-2",
    3: "data-class-probability-level-3",
    4: "data-class-relationships-level-4",
    5: "data-class-sql-level-5",
    6: "data-class-modeling-level-6",
    7: "data-class-evaluation-level-7",
    8: "data-class-unsupervised-level-8",
    9: "data-class-temporal-experiments-level-9",
    11: "data-class-responsible-level-11",
    12: "data-class-product-engineering-level-12",
    13: "data-class-ai-systems-level-13",
    14: "data-class-operations-level-14",
}
# Nivel 10 (causalidad y métricas) está en diseño: aún no tiene paquete publicado.
PUBLISHED_CONTINUOUS = [level for level in LEVEL_DIRS if level >= 3]


def payload(level: int) -> dict[str, object]:
    path = ROOT / "generated" / LEVEL_DIRS[level] / "assets" / "curriculum.js"
    text = path.read_text(encoding="utf-8").strip()
    prefix = "window.DCF_LEVEL = "
    if level == 2:
        prefix = "window.DCF_LEVEL2 = "
    if level == 1:
        raise ValueError("Nivel 1 usa módulos independientes")
    return json.loads(text[len(prefix):-1])


def manifest(level: int) -> dict[str, object]:
    return json.loads((ROOT / "generated" / LEVEL_DIRS[level] / "manifest.json").read_text(encoding="utf-8"))


def no_overflow(page, label: str) -> None:
    if page.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth"):
        raise AssertionError(f"Desbordamiento horizontal: {label}")


def placement_maps() -> tuple[dict[str, str], dict[str, str]]:
    with (ROOT / "docs" / "placement" / "diagnostic_question_bank.csv").open(encoding="utf-8", newline="") as handle:
        questions = {row["question_id"]: row["correct_option"] for row in csv.DictReader(handle)}
    with (ROOT / "docs" / "placement" / "diagnostic_routing.csv").open(encoding="utf-8", newline="") as handle:
        routes = {row["question_id"]: row["next_if_correct"] for row in csv.DictReader(handle)}
    return questions, routes


def test_continuous_levels(page, payloads: dict[int, dict[str, object]]) -> None:
    exercised = 0
    for level in PUBLISHED_CONTINUOUS:
        for module in payloads[level]["modules"].values():
            for lesson in module["lessons"]:
                url = f"{BASE}/labs/level-{level}/{module['href']}?concept={lesson['id']}"
                page.goto(url, wait_until="networkidle")
                assert page.locator("#title").inner_text() == lesson["title"]
                assert page.locator("#sceneId").inner_text() == lesson["narrative"]["scene"]
                assert page.locator("#donJuan").inner_text() == lesson["narrative"]["donJuan"]
                assert page.locator("#paco").inner_text() == lesson["narrative"]["paco"]
                assert page.locator("#subtitle").inner_text() == lesson["narrative"]["subtitles"][0]
                assert page.get_by_role("button", name="En vivo").count() == 0
                assert page.locator("body").get_attribute("data-experience-contract") == "level-shell-v1"
                assert page.locator("[data-level-blocks] a[data-block-id]").count() == len(payloads[level]["modules"])
                assert page.locator("[data-level-concepts] button").count() == len(module["lessons"])
                assert page.locator('[data-level-concepts] [aria-current="page"]').inner_text() == lesson["title"]
                assert page.locator(".edu-svg").get_attribute("data-renderer") == lesson["visualizationSpec"]["kind"]
                assert page.locator(".bar-row").count() == 0
                for exercise_index, tab_name in enumerate(("Guiado", "Transferencia")):
                    if exercise_index:
                        page.get_by_role("button", name=tab_name).click()
                    assert not page.locator("#check").is_enabled()
                    assert "Recorre" in page.locator("#feedback").inner_text()
                    for _ in range(len(lesson["visual"]["states"]) - 1):
                        page.locator("#advance").click()
                    assert page.locator("#check").is_enabled()
                    assert page.locator("#subtitle").inner_text() == lesson["narrative"]["subtitles"][-1]
                    correct_index = next(i for i, option in enumerate(lesson["exercises"][exercise_index]["options"]) if option["correct"])
                    # Encargos con asistente (25 dic 2026): el alumno ya no marca los radios; delega en el
                    # asistente, acepta la propuesta correcta, rechaza las otras y firma. Al firmar, el encargo
                    # responde en el laboratorio original (marca el radio y pulsa #check).
                    encargo = page.locator(".encargo")
                    if encargo.locator('[data-enc="delegar"]').count():
                        encargo.locator('[data-enc="delegar"]').click()
                    values = page.eval_on_selector_all('input[name="answer"]', "els => els.map((e) => Number(e.value))")
                    for position, value in enumerate(values):
                        verdict = "si" if value == correct_index else "no"
                        encargo.locator(f'[data-enc="{verdict}"][data-i="{position}"]').click()
                    encargo.locator('[data-enc="firmar"]').click()
                    assert "Correcto" in page.locator("#feedback").inner_text() or "transferencia" in page.locator("#feedback").inner_text().lower()
                    exercised += 1
                no_overflow(page, f"Nivel {level} {lesson['id']}")
    # Niveles publicados 3-9 y 11-14: 197 escenas x 2 ejercicios = 394.
    assert exercised == 394


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    # Full instructor factory built offline in an isolated directory, never deployed.
    subprocess.run([sys.executable, "scripts/build_pages.py", "--docente"], cwd=ROOT, check=True)
    manifests = {level: manifest(level) for level in LEVEL_DIRS}
    payloads = {level: payload(level) for level in [2, *PUBLISHED_CONTINUOUS]}
    placement_answers, placement_routes = placement_maps()
    console_errors: list[str] = []
    page_errors: list[str] = []
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT / "_site"))
    server = ThreadingHTTPServer(("127.0.0.1", 4174), handler)
    Thread(target=server.serve_forever, daemon=True).start()
    instructor_handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT / "_site_docente"))
    instructor_server = ThreadingHTTPServer(("127.0.0.1", 4176), instructor_handler)
    Thread(target=instructor_server.serve_forever, daemon=True).start()

    with sync_playwright() as playwright:
        try:
            browser = playwright.chromium.launch(channel="chrome", headless=True)
        except Exception:
            browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 1000}, reduced_motion="reduce")
        page = context.new_page()
        page.on("console", lambda msg: console_errors.append(f"{msg.type}: {msg.text}") if msg.type in {"error", "warning"} else None)
        page.on("pageerror", lambda error: page_errors.append(str(error)))

        page.goto(BASE, wait_until="networkidle")
        assert page.title() == "Curso de ciencia de datos e IA desde cero · The Agentic Data Scientist"
        page.locator("#summaryRail").get_by_text("236", exact=True).wait_for()
        page.locator("#summaryRail").get_by_text("454", exact=True).wait_for()
        assert page.locator(".level-group").count() == 13
        assert page.locator(".catalog-row").count() == 63
        assert page.locator(".data-row:not(.header)").count() == 4
        no_overflow(page, "portal desktop")
        page.screenshot(path=OUTPUT / "github-pages-desktop.png", full_page=True)

        page.locator("#search").fill("Modelado")
        assert page.locator(".catalog-row:not([hidden])").count() >= 1
        page.locator("#search").fill("")
        assert page.locator("#progressCard").is_hidden()

        page.goto(f"{BASE}/placement.html", wait_until="networkidle")
        assert page.title() == "Diagnóstico · The Agentic Data Scientist"
        page.get_by_text("máximo 10 preguntas").wait_for()
        assert page.locator("#visualFrame img").count() == 1
        assert page.locator("#optionGrid button").count() == 4
        no_overflow(page, "diagnostico desktop")
        current_question = "A01"
        for _ in range(10):
            if page.locator("#resultPanel").is_visible():
                break
            page.locator(f'#optionGrid button[data-option="{placement_answers[current_question]}"]').click()
            page.locator("#submitAnswer").click()
            if page.locator("#nextQuestion").is_visible():
                page.locator("#nextQuestion").click()
            current_question = placement_routes.get(current_question, "END")
        assert page.locator("#resultPanel").is_visible()
        page.get_by_text("Resultado de orientación", exact=True).wait_for()

        # Regression coverage: existing levels remain reachable and interactive.
        for level, href in [(1, manifests[1]["blocks"][0]["href"]), (2, manifests[2]["blocks"][0]["href"] + "?concept=mean")]:
            page.goto(f"{BASE}/labs/level-{level}/{href}", wait_until="networkidle")
            assert page.get_by_role("link", name="HOME").count() >= 1
            assert page.locator("body").get_attribute("data-experience-contract") == "level-shell-v1"
            assert page.locator("[data-level-blocks]").count() == 1
            assert page.locator("[data-level-concepts]").count() == 1
            assert page.locator('[data-mode="live"]').count() == 0
            assert page.locator("[data-level-teacher], .teacher, .teacher-panel").count() == 0
            no_overflow(page, f"Nivel {level} representative")

        test_continuous_levels(page, payloads)

        representative = [
            (3, "probabilidad-basica.html?concept=event", "level-3-event-desktop.png"),
            (4, "confusion.html?concept=aggregation-bias", "level-4-aggregation-desktop.png"),
            (6, "regresion-lineal.html?concept=fit", "level-6-fit-desktop.png"),
            (6, "preparacion-variables.html?concept=leakage", "level-6-leakage-desktop.png"),
            (7, "matriz-confusion.html?concept=false-negative", "level-7-fn-desktop.png"),
            (7, "curvas-calibracion.html?concept=calibration", "level-7-calibration-desktop.png"),
            (8, "clustering.html?concept=k-means", "level-8-clustering-desktop.png"),
            (8, "deteccion-anomalias.html?concept=anomaly-threshold", "level-8-anomaly-desktop.png"),
            (9, "series-tiempo.html?concept=temporal-anomaly", "level-9-temporal-anomaly-desktop.png"),
            (9, "validacion-temporal.html?concept=temporal-leakage", "level-9-leakage-desktop.png"),
            (9, "ab-testing.html?concept=random-assignment", "level-9-randomization-desktop.png"),
            (9, "experimentacion.html?concept=practical-effect", "level-9-practical-effect-desktop.png"),
            (11, "etica-sesgo.html?concept=privacy", "level-11-privacy-desktop.png"),
            (11, "mini-proyecto.html?concept=project-evaluation", "level-11-project-evaluation-desktop.png"),
            (13, "contexto-conocimiento.html?concept=retrieval-evidence", "level-13-retrieval-evidence-desktop.png"),
            (13, "harness-entorno.html?concept=trace-reconstruction", "level-13-trace-reconstruction-desktop.png"),
            (14, "monitoreo.html?concept=calibration-drift", "level-14-calibration-drift-desktop.png"),
            (14, "entrega-responsable.html?concept=retirement", "level-14-retirement-desktop.png"),
        ]
        for level, route, filename in representative:
            page.goto(f"{BASE}/labs/level-{level}/{route}", wait_until="networkidle")
            if level >= 8:
                page.locator("#advance").click()
            page.screenshot(path=OUTPUT / filename, full_page=True)

        # Existing nine live-teaching assertions remain, but run ONLY against
        # the local instructor build. The public build must reject ?teacher=1.
        for level, route in [(3, "probabilidad-basica.html?concept=event"), (4, "confusion.html?concept=aggregation-bias"), (6, "preparacion-variables.html?concept=leakage"), (7, "matriz-confusion.html?concept=false-negative"), (8, "deteccion-anomalias.html?concept=anomaly-threshold"), (9, "ab-testing.html?concept=effect"), (11, "reproducibilidad.html?concept=versions"), (13, "tools-skills.html?concept=tool-contract"), (14, "incidentes.html?concept=postmortem")]:
            page.goto(f"{DOCENTE_BASE}/labs/level-{level}/{route}&teacher=1", wait_until="networkidle")
            button = page.get_by_role("button", name="En vivo")
            assert button.count() == 1
            button.click()
            page.get_by_text("Modo docente oculto", exact=True).wait_for()
            assert "filas" in page.locator("#teacherContent").inner_text()
            page.goto(f"{BASE}/labs/level-{level}/{route}&teacher=1", wait_until="networkidle")
            assert page.get_by_role("button", name="En vivo").count() == 0
            assert page.locator("[data-level-teacher], #teacherContent").count() == 0

        # Level 1 side-by-side evidence. Teacher source is unchanged from main.
        for tag, viewport in (("desktop", {"width": 1440, "height": 900}), ("mobile", {"width": 390, "height": 844})):
            shots = browser.new_context(viewport=viewport, reduced_motion="reduce")
            shot = shots.new_page()
            shot.goto(f"{DOCENTE_BASE}/labs/level-1/alfabetizacion.html?teacher=1", wait_until="networkidle")
            assert shot.locator('.teacher-panel [data-mode="live"]').count() == 1
            shot.screenshot(path=OUTPUT / f"level-1-before-{tag}.png", full_page=True)
            shot.goto(f"{BASE}/labs/level-1/alfabetizacion.html?teacher=1", wait_until="networkidle")
            assert shot.locator(".teacher-panel, [data-level-teacher]").count() == 0
            assert shot.get_by_role("link", name="Guía").count() == 0
            shot.screenshot(path=OUTPUT / f"level-1-after-{tag}.png", full_page=True)
            shots.close()

        # Level 2 still offers the same instructor contract only in the local build.
        page.goto(f"{DOCENTE_BASE}/labs/level-2/resumen-numerico.html?concept=mean&teacher=1", wait_until="networkidle")
        page.get_by_role("button", name="En vivo").click()
        assert "Guion" in page.locator("#teacherContent").inner_text()
        page.goto(f"{BASE}/labs/level-2/resumen-numerico.html?concept=mean&teacher=1", wait_until="networkidle")
        assert page.locator(".teacher, #teacherContent, [data-mode='live']").count() == 0

        # Motion enabled uses a real transition; reduced motion disables it.
        motion = browser.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
        motion_page = motion.new_page()
        motion_page.goto(f"{BASE}/labs/level-6/regresion-lineal.html?concept=fit", wait_until="networkidle")
        duration = motion_page.locator(".edu-svg circle").first.evaluate("el => getComputedStyle(el).transitionDuration")
        assert duration not in {"0s", "0ms"}
        motion_page.locator("#advance").click()
        assert motion_page.locator("#check").is_enabled()
        motion.close()

        mobile = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        mobile_page = mobile.new_page()
        mobile_page.on("console", lambda msg: console_errors.append(f"mobile {msg.type}: {msg.text}") if msg.type in {"error", "warning"} else None)
        mobile_page.on("pageerror", lambda error: page_errors.append(f"mobile: {error}"))
        mobile_page.goto(BASE, wait_until="networkidle")
        no_overflow(mobile_page, "portal mobile")
        mobile_page.screenshot(path=OUTPUT / "github-pages-mobile.png", full_page=True)
        mobile_page.goto(f"{BASE}/placement.html", wait_until="networkidle")
        no_overflow(mobile_page, "diagnostico mobile")
        assert mobile_page.locator("#visualFrame img").count() == 1
        for level, route, filename in [
            (3, "probabilidad-basica.html?concept=event", "level-3-event-mobile.png"),
            (4, "confusion.html?concept=aggregation-bias", "level-4-aggregation-mobile.png"),
            (6, "preparacion-variables.html?concept=leakage", "level-6-leakage-mobile.png"),
            (7, "curvas-calibracion.html?concept=threshold-cost", "level-7-threshold-mobile.png"),
            (8, "deteccion-anomalias.html?concept=anomaly-threshold", "level-8-anomaly-mobile.png"),
            (9, "validacion-temporal.html?concept=temporal-leakage", "level-9-leakage-mobile.png"),
            (9, "experimentacion.html?concept=guardrails", "level-9-guardrails-mobile.png"),
            (11, "etica-sesgo.html?concept=representation", "level-11-representation-mobile.png"),
            (13, "loops-estado.html?concept=stop-budgets", "level-13-stop-budgets-mobile.png"),
            (14, "monitoreo.html?concept=alert-threshold", "level-14-alert-mobile.png"),
        ]:
            mobile_page.goto(f"{BASE}/labs/level-{level}/{route}", wait_until="networkidle")
            no_overflow(mobile_page, f"Nivel {level} mobile")
            assert mobile_page.locator("[data-level-blocks]").count() == 1
            assert mobile_page.locator("[data-level-concepts]").count() == 1
            assert not mobile_page.locator("#check").is_enabled()
            for _ in range(4):
                if mobile_page.locator("#check").is_enabled():
                    break
                mobile_page.locator("#advance").click()
            assert mobile_page.locator("#check").is_enabled()
            mobile_page.screenshot(path=OUTPUT / filename, full_page=True)
        mobile.close(); context.close(); browser.close()

    server.shutdown(); server.server_close()
    instructor_server.shutdown(); instructor_server.server_close()
    if console_errors or page_errors:
        raise AssertionError("Errores de navegador:\n" + "\n".join([*console_errors, *page_errors]))
    print("QA de navegador aprobada: portal, 13 niveles publicados, 197 escenas continuas, 394 ejercicios, modo docente exclusivamente local, separación pública, movimiento, móvil y consola.")


if __name__ == "__main__":
    main()
