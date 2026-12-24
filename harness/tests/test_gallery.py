import hashlib
import json
import shutil
from pathlib import Path

import pytest

from harness.config import ROOT
from harness.gallery import validate_gallery

@pytest.fixture
def package(tmp_path):
    shutil.copytree(ROOT / "site/visualizaciones", tmp_path / "site/visualizaciones")
    return tmp_path, tmp_path / "site/visualizaciones/catalog.json"

def change(package, fn):
    root, path = package
    data = json.loads(path.read_text())
    fn(data["entries"][0])
    path.write_text(json.dumps(data))
    return validate_gallery(root)

def test_demo(package):
    assert validate_gallery(package[0]) == []

@pytest.mark.parametrize("edit", [
    lambda e: e.update(kind="episode"),
    lambda e: e.update(kind="pending"),
    lambda e: e.update(data="../private.json"),
    lambda e: e.update(sha256="0"*64),
    lambda e: e.update(episode="Ross"),
    lambda e: e["source"].update(license="unknown"),
    lambda e: e.update(approval={"status":"PUBLICATION_APPROVED"}),
])
def test_reject_bad_manifest(package, edit):
    assert change(package, edit)

def test_unregistered_file(package):
    root, path = package
    (path.parent/"data"/"private.json").write_text("{}")
    assert validate_gallery(root)

def test_extra_metadata(package):
    assert change(package, lambda e: e.update(private_notes="not permitted"))

def test_modified_payload(package):
    root, path = package
    (path.parent/"data"/"demo-ejes.json").write_text("{}")
    assert validate_gallery(root)

def test_no_variation_even_with_new_hash(package):
    root, path = package
    f = path.parent/"data"/"demo-ejes.json"
    f.write_text(json.dumps({"points":[{"id":str(i),"label":str(i),"x":0,"y":0} for i in range(3)]}))
    assert change(package, lambda e:e.update(sha256=hashlib.sha256(f.read_bytes()).hexdigest()))

def test_episode_contract(package):
    # Fixture only: fictitious commit/approval reference, never published or copied to site.
    def edit(e):
        revision="a"*40
        e["kind"]="episode"
        e["source"].update(revision=revision,url="https://github.com/jcval94/example/blob/"+revision+"/result.json")
        e["approval"]={"status":"PUBLICATION_APPROVED","date":"2026-12-24","research_commit":revision,"data_sha256":e["sha256"],"evidence":"https://github.com/jcval94/example/issues/1#issuecomment-1"}
    assert change(package, edit)==[]
    assert change(package, lambda e:e["approval"].update(research_commit="b"*40))

def test_nested_design_links_resolve_to_real_build_source(tmp_path, monkeypatch):
    from scripts import validate_content
    monkeypatch.setattr(validate_content, "ROOT", tmp_path)
    page = tmp_path / "site/visualizaciones/index.html"
    page.parent.mkdir(parents=True)
    design = tmp_path / "design/tokens/tokens.css"
    design.parent.mkdir(parents=True)
    design.write_text(":root {}")
    page.write_text('<link rel="stylesheet" href="../design/tokens/tokens.css">')
    validate_content.validate_links(page)
    design.unlink()
    with pytest.raises(AssertionError, match="Enlace local roto"):
        validate_content.validate_links(page)
