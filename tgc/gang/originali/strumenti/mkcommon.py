import subprocess,sys,time,os
from shot import shot
p=subprocess.Popen([sys.executable,"srv.py"]);time.sleep(1)
try:
    for i in range(8):shot(f"common.html?i={i}",f"co{i}.png",800,1120,8000)
    open("cenc.html","w").write("""<script>(async()=>{for(let i=0;i<8;i++){const b=await createImageBitmap(await(await fetch('out/co'+i+'.png')).blob());for(const[w,h,n,q]of[[800,1120,'c-',.86],[400,560,'cmini-',.84]]){const c=new OffscreenCanvas(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,w,h);await fetch('/save/'+n+(i+1)+'.webp',{method:'POST',body:await c.convertToBlob({type:'image/webp',quality:q})})}}})()</script>""")
    import edge;edge.page("cenc.html",[f"out/{n}{i}.webp" for n in("c-","cmini-") for i in range(1,9)])
    open("cks.html","w").write("<body style='margin:0;background:#141217'><script>for(let i=1;i<9;i++)document.write(`<img src='out/c-${i}.webp' width=480 style='margin:8px'>`)</script>")
    shot("cks.html","cks.png",2000,1390)
finally:p.kill()
