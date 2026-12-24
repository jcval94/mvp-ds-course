"""Optional offline pilot for automatic visitor motif detection (no public UI).

Setup in an isolated venv:
 pip install numpy==2.2.6 pillow==11.2.1 onnxruntime==1.24.4 tokenizers==0.22.2
Run: python scripts/ross_vision_probe.py --cache /tmp/ross-vision-models --images /path/to/12-labeled-probe-images --model siglip
Requires explicit network access only for immutable model downloads.
Each image file is named after its dominant motif; no uploads, no API calls.
Top-1/top-3 are a smoke probe, NOT multi-label accuracy or calibration.
"""
import argparse
import hashlib
import json
import time
from pathlib import Path
from urllib.request import urlopen

LABELS={"arboles":"trees, a forest of evergreen trees","cascadas":"a waterfall tumbling down a cliff",
 "estructuras":"a building or a wooden cabin","flores":"flowers and blossoms","lagos":"a still freshwater lake",
 "mar":"ocean waves and the sea","montanas":"mountains and peaks","nieve":"snow covering the ground or mountains",
 "nubes":"clouds in the sky","rios":"a winding river or stream","rocas":"rocks and boulders","sol":"a visible sun disk"}
MODELS={
 "tinyclip":("onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX","9463a9c508a344c837ffefe9d724f3827bf2dc79",
  "10921310ddef06557ec1598d1260470a0a4db53f70ffe0deb60b946dcad6d27a"),
 "siglip":("onnx-community/siglip-base-patch16-224-ONNX","9f0328bdd0eb4f62d0f6c10625f43d882b32102b",
  "6f4f2d66dac783d6a72204961df627789fc559c98ab76f8ea36c4f6b1ba89058")}
def download(url,path,expected=None):
    if not path.exists():
        temp=path.with_suffix(".part")
        with urlopen(url,timeout=120) as resp,temp.open("wb") as fh:
            while True:
                data=resp.read(1024*1024)
                if not data:break
                fh.write(data)
        temp.rename(path)
    if expected:
        with path.open("rb") as f:
            if hashlib.file_digest(f,"sha256").hexdigest()!=expected:raise ValueError("model hash mismatch")
    return path
def main():
    import numpy as np
    import onnxruntime as ort
    from PIL import Image,ImageOps
    from tokenizers import Tokenizer
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--cache",required=True,type=Path)
    ap.add_argument("--images",required=True,type=Path)
    ap.add_argument("--model",choices=MODELS,required=True)
    ap.add_argument("--output",type=Path)
    ap.add_argument("--crops",action="store_true",help="Also probe four overlapping local crops; SigLIP only.")
    args=ap.parse_args()
    name,rev,sha=MODELS[args.model]
    cache=args.cache/args.model;cache.mkdir(parents=True,exist_ok=True)
    root=f"https://huggingface.co/{name}/resolve/{rev}"
    weights=download(root+"/onnx/model_quantized.onnx",cache/"model_quantized.onnx",sha)
    tokenizer_root=root if args.model=="tinyclip" else "https://huggingface.co/google/siglip-base-patch16-224/resolve/7fd15f0689c79d79e38b1c2e2e2370a7bf2761ed"
    tokenizer=Tokenizer.from_file(str(download(tokenizer_root+"/tokenizer.json",cache/"tokenizer.json")))
    labels=list(LABELS)
    tiny=args.model=="tinyclip"
    if tiny and args.crops:ap.error("--crops is only defined for SigLIP")
    prompts=([f"a landscape painting featuring {v}" for v in LABELS.values()]+[f"a landscape painting without {v}" for v in LABELS.values()]) if tiny else [f"This is a landscape painting of {v}." for v in LABELS.values()]
    tokenizer.enable_padding(length=77 if tiny else 64,pad_id=49407 if tiny else 1,pad_token="<|endoftext|>" if tiny else "</s>")
    examples=tokenizer.encode_batch(prompts)
    ids=np.array([e.ids for e in examples],dtype=np.int64)
    mask=np.array([e.attention_mask for e in examples],dtype=np.int64)
    opt=ort.SessionOptions();opt.intra_op_num_threads=2;opt.inter_op_num_threads=1
    session=ort.InferenceSession(str(weights),sess_options=opt,providers=["CPUExecutionProvider"])
    results=[]
    for label in labels+["neutral"]:
        path=next((args.images/f"{label}.{suffix}" for suffix in ("png","jpg","webp") if (args.images/f"{label}.{suffix}").is_file()),None)
        if not path:continue
        with Image.open(path) as im:
            im=im.convert("RGB")
            w,h=im.size
            patches=[im]
            if args.crops:
                patches += [im.crop((int(x*w),int(y*h),int((x+.65)*w),int((y+.65)*h))) for y in (0,.35) for x in (0,.35)]
            pixels=[]
            for patch in patches:
                patch=ImageOps.fit(patch,(224,224),Image.Resampling.BICUBIC) if tiny else patch.resize((224,224),Image.Resampling.BICUBIC)
                px=np.asarray(patch).astype(np.float32)/255
                px=((px-np.array([.48145466,.4578275,.40821073],np.float32))/np.array([.26862954,.26130258,.27577711],np.float32)) if tiny else px*2-1
                pixels.append(px.transpose(2,0,1))
        inputs={"input_ids":ids,"pixel_values":np.stack(pixels)}
        if tiny:inputs["attention_mask"]=mask
        start=time.perf_counter()
        logits=session.run(["logits_per_image"],inputs)[0]
        elapsed=time.perf_counter()-start
        positive=logits[0,:12] if tiny else (1/(1+np.exp(-logits))).max(0)
        logits=logits[0]
        rank=np.argsort(-positive)
        pred=logits[:12]-logits[12:] > 0 if tiny else positive>.5
        results.append({"target":label,"top1":labels[rank[0]],"top3":[labels[i] for i in rank[:3]],
            "threshold_preview":[labels[i] for i in np.where(pred)[0]],
            "scores":{k:round(float(v),4) for k,v in zip(labels,positive)},"seconds":round(elapsed,3)})
    valid=[r for r in results if r["target"]!="neutral"]
    report={"model":name,"revision":rev,"sha256":sha,"crop_mode":args.crops,"n":len(valid),"top1":sum(r["target"]==r["top1"] for r in valid),
       "top3":sum(r["target"] in r["top3"] for r in valid),"results":results}
    text=json.dumps(report,indent=2,ensure_ascii=False)
    if args.output:args.output.write_text(text)
    print(text)
if __name__=="__main__":main()
