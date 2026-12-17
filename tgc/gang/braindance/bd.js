// Braindance «Nove vite» (42): un ricordo da esplorare.
// Il disegno è una sola immagine; mappa.webp dice a quale dei cinque gruppi appartiene ogni punto (sopra: gruppi 0-2, sotto: 3, 4 e quanto è sfondo).
// Lo shader la accende a macchie, fa tremare il tratto, brucia gli sfondi e spegne i gruppi che non si stanno guardando.
const BD = (() => {
const DIR = "braindance/";
const G = [   // centro dell'accensione, inquadratura (x, y, zoom), area da toccare, battute
  { n: "Mouse ed Echo", o: [.238, .586], v: [.32, .64, 1.5], p: "0 25%,15% 35%,35% 38%,42% 45%,50% 68%,50% 100%,0 100%", c: "#ff0f96", d: ["«Più forte! A Pacifica non ci sentono!»"] },
  { n: "Pantera", o: [.471, .234], v: [.46, .37, 1.62], p: "43% 0,67% 0,60% 30%,62% 42%,55% 60%,45% 62%,40% 42%,33% 36%,40% 15%", c: "#ff4a14", d: ["«Non sono gelosa.»"] },
  { n: "John e Doc Mittens", o: [.727, .85], v: [.72, .7, 1.66], p: "62% 43%,100% 40%,100% 100%,51% 100%,50% 70%,54% 60%", c: "#ffe600", d: ["«E se tiro questo filo?»", "«Perdi la mano.»"] },
  { n: "Kaide e Tigress", o: [.187, .176], v: [.2, .2, 2.05], p: "0 0,41% 0,38% 20%,34% 38%,15% 34%,0 25%", c: "#86f01a", d: ["«Sto vincendo.»", "«No. Io.»"] },
  { n: "Nana e Lynx", o: [.829, .195], v: [.8, .22, 1.95], p: "68% 0,100% 0,100% 40%,63% 42%,60% 28%", c: "#1ac8ff", d: ["«Questa esplode?»", "«Purtroppo no.»"] }];
// farfalle: x, y (% del disegno), grandezza, quale delle tre, volo quando escono dalla carta
const F = [[86.1, 4.9, 3.6, 0, 3, -9], [81.3, 10.2, 5.6, 0, -9, -11], [85.8, 12.9, 4.6, 1, 2, -2], [79, 15.2, 4, 1, -5, -3], [84.2, 23.4, 2.4, 2, 13, 2], [82, 28.9, 3.6, 2, -2, -5], [81.3, 33.3, 5.2, 2, 0, -4], [85.1, 34.9, 2.8, 1, 14, 5], [83.7, 38.6, 3, 0, 3, 4]];
const farf = F.map(([x, y, w, c, a, b], i) => `<span class="f" style="--x:${x}%;--y:${y}%;--w:${w * 1.15}cqw;--c:${c * 50}%;--vx:${a}cqw;--vy:${b}cqw;--t:${3.4 + i % 4 * .7}s;--d:${-i * .37}s"><b><i></i></b></span>`).join("");
const html = () => `<div class="bd" role="group" aria-label="Nove vite, Braindance"><div class="in"><canvas></canvas><div class="far">${farf}</div>
<div class="vetro">${G.map((g, i) => `<button type="button" class="hs" data-g="${i}" style="--p:${g.p}" aria-label="Entra nel ricordo: ${g.n}"></button>`).join("")}<button type="button" class="esci" aria-label="Esci dal ricordo"></button></div>
<div class="nastro"><span>0/5</span>${G.map(g => `<i style="--q:${g.c}"></i>`).join("")}</div><div class="n-sub"><span>BRAINDANCE</span></div><div class="n-mot"><span>«Questo non si cancella.»</span></div><div class="n-ttl"><span>NOVE VITE</span></div><div class="voci" aria-live="polite"></div></div></div>`;

const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D I,M,N;
uniform float t,f,h,fin,e0,e1,e2,e3,e4,viva,acc[5];uniform vec3 cam;uniform vec2 O[5],px;uniform vec3 P[5];uniform float sel[5],sov[5];
float n(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return texture2D(N,(i+g+.5)/256.).r;}
void mappa(vec2 u,out float w[5],out float m){u=clamp(u,vec2(.002),vec2(.998));vec3 a=texture2D(M,vec2(u.x,u.y*.5)).rgb,b=texture2D(M,vec2(u.x,u.y*.5+.5)).rgb;w[0]=a.r;w[1]=a.g;w[2]=a.b;w[3]=b.r;w[4]=b.g;m=b.b;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
const vec2 S=vec2(1.4,1.);const float B=.034;const vec3 CARTA=vec3(.96,.94,.9),NERO=vec3(.03,.024,.04);
void main(){
 vec2 p=v*vec2(1.8,1.4)-.2;
 float T=floor(t*12.)/12.,bt=floor(t*5.);                       // movimento a scatti, come un cartone
 float w[5];float m;
 vec2 q=clamp(p,vec2(0.),S);float fuori=length(p-q);
 vec2 win=(p-B)/(S-2.*B);
 // bordo della finestra disegnato a mano
 float tr=(n(p*38.)-.5)*.011;
 float den=min(min(p.x,S.x-p.x),min(p.y,S.y-p.y));
 vec2 eu=clamp(win,0.,1.);mappa(eu,w,m);vec3 tinta=vec3(0.);float so=0.,ac=0.;
 for(int k=0;k<5;k++){so+=w[k];tinta+=w[k]*P[k];ac+=w[k]*step(.35,acc[k]);}
 tinta/=max(so,.01);ac/=max(so,.01);
 vec3 foc=vec3(0.);for(int k=0;k<5;k++)foc+=sel[k]*P[k];tinta=mix(tinta,foc,f);
 vec4 o=vec4(0.);
 if(den>B+tr){
  vec2 u=cam.xy+(win-.5)/cam.z;mappa(u,w,m);
  float att=0.;for(int k=0;k<5;k++)att+=w[k]*sel[k];
  float vv=viva*mix(1.,step(.5,att),f);                           // chi non è guardato si ferma
  vec2 j=(vec2(n(u*70.+bt*7.1),n(u*70.+40.+bt*3.3))-.5)*.0018*vv;
  j+=vec2(n(vec2(u.x*9.,u.y*7.+T*.8))-.5,(n(vec2(u.x*11.,u.y*6.+T*1.1+9.))-.5)*1.4)*.013*m*vv;
  vec2 dm=(u-O[0])*vec2(1.43,1.);float d=length(dm);
  j+=dm/max(d,.01)*sin(d*55.-T*17.)*.0065*exp(-d*1.6)*e0*viva;
  vec2 x=u+j;vec3 c=texture2D(I,x).rgb;float m2;mappa(x,w,m2);
  // fiamme piatte sullo sfondo: due toni, niente sfumature
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),fl=n(vec2(x.x*13.+n(x*9.)*1.5,x.y*7.+T*.8)),z=smoothstep(.45,.6,m)*smoothstep(.45,.6,sat)*viva;
  c=mix(c,c*vec3(.74,.7,.78),z*step(.64,fl));c=mix(c,mix(c,vec3(1.),.42),z*step(fl,.24));
  float l=lu(c);
  // accensione: dalla carta bianca alle macchie di colore
  float on=0.,lampo=0.;
  for(int k=0;k<5;k++){float di=length((x-O[k])*vec2(1.43,1.))+(n(x*16.+float(k)*9.)-.5)*.2,R=acc[k]*1.05;on+=w[k]*step(di,R);lampo+=w[k]*step(di,R)*step(R-.11,di)*step(acc[k],.98)*step(.01,acc[k]);}
  on=step(.5,on);
  vec3 segno=mix(NERO,CARTA,smoothstep(.17,.27,l+(n(x*180.)-.5)*.07));
  c=mix(segno,c,on);c=mix(c,vec3(1.,1.,.85),clamp(lampo,0.,1.));
  // spento: bianco e nero a toni piatti
  float a=0.,ah=0.;for(int k=0;k<5;k++){a+=w[k]*sel[k];ah+=w[k]*sov[k];}
  a=smoothstep(.4,.6,a);ah=smoothstep(.4,.6,ah);
  vec3 gr=mix(NERO,vec3(.5,.48,.53),floor(l*4.+.3)/4.);
  vec3 ro=mix(vec3(.05,0.,.01),vec3(.86,.03,.05),floor(l*4.+.4)/4.);      // Pantera vede rosso
  float canta=smoothstep(.4,.6,w[0])*(1.-m2);
  vec3 sp=mix(gr,mix(ro,c,canta),e1);
  c=mix(c,sp,f*(1.-a));c=mix(c,mix(c,gr*1.25,.8),h*(1.-f)*(1.-ah));
  if(e1>.01){
  // Pantera: tutto rosso tranne il casco
  float casco=step(length((x-vec2(.474,.245))*vec2(1.43,1.)*vec2(1.,.82)),.094);
  c=mix(c,ro,e1*a*(1.-casco)*.8);
  float vis=length((x-vec2(.4535,.256))*vec2(1.43,1.)*mat2(.95,.3,-.3,.95)*vec2(1.,2.1));
  c+=vec3(1.,.12,.06)*(.55+.45*sin(t*9.))*smoothstep(.1,.0,vis)*e1*1.1;
  }
  if(e0>.01){
  // microfono: onde d'inchiostro
  float on0=fract(d*5.2-T*1.9+(n(x*22.)-.5)*.16);
  c=mix(c,mix(vec3(1.),P[0],step(.5,fract(d*2.6))),step(.9,on0)*step(.06,d)*step(n(x*30.+bt),.62)*e0*(1.-smoothstep(.2,.95,d)));
  }
  // il braccio sulla cassa: una luce lo attraversa e mostra i circuiti
  if(e2>.01){
  vec2 br=(x-vec2(.75,.912))*vec2(1.43,1.);br=mat2(.985,.17,-.17,.985)*br;float ma=step(length(br*vec2(1.,3.1)),.3)*e2;
  float g1=abs(lu(texture2D(I,x+vec2(px.x,0.)).rgb)-lu(texture2D(I,x-vec2(px.x,0.)).rgb))+abs(lu(texture2D(I,x+vec2(0.,px.y)).rgb)-lu(texture2D(I,x-vec2(0.,px.y)).rgb));
  float pas=fract(T*.42)*1.5-.75,sc=step(abs(br.x-pas),.17);
  vec3 cir=vec3(.01,.05,.1)+vec3(.1,1.,.95)*step(.22,g1)+vec3(1.,.9,.1)*step(.5,g1)*step(.6,fract(br.x*9.-T*3.));
  c=mix(c,cir,ma*sc);c+=vec3(.2,1.,1.)*ma*step(abs(abs(br.x-pas)-.17),.004);
  }
  // braccio di ferro: linee di forza
  if(e3>.01){
  vec2 bf=win-vec2(.5);float an=atan(bf.y,bf.x);
  c=mix(c,vec3(1.),step(.74,n(vec2(an*26.,bt*3.)))*step(.36+.16*n(vec2(an*40.,bt)),length(bf))*e3*step(.35,sin(t*2.2)*sin(t*2.2)));
  }
  // farfalle: riverbero
  if(e4>.01)c+=vec3(.5,.25,.9)*e4*a*step(.8,n(x*vec2(26.,18.)+vec2(T*.8,-T*1.2)))*.28*m2;
  // nastro rovinato mentre si accende
  float ini=1.-smoothstep(0.,1.,acc[4]);c=mix(c,vec3(0.),ini*step(.93,fract(v.y*130.+t*2.))*.35);
  o=vec4(c,1.);
  if(den<B+tr+.0065)o.rgb=NERO;
 }else if(fuori<=0.&&den>(n(p*30.)-.42)*.009){
  // cornice: il colore della macchia che tocca
  vec3 c=mix(CARTA,tinta,step(.5,ac));
  float s1=n(vec2((p.x+p.y)*16.-T*.22,(p.x-p.y)*5.));c=mix(c,mix(c,vec3(1.),.5),step(.7,s1));c=mix(c,c*.72,step(s1,.22));
  if(den<.0065+(n(p*30.)-.42)*.009)c=NERO;
  float rot=step(1.-fin*.4,n(p*21.+3.));c=mix(c,NERO,rot);           // ricordo completo: la cornice si crepa
  o=vec4(c,1.);
 }
 // i colori escono dalla carta
 if(o.a<.5){
  vec2 dir=(p-S*.5);float lung=fin*(.012+.085*pow(n(q*13.+vec2(T*.45,-T*.55)+normalize(dir)*3.),1.6));
  float od=fuori+(n(p*30.+vec2(0.,T*.6))-.5)*.014*fin;
  if(od<lung&&fin>.02){vec3 c=tinta;c=mix(c,mix(c,vec3(1.),.45),step(od,lung*.45));if(od>lung-.007)c=NERO;o=vec4(c,1.);}
  else{float om=smoothstep(.1,0.,length(max(abs(p-S*.5-vec2(0.,.02))-S*.5+.02,0.)))*.5;o=vec4(0.,0.,0.,om);}
 }
 gl_FragColor=vec4(o.rgb*o.a,o.a);
}`;

const carica = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = DIR + n; });
let file;   // le due immagini si scaricano una volta sola
const pronte = () => file || (file = Promise.all(["bd.webp", "mappa.webp", "farfalle.webp"].map(carica)).catch(e => { file = null; throw e; }));

// mette in moto la carta; ferma: un solo fotogramma acceso, per la miniatura
async function monta(el, ferma) {
  const im = await pronte().catch(() => null), cv = el.querySelector("canvas"), dentro = el.querySelector(".in"), far = el.querySelector(".far"), voci = el.querySelector(".voci"), calmo = matchMedia("(prefers-reduced-motion:reduce)").matches || ferma;
  const gl = im && cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: !!ferma });
  let g = -1, sopra = -1, visti = new Set(), punta = null, U = {};
  const s = { f: 0, h: 0, fin: 0, x: .5, y: .5, z: 1, e: [0, 0, 0, 0, 0], rx: 0, ry: 0, rz: 0 };
  const ripiego = () => { const i = new Image(); i.className = "ripiego"; i.alt = ""; i.src = DIR + "ferma.webp"; cv.replaceWith(i); };
  const prog = () => {
    const pr = gl.createProgram();
    for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const sh = gl.createShader(k); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    im.slice(0, 2).forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); });
    const ru = new Uint8Array(65536); for (let i = 0; i < 65536; i++) ru[i] = Math.random() * 256;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, ru); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    U = n => U[n] || (U[n] = gl.getUniformLocation(pr, n));
    gl.uniform1i(U("I"), 0); gl.uniform1i(U("M"), 1); gl.uniform1i(U("N"), 2); gl.uniform2f(U("px"), 1 / im[0].width, 1 / im[0].height);
    gl.uniform2fv(U("O"), G.flatMap(k => k.o)); gl.uniform3fv(U("P"), G.flatMap(k => [1, 3, 5].map(i => parseInt(k.c.slice(i, i + 2), 16) / 255)));
  };
  if (!gl) return ripiego();
  try { prog(); } catch (e) { console.warn("Braindance:", e.message); return ripiego(); }
  let rifai = true;
  const misura = () => { rifai = true; const w = Math.min(el.offsetWidth * 1.2857 * Math.min(devicePixelRatio || 1, 1.5), 1350); cv.width = Math.round(w); cv.height = Math.round(w * 1.4 / 1.8); gl.viewport(0, 0, cv.width, cv.height); };
  misura(); const occhio = new ResizeObserver(misura); if (!ferma) occhio.observe(el);

  const entra = k => {
    g = k; sopra = -1; el.dataset.g = k; el.classList.toggle("dentro", k >= 0);
    voci.innerHTML = k < 0 ? "" : G[k].d.map(d => `<span style="--tinta:${G[k].c}">${d}</span>`).join("");
    if (k >= 0) {
      visti.add(k); el.querySelectorAll(".nastro i")[k].classList.add("visto"); el.querySelector(".nastro span").textContent = visti.size + "/5";
      el.querySelector(".esci").focus({ preventScroll: true });
    } else if (visti.size === 5 && !el.classList.contains("completo")) {
      el.classList.add("completo"); el.querySelector(".n-sub span").textContent = "RICORDO COMPLETO"; el.querySelector(".nastro").hidden = true;
    }
  };
  el.querySelectorAll(".hs").forEach(b => { const k = +b.dataset.g; b.onclick = () => entra(k); b.onpointerenter = e => { if (e.pointerType === "mouse") sopra = k; }; b.onpointerleave = () => { if (sopra === k) sopra = -1; }; b.onfocus = () => { if (b.matches(":focus-visible")) sopra = k; }; b.onblur = () => { if (sopra === k) sopra = -1; }; });
  el.querySelector(".esci").onclick = () => { const k = g; entra(-1); const b = el.querySelector(`.hs[data-g="${k}"]`); b && b.focus({ preventScroll: true, focusVisible: false }); sopra = -1; };
  el.onpointermove = e => { const r = el.getBoundingClientRect(), a = (e.clientX - r.left) / r.width, b = (e.clientY - r.top) / r.height; punta = r.height > r.width ? [b, 1 - a] : [a, b]; };
  el.onpointerleave = () => { punta = null; };

  const t0 = performance.now(); let prima = t0, ultimo = 0;
  const passo = ora => {
    if (!el.isConnected) { occhio.disconnect(); const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); return; }
    if (!ferma) requestAnimationFrame(passo);
    if (ora - ultimo < 28 && !ferma) return;
    ultimo = ora;
    const dt = Math.min((ora - prima) / 1000, .1), t = ferma ? 3.3 : (ora - t0) / 1000, v = k => calmo ? 1 : 1 - Math.exp(-dt * k); prima = ora;
    const acc = G.map((_, k) => calmo ? 1 : Math.max(0, Math.min(1, (t - .7 - [3, 1, 0, 2, 4][k] * .34) / .55)));
    if ((calmo || t > 2.75) && !el.classList.contains("acceso")) el.classList.add("acceso");
    const c = g < 0 ? [.5, .5, 1] : G[g].v, me = .5 / c[2], cx = Math.max(me, Math.min(1 - me, c[0])), cy = Math.max(me, Math.min(1 - me, c[1]));
    s.x += (cx - s.x) * v(7); s.y += (cy - s.y) * v(7); s.z += (c[2] - s.z) * v(7);
    s.f += ((g < 0 ? 0 : 1) - s.f) * v(9); s.h += ((sopra < 0 ? 0 : 1) - s.h) * v(12);
    const scoppio = calmo ? 0 : Math.max(0, 1 - Math.abs(t - 2.35) / .5) * .55;
    s.fin += ((el.classList.contains("completo") && g < 0 ? 1 : 0) - s.fin) * v(5);
    s.e = s.e.map((e, k) => e + ((k === g ? 1 : 0) - e) * v(6));
    // inclinazione: il puntatore, oppure un dondolio lento
    const gx = calmo ? 0 : punta ? (punta[0] - .5) * 17 : Math.sin(t * .8) * 6, gy = calmo ? 0 : punta ? (.5 - punta[1]) * 13 : Math.cos(t * .8) * 2.5;
    s.ry += (gx - s.ry) * v(8); s.rx += (gy - s.rx) * v(8);
    const spinta = calmo ? 0 : Math.sin(t * 2.2) * 4.5 + Math.sin(t * 31) * .35; s.rz = spinta * s.e[3];
    dentro.style.transform = `perspective(220cqw) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) rotate(${s.rz.toFixed(2)}deg)`;
    // il disegno si muove a scatti: a riposo bastano 10 fotogrammi al secondo, 30 solo quando cambia l'inquadratura
    const firma = [s.x * 900, s.y * 900, s.z * 200, s.f * 60, s.h * 60, Math.max(s.fin, scoppio) * 60, ...s.e.map(e => e * 60)].map(Math.round).join(), veloce = firma !== s.firma || t < 3.2 || s.e[0] > .5 || s.e[2] > .5;
    if (!rifai && !veloce && (calmo || ora - s.disegnato < 95)) return;
    rifai = false; s.firma = firma; s.disegnato = ora;
    far.style.transform = `translate(${((.5 - s.x * s.z) * 100).toFixed(3)}%,${((.5 - s.y * s.z) * 100).toFixed(3)}%) scale(${s.z.toFixed(4)})`;
    gl.uniform1f(U("t"), t % 600); gl.uniform1f(U("f"), s.f); gl.uniform1f(U("h"), s.h); gl.uniform1f(U("fin"), Math.max(s.fin, scoppio)); gl.uniform1f(U("viva"), calmo ? 0 : 1);
    s.e.forEach((e, k) => gl.uniform1f(U("e" + k), e)); gl.uniform1fv(U("acc"), acc); gl.uniform3f(U("cam"), s.x, s.y, s.z);
    if (g >= 0) s.sel = G.map((_, k) => +(k === g)); if (sopra >= 0) s.sov = G.map((_, k) => +(k === sopra));
    gl.uniform1fv(U("sel"), s.sel || [0, 0, 0, 0, 0]); gl.uniform1fv(U("sov"), s.sov || [1, 1, 1, 1, 1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (ferma) passo(t0); else requestAnimationFrame(passo);
  el.bd = { entra, get g() { return g; } };
}
return { html, monta, pronte };
})();
