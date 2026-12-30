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

def test_cinema_exact_approval_and_data(package):
    root, path = package
    m=json.loads(path.read_text())
    e=next(e for e in m["entries"] if e["id"]=="ross-pca")
    assert validate_gallery(root)==[]
    assert e["sha256"] == "4983984d58b89967bd19fb62e416de0195d1b41952575d8ff9b554f9f123c5f2"
    data=json.loads((path.parent/e["data"]).read_text())
    assert len(data["points"])==381
    assert len({p["id"] for p in data["points"]})==381
    assert data["status"]=="MEASURED_PENDING_REVIEW"
    e["approval"]=None
    path.write_text(json.dumps(m))
    assert validate_gallery(root)

def test_cinema_link_host_guard(package):
    root, path=package
    q=path.parent/"cinema/links.json"
    index=json.loads(q.read_text())
    first=next(iter(index["links"].values()))
    first["url"]="https://unknown.example/image.png"
    q.write_text(json.dumps(index))
    assert validate_gallery(root)

def test_cinema_variance_mismatch_even_with_adjusted_hash(package):
    root,path=package
    m=json.loads(path.read_text())
    e=next(e for e in m["entries"] if e["id"]=="ross-pca")
    f=path.parent/e["data"]
    payload=json.loads(f.read_text())
    payload["components"][0]["ratio"]=.9
    f.write_text(json.dumps(payload))
    e["sha256"]=hashlib.sha256(f.read_bytes()).hexdigest()
    e["approval"]["data_sha256"]=e["sha256"]
    path.write_text(json.dumps(m))
    assert validate_gallery(root)

def test_axes_requires_separate_approval(package):
    root,path=package
    m=json.loads(path.read_text())
    e=next(e for e in m["entries"] if e["id"]=="ross-pca-12")
    assert validate_gallery(root)==[]
    assert e["sha256"]=="e3b4ca98203a02a4be0c622b31a03e1d375a12e973f878ec5bd3df6bd3132aa5"
    e["approval"]=None;path.write_text(json.dumps(m))
    assert validate_gallery(root)

def test_axes_cannot_change_previously_approved_pc(package):
    root,path=package
    m=json.loads(path.read_text())
    e=next(e for e in m["entries"] if e["id"]=="ross-pca-12")
    f=path.parent/e["data"];p=json.loads(f.read_text())
    p["scores"][0]["values"][0]+=.1
    f.write_text(json.dumps(p));e["sha256"]=hashlib.sha256(f.read_bytes()).hexdigest()
    e["approval"]["data_sha256"]=e["sha256"];path.write_text(json.dumps(m))
    assert validate_gallery(root)

def test_axes_requires_12_orthogonal_scores(package):
    root,path=package
    m=json.loads(path.read_text())
    e=next(e for e in m["entries"] if e["id"]=="ross-pca-12")
    f=path.parent/e["data"];p=json.loads(f.read_text())
    p["scores"][0]["values"][7]+=1
    f.write_text(json.dumps(p));e["sha256"]=hashlib.sha256(f.read_bytes()).hexdigest()
    e["approval"]["data_sha256"]=e["sha256"];path.write_text(json.dumps(m))
    assert validate_gallery(root)

def test_ai_landscape_integrity_and_size(package):
    root,path=package
    assert validate_gallery(root)==[]
    manifest=json.loads((path.parent/"ejes/art/manifest.json").read_text())
    assert len(manifest["tiles"])==13
    assert manifest["total_webp_bytes"]<=1_300_000
    assert all(t["bytes"]<=100_000 for t in manifest["tiles"].values())
    f=path.parent/"ejes/art/mar.webp"
    f.write_bytes(f.read_bytes()+b"!")
    assert validate_gallery(root)

def test_preview_must_be_small_webp(package):
    root, path = package
    preview = path.parent/"previews"/"ejes.webp"
    preview.write_bytes(b"not a webp")
    assert validate_gallery(root)
    preview.write_bytes(b"RIFF\0\0\0\0WEBP" + b"\0"*40_000)
    assert validate_gallery(root)

def test_preview_required(package):
    root, path = package
    (path.parent/"previews"/"demo.webp").unlink()
    assert validate_gallery(root)
