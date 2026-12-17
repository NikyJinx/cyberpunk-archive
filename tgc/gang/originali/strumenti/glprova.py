# fotografa la scena a istanti precisi: python glprova.py ndovai 0.5 2.4 ...
import sys,os,re,edge,shutil
k,ts=sys.argv[1],sys.argv[2:]
R=os.environ["GANG"]+"/glitched/"   # GANG = percorso di tgc/gang
os.makedirs("glitched",exist_ok=True)
for f in os.listdir(R):shutil.copy(R+f,"glitched/"+f)
h='''<!DOCTYPE html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Shrikhand&family=Cinzel+Decorative:wght@900&family=Chango&family=Bungee&family=Share+Tech+Mono&family=Orbitron:wght@900&family=Rajdhani:wght@700&display=swap" rel="stylesheet"><link rel=stylesheet href="glitched/gl.css"><style>body{margin:0;background:#15121a;display:flex;flex-wrap:wrap}div{position:relative;width:400px;height:560px;margin:40px 80px 80px}*{animation:none!important}</style><body><script src="glitched/gl.js"></script><script src="glitched/K.js"></script><script>
const c0={...GL.C[0]};(async()=>{await document.fonts.ready;for(const t of [TT]){GL.C[0]={...c0,posa:t,k:c0.k};const d=document.createElement("div");d.innerHTML=GL.html(0);document.body.append(d);await GL.monta(d.firstChild,0,true);d.firstChild.classList.toggle("nome",t>=c0.nome);d.firstChild.classList.toggle("frase",t>=c0.frase)}})()</script>'''.replace("K.js",k+".js").replace("TT",",".join(ts))
open("glprova.html","w",encoding="utf-8").write(h)
import subprocess
o=os.path.abspath("out/glprova.png")
if os.path.exists(o):os.remove(o)
righe=(len(ts)+2)//3
p=subprocess.Popen([edge.E,"--headless","--use-angle=swiftshader","--enable-unsafe-swiftshader","--hide-scrollbars","--enable-logging=stderr","--user-data-dir="+os.path.abspath("prof2"),"--virtual-time-budget=9000",f"--window-size=1680,{680*righe}","--screenshot="+o,"http://localhost:8771/glprova.html"],stdout=subprocess.DEVNULL,stderr=open("out/glp.log","w"))
try:p.wait(90)
except subprocess.TimeoutExpired:subprocess.run(["taskkill","/PID",str(p.pid),"/T","/F"],capture_output=True)
print(os.path.exists(o),[l for l in open("out/glp.log",errors="ignore") if "CONSOLE" in l][:6])
