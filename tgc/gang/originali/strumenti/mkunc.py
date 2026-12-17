import subprocess,sys,time
from shot import shot
import edge
p=subprocess.Popen([sys.executable,"srv.py"]);time.sleep(1)
I=[int(a) for a in sys.argv[1:]] or range(12)
try:
    for i in I:
        shot(f"unc.html?i={i}",f"un{i}.png",800,1120,8000);shot(f"unc.html?i={i}&l=1",f"ul{i}.png",800,1120,5000)
    open("uenc.html","w").write("""<script>(async()=>{for(const i of %s){for(const[s,w,h,n,q]of[['un',800,1120,'u-',.86],['un',400,560,'umini-',.84],['ul',400,560,'uluci-',.8]]){const b=await createImageBitmap(await(await fetch('out/'+s+i+'.png')).blob());const c=new OffscreenCanvas(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,w,h);if(s==='ul'){const d=x.getImageData(0,0,w,h),p=d.data,bianco=[1,4,6,7].includes(i);for(let k=0;k<p.length;k+=4){const M=Math.max(p[k],p[k+1],p[k+2]),m=Math.min(p[k],p[k+1],p[k+2]);let f=bianco?1:Math.min(1,Math.max(0,((M-m)/(M+1)-.3)/.35))*Math.min(1,M/110);p[k]*=f;p[k+1]*=f;p[k+2]*=f}x.putImageData(d,0,0);if(i>7){x.fillStyle='#000';for(const[a,b]of[[97,97],[705,843]]){x.beginPath();x.arc(a/2,b/2,33,0,7);x.fill()}}}await fetch('/save/'+n+(i+1)+'.webp',{method:'POST',body:await c.convertToBlob({type:'image/webp',quality:q})})}}})()</script>"""%list(I))
    edge.page("uenc.html",[f"out/{n}{i+1}.webp" for n in("u-","umini-","uluci-") for i in I])
    open("uks.html","w").write("<body style='margin:0;background:#141217'><script>const l=location.search;for(let i=1;i<13;i++)document.write(`<img src='out/${l?'uluci-':'u-'}${i}.webp' width=480 style='margin:8px'>`)</script>")
    shot("uks.html","uks.png",2000,2080);shot("uks.html?l","ukl.png",2000,2080)
finally:p.kill()
