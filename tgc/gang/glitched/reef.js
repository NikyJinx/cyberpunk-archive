// Reef, «Fuori scala»: la carta è un equalizzatore. Prova del suono, poi il basso fa saltare le colonne fuori dalla cornice.
// reef.webp: sfondo, figura con il cavo; nell'angolo della figura il viso di Mei, adesivo su una cassa.
GL.C.push({ k: "reef", n: "REEF", d: "«Prova, prova. Si vede?»", foglio: "reef.webp", nome: 3.1, frase: 4.6, fine: 5.4, posa: 8.43,
  scossa: t => t < 2.4 ? 0 : 9 * Math.exp(-(t - 2.4) * 5),
  fs: `
const float BAT=.6,VIA=2.4;
vec4 fig(vec2 m){return m.x<2.||m.x>1085.||m.y<2.||m.y>1446.||m.x<190.&&m.y<190.?vec4(0.):texture2D(I,vec2((m.x+1086.)/2172.,m.y/1448.));}
vec3 fondo(vec2 m){return texture2D(I,vec2(clamp(m.x,2.,1084.)/2172.,clamp(m.y,2.,1446.)/1448.)).rgb;}
void cassa(inout vec2 m,vec2 c,float g,float a){vec2 d=m-c;float l=length(d)/g;if(l<1.)m=c+d*(1.-.16*a*(1.-l*l));}
void main(){
 vec2 p0=v*vec2(840.,1040.)-vec2(120.,60.);float sl=salto(p0);vec2 p=p0+vec2(sl,0.);vec4 o=vec4(0.);
 float k=t-VIA,dopo=step(0.,k),kk=max(k,0.),b=floor(t/BAT),f=fract(t/BAT),col=floor(p.x/40.),ca=r(col+3.),botta=exp(-f*4.5);
 // quanto salta ogni colonna
 float grosso=step(5.5,mod(b-4.,8.))*step(mod(b-4.,8.),6.5)*step(8.,b);
 float su=dopo*(64.*(.25+ca)*exp(-kk*2.1)*abs(cos(kk*7.))+(4.+10.*r(col+b*5.))*botta*(1.-exp(-kk))+grosso*40.*r(col+b)*exp(-f*3.));su=min(su,56.);
 if(p.x<0.||p.x>600.)su=0.;
 vec2 pc=p+vec2(0.,su);float bo=bordo(pc);vec2 m=(pc-vec2(-26.,4.))/.6;
 float liv=k>0.?2.:(b<1.?.07:b<2.?.26:b<3.?.5:.82)*(.65+.5*r(col+b*7.))*(1.-.4*f);
 bool acceso=pc.y>840.*(1.-liv);
 if(dentro(pc)&&bo>B){
  vec2 w=m+L*-8.;float a=botta*dopo;
  cassa(w,vec2(95.,300.),96.,a);cassa(w,vec2(1010.,325.),100.,a);cassa(w,vec2(58.,136.),46.,a);cassa(w,vec2(1030.,130.),44.,a);cassa(w,vec2(45.,905.),110.,a);cassa(w,vec2(1050.,900.),115.,a);
  float fr=1.5+7.*a+20.*exp(-kk*3.)*dopo;vec3 c=vec3(fondo(w+vec2(fr,-fr*.4)).r,fondo(w).g,fondo(w+vec2(-fr*.7,fr*.5)).b);   // colori fuori registro
  float caldo=smoothstep(.2,.6,c.r-c.b),l1=length(w-vec2(550.,170.)),l2=length(w-vec2(0.,625.)),l3=length(w-vec2(1086.,620.)),lo=w.y<420.?l1:w.x<543.?l2:l3;
  if(w.y<1150.)c+=c*caldo*1.1*pow(.5+.5*cos(lo*.034-t*10.472),4.)*dopo;                                   // le onde partono a tempo
  if(w.y>1165.){float g=floor(w.x/54.);c*=.72;c+=c*smoothstep(.35,.7,max(c.r,c.g))*2.2*step(r(g+b*3.+floor(w.y/70.)*9.),.5)*(.35+botta);}   // luci del mixer
  c*=.86+.22*a;
  // adesivo: il viso di Mei su una cassa
  vec2 e=w-vec2(872.,1040.);float s1=sin(.2),c1=cos(.2);e=mat2(c1,-s1,s1,c1)*e;float le=length(e);if(le<60.){c=mix(vec3(1.),texture2D(I,(e/52.*88.+92.+vec2(1086.,0.))/vec2(2172.,1448.)).rgb,step(le,52.));c*=.9+.15*step(e.x+e.y,30.);}
  else c*=1.-.5*smoothstep(72.,60.,length(e-vec2(3.,5.)));
  if(!acceso){vec2 g=mod(pc,vec2(40.,14.));c=vec3(.02,.05,.06)+vec3(.02,.09,.09)*step(3.,g.x)*step(3.,g.y);}
  else if(k<0.){c*=step(3.,mod(pc.x,40.))*.8+.2;if(pc.y<840.*(1.-liv)+9.)c=vec3(1.,0.,.86);}
  if(k>0.)c*=1.-.6*smoothstep(1.5,0.,mod(pc.x,40.))*min(1.,su*.12);
  o=vec4(c,1.);
 }else if(dentro(pc)){vec3 c=scacchi(pc);vec2 q2=floor(pc/12.);float dd=pc.x*.8+pc.y;
  if(dd<430.+r(q2.x+q2.y*31.)*150.&&bo<B*.8)c=mix(vec3(1.,.45,.85),mix(vec3(1.),vec3(.3,.75,1.),smoothstep(230.,480.,dd)),smoothstep(0.,230.,dd));o=vec4(c,1.);
 }else{vec2 e=max(abs(p-S*.5-vec2(0.,10.))-S*.5+12.,0.);o=vec4(0.,0.,0.,.5*smoothstep(48.,0.,length(e)));
  if(k>0.&&pc.y>840.&&p.y<840.&&p.x>0.&&p.x<600.){o=vec4(mix(vec3(1.,0.,.86),vec3(.1,.0,.1),step(7.,mod(pc.y,14.))),1.);}}   // sotto la colonna saltata
 // Reef tiene il tempo con la testa: la mano resta sul cursore
 float imp=impulso(t);vec2 mf=(p+vec2(0.,su*exp(-kk*1.6))-vec2(-26.,4.))/.6+L*6.;float alt=clamp((1160.-mf.y)/1000.,0.,1.),y2=sin(t*5.236)*.5+.5;
 mf.y-=alt*alt*9.*y2*dopo;mf.x-=alt*alt*7.*sin(t*2.618)*dopo;
 vec4 c=fig(mf);
 if(c.a>.01&&(k>0.||acceso&&dentro(p)&&bo>B)){float fy=clamp((mf.y-370.)/480.,0.,1.),xc=705.+18.*fy+122.*fy*fy*fy*fy;   // il cavo scende dalle cuffie, poi va a destra
  float rosso=smoothstep(.25,.45,c.r-c.g)*step(c.g,.5)*(mf.y<850.?step(abs(mf.x-xc),15.)*step(365.,mf.y):step(820.,mf.x)*step(mf.y,985.)*step(780.+(mf.y-850.)*1.,mf.x)*step(mf.x,1000.+max(mf.y-935.,0.)*9.));
  float par=(mf.y-370.)/587.*.7+max(mf.x-850.,0.)/236.*.2;c.rgb+=c.a*rosso*vec3(1.,.75,.3)*exp(-pow((par-imp)*9.,2.))*dopo*1.3;
  if(k<0.)c.rgb*=step(3.,mod(pc.x,40.))*.8+.2;sopra(o,c*(dentro(p)||p.x>599.?1.:smoothstep(60.,20.,-p.y)));}
 if(k>0.&&p.x>=625.){float y=p.y+(L.y*6.)*.6*(1.-unite);vec4 z=vec4(0.);cavo(z,p.x-600.,y,max(p.x-640.,0.)*max(p.x-640.,0.)*.006+sin(t*2.+p.x*.04)*max(p.x-626.,0.)*.05,imp);
  if(unite<.5)z*=step(r(floor(p.x/7.)+floor(p.y/7.)*13.),(716.-p.x)/60.);else z*=step(p.x,682.);sopra(o,z);}
 o.rgb+=o.a*vec3(1.,.9,.4)*exp(-kk*9.)*dopo*.8;
 if(sl!=0.)o.rgb=mix(o.gbr,vec3(1.,0.,.86)*o.a,.3*step(.5,r(floor(p0.y/46.))));
 gl_FragColor=o;
}` });
