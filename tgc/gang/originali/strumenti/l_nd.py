# Glitched, Ndo'vai «Fuori strada»: a sinistra il deserto senza auto, a destra l'auto (con il gancio nell'angolo libero in alto)
import os;os.environ["WH"]="1086,1448"
from cut import *
import cut
from png import png
I=load("nd").copy()
OUT=[(0,588),(45,580),(75,560),(125,480),(175,410),(215,350),(250,322),(270,305),(320,285),(400,276),(512,270),(520,262),(513,240),(522,215),(526,190),(533,178),(538,158),(555,140),(590,122),(615,110),(622,135),(607,155),(635,175),(650,200),(657,225),(670,235),(667,262),(750,262),(795,270),(820,290),(860,340),(900,385),(922,387),(935,410),(925,422),(950,450),(985,505),(1000,530),(1025,532),(1037,550),(1035,565),(1055,590),(1086,597),(1086,1448),(0,1448)]
m=snap(I,poly(OUT),5)
for x,y,r in[(50,532,33),(1006,475,38)]:m|=(XX-x)**2+(YY-y)**2<r*r
m|=poly([(45,530),(82,575),(60,582)],[(1003,480),(1008,480),(985,545),(972,540)],[(515,262),(505,300),(470,345),(455,350),(470,320),(500,285)])
G=poly([(262,970),(318,970),(318,1020),(300,1045),(320,1085),(305,1140),(270,1160),(220,1155),(198,1125),(205,1070),(240,1040),(262,1030)]);G=snap(I,G,4);buco=poly([(236,1085),(290,1095),(286,1128),(238,1130),(226,1112)]);g=G&~shrink(buco,2)
# deserto: sopra si specchia, sotto si inventa (sabbia, strada che continua, grana della carta)
R=np.random.default_rng(3)
def rum(s,a=1.):
    h,w=int(H/s[1])+3,int(W/s[0])+3;n=R.random((h,w)).astype(np.float32);y=YY[:,0]/s[1];x=XX[0]/s[0];i=y.astype(int);k=x.astype(int);fy=(y-i)[:,None];fx=(x-k)[None]
    return ((n[i][:,k]*(1-fy)+n[i+1][:,k]*fy)*(1-fx)+(n[i][:,k+1]*(1-fy)+n[i+1][:,k+1]*fy)*fx-.5)*a
k=np.clip((YY-250)/1200,0,1)[...,None]
gr=np.array([236,158,98.])*(1-k)+np.array([222,134,72.])*k
gr=gr+(rum((170,26),34)+rum((60,11),24)+rum((14,5),16))[...,None]*np.array([1,.85,.6])
st=np.array([188,124,90.])*(1-k)+np.array([168,106,78.])*k+(rum((7,3),26)+rum((90,40),18))[...,None]
dx=XX-246.-(np.minimum(YY-256,70)*1.13+np.maximum(YY-326,0)*.22)+rum((40,12),40);sx=XX-240.+(YY-256)*1.62+rum((40,12),40)
lar=8+np.clip(YY-256,0,900)*.16;road=np.clip(-(dx+rum((9,4),30)+rum((90,16),60)*np.clip((YY-300)/300,0,1))/lar,0,1)*np.clip(sx/14,0,1);road=road*road*(3-2*road)*(.8+rum((120,9),.5));gr=gr*(1-road[...,None])+st*road[...,None]
c=XX-244.+(YY-258)*.62;w=2+(YY-258)*.06;tr=(np.abs(c)<w)&((np.log(np.maximum(YY-250,1))*3.2%1)<.5)&(YY>262);gr=np.where(tr[...,None],gr*.35+np.array([240,190,130.])*.65,gr)
gr=gr+(R.random((H,W))[...,None]-.5)*22
M=grow(m,14)
ok=~M;A=I.copy()
for y in range(0,340):  # riga per riga: media di ciò che si vede, poi sfuma da un lato all'altro
    q=ok[y]
    if q.all():continue
    x=np.where(q)[0]
    lo=I[y,x[x<500][-60:]].mean(0);hi=I[y,x[x>650][:40]].mean(0) if (x>650).any() else lo
    f=np.clip((XX[y]-480)/240,0,1)[:,None];A[y]=lo*(1-f)+hi*f
A=blur(A,4)+(R.random((H,W))[...,None]-.5)*30
t=np.clip((YY-285)/45,0,1)[...,None];A=A*(1-t)+gr*t
mm=np.clip((blur(M,5)-.1)/.8,0,1)[...,None];D=I*(1-mm)+A*mm
C=np.where(grow(g,3)[...,None],blur(fill(I,grow(g,3)),2),I)
al=np.clip((blur(m,1)-.3)/.55,0,1)*255
C2=C.copy();C2[0:210,0:140]=I[960:1170,190:330];a2=al.copy();a2[0:215,0:150]=0;a2[0:210,0:140]=(np.clip((blur(g,1)-.3)/.55,0,1)*255)[960:1170,190:330]
a=np.dstack([np.hstack([D,C2]),np.hstack([np.full((H,W),255.),a2])])
np.clip(a,0,255).astype(np.uint8).tofile("out/nd.rgba");cut.J.append(f"nd:{2*W}:{H}:.86");encode()
png("out/nd_ck.png",np.hstack([D,C2*(a2[...,None]/255)+np.array([255,0,255.])*(1-a2[...,None]/255)])[::2,::2])
