import pyarrow.parquet as pq, json, collections
from shapely import wkb
from shapely.geometry import mapping, box
from shapely.ops import transform
D='/tmp/claude-0/s/605689905594/scratchpad/dati/'
B=box(7.648,45.050,7.735,45.098)
def r(g,tol):
    g=g.intersection(B)
    if g.is_empty: return None
    g=g.simplify(tol,preserve_topology=True)
    return g
def coords(g):
    m=mapping(g)
    def rd(c):
        if isinstance(c[0],(int,float)): return [round(c[1],5),round(c[0],5)]
        return [rd(x) for x in c]
    return m['type'],rd(m['coordinates'])
out={}
# water
w=pq.read_table(D+'water.parquet').to_pylist()
out['water']=[]
for x in w:
    g=r(wkb.loads(x['geometry']),0.00002)
    if g is None: continue
    t,c=coords(g); n=(x['names'] or {}).get('primary')
    out['water'].append([t,c,x['subtype'],x['class'],n])
print(collections.Counter((a[2],a[3],a[0]) for a in out['water']))
lu=pq.read_table(D+'lu.parquet').to_pylist()
out['lu']=[]
for x in lu:
    if x['subtype'] not in ('park','recreation','cemetery','agriculture','horticulture','protected','golf','land') and x['class'] not in('park','grass','cemetery','garden','forest','wood','meadow','pitch'): continue
    g=r(wkb.loads(x['geometry']),0.00003)
    if g is None or g.geom_type not in('Polygon','MultiPolygon'): continue
    t,c=coords(g); out['lu'].append([t,c,x['subtype'],x['class'],(x['names'] or {}).get('primary')])
print('lu',collections.Counter(a[2] for a in out['lu']))
s=pq.read_table(D+'seg.parquet').to_pylist()
cls=collections.Counter((x['subtype'],x['class']) for x in s); print(cls)
keep={'motorway':1,'trunk':1,'primary':1,'secondary':2,'tertiary':2,'residential':3,'living_street':3,'unclassified':3,'pedestrian':3,'service':4,'footway':5,'cycleway':5,'path':5,'steps':5}
out['road']=[]
for x in s:
    if x['subtype']=='rail':
        k=6
    elif x['class'] in keep: k=keep[x['class']]
    else: continue
    if k in(4,5): continue
    g=r(wkb.loads(x['geometry']),0.00001)
    if g is None: continue
    t,c=coords(g); out['road'].append([t,c,k,(x['names'] or {}).get('primary')])
b=pq.read_table(D+'bld.parquet').to_pylist()
out['bld']=[]
for x in b:
    g=r(wkb.loads(x['geometry']),0.00002)
    if g is None or g.area<4e-9: continue
    t,c=coords(g); out['bld'].append([t,c,x['height']and round(x['height'],1)])
for k,v in out.items(): print(k,len(v),len(json.dumps(v,separators=(',',':')))//1024,'KB')
json.dump(out,open(D+'base_full.json','w'),separators=(',',':'))
