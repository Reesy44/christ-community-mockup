/* Color a window and hang it on the church wall (kids page). A window is its name and one sign for each piece: loaves.03f9... (0 clear, 1 to 9 and a the ten colors). That is all that is kept on this phone, and all that is in the link. */
(function(){
const C=window.CCC,W=window.WINDOWS,sec=document.getElementById('color');if(!C||!W||!sec)return;
const{$,$$,store,calm,H}=C,F=JSON.parse(sec.dataset.files),NS='http://www.w3.org/2000/svg',SIGN='0123456789a',LEAD='#14191d',clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const cv=$('.kg1',sec),x=cv.getContext('2d'),thr=$('.kl',sec),say=$('.ks',sec),K=cv.width/600,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const read=s=>{const m=/^(loaves|world|ark|crook)\.([0-9a]{1,120})$/.exec(s||'');return m&&m[2].length===W.w[m[1]].p.length?{n:m[1],d:[...m[2]].map(c=>SIGN.indexOf(c))}:null},write=(n,d)=>n+'.'+d.map(i=>SIGN[i]).join('');
/* ---- the pieces ---- */
const path=q=>{const p=new Path2D();for(let k=0;k<q.length;k+=2)k?p.lineTo(q[k],q[k+1]):p.moveTo(q[k],q[k+1]);p.closePath();return p},ARCH=path(W.o);
const prep=n=>{const w=W.w[n];return w.P||(w.P=w.p.map(q=>{let a=0,cx=0,cy=0,b=[1e4,1e4,0,0];for(let k=0;k<q.length;k+=2){const X=q[k],Y=q[k+1],U=q[(k+2)%q.length],V=q[(k+3)%q.length],c=X*V-U*Y;a+=c;cx+=(X+U)*c;cy+=(Y+V)*c;b=[Math.min(b[0],X),Math.min(b[1],Y),Math.max(b[2],X),Math.max(b[3],Y)]}return{q,s:path(q),b,c:[cx/a/3,cy/a/3]}}))};
const has=(q,X,Y)=>{let r=false;for(let i=0,j=q.length-2;i<q.length;j=i,i+=2)if((q[i+1]>Y)!==(q[j+1]>Y)&&X<(q[j]-q[i])*(Y-q[i+1])/(q[j+1]-q[i+1])+q[i])r=!r;return r};
const shade=(d,i)=>W.c[d][i%W.c[d].length];
/* the grain of the glass: one small grey picture for each window, fetched when it is needed */
const grain={},file=(src,ok)=>new Promise((r,j)=>{if(ok())return r();const s=document.createElement('script');s.src=src;s.onload=()=>r();s.onerror=j;document.head.append(s)}),pic=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src});
const getGrain=n=>grain[n]?Promise.resolve():file(F[n],()=>window.GRAIN&&GRAIN[n]).then(()=>pic(GRAIN[n])).then(i=>{grain[n]=i}).catch(()=>0);
function paint(x,k,n,d,o){ o=o||{}; const P=prep(n),r=o.r,an=o.anim; x.save();x.setTransform(k,0,0,k,0,0);if(r){x.beginPath();x.rect(r[0],r[1],r[2]-r[0],r[3]-r[1]);x.clip()}else x.clearRect(0,0,600,900);
  x.save();x.clip(ARCH);x.fillStyle=LEAD;x.fillRect(0,0,600,900);const on=P.map((p,i)=>!r||p.b[0]<r[2]&&p.b[2]>r[0]&&p.b[1]<r[3]&&p.b[3]>r[1]);
  P.forEach((p,i)=>{if(!on[i])return;const a=an&&an.get(i);x.fillStyle=shade(a?a.from:d[i],i);x.fill(p.s);if(a){x.save();x.clip(p.s);x.fillStyle=shade(d[i],i);x.beginPath();x.arc(a.x,a.y,a.R*a.k,0,7);x.fill();x.restore()}});
  if(grain[n]){x.globalCompositeOperation='hard-light';x.drawImage(grain[n],0,0,600,900);x.globalCompositeOperation='source-over'}
  if(an)an.forEach((a,i)=>{if(a.glow>0){x.globalAlpha=a.glow;x.fillStyle='#fffbe6';x.fill(P[i].s);x.globalAlpha=1}});   /* the sun comes through a new piece for a moment */
  x.lineJoin='round';x.strokeStyle=LEAD;x.lineWidth=o.lead||4.8;P.forEach((p,i)=>{if(on[i])x.stroke(p.s)});x.fillStyle=LEAD;for(const[a,b,c]of W.w[n].d){x.beginPath();x.arc(a,b,c,0,7);x.fill()}x.restore();x.lineWidth=9;x.lineJoin='miter';x.strokeStyle=LEAD;x.stroke(ARCH);x.restore() }
/* ---- what is on the bench ---- */
const mem=store.get('kid',{})||{},all={};Object.keys(W.w).forEach(n=>{const r=read(mem.w&&mem.w[n]);all[n]=r&&r.n===n?r.d:W.w[n].p.map(()=>0)});
let n=W.w[mem.n]?mem.n:'loaves',col=3,hung=read(mem.hung),steps={},anim=new Map(),raf=0,cur=0,late=0,fresh=false;
const d=()=>all[n],any=m=>all[m].some(Boolean),past=()=>steps[n]||(steps[n]=[]);
const keep=()=>{const w={};Object.keys(all).forEach(m=>{if(any(m))w[m]=write(m,all[m])});store.set('kid',{n,w,hung:hung?write(hung.n,hung.d):null})};
const thumb=m=>{const c=$(`.kp [data-w="${m}"] canvas`,sec);paint(c.getContext('2d'),c.width/600,m,all[m],{lead:9})};
/* the light it throws down the wall: only color, no lead. Small, and stretched by the page: that is what makes it soft */
function light(){const c=thr.getContext('2d'),P=prep(n),k=46/600;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,thr.width,thr.height);c.setTransform(k,0,0,k,7,8);P.forEach((p,i)=>{const v=d()[i];c.globalAlpha=v?(v===10?.85:.62):.5;c.fillStyle=v?W.glow[v]:'#fff';c.fill(p.s)});c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  /* softer the further it has travelled: a smaller copy comes back over the lower part */
  const s=light.s||(light.s=mk(20,32)),y=s.getContext('2d');y.clearRect(0,0,20,32);y.drawImage(thr,0,0,20,32);const m=c.createLinearGradient(0,14,0,52);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'#000');c.globalCompositeOperation='destination-out';c.fillStyle=m;c.fillRect(0,0,60,96);c.globalCompositeOperation='lighter';const t=light.t||(light.t=mk(60,96)),z=t.getContext('2d');z.globalCompositeOperation='copy';z.drawImage(s,0,0,60,96);z.globalCompositeOperation='destination-in';z.fillStyle=m;z.fillRect(0,0,60,96);c.drawImage(t,0,0);c.globalCompositeOperation='source-over'}
W.glow=W.c.map(h=>{const v=[1,3,5].map(i=>parseInt(h[0].slice(i,i+2),16)),m=Math.max(...v),lo=Math.min(...v),f=.30;return'rgb('+v.map(c=>Math.round(255*(f+(1-f)*(c-lo*.6)/(m-lo*.6)))).join()+')'});
function state(){$('[data-undo]',sec).disabled=!past().length;$('[data-over]',sec).disabled=!any(n);clearTimeout(late);late=setTimeout(()=>{thumb(n);keep()},260);light()}
function frame(){ raf=0;const t=performance.now(),P=prep(n);let r=[600,900,0,0],live=false; anim.forEach((a,i)=>{const e=(t-a.t)/250;a.k=e>=1?1.02:1-Math.pow(1-clamp(e,0,1),2.2);a.glow=e<.6?0:.34*Math.max(0,1-(e-.6)/1.5);const b=P[i].b;r=[Math.min(r[0],b[0]-7),Math.min(r[1],b[1]-7),Math.max(r[2],b[2]+7),Math.max(r[3],b[3]+7)];if(e<2.1)live=true;else a.end=true});
  r=[r[0]&~1,r[1]&~1,Math.ceil(r[2]/2)*2,Math.ceil(r[3]/2)*2]; /* whole dots, or the edge of the repair shows */paint(x,K,n,d(),{r,anim});anim.forEach((a,i)=>{if(a.end)anim.delete(i)});if(fresh){fresh=false;light()}if(live||anim.size)raf=requestAnimationFrame(frame) }
function put(i,c,X,Y,step){ const o=d()[i];if(o===c)return false;const p=prep(n)[i];if(step)step.push([i,o]);d()[i]=c; if(X===undefined)[X,Y]=p.c;let R=0;for(let k=0;k<p.q.length;k+=2)R=Math.max(R,Math.hypot(p.q[k]-X,p.q[k+1]-Y));
  if(calm){paint(x,K,n,d())}else{anim.set(i,{from:o,x:X,y:Y,R,k:0,glow:0,t:performance.now()});fresh=true;if(!raf)raf=requestAnimationFrame(frame)}return true }
const tell=i=>{say.textContent=`${W.w[n].l[W.w[n].k[i]]}, piece ${i+1} of ${d().length}, ${d()[i]?W.cn[d()[i]]:'clear'}`.replace(/^./,c=>c.toUpperCase())};
const add=s=>{if(s.length){past().push(s);if(past().length>200)past().shift();say.textContent='';state()}};
function undo(){const s=past().pop();if(!s)return;s.reverse().forEach(([i,c])=>put(i,c));state();say.textContent='Undone'}
function show(m){ n=m;anim.clear();cur=0;outline();$$('.kp button',sec).forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===m));$('.ko',sec).src=F['o-'+m];cv.setAttribute('aria-label',`The window of ${W.w[m].t}, ${d().length} pieces of glass. Arrow keys move from piece to piece, number keys choose a color, Enter colors the piece.`);
  paint(x,K,n,d());state();getGrain(m).then(()=>{if(n===m){paint(x,K,n,d());thumb(m)}for(const g in grain)if(g!==n&&!(hung&&hung.n===g))delete grain[g]}) }
const pick=c=>{col=c;$$('.kc button',sec).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===c))};
/* ---- finger, mouse, keys. Up and down always scrolls the page: only a tap or a sideways stroke colors ---- */
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*600,(e.clientY-r.top)/r.height*900,600/r.width]};
function hit(X,Y,u){const P=prep(n);for(let i=P.length-1;i>=0;i--)if(has(P[i].q,X,Y))return i;let b=-1,m=14*u;P.forEach((p,i)=>{const k=Math.hypot(p.c[0]-X,p.c[1]-Y);if(k<m){m=k;b=i}});return b}
let g=null;const dab=(X,Y,u)=>{const i=hit(X,Y,u);if(i>=0){cur=i;if(put(i,col,X,Y,g.s))g.i=i}},draw=(X,Y,u)=>{const L=Math.hypot(X-g.x,Y-g.y),k=Math.max(1,Math.ceil(L/7));for(let i=1;i<=k;i++)dab(g.x+(X-g.x)*i/k,g.y+(Y-g.y)*i/k,u);g.x=X;g.y=Y};
const end=()=>{if(!g)return;const s=g.s,i=g.i;g=null;add(s);if(s.length)say.textContent=s.length===1?'':`${s.length} pieces`;if(i!==undefined&&s.length===1)tell(i)};
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;const[X,Y,u]=at(e);g={id:e.pointerId,t:e.pointerType,x:X,y:Y,px:e.clientX,py:e.clientY,s:[],on:false};if(g.t!=='touch'){cv.setPointerCapture(e.pointerId);g.on=true;dab(X,Y,u)}});
cv.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.px,dy=e.clientY-g.py;if(!g.on){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy))return;g.on=true;dab(g.x,g.y,at(e)[2])}for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])draw(...at(q))});
cv.addEventListener('pointerup',e=>{if(!g||e.pointerId!==g.id)return;if(!g.on&&Math.hypot(e.clientX-g.px,e.clientY-g.py)<12)dab(g.x,g.y,at(e)[2]);end()});cv.addEventListener('pointercancel',end);cv.addEventListener('contextmenu',e=>e.preventDefault());
const ol=$$('.kf path',sec),outline=()=>{const s='M'+prep(n)[cur].q.join(' ')+'z';ol.forEach(p=>p.setAttribute('d',s))};
cv.addEventListener('keydown',e=>{ const A={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],P=prep(n);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();return undo()} if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(A){e.preventDefault();const[a,b]=P[cur].c;let m=1e9,t=cur;P.forEach((p,i)=>{if(i===cur)return;const X=p.c[0]-a,Y=p.c[1]-b,l=Math.hypot(X,Y)||1,c=(X*A[0]+Y*A[1])/l;if(c<.45)return;const s=l*(1+2.4*(1-c));if(s<m){m=s;t=i}});cur=t;outline();tell(cur)}
  else if(/^[0-9]$/.test(e.key)){e.preventDefault();pick(+e.key||10);say.textContent=W.cn[col]}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();const s=[];put(cur,col,undefined,undefined,s);add(s);outline();tell(cur)} });
cv.addEventListener('focus',()=>{outline()});
/* ---- the wall at the top of the page ---- */
const ph=$('.ph'),tx=$('.tx',ph),h1=$('h1',tx),lead=$('.lead',tx),was=[h1.textContent,lead.textContent],TALL=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');let L=null,now=null,turn=0,flat=null,blob=null,job=0;
const row=document.createElement('div');row.className='btns kh';row.hidden=true;row.innerHTML='<a class="btn" href="#color" data-own>Color your own</a><button type="button" class="btn" data-save>Save the picture</button><button type="button" class="btn o" data-send>Send it to someone</button><button type="button" class="btn o" data-ark>Put the ark back</button>';const yet=document.createElement('p');yet.className='ki';yet.textContent='Your window is still hanging.';yet.hidden=true;tx.append(yet,row);
const note=document.createElement('p');note.className='kq';note.setAttribute('role','status');tx.append(note);
const glass=async(n,d,c)=>{await getGrain(n);c=c||mk(600,900);paint(c.getContext('2d'),1,n,d,{lead:5.2});return c};
const ark=async()=>{const i=await pic(GLASS.ark.c),c=mk(600,900);c.getContext('2d').drawImage(i,0,0,600,900);return c};
/* the glass in the wall changes from what it is now to b, in n small steps */
function swap(b,ms){const me=++turn;return new Promise(ok=>{if(!L)return ok();const a=now,m=mk(600,900),c=m.getContext('2d'),N=ms?12:1,t0=performance.now();let k=0;now=b;const f=()=>{if(me!==turn||!L)return ok();const j=ms?Math.min(N,Math.floor((performance.now()-t0)/ms*N)+1):1;if(j>k){k=j;c.globalAlpha=1;c.clearRect(0,0,600,900);if(a&&k<N)c.drawImage(a,0,0);c.globalAlpha=a?k/N:1;c.drawImage(b,0,0);L.setGlass(m)}k<N?requestAnimationFrame(f):ok()};f()})}
/* the camera of the room, the same numbers as in light.js */
function cam(R,w,h){const s=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},as=w/h,t=1/Math.tan(R.f/2),z=nm(s(R.e,R.a)),X=nm(cr([0,1,0],z)),Y=cr(z,X),ox=R.ox*clamp((as-.85)/.75,0,1);
  return{to(p){const d=s(p,R.e),c=-dot(d,z);return[(t/as*dot(d,X)/c-ox+1)/2*w,(1-(t*dot(d,Y)/c-R.oy))/2*h]},ray(px,py){const a=(px/w*2-1+ox)*as/t,b=(1-py/h*2+R.oy)/t;return[X[0]*a+Y[0]*b-z[0],X[1]*a+Y[1]*b-z[1],X[2]*a+Y[2]*b-z[2]]}}}
const spot=()=>{const r=$('canvas',ph).getBoundingClientRect(),up=r.width/r.height<1.25||TALL.matches,c=cam(KIDSROOM[up?'kids-room-s':'kids-room'],r.width,r.height),q=[[-1.56,5.68],[1.56,5.68],[1.56,1],[-1.56,1]].map(p=>c.to([...p,0])),l=(q[0][0]+q[3][0])/2,R=(q[1][0]+q[2][0])/2,t=(q[0][1]+q[1][1])/2,b=(q[2][1]+q[3][1])/2;return{x:r.left+l,y:r.top+scrollY+t,w:R-l,h:b-t}};
/* the same room without the 3D: the empty room's picture, and the child's glass and light worked out for every pixel, as the shader in light.js does */
async function room(key,g){ await file(F[key],()=>window.ROOMPIC&&ROOMPIC[key]);const R=KIDSROOM[key],o=mk(R.w,R.h),q=o.getContext('2d',{willReadFrequently:true});q.drawImage(await pic(ROOMPIC[key]),0,0,R.w,R.h);const I=q.getImageData(0,0,R.w,R.h),D=I.data,E=R.e,c=cam(R,R.w,R.h);
  const mips=[];let a=g;for(let l=0;l<6;l++){const b=mk(Math.max(1,600>>l),Math.max(1,900>>l)),y=b.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(l>1?mips[0].c:a,0,0,b.width,b.height);mips.push({c:b,w:b.width,h:b.height,d:y.getImageData(0,0,b.width,b.height).data});a=b}
  const get=(m,u,v,o)=>{const X=clamp(u*m.w-.5,0,m.w-1.001),Y=clamp(v*m.h-.5,0,m.h-1.001),i=X|0,j=Y|0,f=X-i,g=Y-j,p=(j*m.w+i)*4,r=p+m.w*4,A=(1-f)*(1-g),B=f*(1-g),C=(1-f)*g,G=f*g,d=m.d;for(let k=0;k<4;k++)o[k]=(d[p+k]*A+d[p+4+k]*B+d[r+k]*C+d[r+4+k]*G)/255},t1=[0,0,0,0],t2=[0,0,0,0];
  const lod=(l,u,v,o)=>{if(u<-.02||u>1.02||v<-.02||v>1.02){o[3]=0;return}l=clamp(l,0,4.99);const i=l|0,f=l-i;get(mips[i],u,v,t1);get(mips[i+1],u,v,t2);for(let k=0;k<4;k++)o[k]=t1[k]*(1-f)+t2[k]*f;/* glass outside the arch is see-through, not black */};
  const tone=new Uint8ClampedArray(4097),back=new Float32Array(256);for(let i=0;i<=4096;i++){let c=i/512*R.g;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);tone[i]=Math.round(255*Math.pow(clamp(c,0,1),1/2.2))}for(let i=0;i<256;i++){const c=Math.pow(i/255,2.2),A=2.51-2.43*c,B=.03-.59*c;back[i]=(-B+Math.sqrt(B*B+.56*A*c))/(2*A)/R.g}
  const T=v=>tone[Math.min(4096,v*512|0)],S=[Math.sin(R.az)*Math.cos(R.el),Math.sin(R.el),-Math.cos(R.az)*Math.cos(R.el)],s1=[0,0,0,0],s2=[0,0,0,0],uv=(X,Y)=>[X/3.12+.5,1-(Y-1)/4.68],tint=[1.05,.88,.86],hue=[1,.97,.95].map((v,k)=>v*(R.sc[k]/Math.max(...R.sc)+1)/2),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  let mark=performance.now();for(let j=0;j<R.h;j++){ if(performance.now()-mark>14){await new Promise(r=>setTimeout(r));mark=performance.now()}
    for(let i=0;i<R.w;i++){ const r=c.ray(i+.5,j+.5),p=(j*R.w+i)*4; const tz=-E[2]/r[2],wy=E[1]+r[1]*tz;
      if(wy<0){ /* floor */ const t=-E[1]/r[1],X=E[0]+r[0]*t,Z=E[2]+r[2]*t;if(Z<.02)continue;const far=Z/-S[2];let[u,v]=uv(X+S[0]*far,S[1]*far);lod(Math.log2(1+far*2.1)-.25,u,v,s1);
        const l=Math.hypot(...r),ry=-r[1]/l,ft=Z/(-r[2]),fr=.04+.55*Math.pow(1-ry,4);[u,v]=uv(X+r[0]*ft,-r[1]*ft);lod(3.6,u,v,s2);if(s1[3]<.004&&s2[3]<.004)continue;const ao=.45+.55,az=ao*(.5+.5*sm(0,1.3,Z)),m=4.2*(1+(.6+.4*az))/2;
        for(let k=0;k<3;k++){let c=back[D[p+k]];c*=1+Math.pow(s1[k],2.05)*tint[k]*R.sc[k]*S[1]*m/(R.amb[k]*az);c+=s2[k]*s2[k]*R.sc[k]*1.6*fr*.9;D[p+k]=T(c)} }
      else { const X=E[0]+r[0]*tz;if(X<-1.7||X>1.7||wy<.9||wy>5.8)continue;let[u,v]=uv(X,wy);if(u<0||u>1||v<0||v>1)continue;get(mips[0],u,v,s1);const e=s1[3];if(e<.01)continue;const dt=.2/-r[2];[u,v]=uv(X+r[0]*dt,wy+r[1]*dt);if(u<0||u>1||v<0||v>1)continue;get(mips[0],u,v,s2);const a=e*s2[3];if(a<.01)continue;
        const G=[0,1,2].map(k=>Math.pow(s2[k]/Math.max(.01,s2[3]),2.25)),y=G[0]*.3+G[1]*.55+G[2]*.15;for(let k=0;k<3;k++){const c=Math.max(0,y+(G[k]-y)*1.18)*hue[k]*1.02;D[p+k]=D[p+k]*(1-a)+255*Math.pow(Math.min(1,c),1/2.2)*a} } } }
  q.putImageData(I,0,0);return o }
/* where there is no 3D: that picture lies over the still one */
async function still(g){if(!g){if(flat)flat.remove();flat=null;return}const me=++turn,o=await room(TALL.matches?'kids-room-s':'kids-room',g);if(me!==turn)return;o.className='still go';o.setAttribute('aria-hidden','true');if(flat)flat.remove();flat=o;$('.art',ph).append(o)}
TALL.addEventListener('change',()=>{if(hung&&!L&&flat)glass(hung.n,hung.d).then(still)});
/* the picture to keep: the whole room as a print with a white edge */
async function print(g){const me=++job;blob=null;const o=await room('kids-card',g),c=mk(1136,1478),y=c.getContext('2d');if(me!==job)return;y.fillStyle='#fff';y.fillRect(0,0,c.width,c.height);y.drawImage(o,28,28);try{await document.fonts.load('400 27px Commissioner')}catch(e){}y.fillStyle='#51616c';y.font='400 27px Commissioner,sans-serif';y.textAlign='center';y.fillText('Made on a design mockup for Christ Community Church, Darien',568,1440);
  return new Promise(r=>c.toBlob(b=>{if(me===job)blob=b;r(b)},'image/jpeg',.9))}
let busy=null;const card=()=>busy=glass((shown||hung).n,(shown||hung).d).then(print);
function words(how){ row.hidden=!how;note.textContent='';tx.classList.toggle('on',!!how);$('[data-own]',row).hidden=how!=='sent';$('[data-send]',row).hidden=how==='sent';$('[data-save]',row).classList.toggle('o',how==='sent');
  const drag=L?' Drag the picture to move the light.':'';h1.textContent=how==='new'?'Your window':how==='sent'?'A window for you':was[0];lead.textContent=how==='new'?(L?drag.trim():'Your colors are on the floor now.'):how==='sent'?'Someone colored this glass and sent it to you.'+drag:was[1];yet.hidden=how!=='back';if((!how||how==='back')&&torn())lead.innerHTML='This link is not complete. Ask for it again, or <a href="#color">color your own</a>.'; }
/* up it goes: the glass leaves the page, flies to the opening in the wall, and its colors run over the floor */
function fly(){return new Promise(ok=>{ const a=cv.getBoundingClientRect(),b=spot(),f=mk(900,1350),y0=scrollY,ms=clamp(700+y0*.22,700,1050);f.getContext('2d').drawImage(cv,0,0);f.className='kfly go';f.style.cssText=`width:${a.width}px;height:${a.height}px`;document.body.append(f);H.style.scrollBehavior='auto';cv.style.opacity=0;const t0=performance.now();
  const go=t=>{const e=clamp((t-t0)/ms,0,1),k=ease(e),up=Math.sin(Math.PI*e)*.05;scrollTo(0,y0*(1-k));const w=a.width+(b.w-a.width)*k,s=w/a.width*(1+up),h=a.height+(b.h-a.height)*k;f.style.transform=`translate(${a.left+(b.x-a.left)*k-(s*a.width-w)/2}px,${a.top+(b.y-a.top)*k-h*up/2}px) scale(${s},${h/a.height*(1+up)})`;
    if(e<1)return requestAnimationFrame(go);H.style.scrollBehavior='';cv.style.opacity='';setTimeout(()=>f.remove(),5000);ok(()=>{f.style.opacity=0;setTimeout(()=>f.remove(),700)})};requestAnimationFrame(go)})}
async function hang(w,how){ hung=how==='sent'?hung:{n:w.n,d:[...w.d]};if(how!=='sent')keep();shown=w;blob=busy=null;job++;await getGrain(w.n);const g=await glass(w.n,w.d);
  if(how==='new'){ if(L&&!calm){const f=fly();L.sun(L.angle>0?-.42:.42);if(!now)now=await ark();swap(await glass(w.n,w.d.map(()=>0)),420);const off=await f;words(how);setTimeout(off,640);if(L){L.sun(null);await swap(g,900)}}   /* L is empty when the 3D went away during the flight: the picture takes over by itself */
    else if(L){scrollTo({top:0,behavior:'instant'});words(how);await swap(g,0)}else{const p=still(g);if(calm)scrollTo({top:0,behavior:'instant'});else{const off=await fly();await p;off()}words(how);await p}
    h1.tabIndex=-1;h1.focus({preventScroll:true}) }
  else{if(L){if(!now)now=await ark();await swap(g,900)}else await still(g);words(how)}
  setTimeout(()=>{if(shown===w&&!busy)busy=print(g)},how==='new'?1500:2500) }
let shown=null;
async function down(){const mine=!shown||hung&&shown.n===hung.n&&write(shown.n,shown.d)===write(hung.n,hung.d);shown=null;blob=busy=null;job++;if(mine){hung=null;keep()}if(/^#w=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);words('');h1.focus({preventScroll:true});if(L)await swap(await ark(),700);else{turn++;still(null)}}
/* ---- keep it, send it ---- */
const text=t=>{note.textContent=t};
$('[data-save]',row).onclick=async()=>{ if(!blob){text('One moment.');await(busy||card())}if(!blob)return text('The picture could not be made on this device.');text('');const f=new File([blob],'my-window.jpg',{type:'image/jpeg'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='my-window.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4);text('Saved to your downloads.') };
$('[data-send]',row).onclick=async()=>{ const u=location.href.split('#')[0].split('?')[0]+'#w='+write(shown.n,shown.d);if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'A window for you',text:'I colored a window for you.',url:u});return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(u);text('The link is copied. Paste it into a message.')}catch(e){text('Copy this link: ');const a=document.createElement('a');a.href=u;a.textContent=u;note.append(a)} };
$('[data-ark]',row).onclick=down;
/* ---- the bench ---- */
$$('[data-js]',sec).forEach(e=>e.hidden=false);cv.hidden=false;cv.tabIndex=0;cv.setAttribute('role','application');sec.classList.add('js');$('.kt .lead',sec).textContent='Pick a color, tap the glass, then hang it on the wall.';
$$('.kp button',sec).forEach(b=>b.onclick=()=>{show(b.dataset.w);const r=cv.getBoundingClientRect();if(r.bottom>innerHeight-60&&TALL.matches)scrollTo({top:scrollY+r.top-78,behavior:calm?'instant':'smooth'})});$$('.kc button',sec).forEach(b=>b.onclick=()=>pick(+b.dataset.c));
$('[data-undo]',sec).onclick=undo;$('[data-over]',sec).onclick=()=>{const s=[];d().forEach((c,i)=>put(i,0,undefined,undefined,s));add(s);say.textContent='All clear. Undo brings the colors back.'};$('[data-print]',sec).onclick=()=>window.print();
let going=false;$('[data-hang]',sec).onclick=async()=>{if(going)return;if(!any(n)){say.textContent='Color a few pieces first.';say.classList.add('see');setTimeout(()=>say.classList.remove('see'),3000);return}going=true;try{if(/^#w=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);await hang({n,d:[...d()]},'new')}finally{going=false}};
/* a window that came in the link, or the one that was hung last time */
const sent=()=>{const m=/^#w=(.*)$/.exec(location.hash);return m?read(m[1])||(W.w[m[1].split('.')[0]]&&Object.prototype.hasOwnProperty.call(W.w,m[1].split('.')[0])?(show(m[1].split('.')[0]),null):null):null};
/* a link that was cut short on its way says so, instead of showing the ordinary page */
const torn=()=>{const m=/^#w=(.*)$/.exec(location.hash);return!!m&&!read(m[1])};
const first=()=>{const w=sent();if(!w&&!hung&&torn())words('');if(w)return hang(w,hung&&write(hung.n,hung.d)===write(w.n,w.d)?'back':'sent');if(hung)return hang(hung,'back')};
show(n);Object.keys(W.w).forEach(m=>{if(m!==n)thumb(m)});
let begun=false;C.light(l=>{L=l;if(!begun){begun=true;setTimeout(first,document.documentElement.classList.contains('vt')?1400:350)}else if(flat&&shown){still(null);glass(shown.n,shown.d).then(g=>swap(g,0))}});
const no=()=>{if(H.classList.contains('nogl')&&!begun){begun=true;first()}else if(H.classList.contains('nogl')&&L){L=null;if(shown)glass(shown.n,shown.d).then(still)}};no();new MutationObserver(no).observe(H,{attributes:true,attributeFilter:['class']});
addEventListener('hashchange',()=>{const w=sent();if(torn()&&(hung||!shown))words(hung?'back':'');if(w){hang(w,'sent');scrollTo({top:0,behavior:calm?'instant':'smooth'})}});
window.KID={read,write,room,glass,get state(){return{n,d:[...d()],hung,shown,blob,L:!!L,now}}};
})();
