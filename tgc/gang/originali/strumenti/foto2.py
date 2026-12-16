import sys,subprocess,time
from shot import shot
import os;R=os.environ["REPO"]  # cartella del repository
p=subprocess.Popen([sys.executable,"-m","http.server","8772","--bind","127.0.0.1","--directory",R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
    for i in map(int,sys.argv[1:]):shot(f"http://127.0.0.1:8772/tgc/gang/index.html?mini={i}",f"m{i}.png",608,726,9000)
finally:p.kill()
