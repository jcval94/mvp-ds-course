"""Prepare 13 compact WebP backgrounds from four authorized ImageGen PNG boards.

No generation, network or artwork scraping. Technical cropping and compression
only. Run with Pillow==13.0.0. The four source boards must match the source
SHA-256s in the versioned manifest to reproduce exact bytes.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
from PIL import Image

KEYS=[("arboles","montanas","lagos","mar"),("cascadas","rios","nieve","nubes"),("estructuras","flores","rocas","sol"),("neutral",)]
def prepare(files,output,manifest):
    template=json.loads(manifest.read_text(encoding="utf-8"))
    output.mkdir(parents=True,exist_ok=True)
    tiles={}
    for n,(f,keys,expected) in enumerate(zip(files,KEYS,template["sources"]),1):
        raw=f.read_bytes()
        if hashlib.sha256(raw).hexdigest()!=expected["sha256"]:raise ValueError(f"source board {n} hash")
        with Image.open(io.BytesIO(raw)) as source:
            im=source.convert("RGB")
            w,h=im.size
            for i,key in enumerate(keys):
                if len(keys)==4:
                    x0,x1=(0,w//2) if i%2==0 else (w//2,w)
                    y0,y1=(0,h//2) if i//2==0 else (h//2,h)
                else:x0,y0,x1,y1=0,0,w,h
                tile=im.crop((x0,y0,x1,y1))
                size=min(640,tile.width,tile.height)
                tile.thumbnail((size,size),Image.Resampling.LANCZOS)
                for q in (86,82,78,74,70,66,62,58):
                    buffer=io.BytesIO();tile.save(buffer,format="WEBP",quality=q,method=6);data=buffer.getvalue()
                    if len(data)<=100_000:break
                if len(data)>100_000:raise ValueError(f"tile {key} exceeds budget")
                entry={"source_board":n,"crop":[x0,y0,x1,y1],"width":tile.width,"height":tile.height,"bytes":len(data),"quality":q,"sha256":hashlib.sha256(data).hexdigest()}
                if entry!=template["tiles"][key]:raise ValueError(f"tile {key} differs from recorded asset")
                (output/f"{key}.webp").write_bytes(data);tiles[key]=entry
    total=sum(t["bytes"] for t in tiles.values())
    if total>1_300_000 or total!=template["total_webp_bytes"]:raise ValueError("total budget")
    print(f"{len(tiles)} assets verified; {total} bytes")
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("boards",nargs=4,type=Path)
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--manifest",type=Path,default=Path("site/visualizaciones/ejes/art/manifest.json"))
    args=parser.parse_args();prepare(args.boards,args.out,args.manifest)
