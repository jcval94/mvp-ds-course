"""Offline evidence and regression gates for the single river-head update."""
import hashlib
import json
import math
from harness.config import ROOT

DOCS = ROOT / "docs/architecture"
SITE = ROOT / "site/visualizaciones"
EVIDENCE = json.loads((DOCS / "ross-vision-river-confirmation.json").read_text())


def test_frozen_candidate_changes_only_rivers_and_preserves_pca():
    path = SITE / "ejes/visitor-model.json"
    current = json.loads(path.read_text())
    assert hashlib.sha256(path.read_bytes()).hexdigest() == EVIDENCE["candidate_sha256"]
    index = current["labels"].index("rios")
    old = EVIDENCE["baseline_river_head"]
    assert current["weights"][index] != old["weight"]
    assert current["thresholds"][index] != old["threshold"]
    current["weights"][index] = old["weight"]
    current["thresholds"][index] = old["threshold"]
    # The full prior hash guarantees every other head, shape, model pin and
    # threshold is untouched, not just the sea classifier.
    encoded = (json.dumps(current, separators=(",", ":"))+"\n").encode()
    assert hashlib.sha256(encoded).hexdigest() == EVIDENCE["baseline_sha256"]
    assert hashlib.sha256((SITE/"data/ross-pca.json").read_bytes()).hexdigest() == "4983984d58b89967bd19fb62e416de0195d1b41952575d8ff9b554f9f123c5f2"


def test_held_out_museums_are_disjoint_and_rights_recorded():
    history = [
        r for name in ("ross-vision-beta-eval.json", "ross-vision-water-experiment.json", "ross-vision-mar-confirmation.json")
        for r in json.loads((DOCS/name).read_text())["records"] if r.get("image")
    ]
    old = {r["id"] for r in history}
    rows = [r for h in EVIDENCE["holdouts"].values() for r in h["python"]["records"]]
    assert len(old) == len(history) == EVIDENCE["training_records"] == 108
    assert len({r["id"] for r in rows}) == len(rows) == 68
    assert not old.intersection(r["id"] for r in rows)
    assert all(r["public_domain"] and len(r["sha256"]) == 64 and r["image"].startswith("https://") for r in rows)
    assert all(r["openaccess"] == "1" for r in rows if str(r["id"]).startswith("NGA-"))


def river_counts(rows, model):
    tp = fp = fn = 0
    for r in rows:
        actual = "rios" in r["truth"]
        predicted = "rios" in r[model]
        tp += actual and predicted
        fp += not actual and predicted
        fn += actual and not predicted
    return tp, fp, fn


def test_real_browser_holdouts_and_python_metrics_preserve_nonriver_motifs():
    totals = {"baseline": [0, 0, 0], "rios": [0, 0, 0]}
    for museum, expected_size in (("met",40),("nga",28)):
        h = EVIDENCE["holdouts"][museum]
        records = h["python"]["records"]
        rows = h["browser"]["cases"]
        assert len(records) == len(rows) == expected_size
        assert [(r["id"], r["motifs"]) for r in records] == [(r["id"], r["truth"]) for r in rows]
        for engine, cases in (("browser", rows), ("python", [r | {"truth": r["motifs"]} for r in records])):
            results = h[engine]["results"]
            for r in cases:
                assert set(r["baseline"]) - {"rios"} == set(r["rios"]) - {"rios"}
            for model in ("baseline", "rios"):
                counts = river_counts(cases, model)
                metrics = results[model]["water"]["rios"]
                assert counts == (metrics["tp"], metrics["fp"], metrics["fn"])
                tp, fp, fn = counts
                assert math.isclose(metrics["f1"], 2*tp/(2*tp+fp+fn))
                if engine == "browser":
                    totals[model] = [a+b for a,b in zip(totals[model],counts)]
            assert results["rios"]["pca_rmse"] < results["baseline"]["pca_rmse"]
            for label in ("mar","lagos"):
                assert results["rios"]["water"][label] == results["baseline"]["water"][label]
    assert totals == {"baseline":[11,25,5],"rios":[12,18,4]}
    assert EVIDENCE["training"]["rios"]["selected"] == "ridge-1.0"
