import sys, json, pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
from shapely import wkb
W,S,E,N=7.648,45.050,7.735,45.098
rel='release/2026-12-16.0'
s3=fs.S3FileSystem(anonymous=True,region='us-west-2')
def get(theme,typ,cols):
    d=ds.dataset(f'overturemaps-us-west-2/{rel}/theme={theme}/type={typ}/',filesystem=s3,format='parquet')
    f=(pc.field('bbox','xmin')<E)&(pc.field('bbox','xmax')>W)&(pc.field('bbox','ymin')<N)&(pc.field('bbox','ymax')>S)
    return d.to_table(filter=f,columns=cols)
which=sys.argv[1]
if which=='seg':
    t=get('transportation','segment',['id','geometry','subtype','class','names'])
elif which=='water':
    t=get('base','water',['id','geometry','subtype','class','names'])
elif which=='bld':
    t=get('buildings','building',['id','geometry','height','num_floors'])
elif which=='lu':
    t=get('base','land_use',['id','geometry','subtype','class','names'])
import pyarrow.parquet as pq
pq.write_table(t,f'/tmp/claude-0/s/605689905594/scratchpad/dati/{which}.parquet')
print(which,t.num_rows)
