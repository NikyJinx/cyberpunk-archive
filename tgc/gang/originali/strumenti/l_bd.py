# Braindance «Nove vite»: disegno senza farfalle, mappe dei cinque gruppi e dello sfondo, farfalle ritagliate
import os;os.environ["WH"]="1536,1024"
from cut import *
import cut
from png import png
I=load("bd").copy()
F=[poly([(0,490),(50,430),(78,342),(168,342),(168,410),(115,460),(100,530),(130,480),(205,362),(260,400),(360,372),(390,415),(480,398),(620,440),(720,560),(785,700),(750,800),(795,980),(780,1024),(0,1024)]),
poly([(555,300),(590,265),(650,280),(660,200),(685,160),(785,195),(785,270),(865,285),(885,350),(930,390),(905,440),(835,505),(865,580),(835,625),(720,645),(655,560),(675,480),(605,465),(590,395),(560,380)],[(843,0),(965,0),(965,145),(843,145)],[(708,60),(780,60),(945,160),(945,250),(830,245),(800,190),(708,150)]),
poly([(795,610),(880,555),(970,555),(945,490),(1000,430),(1100,425),(1175,465),(1170,530),(1135,590),(1190,640),(1200,520),(1235,450),(1345,450),(1455,495),(1536,620),(1536,1024),(812,1024),(755,920),(775,720)]),
poly([(0,105),(100,85),(165,55),(240,45),(300,110),(335,90),(400,52),(450,75),(515,90),(555,200),(590,250),(560,335),(520,345),(520,400),(230,402),(90,340),(90,290),(0,290)],[(440,0),(660,0),(660,120),(540,150),(475,80)]),
poly([(975,190),(1010,115),(1080,110),(1155,180),(1155,250),(1220,165),(1320,155),(1322,215),(1240,265),(1165,310),(1175,400),(1185,445),(930,475),(925,420),(985,260)],[(1258,280),(1310,195),(1318,100),(1345,25),(1536,25),(1536,425),(1288,425)])]
R,G,B=I[...,0],I[...,1],I[...,2]
def box(x0,y0,x1,y1):return (XX>=x0)&(XX<x1)&(YY>=y0)&(YY<y1)
col=[(R>170)&(G<70)&(B>95)&(B<200)&box(0,215,800,1024),
 ((R>190)&(G>35)&(G<130)&(B<70)&box(500,0,965,790))|((R>170)&(G<60)&(B<110)&box(835,0,1090,270)),
 (R>215)&(G>190)&(B<80)&box(690,365,1536,1024),
 (G>180)&(R<190)&(R>80)&(B<80)&box(0,0,620,400),
 (B>180)&(G>140)&(R<90)&box(880,0,1536,520)]
lab=np.full((H,W),-1)
for k,f in enumerate(F):lab[f]=k
for k,c in enumerate(col):
    c=shrink(grow(shrink(c,1),2),1);lab[c]=k
bg=np.any(col,0)
# etichetta piu' vicina per i pixel rimasti
def near(lab):
    hole=lab<0;ny=np.where(hole,-9999,YY);nx=np.where(hole,-9999,XX);best=np.where(hole,1e12,0.);s=512
    while s:
        for dy in(-s,0,s):
            for dx in(-s,0,s):
                if not(dy or dx):continue
                y0,y1=max(0,dy),min(H,H+dy);x0,x1=max(0,dx),min(W,W+dx);S=(slice(y0-dy,y1-dy),slice(x0-dx,x1-dx));D=(slice(y0,y1),slice(x0,x1))
                cy,cx=ny[S],nx[S];d=np.where(cy<0,1e12,(YY[D]-cy)**2.+(XX[D]-cx)**2.);b=d<best[D]
                best[D]=np.where(b,d,best[D]);ny[D]=np.where(b,cy,ny[D]);nx[D]=np.where(b,cx,nx[D])
        s//=2
    return lab[ny,nx]
lab[box(985,425,1185,478)&~col[2]]=-1;lab[box(985,440,1185,478)]=2
lab=near(lab)
S=np.stack([blur((lab==k).astype(np.float32),2) for k in range(5)],2);lab=S.argmax(2)
fig=np.any(F,0);mov=blur(shrink(~fig,3).astype(np.float32),7)          # 0 sulle figure, 1 sullo sfondo
# farfalle
BB=[(1272,22,1322,78),(1190,70,1264,139),(1262,106,1320,158),(1166,133,1219,179),(1254,224,1282,254),(1222,270,1252,322),(1194,308,1258,374),(1266,340,1298,374),(1244,376,1278,414)]
cy=((B>165)&(G>125)&(R<120)&(G>R+60))|((B>215)&(G>190)&(R<225)&(B>R+25))
def main(m):
    """solo la farfalla: il pezzo che tocca il centro, con i buchi interni chiusi"""
    ys,xs=np.nonzero(m);c=np.zeros_like(m);cy0,cx0=int(ys.mean()),int(xs.mean());c[cy0-5:cy0+6,cx0-5:cx0+6]=True;m=flood(c,m);o=np.zeros_like(m);o[0]=True;return ~flood(o,~grow(m,1))&grow(m,1)
hole=np.zeros((H,W),bool)
at=np.zeros((256,768,4),np.float32)
for n,(x0,y0,x1,y1) in enumerate(BB):
    m=box(x0,y0,x1,y1)&~cy;hole|=grow(m,4)
    if n in(1,2,6):
        j=(1,2,6).index(n);c=I[y0-4:y1+4,x0-4:x1+4];a=blur((main(m)&~(cy&shift_or(~m)&~grow(shrink(m,2),2))).astype(np.float32),1)[y0-4:y1+4,x0-4:x1+4]
        h,w=a.shape;s=236/max(h,w)
        yy=(np.arange(256)-128)/s+h/2-.5;xx=(np.arange(256)-128)/s+w/2-.5
        def smp(u):
            u=np.pad(u,[(1,1),(1,1)]+[(0,0)]*(u.ndim-2));y=np.clip(yy+1,0,h+.99);x=np.clip(xx+1,0,w+.99);i=y.astype(int);k=x.astype(int);fy=(y-i)[:,None];fx=(x-k)[None]
            if u.ndim==3:fy=fy[...,None];fx=fx[...,None]
            return (u[i][:,k]*(1-fy)+u[i+1][:,k]*fy)*(1-fx)+(u[i][:,k+1]*(1-fy)+u[i+1][:,k+1]*fy)*fx
        A=np.clip((smp(a)-.35)/.3,0,1)
        at[:,j*256:j*256+256,:3]=smp(c);at[:,j*256:j*256+256,3]=A*255
J0=fill(I,hole)
X0,X1=36,1500   # taglio per la finestra della carta (1464x1024 = 1,43)
def out(n,a,q):
    a=np.clip(a,0,255).astype(np.uint8)
    if a.shape[2]==3:a=np.dstack([a,np.full(a.shape[:2],255,np.uint8)])
    a.tofile(f"out/{n}.rgba");cut.J.append(f"{n}:{a.shape[1]}:{a.shape[0]}:{q}")
half=lambda a:(a[::2,::2]+a[1::2,::2]+a[::2,1::2]+a[1::2,1::2])/4
L=np.eye(5,dtype=np.float32)[lab][:,X0:X1]*255;M=mov[:,X0:X1]*255
out("bd",J0[:,X0:X1],.9)
out("mappa",np.vstack([half(L[...,:3]),half(np.dstack([L[...,3:],M]))]),1)
out("farfalle",at,.9)
encode()
P=np.array([(255,0,150),(255,80,20),(255,235,0),(120,240,0),(0,200,255)],float)
png("out/ck_l.png",(P[lab]*.55+I*.45));png("out/ck_b.png",J0*(.35+.65*mov[...,None]));
v=at[...,:3]*(at[...,3:]/255)+200*(1-at[...,3:]/255);png("out/ck_f.png",v)
