# MC-14 da mc14a e mc14b.jpg (src/k14a, k14b.jpg): mc14-0 attico, mc14-1 Crow e le guardie (mc14-2 è in l_mc14b.py). Si toglie il verde del fondo
import os;os.environ["WH"]="1500,2000"
from mc import *
def verde(I):
    """alfa dal verde in eccesso; poi si sottrae il verde dai bordi"""
    d=I[...,1]-np.maximum(I[...,0],I[...,2]);b=np.median(I[:60,:60].reshape(-1,3),0);m=b[1]-max(b[0],b[2])
    a=1-np.clip((d-14)/(m*.86-14),0,1);c=(I-(1-a[...,None])*b)/np.maximum(a,.06)[...,None]
    c[...,1]=np.minimum(c[...,1],np.where(a<.995,np.maximum(c[...,0],c[...,2]),255));return np.clip(c,0,255),a
def dim(img,a,n,k,q):
    """riduce di k volte (la carta usa molti meno pixel)"""
    h,w=H//k*k,W//k*k;p=img*a[...,None];f=lambda x:x[:h,:w].reshape(h//k,k,w//k,k,-1).mean((1,3))
    A=f(a[...,None]);C=f(p)/np.maximum(A,1e-3);o=np.dstack([np.clip(C,0,255),A*255]).astype(np.uint8);o.tofile(f"out/{n}.rgba");cut.J.append(f"{n}:{w//k}:{h//k}:{q}");return C,A[...,0]
L=[]
save("n0",load("k14a"),q=.84)
c,a=verde(load("k14b"));L.append(dim(c,a,"n1",2,.86))
# occhi di Crow: viola più acceso, sulla carta sono grandi un paio di pixel
o=np.fromfile("out/n1.rgba",np.uint8).reshape(H//2,W//2,4).astype(np.float32);Y,X=np.mgrid[:H//2,:W//2]
for x,y in((354.8,249.3),(391.6,248.6)):
    m=np.clip(1.25-np.hypot((X-x)/6.5,(Y-y)/5.2),0,1)*np.clip((o[...,:3].mean(2)-45)/40,0,1);o[...,:3]+=(np.clip(o[...,:3].mean(2,keepdims=True)*np.array([.95,.42,1.5]),0,255)-o[...,:3])*(m*.95)[...,None]
o.astype(np.uint8).tofile("out/n1.rgba");png("out/p_occhi.png",np.kron(o[225:310,320:440,:3],np.ones((6,6,1))))
png("out/p_14.png",np.hstack([np.clip(i*x[...,None]+np.array([190,60,150.])*(1-x[...,None]),0,255) for i,x in L]));cut.encode()
