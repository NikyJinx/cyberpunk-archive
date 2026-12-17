// Mei, «In diretta»: il video si carica a quadrettoni, parte la diretta e cuori e notifiche escono a valanga dalla cornice.
// mei.webp: sfondo, figura; nell'angolo della figura il viso di Reef, che le scrive nella chat.
GL.C.push({ k: "mei", n: "MEI", d: "«Siamo in diretta? SIAMO IN DIRETTA!»", foglio: "mei.webp", nome: 3, frase: 4.4, fine: 5, posa: 8.6,
  extra: `<span class="g-l"><i></i><span>LIVE</span> <em>48.213</em></span>`,
  passo: (el, t) => { const s = el.querySelector(".g-l"), k = t - 2.4; s.classList.toggle("on", k > 0); const n = k < 0 ? "…" : Math.round(48213 * (1 - Math.exp(-k * .8)) + 37 * k).toLocaleString("it-IT"); s.lastElementChild.textContent !== n && (s.lastElementChild.textContent = n); },
  scossa: t => t < 2.4 ? 0 : 5 * Math.exp(-(t - 2.4) * 6),
  fs: `
const float VIA=2.4;
vec4 fig(vec2 m){return m.x<1.||m.x>1084.||m.y<2.||m.y>1446.||m.x<190.&&m.y<190.?vec4(0.):texture2D(I,vec2((m.x+1086.)/2172.,m.y/1448.));}
vec3 fondo(vec2 m){return texture2D(I,vec2(clamp(m.x,2.,1084.)/2172.,clamp(m.y,2.,1446.)/1448.)).rgb;}
float cuore(vec2 d){d.y=-d.y+.1;float a=dot(d,d)-.6;return a*a*a-d.x*d.x*d.y*d.y*d.y*1.4;}
// adesivo: 0-2 cuore, 3 fumetto, 4 stella
void stick(inout vec4 o,vec2 d,float g,float tipo,float n,float al){
 if(dot(d,d)>g*g*1.7)return;float w=sin(t*2.+n*3.)*.22;d=mat2(cos(w),-sin(w),sin(w),cos(w))*d/g;float i,e;vec3 c;
 if(tipo<2.5){i=step(cuore(d),0.);e=step(cuore(d/1.26),0.);c=tipo<.5?vec3(1.,.22,.56):tipo<1.5?vec3(1.,.36,.3):vec3(1.,.83,.12);c=mix(c,vec3(1.),smoothstep(.2,.1,length((d-vec2(-.36,-.34))*vec2(1.,1.4)))*.85);}
 else if(tipo<3.5){vec2 q=abs(d-vec2(0.,-.1))-vec2(.62,.36);float s=length(max(q,0.))-.2;float co=max(abs(d.x+.35)-(.75-d.y)*.35,max(.3-d.y,d.y-.75));s=min(s,co);i=step(s,0.);e=step(s,.14);c=vec3(.1,.72,.8);float u=min(min(length(d-vec2(-.36,-.1)),length(d-vec2(0.,-.1))),length(d-vec2(.36,-.1)));c=mix(vec3(1.),c,step(.11,u));}
 else{float a=atan(d.y,d.x)+1.57,s=length(d)-mix(.95,.44,abs(mod(a+.6283,1.2566)-.6283)/.6283);i=step(s,0.);e=step(s,.15);c=vec3(.62,.4,1.);}
 sopra(o,vec4(mix(vec3(1.),c*(1.05-.22*d.y),i),1.)*e*al);}
void main(){
 vec2 p0=v*vec2(840.,1040.)-vec2(120.,60.);float sl=salto(p0);vec2 p=p0+vec2(sl,0.);vec4 o=vec4(0.);
 float k=t-VIA,dopo=step(0.,k),kk=max(k,0.),b=bordo(p),imp=impulso(t),arrivo=exp(-pow((imp-1.25)*5.,2.))*dopo;
 vec2 man=vec2(sin(t*.9)*3.+sin(t*2.3)*1.2,cos(t*1.1)*3.);                                       // telefono tenuto a mano
 float ce=t<.55?76.:t<1.05?48.:t<1.5?30.:t<1.9?18.:t<VIA?9.:0.;vec2 pp=ce>0.?(floor(p/ce)+.5)*ce:p;   // quadrettoni del caricamento
 float zo=mix(1.,1.07,smoothstep(0.,.3,k))+.05*sin(min(kk*9.,6.283))*exp(-kk*2.)*dopo+.008*arrivo;
 vec2 m=(pp-vec2(-26.,14.)+man*.6*(1.-unite))/.6,mf=vec2(600.,1448.)+(m+L*9.*(1.-unite)-vec2(600.,1448.))/zo;vec4 c=fig(mf);
 if(dentro(p)&&b>B){
  vec2 w=(m-543.)/1.03+543.+L*-12.;vec3 s=fondo(w);float h=.5+.5*sin(w.x*.007+w.y*.005-t*1.3+L.x*3.);s=mix(s,s.brg,h*.45);                 // riflesso olografico che scorre
  s+=vec3(.5)*pow(max(0.,sin((w.x+w.y*.6)*.004-t*.8)),24.);s*=1.-.35*fig(mf+vec2(-16.,-18.)).a;
  o=vec4(s,1.);sopra(o,c);
  if(k<0.){float l=dot(o.rgb,vec3(.33));o.rgb=mix(o.rgb,vec3(l),.35)*.5;vec2 d=p-vec2(300.,420.);float a=length(d),an=fract(atan(d.y,d.x)/6.283-t*1.1);if(abs(a-44.)<6.)o.rgb=mix(o.rgb,vec3(1.),an);}
 }else if(dentro(p)){vec3 f=scacchi(p);vec2 q2=floor(p/12.);float dd=p.x*.8+p.y;
  if(dd<430.+r(q2.x+q2.y*31.)*150.&&b<B*.8)f=mix(vec3(1.,.85,.1),mix(vec3(1.,.95,.8),vec3(.08,.62,.6),smoothstep(230.,480.,dd)),smoothstep(0.,230.,dd));o=vec4(f,1.);
 }else{vec2 e=max(abs(p-S*.5-vec2(0.,10.))-S*.5+12.,0.);o=vec4(0.,0.,0.,.5*smoothstep(48.,0.,length(e)));}
 if(k>0.){
  float rosso=smoothstep(.3,.5,c.r-c.g)*step(c.g,.62*c.r)*step(mf.x,190.)*step(400.,mf.y)*step(mf.y,990.);
  // la testa esce in alto; a sinistra esce solo il cavo
  if(p.y<=B&&p.x>B&&p.x<S.x-B)sopra(o,c*smoothstep(-56.,-40.,p.y));
  if(p.x<=B&&abs(mf.y-951.+mf.x*.3+mf.x*mf.x*.004)<23.){float z=smoothstep(.12,.3,c.r-c.g)*step(c.g,.75*c.r);sopra(o,c*z);}
  o.rgb+=o.a*rosso*vec3(1.,.75,.3)*exp(-pow((1.05+(mf.x*.0012+(960.-mf.y)*.0007)-imp)*6.,2.))*1.3*step(p.x,160.);
  if(p.x<-49.){vec4 z=vec4(0.);float x=p.x+130.;cavo(z,x,p.y+(man.y*.6+L.y*5.4)*(1.-unite),max(60.-x,0.)*max(60.-x,0.)*.008+sin(t*2.+p.x*.04)*max(70.-x,0.)*.06,imp);
   if(unite<.5)z*=step(r(floor(p.x/7.)+floor(p.y/7.)*13.),(p.x+116.)/50.);else z*=step(24.,x);sopra(o,z);}
  // la valanga in basso, poi quello che sale a destra
  if(p.y>730.)for(int i=0;i<15;i++){float n=float(i),na=n*.13+.2;vec2 q0=vec2(r(n+2.)*640.-20.,846.-r(n+9.)*52.*smoothstep(0.,1.,abs(n-7.)/7.));float ar=clamp((kk-na)*3.,0.,1.);
   stick(o,p-q0-vec2(0.,-(1.-ar)*(1.-ar)*260.+sin(t*5.236+n)*1.5),19.+17.*r(n+5.),mod(n*3.+floor(n/4.),5.),n,step(.01,ar));}
  if(p.x>380.)for(int i=0;i<20;i++){float n=float(i)+30.,vi=.26+.2*r(n),a=kk*vi-r(n+1.)*1.,f=fract(a),g=floor(a);if(a<0.)continue;
   vec2 q0=vec2(548.+r(n+g*3.)*70.+sin(f*7.+n)*26.+f*30.,830.-f*(780.+r(n+4.)*110.));stick(o,p-q0,(12.+19.*r(n+g))*smoothstep(0.,.12,f),mod(n+g,5.),n,smoothstep(1.,.86,f)*smoothstep(718.,690.,p.x));}
  // Reef scrive in chat
  float a=fract(kk/6.-.12),g=smoothstep(0.,.03,a)*smoothstep(.62,.56,a)*step(.7,kk);if(g>0.){vec2 d=p-vec2(84.+sin(t*1.3)*3.,716.-a*70.);float l=length(d);
   if(l<46.*g){vec3 z=texture2D(I,(d/40./g*88.+92.+vec2(1086.,0.))/vec2(2172.,1448.)).rgb;sopra(o,vec4(mix(vec3(1.,.83,.12),z,step(l,40.*g)),1.));}stick(o,d-vec2(34.,28.)*g,17.*g,0.,3.,1.);}
 }
 o.rgb+=o.a*exp(-kk*7.)*dopo*.95;
 if(sl!=0.)o.rgb=mix(o.gbr,vec3(1.,0.,.86)*o.a,.3*step(.5,r(floor(p0.y/46.))));
 gl_FragColor=o;
}` });
