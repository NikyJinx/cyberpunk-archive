# MC-15, l'occhio del controllo da mc15o.webp (decodificata in out/k15o.raw): mc15-4, solo il disco dell'iride
import os;w,h=map(int,open("out/k15o.txt").read().split(","));os.environ["WH"]=f"{w},{h}"
from mc import *
I=np.fromfile("out/k15o.raw",np.uint8).reshape(H,W,4)[...,:3].astype(np.float32);Y,X=np.mgrid[:H,:W]
# centro e raggio dal bordo scuro
d=I.sum(2)<230;r=lambda a:(np.flatnonzero(a)[0],np.flatnonzero(a)[-1]);x0,x1=r(d[H//2-40:H//2+40].any(0));y0,y1=r(d[:,W//2-40:W//2+40].any(1));cx,cy=(x0+x1)/2,(y0+y1)/2;q=(x1-x0+y1-y0)/4;print(cx,cy,q)
D=np.hypot(X-cx,Y-cy);p=np.hypot(X-438,Y-442)
# via il riflesso nella pupilla (girerebbe) e un po' più di contrasto
I=np.where((p<84)[...,None]&(I.max(2)>70)[...,None],np.array([10,8,30.]),I);I=np.clip((I-118)*1.18+112,0,255)
a=np.clip((q-D)/5,0,1);n=int(q)+4;x,y=int(cx)-n,int(cy)-n;o=np.dstack([I,a*255])[y:y+2*n,x:x+2*n].astype(np.uint8)
o.tofile("out/n4.rgba");cut.J.append(f"n4:{2*n}:{2*n}:.86");png("out/p_o.png",o[...,:3]*(o[...,3:]/255.)+np.array([200,180,120.])*(1-o[...,3:]/255.));cut.encode()
