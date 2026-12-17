// Aiken, «Scacco»: buio, si accendono gli occhi, poi posa il pedone. A ogni mossa gli scacchi del glitch si invertono: ormai sono suoi.
// aiken.webp (1632x1900): sfondo, a destra il braccio con il pedone, sotto le pedine sulla scacchiera e quelle in primo piano.
GL.C.push({ k: "aiken", n: "AIKEN", d: "«Non esiste. Quindi costa il doppio.»", foglio: "aiken.webp", nome: 3.3, frase: 4.7, fine: 5.2, posa: 6.1,
  scossa: t => { const k = (t - 2.7) % 6.4; return t < 2.7 ? 0 : (t < 5 ? 5 : 1.6) * Math.exp(-k * 7); },
  fs: `
const float MOSSA=2.7,GIRO=6.4;const vec2 TOC=vec2(272.,778.);   // dove il pedone tocca, sulla carta
vec4 pezzo(vec2 m,vec4 z,vec2 in_){return m.x<z.x+1.||m.x>z.z-1.||m.y<z.y+1.||m.y>z.w-1.?vec4(0.):texture2D(I,(m-z.xy+in_)/vec2(1632.,1900.));}
vec4 braccio(vec2 m,float s,float a){vec2 d=(m-vec2(300.,440.))/s;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;return pezzo(d+vec2(300.,440.),vec4(30.,350.,570.,1150.),vec2(1090.,0.));}
float filo(vec2 m,float x,float q,float f){float d=abs(m.x-x);float c=fract(t*.31+f)*1.7-.2,y=(m.y-q)/(1200.-q);return exp(-d*d/5.)*(.12+1.5*exp(-pow((y-c)*9.,2.)))+exp(-d*d/90.)*.5*exp(-pow((y-c)*12.,2.));}
float tra(float y,vec2 a,vec2 b){return mix(a.x,b.x,clamp((y-a.y)/(b.y-a.y),0.,1.));}
void main(){
 vec2 p0=v*vec2(840.,1040.)-vec2(120.,60.);float sl=salto(p0);vec2 p=p0+vec2(sl,0.);vec4 o=vec4(0.);
 float k=t-MOSSA,dopo=step(0.,k),n=k<0.?-1.:floor(k/GIRO),kk=k<0.?99.:mod(k,GIRO);
 float giu=k<0.?smoothstep(2.05,MOSSA,t):max(1.-smoothstep(.3,1.3,kk),smoothstep(5.7,GIRO,kk));giu*=giu;
 float luce=smoothstep(1.3,2.6,t),occhi=smoothstep(.7,.95,t)*(1.-.8*step(.98,t)*step(t,1.06)),oro=k<0.?0.:n>0.?1.:clamp(kk*1.4,0.,1.);
 vec2 m=(p-vec2(-30.,10.))/.62,mf=m+L*-7.,mm=m+L*3.,mv=m+L*15.;float b=bordo(p);
 float da=length((p-TOC)*vec2(1.,1.5)),raggio=kk*760.,onda=exp(-pow((da-raggio)/34.,2.))*exp(-kk*1.5);   // cerchio che parte dal pedone
 float giro=k<0.?0.:n+step(da,raggio);
 // fin dove arriva il disegno: in basso la scacchiera scivola fuori, una casella alla volta
 vec2 ce=floor(p/18.);float esce=smoothstep(0.,1.2,k),can=p.y-820.;
 bool fuori=k>0.&&p.y>764.&&p.y<902.&&m.x>2.&&m.x<1084.&&(dentro(p)?p.y>820.||p.y>764.+r(ce.x*3.+ce.y)*70.:true)
  &&r(ce.x+ce.y*17.)>max(max(can/92.,0.),max(-p.x,p.x-600.)/52.)+(1.-esce)*1.2-.12;
 bool carta=dentro(p)&&b>B||fuori;
 if(!dentro(p)){vec2 e=max(abs(p-S*.5-vec2(0.,10.))-S*.5+12.,0.);o=vec4(0.,0.,0.,.5*smoothstep(48.,0.,length(e)));}
 if(carta){
  vec2 w=clamp(mix(mf,m,smoothstep(1180.,1230.,m.y)),vec2(2.),vec2(1084.,1446.));vec3 c=texture2D(I,w/vec2(1632.,1900.)).rgb;
  float lu=dot(c,vec3(.33)),tav=smoothstep(1206.,1216.,w.y)*(1.-step(w.x,250.-(w.y-1212.)*.9)*step(w.y,1240.));
  vec3 gli=mix(vec3(.03,0.,.04),vec3(1.,0.,.86),smoothstep(.1,.24,lu))*(.55+.9*lu);             // prima della mossa è ancora la scacchiera del glitch
  float suo=k<0.?0.:n>0.?1.:smoothstep(0.,40.,raggio-da);
  vec3 sc=c*(.03+.97*luce);sc+=c*vec3(1.,.55,.2)*exp(-pow((m.x-640.)/330.,2.)-pow((m.y-330.)/330.,2.))*luce*.35;
  c=mix(sc,mix(gli*(.55+.45*luce),c*(1.25+smoothstep(1300.,1440.,w.y)*.9),suo),tav);
  c+=vec3(1.,0.,.86)*onda*(tav*.9+.22);c+=vec3(1.,.8,.4)*onda*tav*.4;
  // occhi
  vec2 e1=mf-vec2(641.,214.),e2=mf-vec2(706.,268.);float bat=.75+.25*sin(t*1.7);
  c+=vec3(1.,.08,.12)*occhi*(exp(-dot(e1,e1)/150.)*1.1+exp(-dot(e2,e2)/90.)+(exp(-dot(e1,e1)/2600.)+exp(-dot(e2,e2)/1800.))*.28*bat)*mix(1.25,.34,luce);
  // città e monete
  float cit=step(m.y,960.)*(step(m.x,150.)+step(1040.,m.x));c+=c*cit*luce*step(.22,lu)*(.6+.6*sin(t*1.6+floor(m.x/17.)*2.+floor(m.y/21.)*3.1));
  float mon=step(990.,m.y)*step(m.y,1240.)*(step(m.x,235.)+step(900.,m.x));c+=c*mon*luce*1.8*exp(-pow(fract(t*.16+m.x*.0011-m.y*.0012)*7.-3.5,2.)*3.);
  // fili: la luce scende dalle dita alle pedine
  if(k>.5&&m.y>540.&&m.y<1215.&&m.x>585.){float y=mf.y,f=smoothstep(.5,1.4,k+n*9.);
   float x1=y<800.?tra(y,vec2(819.,600.),vec2(795.,800.)):y<950.?tra(y,vec2(795.,800.),vec2(755.,950.)):y<1040.?tra(y,vec2(755.,950.),vec2(715.,1040.)):y<1130.?tra(y,vec2(715.,1040.),vec2(648.,1130.)):tra(y,vec2(648.,1130.),vec2(592.,1210.));
   float x2=y<815.?tra(y,vec2(835.,575.),vec2(811.,815.)):y<1030.?tra(y,vec2(811.,815.),vec2(778.,1030.)):tra(y,vec2(778.,1030.),vec2(756.,1155.));
   float x3=tra(y,vec2(872.,560.),vec2(860.,1135.));
   float x4=y<820.?tra(y,vec2(875.,560.),vec2(905.,820.)):y<1080.?tra(y,vec2(905.,820.),vec2(960.,1080.)):tra(y,vec2(960.,1080.),vec2(1002.,1215.));
   c+=vec3(1.,.72,.28)*f*(filo(mf,x1,560.,0.)+filo(mf,x2,560.,.27)+filo(mf,x3,560.,.55)*step(y,1136.)+filo(mf,x4,560.,.8));}
  // ombra del braccio e del pedone
  c*=1.-.55*braccio(m+vec2(-26.-20.*(1.-giu),-34.*(1.-giu)-12.-46.*giu),1.+.1*giu,-.02*giu).a*luce;
  o=vec4(c,1.);
 }else if(dentro(p)){   // cornice
  vec2 c0=floor(p/18.);vec3 c=mod(c0.x+c0.y+giro,2.)<.5?vec3(1.,0.,.86):vec3(.03,0.,.04);
  vec2 q2=floor(p/12.);float dd=p.x*.8+p.y;if(dd<430.+r(q2.x+q2.y*31.)*150.&&b<B*.8)c=mix(vec3(1.,.8,.35),mix(vec3(1.,.96,.82),vec3(.75,.04,.16),smoothstep(230.,480.,dd)),smoothstep(0.,230.,dd));
  c=mix(c,vec3(1.,.78,.3),onda);c*=1.-.5*braccio(m+vec2(-12.,-16.-46.*giu),1.+.1*giu,-.02*giu).a*luce;o=vec4(c,1.);}
 // pedine sulla scacchiera: sobbalzano quando arriva il cerchio
 if(m.y>1080.&&m.y<1320.&&(b>B||fuori)){float cx=m.x<250.?207.:m.x<430.?304.:m.x<620.?568.:m.x<716.?672.:m.x<812.?762.:860.;
  float dp=length((vec2(cx,1285.)*.62+vec2(-30.,10.)-TOC)*vec2(1.,1.5))/760.,h=max(0.,kk-dp);
  vec2 d=mm-vec2(cx,1290.);float a=sin(h*13.)*.1*exp(-h*3.)*dopo+sin(t*1.1+cx)*.012;d.y+=abs(sin(min(h*7.,6.283)))*11.*exp(-h*2.5)*dopo;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
  vec4 c=pezzo(d+vec2(cx,1290.),vec4(0.,1125.,1086.,1315.),vec2(0.,1448.));c.rgb*=.25+.9*luce;c.rgb+=c.a*vec3(1.,0.,.8)*onda*.35;sopra(o,c);}
 // il braccio esce dalla carta
 float s=mix(.72,1.,smoothstep(1.9,MOSSA,t))+.1*giu+sin(t*1.3)*.004;vec4 br=braccio(m+L*13.-vec2(0.,46.*giu),s,-.02*giu+sin(t*.9)*.004);
 if(br.a>.01&&t>1.2){br.rgb*=.02+1.05*luce;br.rgb+=br.rgb*vec3(1.,.2,.7)*onda*1.5;sopra(o,br*(dentro(p)&&b>B?1.:smoothstep(2.,2.5,t)));}
 // pedine davanti
 if(m.y>1170.){vec4 c=pezzo(mv,vec4(0.,1190.,1086.,1448.),vec2(0.,1640.));c.rgb*=.3+.8*luce;c.rgb=mix(c.rgb,c.a*vec3(1.,0.,.8),onda*.4);if(b>B&&dentro(p)||fuori)sopra(o,c);}
 o.rgb+=o.a*vec3(1.,.8,.5)*exp(-kk*12.)*exp(-da*da/26000.)*dopo;
 if(sl!=0.)o.rgb=mix(o.gbr,vec3(1.,0.,.86)*o.a,.3*step(.5,r(floor(p0.y/46.))));
 gl_FragColor=o;
}` });
