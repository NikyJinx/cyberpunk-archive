# parti comuni ai ritagli MC-02…MC-06 (usa cut.py e png.py di tgc/gang/originali/strumenti/)
from cut import *
import cut
from png import png
def off(dx,ps):return [(x+dx,y) for x,y in ps]
def rgba(n,img,a,q=.84):
    np.dstack([np.clip(img,0,255),np.clip(a,0,1)*255]).astype(np.uint8).tofile(f"out/{n}.rgba");cut.J.append(f"{n}:{W}:{H}:{q}")
def soft(m,r):return blur(m.astype(np.float32),r)
def ciuffi(I,m,zona,cond,t=18,d=55):
    """capelli sottili fuori dal contorno: quello che spicca sullo sfondo sfocato e tocca la sagoma"""
    hf=np.abs(I-blur(I,9)).sum(2);s=(hf>t)&cond&zona&~m&grow(m,d)
    return flood(grow(m,2),m|s)&~m
def livello(n,I,m,st=None,togli=None,q=.84):
    """salva la sagoma; togli = altre sagome davanti, da riempire"""
    img=fill(I,grow(togli,4)&m|(togli&~m)) if togli is not None else I
    a=np.clip((soft(m,1)-.3)/.6,0,1)
    if st is not None:a=np.maximum(a,soft(st,1)*.95)
    rgba(n,img,a,q);return img,a
def sfondo(n,I,hole,su=0,q=.84):
    """sfondo nitido: si ricostruisce solo quello che sta dietro alle sagome; su = pixel aggiunti in alto, specchiati"""
    bg=fill(I,grow(hole,5));bg=np.pad(bg,((su,0),(0,0),(0,0)),mode="reflect")
    np.dstack([np.clip(bg,0,255),np.full(bg.shape[:2],255.)]).astype(np.uint8).tofile(f"out/{n}.rgba");cut.J.append(f"{n}:{W}:{H+su}:{q}");return bg
def prova(n,L,cols=2):
    """controllo: ogni livello su verde"""
    o=[]
    for img,a in L:
        a=a[...,None];v=img*a+np.array([40,150,60.])*(1-a);o.append((np.clip(v,0,255)/255)**.7*255)
    r=[np.hstack(o[i:i+cols]+[np.zeros_like(o[0])]*(cols-len(o[i:i+cols]))) for i in range(0,len(o),cols)]
    png(f"out/p_{n}.png",np.vstack(r))
