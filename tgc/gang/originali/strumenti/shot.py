import subprocess,sys,os
E=r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe";H=os.path.dirname(os.path.abspath(__file__))
def shot(u,f,w,h,t=4000):
    o=os.path.join(H,"out",f)
    if os.path.exists(o):os.remove(o)
    if not u.startswith("http"):u="http://127.0.0.1:8771/"+u
    for k in range(3):
        p=subprocess.Popen([E,"--headless","--disable-gpu","--hide-scrollbars","--default-background-color=00000000","--user-data-dir="+os.path.join(H,"prof2"),f"--virtual-time-budget={t}",f"--window-size={w},{h}","--screenshot="+o,u],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        try:p.wait(25)
        except subprocess.TimeoutExpired:subprocess.run(["taskkill","/PID",str(p.pid),"/T","/F"],capture_output=True)
        if os.path.exists(o):print(f,"ok");return
    print(f,"FALLITO")
if __name__=="__main__":shot(sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int((sys.argv+[4000])[5]))
