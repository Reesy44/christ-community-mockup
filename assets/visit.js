/* Plan a visit: the light from the red door tells the time. Slide the sun, press a time, or pull the light itself across the floor. The times are the coming Sunday's, from data/events.js. Words for "most Sundays" are in the page already. */
(function(){
const C=window.CCC,ph=C&&C.$('.ph'),dial=ph&&C.$('.dial',ph);if(!dial)return;
const{$,$$,H,ny,D,add,fmt,mins,EV}=C,bar=$('.sunbar',dial),li=$$('ol li',dial),st=$('.st',ph),S=$$('.st>div',ph),big=$('.t b',ph),day=$('[data-day]',ph),hint=$('.t em',ph),back=$('.t button',ph),art=$('.art',ph),tall=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
const md={month:'long',day:'numeric'},sd={month:'short',day:'numeric'},W='Worship Gathering',on=(d,n)=>EV.find(e=>e[0]===d&&e[3]===n),after=(d,n)=>EV.find(e=>e[0]>d&&e[3]===n);
const clock=(m,ap)=>{const h=Math.floor(m/60);return(h%12||12)+':'+String(m%60).padStart(2,'0')+(ap===false?'':h<12?' AM':' PM')},short=m=>clock(m).replace(':00',''),n$=(n,w)=>n+' '+w+(n===1?'':'s');
/* ---- which Sunday, and what happens on it ---- */
let M=[540,570,600,675,690],live=false,T=null;
const fill=(i,h,p,small)=>{$('h2',S[i]).textContent=h;$('p',S[i]).innerHTML=p;const b=$('.pl5 h3 b',li[i]).outerHTML;$('.pl5 h3',li[i]).innerHTML=b+h;$('.pl5 p',li[i]).innerHTML=p;li[i].classList.toggle('out',!!small);$$('button small',li[i]).forEach(x=>x.remove());if(small){const s=document.createElement('small');s.textContent=small;$('button',li[i]).append(s)}};
function setup(){live=false;ph.classList.remove('live');$('.athome',ph).hidden=true;$('.ph .lead').hidden=false;const n=ny(),w=D(n.d).getUTCDay(),sun=w?add(n.d,7-w):n.m<720?n.d:add(n.d,7),at=on(sun,'Church at home'),wo=EV.find(e=>e[0]>=sun&&e[3]===W);
  if(at){const p=$('.athome',ph);p.innerHTML=`<b>${sun===n.d?'Today is church at home.':`This Sunday, ${fmt(sun,md)}, is church at home.`}</b> There is no <span style="white-space:nowrap">in-person</span> service. <a href="sermons.html#watch">Join online</a>.${wo?' In\u00a0person\u00a0again:':''}`;p.hidden=false;$('.ph .lead').hidden=true}
  if(!wo)return;const d=wo[0],today=d===n.d,t=today?'today':'this Sunday',lg=on(d,'LifeGroup'),pr=on(d,'Pre-service Prayer'),lu=on(d,'CONNECT Lunch');T=d;live=today&&n.m>=510&&n.m<720;
  const a=[lg?mins(lg[1]):540,pr?mins(pr[1]):570,mins(wo[1]),mins(wo[2]||'11:15'),lu?mins(lu[1]):690];if(a.every((x,i)=>!i||x>a[i-1]))M=a;
  M.forEach((m,i)=>{$('button b',li[i]).textContent=clock(m,false);$('h3 b',li[i]).textContent=clock(m)});
  $('.dh',dial).textContent=today?'Today, '+fmt(d,md):fmt(d);day.textContent=$('.dh',dial).textContent+'.';
  const g=after(d,'LifeGroup'),l=after(d,'CONNECT Lunch');
  lg?fill(0,'LifeGroup',`With Pastor Landon${lg[2]?', until '+short(mins(lg[2])):''}. <a href="groups.html">About LifeGroups</a>`):fill(0,'No LifeGroup '+t,g?`It is back ${fmt(g[0],md)}.`:'The calendar has the next one.',g?'back '+fmt(g[0],sd):'not '+t);
  lu?fill(4,'CONNECT Lunch',`After the service${lu[2]?', until '+short(mins(lu[2])):''}. <a href="connect.html">Get connected</a>`):fill(4,'No lunch '+t,l?`The next CONNECT Lunch is ${fmt(l[0],md)}.`:'CONNECT Lunch is usually on the last Sunday of the month.',l?'next '+fmt(l[0],sd):'not '+t);
  /* on the day itself: the real time, and what is next */
  if(live){ph.classList.add('live');if(!S[5]){S.push(document.createElement('div'));st.append(S[5])}const x=S[5];
    x.say=m=>{const[a,b,w,e,q]=M,hm=clock,s=t=>t.replace(' AM','').replace(' PM','');if(m<a&&lg)return['LifeGroup starts in '+n$(a-m,'minute'),'With Pastor Landon. Worship starts at '+short(w)+'.'];
      if(m<w)return['Worship starts in '+(w-m>60?'1 hour and '+n$(w-m-60,'minute'):n$(w-m,'minute')),m<b?(lg&&m>=a?'LifeGroup is meeting now, with Pastor Landon.':'Prayer before the service starts at '+short(b)+'.'):'Until then, people pray together.'];
      if(m<e)return['We are live now','The service is on at 988 Post Road and online. <a href="https://www.youtube.com/@christcommunitychurchct/live">Watch on YouTube</a>'];
      if(m<q)return['Time together',$('p',S[3]).innerHTML];if(lu)return['CONNECT Lunch',$('p',S[4]).innerHTML];const z=after(d,W);return['Worship is over for today',z?`The next service is ${fmt(z[0])} at ${short(mins(z[1]))}.`:'']}}
}
setup();
/* ---- place on the line (0 to 1000, the five moments evenly spaced) and minutes ---- */
const toM=p=>{const k=Math.min(3,Math.floor(p/250)),x=p/250-k;return M[k]+(M[k+1]-M[k])*x},toP=m=>{m=Math.max(M[0],Math.min(M[4],m));let k=0;while(k<3&&m>=M[k+1])k++;return 250*(k+(m-M[k])/(M[k+1]-M[k]))},idx=m=>{let k=0;while(k<4&&m>=M[k+1])k++;return k},
  az=p=>{p=p/500-1;return tall.matches?.6*p:p<0?.35*p:.75*p};
let L=null,pos=toP(M[2]),goal=pos,mode=live?'now':'rest',raf=0,last=-1;
const said=document.createElement('p');said.className='vh';said.setAttribute('role','status');dial.append(said);
function show(i){S.forEach((s,k)=>s.classList.toggle('on',k===i))}
function mark(i){li.forEach((e,k)=>{e.classList.toggle('on',k===i);$('button',e).setAttribute('aria-pressed',k===i)})}
function words(m){const i=idx(m);if(mode==='now'){const v=S[5],w=v.say(m);v.innerHTML=`<h2>${w[0]}</h2><p>${w[1]}</p>`;big.textContent='It is '+clock(m,false);show(5);mark(i);bar.setAttribute('aria-valuetext',big.textContent+', '+w[0]);back.hidden=true;return}
  big.innerHTML=clock(m).replace(/ ../,'<small>$&</small>');show(i);mark(i);bar.setAttribute('aria-valuetext',short(m)+', '+$('h2',S[i]).textContent.replace(/^[A-Z](?=[a-z])/,x=>x.toLowerCase()));back.hidden=!(live&&mode==='hand');if(mode==='hand')hint.hidden=true;if(i!==last&&mode==='hand'&&document.activeElement!==bar)said.textContent=$('h2',S[i]).textContent+'. '+$('p',S[i]).textContent;last=i}
const round=p=>{for(let i=0;i<5;i++)if(Math.abs(p-i*250)<9)return M[i];return Math.round(toM(p)/5)*5};
function light(p){if(L)L.sun(az(p))}
function put(p){pos=p;bar.value=p;light(p)}
/* ---- moving by itself ---- */
function glide(to,ms,f){cancelAnimationFrame(raf);const a=pos,t0=performance.now();(function go(t){const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-(1-k)**3;put(f?f(k):a+(to-a)*e);if(k<1)raf=requestAnimationFrame(go);else if(f)rest()})(t0)}
function rest(){mode='rest';goal=toP(M[2]);put(goal);words(M[2])}
function send(p){mode='hand';goal=p;cancelAnimationFrame(raf);words(round(p));if(L)L.sun(az(p));glide(p,320)}
function free(p){mode='hand';cancelAnimationFrame(raf);put(goal=Math.max(0,Math.min(1000,p)));words(round(pos))}
const settle=()=>{for(let i=0;i<5;i++)if(pos!==i*250&&(Math.abs(pos-i*250)<28||round(pos)===M[i]))return send(i*250)};
/* ---- the sun, the times, the keyboard ---- */
bar.addEventListener('input',()=>free(+bar.value));bar.addEventListener('change',settle);bar.addEventListener('pointerdown',()=>{mode==='intro'&&rest();cancelAnimationFrame(raf)});
li.forEach((e,i)=>$('button',e).addEventListener('click',()=>send(i*250)));
bar.addEventListener('keydown',e=>{const m=round(goal),i=idx(m),k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];let p;if(k)p=toP(Math.max(M[0],Math.min(M[4],m+5*k)));else if(e.key==='PageUp')p=Math.min(4,i+1)*250;else if(e.key==='PageDown')p=(m>M[i]?i:Math.max(0,i-1))*250;else if(e.key==='Home')p=0;else if(e.key==='End')p=1000;else return;e.preventDefault();send(p)});
back.addEventListener('click',()=>{mode='now';const m=ny().m;words(m);glide(goal=toP(m),320);bar.focus({preventScroll:true})});
/* ---- pulling the light across the floor: it goes where the finger goes, and the sun goes the other way ---- */
let g=null;art.addEventListener('pointerdown',e=>{if(e.button||!ph.classList.contains('clock'))return;g={x:e.clientX,y:e.clientY,p:pos,on:false,id:e.pointerId}});
art.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const x=e.clientX-g.x;if(!g.on){if(Math.abs(x)<7||Math.abs(x)<Math.abs(e.clientY-g.y))return;g.on=true;g.x=e.clientX;if(mode==='intro')rest();g.p=pos;try{art.setPointerCapture(e.pointerId)}catch(z){}return}free(g.p-x/(art.clientHeight*(tall.matches?.67:.73))*1000)});
for(const e of['pointerup','pointercancel'])art.addEventListener(e,()=>{if(g&&g.on)settle();g=null});art.addEventListener('dragstart',e=>e.preventDefault());
/* ---- start ---- */
function now(){if(mode!=='now')return;const m=ny().m;if(m>=720)return;words(m);put(goal=toP(m))}
/* A page can stay open. At 8:30 on a Sunday the real time takes over, and at noon, or on another day, the next Sunday comes. A sun held by hand stays where it is. */
const stand=()=>{const n=ny();return n.d+(D(n.d).getUTCDay()?'':n.m<510?'a':n.m<720?'b':'c')};let was=stand();
function tick(){if(document.hidden)return;if(stand()===was)return now();was=stand();const hand=mode==='hand';cancelAnimationFrame(raf);setup();last=-1;if(hand)words(round(pos));else if(live){mode='now';now()}else rest()}
if(live)now();else words(M[2]);setInterval(tick,15000);document.addEventListener('visibilitychange',tick);addEventListener('pageshow',e=>e.persisted&&tick());
C.light(l=>{L=l;ph.classList.add('clock');light(pos);let seen=1;try{seen=sessionStorage.getItem('ccc-clock');sessionStorage.setItem('ccc-clock',1)}catch(e){}
  /* once a visit the sun slides back to 9:30 and returns to 10:00 by itself: the light, the time and the words go with it. That is the hint. */
  if(!seen&&mode==='rest'&&scrollY<80)setTimeout(()=>{if(mode!=='rest')return;mode='intro';glide(0,2600,k=>{const p=500-250*Math.sin(Math.PI*k)**2;words(round(p));return p})},900)});
tall.addEventListener('change',()=>light(pos));
const plain=()=>{if(H.classList.contains('nogl')){ph.classList.remove('clock');cancelAnimationFrame(raf);L=null}};new MutationObserver(plain).observe(H,{attributes:true,attributeFilter:['class']});plain();
/* ---- the latest message from a Sunday in the building: not church at home, not Christmas Eve ---- */
const V=window.SERMONS,hd=$('[data-heard]');if(V&&V.api&&hd){const i=V.findIndex(s=>D(s[0]).getUTCDay()===0&&!/(at|@) home/i.test(s[1]));if(i>=0){hd.innerHTML=V.api.item(i);V.api.bind(hd)}}
/* ---- send this to someone ---- */
const sh=$('[data-share]'),out=$('.sent');if(sh){sh.hidden=false;sh.onclick=async()=>{const url=location.href.split(/[?#]/)[0];
  if(navigator.share)try{await navigator.share({title:document.title,text:'Plan a visit to Christ Community Church in Darien (design mockup)',url});return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);out.textContent='The link is copied. Paste it into a message.'}catch(e){out.textContent='Copy this link: '+url}}}
})();
