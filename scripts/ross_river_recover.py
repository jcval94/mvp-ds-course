"""Stage only pinned public-domain art and immutable model assets for offline tests."""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from ross_vision_probe import download
from ross_vision_beta import REPO, REV, VISION_SHA, TEXT_SHA, TOKENIZER_SHA

ROOT = Path(__file__).resolve().parents[1]
WASM_SHA = "71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4"


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--cache", required=True, type=Path)
    args = p.parse_args()
    cache = args.cache
    (cache / "models").mkdir(parents=True, exist_ok=True)
    (cache / "imgs").mkdir(parents=True, exist_ok=True)
    root = f"https://huggingface.co/{REPO}/resolve/{REV}"
    jobs = [
        (root + "/onnx/vision_model_quantized.onnx", cache / "models/vision.onnx", VISION_SHA),
        (root + "/onnx/text_model_quantized.onnx", cache / "models/text.onnx", TEXT_SHA),
        ("https://huggingface.co/google/siglip-base-patch16-224/resolve/7fd15f0689c79d79e38b1c2e2e2370a7bf2761ed/tokenizer.json", cache / "models/tokenizer.json", TOKENIZER_SHA),
        ("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort-wasm-simd-threaded.wasm", cache / "models/ort-wasm-simd-threaded.wasm", WASM_SHA),
    ]
    docs = ROOT / "docs/architecture"
    historical = [
        r for name in ("ross-vision-beta-eval.json", "ross-vision-water-experiment.json", "ross-vision-mar-confirmation.json")
        for r in json.loads((docs / name).read_text())["records"] if r.get("image")
    ]
    evidence = json.loads((docs / "ross-vision-river-confirmation.json").read_text())
    holdout = [r for result in evidence["holdouts"].values() for r in result["python"]["records"]]
    rows = historical + holdout
    assert len(rows) == 176 and len({r["id"] for r in rows}) == len(rows)
    assert all(r["public_domain"] for r in rows)
    jobs.extend((r["image"], cache / "imgs" / f"{r['id']}.jpg", r["sha256"]) for r in rows)
    with ThreadPoolExecutor(max_workers=8) as workers:
        list(workers.map(lambda job: download(*job), jobs))
    print(f"Verified {len(rows)} image SHA-256s and 4 model/runtime assets.")


if __name__ == "__main__":
    main()
