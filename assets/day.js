/* The sanctuary keeps Darien time. SUN (the formula, today's sunrise and sunset) is set by the small script at the top of the page.
   This file moves the sun: to now, by hand along the brass line, or once after dark from the last sun of the day to the candles. */
(function(){
const C=window.CCC,S=window.SUN,hero=C&&C.$('.hero');if(!hero||!S)return;
const{$,H,ny}=C,box=$('.sun',hero),bar=$('input',box),lab=$('button',box),txt=$('span',lab),back=$('u',lab),cv=$('canvas',hero);
const lo=Math.round(S.noon/5)*5-540,hi=lo+1080,clock=m=>{m=(Math.round(m)+1440)%1440;if(!(m%720))return m?'Noon':'Midnight';const h=Math.floor(m/60);return(h%12||12)+(m%60?':'+String(m%60).padStart(2,'0'):'')+(h<12?' AM':' PM')};
const pos=m=>m<lo?hi:Math.min(hi,m);                 // after midnight the sun waits at the night end of the line
let L=null,mode='now',cur=S.now,goal=cur,raf=0,last=0,hint=false,still='',run=null,finger=false,dim=-1;const scrim=$('.scrim',hero);
const ses={get(){try{return sessionStorage.getItem('ccc-sun')}catch(e){return 1}},set(){try{sessionStorage.setItem('ccc-sun','1')}catch(e){}}};
hint=!ses.get();
const near=(a,b)=>Math.abs(a-b)<=2.5;
function words(m){if(mode==='now')return clock(m)+' in Darien';
  return near(m,S.rise)?clock(S.rise)+', sunrise':near(m,S.set)?clock(S.set)+', sunset':m===600?'10 AM, when Sunday worship starts':near(m,S.noon)?clock(S.noon)+', the sun at its highest':clock(m)+' in Darien'}
function say(m){const w=words(m)+(hint&&mode==='now'?'. Slide the sun':'');if(txt.textContent!==w)txt.textContent=w;bar.setAttribute('aria-valuetext',words(m));back.hidden=mode!=='hand'}
function put(m){ // the light itself
  const v=S.at(m),e=Math.max(0,Math.min(1,(v[0]+8)/7)),n=Math.round((1-e*e*(3-2*e))*40)/40;if(n!==dim){dim=n;scrim.style.setProperty('--n',n)} // after dark the shade behind the words thins, so the candles show through
  if(L){L.day={el:v[0],az:v[1]};return}
  if(H.classList.contains('nogl'))swap(S.name(m))}
function swap(n){if(n===still)return;still=n;const o=C.$$('.still',hero),i=new Image(),src=S.src(n);if(o.length&&o[o.length-1].getAttribute('src')===src)return;
  i.className='still over';i.alt='';i.onload=()=>{if(still!==n)return;cv.before(i);requestAnimationFrame(()=>requestAnimationFrame(()=>i.classList.add('in')));setTimeout(()=>{if(still!==n)return;const k=C.$$('.still',hero);i.alt=k[0].alt||i.alt;k.forEach(x=>x!==i&&x.remove())},C.calm?0:450)};i.src=src}
/* ---- moving ---- */
function step(t){raf=0;const dt=Math.min(60,t-(last||t-16));last=t;
  if(run){run.t+=dt/1000;const m=run.at(run.t);cur=m;bar.value=pos(m);txt.textContent=m>S.set-3&&m<S.set+6?clock(S.set)+', sunset':clock(m)+' in Darien';put(m);if(run.t>=run.end){const f=run.to;run=null;if(f==='now')now(false);else{mode='hand';goal=cur=f;bar.value=f;say(f);put(f)}}}
  else{const d=goal-cur;cur=Math.abs(d)<.4?goal:cur+d*(1-Math.exp(-dt/(mode==='now'?260:90)));if(mode==='now')bar.value=pos(cur);put(cur)}
  const on=run||cur!==goal;bar.step=run||on&&mode==='now'?'any':5;if(on)raf=requestAnimationFrame(step);else last=0}
const go=()=>{if(!raf)raf=requestAnimationFrame(step)};
function now(slow){run=null;mode='now';goal=ny().m;if(!slow||!L){cur=goal;bar.value=pos(cur);put(cur)}say(goal);if(cur!==goal)go()}
/* ---- by hand ---- */
function hand(){ses.set();hint=false;run=null;mode='hand';let v=+bar.value;if(finger&&Math.abs(v-600)<=10)bar.value=v=600;goal=v;say(v);if(L)go();else{cur=v;put(v)}}
bar.min=lo;bar.max=hi;bar.style.setProperty('--r',(S.rise-lo)/1080);bar.style.setProperty('--s',(S.set-lo)/1080);
bar.addEventListener('pointerdown',()=>{finger=true;ses.set()});addEventListener('pointerup',()=>{finger=false});addEventListener('pointercancel',()=>{finger=false});
bar.addEventListener('input',hand);
bar.addEventListener('keydown',e=>{const k={PageUp:60,PageDown:-60}[e.key];if(!k)return;e.preventDefault();bar.value=Math.max(lo,Math.min(hi,+bar.value+k));finger=false;hand()});
for(const e of['touchstart','touchmove'])bar.addEventListener(e,x=>x.stopPropagation(),{passive:true}); // the finger moves the sun, not the camera
lab.addEventListener('click',()=>{ses.set();hint=false;now(true)});
setInterval(()=>{if(mode==='now'&&!run&&!raf&&!document.hidden)now(true)},20000);
/* ---- the last sun, then the candles ---- */
function show(to){ // minutes of the day against seconds: 2 s of low sun, 3.6 s while it goes and the candles catch, then the clock runs on
  ses.set();const end=to==='now'?(S.now<S.set-30?hi:S.now):to,K=[[0,S.set-22],[.5,S.set-20],[2.2,S.set-4],[5.9,Math.min(end,S.dark||S.set+60)],[7.1,Math.max(end,Math.min(end,S.dark))]];
  mode='show';hint=true;run={t:0,end:K[4][0],to,at(t){let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];let x=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));if(i===4)x=1-(1-x)**2;return a[1]+(b[1]-a[1])*x}};
  put(S.set-22);bar.value=S.set-22;back.hidden=true;go()}
/* ---- start ---- */
if(S.show){mode='show';cur=S.set-22;bar.value=cur;txt.textContent=clock(cur)+' in Darien'}
else if(S.ask){mode='hand';hint=false;cur=goal=hi;bar.value=hi;say(hi)}else now(false);
box.hidden=false;
C.light(l=>{L=l;if(S.show){S.show=false;show(S.ask?hi:'now')}else put(cur)});
const plain=()=>{if(!H.classList.contains('nogl'))return;L=null;if(run||S.show){run=null;S.show=false;if(S.ask){mode='hand';hint=false;cur=goal=hi;bar.value=hi;say(hi);put(hi)}else now(false)}else put(cur)};
new MutationObserver(plain).observe(H,{attributes:true,attributeFilter:['class']});plain();
addEventListener('hashchange',()=>{if(location.hash!=='#candles')return;scrollTo({top:0});if(L)show(hi);else{mode='hand';hint=false;cur=goal=hi;bar.value=hi;say(hi);put(hi)}});
matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').addEventListener('change',()=>{if(!L){still=null;put(cur)}});
/* ---- where the window is on a wide screen, so noon stands over its tip; and a darker bar while the glass passes behind the menu ---- */
const top=$('.top'),fit=()=>{const as=innerWidth/Math.max(1,$('.stage',hero).clientHeight);box.style.setProperty('--x',50+25*Math.max(0,Math.min(1,(as-.85)/.75))+'%')};fit();addEventListener('resize',fit);
const deep=()=>{const r=hero.getBoundingClientRect(),p=-r.top/Math.max(1,r.height-innerHeight);top.classList.toggle('overglass',p>.15&&!H.classList.contains('nogl'))};addEventListener('scroll',deep,{passive:true});deep();
})();
