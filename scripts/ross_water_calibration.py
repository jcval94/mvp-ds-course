"""Compare frozen SigLIP water detection and bounded recalibration.

No image upload or model API. Stage model/tokenizer files and Met PD images
using documented SHA-256s; command emits candidate JSON and evidence, never
writes the deployed file. Training-only selection; untouched new water test.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image
import onnxruntime as ort
from tokenizers import Tokenizer
from ross_vision_beta import VISION_SHA,TEXT_SHA,TOKENIZER_SHA
ROOT=Path(__file__).resolve().parents[1]
LABELS=json.loads((ROOT/"site/visualizaciones/ejes/visitor-model.json").read_text())["labels"]
WATER=["mar","lagos","rios"]
PHRASES={
 "mar":["This is a painting of the open ocean, sea waves or coastal surf.","A seascape featuring the ocean and a shoreline or crashing waves.","This is an image of saltwater at the sea or coast."],
 "lagos":["This is a painting of an inland lake or pond, surrounded by land.","A landscape with a still freshwater lake between hills or mountains.","This painting shows a body of standing inland water."],
 "rios":["This is a painting of a river flowing between two banks or a winding stream.","A landscape with a flowing river or creek inland.","This painting shows a river winding through a valley or meadow."]}
def sha(p,h):
    with p.open("rb") as f:assert hashlib.file_digest(f,"sha256").hexdigest()==h,p
def metrics(Y,P,mask,sd):
    y=Y[mask];p=P[mask];tp=(y*p).sum(0);fp=((1-y)*p).sum(0);fn=(y*(1-p)).sum(0)
    f=2*tp/np.maximum(2*tp+fp+fn,1);ix=[LABELS.index(k) for k in WATER]
    return {"n":int(mask.sum()),"micro_f1":float(2*tp.sum()/max(1,(2*tp+fp+fn).sum())),"water_macro_f1":float(f[ix].mean()),"pca_rmse":float(np.sqrt(np.mean(((y-p)/sd)**2))),"water":{k:{"tp":int(tp[i]),"fp":int(fp[i]),"fn":int(fn[i]),"f1":float(f[i])} for k,i in zip(WATER,ix)}}
def fscore(y,p):
    tp=sum(y*p);fp=sum((1-y)*p);fn=sum(y*(1-p));return float(2*tp/max(1,2*tp+fp+fn)),int(fp),int(fn)
def choose(z,y):
    values=np.unique(z);cuts=np.r_[values[0]-1e-7,(values[1:]+values[:-1])/2,values[-1]+1e-7]
    return max((fscore(y,z>=c)[0],-fscore(y,z>=c)[1],float(c)) for c in cuts)
def ridge(X,y,alpha):
    mean=X.mean(0);center=X-mean;b=y.mean();w=center.T@np.linalg.solve(center@center.T+alpha*np.eye(len(y)),y-b);return w,b-mean@w
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--models",type=Path,required=True);p.add_argument("--original-images",type=Path,required=True);p.add_argument("--new-images",type=Path,required=True);p.add_argument("--output",type=Path,required=True);p.add_argument("--candidate",type=Path,required=True);p.add_argument("--baseline",type=Path,required=True);p.add_argument("--mar-only",type=Path,required=True);args=p.parse_args()
    sha(args.baseline,"97ae6fe3b8473f231aae603e5cd9e9b5878644826f792c817ba63beca42e73d8");cfg=json.loads(args.baseline.read_text());oldw=np.array(cfg["weights"]);oldt=np.array(cfg["thresholds"])
    for n,h in [("vision.onnx",VISION_SHA),("text.onnx",TEXT_SHA),("tokenizer.json",TOKENIZER_SHA)]:sha(args.models/n,h)
    opt=ort.SessionOptions();opt.intra_op_num_threads=4
    vision=ort.InferenceSession(str(args.models/"vision.onnx"),sess_options=opt,providers=["CPUExecutionProvider"])
    text=ort.InferenceSession(str(args.models/"text.onnx"),sess_options=opt,providers=["CPUExecutionProvider"])
    tokenizer=Tokenizer.from_file(str(args.models/"tokenizer.json"));tokenizer.enable_padding(length=64,pad_id=1,pad_token="</s>")
    prompts=[q for k in WATER for q in PHRASES[k]]
    ids=np.array([z.ids for z in tokenizer.encode_batch(prompts)],dtype=np.int64)
    txt=text.run(["pooler_output"],{"input_ids":ids})[0];txt/=np.linalg.norm(txt,axis=1,keepdims=True);txt=txt.reshape(3,3,-1).mean(1)
    old=[r|{"origin":"prior","path":args.original_images/f"{r['id']}.jpg"} for r in json.loads((ROOT/"docs/architecture/ross-vision-beta-eval.json").read_text())["records"] if r.get("public_domain") and "image" in r]
    new=[r|{"origin":"new","path":args.new_images/f"{r['id']}.jpg"} for r in json.loads((ROOT/"docs/architecture/ross-vision-water-experiment.json").read_text())["records"]]
    allr=old+new;X=[];Y=[];train=[];prior=[];fresh=[]
    for r in allr:
        sha(r["path"],r["sha256"])
        with Image.open(r["path"]) as im:
            px=(np.asarray(im.convert("RGB").resize((224,224),Image.Resampling.BICUBIC)).astype(np.float32)/127.5-1).transpose(2,0,1)[None]
        v=vision.run(["pooler_output"],{"pixel_values":px})[0][0];v/=np.linalg.norm(v);X.append(v)
        Y.append([int(k in r["motifs"]) for k in LABELS]);train.append(r["split"]=="calibration");prior.append(r["origin"]=="prior" and r["split"]=="diagnostic");fresh.append(r["origin"]=="new" and r["split"]=="diagnostic")
    X=np.array(X,dtype=float);Y=np.array(Y);train=np.array(train);prior=np.array(prior);fresh=np.array(fresh)
    P0=(X@oldw.T>=oldt).astype(int);w=oldw.copy();t=oldt.copy();chosen={}
    for j,k in enumerate(WATER):
        i=LABELS.index(k);x=X[train];y=Y[train,i]
        vecs={"old-score-recut":oldw[i],"specific-prompt":txt[j],"water-contrast":txt[j]-np.mean(np.delete(txt,j,axis=0),axis=0)}
        proposals=[]
        for name,vec in vecs.items():
            z=x@vec
            cv=np.array([z[a]>=choose(np.delete(z,a),np.delete(y,a))[2] for a in range(len(y))])
            f,fp,fn=fscore(y,cv);cut=choose(z,y)[2];proposals.append((float(f),-fp,-fn,name,vec,cut))
        for alpha in (.1,1,10):
            z=[]
            for a in range(len(y)):
                vec,b=ridge(np.delete(x,a,axis=0),np.delete(y,a),alpha);z.append(x[a]@vec+b)
            z=np.array(z);f,nfp,cut=choose(z,y);_,fp,fn=fscore(y,z>=cut);vec,b=ridge(x,y,alpha)
            proposals.append((float(f),-fp,-fn,f"ridge-{alpha}",vec,cut-b))
        best=max(proposals,key=lambda q:q[:3]);chosen[k]={"method":best[3],"calibration_cv_f1":best[0]}
        w[i]=best[4];t[i]=best[5]
    P=(X@w.T>=t).astype(int)
    roster=json.loads((ROOT/"site/visualizaciones/data/ross-pca.json").read_text())["points"]
    mu=np.mean([[k in r["motifs"] for k in LABELS] for r in roster],axis=0);sd=np.sqrt(mu*(1-mu))
    result={"method":"SigLIP q8 image tower unchanged; recalibrate 3 water heads using old real + new water calibration. Candidate choices on training only; old diagnosis and new holdout separate.","chosen":chosen}
    for key,mask in [("calibration",train),("prior_diagnostic",prior),("new_diagnostic",fresh)]:
        result[key]={"baseline":metrics(Y,P0,mask,sd),"candidate":metrics(Y,P,mask,sd)}
    result["cases"]=[{"id":r["id"],"origin":r["origin"],"split":r["split"],"truth":r["motifs"],"baseline":[k for k,v in zip(LABELS,P0[j]) if v],"candidate":[k for k,v in zip(LABELS,P[j]) if v]} for j,r in enumerate(allr)]
    args.output.write_text(json.dumps(result,indent=2)+"\n")
    cfg["weights"]=w.round(7).tolist();cfg["thresholds"]=t.tolist();args.candidate.write_text(json.dumps(cfg,separators=(",",":"))+"\n")
    original=json.loads(args.baseline.read_text());mar=LABELS.index("mar");original["weights"][mar]=cfg["weights"][mar];original["thresholds"][mar]=cfg["thresholds"][mar];args.mar_only.write_text(json.dumps(original,separators=(",",":"))+"\n")
    print(json.dumps({k:v for k,v in result.items() if k!="cases"},indent=2))
if __name__=="__main__":main()
