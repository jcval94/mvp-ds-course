"""Optional Chromium evaluation of offline JS fingerprints vs Python index.

First run ross_reference_benchmark.py to generate local image variants. Install
playwright==1.56.0 and Chromium in the venv. This script serves only an empty
input page from a temporary directory; image files are read locally in browser.
"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from tempfile import TemporaryDirectory
from ross_reference_identity import make_index

ROOT=Path(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--images",type=Path,required=True);p.add_argument("--variants",type=Path,required=True);p.add_argument("--out",type=Path,required=True);args=p.parse_args()
    report=json.loads((ROOT/"docs/architecture/ross-reference-identity-eval.json").read_text())["test"]
    idx=make_index([{"id":str(i),"file":args.images/f"{i}.jpg","rights":"Met PD"} for i in report["reference_ids"]]);results=[]
    with TemporaryDirectory() as temp:
        (Path(temp)/"test.html").write_text('<html><input id="f" type="file"></html>')
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=temp));Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch();page=browser.new_page();page.goto(f"http://127.0.0.1:{server.server_port}/test.html");page.add_script_tag(path=str(ROOT/"scripts/ross_reference_identity.js"))
                for group,ids in [("positive",report["reference_ids"]),("negative",report["negative_ids"])]:
                    for id in ids:
                        paths=[("original",args.images/f"{id}.jpg")]+[(f.stem.split("-",1)[1],f) for f in sorted(args.variants.glob(f"{id}-*.jpg")) if group=="positive" or f.stem.endswith("-jpeg45") or f.stem.endswith("-crop5")]
                        for kind,path in paths:
                            page.locator("#f").set_input_files(str(path));result=page.evaluate("""async idx=>RossReferenceIdentity.decide(RossReferenceIdentity.rank(await RossReferenceIdentity.features(document.getElementById('f').files[0]),idx))""",idx)
                            results.append({"id":id,"kind":kind,"group":group,"result":result})
                browser.close()
        finally:server.shutdown()
    out={g:{"n":sum(x["group"]==g for x in results),"correct":sum((str(x["id"])==x["result"].get("id") if g=="positive" else not x["result"].get("id")) for x in results if x["group"]==g),"wrong":sum(bool(x["result"].get("id")) and (g=="negative" or str(x["id"])!=x["result"].get("id")) for x in results if x["group"]==g)} for g in ("positive","negative")}
    args.out.write_text(json.dumps({"metrics":out,"records":results},indent=2)+"\n");print(out)
if __name__=="__main__":main()
