import pyarrow.parquet as pq, re, unicodedata
from shapely import wkb
from shapely.ops import unary_union, nearest_points
from shapely.geometry import Point
D='/tmp/claude-0/s/605689905594/scratchpad/dati/'
def norm(s):
    s=unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode()
    return re.sub(r'[^a-z0-9 ]','',s).strip()
ROADS={}
for x in pq.read_table(D+'seg.parquet').to_pylist():
    n=(x['names'] or {}).get('primary')
    if n: ROADS.setdefault(norm(n),[]).append(wkb.loads(x['geometry']))
ROADS={k:unary_union(v) for k,v in ROADS.items()}
def road(name):
    k=norm(name)
    if k in ROADS: return ROADS[k]
    c=[r for r in ROADS if r.endswith(' '+k.split(' ',1)[-1]) or k in r]
    if len(c)==1: return ROADS[c[0]]
    raise KeyError(f'{name}: {c[:8]}')
def incrocio(a,b):
    A,B=road(a),road(b)
    p,q=nearest_points(A,B); d=p.distance(q)*78000
    return (round((p.y+q.y)/2,6),round((p.x+q.x)/2,6)),round(d)
