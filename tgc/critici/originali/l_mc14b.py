# MC-14, Echo e la madre da mc14d.webp (GPT, già trasparente; src/k14d.webp decodificata in out/k14d.raw): mc14-2
import os;os.environ["WH"]="1024,1536"
from mc import *
a=np.frombuffer(open("out/k14d.raw","rb").read(),np.uint8).reshape(H,W,4).astype(np.float32);c=a[...,:3].copy()
# resto di verde fra la mano e i capelli
z=poly([(550,525),(690,525),(690,610),(550,610)]);c[...,1]=np.where(z,np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])),c[...,1])
# occhi di Echo magenta come nel riferimento (GPT li ha fatti dorati)
Y,X=np.mgrid[:H,:W]
for x,y,rx,ry in((691.3,413.4,3.2,3.6),(655.6,410.6,2,1.8)):
    m=np.clip((1-np.hypot((X-x)/rx,(Y-y)/ry))*3,0,1)[...,None];v=c.mean(2,keepdims=True)
    c+=(np.clip(v/135,.15,1.25)*np.array([188,52,142.])-c)*m
rgba("n2",c,np.clip(a[...,3]/252,0,1),.88);cut.encode()
