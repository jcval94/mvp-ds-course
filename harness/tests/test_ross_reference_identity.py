import json
import sys
from pathlib import Path
import pytest
from harness.config import ROOT
sys.path.insert(0,str(ROOT/"scripts"))
from ross_reference_identity import VERSION, decision, rank, distance, pca_identity_ceiling, make_index, features

def test_frozen_pca_identity_ceiling():
    points=json.loads((ROOT/"site/visualizaciones/data/ross-pca.json").read_text())["points"]
    ceiling=pca_identity_ceiling(points)
    assert (ceiling["count"],ceiling["profiles"],ceiling["unique"],ceiling["tied"],ceiling["max_group"])==(381,122,53,328,20)
    assert ceiling["top1"]==pytest.approx(122/381)
    assert ceiling["top5"]==pytest.approx(280/381)

def test_fingerprint_decisions_distinguish_exact_ambiguous_and_rejected():
    a={"id":"S01E01","sha256":"a","hashes":[["0000000000000000","0000000000000000"]]}
    b={"id":"S01E02","sha256":"b","hashes":[["ffffffffffffffff","ffffffffffffffff"]]}
    index={"schema":1,"method":VERSION,"records":[a,b]}
    assert distance(a,b)==128
    assert decision(rank(a,index))=={"status":"SAME_FILE","id":"S01E01","distance":0}
    assert decision(rank({**a,"sha256":"not-the-same-bytes"},index))["status"]=="LIKELY_SAME_IMAGE"
    assert decision(rank(a,{**index,"records":[a,{**a,"id":"S02E01"}]}))=={"status":"AMBIGUOUS","ids":["S01E01","S02E01"]}
    q={"sha256":"unknown","hashes":[["aaaaaaaaaaaaaaaa","5555555555555555"]]}
    assert decision(rank(q,index))["status"]=="NO_MATCH"
    close={**a,"sha256":"c","id":"S01E03"}
    assert decision(rank({**a,"sha256":"unknown"}, {**index,"records":[a,close,b]}))["status"]=="AMBIGUOUS"
    with pytest.raises(ValueError):rank(q,{"schema":0,"method":VERSION,"records":[]})
    with pytest.raises(ValueError):make_index([{"id":"S01E01","file":"unused"}])

def test_local_pixels_resize_and_reencode(tmp_path):
    pytest.importorskip("numpy");pytest.importorskip("PIL")
    from PIL import Image, ImageDraw
    a=Image.new("RGB",(256,160),"#789abc");d=ImageDraw.Draw(a)
    d.polygon([(0,160),(100,10),(256,160)],fill="#102c19");d.ellipse((185,8,222,45),fill="#ffe066");d.rectangle((55,115,78,155),fill="#ae6430")
    p=tmp_path/"ref.png";a.save(p)
    q=tmp_path/"changed.jpg";a.resize((180,113)).save(q,quality=45)
    idx=make_index([{"id":"S01E01","file":p,"rights":"synthetic fixture"}])
    assert decision(rank(features(p),idx))["status"]=="SAME_FILE"
    assert decision(rank(features(q),idx))["status"]=="LIKELY_SAME_IMAGE"

def test_mar_update_has_frozen_new_holdout_evidence():
    """The published candidate is tied to the held-out evidence, not training fit."""
    import hashlib
    evidence=json.loads((ROOT/"docs/architecture/ross-vision-mar-confirmation-results.json").read_text())
    config=ROOT/"site/visualizaciones/ejes/visitor-model.json"
    # Preserve the exact v2 evidence even after the independent river-only
    # update. Restoring the prior river head must reconstruct all v2 bytes.
    river = json.loads((ROOT/"docs/architecture/ross-vision-river-confirmation.json").read_text())
    prior = json.loads(config.read_text())
    i = prior["labels"].index("rios")
    prior["weights"][i] = river["baseline_river_head"]["weight"]
    prior["thresholds"][i] = river["baseline_river_head"]["threshold"]
    restored = (json.dumps(prior,separators=(",",":"))+"\n").encode()
    assert hashlib.sha256(restored).hexdigest()==evidence["candidate_sha256"]==river["baseline_sha256"]
    assert evidence["baseline"]["water"]["mar"]["tp"]==2
    assert evidence["candidate"]["water"]["mar"]["tp"]==6
    assert evidence["candidate"]["pca_rmse"]<evidence["baseline"]["pca_rmse"]
    for k in ("lagos","rios"):
        assert evidence["baseline"]["water"][k]==evidence["candidate"]["water"][k]
