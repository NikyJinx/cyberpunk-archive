// Ndo'vai, «Fuori strada»: un deserto vuoto, due fari all'orizzonte, poi l'auto sfonda la cornice.
// ndovai.webp: a sinistra il deserto, a destra l'auto; nell'angolo in alto a sinistra dell'auto c'è il gancio, che dondola.
GL.C.push({ k: "ndovai", n: "NDO'VAI", d: "«Ndo'vai.»", foglio: "ndovai.webp", nome: 3.7, frase: 5.6, fine: 6, posa: 9.1,
  scossa: t => t < 2.6 ? 0 : 13 * Math.exp(-(t - 2.6) * 4.5),
  fs: `
const float URTO=2.6;const vec2 V=vec2(240.,256.);   // punto di fuga, in pixel dell'immagine
vec4 deserto(vec2 m){return texture2D(I,vec2(clamp(m.x,2.,1084.)/2172.,clamp(m.y,2.,1446.)/1448.));}
vec4 foglio(vec2 m){return m.x<1.||m.x>1085.||m.y<1.||m.y>1447.?vec4(0.):texture2D(I,vec2((m.x+1086.)/2172.,m.y/1448.));}
vec4 auto_(vec2 m,float k){
 vec4 c=m.x<152.&&m.y<217.?vec4(0.):foglio(m);
 float a=sin(t*5.3)*.1+sin(t*8.1)*.05+k*.5;vec2 d=m-vec2(285.,985.);d=mat2(cos(a),-sin(a),sin(a),cos(a))*d+vec2(95.,25.);
 if(d.x>1.&&d.x<139.&&d.y>1.&&d.y<209.){vec4 g=foglio(d);c=g+c*(1.-g.a);}
 return c;}
void main(){
 vec2 p0=v*vec2(840.,1040.)-vec2(120.,60.);float sl=salto(p0);vec2 p=p0+vec2(sl,0.);vec4 o=vec4(0.);
 float u=clamp((t-.9)/(URTO-.9),0.,1.),k=t-URTO,dopo=step(0.,k),kk=max(k,0.);
 float s=1./(1.+75.*(1.-u))+.22*sin(min(kk*7.,3.1416))*exp(-kk*2.);       // arriva come una vera auto: piccola a lungo, poi addosso
 float nube=dopo*(exp(-kk*1.05)*1.15);                                      // polvere dell'urto
 vec2 tr=vec2(sin(t*47.),cos(t*39.))*1.3*u+vec2(0.,sin(t*6.1)*2.5+sin(t*9.7)*1.5)*dopo;
 vec2 m=(p-vec2(-20.,20.))/.6446,md=m+L*-9.,mc=V+((p-vec2(-25.,2.))/.69+L*12.+tr-V)/s;   // l'auto è un po' più grande del fondo
 float b=bordo(p),zig=nz(floor(p/vec2(9.,13.))*9.7)*46.;
 bool rotto=k>0.&&dentro(p)&&(p.x>S.x-B-1.&&p.y>360.+zig||p.y>S.y-B-1.&&p.x>330.+zig);   // il pezzo di cornice che salta
 float jag=nz(vec2(p.y*.11,3.))*17.-4.,jag2=nz(vec2(p.x*.11,9.))*17.-4.;
 bool carta=dentro(p)&&(!rotto||p.x<S.x-jag&&p.y<S.y-jag2);
 vec4 au=vec4(0.);
 if(u>0.){if(s<.5){for(int i=0;i<9;i++)au+=auto_(mc+vec2(mod(float(i),3.)-1.,floor(float(i)/3.)-1.)*.45/s,0.);au/=9.;}else au=auto_(mc,nube);
  if(u<1.)au*=mix(1.,smoothstep(0.,160.,min(mc.x,1086.-mc.x))*smoothstep(1400.,1120.,mc.y+nz(mc*.02)*120.),smoothstep(1.,.45,s));}
 float vento=fb(vec2(p.x*.035+t*1.7,p.y*.05-t*.35));
 if(carta){
  vec2 w=md;w.x+=sin(w.y*.16+t*5.)*1.6*smoothstep(330.,250.,w.y)*step(225.,w.y);   // aria calda sull'orizzonte
  vec3 c=deserto(w).rgb;
  float d2=length((md-vec2(236.,155.))/82.);c+=vec3(1.,.5,.15)*.12*exp(-d2*d2*.35);
  float scia=smoothstep(.42,.75,vento)*smoothstep(240.,420.,md.y);c=mix(c,vec3(.97,.75,.5),scia*(.22+.35*u*dopo));
  if(u>0.&&u<1.){vec2 f=(md-V-vec2(330.,420.)*s);c+=vec3(1.,.86,.55)*(exp(-dot(f,f)/(60.+90000.*s*s))*1.1+.5*exp(-abs(f.y)/2.5-abs(f.x)/60.));}   // i fari in lontananza
  if(u>0.&&u<1.){vec2 e=(mc-vec2(560.,980.))/vec2(900.,460.);c=mix(c,vec3(.98,.78,.54),clamp(exp(-dot(e,e))*(.35+1.1*fb(p*.05+vec2(0.,t*2.))),0.,.9));}   // scia di polvere
  if(rotto){float e=min(S.x-jag-p.x,S.y-jag2-p.y);c=mix(vec3(1.,.95,.86),c,smoothstep(1.,4.,e));}
  o=vec4(c,1.);
 }else if(!dentro(p)){vec2 e=max(abs(p-S*.5-vec2(0.,10.))-S*.5+12.,0.);o=vec4(0.,0.,0.,.5*smoothstep(48.,0.,length(e)));}
 // l'auto: prima dell'urto resta nella finestra, dopo esce a destra e in basso
 float libero=b>B?1.:0.;
 if(k>0.){float gr=fb(p*.06+vec2(t*.9,-t*.3));
  float fuori=max(smoothstep(0.,14.,p.x-S.x+B)*smoothstep(350.,400.,p.y),smoothstep(0.,14.,p.y-S.y+B)*smoothstep(300.,390.,p.x+gr*40.));
  float orlo=smoothstep(0.,42.,1086.-mc.x-gr*34.)*smoothstep(0.,230.,1440.-mc.y-gr*150.);
  libero=rotto?1.:dentro(p)?libero:fuori*orlo*smoothstep(0.,40.,(1.-v.x)*840.-gr*26.)*smoothstep(0.,60.,(1.-v.y)*1040.-gr*40.);}
 if(au.a>.01){
  vec2 r1=(mc-vec2(512.,765.))/57.,r2=(mc-vec2(646.,765.))/64.;float fa=smoothstep(1.,.2,length(r1))+smoothstep(1.,.2,length(r2));
  au.rgb+=au.a*vec3(1.,.86,.5)*fa*(.5+.12*sin(t*31.));
  vec2 ru=mc-vec2(690.,700.);float gomma=step(0.,ru.x)*step(0.,ru.y)*smoothstep(1330.,1200.,mc.y)*smoothstep(0.,40.,mc.x-690.-(1300.-mc.y)*.0);
  au.rgb*=1.+gomma*(nz(vec2((mc.x-mc.y*.16)*.035,mc.y*.012-t*9.))-.5)*.5;                      // la ruota gira
  sopra(o,au*libero);
  vec2 al=p-vec2(310.,515.);if(b>B)o.rgb+=vec3(1.,.72,.36)*exp(-dot(al,al)/16000.)*.3*dopo;
 }
 // cornice a scacchi, intera o spezzata
 if(dentro(p)&&b<=B&&!rotto){
  vec3 c=scacchi(p);vec2 ce=floor(p/12.);float dd=p.x*.8+p.y;
  if(dd<430.+r(ce.x+ce.y*31.)*150.&&b<B*.8)c=mix(vec3(1.,.54,.17),mix(vec3(1.,.95,.8),vec3(.07,.64,.63),smoothstep(230.,480.,dd)),smoothstep(0.,230.,dd));
  if(k>0.){float ee=min(abs(p.y-360.-zig)+step(p.x,300.)*99.,abs(p.x-330.-zig)+step(p.y,600.)*99.);c=mix(vec3(1.),c,smoothstep(1.,3.,ee));c*=1.-.45*auto_(mc+vec2(14.,12.),nube).a*step(300.,p.x);}
  o=vec4(c,1.);}
 // sabbia che entra dallo squarcio e si accumula in basso
 if(k>0.){float h=(1.-exp(-kk*.9)),du=820.+10.*sin(p.x*.02+1.)-h*(p.x/600.)*34.+nz(vec2(p.x*.07,1.))*12.+(1.-h)*80.;
  float sa=smoothstep(0.,3.,p.y-du)*smoothstep(-50.,40.,p.x)*smoothstep(690.,600.,p.x+nz(p*.1)*50.)*smoothstep(872.,846.,p.y+nz(vec2(p.x*.06,5.))*22.);
  vec3 sc=mix(vec3(.96,.7,.42),vec3(.74,.43,.22),clamp((p.y-du)/46.,0.,1.))*(.82+.36*nz(p*.9));sopra(o,vec4(sc,1.)*sa);}
 // schegge di cornice rimaste a mezz'aria
 if(k>0.&&(p.x>440.||p.y>640.))for(int i=0;i<11;i++){float n=float(i),a=r(n+1.);
  vec2 c0=i<6?vec2(592.,430.+n*66.):vec2(370.+(n-6.)*50.,832.),di=i<6?vec2(.55+.5*a,(r(n+5.)-.6)*.9):vec2((r(n+5.)-.3)*.9,.5+.45*a);
  vec2 d=p-c0-di*100.*(1.-exp(-kk*3.5))-vec2(0.,sin(t*.9+n*2.)*4.);float w=a*6.+kk*.15*(a-.5)+(a-.5)*9.*(1.-exp(-kk*2.5));d=mat2(cos(w),-sin(w),sin(w),cos(w))*d;
  vec2 mi=vec2(9.+15.*r(n+8.),7.+7.*a);if(abs(d.x)+d.y*.35<mi.x&&-d.x*.8+abs(d.y)<mi.y+5.&&abs(d.y)<mi.y&&abs(d.x)<mi.x)sopra(o,vec4(scacchi(d+90.)*(.85+.3*a),1.));}
 // sassi verso di noi
 if(k>0.)for(int i=0;i<9;i++){float n=float(i)+20.,f=fract(t*(.5+.35*r(n))+r(n+2.)),a=-2.5+r(n+floor(t*(.5+.35*r(n))+r(n+2.)))*2.3;
  vec2 d=p-vec2(470.,800.)-vec2(cos(a)*250.*f,sin(a)*240.*f+170.*f*f);float g=(1.5+6.*f*r(n+4.))*(1.+.2*sin(atan(d.y,d.x)*3.+n));if(dot(d,d)<g*g)sopra(o,vec4(mix(vec3(.45,.24,.13),vec3(.9,.6,.36),step(d.x+d.y,0.)),1.)*smoothstep(1.,.85,f));}
 // polvere davanti: nasconde dove il disegno finisce
 if(k>0.){vec2 e=(p-vec2(672.,800.))/vec2(58.,120.),g=(p-vec2(480.,878.))/vec2(230.,48.);float pf=fb(vec2(p.x*.03-t*.9,p.y*.03+t*.5));
  float de=max(exp(-dot(e,e)),exp(-dot(g,g)));de=smoothstep(.3,.8,de*(.3+pf*1.25));
  if(dentro(p))de=max(de*.55,smoothstep(1.15-nube*.95,1.5-nube*.6,pf+.45));else de=max(de,min(1.,nube*1.3)*smoothstep(.2,.7,pf+.35-length(max(abs(p-S*.5)-S*.5,0.))/120.));
  vec2 ca=min(v,1.-v)*vec2(840.,1040.);de*=smoothstep(0.,46.,min(ca.x,ca.y));
  sopra(o,vec4(mix(vec3(.86,.55,.31),vec3(1.,.82,.58),smoothstep(.25,.75,pf)),1.)*clamp(de,0.,1.)*.94);}
 o.rgb+=o.a*vec3(1.,.9,.7)*exp(-kk*14.)*dopo*.9;
 if(sl!=0.)o.rgb=mix(o.gbr,vec3(1.,0.,.86)*o.a,.3*step(.5,r(floor(p0.y/46.))));
 gl_FragColor=o;
}` });
