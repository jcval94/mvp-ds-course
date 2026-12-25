"""Run the browser worker and decoder with exact pinned model bytes. No uploads."""
import argparse,base64,json,pathlib,shutil,threading,hashlib
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import numpy as np
# use independent numerical metrics; no model API
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description="Browser confirmation using actual visitor worker in an offline mirror")
parser.add_argument('--cache',required=True,type=pathlib.Path)
parser.add_argument('--museum',required=True,choices=['met','nga'])
args=parser.parse_args()
p=args.cache
src=ROOT/'site/visualizaciones/ejes'
evidence=json.loads((ROOT/'docs/architecture/ross-vision-river-confirmation.json').read_text())
assert hashlib.sha256((p/'baseline.json').read_bytes()).hexdigest()==evidence['baseline_sha256']
assert hashlib.sha256((p/'rios-candidate.json').read_bytes()).hexdigest()==evidence['candidate_sha256']
assert hashlib.sha256((p/'models/ort-wasm-simd-threaded.wasm').read_bytes()).hexdigest()=="71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4"
root=p/f'browser-{args.museum}';root.mkdir(exist_ok=True)
for name in ['vision.onnx','ort-wasm-simd-threaded.wasm']:shutil.copy(p/'models'/name,root/name)
names=['rios']
cfg=p/'baseline.json'
for name in ['baseline']+names:
 d=root/name;d.mkdir(exist_ok=True)
 for f in ['visitor.js','ort.wasm.min.js','ort-wasm-simd-threaded.mjs']:shutil.copy(src/f,d/f)
 worker=(src/'visitor-worker.js').read_text().replace('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/','../').replace('https://huggingface.co/Xenova/siglip-base-patch16-224/resolve/4649052661e53c7000355844105f8a1792088239/onnx/vision_model_quantized.onnx','../vision.onnx')
 (d/'visitor-worker.js').write_text(worker)
 shutil.copy(cfg if name=='baseline' else p/f'{name}-candidate.json',d/'visitor-model.json')
 (d/'index.html').write_text('<html><script src="visitor.js"></script></html>')
rows=evidence['holdouts'][args.museum]['python']['records']
for r in rows: assert hashlib.sha256((p/'imgs'/f"{r['id']}.jpg").read_bytes()).hexdigest()==r['sha256']
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));t=threading.Thread(target=s.serve_forever,daemon=True);t.start()
results={}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch()
  for name in ['baseline']+names:
   page=browser.new_page(viewport={'width':390,'height':850});page.goto(f'http://127.0.0.1:{s.server_port}/{name}/index.html')
   page.evaluate('window.vision=makeVisitorVision()')
   out=[]
   for r in rows:
    b64=base64.b64encode((p/'imgs'/f"{r['id']}.jpg").read_bytes()).decode()
    flags=page.evaluate('async b64=>{let f=new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],"test.jpg",{type:"image/jpeg"});return await window.vision.analyze(f,()=>{})}',b64)
    out.append([k for k,b in flags.items() if b])
   results[name]=out;page.close()
  browser.close()
finally:s.shutdown()
labels=json.loads(cfg.read_text())['labels'];Y=np.array([[k in r['motifs'] for k in labels] for r in rows],int)
roster=json.loads((ROOT/'site/visualizaciones/data/ross-pca.json').read_text())['points'];mu=np.mean([[k in r['motifs'] for k in labels] for r in roster],axis=0);sd=np.sqrt(mu*(1-mu))
def get_metrics(P):
 tp=(Y*P).sum(0);fp=((1-Y)*P).sum(0);fn=(Y*(1-P)).sum(0);f=2*tp/np.maximum(2*tp+fp+fn,1);ix=[labels.index(k) for k in ['mar','lagos','rios']]
 return {'n':len(rows),'micro_f1':float(2*tp.sum()/max(1,(2*tp+fp+fn).sum())),'water_macro_f1':float(f[ix].mean()),'pca_rmse':float(np.sqrt(np.mean(((Y-P)/sd)**2))),'water_rmse':float(np.sqrt(np.mean(((Y[:,ix]-P[:,ix])/sd[ix])**2))),'water':{labels[i]:{'tp':int(tp[i]),'fp':int(fp[i]),'fn':int(fn[i]),'f1':float(f[i])} for i in ix}}
summary={name:get_metrics(np.array([[k in r for k in labels] for r in data],int)) for name,data in results.items()}
(p/f'{args.museum}-browser-results.json').write_text(json.dumps({'results':summary,'cases':[{'id':r['id'],'truth':r['motifs']}|{k:v[i] for k,v in results.items()} for i,r in enumerate(rows)]},indent=2)+'\n')
expected=evidence['holdouts'][args.museum]['browser']
assert summary==expected['results'], 'Browser metrics differ from frozen evidence; inspect output before acceptance'
for j,r in enumerate(expected['cases']):
 assert all(set(results[k][j])==set(r[k]) for k in results), f"Browser prediction drift: {r['id']}"
print(json.dumps(summary,indent=2))
