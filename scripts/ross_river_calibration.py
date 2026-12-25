"""Offline experiment with fixed evidence; models and images staged by recovery CLI.
Run python scripts/ross_river_calibration.py --cache /path/to/cache.
"""
import argparse,json,hashlib,pathlib
import numpy as np
from PIL import Image
import onnxruntime as ort
from tokenizers import Tokenizer
from sklearn.model_selection import StratifiedKFold
from sklearn.linear_model import LogisticRegression
from ross_water_calibration import ridge,fscore,choose,PHRASES,metrics,sha
from ross_vision_beta import VISION_SHA,TEXT_SHA,TOKENIZER_SHA
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description="Reproduce frozen river recalibration; never overwrite deployed model.")
parser.add_argument('--cache', required=True, type=pathlib.Path)
args=parser.parse_args()
p=args.cache
p.mkdir(parents=True,exist_ok=True)
evidence=json.loads((ROOT/'docs/architecture/ross-vision-river-confirmation.json').read_text())
cfgpath=p/'baseline.json'
live=ROOT/'site/visualizaciones/ejes/visitor-model.json'
cfg=json.loads(live.read_text())
i=cfg['labels'].index('rios')
cfg['weights'][i]=evidence['baseline_river_head']['weight']
cfg['thresholds'][i]=evidence['baseline_river_head']['threshold']
cfgpath.write_text(json.dumps(cfg,separators=(',',':'))+'\n')
sha(cfgpath,evidence['baseline_sha256'])
labels=cfg['labels'];w0=np.array(cfg['weights']);t0=np.array(cfg['thresholds'])
for f,h in [('vision.onnx',VISION_SHA),('text.onnx',TEXT_SHA),('tokenizer.json',TOKENIZER_SHA)]:sha(p/'models'/f,h)
old=[r for f in ['ross-vision-beta-eval.json','ross-vision-water-experiment.json','ross-vision-mar-confirmation.json'] for r in json.load((ROOT/'docs/architecture'/f).open())['records'] if r.get('image')]
opt=ort.SessionOptions();opt.intra_op_num_threads=4
vision=ort.InferenceSession(str(p/'models/vision.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
def embed(rows):
 X=[];Y=[]
 for r in rows:
  f=p/'imgs'/f"{r['id']}.jpg";sha(f,r['sha256'])
  with Image.open(f) as im:px=(np.asarray(im.convert('RGB').resize((224,224),Image.Resampling.BICUBIC)).astype(np.float32)/127.5-1).transpose(2,0,1)[None]
  v=vision.run(['pooler_output'],{'pixel_values':px})[0][0];v/=np.linalg.norm(v);X.append(v);Y.append([int(k in r['motifs']) for k in labels])
 return np.array(X),np.array(Y)
X,Y=embed(old)
assert len(old)==evidence['training_records'] and len({r['id'] for r in old})==len(old)
text=ort.InferenceSession(str(p/'models/text.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
tok=Tokenizer.from_file(str(p/'models/tokenizer.json'));tok.enable_padding(length=64,pad_id=1,pad_token='</s>')
phrases=PHRASES|{'dry':['A landscape painting with no visible water.','A landscape painting of fields or hills with no lake, sea or river.','A painting of a dry grassy valley or mountains without water.']}
keys=list(phrases);ids=np.array([z.ids for z in tok.encode_batch([q for k in keys for q in phrases[k]])],np.int64)
v=text.run(['pooler_output'],{'input_ids':ids})[0];v/=np.linalg.norm(v,axis=1,keepdims=True)
T=dict(zip(keys,v.reshape(4,3,-1).mean(1)))
out={};w=w0.copy();t=t0.copy()
for k in ['lagos','rios']:
 i=labels.index(k);y=Y[:,i];folds=list(StratifiedKFold(5,shuffle=True,random_state=862).split(X,y));other='lagos' if k=='rios' else 'rios'
 vecs={'baseline-recut':w0[i],'prompt':T[k],'lake-river-contrast':T[k]-T[other],'water-contrast':T[k]-(T[other]+T['mar'])/2,'water-dry-contrast':T[k]-(T[other]+T['mar']+T['dry'])/3}
 def fixed(vec):return lambda x,y:(vec,0.)
 methods={name:fixed(vec) for name,vec in vecs.items()}
 for a in [.03,.1,.3,1.,3.,10.]:
  methods[f'ridge-{a}']=lambda x,y,a=a:ridge(x,y,a)
 for c in [.1,1,10,100]:
  def fit(x,y,c=c):
   m=LogisticRegression(C=c,class_weight='balanced',max_iter=2000).fit(x,y)
   return m.coef_[0],m.intercept_[0]
  methods[f'logistic-{c}']=fit
 results=[]
 basepred=(X@w0[i]>=t0[i]);base=fscore(y,basepred)
 for name,fit in methods.items():
  pred=np.zeros(len(y),bool)
  for tr,te in folds:
   vec,b=fit(X[tr],y[tr]);cut=choose(X[tr]@vec+b,y[tr])[2]
   pred[te]=X[te]@vec+b>=cut
  f,fp,fn=fscore(y,pred)
  vec,b=fit(X,y);cut=choose(X@vec+b,y)[2]-b
  results.append((f,-fp,-fn,name,vec,cut))
 best=max(results,key=lambda q:q[:3]);out[k]={'baseline_f1':base[0],'baseline_fp':base[1],'baseline_fn':base[2],'cv_candidates':[{'method':z[3],'f1':z[0],'fp':-z[1],'fn':-z[2]} for z in sorted(results,key=lambda q:q[:3],reverse=True)],'selected':best[3] if best[0]>base[0] else 'unchanged'}
 if best[0]>base[0]:w[i]=best[4];t[i]=best[5]
 # preserve independent alternatives for audit, no post-hoc tuning after holdout
 candidate=json.loads(cfgpath.read_text());candidate['weights'][i]=w[i].round(7).tolist();candidate['thresholds'][i]=float(t[i]);(p/f'{k}-candidate.json').write_text(json.dumps(candidate,separators=(',',':'))+'\n')
candidate=json.loads(cfgpath.read_text())
for k in ['lagos','rios']:
 i=labels.index(k);candidate['weights'][i]=w[i].round(7).tolist();candidate['thresholds'][i]=float(t[i])
(p/'combined-candidate.json').write_text(json.dumps(candidate,separators=(',',':'))+'\n')
(p/'training-results.json').write_text(json.dumps(out,indent=2)+'\n')
sha(p/'rios-candidate.json',evidence['candidate_sha256'])
print(json.dumps({k:{'base':v['baseline_f1'],'top':v['cv_candidates'][:3],'selected':v['selected']} for k,v in out.items()},indent=2))
