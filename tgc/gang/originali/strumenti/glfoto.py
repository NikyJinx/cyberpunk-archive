# miniatura e immagine di riserva di una Glitched: python glfoto.py <0-3> <classe>
import subprocess,os,sys,edge
i,k=int(sys.argv[1]),sys.argv[2];o=os.path.abspath("out/glf.png")
if os.path.exists(o):os.remove(o)
p=subprocess.Popen([edge.E,"--headless","--use-angle=swiftshader","--enable-unsafe-swiftshader","--hide-scrollbars","--default-background-color=00000000","--user-data-dir="+os.path.abspath("prof2"),"--virtual-time-budget=9000","--window-size=1216,1476","--screenshot="+o,f"http://localhost:8766/tgc/gang/index.html?mini={22+i}"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:p.wait(60)
except subprocess.TimeoutExpired:subprocess.run(["taskkill","/PID",str(p.pid),"/T","/F"],capture_output=True)
open("glfoto.html","w").write('''<body><script>(async()=>{const b=await createImageBitmap(await(await fetch("out/glf.png")).blob());
const s=async(n,w,h,f,q)=>{const c=new OffscreenCanvas(w,h),g=c.getContext("2d");g.imageSmoothingQuality="high";f(g);await fetch("/save/"+n,{method:"POST",body:await c.convertToBlob({type:"image/webp",quality:q})})};
await s("ferma-K.webp",840,1040,g=>g.drawImage(b,48,88,1120,1386.7,0,0,840,1040),.82);await s("mini-N.webp",608,726,g=>g.drawImage(b,0,0,1216,1452,0,0,608,726),.86)})()</script>'''.replace("-K","-"+k).replace("-N",f"-{23+i}"))
edge.page("glfoto.html",[f"out/ferma-{k}.webp",f"out/mini-{23+i}.webp"])
