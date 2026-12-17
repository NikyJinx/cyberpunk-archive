import subprocess,os,edge
for i in(1,2,3):
    o=os.path.abspath(f"out/trf{i}.png")
    if os.path.exists(o):os.remove(o)
    p=subprocess.Popen([edge.E,"--headless","--use-angle=swiftshader","--enable-unsafe-swiftshader","--hide-scrollbars","--default-background-color=00000000","--user-data-dir="+os.path.abspath("prof2"),"--virtual-time-budget=9000","--window-size=1216,1452","--screenshot="+o,f"http://localhost:8766/tgc/gang/index.html?mini={18+i}"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:p.wait(60)
    except subprocess.TimeoutExpired:subprocess.run(["taskkill","/PID",str(p.pid),"/T","/F"],capture_output=True)
    print(i,os.path.exists(o))
edge.page("trfoto.html",["out/ferma-3.webp","out/mini-22.webp"])
