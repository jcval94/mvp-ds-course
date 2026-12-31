"""Pedido del autor (31 dic 2026): en la página principal, el alumno va a los laboratorios y no a los casos."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def test_portada_lleva_al_laboratorio_del_tema():
    script = (ROOT / "site" / "app.js").read_text(encoding="utf-8")
    # El temario, «Empezar gratis» y la misión guardada salen de entrada(): siempre el laboratorio.
    assert "const entrada = (block) => block.href;" in script
    assert "block.leccion || block.href" not in script


def test_mision_guardada_en_un_caso_se_cambia_por_su_laboratorio():
    script = (ROOT / "site" / "app.js").read_text(encoding="utf-8")
    assert "alLaboratorio" in script
    assert 'const readLastMission = () => alLaboratorio(readJson("dcf-last-mission"));' in script
