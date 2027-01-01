/* Amazing Grace on six panes (sermons.html#hymn). The glowing pane is the next note; one tap is one syllable. Nothing sounds before a press. The sound is made here, there is no sound file. A finger that only scrolls past plays nothing. */
(function(){const C=window.CCC,hy=C&&C.$('#hymn');if(!hy)return;const{$,$$,calm}=C,V=window.SERMONS,A=V&&V.api,win=$('.pw',hy),B=$$('.ps button',hy),N=B.map(b=>+b.dataset.n),P=$$('.a',hy),L=$$('.cast .c',hy),W=$$('.vs [data-m]',hy),T=W.map(w=>w.dataset.m.split('-').map(Number)),say=$('[data-say]',hy),first=say.textContent,end=$('.end',hy);
let at=0,whole=false,busy=false,fin=0,late=[];   /* at: the syllable that comes next. busy: the last note is still ringing. whole: every pane is lit */
/* ---- sound: a small organ in an old stone room ---- */
let X=null,out,echo,idle=0,ring=[];
function room(){if(!X){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;try{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    X=new AC({latencyHint:'interactive'});const n=Math.round(X.sampleRate*1.6),b=X.createBuffer(2,n,X.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2.8}
    out=X.createGain();out.gain.value=.22;const lim=X.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=12;lim.attack.value=.002;out.connect(lim);lim.connect(X.destination);echo=X.createConvolver();echo.buffer=b;const w=X.createGain();w.gain.value=.55;echo.connect(w);w.connect(out)}catch(e){X=null;return false}}   /* no sound on this device: the light and the words still play */
  if(X.state!=='running')X.resume().catch(()=>{});clearTimeout(idle);idle=setTimeout(()=>X.suspend(),8000);return true}
function note(m,wait,vol){if(!room())return null;out.gain.cancelScheduledValues(X.currentTime);out.gain.setTargetAtTime(.22,X.currentTime,.004);const t=X.currentTime+(wait||0)+.005,f=440*2**((m-69)/12),g=X.createGain(),O=[];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||1,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+3.5);g.gain.setValueAtTime(0,t+3.52);
  for(const[k,a,ty,ce]of[[1,1,'sine',0],[2,.35,'sine',0],[3,.12,'sine',0],[1,.22,'triangle',3]]){const o=X.createOscillator(),v=X.createGain();o.type=ty;o.frequency.value=f*k;o.detune.value=ce;v.gain.value=a;o.connect(v);v.connect(g);o.start(t);o.stop(t+3.6);O.push(o)}
  g.connect(out);g.connect(echo);const r={g,stop(){const n=X.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,.03);O.forEach(o=>{try{o.stop(n+.25)}catch(e){}})}};ring.push(r);O[0].onended=()=>{ring=ring.filter(x=>x!==r);g.disconnect()};return r}
const hush=()=>{late.splice(0).forEach(clearTimeout);ring.forEach(r=>r.stop());if(X){out.gain.cancelScheduledValues(X.currentTime);out.gain.setTargetAtTime(0,X.currentTime,.07)}};
/* ---- light ---- */
const flash=p=>{for(const e of[P[p],L[p]]){e.classList.add('now');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('now'),330)}};
function glow(){const n=whole?-1:N.indexOf(T[at][0]);P.forEach((e,i)=>{const o=whole||i===n;e.classList.toggle('on',o);L[i].classList.toggle('on',o);B[i].tabIndex=(whole?i===0:o)?0:-1;o&&!whole?B[i].setAttribute('aria-current','step'):B[i].removeAttribute('aria-current')});win.classList.toggle('whole',whole);return n}
/* ---- playing ---- */
function sound(list){if(A)A.stop();return list.map((m,k)=>{const p=N.indexOf(m);if(k)late.push(setTimeout(()=>flash(p),280*k));else flash(p);return note(m,k*.28)})}
function hit(p){if(whole||busy||N[p]!==T[at][0])return{n:sound([N[p]]),back(){}};
  const k=at,n=sound(T[k]);W[k].classList.add('lit');at++;if(at<T.length)glow();else{busy=true;P.forEach((e,i)=>{e.classList.remove('on');L[i].classList.remove('on')});fin=setTimeout(done,1100)}
  return{n,back(){if(at!==k+1||whole)return;clearTimeout(fin);busy=false;at=k;W[k].classList.remove('lit');glow()}}}
function done(){whole=true;busy=false;[0,1,2,3,4,5].forEach(i=>late.push(setTimeout(()=>{P[i].classList.add('on');L[i].classList.add('on')},i*110)));win.classList.add('whole');if(!A||!A.now()[1]){note(67,.1,.5);note(71,.26,.45);note(74,.42,.45)}say.textContent='You played the whole first verse.';
  if(A){const I=V.map((s,i)=>i).filter(i=>V[i][0]>='2026-06-28'&&V[i][0]<='2026-07-19').reverse(),o=$('[data-four]',hy);o.innerHTML=I.map(A.item).join('');A.bind(o)}
  end.hidden=false;if(!calm&&end.animate)end.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-out'});
  late.push(setTimeout(()=>{glow();const r=$('.sv',end)||end;if(r.getBoundingClientRect().bottom>innerHeight-10)r.scrollIntoView({block:'end',behavior:calm?'instant':'smooth'})},1000))}
$('[data-again]',hy).onclick=()=>{hush();clearTimeout(fin);whole=busy=false;at=0;W.forEach(w=>w.classList.remove('lit'));end.hidden=true;say.textContent=first;const n=glow();win.scrollIntoView({block:'center',behavior:calm?'instant':'smooth'});B[n].focus({preventScroll:true})};
/* a mouse, or a finger that is already playing, sounds the moment it touches. The first touch waits until the finger lifts, so scrolling past stays silent; a note that turns out to be a scroll is taken back */
let warm=0,wait=null,live=null,mine=0;const keepWarm=()=>{warm=performance.now()+3500;mine=performance.now()};
B.forEach((b,p)=>{b.addEventListener('pointerdown',e=>{if(e.button)return;if(e.pointerType==='mouse'||performance.now()<warm){live={id:e.pointerId,h:hit(p)};keepWarm()}else wait={id:e.pointerId,x:e.clientX,y:e.clientY}});
  b.addEventListener('pointerup',e=>{if(wait&&wait.id===e.pointerId){const near=Math.hypot(e.clientX-wait.x,e.clientY-wait.y)<12;wait=null;if(near){hit(p);keepWarm()}}else if(X&&X.state!=='running')X.resume().catch(()=>{});if(live&&live.id===e.pointerId)live=null;mine=performance.now()});
  b.addEventListener('pointercancel',e=>{wait=null;if(live&&live.id===e.pointerId){live.h.n.forEach(r=>r&&r.stop());late.splice(0).forEach(clearTimeout);live.h.back();live=null;warm=0}});
  b.addEventListener('click',()=>{if(X&&X.state!=='running')X.resume().catch(()=>{});if(performance.now()-mine>700)hit(p)})});   /* keyboard and screen readers. And a second chance for the sound: where a lifted finger is not enough to start it, a click is */
win.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k='123456'.indexOf(e.key),next=e.key===' '||e.key==='Enter'||e.key==='ArrowRight';if((k<0||!e.key)&&!next)return;e.preventDefault();if(e.repeat)return;
  if(k>=0)hit(k);else if(whole)hit(Math.max(0,B.indexOf(document.activeElement)));else if(!busy)hit(N.indexOf(T[at][0]));const t=B.findIndex(b=>b.tabIndex===0);if(t>=0)B[t].focus({preventScroll:true})});
document.addEventListener('ccc:sermon',()=>{if(A.now()[1])hush()});addEventListener('pagehide',hush);
glow();
})();
