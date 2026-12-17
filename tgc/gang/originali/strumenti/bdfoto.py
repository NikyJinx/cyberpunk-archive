import subprocess,os
import edge
o=os.path.abspath("out/bdf.png")
if os.path.exists(o):os.remove(o)
p=subprocess.Popen([edge.E,"--headless","--use-angle=swiftshader","--enable-unsafe-swiftshader","--hide-scrollbars","--default-background-color=00000000","--user-data-dir="+os.path.abspath("prof2"),"--virtual-time-budget=9000","--window-size=1800,1400","--screenshot="+o,"http://localhost:8766/tgc/gang/index.html?mini=18"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:p.wait(60)
except subprocess.TimeoutExpired:subprocess.run(["taskkill","/PID",str(p.pid),"/T","/F"],capture_output=True)
print(os.path.exists(o));edge.page("bdfoto.html",["out/ferma.webp","out/mini-19.webp"])
