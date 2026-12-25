"""Private reference-recognition harness; not a trained classifier or a PCA fit.

Supply your own authorized files as a JSON manifest:
  [{"id":"S01E02","file":"/local/painting.jpg","rights":"authorized local test"}]
No uploads, scraping, image export, or network calls. Use only images you may
process. The small JSON index contains nonreversible fingerprints and IDs,
not artwork. Publication of a derived index requires separate approval.
Dependencies: numpy==2.2.6 pillow==11.2.1.
"""
import argparse
import hashlib
import json
from pathlib import Path

VERSION = "ross-reference-phash-dhash-v1"
CROPS = (1.0, .90, .80)

def image_hash(im):
    import numpy as np
    from PIL import Image,ImageOps
    dct=np.cos(np.pi*(np.arange(32)[None,:]+.5)*np.arange(8)[:,None]/32);dct[0,:]*=1/np.sqrt(2)
    im=ImageOps.exif_transpose(im).convert("L")
    arr=np.asarray(im.resize((32,32),Image.Resampling.LANCZOS),dtype=float)
    co=(dct@arr@dct.T).ravel()
    phash=co[1:]>=np.median(co[1:])
    d=np.asarray(im.resize((9,8),Image.Resampling.LANCZOS),dtype=int)
    dhash=d[:,1:]>d[:,:-1]
    return int("".join(str(int(v)) for v in phash),2),int("".join(str(int(v)) for v in dhash.ravel()),2)

def features(path):
    from PIL import Image,ImageOps
    p=Path(path)
    with p.open("rb") as f:sha=hashlib.file_digest(f,"sha256").hexdigest()
    hashes=[]
    with Image.open(p) as orig:
        im=ImageOps.exif_transpose(orig).convert("RGB")
        w,h=im.size
        for portion in CROPS:
            cw,ch=max(1,round(w*portion)),max(1,round(h*portion));x,y=(w-cw)//2,(h-ch)//2
            a,b=image_hash(im.crop((x,y,x+cw,y+ch)))
            hashes.append([f"{a:016x}",f"{b:016x}"])
    return {"sha256":sha,"hashes":hashes}

def distance(a,b):
    return min((int(x[0],16)^int(y[0],16)).bit_count()+(int(x[1],16)^int(y[1],16)).bit_count() for x in a["hashes"] for y in b["hashes"])

def make_index(entries):
    result=[];seen=set()
    for r in entries:
        id=r["id"]
        if not isinstance(id,str) or not id or id in seen:raise ValueError("invalid or duplicate reference id")
        if not r.get("rights"):raise ValueError("reference requires rights/provenance")
        seen.add(id);result.append({"id":id,**features(r["file"])})
    return {"schema":1,"method":VERSION,"records":sorted(result,key=lambda x:x["id"])}

def rank(query,index):
    if index.get("schema")!=1 or index.get("method")!=VERSION:raise ValueError("index version")
    records=index["records"]
    exact=[r["id"] for r in records if r["sha256"]==query["sha256"]]
    if exact:return {"exact":sorted(exact),"ranked":[{"id":x,"distance":0} for x in sorted(exact)]}
    return {"exact":[],"ranked":sorted([{"id":r["id"],"distance":distance(query,r)} for r in records],key=lambda r:(r["distance"],r["id"]))}

def decision(ranked,max_distance=18,min_margin=10):
    exact=ranked["exact"];items=ranked["ranked"]
    if len(exact)==1:return {"status":"SAME_FILE","id":exact[0],"distance":0}
    if len(exact)>1:return {"status":"AMBIGUOUS","ids":exact}
    if not items:return {"status":"NO_REFERENCE"}
    first=items[0];next_distance=items[1]["distance"] if len(items)>1 else 127
    margin=next_distance-first["distance"]
    if first["distance"]>max_distance:return {"status":"NO_MATCH","distance":first["distance"],"margin":margin}
    if margin<min_margin:return {"status":"AMBIGUOUS","distance":first["distance"],"margin":margin,"ids":[x["id"] for x in items if x["distance"]-first["distance"]<min_margin]}
    return {"status":"LIKELY_SAME_IMAGE","id":first["id"],"distance":first["distance"],"margin":margin}

def pca_identity_ceiling(points):
    """Upper bound if all motif flags were known perfectly and ties deterministic."""
    from collections import Counter
    g=Counter(tuple(sorted(p["motifs"])) for p in points);n=len(points)
    return dict(count=n,profiles=len(g),unique=sum(v==1 for v in g.values()),tied=sum(v for v in g.values() if v>1),max_group=max(g.values()),
                top1=sum(1 for _ in g)/n,top5=sum(min(5,v) for v in g.values())/n)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest="mode",required=True)
    build=sub.add_parser("build");build.add_argument("--manifest",required=True,type=Path);build.add_argument("--out",required=True,type=Path)
    query=sub.add_parser("query");query.add_argument("--index",required=True,type=Path);query.add_argument("--image",required=True,type=Path);query.add_argument("--max-distance",type=int,default=18);query.add_argument("--min-margin",type=int,default=10)
    ceiling=sub.add_parser("ceiling");ceiling.add_argument("--pca",required=True,type=Path)
    args=parser.parse_args()
    if args.mode=="build":
        index=make_index(json.loads(args.manifest.read_text()));args.out.write_text(json.dumps(index,separators=(",",":"))+"\n");print(len(index["records"]),"reference fingerprints written locally")
    elif args.mode=="query":
        result=rank(features(args.image),json.loads(args.index.read_text()));print(json.dumps(decision(result,args.max_distance,args.min_margin),indent=2))
    else:print(json.dumps(pca_identity_ceiling(json.loads(args.pca.read_text())["points"]),indent=2))
if __name__=="__main__":main()
