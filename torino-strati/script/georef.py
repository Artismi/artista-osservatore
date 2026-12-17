import json,sys,numpy as np
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import map_coordinates
Image.MAX_IMAGE_PIXELS=None
cfg=json.load(open(sys.argv[1]))
src=Image.open(cfg['img']).convert('RGB'); W,H=src.size
G=np.array([[g[0],g[1]] for g in cfg['gcp']]); P=np.array([[g[2],g[3]] for g in cfg['gcp']],float)
lat0,lon0=G[:,0].mean(),G[:,1].mean()
def enu(lat,lon): return np.stack([(lon-lon0)*111320*np.cos(np.radians(lat0)),(lat-lat0)*110574],-1)
E=enu(G[:,0],G[:,1])
# affine geo->px, residuals in metres via px->geo affine
A=np.c_[E,np.ones(len(E))]
cx,_,_,_=np.linalg.lstsq(A,P,rcond=None)
B=np.c_[P,np.ones(len(P))]
ce,_,_,_=np.linalg.lstsq(B,E,rcond=None)
res=np.linalg.norm(B@ce-E,axis=1)
for g,r in zip(cfg['gcp'],res): print(f"{g[4]:30s} {r:6.1f} m")
rmse=float(np.sqrt((res**2).mean())); print('RMSE affine',round(rmse,1),'m')
mpp=np.sqrt(abs(np.linalg.det(ce[:2]))); print('m/px',round(mpp,2), 'scala ~1:',round(mpp/0.00025*W/W))
method=cfg.get('method','affine')
# output extent: corners of the source image projected
corn=np.array([[0,0,1],[W,0,1],[0,H,1],[W,H,1]])@ce
x0,y0=corn.min(0); x1,y1=corn.max(0)
if 'clip' in cfg:
    c=enu(np.array(cfg['clip'][0:2]),np.array(cfg['clip'][2:4])); x0=max(x0,c[:,0].min()); x1=min(x1,c[:,0].max()); y0=max(y0,c[:,1].min()); y1=min(y1,c[:,1].max())
res_m=cfg.get('res',2.5)
nx,ny=int((x1-x0)/res_m),int((y1-y0)/res_m)
X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y1,y0,ny))
Q=np.c_[X.ravel(),Y.ravel()]
if method=='tps':
    f=RBFInterpolator(E,P,kernel='thin_plate_spline',smoothing=cfg.get('smooth',0.0),degree=1); S=f(Q)
else:
    S=np.c_[Q,np.ones(len(Q))]@cx
sx,sy=S[:,0].reshape(ny,nx),S[:,1].reshape(ny,nx)
arr=np.asarray(src).astype(np.float32)
out=np.zeros((ny,nx,4),np.uint8)
for ch in range(3): out[...,ch]=map_coordinates(arr[...,ch],[sy,sx],order=1,mode='constant',cval=0).clip(0,255)
inside=(sx>=0)&(sx<W-1)&(sy>=0)&(sy<H-1)
for m in cfg.get('mask',[]):  # px boxes to hide (cartigli)
    inside&=~((sx>=m[0])&(sx<=m[2])&(sy>=m[1])&(sy<=m[3]))
out[...,3]=inside*255
im=Image.fromarray(out,'RGBA'); im.save(cfg['out'],'WEBP',quality=cfg.get('q',72),method=6)
def geo(x,y): return [lat0+y/110574, lon0+x/(111320*np.cos(np.radians(lat0)))]
s,w=geo(x0,y0); n,e=geo(x1,y1)
meta={'bounds':[[round(s,6),round(w,6)],[round(n,6),round(e,6)]],'rmse':round(rmse),'size':[nx,ny]}
print(json.dumps(meta)); json.dump(meta,open(cfg['out']+'.json','w'))
