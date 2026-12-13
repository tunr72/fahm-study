"""Add individually reviewed source diagrams without changing old example IDs/indices."""
import json,hashlib
from pathlib import Path
import pymupdf
ROOT=Path(__file__).resolve().parents[1]
REVIEW=ROOT.parent/'wre-source-review'
CONTENT=ROOT/'dist/content'
PDF_ROOT=Path('C:/Users/rfdst/iCloudDrive/My Life_/University/level 9/CE 341 - هندسة موارد المياه/شباتر/شباتر الماده')
def read(path):return json.loads(path.read_text(encoding='utf-8'))
def write(path,data):path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
data=read(CONTENT/'ce341-examples.json');explanations=read(CONTENT/'ce341-example-explanations.json');old={b['sourceId']:[e['exampleId'] for e in b['examples']] for b in data['books']};added=[]
profiles=read(REVIEW/'gvf-profile-candidates.json')['records']
transitions=read(REVIEW/'gvf-transition-candidates.json')['records']
shapes=read(REVIEW/'channel-shape-candidates.json')['records']
candidates=[]
for r in profiles:
 for sid,pages in r['sourcePages'].items():candidates.append((sid,r,pages,r['figureRegions'][sid],{'type':'profile','profile':r['code'],'behavior':r['behavior'],'orderRelations':r['orderRelations']},'profiles','gvf'))
for r in transitions:
 for sid,pages in r['sourcePages'].items():candidates.append((sid,r,pages,r['figureRegions'][sid],{'type':'transition','sourceCase':r['sourceCase'],'stepMethod':r['code'].startswith('direct-step')},'method' if r['code'].startswith('direct-step') else 'transitions' if r['code'].startswith('figure4-6') else 'applications','gvf'))
for r in shapes:
 for sid,s in r['sources'].items():candidates.append((sid,r,s['sourcePages'],s['figureRegion'],{'type':'section','shape':r['code'],'symbolicDefinition':r['sceneDefinition']},'sections','channel-shape'))
for sid,r,pages,region,diagram,category,kind in candidates:
 b=next(b for b in data['books'] if b['sourceId']==sid);eid=sid+'-figure-'+r['code']
 if any(e['exampleId']==eid for e in b['examples']):continue
 path=PDF_ROOT/b['filename'];assert hashlib.sha256(path.read_bytes()).hexdigest()==b['sourceHash']
 notes=r.get('reviewNotes','');notes=' '.join(notes) if isinstance(notes,list) else notes
 e={'sourceId':sid,'exampleId':eid,'entryType':'figure','figureCategory':category,'classification':'source-figure','titleArabic':r['titleArabic'],'printedLabel':('مقطع '+r['code']) if kind=='channel-shape' else ('مرجع C2' if r['code']=='C2' else r['code'].replace('figure','Fig. ')),'sourcePages':pages,'statementArabic':r['statementArabic'],'givens':[], 'requested':['قراءة الشكل وتحديد رموزه وعلاقته بالمفهوم'],'hasSolution':None,'solutionSummaryArabic':r['explanation']['overview'],'scene':{'kind':kind,'geometry':'source-diagram','parameters':{},'diagram':diagram,'labels':r['labels'],'features':r['features'],'view':{'fillRatio':1 if r['code']=='semicircular' else .55} if kind=='channel-shape' else {'showNormal':True,'showCritical':True}},'reviewNotes':notes,'figureRegions':[region],'sourceImages':[]}
 if kind=='channel-shape':e['symbolicGivens']=r.get('givensSymbolic',[])
 with pymupdf.open(path) as pdf:
  for page_num in pages:
   assert 1<=page_num<=len(pdf);url=f'./content/example-pages/{sid}/p{page_num}.jpg';target=ROOT/'dist'/url[2:]
   if not target.exists():
    target.parent.mkdir(parents=True,exist_ok=True);page=pdf[page_num-1];page.get_pixmap(matrix=pymupdf.Matrix(1600/page.rect.width,1600/page.rect.width),alpha=False).pil_save(str(target),format='JPEG',quality=87,optimize=True)
   e['sourceImages'].append({'page':page_num,'url':url})
  page=pdf[region['page']-1];x0,y0,x1,y1=region['bbox'];assert 0<=x0<x1<=1 and 0<=y0<y1<=1;clip=pymupdf.Rect(x0*page.rect.width,y0*page.rect.height,x1*page.rect.width,y1*page.rect.height);url=f'./content/example-pages/{sid}/{eid}-figure.jpg';page.get_pixmap(matrix=pymupdf.Matrix(1000/clip.width,1000/clip.width),clip=clip,alpha=False).pil_save(str(ROOT/'dist'/url[2:]),format='JPEG',quality=88,optimize=True);e['figureImage']=url
 b['examples'].append(e);explanations[eid]=r['explanation'];added.append(eid)
for b in data['books']:assert [e['exampleId'] for e in b['examples'][:len(old[b['sourceId']])]]==old[b['sourceId']]
all_entries=[e for b in data['books'] for e in b['examples']]
data['version']=3;data['coverage'].update({'sourceExamples':sum(e.get('entryType')!='figure' for e in all_entries),'sourceFigures':sum(e.get('entryType')=='figure' for e in all_entries),'totalEntries':len(all_entries),'unsolved':sum(e['hasSolution'] is False for e in all_entries)})
write(CONTENT/'ce341-examples.json',data);write(CONTENT/'ce341-example-explanations.json',explanations);report={'added':added,**data['coverage'],'sourcePageImages':len({im['url'] for e in all_entries for im in e['sourceImages']}),'counts':{b['sourceId']:len(b['examples']) for b in data['books']}}
write(REVIEW/'source-diagram-merge-report.json',report);print(json.dumps({k:v for k,v in report.items() if k!='added'},ensure_ascii=False))
