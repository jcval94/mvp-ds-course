"""Offline numerical confirmation against the frozen PD holdout."""
import argparse,json,hashlib,pathlib
from PIL import Image
import numpy as np
import onnxruntime as ort
from ross_water_calibration import metrics,sha
from ross_vision_beta import VISION_SHA
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description="Confirm frozen candidates against a museum holdout")
parser.add_argument('--cache',required=True,type=pathlib.Path)
parser.add_argument('--museum',required=True,choices=['met','nga'])
args=parser.parse_args()
p=args.cache
evidence=json.loads((ROOT/'docs/architecture/ross-vision-river-confirmation.json').read_text())
cfgpath=p/'baseline.json';sha(cfgpath,evidence['baseline_sha256'])
cfg=json.loads(cfgpath.read_text());labels=cfg['labels']
sha(p/'models/vision.onnx',VISION_SHA)
rr=evidence['holdouts'][args.museum]['python']['records']
baseline=cfg
sha(p/'rios-candidate.json',evidence['candidate_sha256'])
models={k:json.loads((p/f'{k}-candidate.json').read_text()) for k in ['lagos','rios','combined']}
for k,m in models.items():
 ixs=[labels.index(c) for c in (['lagos','rios'] if k=='combined' else [k])]
 assert all(baseline['weights'][i]==m['weights'][i] and baseline['thresholds'][i]==m['thresholds'][i] for i in range(len(labels)) if i not in ixs)
opt=ort.SessionOptions();opt.intra_op_num_threads=4;s=ort.InferenceSession(str(p/'models/vision.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
X=[];Y=[]
for r in rr:
 f=p/'imgs'/f"{r['id']}.jpg";sha(f,r['sha256'])
 with Image.open(f) as im:px=(np.asarray(im.convert('RGB').resize((224,224),Image.Resampling.BICUBIC)).astype(np.float32)/127.5-1).transpose(2,0,1)[None]
 v=s.run(['pooler_output'],{'pixel_values':px})[0][0];v/=np.linalg.norm(v);X.append(v);Y.append([int(k in r['motifs']) for k in labels])
X=np.array(X);Y=np.array(Y);preds={name:(X@np.array(m['weights']).T>=m['thresholds']).astype(int) for name,m in ({'baseline':baseline}|models).items()}
roster=json.load((ROOT/'site/visualizaciones/data/ross-pca.json').open())['points'];mu=np.mean([[k in r['motifs'] for k in labels] for r in roster],axis=0);sd=np.sqrt(mu*(1-mu));mask=np.ones(len(rr),bool)
res={k:metrics(Y,v,mask,sd) for k,v in preds.items()}
for k,v in preds.items():
 idx=[labels.index(x) for x in ['lagos','rios','mar']]
 res[k]['water_rmse']=float(np.sqrt(np.mean(((Y[:,idx]-v[:,idx])/sd[idx])**2)))
(p/f'{args.museum}-python-results.json').write_text(json.dumps({'results':res,'records':[r|{name:[k for k,b in zip(labels,value[j]) if b] for name,value in preds.items()} for j,r in enumerate(rr)]},indent=2)+'\n')
assert res == evidence['holdouts'][args.museum]['python']['results'], 'Reproduction of held-out metrics changed'
print(json.dumps(res,indent=2))
