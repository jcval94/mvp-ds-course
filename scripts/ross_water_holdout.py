"""Compare frozen baseline with the mar-only model on an independently staged PD set."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image
from ross_water_calibration import ROOT,LABELS,metrics,sha
from ross_vision_beta import VISION_SHA

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--baseline",type=Path,required=True);p.add_argument("--candidate",type=Path,required=True);p.add_argument("--vision",type=Path,required=True);p.add_argument("--images",type=Path,required=True);p.add_argument("--out",type=Path,required=True);args=p.parse_args()
    sha(args.baseline,"97ae6fe3b8473f231aae603e5cd9e9b5878644826f792c817ba63beca42e73d8");sha(args.candidate,"8f5ac89b502f99c8d0b59af12723ae13a19e8cc3311c1be9c4128054531fb5a6");sha(args.vision,VISION_SHA)
    a=json.loads(args.baseline.read_text());b=json.loads(args.candidate.read_text())
    assert all(a["weights"][i]==b["weights"][i] and a["thresholds"][i]==b["thresholds"][i] for i,k in enumerate(LABELS) if k!="mar")
    records=json.loads((ROOT/"docs/architecture/ross-vision-mar-confirmation.json").read_text())["records"];X=[];Y=[]
    opt=ort.SessionOptions();opt.intra_op_num_threads=4;s=ort.InferenceSession(str(args.vision),sess_options=opt,providers=["CPUExecutionProvider"])
    for r in records:
        f=args.images/f"{r['id']}.jpg";sha(f,r["sha256"])
        with Image.open(f) as im:px=(np.asarray(im.convert("RGB").resize((224,224),Image.Resampling.BICUBIC)).astype(np.float32)/127.5-1).transpose(2,0,1)[None]
        v=s.run(["pooler_output"],{"pixel_values":px})[0][0];v/=np.linalg.norm(v);X.append(v);Y.append([int(k in r["motifs"]) for k in LABELS])
    X=np.array(X);Y=np.array(Y);A=(X@np.array(a["weights"]).T>=a["thresholds"]).astype(int);B=(X@np.array(b["weights"]).T>=b["thresholds"]).astype(int)
    roster=json.loads((ROOT/"site/visualizaciones/data/ross-pca.json").read_text())["points"];mu=np.mean([[k in r["motifs"] for k in LABELS] for r in roster],axis=0);sd=np.sqrt(mu*(1-mu));mask=np.ones(len(records),bool)
    result={"baseline_sha256":hashlib.sha256(args.baseline.read_bytes()).hexdigest(),"candidate_sha256":hashlib.sha256(args.candidate.read_bytes()).hexdigest(),"baseline":metrics(Y,A,mask,sd),"candidate":metrics(Y,B,mask,sd),"cases":[{"id":r["id"],"truth":r["motifs"],"baseline":[k for k,v in zip(LABELS,A[i]) if v],"candidate":[k for k,v in zip(LABELS,B[i]) if v]} for i,r in enumerate(records)]}
    args.out.write_text(json.dumps(result,indent=2)+"\n");print(json.dumps({k:v for k,v in result.items() if k!="cases"},indent=2))
if __name__=="__main__":main()
