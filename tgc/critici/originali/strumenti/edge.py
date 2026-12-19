import subprocess,os,time,sys,tempfile
E=r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
HERE=os.path.dirname(os.path.abspath(__file__))
def page(u,wait):
    """apre una pagina e aspetta che compaiano i file"""
    for w in wait:
        if os.path.exists(w):os.remove(w)
    p=subprocess.Popen([E,"--headless","--disable-gpu","--user-data-dir="+os.path.join(HERE,"prof",str(time.time_ns())),"--remote-debugging-port=0","http://127.0.0.1:8771/"+u],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    t=time.time()
    while not all(os.path.exists(w) for w in wait) and time.time()-t<60:time.sleep(.2)
    time.sleep(.4);subprocess.run(["taskkill","/PID",str(p.pid),"/T","/F"],capture_output=True)
    print("ok" if all(os.path.exists(w) for w in wait) else "MANCANO FILE",round(time.time()-t,1))
if __name__=="__main__":
    os.chdir(HERE);page(sys.argv[1],sys.argv[2:])
