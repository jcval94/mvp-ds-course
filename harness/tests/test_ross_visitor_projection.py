import json
from playwright.sync_api import sync_playwright
from harness.config import ROOT

def test_visitor_projection_reproduces_all_scores_and_nearest():
    path=ROOT/"site/visualizaciones"
    base=json.loads((path/"data/ross-pca.json").read_text())
    ext=json.loads((path/"data/ross-pca-12.json").read_text())
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        page=browser.new_page()
        page.add_script_tag(path=str(ROOT/"site/visualizaciones/ejes/visitor-projection.js"))
        result=page.evaluate("""([b,e])=>{
          const transform=createVisitorProjection(b,e),point=b.points[0];
          const flags=Object.fromEntries(transform.keys.map(k=>[k,+point.motifs.includes(k)]));
          const v=transform.project(flags),nearest=transform.nearest(v);
          const exact=e.scores.find(p=>p.id===point.id).values;
          const expectedError=Math.max(...v.map((x,i)=>Math.abs(x-exact[i])));
          const fractional=Object.fromEntries(transform.keys.map(k=>[k,transform.means[k]]));
          const center=transform.project(fractional);
          let rejected=0;
          for(const broken of [{}, {...flags,arboles:NaN},{...flags,arboles:2}]){
            try{transform.project(broken)}catch(_){rejected++}
          }
          const altered=structuredClone(e);altered.scores[0].values[0]+=.01;
          try{createVisitorProjection(b,altered)}catch(_){rejected++}
          return {error:transform.maxError,expectedError,nearest,center,rejected};
        }""",[base,ext])
        assert result["error"]<1e-12
        assert result["expectedError"]<1e-12
        assert result["nearest"][0]["distance"]<1e-12
        assert len(result["nearest"])==5
        assert all(abs(x)<1e-12 for x in result["center"])
        assert result["rejected"]==4
        browser.close()
