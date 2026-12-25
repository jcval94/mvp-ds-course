"""PD image recognition benchmark. Only locally staged Met Open Access images;
retrieve using the source and SHA in ross-vision-beta-eval.json. Never fetch or
publish Bob Ross images. Fixed splits by deterministic ID hash, tune exclusively
on calibration; report transformation-specific recall and negative false hits.
"""
import argparse,hashlib,json
from pathlib import Path
from PIL import Image,ImageEnhance,ImageOps
from ross_reference_identity import features,make_index,rank,decision,pca_identity_ceiling

def transformed(path,root,id):
    out={}
    with Image.open(path) as src:
        im=ImageOps.exif_transpose(src).convert("RGB")
        w,h=im.size
        def save(name,art,quality=75):
            f=root/f"{id}-{name}.jpg";art.save(f,format="JPEG",quality=quality);out[name]=f
        save("jpeg45",im,45)
        resized=im.copy();resized.thumbnail((256,256),Image.Resampling.LANCZOS);save("resize256",resized)
        save("brightness",ImageEnhance.Brightness(im).enhance(1.25))
        save("crop5",im.crop((round(w*.05),round(h*.05),round(w*.95),round(h*.95))))
        save("crop12",im.crop((round(w*.12),round(h*.12),round(w*.88),round(h*.88))))
        save("rotate3",im.rotate(3,resample=Image.Resampling.BICUBIC,fillcolor=(240,240,240)))
        save("frame5",ImageOps.expand(im,border=round(min(w,h)*.05),fill=(245,240,234)))
    return out

def make_cases(refs,negatives,images,root):
    index=make_index([{"id":str(r["id"]),"file":str(images/f"{r['id']}.jpg"),"rights":"Met Open Access PD"} for r in refs])
    cases=[]
    for r in refs:
        id=str(r["id"]);p=images/f"{id}.jpg"
        # Exact file and all variants; same image copy, not a repainting.
        for kind,f in {"original":p,**transformed(p,root,id)}.items():
            cases.append({"id":id,"kind":kind,"expected":id,"rank":rank(features(f),index)})
    for r in negatives:
        id=str(r["id"]);p=images/f"{id}.jpg"
        for kind,f in {"negative":p,**{"negative-"+k:v for k,v in transformed(p,root,id).items() if k in ("jpeg45","crop5")}}.items():
            cases.append({"id":id,"kind":kind,"expected":None,"rank":rank(features(f),index)})
    return cases

def evaluate(cases,d,m):
    positive=wrong=negative=0;groups={}
    for c in cases:
        found=decision(c["rank"],d,m);id=found.get("id")
        key=c["kind"];g=groups.setdefault(key,{"n":0,"correct":0,"wrong":0,"abstain":0});g["n"]+=1
        if c["expected"] is None:
            if id is not None:negative+=1;g["wrong"]+=1
            else:g["correct"]+=1
        elif id==c["expected"]:positive+=1;g["correct"]+=1
        elif id is not None:wrong+=1;g["wrong"]+=1
        else:g["abstain"]+=1
    return dict(correct=positive,wrong=wrong,false_accept=negative,by_kind=groups)

def main():
    root=Path(__file__).resolve().parents[1]
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument("--images",required=True,type=Path);parser.add_argument("--cache",required=True,type=Path);parser.add_argument("--out",required=True,type=Path);args=parser.parse_args();args.cache.mkdir(parents=True,exist_ok=True)
    records=[r for r in json.loads((root/"docs/architecture/ross-vision-beta-eval.json").read_text())["records"] if r.get("public_domain") and "image" in r]
    byid={r["id"]:r for r in records};records=sorted(byid.values(),key=lambda r:hashlib.sha256(("ross-reference-v1:"+str(r["id"])).encode()).hexdigest())
    for r in records:
        file=args.images/f"{r['id']}.jpg"
        with file.open("rb") as f:assert hashlib.file_digest(f,"sha256").hexdigest()==r["sha256"],file
    # Separate original-art IDs in calibration and test (no same reference in both).
    split=len(records)//2;cal,test=records[:split],records[split:]
    nneg=lambda xs:max(4,len(xs)//4)
    calref,calneg=cal[nneg(cal):],cal[:nneg(cal)];testref,testneg=test[nneg(test):],test[:nneg(test)]
    c=make_cases(calref,calneg,args.images,args.cache);t=make_cases(testref,testneg,args.images,args.cache)
    # Prefer zero false accepts/wrong matches; then highest true recall, stricter cutoff.
    trials=[]
    for d in (8,12,16,18,20,22,24,28,32):
        for m in (3,5,6,8,10):
            r=evaluate(c,d,m);trials.append((-(r["wrong"]+r["false_accept"]),r["correct"],-d,m))
    _,_,nd,m=max(trials);d=-nd
    doc={"method":"reference-v1 deterministic non-overlap IDs, exact-file SHA plus 127-bit DCT/difference hashes over three central crops",
         "scope":"Only PD Met paintings. Results apply to near-identical copies, not Bob Ross attribution or artistic resemblance.",
         "thresholds":{"distance":d,"margin":m},
         "calibration":{"reference_ids":[r["id"] for r in calref],"negative_ids":[r["id"] for r in calneg],"metrics":evaluate(c,d,m)},
         "test":{"reference_ids":[r["id"] for r in testref],"negative_ids":[r["id"] for r in testneg],"metrics":evaluate(t,d,m)},
         "pca_ceiling":pca_identity_ceiling(json.loads((root/"site/visualizaciones/data/ross-pca.json").read_text())["points"])}
    args.out.write_text(json.dumps(doc,indent=2)+"\n");print(json.dumps(doc,indent=2))
if __name__=="__main__":main()
