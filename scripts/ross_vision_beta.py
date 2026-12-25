"""Reproduce the beta classifier: preload public-domain art and local vector scenes.

Run from repository root in an isolated venv:
 pip install numpy==2.2.6 pillow==11.2.1 onnxruntime==1.24.4 tokenizers==0.22.2 cairosvg==2.8.2
 python scripts/ross_vision_beta.py --cache /tmp/ross-beta --out /tmp/visitor-model.json
Outputs deterministic prompts, weights and evaluation; never transmits pixels.
"""
import argparse
import copy
import hashlib
import json
from pathlib import Path
from xml.etree import ElementTree as E
from ross_vision_probe import download

LABELS={'arboles':'trees or a forest','cascadas':'a waterfall cascading over a cliff','estructuras':'a building, house or cabin','flores':'flowers and blossoms','lagos':'a still freshwater lake or pond','mar':'the ocean or sea with waves','montanas':'mountains and rugged peaks','nieve':'white snow on the ground or snowy mountains','nubes':'visible clouds in the sky','rios':'a winding flowing river or stream','rocas':'rocks, boulders or rocky cliffs','sol':'a clear visible disk of the sun'}
REPO='Xenova/siglip-base-patch16-224'
REV='4649052661e53c7000355844105f8a1792088239'
VISION_SHA='ef14a954f3d57e1806666432bd9785004c1dc27100aa260eee0cb0f10a5de058'
TEXT_SHA='ad0329b1f35acc66d8953ff2559ce358da8eb0a7011794cf951523d63a4dbce2'
TOKENIZER_SHA='c6e405cb7c670d56636a9402c81023a55bc6c3c53d89cf02b92f5c5005bfe920'
ROOT=Path(__file__).resolve().parents[1]
def main():
    import numpy as np
    from PIL import Image
    import onnxruntime as ort
    from tokenizers import Tokenizer
    import cairosvg
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',required=True,type=Path);parser.add_argument('--out',required=True,type=Path)
    args=parser.parse_args();p=args.cache;p.mkdir(parents=True,exist_ok=True)
    root=f'https://huggingface.co/{REPO}/resolve/{REV}'
    vm=download(root+'/onnx/vision_model_quantized.onnx',p/'vision.onnx',VISION_SHA)
    tm=download(root+'/onnx/text_model_quantized.onnx',p/'text.onnx',TEXT_SHA)
    tok=download('https://huggingface.co/google/siglip-base-patch16-224/resolve/7fd15f0689c79d79e38b1c2e2e2370a7bf2761ed/tokenizer.json',p/'tokenizer.json',TOKENIZER_SHA)
    opt=ort.SessionOptions();opt.intra_op_num_threads=4
    text=ort.InferenceSession(str(tm),sess_options=opt,providers=['CPUExecutionProvider'])
    vision=ort.InferenceSession(str(vm),sess_options=opt,providers=['CPUExecutionProvider'])
    tokenizer=Tokenizer.from_file(str(tok));tokenizer.enable_padding(length=64,pad_id=1,pad_token='</s>')
    prompts=[f'This is a landscape painting of {v}.' for v in LABELS.values()]+[f'This is a landscape painting with {v}.' for v in LABELS.values()]+[f'This is a landscape painting without {v}.' for v in LABELS.values()]+['This is a landscape painting.','This is a photograph of nature.','This is a portrait of a person.','This is a photograph of a face.','This is an image of a document with text.','This is a plain solid color.','This is a picture of a room indoors.','This is an abstract pattern.']
    ids=np.array([z.ids for z in tokenizer.encode_batch(prompts)],dtype=np.int64)
    t=text.run(['pooler_output'],{'input_ids':ids})[0];t/=np.linalg.norm(t,axis=1,keepdims=True)
    records=json.loads((ROOT/'docs/architecture/ross-vision-beta-eval.json').read_text())['records']
    src=E.parse(ROOT/'site/visualizaciones/ejes/landscapes.svg').getroot()
    ns='{http://www.w3.org/2000/svg}';E.register_namespace('',ns[1:-1])
    group_ids={g.attrib.get('id') for g in src.iter(ns+'g')}
    X=[];Y=[];train=[]
    for r in records:
        f=p/r['file'];f.parent.mkdir(parents=True,exist_ok=True)
        if 'image' in r:download(r['image'],f,r['sha256'])
        else:
            name='ls-scene-'+f.stem
            assert name in group_ids
            node=E.Element(ns+'svg',{'viewBox':'0 0 440 420'});node.append(copy.deepcopy(src.find(ns+'defs')));E.SubElement(node,ns+'use',{'{http://www.w3.org/1999/xlink}href':'#'+name})
            cairosvg.svg2png(bytestring=E.tostring(node),write_to=str(f),output_width=440,output_height=420)
        with Image.open(f) as im:
            px=(np.asarray(im.convert('RGB').resize((224,224),Image.Resampling.BICUBIC)).astype(np.float32)/127.5-1).transpose(2,0,1)[None]
        v=vision.run(['pooler_output'],{'pixel_values':px})[0];v/=np.linalg.norm(v,axis=1,keepdims=True)
        X.append((v@t.T)[0]);Y.append([int(k in r['motifs']) for k in LABELS]);train.append(r['split']=='calibration')
    X=np.array(X,dtype=np.float64);Y=np.array(Y);train=np.array(train)
    features=[(X[:,:12]+X[:,12:24])/2,(X[:,:12]+X[:,12:24])/2-X[:,24:36],(X[:,:12]+X[:,12:24])/2-X[:,36,None]]
    def metrics(y,pred):
        tp=(y*pred).sum(axis=0);fp=((1-y)*pred).sum(axis=0);fn=(y*(1-pred)).sum(axis=0);return tp,fp,fn,2*tp/np.maximum(2*tp+fp+fn,1)
    def choose(x,y):
        xs=np.sort(np.unique(x));cuts=np.concatenate(([xs[0]-1e-5],(xs[:-1]+xs[1:])/2,[xs[-1]+1e-5]))
        def assess(cut):
            tp,fp,fn,f=metrics(y,x>=cut)
            return float(f),float((tp/max(1,y.sum())+1-fp/max(1,(1-y).sum()))/2),float(cut)
        return max(map(assess,cuts))
    thresholds=[];weights=[];P=np.zeros_like(Y)
    for i,key in enumerate(LABELS):
        options=[]
        for mode,F in enumerate(features):
            v=F[train,i];y=Y[train,i]
            cv=np.array([v[j]>=choose(np.delete(v,j),np.delete(y,j))[2] for j in range(len(v))])
            f=metrics(y,cv)[3];options.append((float(f),-mode,choose(v,y)[2]))
        _,negative,cut=max(options);mode=-negative;thresholds.append(cut);P[:,i]=features[mode][:,i]>=cut
        e=t.round(7).astype(float);w=(e[i]+e[i+12])/2
        if mode==1:w-=e[i+24]
        if mode==2:w-=e[36]
        weights.append(w.round(7).tolist())
    config=dict(schema=1,model=REPO,revision=REV,sha256=VISION_SHA,bytes=vm.stat().st_size,labels=list(LABELS),thresholds=thresholds,weights=weights)
    args.out.write_text(json.dumps(config,separators=(',',':'))+'\n')
    for caption,mask in [('calibration',train),('diagnostic',~train)]:
        tp,fp,fn,f=metrics(Y[mask],P[mask]);print(caption,'F1 micro',2*sum(tp)/(2*sum(tp)+sum(fp)+sum(fn)),'macro',np.mean(f[(tp+fn)>0]))
        print([dict(label=k,tp=int(a),fp=int(b),fn=int(c)) for k,a,b,c in zip(LABELS,tp,fp,fn)])
if __name__=='__main__':main()
