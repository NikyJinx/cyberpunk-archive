// Le quattro Glitched: motore comune. Ogni carta aggiunge la sua voce a GL.C (vedi ndovai.js):
// n titolo, d frase, k classe CSS, foglio immagine, fs scena, fine = secondo in cui la scena si calma, nome/frase = quando compaiono le scritte.
const GL = (() => {
const DIR = "glitched/", C = [];
const html = i => { if (Array.isArray(i)) return `<div class="coppia">${i.map(html).join("")}</div>`; const c = C[i]; return `<button type="button" class="gz ${c.k}" aria-label="${c.n}, Glitched. Tocca per rivedere la scena"><span class="in"><canvas></canvas><span class="g-n">${[...c.n].map((l, j) => `<b style="--i:${j}">${l}</b>`).join("")}</span><span class="g-s">QUESTA CARTA NON ESISTE</span><span class="g-d">${c.d}</span>${c.extra || ""}</span></button>`; };
const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
// carta 600x840; il canvas sporge di 120 ai lati, 60 sopra e 140 sotto
const TESTA = `precision highp float;varying vec2 v;uniform sampler2D I,R;uniform float t,q,unite;uniform vec2 L;
const vec2 S=vec2(600.,840.);const float B=20.;
float r(float n){return fract(sin(n*91.7)*4375.5);}
float nz(vec2 p){return texture2D(R,p/64.).r;}
float fb(vec2 p){return nz(p)*.55+nz(p*2.1+7.3)*.3+nz(p*4.3+3.1)*.15;}
bool dentro(vec2 p){return p.x>=0.&&p.x<=S.x&&p.y>=0.&&p.y<=S.y;}
float bordo(vec2 p){return min(min(p.x,S.x-p.x),min(p.y,S.y-p.y));}
vec3 scacchi(vec2 p){vec2 c=floor(p/18.);return mod(c.x+c.y,2.)<.5?vec3(1.,0.,.86):vec3(.03,0.,.04);}
void sopra(inout vec4 o,vec4 c){o=vec4(c.rgb+o.rgb*(1.-c.a),c.a+o.a*(1.-c.a));}
// cavo tra Reef e Mei: x contata dal bordo destro di Reef (26) a quello sinistro di Mei (79); c = dove si trova l'impulso, da 0 a 1.6
float impulso(float t){return fract(t/2.4)*2.4/1.5;}
void cavo(inout vec4 o,float x,float y,float a,float c){float u=clamp((x-26.)/53.,0.,1.),yc=mix(578.,564.,u*u)+sin(u*3.14)*6.;
 if(unite<.5)yc+=a;float l=mix(5.6,8.4,u),d=(y-yc)/l;if(abs(d)<1.45){vec3 k=abs(d)>1.12?vec3(.06,.02,.03):mix(vec3(1.,.27,.23),vec3(1.,.62,.55),smoothstep(.45,.1,abs(d+.35)));
  k+=vec3(1.,.8,.4)*exp(-pow((.9+u*.15-c)*9.,2.));sopra(o,vec4(k,1.)*smoothstep(1.45,1.25,abs(d)));}}
// il guasto di tutte le Glitched: ogni tanto qualche fascia salta di lato
float salto(vec2 p){float f=fract(q/5.2);if(q<0.||!(f>.87&&f<.905||f>.94&&f<.955))return 0.;float b=floor(p.y/46.)+floor(q*11.)*7.;return step(.66,r(b))*(r(b+3.)-.5)*120.;}
`;
const cache = {}, carica = n => cache[n] || (cache[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[n]; no(); }; i.src = DIR + n; }));
const pronte = i => carica(C[i].foglio);

function motore(cv, c, im, ferma) {
  const gl = im && cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!ferma });
  try {
    if (!gl) throw new Error("WebGL non disponibile");
    const pr = gl.createProgram();
    for (const [q, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, TESTA + c.fs]]) { const s = gl.createShader(q); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const tex = (n, w, f) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); for (const [x, y] of [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); };
    let seme = 7; const caso = Uint8Array.from({ length: 4096 }, () => (seme = seme * 16807 % 2147483647) & 255);
    tex(1, gl.REPEAT, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 64, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, caso));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tex(0, gl.CLAMP_TO_EDGE, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im));
    const U = {}; ["I", "R", "t", "q", "L", "unite"].forEach(n => U[n] = gl.getUniformLocation(pr, n)); gl.uniform1i(U.I, 0); gl.uniform1i(U.R, 1); gl.uniform1f(U.unite, +!!cv.closest(".coppia"));
    const misura = () => { const w = Math.round(Math.min(cv.offsetWidth * Math.min(devicePixelRatio || 1, 1.5), 1050)); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 1040 / 840); gl.viewport(0, 0, cv.width, cv.height); } };
    misura();
    return { misura, chiudi() { const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); }, disegna(t, q, l) { gl.uniform1f(U.t, t); gl.uniform1f(U.q, q); gl.uniform2f(U.L, l[0], l[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  } catch (e) { console.warn("Glitched:", e.message); const i = new Image(); i.className = "ripiego"; i.alt = ""; i.src = DIR + `ferma-${c.k}.webp`; cv.replaceWith(i); return null; }
}

async function monta(el, i, ferma, orario) {
  if (Array.isArray(i)) { await Promise.all(i.map(pronte)).catch(() => 0); const o = { t0: performance.now() }; return Promise.all(i.map((n, j) => monta(el.children[j], n, false, o))); }
  const c = C[i], im = await carica(c.foglio).catch(() => null); if (!el.isConnected) return;
  const cv = el.querySelector("canvas"), m = motore(cv, c, im, ferma), dentro = el.querySelector(".in"), calmo = ferma || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const scritte = t => { el.classList.toggle("nome", t >= c.nome); el.classList.toggle("frase", t >= c.frase); };
  if (!m) return scritte(99);
  if (calmo) scritte(99);
  const o = orario || { t0: performance.now() }; let punta = null, ultimo = -99, prima = o.t0, rifai = true; const l = [0, 0];
  const ro = new ResizeObserver(() => { m.misura(); rifai = true; }); if (!ferma) ro.observe(el);
  el.onclick = () => { if (!calmo && performance.now() - o.t0 > c.frase * 1000) { o.t0 = performance.now(); scritte(0); } };
  el.onpointermove = e => { const r = el.getBoundingClientRect(); punta = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; };
  el.onpointerleave = () => { punta = null; };
  const passo = ora => {
    if (!el.isConnected) { ro.disconnect(); m.chiudi(); return; }
    if (!ferma) requestAnimationFrame(passo);
    const t = Math.max(0, (ora - o.t0) / 1000), dt = Math.min((ora - prima) / 1000, .1); prima = ora;
    if (!calmo) {
      const g = punta || [Math.sin(t * .5) * .4, Math.cos(t * .4) * .25], v = 1 - Math.exp(-dt * 6); l[0] += (g[0] - l[0]) * v; l[1] += (g[1] - l[1]) * v;
      if (orario) dentro.style.transform = "none"; else {   // unite restano piatte, così il cavo combacia
      const s = c.scossa ? c.scossa(t) : 0;
      dentro.style.transform = `perspective(1500px) translate(${(Math.sin(t * 71) * s).toFixed(1)}px,${(Math.cos(t * 83) * s).toFixed(1)}px) rotateX(${(-l[1] * 8).toFixed(2)}deg) rotateY(${(l[0] * 11 - s * .6).toFixed(2)}deg)`; }
      scritte(t); c.passo && c.passo(el, t);
    }
    if (!rifai && (calmo || ora - ultimo < (t < c.fine ? 15 : 40))) return;   // 60 disegni al secondo durante la scena, poi 25
    rifai = false; ultimo = ora; calmo ? m.disegna(c.posa, -1, l) : m.disegna(t % 900, t - c.fine, l);
  };
  if (ferma) passo(o.t0); else requestAnimationFrame(passo);
}
return { html, monta, pronte, C };
})();
