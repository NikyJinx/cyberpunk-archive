import numpy as np,heapq,os,sys,json
W,H=map(int,os.environ.get("WH","1086,1448").split(","))
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def load(n):return np.frombuffer(open(f"out/{n}_{W}x{H}.raw","rb").read(),np.uint8).reshape(H,W,4)[...,:3].astype(np.float32)
YY,XX=np.mgrid[0:H,0:W]
def poly(*ps):
    m=np.zeros((H,W),bool)
    for p in ps:
        p=np.array(p,float);t=np.zeros((H,W),bool);x1,y1=p[-1]
        for x2,y2 in p:
            if y1!=y2:
                a,b=sorted((y1,y2));r0,r1=max(0,int(np.ceil(a-.5))),min(H,int(np.ceil(b-.5)))
                ys=np.arange(r0,r1)+.5;xs=x1+(ys-y1)*(x2-x1)/(y2-y1)
                t[r0:r1]^=(XX[r0:r1]+.5)>xs[:,None]
            x1,y1=x2,y2
        m|=t
    return m
def blur(a,r):
    """media mobile r, due passate"""
    a=a.astype(np.float32)
    for _ in range(2):
        for ax in (0,1):
            p=np.pad(a,[(r+1,r) if i==ax else (0,0) for i in range(a.ndim)],mode="edge");c=np.cumsum(p,ax,dtype=np.float64);n=a.shape[ax]
            a=((np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)).astype(np.float32)
    return a
def shift_or(m):
    o=m.copy();o[1:]|=m[:-1];o[:-1]|=m[1:];o[:,1:]|=m[:,:-1];o[:,:-1]|=m[:,1:];return o
def grow(m,n):
    for _ in range(n):m=shift_or(m)
    return m
def shrink(m,n):return ~grow(~m,n)
def flood(seed,allow):
    """allarga seed dentro allow"""
    m=seed&allow
    from collections import deque
    q=deque(zip(*np.nonzero(m)));A=allow;
    while q:
        y,x=q.popleft()
        for b,a in((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
            if 0<=b<H and 0<=a<W and A[b,a] and not m[b,a]:m[b,a]=True;q.append((b,a))
    return m
def snap(img,m,r=10):
    """sposta il bordo del poligono sul contorno vero più vicino (watershed in una fascia)"""
    g=blur(img,1);gr=np.zeros((H,W),np.float32)
    gr[1:-1]+=np.abs(g[2:]-g[:-2]).sum(2);gr[:,1:-1]+=np.abs(g[:,2:]-g[:,:-2]).sum(2)
    P=lambda a,n:shrink(np.pad(a,n,mode="edge"),n)[n:-n,n:-n]
    ins=P(m,r);out=P(~m,r);lab=np.where(ins,1,np.where(out,2,0)).astype(np.int8);q=[];k=0
    ring=(lab>0)&shift_or(lab==0)
    for y,x in zip(*np.nonzero(ring)):q.append((0.,k,y,x));k+=1
    heapq.heapify(q)
    while q:
        c,_,y,x=heapq.heappop(q)
        for b,a in((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
            if 0<=b<H and 0<=a<W and lab[b,a]==0:lab[b,a]=lab[y,x];k+=1;heapq.heappush(q,(max(c,float(gr[b,a])),k,b,a))
    return lab==1
def fill(img,hole):
    """riempie hole specchiando quello che c'è oltre il bordo (jump flooding + riflesso)"""
    if not hole.any():return img.copy()
    ny=np.where(hole,-9999,YY);nx=np.where(hole,-9999,XX);best=np.where(hole,1e12,0.)
    s=1024
    while s:
        for dy in(-s,0,s):
            for dx in(-s,0,s):
                if not(dy or dx):continue
                y0,y1=max(0,dy),min(H,H+dy);x0,x1=max(0,dx),min(W,W+dx)
                if y0>=y1 or x0>=x1:continue
                S=(slice(y0-dy,y1-dy),slice(x0-dx,x1-dx));D=(slice(y0,y1),slice(x0,x1))
                cy,cx=ny[S],nx[S];d=np.where(cy<0,1e12,(YY[D]-cy)**2.+(XX[D]-cx)**2.);b=d<best[D]
                best[D]=np.where(b,d,best[D]);ny[D]=np.where(b,cy,ny[D]);nx[D]=np.where(b,cx,nx[D])
        s//=2
    ry=np.clip(2*ny-YY,0,H-1);rx=np.clip(2*nx-XX,0,W-1);bad=hole[ry,rx]
    ry=np.where(bad,ny,ry);rx=np.where(bad,nx,rx)
    o=img.copy();o[hole]=img[ry[hole],rx[hole]];return o
def torn(m,seed=1,d=13,sides="lrb"):
    """bordo strappato dove l'immagine finisce"""
    R=np.random.default_rng(seed);o=m.copy()
    def prof(n):
        k=R.integers(8,22,n);x=np.cumsum(k);return np.interp(np.arange(n),x,R.uniform(1,d,n)*R.choice([.4,1,1.5],n))
    if"l"in sides:o&=XX>=prof(H)[:,None]
    if"r"in sides:o&=(W-1-XX)>=prof(H)[:,None]
    if"t"in sides:o&=YY>=prof(W)[None]
    if"b"in sides:o&=(H-1-YY)>=prof(W)[None]
    return o
J=[]
def save(name,img,m=None,q=.84):
    a=np.full((H,W),255.,np.float32) if m is None else np.clip((blur(m,1)-.28)/.6,0,1)*255
    if m is not None:img=fill(img,~m&grow(m,4)) if False else img
    np.dstack([np.clip(img,0,255),a]).astype(np.uint8).tofile(f"out/{name}.rgba");J.append(f"{name}:{W}:{H}:{q}");print(name,round((a>0).mean()*100),"%",flush=True)
def encode():
    import edge;edge.page("enc.html?l="+",".join(J),["out/"+j.split(":")[0]+".webp" for j in J])
    print({j.split(":")[0]:os.path.getsize("out/"+j.split(":")[0]+".webp")//1024 for j in J})
