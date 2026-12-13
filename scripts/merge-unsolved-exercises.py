"""Merge source-reviewed unsolved follow-up questions and homework; keep old IDs/indices."""
import hashlib
import json
from pathlib import Path
import pymupdf

ROOT=Path(__file__).resolve().parents[1]
REVIEW=ROOT.parent/'wre-source-review'
CONTENT=ROOT/'dist/content'
PDF_ROOT=Path('C:/Users/rfdst/iCloudDrive/My Life_/University/level 9/CE 341 - هندسة موارد المياه/شباتر/شباتر الماده')
def read(path):return json.loads(path.read_text(encoding='utf-8'))
def write(path,data):path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
data=read(CONTENT/'ce341-examples.json')
explanations=read(CONTENT/'ce341-example-explanations.json')
audits=[read(REVIEW/f'missing-{kind}-audit.json') for kind in ['hydraulics','hydrology','foundations']]
page_keys=[(p['sourceId'],p['page']) for a in audits for p in a['pageAudit']]
assert len(page_keys)==424 and len(set(page_keys))==424, 'Need review of every original source page'
expected_pages={(b['sourceId'],p) for b in data['books'] for p in range(1,b['pageCount']+1)}
assert set(page_keys)==expected_pages, 'Audit must cover the exact source page set'
old_indices={b['sourceId']:[e['exampleId'] for e in b['examples']] for b in data['books']}
for b in data['books']:
 path=PDF_ROOT/b['filename']
 assert hashlib.sha256(path.read_bytes()).hexdigest()==b['sourceHash'],b['filename']
 assert len(pymupdf.open(path))==b['pageCount']
added=[]
for audit in audits:
 for candidate in audit['candidates']:
  e=dict(candidate)
  b=next(b for b in data['books'] if b['sourceId']==e['sourceId'])
  if any(x['exampleId']==e['exampleId'] for x in b['examples']):continue
  assert not e['hasSolution']
  explanation=e.pop('explanation')
  e['exerciseType']=e.get('exerciseType','followup')
  if e.get('parentExampleId'):
   parent=next(x for x in b['examples'] if x['exampleId']==e['parentExampleId'])
   parent.setdefault('unsolvedParts',[]).append(e['exampleId'])
   unknown=[l for l in e['scene']['labels'] if '؟' in l['text'] or '?' in l['text']]
   if unknown:e['scene']['labels']=unknown+[l for l in e['scene']['labels'] if l not in unknown]
  with pymupdf.open(PDF_ROOT/b['filename']) as pdf:
   e['sourceImages']=[]
   for pn in e['sourcePages']:
    assert 1<=pn<=len(pdf)
    url=f'./content/example-pages/{b["sourceId"]}/p{pn}.jpg'
    target=ROOT/'dist'/url.removeprefix('./')
    if not target.exists():
     page=pdf[pn-1]
     target.parent.mkdir(parents=True,exist_ok=True)
     page.get_pixmap(matrix=pymupdf.Matrix(1600/page.rect.width,1600/page.rect.width),alpha=False).pil_save(str(target),format='JPEG',quality=87,optimize=True)
    e['sourceImages'].append({'page':pn,'url':url})
   if e.get('figureRegions'):
    r=e['figureRegions'][0];page=pdf[r['page']-1];x0,y0,x1,y1=r['bbox'];clip=pymupdf.Rect(x0*page.rect.width,y0*page.rect.height,x1*page.rect.width,y1*page.rect.height)
    url=f'./content/example-pages/{b["sourceId"]}/{e["exampleId"]}-figure.jpg'
    page.get_pixmap(matrix=pymupdf.Matrix(1000/clip.width,1000/clip.width),clip=clip,alpha=False).pil_save(str(ROOT/'dist'/url.removeprefix('./')),format='JPEG',quality=87,optimize=True)
    e['figureImage']=url
  b['examples'].append(e);explanations[e['exampleId']]=explanation;added.append(e['exampleId'])
for b in data['books']:
 assert [e['exampleId'] for e in b['examples'][:len(old_indices[b['sourceId']])]]==old_indices[b['sourceId']], 'Existing progress indices must remain stable'
 for e in b['examples']:
  if e['hasSolution'] is False:e.setdefault('exerciseType','practice')
data['version']=max(2,data.get('version',0))
data['coverage']={'reviewedSourcePages':424,'sourcePdfs':13,'sourceExamples':sum(e.get('entryType')!='figure' for b in data['books'] for e in b['examples']),'sourceFigures':sum(e.get('entryType')=='figure' for b in data['books'] for e in b['examples']),'totalEntries':sum(len(b['examples']) for b in data['books']),'unsolved':sum(e['hasSolution'] is False for b in data['books'] for e in b['examples'])}
write(CONTENT/'ce341-examples.json',data);write(CONTENT/'ce341-example-explanations.json',explanations)
write(REVIEW/'unsolved-merge-report.json',{'added':added,**data['coverage'],'originalIndicesPreserved':True,'sourceHashesVerified':13})
print(json.dumps({'added':added,**data['coverage']},ensure_ascii=False))
