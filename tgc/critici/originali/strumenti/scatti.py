import subprocess,os,sys,re,time
E=r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe";H=os.getcwd();T=sys.argv[1]
s=open("../../index.html",encoding="utf8").read();N=re.findall(r'\{k:"mc\d+".*?n:"([^"]+)"',s);print(len(N),N)
for i in map(int,sys.argv[2:]) if len(sys.argv)>2 else range(len(N)):
    o=os.path.join(T,f"MC-{i+1:02d} "+re.sub(r'[<>:"/\\|?*]',"",N[i]).strip(" .")+".png")
    if os.path.exists(o) and os.path.getsize(o):print(i+1,'gia fatta');continue
    p=subprocess.Popen([E,"--headless","--disable-gpu","--hide-scrollbars","--force-prefers-reduced-motion","--user-data-dir="+os.path.join(H,"prof",f"s{i}_{time.time_ns()}"),"--window-size=800,1060","--force-device-scale-factor=1.5","--virtual-time-budget=8000","--screenshot="+o,f"http://127.0.0.1:8773/tgc/critici/index.html?carta={i}"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    t=time.time()
    while not(os.path.exists(o) and os.path.getsize(o)) and time.time()-t<30:time.sleep(.3)
    time.sleep(.6)
    print(i+1,os.path.exists(o) and os.path.getsize(o)//1024,flush=True)
