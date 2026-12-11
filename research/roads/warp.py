# Bogdanovich's plan warped onto another map by the affine fit, blended at 45 %:
#   python3 -I warp.py bog_affine.json w s e n width base.png out.png
import json, sys, numpy as np
from PIL import Image
X=np.array(json.load(open(sys.argv[1])))   # map px -> metres (affine)
w,s,e,n=[float(v) for v in sys.argv[2:6]]; W=int(sys.argv[6]); base=sys.argv[7]; out=sys.argv[8]
lon0,lat0=33.625,44.528; kx,ky=79300,111000
H=int(W*(n-s)*111.0/((e-w)*79.3))
# output px -> metres -> map px: invert affine
A=np.vstack([X.T,[0,0,1]])   # [x,y,1] = A @ [px,py,1]
Ai=np.linalg.inv(A)
# output pixel (u,v) -> lon/lat -> metres
def out2m(u,v): lon=w+u/W*(e-w); lat=n-v/H*(n-s); return ((lon-lon0)*kx,(lat-lat0)*ky)
x0,y0=out2m(0,0); x1,_=out2m(1,0); _,y1=out2m(0,1)
# map px = Ai @ [x,y,1]; x = x0 + u*(x1-x0); y = y0 + v*(y1-y0)
M=Ai @ np.array([[x1-x0,0,x0],[0,y1-y0,y0],[0,0,1]])
src=Image.open(__import__('os').path.join(__import__('os').path.dirname(__file__), '../downloads/bogdanovich-1876.jpg')).convert('RGB')
warped=src.transform((W,H), Image.AFFINE, (M[0,0],M[0,1],M[0,2],M[1,0],M[1,1],M[1,2]), resample=Image.BILINEAR)
b=Image.open(base).convert('RGB').resize((W,H))
Image.blend(warped,b,0.45).save(out)
