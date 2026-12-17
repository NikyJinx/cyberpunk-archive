// Trittico «Il volo del drago» (39-41): una scena di origami divisa in tre carte, con un solo drago che le attraversa.
// trN.webp è un foglio di 6 riquadri (726x820): sfondo, lanterne, tetto, drago, figure, cornicione. Li monta lo shader, con ombre vere tra un livello e l'altro.
const TR = (() => {
const DIR = "trittico/";
const C = [   // lanterne: x, inizio, fine (pixel della carta); perno: dove ruotano le figure
  { n: "CODA", s: "Mouse e Pantera", d: "«Ancora un pochino!» «Sei pesante.»", lan: [[5, 232, 338], [137, 300, 420], [470, 266, 363]], perno: [320, 728] },
  { n: "FILO", s: "Tigress", d: "«Non mollo. NON MOLLO!»", lan: [[121, 70, 182], [115, 360, 442], [550, 83, 188]], perno: [414, 150] },
  { n: "SCINTILLA", s: "Lynx e Doc Mittens", d: "«Tranquilla, è quello piccolo.»", lan: [[21, 425, 495], [511, 92, 218], [595, 270, 379]], perno: [326, 762] }];
// mezzeria del drago, un valore ogni 32 pixel: serve per srotolarlo
const YC = [132, 131, 126, 130, 141, 151, 157, 166, 171, 169, 161, 148, 135, 125, 118, 117, 119, 130, 147, 168, 192, 217, 238, 250, 251, 243, 228, 208, 187, 171, 158, 155, 160, 171, 189, 209, 233, 256, 272, 273, 266, 257, 241, 209, 179, 162, 180, 215, 239, 239, 234, 234, 249, 272, 292, 296, 297, 297, 297, 297, 297, 297, 297, 297];
const html = (k, tutte) => `<button type="button" class="tr${tutte ? " tutte" : ""}" aria-label="${tutte ? "Il volo del drago, le tre carte unite" : `${C[k].n}: ${C[k].s}, Special Super Rare`}. Tocca per svegliare il drago"><span class="in">${(tutte ? [0, 1, 2] : [k]).map(i => `<span class="c" data-c="${i}"><canvas></canvas><span class="t-s"><span>${C[i].s}</span></span><span class="t-d"><span>${C[i].d}</span></span><span class="t-n${C[i].n.length > 6 ? " lungo" : ""}">${[...C[i].n].map((l, j) => `<b style="--i:${j}">${l}</b>`).join("")}</span></span>`).join("")}</span></button>`;

const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D I,Y;
uniform float t,sv,gx,car,sola,p0,p1,p2,p3,pd;uniform vec2 L,per;uniform vec3 lan[3];
const vec2 S=vec2(586.,820.);
float r(float n){return fract(sin(n*91.7)*4375.5);}
vec4 liv(float k,vec2 q){if(q.y<0.||q.y>820.||q.x<-69.||q.x>655.)return vec4(0.);vec2 c=vec2(mod(k,2.),floor(k*.5));return texture2D(I,(c*vec2(726.,820.)+vec2(q.x+70.,clamp(q.y,1.,819.)))/vec2(1452.,2460.));}
vec2 alza(vec2 q,float h,float s){return vec2(q.x,h-(h-q.y)/max(s,.02));}
float onda(float x){return sin(x*.0085-t*1.5)*mix(3.5,13.,sv)+sin(x*.019-t*2.3)*mix(.8,4.,sv);}
vec2 drago(vec2 q){q+=L*9.;float x=q.x+gx,yc=texture2D(Y,vec2((x/32.+.5)/64.,.5)).r*400.,k=smoothstep(0.,1.,(pd*1.35-x/1919.)/.35);
 if(k<.02)return vec2(-999.);return vec2(q.x,yc+(q.y-onda(x)-yc)/k);}
vec2 figure(vec2 q){q+=L*5.;
 if(car>.5&&car<1.5){float a=sin(t*1.25)*mix(.022,.075,sv)+(1.-p2)*1.1;vec2 d=q-per-vec2(0.,onda(per.x+gx));return per+mat2(cos(a),-sin(a),sin(a),cos(a))*d;}
 float a=sin(t*1.1)*mix(.004,.012,sv);vec2 d=q-per;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;return alza(per+d,per.y,p2*(1.+sin(t*2.6+q.x*.01)*.004*(1.+sv)));}
bool dentro(vec2 p){return p.x>=0.&&p.x<=S.x&&p.y>=0.&&p.y<=S.y;}
// il drago esce dalla carta solo da coda e testa: tra una carta e l'altra prosegue
bool corre(vec2 p){return (p.x>=0.||car<.5)&&(p.x<=S.x||car>1.5);}
float ombraD(vec2 p){float a=0.;a+=liv(3.,drago(p+vec2(-5.,-4.))).a;a+=liv(3.,drago(p+vec2(5.,4.))).a;a+=liv(3.,drago(p+vec2(5.,-5.))).a;return a/3.;}
void sopra(inout vec4 o,vec4 c){o=vec4(c.rgb+o.rgb*(1.-c.a),c.a+o.a*(1.-c.a));}
void main(){
 vec2 p=v*vec2(726.,940.)-vec2(70.,60.);vec4 o=vec4(0.);
 vec2 om=vec2(L.x*30.,-22.+L.y*16.);                                   // da che parte cadono le ombre
 float bordo=min(min(p.x,S.x-p.x),min(p.y,S.y-p.y));
 vec2 lu=S*.5+vec2(L.x*260.,L.y*330.);float faro=exp(-dot(p-lu,p-lu)/95000.);
 if(dentro(p)){
  if(bordo>18.){
   vec2 q=(p-S*.5)/1.02+S*.5-L*7.;vec4 c=liv(0.,vec2(q.x,clamp(q.y,1.,819.)));
   float br=dot(c.rgb,vec3(.33));
   c.rgb*=mix(.62,.98,sv)*mix(.35,1.,p0);
   c.rgb+=c.rgb*step(.5,br)*(car>1.5?step(175.,length((p-vec2(348.,600.))*vec2(1.3,1.))):1.)*(.5+.5*sin(t*2.+floor(q.x/23.)*2.4+floor(q.y/31.)*4.1))*mix(.3,.9,sv);   // stelle e finestre
   // lanterne appese: dondolano ognuna per conto suo
   float al=0.;
   for(int i=0;i<3;i++){vec3 l=lan[i];float a=sin(t*.9+l.x)*.03*(1.+sv)+L.x*.03;vec2 d=p+L*2.-vec2(l.x,-(1.-p1)*l.z);d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
    float m=(l.y+l.z)*.5-8.;vec2 e=d-vec2(0.,m);float f=.85+.15*sin(t*3.+l.x*1.7);
    c.rgb+=vec3(1.,.42,.12)*exp(-dot(e,e)/mix(1500.,5200.,sv))*mix(.16,.55,sv)*f;
    if(abs(d.x)<1.&&d.y<l.y+8.)c.rgb=mix(c.rgb,vec3(.62,.45,.42),.8*step(abs(d.x),.9));
    if(abs(d.x)<46.&&d.y>l.y-4.&&d.y<l.z+3.){vec4 k=liv(1.,vec2(d.x+l.x,d.y));k.rgb*=mix(.8,1.35,sv)*f;c.rgb=k.rgb+c.rgb*(1.-k.a);}
   }
   float s=ombraD(p+om);c.rgb*=1.-.55*s;
   vec4 te=liv(2.,alza(p+L*1.,800.,p3));te.rgb*=mix(.72,1.,sv)*(1.-.4*ombraD(p+om*1.1+vec2(0.,-190.)));c.rgb=te.rgb+c.rgb*(1.-te.a);
   // ombra delle figure
   vec2 fo=figure(p+vec2(om.x*.7+6.,-7.));float sf=(liv(4.,fo).a+liv(4.,fo+vec2(6.,5.)).a+liv(4.,fo+vec2(-5.,6.)).a)/3.;c.rgb*=1.-.5*sf;
   if(car>1.5){   // fuoco d'artificio
    vec2 e=p-vec2(348.,690.);float fl=.7+.3*sin(t*9.)*sin(t*5.3);c.rgb+=vec3(1.,.55,.16)*exp(-dot(e,e)/mix(9000.,24000.,sv))*mix(.12,.42,sv)*fl;
    for(int i=0;i<14;i++){float n=float(i),vi=.28+.2*r(n),k=fract(t*vi+r(n+7.)),a=(r(n+3.)-.5)*1.9;vec2 c0=vec2(348.+sin(a)*k*(170.+150.*sv),700.-cos(a)*k*(250.+210.*sv)+k*k*90.),d=p-c0;
     if(dot(d,d)<190.){float an=atan(d.y,d.x)+t*2.*(r(n)-.5),rr=length(d),st=(3.+5.*(1.-k))*(.62+.38*cos(an*5.));if(rr<st)c.rgb=mix(vec3(1.,.82,.3),vec3(1.,.4,.16),step(.0,sin(an*5.)))*(1.2-.5*k);}}
   }
   c.rgb*=mix(.45,1.,smoothstep(18.,46.,bordo-L.x*8.*sign(p.x-S.x*.5)));   // la cornice fa ombra dentro
   c.rgb*=.8+.5*faro;o=vec4(c.rgb,1.);
  }else{
   // cornice: carta d'oro a fisarmonica
   float lx=min(p.x,S.x-p.x),ly=min(p.y,S.y-p.y),lungo=lx<ly?p.y:p.x,f=fract(lungo/29.3);
   vec3 c=mix(vec3(.98,.76,.3),vec3(.72,.4,.12),step(.5+L.x*.18,f));c=mix(c,vec3(1.,.93,.66),step(abs(f-.5),.035));
   c*=mix(.8,1.12,step(9.,bordo))*(.78+.55*faro);c=mix(c,vec3(.23,.07,.06),step(bordo,1.6)+step(16.4,bordo));
   c*=1.-.5*ombraD(p+om*.45);o=vec4(c,1.);
  }
 }else{vec2 e=max(abs(p-S*.5-vec2(0.,10.))-S*.5+12.,0.);o=vec4(0.,0.,0.,.55*smoothstep(46.,0.,length(e))*max(sola,float(corre(p))));}
 if(corre(p)){
  vec2 q=drago(p);vec4 c=liv(3.,q);
  if(c.a>.01){float x=q.x+gx,b=pow(.5+.5*sin(x*.011-t*2.1),10.);
   c.rgb*=mix(.88,1.1,sv)*(.82+.45*faro);c.rgb+=c.rgb*vec3(1.,.72,.3)*b*mix(.12,1.15,sv);       // la luce corre lungo le scaglie
   if(car>1.5){vec2 a=vec2(x,q.y);float oc=exp(-dot(a-vec2(1587.,258.),a-vec2(1587.,258.))/160.)+exp(-dot(a-vec2(1531.,252.),a-vec2(1531.,252.))/110.);c.rgb=mix(c.rgb,c.rgb*(1.-.75*(1.-sv))+vec3(1.,.8,.25)*sv*(.7+.3*sin(t*5.)),clamp(oc,0.,1.)*c.a);}
   // ombra delle figure sul drago
   c.rgb*=1.-.35*liv(4.,figure(p+vec2(om.x*.25+3.,-5.))).a;sopra(o,c);}
 }
 if(dentro(p)||car<.5&&p.x<0.||car>1.5&&p.x>S.x){vec4 c=liv(4.,figure(p));c.rgb*=mix(.4,1.,clamp(p2,0.,1.))*mix(.84,1.06,sv)*(.84+.4*faro);sopra(o,c);}
 if(dentro(p)&&bordo>18.){vec4 c=liv(5.,alza(p+L*11.,819.,p3));c.rgb*=mix(.62,.9,sv)*(.8+.4*faro)*mix(.45,1.,smoothstep(18.,40.,bordo));sopra(o,c);}
 gl_FragColor=o;
}`;

const cache = {}, carica = n => cache[n] || (cache[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[n]; no(); }; i.src = DIR + n; }));
const pronte = k => Promise.all((k === undefined ? [0, 1, 2] : [k]).map(i => carica(`tr${i + 1}.webp`)));

function motore(box, im, ferma) {   // un canvas, una carta
  const k = +box.dataset.c, cv = box.querySelector("canvas"), gl = im && cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!ferma });
  try {
    if (!gl) throw new Error("WebGL non disponibile");
    const pr = gl.createProgram();
    for (const [q, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(q); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const tex = (n, f) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); };
    tex(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(YC.map(y => y / 400 * 255))));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tex(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im));
    const memo = {}, U = n => memo[n] || (memo[n] = gl.getUniformLocation(pr, n));
    gl.uniform1i(U("I"), 0); gl.uniform1i(U("Y"), 1); gl.uniform1f(U("gx"), 75 + 586 * k); gl.uniform1f(U("car"), k); gl.uniform1f(U("sola"), +!box.closest(".tutte")); gl.uniform2fv(U("per"), C[k].perno); gl.uniform3fv(U("lan"), C[k].lan.flat());
    const misura = () => { const w = Math.round(Math.min(box.offsetWidth * 1.2389 * Math.min(devicePixelRatio || 1, 1.5), 900)); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 940 / 726); gl.viewport(0, 0, cv.width, cv.height); } };
    misura();
    return { misura, gl, disegna(s) { gl.uniform1f(U("t"), s.t); gl.uniform1f(U("sv"), s.sv); gl.uniform2f(U("L"), s.lx, s.ly); ["p0", "p1", "p2", "p3", "pd"].forEach(n => gl.uniform1f(U(n), s[n])); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  } catch (e) { console.warn("Trittico:", e.message); const i = new Image(); i.className = "ripiego"; i.alt = ""; i.src = DIR + `ferma-${k + 1}.webp`; cv.replaceWith(i); return null; }
}

async function monta(el, ferma) {
  const box = [...el.querySelectorAll(".c")], im = await Promise.all(box.map(b => carica(`tr${+b.dataset.c + 1}.webp`).catch(() => null)));
  if (!el.isConnected) return;
  const M = box.map((b, i) => motore(b, im[i], ferma)).filter(Boolean), dentro = el.querySelector(".in"), calmo = ferma || matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!M.length) { el.classList.add("aperta"); return; }
  const s = { t: 0, sv: ferma ? .75 : 0, lx: 0, ly: 0, p0: 1, p1: 1, p2: 1, p3: 1, pd: 1 }; let sveglio = !!ferma, punta = null, rifai = true, ultimo = 0, prima = performance.now();
  const t0 = prima, molla = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 9.4);   // si alza, supera un po' e torna
  const ro = new ResizeObserver(() => { M.forEach(m => m.misura()); rifai = true; }); if (!ferma) ro.observe(el);
  el.onclick = () => { sveglio = !sveglio; el.setAttribute("aria-pressed", sveglio); };
  el.onpointermove = e => { const r = el.getBoundingClientRect(); punta = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; };
  el.onpointerleave = () => { punta = null; };
  const passo = ora => {
    if (!el.isConnected) { ro.disconnect(); M.forEach(m => { const x = m.gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); }); return; }
    if (!ferma) requestAnimationFrame(passo);
    if (ora - prima < 14 && !ferma) return;
    const dt = Math.min((ora - prima) / 1000, .1), t = (ora - t0) / 1000, v = q => calmo ? 1 : 1 - Math.exp(-dt * q); prima = ora;
    const l = calmo ? [0, 0] : punta || [Math.sin(t * .5) * .55, -.35 + Math.cos(t * .4) * .25];
    s.lx += (l[0] - s.lx) * v(6); s.ly += (l[1] - s.ly) * v(6); s.sv += ((sveglio ? 1 : 0) - s.sv) * v(2.6); if (ferma) s.sv = .75;
    if (!calmo) {
      s.p0 = Math.min(1, t / .5); s.p3 = molla((t - .15) / .8); s.p1 = molla((t - .55) / 1); s.pd = Math.max(0, Math.min(1, (t - .75) / 1.15)); s.p2 = molla((t - 1.05) / .9);
      if (t > 1.9) el.classList.add("aperta");
      const ap = 1 - Math.pow(1 - Math.min(1, t / .6), 3), g = el.classList.contains("tutte") ? 5 : 11;
      dentro.style.transform = `perspective(${g === 5 ? 2600 : 1500}px) rotateX(${((1 - ap) * 64 - s.ly * g * .7).toFixed(2)}deg) rotateY(${(s.lx * g).toFixed(2)}deg)`;
    } else el.classList.add("aperta");
    // animazione a passo uno, come un film di carta: 15 disegni al secondo, 30 mentre si apre o si sveglia
    const veloce = t < 2.4 || Math.abs((sveglio ? 1 : 0) - s.sv) > .04;
    if (!rifai && (calmo || ora - ultimo < (veloce ? 30 : 64))) return;
    rifai = false; ultimo = ora; s.t = calmo ? 2.2 : t % 900; M.forEach(m => m.disegna(s));
  };
  if (ferma) passo(t0 + 20); else requestAnimationFrame(passo);
}
return { html, monta, pronte, C };
})();
