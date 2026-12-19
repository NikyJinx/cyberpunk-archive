# serve la cartella e salva quello che la pagina manda con POST /save/<nome>
import http.server,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(s):
        n=os.path.basename(s.path);d=s.rfile.read(int(s.headers['Content-Length']));open('out/'+n,'wb').write(d);s.send_response(200);s.end_headers();s.wfile.write(b'ok')
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8771),H).serve_forever()
