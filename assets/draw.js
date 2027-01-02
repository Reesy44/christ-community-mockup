/* Draw a sound (youth.html). Sixteen bars of glass: a finger draws them, Play plays them from left to right, tall is high. The sound is made here, there is no sound file. A link carries the drawing: youth.html#s= and sixteen heights from 0 to f. */
(function(){const C=window.CCC,S=C&&C.$('#draw');if(!S)return;const{$,$$,calm}=C,N=16,BEAT=.16,NOTES=[55,57,59,62,64,67,69,71],TALL=15;
const st=$('.ds',S),cv=$('canvas',st),x=cv.getContext('2d'),I=$$('input',S),line=$('[data-line]',S),own=line.textContent,say=$('[data-say]',S),play=$('[data-play]',S);if(!x)return;S.hidden=false;
const START=[2,5,8,12,14,11,7,4,5,9,13,10,6,5,3,2];   /* a wave that is already there, so Play works at once */
let goal=START.slice(),cur=goal.map(()=>calm?-1:0),lit=goal.map(()=>0),on=false,seen=calm,W=0,H=0,half=0,p=0,w=0,dpr=1,G=[],raf=0,was=0;
const OFF=52,UP=46,tex=new Image();tex.onload=()=>{G=[];kick()};tex.src='assets/img/pane.webp';
/* ---- the glass: each bar is cut from a tall strip, sea blue at the line, gold at both ends ---- */
const COL=[['#1f6a98','#2a7fab','#1b5c86'],['#2f8ab4','#3d9ac2','#2a779b'],['#7fb4d2','#93c6df','#6aa6c8'],['#f6cf7a','#fbe0a0','#f3c25c'],['#efb236','#f3bd4c','#e79f2b']],CUT=[0,.24,.46,.67,.85,1.02];
function strip(i){const c=document.createElement('canvas'),g=c.getContext('2d'),h=half*2;c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);g.scale(dpr,dpr);const r=k=>{const v=Math.sin((i+1)*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
  for(const up of[-1,1])for(let b=CUT.length-2;b>=0;b--){const a=CUT[b+1]*half+(r(b+(up>0?9:0))-.5)*half*.1,t=(r(b+20+(up>0?9:0))-.5)*w*.7;g.beginPath();g.moveTo(0,half);g.lineTo(0,half+up*(a+t/2));g.lineTo(w,half+up*(a-t/2));g.lineTo(w,half);g.closePath();g.fillStyle=COL[b][Math.floor(r(b+40+up)*3)];g.fill();g.lineWidth=2;g.strokeStyle='#0c131a';g.stroke()}
  g.globalCompositeOperation='multiply';if(tex.naturalWidth)g.drawImage(tex,(i*37)%150,(i*53)%60,90,190,0,0,w,h);g.globalCompositeOperation='source-over';const s=g.createLinearGradient(0,0,w,0);s.addColorStop(0,'rgba(255,255,255,.26)');s.addColorStop(.3,'rgba(255,255,255,0)');s.addColorStop(.75,'rgba(5,12,20,0)');s.addColorStop(1,'rgba(5,12,20,.3)');g.fillStyle=s;g.fillRect(0,0,w,h);return c}
const floor=document.createElement('canvas'),f=floor.getContext('2d');
function size(){const r=st.clientWidth;if(!r)return;W=r;H=st.clientHeight-92;half=H/2-3;p=W/N;w=p-Math.max(4,p*.14);dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round((W+OFF+12)*dpr);cv.height=Math.round((H+92+UP)*dpr);floor.width=Math.ceil(W/4);floor.height=40;G=[];kick()}
const pill=(g,X,Y,a,b)=>{const r=a/2;g.beginPath();g.moveTo(X,Y+r);g.arc(X+r,Y+r,r,Math.PI,0);g.lineTo(X+a,Y+b-r);g.arc(X+r,Y+b-r,r,0,Math.PI);g.closePath()};
function draw(){if(!W)return;if(!G.length)G=goal.map((_,i)=>strip(i));x.setTransform(dpr,0,0,dpr,OFF*dpr,UP*dpr);x.clearRect(-OFF,-UP,W+OFF+12,H+92+UP);f.clearRect(0,0,floor.width,40);
  const m=H/2;x.fillStyle='rgba(190,214,228,.2)';x.fillRect(0,m-.5,W,1);
  for(let i=0;i<N;i++){const X=i*p+(p-w)/2,l=lit[i],k=Math.max(0,cur[i])*(calm?1:1+.07*l),h=Math.min(half,Math.max(w/2,k*half)),rest=goal[i]<2,a=Math.min(1,(rest?.34:on?.86:.5)+l*.5);
    if(l>.02){x.save();x.translate(X+w/2,m);x.scale(w*2.3,h*1.25);const q=x.createRadialGradient(0,0,.1,0,0,1);q.addColorStop(0,`rgba(255,214,130,${.42*l})`);q.addColorStop(1,'rgba(255,214,130,0)');x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()}
    x.save();pill(x,X,m-h,w,h*2);x.clip();x.globalAlpha=a;x.drawImage(G[i],X,m-half,w,half*2);if(l>.02){x.globalCompositeOperation='lighter';x.globalAlpha=.55*l;x.drawImage(G[i],X,m-half,w,half*2)}x.restore();
    x.globalAlpha=Math.min(1,a+.1);pill(x,X,m-h,w,h*2);x.lineWidth=2;x.strokeStyle='#0c131a';x.stroke();x.globalAlpha=1;
    if(!rest){const s=floor.width/W;f.save();pill(f,X*s,20-h/half*19,w*s,h/half*38);f.clip();f.globalAlpha=Math.min(1,(on?.5:.3)+l*.6);f.drawImage(G[i],X*s,1,w*s,38);f.restore()}}
  /* the same bars as light on the floor: drawn small, so they are soft */
  f.globalCompositeOperation='destination-in';const g=f.createLinearGradient(0,0,0,40);g.addColorStop(0,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(0,0,floor.width,40);f.globalCompositeOperation='source-over';
  x.save();x.transform(1,0,-.45,1,0,H+4);x.imageSmoothingQuality='high';x.drawImage(floor,0,0,W,86);x.restore()}
function step(now){raf=0;const dt=Math.min(60,now-was||16);was=now;let more=false;if(run)more=tick(now);
  for(let i=0;i<N;i++){const g=seen?goal[i]/TALL:0,d=g-cur[i];if(calm||Math.abs(d)<.003)cur[i]=g;else{cur[i]+=d*(1-Math.exp(-dt/(drag?38:85)));more=true}if(lit[i]>.01&&!(run&&run.at===i)){lit[i]*=Math.exp(-dt/260);more=true}else if(!(run&&run.at===i))lit[i]=0}
  draw();if(more)kick();else was=0}
const kick=()=>{if(!raf)raf=requestAnimationFrame(step)};
const tell=()=>I.forEach((e,i)=>{e.value=goal[i];e.setAttribute('aria-valuetext',goal[i]<2?'silent':'note '+(pitch(goal[i])+1)+' of 8')});
const pitch=v=>Math.min(7,Math.floor((v-2)/14*8));
/* ---- drawing: sideways draws, up and down scrolls the page ---- */
let drag=null,mine=true;const spot=e=>{const r=st.getBoundingClientRect(),c=Math.max(0,Math.min(N-1,Math.floor((e.clientX-r.left)/p))),v=Math.min(1,Math.abs(e.clientY-r.top-H/2)/half);return[c,Math.round(v*TALL)]};
function touched(){if(!on||!mine){on=mine=true;line.textContent=own}say.textContent='';seen=true}
function put(a,b){touched();const n=Math.abs(b[0]-a[0]);for(let k=0;k<=n;k++){const t=n?k/n:1;goal[a[0]+Math.sign(b[0]-a[0])*k]=Math.round(a[1]+(b[1]-a[1])*t)}kick()}
st.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button){drag=null;return}const s=spot(e);drag={id:e.pointerId,x:e.clientX,y:e.clientY,s,on:e.pointerType==='mouse'};if(drag.on){e.preventDefault();try{st.setPointerCapture(e.pointerId)}catch(x){}put(s,s)}});
st.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on){const a=Math.abs(e.clientX-drag.x),b=Math.abs(e.clientY-drag.y);if(a<6||a<b)return;drag.on=true;try{st.setPointerCapture(e.pointerId)}catch(x){}}const L=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of L.length?L:[e]){const s=spot(q);put(drag.s,s);drag.s=s}});
st.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<11)put(drag.s,drag.s);drag=null;tell()});
st.addEventListener('pointercancel',()=>{drag=null;tell()});st.addEventListener('touchmove',e=>{if(drag&&drag.on&&e.cancelable)e.preventDefault()},{passive:false});
/* keyboard and screen readers: every bar is a slider */
I.forEach((e,i)=>{e.addEventListener('input',()=>{touched();goal[i]=+e.value;tell();kick()});e.addEventListener('keydown',k=>{const d={ArrowLeft:-1,ArrowRight:1}[k.key];if(!d)return;k.preventDefault();const n=I[Math.max(0,Math.min(N-1,i+d))];I.forEach(o=>o.tabIndex=o===n?0:-1);n.focus()})});
/* ---- sound: a soft bell in a stone room (the room is the one of the hymn, hymn.js) ---- */
let X=null,out,echo,idle=0,ring=[];
function room(){if(!X){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;try{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    X=new AC({latencyHint:'interactive'});const n=Math.round(X.sampleRate*1.6),b=X.createBuffer(2,n,X.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2.8}
    out=X.createGain();out.gain.value=.22;const lim=X.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=12;lim.attack.value=.002;out.connect(lim);lim.connect(X.destination);echo=X.createConvolver();echo.buffer=b;const v=X.createGain();v.gain.value=.4;echo.connect(v);v.connect(out)}catch(e){X=null;return false}}
  if(X.state!=='running')X.resume().catch(()=>{});out.gain.cancelScheduledValues(X.currentTime);out.gain.setTargetAtTime(.22,X.currentTime,.004);clearTimeout(idle);idle=setTimeout(()=>X.suspend(),9000);return true}
function note(m,t){const fr=440*2**((m-69)/12),g=X.createGain(),O=[];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+1.2);g.gain.setValueAtTime(0,t+1.22);
  for(const[k,a,ty]of[[1,1,'sine'],[2,.3,'sine'],[1,.3,'triangle']]){const o=X.createOscillator(),v=X.createGain();o.type=ty;o.frequency.value=fr*k;v.gain.value=a;o.connect(v);v.connect(g);o.start(t);o.stop(t+1.25);O.push(o)}
  g.connect(out);g.connect(echo);const r={stop(){const n=X.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,.03);O.forEach(o=>{try{o.stop(n+.25)}catch(e){}})}};ring.push(r);O[0].onended=()=>{ring=ring.filter(q=>q!==r);g.disconnect()}}
const hush=()=>{ring.forEach(r=>r.stop());if(X){out.gain.cancelScheduledValues(X.currentTime);out.gain.setTargetAtTime(0,X.currentTime,.07)}};
/* ---- playing. Each note is set a moment before its bar, so the wave can still be changed while it plays. The light follows the clock of the sound; without sound it runs on its own. ---- */
let run=null;
function tick(now){const a=run.sound&&X.state==='running'&&!run.deaf,t=a?X.currentTime-run.x0:(now-run.t0)/1000-.06;if(!a&&now-run.t0>700)run.deaf=true;if(!a&&!run.deaf&&run.sound)return true; /* the sound machine is still waking up */
  while(run.next<N&&t>run.next*BEAT-.09){const v=goal[run.next];if(a&&v>1)note(NOTES[pitch(v)],Math.max(X.currentTime+.002,run.x0+run.next*BEAT));run.next++}
  const k=Math.floor(t/BEAT);if(k!==run.at&&k>=0&&k<N){run.at=k;lit[k]=goal[k]>1?1:.25}if(k>=N){stop(false);return true}return true}
function stop(cut){if(!run)return;run=null;play.textContent='Play';if(cut)hush();kick()}
play.onclick=()=>{if(run)return stop(true);if(goal.every(v=>v<2)){say.textContent='Draw something first.';return}say.textContent='';on=seen=true;if(window.SERMONS&&SERMONS.api)SERMONS.api.stop();const s=room();run={sound:s,x0:s?X.currentTime+.06:0,t0:performance.now(),next:0,at:-1,deaf:!s};play.textContent='Stop';kick()};
$('[data-clear]',S).onclick=()=>{stop(true);touched();goal.fill(0);tell();kick()};
addEventListener('pagehide',()=>stop(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true)});
/* ---- a link with the drawing in it ---- */
$('[data-send]',S).onclick=async()=>{const u=location.href.split('#')[0].split('?')[0]+'#s='+goal.map(v=>v.toString(16)).join('');if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'A sound for you',text:'I drew a sound for you.',url:u});return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(u);say.textContent='Link copied. Send it to a friend.'}catch(e){say.innerHTML='Copy this link: <a></a>';const a=$('a',say);a.href=a.textContent=u}};
function sent(jump){const m=/^#s=([0-9a-f]{16})$/.exec(location.hash);if(!m)return;stop(true);goal=[...m[1]].map(c=>parseInt(c,16));on=true;mine=false;line.textContent='Someone drew this for you. Press Play.';say.textContent='';tell();
  const go=()=>{S.scrollIntoView({block:'start',behavior:'instant'});return scrollY};if(jump){const y=go();addEventListener('load',()=>{if(Math.abs(scrollY-y)<250)go()},{once:true})}kick()}
tell();sent(true);addEventListener('hashchange',()=>sent(true));
if(window.ResizeObserver)new ResizeObserver(()=>{if(st.clientWidth!==W)size()}).observe(st);size();
if(!seen){if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();seen=true;kick()}},{threshold:.5});o.observe(st)}else seen=true}
S.DRAW={get state(){return{goal:goal.slice(),on,playing:!!run}}};
})();
