import json,re,os,glob,math
R='/tmp/claude-0/s/605689905594/scratchpad/ricerca/'
OUT='/tmp/claude-0/s/605689905594/scratchpad/sito/'
ROM={'I':1,'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7,'VIII':8,'IX':9,'X':10,'XI':11,'XII':12,'XIII':13,'XIV':14,'XV':15,'XVI':16,'XVII':17,'XVIII':18,'XIX':19,'XX':20,'XXI':21}
def year(v,end=False):
    if v is None or v=='': return None
    if isinstance(v,(int,float)): return int(v)
    s=str(v)
    if re.search(r'(?i)^\s*(oggi|in uso|attiv|esist)',s): return None
    m=re.search(r'-?\d{3,4}',s)
    if m:
        y=int(m.group())
        if re.search(r'a\.?\s?C',s) and y>0: y=-y
        return y
    m=re.search(r"anni '(\d0)",s)
    if m:
        base=1800 if 'Ottocento' in s else 1900
        return base+int(m.group(1))
    m=re.search(r'\b([IVX]+)\s*sec',s)
    if m and m.group(1) in ROM:
        c=ROM[m.group(1)]; return (c-1)*100+(99 if end else 0)
    if re.search(r'(?i)medioev',s): return 1450 if end else 1000
    if re.search(r'(?i)et[aà] moderna',s): return 1700 if end else 1500
    return None
def liv(src,t):
    t=(t or '').lower()
    if src=='acque': return 'acq'
    if re.search(r'rifugio|bunker',t): return 'rif'
    if re.search(r'cripta|episcopal|sepolcr|chiesa',t): return 'sac'
    if re.search(r'ghiacci|infernott|cisterna|magazzin|cantina',t): return 'con'
    if re.search(r'serbatoio|fogn',t): return 'acq'
    if re.search(r'metro|ferrovi|tunnel|sottopass|progetto',t): return 'inf'
    if re.search(r'bastion|mura|galleria|contromin|parcheggio',t) and src!='antico': return 'mil'
    return 'abi'
def acc(e):
    a=str(e.get('accesso') or e.get('stato') or '').strip()
    return a[:60]
els=[]
for src in ['antico','militare','acque','trasporti','letteratura']:
    f=R+src+'.json'
    if not os.path.exists(f): continue
    d=json.load(open(f))
    for i,e in enumerate(d['elementi']):
        g=e.get('geom') or e.get('geometria') or e.get('geometry')
        if not g or not g.get('coordinates'): continue
        da=year(e.get('epoca_da')); a=year(e.get('epoca_a'),True)
        stato=acc(e)
        if a is not None and a>=2025: a=None
        prof=e.get('quota_profondita') or e.get('quota') or e.get('profondita_m') or ''
        if isinstance(prof,(int,float)): prof=f"{prof} m"
        prof=str(prof)[:60] if prof else ''
        els.append({'id':e.get('id') or f'{src}-{i}','src':src,'nome':e['nome'],'liv':liv(src,e.get('tipo')),'tipo':e.get('tipo'),
          'da':da,'a':a,'era_txt':f"{e.get('epoca_da') or ''} – {e.get('epoca_a') or 'oggi'}",
          'cert':(e.get('certezza') or 'C')[0].upper(),'acc':stato,'prof':prof,'geom':g,
          'desc':e.get('descrizione',''),'geo':(e.get('geo') or '')+(' · '+e['geo_nota'] if e.get('geo_nota') else ''),'fonti':e.get('fonti',[])})
# corrections from OSM buildings/places
FIX={'Mastio della Cittadella':[7.673385,45.070944],'Gallerie di contromina':[7.66839,45.07198]}
for e in els:
    for k,v in FIX.items():
        if e['nome'].startswith(k) and e['geom']['type']=='Point':
            e['geom']['coordinates']=v; e['geo']='edificio/luogo OSM (Overture 2026-12)'
# metro line 1 from OSM
import pyarrow.parquet as pq
from shapely import wkb
from shapely.ops import linemerge,unary_union
segs=[wkb.loads(x['geometry']) for x in pq.read_table('/tmp/claude-0/s/605689905594/scratchpad/dati/seg.parquet').to_pylist() if x['subtype']=='rail' and x['class']=='subway']
if segs:
    m=linemerge(unary_union(segs)); geoms=[m] if m.geom_type=='LineString' else list(m.geoms)
    for j,gg in enumerate(geoms):
        els.append({'id':f'osm-metro1-{j}','src':'osm','nome':'Metropolitana linea 1 (galleria)','liv':'inf','tipo':'metro','da':2006,'a':None,'era_txt':'2006 – oggi',
          'cert':'A','acc':'in uso','prof':'banchine a circa -21 m a Porta Susa','geom':{'type':'LineString','coordinates':[[round(x,6),round(y,6)] for x,y in gg.coords]},
          'desc':'Galleria della linea 1 della metropolitana (VAL), aperta dal 2006 e prolungata fino al 2011. Tracciato dai dati OpenStreetMap.','geo':'OSM (Overture 2026-12)','fonti':[{'titolo':'OpenStreetMap via Overture Maps','url':'https://overturemaps.org'}]})
# historical maps
info=json.load(open('/tmp/claude-0/s/605689905594/scratchpad/mappe/info.json'))
MAPS=json.load(open('/tmp/claude-0/s/605689905594/scratchpad/script/maps_meta.json'))
mappe=[]
for m in MAPS:
    jf=OUT+'mappe/'+m['id']+'.webp.json'
    if not os.path.exists(jf): continue
    meta=json.load(open(jf)); i=info.get(m['file'],{})
    mappe.append({'id':m['id'],'anno':m['anno'],'era':m['era'],'titolo':m['titolo'],'autore':m.get('autore',''),'desc':m['desc'],'file':'mappe/'+m['id']+'.webp','bounds':meta['bounds'],'rmse':meta['rmse'],'page':i.get('page',''),'lic':i.get('lic','')})
mappe.sort(key=lambda x:x['anno'])
json.dump({'elementi':els,'mappe':mappe,'fonti_base':['Vie, edifici, acque, metropolitana: Overture Maps Foundation, release 2026-12-16, derivati da OpenStreetMap (ODbL).','Elementi sotterranei: ricerca su fonti pubblicate (MuseoTorino, Wikipedia, Politecnico, Museo Diffuso, Museo Pietro Micca e altre), con link in ogni scheda; posizioni ricalcolate sugli incroci reali.']},open(OUT+'strati.json','w'),ensure_ascii=False,separators=(',',':'))
import collections
print(len(els),collections.Counter(e['liv'] for e in els),collections.Counter(e['cert'] for e in els))
print([ (e['nome'][:30],e['da'],e['a']) for e in els if e['da'] is None][:20])
