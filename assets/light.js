/* The room and its light. One small WebGL2 program, no libraries.
   Light(canvas,{mode:'sanctuary'|'alcove',glass:'main'|name}) -> {draw(t,progress,px), resize(), free()} */
(function(){
const V=(a,b,c)=>[a,b,c],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function persp(f,as,n,fr,ox,oy){const t=1/Math.tan(f/2);return new Float32Array([t/as,0,0,0,0,t,0,0,ox,oy,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0])}
function look(e,c){const z=nrm(sub(e,c)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return{m:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]),x,y,z}}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;

const COMMON=`#version 300 es
precision highp float; precision highp int;
uniform sampler2D uGlass,uSdf; uniform vec4 uWin; /* centre x, bottom y of drawing, metres per unit, unused */ uniform vec2 uDraw; /* drawing size in units */
uniform vec3 uSun,uSunCol,uAvg,uAmb; uniform float uTime,uGain,uCan; uniform vec3 uSky; /* uCan: how many candles burn, 0 to 1 */
vec2 winUV(vec2 p){ return vec2((p.x-uWin.x)/(uDraw.x*uWin.z)+.5, 1.-(p.y-uWin.y)/(uDraw.y*uWin.z)); }
float inside(vec2 u){ vec2 a=step(vec2(0.),u)*step(u,vec2(1.)); return a.x*a.y; }
vec3 glassAt(vec2 u,float lod){ vec3 c=textureLod(uGlass,clamp(u,0.,1.),lod).rgb*inside(u); return pow(c,vec3(2.05))*vec3(1.05,.88,.86); }
vec3 through(vec3 P,float soft){ float t=P.z/max(-uSun.z,.001); vec2 h=P.xy+uSun.xy*t; float lod=clamp(log2(1.+t*soft),0.,5.); return glassAt(winUV(h),lod); }
vec3 through5(vec3 P,float soft){ float t=P.z/max(-uSun.z,.001); vec2 u=winUV(P.xy+uSun.xy*t); float l=clamp(log2(1.+t*soft),0.,5.); float r=exp2(l)*.7/1024.; vec2 k=vec2(r,r*uDraw.x/uDraw.y); float m=max(0.,l-.6);
 return (glassAt(u,m)*2.+glassAt(u+k*vec2(1,.4),m)+glassAt(u+k*vec2(-.4,1),m)+glassAt(u+k*vec2(-1,-.4),m)+glassAt(u+k*vec2(.4,-1),m))/6.; }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec3 tone(vec3 c){ c*=uGain; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
const VS=`${COMMON}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aM; uniform mat4 uVP; out vec3 P; out vec3 N; uniform float uLow; flat out float M;
void main(){ P=aP; if(aM>9.5) P.y-=uLow; N=aN; M=aM; gl_Position=uVP*vec4(P,1.); }`;
const FS=`${COMMON}
in vec3 P; in vec3 N; flat in float M; out vec4 O; uniform vec3 uEye; uniform float uAlcove,uW,uLen,uWhite; uniform vec2 uArch; uniform sampler2D uMedT; uniform vec4 uMed; /* the middle of the window, finer: left, top, width, height */
float lancetD(vec2 p,float w,float sp,float ap){ float h=ap-sp,R=(w*w+h*h)/(2.*w); vec2 q=vec2(abs(p.x),p.y-sp); return q.y<0.? w-q.x : R-length(q-vec2(w-R,0.)); }
float panel(vec2 p,vec2 c,vec2 half_,out vec2 g){ vec2 d=abs(p-c)-half_; float s=max(d.x,d.y); g=d.x>d.y?vec2(sign(p.x-c.x),0.):vec2(0.,sign(p.y-c.y)); return s; }
float ridge(float d,float w){ return smoothstep(-w,0.,d)-smoothstep(0.,w,d); }
/* candle light, as glowing lines: along both rails, then down the aisle as far as the candles have been lit */
float seg(vec3 P,vec3 n,vec3 a,vec3 b,float k){ vec3 ab=b-a; vec3 q=a+ab*clamp(dot(P-a,ab)/dot(ab,ab),0.,1.); vec3 d=q-P; float r2=dot(d,d); return (max(dot(n,d/sqrt(r2+1e-4)),0.)*.7+.3)/(r2+k); }
vec3 candles(vec3 P,vec3 n){ float a=smoothstep(0.,.34,uCan),b=smoothstep(.28,.5,uCan),z=mix(6.6,19.,clamp((uCan-.3)/.7,0.,1.)); float s=a*(P.y<1.3?(P.z<2.3?.25:P.z<2.5?.55:1.):1.)*1.25*(seg(P,n,vec3(-4.4,1.72,2.25),vec3(-1.9,1.72,2.25),1.6)+seg(P,n,vec3(1.9,1.72,2.25),vec3(4.4,1.72,2.25),1.6))
 +b*.8*(seg(P,n,vec3(-1.,1.36,5.6),vec3(-1.,1.36,z),.9)+seg(P,n,vec3(1.,1.36,5.6),vec3(1.,1.36,z),.9)); return vec3(1.,.50,.19)*s*(.955+.03*sin(uTime*6.3+P.x)+.018*sin(uTime*10.7+P.z*1.3)); }
void main(){
 vec3 n=normalize(N),v=normalize(uEye-P),alb=vec3(.86,.865,.86); float gl=0.,ao=1.,rough=.5; int m=int(M+.5); vec3 em=vec3(0.);
 if(m==0||m==4){ /* painted wall with wainscot */
   float s=m==4?P.x:P.z; float y=P.y; alb=vec3(.88,.885,.88);
   if(y<1.86&&uAlcove<.5){ vec2 c=vec2((floor(s/1.12)+.5)*1.12,.98),g; float d=panel(vec2(s,y),c,vec2(.42,.56),g); float r=smoothstep(-.05,-.028,d)*(1.-smoothstep(-.012,.0,d)); float e=(smoothstep(-.055,-.04,d)-smoothstep(-.04,-.025,d))-(smoothstep(-.02,-.008,d)-smoothstep(-.008,.004,d));
     vec3 t=m==4?vec3(g.x,g.y,0.):vec3(0.,g.y,g.x); n=normalize(n+t*e*.7); ao*=1.-.22*r; }
   if(uAlcove<.5){ float d=abs(y-1.9); ao*=1.-.35*smoothstep(.06,.0,abs(y-1.83)); if(d<.05) n=normalize(n+vec3(0.,(y-1.9)*14.,0.)); if(y<.24){ ao*=.94; } ao*=1.-.4*smoothstep(.03,0.,abs(y-.24)); }
 }
 if(m==4){
   float sc=uWin.z; vec2 u=winUV(P.xy); float s=inside(u)>.5?textureLod(uSdf,u,0.).r:0.; float px=(s-.5)*48.*sc; /* metres, + inside */
   if(uArch.x>0.){ vec2 q=vec2(P.x-uWin.x,P.y); float A=lancetD(q,uArch.x,uWin.y+(uDraw.y-900.)*sc,uWin.y+(uDraw.y-8.)*sc); if(q.y<uWin.y+.08) A=min(A,q.y-uWin.y-.0); 
     vec2 e=vec2(.02,0.); vec2 gA=vec2(lancetD(q+e.xy,uArch.x,uWin.y+(uDraw.y-900.)*sc,uWin.y+(uDraw.y-8.)*sc)-lancetD(q-e.xy,uArch.x,uWin.y+(uDraw.y-900.)*sc,uWin.y+(uDraw.y-8.)*sc),lancetD(q+e.yx,uArch.x,uWin.y+(uDraw.y-900.)*sc,uWin.y+(uDraw.y-8.)*sc)-lancetD(q-e.yx,uArch.x,uWin.y+(uDraw.y-900.)*sc,uWin.y+(uDraw.y-8.)*sc)); gA=normalize(gA+1e-5);
     float b=ridge(A+.02,.03)-ridge(A-.06,.035)*.9+ridge(A+.11,.025)*.7; if(q.y>uWin.y-.02) n=normalize(n+vec3(gA,0.)*b*.9); ao*=1.-.18*ridge(A-.07,.03); 
     if(abs(q.y-uWin.y+.04)<.05&&abs(q.x)<uArch.x+.18){ n=normalize(n+vec3(0.,(q.y-uWin.y+.04)*16.,0.)); }
   }
   float tx=1./512.; vec2 gs=vec2(textureLod(uSdf,u+vec2(tx,0.),0.).r-textureLod(uSdf,u-vec2(tx,0.),0.).r,-(textureLod(uSdf,u+vec2(0.,tx*.6),0.).r-textureLod(uSdf,u-vec2(0.,tx*.6),0.).r)); gs=normalize(gs+1e-6);
   if(inside(u)>.5&&s>.02&&px<0.){ float b=ridge(px+.03,.022); n=normalize(n+vec3(gs,0.)*b*1.1); b=ridge(px+.085,.018); n=normalize(n-vec3(gs,0.)*b*.7); ao*=1.-.16*ridge(px+.06,.03); }
   if(px>-.004&&inside(u)>.5){ /* look into the opening */
     float dep=.20; vec3 rd=-v; float t=dep/max(-rd.z,.05); vec3 Q=P+rd*t; vec2 u2=winUV(Q.xy); float s2=inside(u2)>.5?textureLod(uSdf,u2,0.).r:0.; float edge=smoothstep(-.006,.004,px);
     vec3 col; float ff=length(vec2(dFdx(u2.x),dFdy(u2.x)))*1024.; vec3 raw=texture(uGlass,u2).rgb; if(uMed.z>0.){ vec2 k=(u2-uMed.xy)/uMed.zw,f=smoothstep(vec2(0.),vec2(.03),k)*smoothstep(vec2(1.),vec2(.97),k); raw=mix(raw,textureLod(uMedT,k,0.).rgb,f.x*f.y*smoothstep(.95,.5,ff)); } vec3 g=pow(raw,vec3(2.25)); g=mix(vec3(dot(g,vec3(.3,.55,.15))),g,1.18);
     float look=max(dot(rd,uSun),0.); float back=.92+.35*vn(Q.xy*1.7+uTime*.02)+1.5*pow(look,18.)+6.*pow(look,240.);
     g*=vec3(1.04,.84,.82); col=max(g,0.)*back*uSunCol*mix(.82,.56,uAlcove)*(1.+uWhite*9.)+max(g,0.)*vec3(1.,.66,.42)*uCan*(.36+.22*vn(Q.xy*1.3+uTime*.11));
     if(s2<.5){ float w=clamp((.5-s2)*3.,0.,1.); float f=smoothstep(0.,.5,.5-s2+.02); vec3 side=uAmb*.7+uAvg*uSunCol*.55+glassAt(u2+gs*vec2(1,-1)*.03,3.)*uSunCol*1.3; side*=.55+.45*smoothstep(dep,0.,dep*(s2/.5)); col=mix(col,alb*side,smoothstep(.5,.485,s2)); }
     if(uAlcove>.5&&s2>=.485){ /* in the rooms the glass keeps its own colors: the hour tints it, but never burns it out */
       vec3 hue=mix(uSunCol/max(uSunCol.r,max(uSunCol.g,uSunCol.b)),vec3(1.),.5); vec3 c=pow(max(g,0.)/vec3(1.04,.84,.82)*hue*vec3(1.,.97,.95)*mix(.74,1.02,clamp(uAmb.r*2.2,0.,1.))*(.90+.20*vn(Q.xy*1.7+uTime*.02)),vec3(1./2.2)); c=mix(c,vec3(1.,.98,.92),clamp(.25*pow(look,18.)+.6*pow(look,240.),0.,.7)); O=vec4(mix(tone(alb*(uAmb*.8+uAvg*.2)),c,edge),1.); return; }
     O=vec4(tone(mix(alb*(uAmb*.8+uAvg*.2),col,edge)),1.); return; }
 }
 if(m==1){ float a=vn(vec2(P.x*1.3,P.y*26.+P.z*22.))*.6+vn(vec2(P.x*3.1,P.y*70.+P.z*70.))*.4; alb=mix(vec3(.17,.045,.018),vec3(.42,.14,.055),a*a*1.3); gl=.5; ao*=smoothstep(-.25,.75,P.y); }
 if(m==2){ float bd=floor(P.x/.13); float yy=P.z*.5+h21(vec2(bd,3.))*7.; float bz=floor(yy/1.1); float a=vn(vec2(P.x*34.,P.z*1.6+bd*7.))*.55+h21(vec2(bd,bz))*.45; alb=mix(vec3(.36,.215,.12),vec3(.60,.41,.25),a); float gx=abs(fract(P.x/.13)-.5); alb*=1.-.5*smoothstep(.47,.5,gx); if(uAlcove>.5) alb*=.72; gl=.9; 
   if(uAlcove<.5){ float in_=smoothstep(.95,1.5,abs(P.x))*smoothstep(4.9,5.4,P.z); ao*=1.-.72*in_; } ao*=mix(.45,1.,smoothstep(0.,1.1,uW-abs(P.x)))*mix(.5,1.,smoothstep(0.,1.3,P.z)); }
 if(m==3){ alb=vec3(.27,.028,.026)*(.8+.4*vn(P.xz*60.)); ao*=.9; }
 if(m==5){ alb=vec3(.80,.81,.80); float bd=abs(fract(P.z/3.4)-.5); ao*=1.-.10*smoothstep(.47,.5,bd); ao*=.82; }
 if(m==6) alb=vec3(.88,.885,.88);
 if(m==7){ float a=vn(vec2(P.x*18.+P.z*9.,P.y*2.))*.7+vn(vec2(P.x*60.,P.y*5.))*.3; if(P.y>3.35&&P.y<3.62) a=vn(vec2(P.x*2.,P.y*20.)); alb=mix(vec3(.10,.055,.035),vec3(.27,.155,.095),a); }
 if(m==8){ alb=vec3(.02); gl=.35; }
 if(m==9){ /* plain side windows */ alb=vec3(.9); vec2 q=vec2(P.z,P.y); vec2 k=vec2(q.x+q.y,q.x-q.y)*2.6; float ld=min(abs(fract(k.x)-.5),abs(fract(k.y)-.5)); em=vec3(.80,.90,1.)*(1.1+.25*vn(q*3.))*mix(.25,1.,smoothstep(.0,.05,ld)); O=vec4(tone(em*uSky*(uCan>0.?mix(1.,mix(1.5,.55,smoothstep(2.3,4.7,P.y)),uCan):1.)),1.); return; }
 if(m==10){ alb=vec3(.90,.85,.74); em=vec3(1.,.55,.24)*uCan*.5; }
 /* corners */
 if(uAlcove<.5){ if(m==4||m==5) ao*=mix(.62,1.,smoothstep(0.,1.5,uW-abs(P.x))); if(m==0||m==5) ao*=mix(.72,1.,smoothstep(0.,1.6,P.z)); if(m==0||m==4) ao*=mix(.72,1.,smoothstep(-.2,1.1,P.y)); }
 else { if(m==4) ao*=mix(.55,1.,smoothstep(0.,1.1,P.y)); }
 vec3 wc=vec3(uWin.x,uWin.y+uDraw.y*uWin.z*.5,0.),d=wc-P; float d2=dot(d,d); vec3 l=d/sqrt(d2); float ar=uDraw.x*uDraw.y*uWin.z*uWin.z*.55;
 float ff=ar*max(dot(n,l)*.75+.25,0.)*max(l.z*-1.*.8+.2,0.)/(d2*2.2+ar*.6);
 float fz=smoothstep(-.1,1.,n.y)*.5; vec3 amb=uAmb*(.84+.16*n.y+.10*n.x*sign(-P.x));
 vec3 E=amb*ao+uAvg*uSunCol*ff*1.5*ao;
 float nl=max(dot(n,uSun),0.); vec3 sunl=vec3(0.); if(nl>0.&&P.z>.02) sunl=through5(P+n*.002,2.1)*uSunCol*nl*(m==5?0.:1.);
 E+=sunl*mix(1.,.6+.4*ao,.5)*mix(4.3,4.2,uAlcove);
 /* light bounced back up from the bright patch */
 if(P.y<9.) { float z=clamp(P.z,3.,13.); vec3 b=textureLod(uGlass,vec2(.5,.62),7.).rgb; float r=length(vec2(P.x*.8,P.y+.4)); E+=b*b*uSunCol*.30*max(.40-n.y*.6,0.)/(1.+r*r*.35)*smoothstep(1.5,4.,P.z)*(1.-smoothstep(12.,17.,P.z)); }
 if(uCan>0.) E+=candles(P,n)*ao*(m==2?.5:1.);
 vec3 col=alb*E+em;
 if(gl>0.){ vec3 r=reflect(-v,n); float fr=.04+.55*pow(1.-max(dot(n,v),0.),4.); if(r.z<-.02){ float t=P.z/-r.z; vec2 h=P.xy+r.xy*t; if(m==2&&uAlcove<.5&&P.z<20.&&abs(P.x)>1.25) fr*=.25; float wob=(vn(P.xz*vec2(9.,2.))-.5)*.05*t*.3; vec3 w=textureLod(uGlass,clamp(winUV(h+vec2(wob,0.)),0.,1.),m==2?mix(4.3,3.6,uAlcove):4.6).rgb*inside(winUV(h)); col+=(w*w*(uSunCol*1.6+vec3(1.,.66,.42)*uCan*.5)+uAmb*.35)*fr*gl; } 
   vec3 hv=normalize(uSun+v); col+=sunl*pow(max(dot(n,hv),0.),70.)*2.4*gl; }
 col+=uWhite*uWhite*3.*vec3(1.,.98,.94);
 O=vec4(tone(col),1.);
}`;
const FVS=`#version 300 es
out vec2 q; void main(){ q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(q,0.,1.); }`;
const RAY=`${COMMON}
in vec2 q; out vec4 O; uniform vec3 uEye,uX,uY,uZ; uniform vec4 uFov; uniform float uW,uLen,uShaft,uAlcove;
void main(){ vec3 rd=normalize(uX*(q.x+uFov.z)*uFov.x+uY*(q.y+uFov.w)*uFov.y-uZ);
 vec3 inv=1./(rd+vec3(1e-5)); vec3 a=(vec3(-uW,0.,0.)-uEye)*inv,b=(vec3(uW,9.6,uLen)-uEye)*inv; vec3 mx=max(a,b); float t1=min(min(mx.x,mx.y),mx.z); 
 if(uAlcove<.5&&rd.y<0.&&abs(uEye.x+rd.x*(.8-uEye.y)/rd.y)>1.1) t1=min(t1,(.8-uEye.y)/rd.y);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(uAlcove>.5){ vec2 f=mod(floor(gl_FragCoord.xy),2.); j=(mod(2.*f.x+3.*f.y,4.)+.5)*.25; } /* in the rooms four neighbours share the steps, and CMP takes the mean of exactly those four: no pattern is left on a smooth wall */
 int S=uAlcove>.5?32:20; float dt=t1/float(S); vec3 s=vec3(0.);
 for(int i=0;i<S;i++){ vec3 p=uEye+rd*(float(i)+j)*dt; float dens=.75+.5*vn(p.xz*.9+vec2(uTime*.05,p.y*.8-uTime*.03)); s+=through(p,7.)*dens; }
 float c=dot(rd,uSun); float ph=.35+1.6*pow(max(c,0.),5.); vec3 r=s*dt*uSunCol*ph*uShaft; O=vec4(1.-exp(-r*1.4),1.); }`;
const CMP=`#version 300 es
precision highp float; in vec2 q; out vec4 O; uniform sampler2D uT; uniform float uWhite,uMid; uniform vec2 uPx;
void main(){ vec2 u=q*.5+.5; vec3 c=texture(uT,u).rgb*uMid+(texture(uT,u+uPx).rgb+texture(uT,u-uPx).rgb+texture(uT,u+uPx*vec2(1,-1)).rgb+texture(uT,u-uPx*vec2(1,-1)).rgb)*(.25-uMid*.25); O=vec4(c*.62+uWhite,1.); }`;
const DVS=`${COMMON}
layout(location=0) in vec4 aP; uniform mat4 uVP; uniform float uPt; out vec3 vC; out float vA;
void main(){ vec3 p=aP.xyz; p.x+=.35*sin(uTime*.07+aP.w*40.); p.y=mod(p.y+uTime*(.012+.02*aP.w),6.)+.2; p.z+=.3*sin(uTime*.05+aP.w*70.); vec3 c=through(p,4.); vC=c*uSunCol*1.6; vA=.6+.4*sin(uTime*(.4+aP.w)+aP.w*90.); gl_Position=uVP*vec4(p,1.); gl_PointSize=clamp(uPt*(.6+aP.w)/gl_Position.w,1.,uPt*.5); }`;
const DFS=`#version 300 es
precision highp float; in vec3 vC; in float vA; out vec4 O; void main(){ float d=length(gl_PointCoord-.5); O=vec4(vC*vA*smoothstep(.5,.1,d),1.); }`;
/* candle flames, and the same flames upside down in the varnished floor */
const KVS=`#version 300 es
layout(location=0) in vec4 aP; uniform mat4 uVP; uniform float uPt,uTime,uCan,uRef; out float vF,vOn,vB;
void main(){ vec3 p=aP.xyz; float on=clamp((uCan-aP.w)/.05,0.,1.); vB=1.+1.3*on*(1.-smoothstep(.0,.16,uCan-aP.w-.05)); p.x+=.004*sin(uTime*3.1+aP.w*60.); if(uRef>.5) p.y=-p.y; gl_Position=uVP*vec4(p,1.); gl_PointSize=min(uPt*mix(1.,1.5,uRef)/gl_Position.w,260.);
 vF=.90+.06*sin(uTime*(5.+aP.w*4.)+aP.w*50.)+.04*sin(uTime*(11.+aP.w*5.)+aP.w*90.); vOn=on; }`;
const KFS=`#version 300 es
precision highp float; in float vF,vOn,vB; uniform float uRef; out vec4 O; void main(){ if(vOn<=0.) discard; vec2 p=(gl_PointCoord-.5)*2.; float d=length(p);
 if(uRef>.5){ float s=exp(-p.x*p.x*90.)*pow(max(0.,1.-abs(p.y)),1.6); O=vec4(vec3(1.,.56,.22)*s*.62*vF*vOn,1.); return; }
 float halo=pow(max(0.,1.-d),3.)*.34*vF*vB; float h=.17*vF*(.35+.65*vOn); vec2 f=vec2(p.x/.056,(p.y+.02-(.17-h)*.9)/h); f.x*=1.+max(0.,-f.y)*.9; float l=length(f),fl=smoothstep(1.,.35,l); vec3 c=mix(vec3(1.,.50,.14),vec3(1.,.90,.64),smoothstep(.95,.25,l)); c=mix(c,vec3(.45,.5,.9),smoothstep(.55,1.,f.y)*.5);
 O=vec4((vec3(1.,.52,.18)*halo+c*fl*1.15)*vOn,1.); }`;
/* the church's own cross, piece by piece */
const LVS=`#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aCol; layout(location=4) in float aE;
uniform mat4 uVP; uniform float uT,uTime,uShadow; uniform vec2 uOff,uSpread,uTilt; out vec3 P,N,C; out float E;
mat3 rot(vec3 a,float t){ float c=cos(t),s=sin(t),k=1.-c; return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k); }
void main(){ float s=aC.z; float t=clamp((uT-s*.35)/.65,0.,1.); float e=1.-pow(1.-t,3.); float k=1.-e;
 vec3 ax=normalize(vec3(sin(s*91.),cos(s*57.),sin(s*33.)+.2)); float an=k*(5.+4.*s)+k*sin(uTime*.5+s*30.)*.4; mat3 R=rot(ax,an);
 vec2 dir=vec2(cos(s*177.),sin(s*177.)); vec3 c=vec3(aC.xy,0.)*(1.+k*1.3)+vec3(dir*uSpread*k*(.35+.8*fract(s*13.)),k*(1.2+2.6*fract(s*7.)))+vec3(0.,.012*sin(uTime*.6+s*20.),.012*sin(uTime*.5+s*11.));
 vec3 q=R*aP; vec3 n=R*aN; mat3 G=rot(vec3(0.,1.,0.),uTilt.x)*rot(vec3(1.,0.,0.),uTilt.y); q=G*(q+c); n=G*n;
 if(uShadow>.5){ float h=q.z+.32; q=vec3(q.xy+vec2(.34,-.42)*h,-.32); } P=q+vec3(uOff,0.); N=n; C=aCol; E=aE*(uShadow>.5?1./(1.+k*5.):1.); gl_Position=uVP*vec4(P,1.); }`;
const LFS=`#version 300 es
precision highp float; in vec3 P,N,C; in float E; out vec4 O; uniform vec3 uEye; uniform float uShadow,uAlpha,uTime;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
void main(){ if(uShadow>.5){ vec3 c=mix(vec3(1.),pow(C,vec3(.8)),.62*smoothstep(0.,1.,E))*1.02; O=vec4(mix(vec3(1.),c,uAlpha),1.); return; }
 vec3 n=normalize(N+.10*vec3(vn(P.xy*9.+C.xy*50.)-.5,vn(P.yx*8.+C.yz*50.)-.5,0.)),v=normalize(uEye-P),L=normalize(vec3(-.55,.75,.9)); float nv=abs(dot(n,v)); float fr=pow(1.-nv,3.);
 float st=vn(vec2(P.x*3.+C.r*40.,P.y*17.+C.g*30.))*.6+vn(P.xy*6.+C.b*20.)*.4; vec3 deep=pow(C,vec3(1.35)),lit=C*1.18+.05; vec3 c=mix(deep,lit,st*.8+.12*n.y+.15); 
 c*=.88+.3*max(dot(n,L),0.); c=mix(c,C*C*.75,E*.35*(1.-max(dot(n,L),0.))); vec3 r=reflect(-v,n); float sp=pow(max(dot(r,L),0.),60.)*.9+pow(max(dot(r,normalize(vec3(.7,.4,.8))),0.),30.)*.22; float win=smoothstep(.55,.62,r.y)*smoothstep(.95,.8,r.y)*smoothstep(-.7,-.6,r.x)*smoothstep(.1,0.,r.x); c+=sp+fr*.35+win*.10; O=vec4(c,1.)*uAlpha; O.a=uAlpha; }`;

function meshes(sanct,W,len){
  const A=[]; const quad=(a,b,c,d,n,m)=>{for(const p of[a,b,c,a,c,d])A.push(...p,...n,m)};
  const box=(x0,y0,z0,x1,y1,z1,m,skip='')=>{const p=(x,y,z)=>[x,y,z];
    if(!skip.includes('f'))quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),[0,0,1],m); quad(p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0),[0,0,-1],m);
    quad(p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),[1,0,0],m); quad(p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0),[-1,0,0],m); quad(p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0),[0,1,0],m)};
  if(!sanct){ quad([-W,0,0],[W,0,0],[W,14,0],[-W,14,0],[0,0,1],4); quad([-W,0,len],[W,0,len],[W,0,0],[-W,0,0],[0,1,0],2); box(-W,0,0,W,.26,.05,6); box(-W,.26,0,W,.31,.03,6); return new Float32Array(A) }
  const H=5.3,K=9.7;
  quad([-W,0,len],[W,0,len],[W,0,0],[-W,0,0],[0,1,0],2);
  quad([-W,0,0],[W,0,0],[W,H,0],[-W,H,0],[0,0,1],4); for(const p of[[-W,H,0],[W,H,0],[0,K,0]])A.push(...p,0,0,1,4);
  const rn=nrm([K-H,W,0]); quad([-W,H,len],[-W,H,0],[0,K,0],[0,K,len],[rn[0],-rn[1],0],5); quad([W,H,0],[W,H,len],[0,K,len],[0,K,0],[-rn[0],-rn[1],0],5);
  quad([-W,0,len],[-W,0,0],[-W,H,0],[-W,H,len],[1,0,0],0); quad([W,0,0],[W,0,len],[W,H,len],[W,H,0],[-1,0,0],0);
  // crown moulding and ribs
  for(const s of[-1,1]){ box(s>0?W-.16:-W,H-.16,0,s>0?W:-W+.16,H,len,6) }
  for(let z=3.4;z<len;z+=3.4)for(const s of[-1,1]){ const w=.11,t=.16; const a=[s*W,H,z],b=[0,K,z],n=[-s*rn[0],-rn[1],0]; const o=p=>[p[0]+n[0]*t,p[1]+n[1]*t,p[2]]; const a0=o(a),b0=o(b);
    const f=(p,d)=>[p[0],p[1],p[2]+d]; quad(f(a0,w),f(b0,w),f(b0,-w),f(a0,-w),n,6); quad(f(a,w),f(b,w),f(b0,w),f(a0,w),[0,0,1],6); quad(f(a,-w),f(b,-w),f(b0,-w),f(a0,-w),[0,0,-1],6) }
  // plain side windows
  for(const s of[-1,1])for(let z=5.1;z<len;z+=3.4){ const w=.52,y0=2.35,sp=3.7,ap=4.75,x=s*(W-.02),N=14; const R=(w*w+(ap-sp)**2)/(2*w); let pts=[[z-w,y0]]; for(let i=0;i<=N;i++){const y=sp+(ap-sp)*i/N;pts.push([z+R-w-Math.sqrt(R*R-(y-sp)**2),y])} const r=pts.slice(1,-1).reverse().map(p=>[2*z-p[0],p[1]]); pts=pts.concat(r,[[z+w,y0]]);
    for(let i=1;i<pts.length-1;i++)for(const p of[pts[0],pts[i],pts[i+1]])A.push(x,p[1],p[0],-s,0,0,9);
    for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],c=[z,3.5],e=p=>{const d=[p[0]-c[0],p[1]-c[1]],l=Math.hypot(...d);return[p[0]+d[0]/l*.12,p[1]+d[1]/l*.12]};const a1=e(a),b1=e(b),X=x-s*.008; quad([X,a[1],a[0]],[X,b[1],b[0]],[X,b1[1],b1[0]],[X,a1[1],a1[0]],[-s,0,0],6)} }
  // platform with red carpet, three steps
  box(-W,0,0,W,.54,2.7,3); box(-W,0,2.7,W,.36,3.05,3); box(-W,0,3.05,W,.18,3.4,3);
  // white rails either side
  for(const s of[-1,1]){ const a=s>0?1.75:-W,b=s>0?W:-1.75; box(a,.54,2.2,b,1.30,2.3,6); box(a,1.30,2.14,b,1.38,2.36,6); const px=s*1.75; box(px-.13,.54,2.1,px+.13,1.5,2.4,6); box(px-.17,1.5,2.06,px+.17,1.58,2.44,6);
    for(let x=a+.3;x<b-.2;x+=.8){ box(x,.66,2.3,x+.55,1.2,2.318,6) } }
  // wooden cross
  { const x=-2.95,z=1.0; box(x-.1,.54,z-.07,x+.1,4.35,z+.07,7); box(x-1.0,3.38,z-.075,x+1.0,3.58,z+.075,7); box(x-.4,.54,z-.4,x+.4,.62,z+.4,7) }
  // stand for the preacher's notes
  { const x=.55,z=2.6; box(x-.02,.54,z-.02,x+.02,1.5,z+.02,8); box(x-.18,.54,z-.18,x+.18,.57,z+.18,8); quad([x-.28,1.44,z+.02],[x+.28,1.44,z+.02],[x+.28,1.78,z-.2],[x-.28,1.78,z-.2],nrm([0,.54,.84]),8); quad([x+.28,1.44,z+.0],[x-.28,1.44,z+.0],[x-.28,1.78,z-.22],[x+.28,1.78,z-.22],nrm([0,-.54,-.84]),8) }
  // pews
  const prof=[[.0,0],[.62,0],[.62,.42],[.56,.50],[.40,.54],[.30,.62],[.22,.80],[.17,.98],[.10,1.06],[.0,1.05]]; // z outward (towards window negative), y
  for(let z=5.6;z<len-1;z+=1.06)for(const s of[-1,1]){ const x0=s>0?1.0:-W+.75,x1=s>0?W-.75:-1.0; 
    box(x0,.36,z-.05,x1,.98,z,1); box(x0,.98,z-.085,x1,1.04,z+.03,1); box(x0,.40,z-.55,x1,.45,z-.05,1); box(x0,0,z-.5,x1,.4,z-.46,1);
    box(x0,.78,z,x1,.80,z+.10,1);
    for(const x of[s>0?x0:x1,s>0?x1:x0]){ const w=.05,L=prof.map(p=>[p[1],z+.05-p[0]]); for(let i=1;i<L.length-1;i++)for(const k of[1,-1])for(const p of[L[0],L[i],L[i+1]])A.push(x+k*w,p[0]*1.02,p[1],k,0,0,1);
      for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],n=nrm([0,-(b[1]-a[1]),(b[0]-a[0])]);if(n[1]<-.5)continue;const g=i==L.length-1?[0,0,1]:n;quad([x-w,a[0]*1.02,a[1]],[x+w,a[0]*1.02,a[1]],[x+w,b[0]*1.02,b[1]],[x-w,b[0]*1.02,b[1]],g,1)} } }
  // candle sticks: seven on each rail, thirteen down each side of the aisle
  for(const s of[-1,1]){ for(let i=0;i<7;i++){const x=s*(1.95+i*.6);box(x-.017,1.38,2.233,x+.017,1.58,2.267,10)} for(let i=0;i<13;i++){const z=5.6+i*1.06,x=s;box(x-.015,1.06,z-.015,x+.015,1.26,z+.015,10)} }
  return new Float32Array(A);
}
window.Light=async function(cv,o){
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.keep}); if(!gl) throw Error('no webgl2');
  const sanct=o.mode==='sanctuary',W=sanct?6:34,len=sanct?21:16;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
  const jobs=[]; const prog=(v,f)=>{const p=gl.createProgram(),a=sh(35633,v),b=sh(35632,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);const U={};const r={p,u:n=>n in U?U[n]:(U[n]=gl.getUniformLocation(p,n)),check(){if(!gl.getProgramParameter(p,35714)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(a)+gl.getShaderInfoLog(b))}};jobs.push(r);return r};
  const room=prog(VS,FS),ray=prog(FVS,RAY),cmp=prog(FVS,CMP),dust=sanct?prog(DVS,DFS):null,flame=sanct?prog(KVS,KFS):null,logo=sanct&&window.LOGO?prog(LVS,LFS):null;
  const G=GLASS[o.glass]; const img=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s}); const[ci,si]=await Promise.all([img(G.c),img(G.s)]);
  jobs.forEach(j=>j.check());
  const tex=(i,mip,f,fi)=>{const t=gl.createTexture();gl.bindTexture(3553,t);gl.pixelStorei(37440,false);gl.texImage2D(3553,0,fi,f,5121,i);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);gl.texParameteri(3553,10240,9729);gl.texParameteri(3553,10241,mip?9987:9729);if(mip){gl.generateMipmap(3553);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameteri(3553,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}return t};
  const tG=tex(ci,1,6408,32856),tS=tex(si,0,6408,32856);
  // average colour of the glass
  const c2=document.createElement('canvas');c2.width=c2.height=8;const x2=c2.getContext('2d');x2.drawImage(ci,0,0,8,8);let av;const average=()=>{const dd=x2.getImageData(0,0,8,8).data;av=[0,0,0];for(let i=0;i<256;i+=4)for(let k=0;k<3;k++)av[k]+=Math.pow(dd[i+k]/255,1.9)/64;const mx=Math.max(...av)||1;av=av.map(v=>v/mx*(sanct?.75:.8))};average();
  const vao=(data,attrs,stride,type,norm)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,data,35044);let off=0;const sz=type===5122?2:4;attrs.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type||5126,false,stride*sz,off*sz);off+=n});return{a,n:data.length/stride}};
  const M=vao(meshes(sanct,W,len),[3,3,1],7);
  let K,tM=null; if(sanct){ // flames in the order someone would light them: from the middle of each rail outward, then from the front down the aisle
    const c=[];for(const s of[-1,1]){for(let i=0;i<7;i++)c.push(s*(1.95+i*.6),1.665,2.25,.02+i*.038+(s>0?.016:0))}for(const s of[-1,1]){for(let i=0;i<13;i++)c.push(s,1.345,5.6+i*1.06,.31+.60*Math.min(1,i/7)+(s>0?.035:0))}K=vao(new Float32Array(c),[4],4);
    const late=()=>{const g=GLASS.medal;if(!g||gl.isContextLost())return;img(g.c).then(i=>{gl.activeTexture(33986);tM=tex(i,0,6408,32856);gl.activeTexture(33984)}).catch(()=>0)},src=cv.parentNode&&cv.parentNode.dataset&&cv.parentNode.dataset.medal;
    if(GLASS.medal)late();else if(src)setTimeout(()=>{const e=document.createElement('script');e.src=src;e.onload=late;document.head.append(e)},2500)}
  let D,LV,LS; if(sanct){const n=420,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=(Math.random()-.5)*6;a[i*4+1]=Math.random()*6;a[i*4+2]=.6+Math.random()*13;a[i*4+3]=Math.random()}D=vao(a,[4],4);
    if(logo){const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer),f=new Float32Array(q.length);for(let i=0;i<f.length;i++)f[i]=q[i]/12000;return f};LV=vao(dec(LOGO.v),[3,3,3,3,1],13);LS=vao(dec(LOGO.s),[3,3,3,3,1],13)}}
  const E=gl.createVertexArray(); const fb=gl.createFramebuffer(),ft=gl.createTexture(); let fw=0,fh=0,w=0,h=0,dpr=1,q=o.quality||1;
  const win=sanct?{x:0,y:1.95,s:.00385,d:[960,1560]}:{x:0,y:1.0,s:.0052,d:[600,900]}; if(sanct) win.y=1.95-40*win.s;
  function resize(){ const small=Math.min(cv.clientWidth,cv.clientHeight)<620; dpr=Math.min(window.devicePixelRatio||1,small?2:1.5)*q; const cap=small?1.5e6:2.6e6; let cw=cv.clientWidth*dpr,ch=cv.clientHeight*dpr; const k=Math.min(1,Math.sqrt(cap/(cw*ch)));cw=Math.round(cw*k);ch=Math.round(ch*k); if(cw===w&&ch===h||!cw||!ch)return; w=cv.width=cw;h=cv.height=ch;fw=Math.max(8,Math.ceil(w/4));fh=Math.max(8,Math.ceil(h/4));
    gl.bindTexture(3553,ft);gl.texImage2D(3553,0,32856,fw,fh,0,6408,5121,null);for(const[p,v]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,p,v);gl.bindFramebuffer(36160,fb);gl.framebufferTexture2D(36160,36064,3553,ft,0);gl.bindFramebuffer(36160,null)}
  function common(p,S){gl.useProgram(p.p);if(sanct){gl.activeTexture(33986);gl.bindTexture(3553,tM||tG)}gl.activeTexture(33984);gl.bindTexture(3553,tG);gl.activeTexture(33985);gl.bindTexture(3553,tS);gl.uniform1i(p.u('uGlass'),0);gl.uniform1i(p.u('uSdf'),1);gl.uniform4f(p.u('uWin'),win.x,win.y,win.s,0);gl.uniform2f(p.u('uDraw'),...win.d);gl.uniform3f(p.u('uSun'),...S.sun);gl.uniform3f(p.u('uSunCol'),...S.sc);gl.uniform3f(p.u('uAvg'),...av);gl.uniform3f(p.u('uAmb'),...S.amb);gl.uniform1f(p.u('uTime'),S.t);gl.uniform1f(p.u('uGain'),S.gain);gl.uniform1f(p.u('uCan'),S.can||0);gl.uniform3f(p.u('uSky'),...(S.sky||S.amb.map(v=>v*1.35)))}
  function draw(t,pr,px,py){ if(gl.isContextLost()||!w)return; px=px||0;py=py||0; const as=w/h,port=as<.85; let S={t},eye,at,fov,ox=0,oy=0,white=0,shaft;
    if(sanct){ const a=ss(0,.52,pr),b=ss(.30,.60,pr); white=ss(.49,.61,pr);
      const z=mix(port?15.2:14.2,.62,Math.pow(a,1.25)); eye=[mix(port?0:-.55,0,a)+px*.35*(1-a),mix(port?2.05:1.95,3.55,ss(.05,.5,pr))-py*.12*(1-a),z]; at=[mix(0,0,a)+px*.1,mix(port?3.75:3.55,3.62,a),0]; fov=mix(port?.98:.80,.8,a); if(!port){ox=mix(-.50,0,ss(.05,.42,pr))*clamp((as-.85)/.75,0,1)} else oy=mix(-.205,0,ss(.05,.4,pr));
      const el=.50+.035*Math.sin(t*.05)-py*.05,azi=.10*Math.sin(t*.037)+px*.16; S.sun=nrm([Math.sin(azi)*Math.cos(el),Math.sin(el),-Math.cos(azi)*Math.cos(el)]); const L=mix(.55,1.25,ss(0,.5,pr)); S.sc=[1.12*mix(1.35,1.9,b),1.03*mix(1.35,1.9,b),.9*mix(1.35,1.9,b)]; S.amb=[.20*L,.235*L,.285*L]; S.gain=1.05; shaft=.13*mix(1,.5,b);
      if(api.day){ /* Darien's sun: {el,az} in degrees. Walking in (scrolling) brings the morning. */
        const up=ss(.12,.48,pr),h=mix(clamp(api.day.el,-9,90),Math.max(api.day.el,20),up),rel=mix(clamp((api.day.az-180)*Math.PI/180*.30,-.30,.30),0,up)+.012*Math.sin(t*.037)+px*.05,e=(21+8*ss(0,26,h)+12*ss(26,72,h))*Math.PI/180+.008*Math.sin(t*.05);
        const day=ss(-7,3,h),warm=1-ss(1,17,h),k=mix(.035,1,ss(-5,4,h)),B=mix(1.35,1.9,b),l=L*mix(.16,1,day); S.sun=nrm([Math.sin(rel)*Math.cos(e),Math.sin(e),-Math.cos(rel)*Math.cos(e)]);
        S.sc=[mix(1.12,1.30,warm)*B*k,mix(1.03,.80,warm)*B*k,mix(.9,.37,warm)*B*k+.10*(1-day)]; S.amb=[.20*l*mix(1,.62,1-day),.235*l*mix(1,.72,1-day),.285*l]; const tw=ss(-9,-3,h)*(1-ss(-2,5,h)); S.sky=S.amb.map((v,i)=>v*mix([.6,.82,1.15][i],1.35*mix(1,[1.16,1,.86][i],warm),day)+tw*[.085,.035,.035][i]*L); S.can=1-ss(-8,-1,h);
        /* the two ends of the day are not the same: a cool rose morning on pale blue walls, a deep amber evening on warm ones */
        const end=(1-ss(4,10,h))*ss(-7,-1,h),am=api.day.az<180,tint=(v,c)=>v.map((x,i)=>x*mix(1,c[i],end)); S.sc=tint(S.sc,am?[.98,1.02,2.0]:[1.14,.84,.52]); S.amb=tint(S.amb,am?[1.08,1.20,1.42]:[1.38,.90,.68]); S.sky=tint(S.sky,am?[1.12,1.02,1.18]:[1.75,.84,.50]);
        S.low=.25*ss(-2,1.2,h); shaft*=ss(-4,3,h)*mix(1,1.5,warm) } }
    else { const R=ROOMS[api.look]||ROOMS.day,up=as<1.25||TALL.matches,[e,a,o,z]=up?R.p:R.w; eye=[e[0]+px*.15,e[1]-py*.05,e[2]]; at=a; fov=up?.80:.74; oy=o; if(!up)ox=R.ox*clamp((as-.85)/.75,0,1);
      const el=R.el+.03*Math.sin(t*.06)-py*.05,azi=point(z+.05*Math.sin(t*.043)+px*api.swing,t); S.sun=nrm([Math.sin(azi)*Math.cos(el),Math.sin(el),-Math.cos(azi)*Math.cos(el)]); S.sc=R.sc; S.amb=R.amb; S.gain=R.g; shaft=R.sh }
    const f=1/Math.tan(fov/2),lk=look(eye,at),VP=mul(persp(fov,as,.05,60,ox,oy),lk.m);
    gl.disable(3042);
    if(white<.999){
      gl.bindFramebuffer(36160,fb);gl.viewport(0,0,fw,fh);gl.disable(2929);gl.bindVertexArray(E);common(ray,S);gl.uniform3f(ray.u('uEye'),...eye);gl.uniform3f(ray.u('uX'),...lk.x);gl.uniform3f(ray.u('uY'),...lk.y);gl.uniform3f(ray.u('uZ'),...lk.z);gl.uniform4f(ray.u('uFov'),as/f,1/f,ox,oy);gl.uniform1f(ray.u('uW'),W);gl.uniform1f(ray.u('uLen'),len);gl.uniform1f(ray.u('uShaft'),shaft);gl.uniform1f(ray.u('uAlcove'),sanct?0:1);if(S.can>.98){gl.clearColor(0,0,0,1);gl.clear(16384)}else gl.drawArrays(4,0,3);
      gl.bindFramebuffer(36160,null);gl.viewport(0,0,w,h);gl.clearColor(1,1,1,1);gl.clear(16640);gl.enable(2929);
      common(room,S);gl.uniformMatrix4fv(room.u('uVP'),false,VP);gl.uniform3f(room.u('uEye'),...eye);gl.uniform1f(room.u('uAlcove'),sanct?0:1);gl.uniform1f(room.u('uW'),W);gl.uniform1f(room.u('uLen'),len);gl.uniform1f(room.u('uWhite'),white);gl.uniform2f(room.u('uArch'),sanct?460*win.s:0,0);gl.uniform1f(room.u('uLow'),S.low==null?.25:S.low);gl.uniform1i(room.u('uMedT'),2);gl.uniform4f(room.u('uMed'),...(tM?GLASS.medal.u:[0,0,0,0]));gl.bindVertexArray(M.a);gl.drawArrays(4,0,M.n);
      gl.enable(3042);gl.blendFunc(1,1);gl.depthMask(false);
      if(dust&&white<.5){common(dust,S);gl.uniformMatrix4fv(dust.u('uVP'),false,VP);gl.uniform1f(dust.u('uPt'),h*.016);gl.bindVertexArray(D.a);gl.drawArrays(0,0,D.n)}
      if(flame&&S.can>0&&white<.5){gl.useProgram(flame.p);gl.uniformMatrix4fv(flame.u('uVP'),false,VP);gl.uniform1f(flame.u('uPt'),h*(port?.78:.95));gl.uniform1f(flame.u('uTime'),t);gl.uniform1f(flame.u('uCan'),S.can*1.01);gl.bindVertexArray(K.a);gl.uniform1f(flame.u('uRef'),0);gl.drawArrays(0,0,K.n);gl.disable(2929);gl.uniform1f(flame.u('uRef'),1);gl.drawArrays(0,14,26)}
      gl.disable(2929);gl.useProgram(cmp.p);gl.activeTexture(33984);gl.bindTexture(3553,ft);gl.uniform1i(cmp.u('uT'),0);gl.uniform1f(cmp.u('uWhite'),white*white);gl.uniform1f(cmp.u('uMid'),sanct?.36:0);gl.uniform2f(cmp.u('uPx'),(sanct?.9:.5)/fw,(sanct?.9:.5)/fh);gl.bindVertexArray(E);gl.drawArrays(4,0,3);gl.depthMask(true);gl.disable(3042)
    } else {gl.bindFramebuffer(36160,null);gl.viewport(0,0,w,h);gl.clearColor(1,1,1,1);gl.clear(16640)}
    if(logo&&pr>.55){ const T=ss(.54,.90,pr)*.999,al=ss(.55,.62,pr),d=port?7/Math.min(1,as*1.8):4.3,e=[0,0,d],l=look(e,[0,0,0]),vp=mul(persp(.7,as,.1,60,0,0),l.m),off=port?[0,.80]:[-.92*Math.min(1,as/1.7),0];
      gl.useProgram(logo.p);gl.uniformMatrix4fv(logo.u('uVP'),false,vp);gl.uniform1f(logo.u('uT'),T);gl.uniform1f(logo.u('uTime'),t);gl.uniform2f(logo.u('uOff'),...off);gl.uniform2f(logo.u('uSpread'),port?1.1:2.4,1.3);gl.uniform2f(logo.u('uTilt'),px*.28+.06*Math.sin(t*.3),py*.18);gl.uniform3f(logo.u('uEye'),...e);gl.uniform1f(logo.u('uAlpha'),al);
      gl.enable(3042);gl.blendFunc(0,768);gl.disable(2929);gl.uniform1f(logo.u('uShadow'),1);gl.bindVertexArray(LS.a);gl.drawArrays(4,0,LS.n);
      gl.blendFunc(1,771);gl.enable(2929);gl.clear(256);gl.uniform1f(logo.u('uShadow'),0);gl.bindVertexArray(LV.a);gl.drawArrays(4,0,LV.n);gl.disable(3042) } }
  /* The rooms: each look is one hour of the day. w = wide, p = phone, or any picture that stands above its words: eye, aim, shift up, the sun's side angle. el = the sun's height, sc = sunlight, amb = light in the room, g = exposure, sh = beam in the air. */
  const ROOMS={
    day:   {w:[[-1.5,2.9,10.6],[0,2.55,0],0,.42],     p:[[-1.5,2.9,12.2],[0,2.6,0],-.10,-.10], ox:-.46,el:.70,sc:[1.5,1.38,1.22], amb:[.66,.69,.72],   g:1.12,sh:.05},
    night: {w:[[-1.5,2.9,10.6],[0,2.55,0],0,.30],     p:[[-1.2,2.4,11.4],[0,2.6,0],-.06,-.12], ox:-.46,el:.62,sc:[2.3,1.75,1.15], amb:[.045,.055,.085],g:1.05,sh:.16},
    floor: {w:[[1.4,6.2,12.4],[.4,1.9,1.4],.04,.16],  p:[[.9,6.6,13.4],[0,1.9,1.4],.02,-.08],  ox:-.46,el:.66,sc:[2.1,1.9,1.6],   amb:[.46,.49,.54],   g:1.12,sh:.06},
    front: {w:[[0,3.2,11.2],[0,2.05,0],.04,-.25],     p:[[0,3.4,12.2],[0,2.2,0],.055,-.12],    ox:-.46,el:.66,sc:[1.65,1.5,1.28], amb:[.56,.59,.64],   g:1.12,sh:.07},
    dusk:  {w:[[-3.2,1.5,10.2],[.2,2.7,0],0,.10],     p:[[-2.6,1.7,11.8],[.1,2.7,0],-.08,-.05],ox:-.46,el:.42,sc:[2.4,1.7,1.25],  amb:[.135,.13,.205], g:1.08,sh:.10},
    centre:{w:[[0,2.3,10.8],[0,2.7,0],0,0],           p:[[0,2.4,12],[0,2.6,0],-.08,0],         ox:0,   el:.60,sc:[1.9,1.72,1.45], amb:[.52,.55,.60],   g:1.12,sh:.06}};
  const TALL=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'); // the same query as the stacked header in site.css
  /* Where the light points. The finger leads, or sun(az) does. A change of leader or a new az never jumps: the old distance melts away, 8% a frame. A still picture (the clock stands) is there at once. */
  let pAt=null,pOff=0,pKey='',pT=0; function point(free,t){ const to=api.az==null?clamp(free,-.6,.6):clamp(api.az,-1,1),key=api.az+'|'+api.swing+'|'+api.look,dt=clamp(t-pT,0,.1); if(key!==pKey&&pAt!==null)pOff=pAt-to; pKey=key; pT=t; pOff*=dt?Math.pow(.92,dt*60):0; return pAt=to+pOff }
  /* a picture handed over by a page is cut to the arch, so no light falls from corners that are behind the wall */
  let cut=null; function arched(c){ if(!cut){ cut=document.createElement('canvas');cut.width=si.width;cut.height=si.height;const x=cut.getContext('2d');x.drawImage(si,0,0);const d=x.getImageData(0,0,cut.width,cut.height);for(let i=0;i<d.data.length;i+=4)d.data[i+3]=clamp((d.data[i]-112)*16,0,255);x.putImageData(d,0,0);cut.to=document.createElement('canvas') }
    const k=cut.to,x=k.getContext('2d');k.width=c.width;k.height=c.height;x.drawImage(c,0,0);x.globalCompositeOperation='destination-in';x.drawImage(cut,0,0,k.width,k.height);return k }
  /* for the page's scripts. day: null or {el,az} (sanctuary). look: the room's hour, may be changed. setGlass(canvas): new picture in the window. sun(az): the light glides to az, sun(null) gives it back to the finger. swing: how far the finger moves it. angle: where the light points now. rest(): gives the picture memory back when the page is left, setQuality() takes it again. */
  const api={day:null,look:o.look||'day',az:null,swing:.22,sun(a){api.az=a==null?null:+a},get angle(){return pAt},setGlass(c){c=arched(c);gl.activeTexture(33984);gl.bindTexture(3553,tG);gl.pixelStorei(37440,false);gl.texImage2D(3553,0,32856,6408,5121,c);gl.generateMipmap(3553);x2.clearRect(0,0,8,8);x2.drawImage(c,0,0,8,8);average()},draw,resize,gl,setQuality(v){q=v;w=0;resize()},get size(){return[w,h]},rest(){if(gl.isContextLost())return;cv.width=cv.height=1;gl.bindFramebuffer(36160,null);gl.bindTexture(3553,ft);gl.texImage2D(3553,0,32856,1,1,0,6408,5121,null);gl.clear(16384);gl.flush();w=0},free(){const e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext()}}; resize(); return api
};
})();
