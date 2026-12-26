import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
from build_pages import add_level2_block_counts

LEVEL2 = ROOT / "generated/data-class-description-level-2"


def test_level2_cards_say_how_many_concepts(tmp_path):
    """Las capas vivo, encargos y calle leen «N conceptos» de cada tarjeta de la portada."""
    manifest = json.loads((LEVEL2 / "manifest.json").read_text(encoding="utf-8"))
    shutil.copy2(LEVEL2 / "index.html", tmp_path / "index.html")
    add_level2_block_counts(tmp_path, manifest)
    html = (tmp_path / "index.html").read_text(encoding="utf-8")
    for block in manifest["blocks"]:
        card = re.search(rf'<article class="block-row">(?:(?!</article>).)*href="{re.escape(block["href"])}"', html, re.S)
        assert card, block["href"]
        assert f'<span class="block-meta">{block["concept_count"]} conceptos</span>' in card.group(0)
    assert sum(block["concept_count"] for block in manifest["blocks"]) == manifest["concept_count"]


def test_level2_theme_leaves_no_teal_literals():
    """La hoja del Nivel 2 trae verdes azulados escritos a mano; el tema del curso los reasigna."""
    styles = (LEVEL2 / "assets/styles.css").read_text(encoding="utf-8")
    app = (LEVEL2 / "assets/app.js").read_text(encoding="utf-8")
    theme = (ROOT / "design/themes/level-legacy.css").read_text(encoding="utf-8")
    assert ".module-nav a.active { color: #056864" not in theme
    for selector in (".module-nav a.active", ".bar", ".exercise-evidence"):
        assert selector in styles and re.search(rf"^{re.escape(selector)} {{[^}}]*var\(--accent", theme, re.M), selector
    for literal in ('"#087f7b"', '"#dff3f1"'):
        if literal in app:
            assert f"[stroke={literal}]" in theme or f"[fill={literal}]" in theme, literal
