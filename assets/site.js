(function(){
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)],H=document.documentElement;
const store={get(k,d){try{const v=localStorage.getItem('ccc-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('ccc-'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---- clock in Darien ---- */
const q=new URLSearchParams(location.search).get('now'); // for testing: ?now=2027-01-03T10:20
function ny(){ if(q){const[d,t]=q.split('T');return{d,m:(+t.slice(0,2))*60+ +t.slice(3,5)}} const p={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);return{d:`${p.year}-${p.month}-${p.day}`,m:p.hour*60+ +p.minute}}
const D=s=>new Date(s+'T12:00:00Z'),iso=d=>d.toISOString().slice(0,10),add=(s,n)=>{const d=D(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)},fmt=(s,o)=>D(s).toLocaleDateString('en-US',Object.assign({timeZone:'UTC'},o||{weekday:'long',month:'long',day:'numeric'}));
const T=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);const a=h<12?'AM':'PM';h=h%12||12;return h+(m?':'+String(m).padStart(2,'0'):'')+' '+a},mins=t=>+t.slice(0,2)*60+ +t.slice(3);
const EV=window.EVENTS||[];
/* A page can stay open overnight, or until the service starts. Everything that depends on the day, or on whether the service is live, goes through daily(f): f runs now, and again when that changes (see the end of this file). */
const jobs=[],daily=f=>{f();jobs.push(f)};
/* anything with data-from / data-until shows only between those two dates in Darien */
daily(()=>$$('[data-from],[data-until]').forEach(e=>{const d=ny().d;e.hidden=!!(e.dataset.from&&d<e.dataset.from||e.dataset.until&&d>e.dataset.until)}));
function sunday(){const n=ny();let d=n.d;for(let i=0;i<60;i++){const w=D(d).getUTCDay();if(w===0){const e=EV.filter(x=>x[0]===d);const home=e.find(x=>/at home/i.test(x[3])),wo=e.find(x=>x[3]==='Worship Gathering');if(!(i===0&&n.m>=(wo?mins(wo[2]):705))&&(home||wo||!EV.length))return{d,home:!!home,start:wo?wo[1]:'10:00',end:wo?wo[2]:'11:15',today:i===0,live:i===0&&n.m>=595&&n.m<(wo?mins(wo[2]):675)}}d=add(d,1)}return null}
$$('[data-sunday]').forEach(el=>{const most=el.innerHTML;daily(()=>{const s=sunday();if(!s){el.innerHTML=most;return}const day=s.today?'Today':fmt(s.d);
  el.innerHTML=s.live?`<b>We are live now.</b> ${s.home?'Church at home today, online only.':'The service is on at 988 Post Road and online.'}<span class="cm"> <a href="https://www.youtube.com/@christcommunitychurchct/live" style="color:inherit">Watch on YouTube</a></span>`:s.home?`<b>${day}: church at home.</b> No <span style="white-space:nowrap">in-person</span> service this Sunday. Join online. In person again on ${fmt(EV.find(x=>x[0]>s.d&&x[3]==='Worship Gathering')?.[0]||add(s.d,7),{month:'long',day:'numeric'})} at 10 AM.`:`<b>${day} <span style="white-space:nowrap">at ${T(s.start)}</span></b>, 988 Post Road, Darien.<span class="cm"> Can't make it? Watch online.</span>`})});
/* ---- menu ---- */
const dl=$('dialog.menu'),shut=()=>{if(dl.open)dl.close()};$$('[data-menu]').forEach(b=>b.onclick=()=>{if(dl.open)return dl.close();dl.showModal();dl.focus()}); // the whole menu takes the focus, so a finger sees no ring; the first Tab shows it
addEventListener('pagehide',shut);addEventListener('pageshow',e=>{if(e.persisted)shut()}); // after Back the page is there, not the menu
const bar=$('.bar'),edge=()=>{const h=$('.hero')?innerHeight*($('.nogl')?.8:1.95):60;bar.classList.toggle('on',scrollY>(H.classList.contains('nogl')&&$('.hero')?60:h));$('.top').classList.toggle('dark',!!$('.hero,.ph[data-look=night],.ph[data-look=dusk]')&&!bar.classList.contains('on'));if(!look)look=requestAnimationFrame(under)};
/* The bar takes the light of the room under it: dark in the evening rooms, white by day. [what, from, to]: the part of it that is dark, in its own height (or in px from 2 up) */
let look=0;const DARK=[['.deep,.lamp,.xm,footer.out,.ph[data-look=night],.ph[data-look=dusk]',0,1],['.dusk',.45,1],['.dawn',0,.35],['.ph[data-look=dusk]+main>.b:first-child:not(.deep)',0,90]].flatMap(([q,a,b])=>$$(q).map(e=>[e,a,b]));
function under(){look=0;const y=bar.getBoundingClientRect().bottom+2;bar.classList.toggle('nite',DARK.some(([e,a,b])=>{const r=e.getBoundingClientRect(),h=r.height;return y>=r.top+(a>1?a:a*h)&&y<r.top+(b>1?b:b*h)}))}
addEventListener('scroll',edge,{passive:true});addEventListener('resize',edge);
/* ---- the light ---- */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stage=$('[data-light]');
/* no 3D, or not any more. The walk may have been half way: the first words go back to where they stood, and whoever reads further down keeps the same words under the eyes when the long hero becomes short. */
function plain(lost){const h=$('.hero'),at=h&&lost&&scrollY>0&&[...$$('.room>*'),...$$('footer>*')].find(e=>e.getBoundingClientRect().bottom>80),y=at&&at.getBoundingClientRect().top;H.classList.add('nogl');
  ['.s1','.s2','.s3','.scrim'].forEach(q=>{const e=h&&$(q,h);if(e)for(const p of['opacity','visibility','transform'])e.style[p]=''});
  if(at)scrollTo({top:y<innerHeight*.9?scrollY+at.getBoundingClientRect().top-y:0,behavior:'instant'});edge()}
/* The crash guard. 'try' stands in the store as long as a page with 3D is on the screen: written once a second, taken away when the page is left, hidden or closed.
   Whoever finds it knows that the page before it died, and shows the still picture for a day. In another tab the page may be alive right now: then the time in it moves on. */
let tab=0;try{tab=sessionStorage.getItem('ccc-tab')||Math.random().toString(36).slice(2);sessionStorage.setItem('ccc-tab',tab)}catch(e){}
const tried=m=>!!m&&m.state==='try'&&Date.now()-m.at<864e5;
async function died(){const a=store.get('gl',0);if(!tried(a))return false;if(a.tab===tab||Date.now()-a.at>3e3)return true;await new Promise(r=>setTimeout(r,1300));const b=store.get('gl',0);return tried(b)&&b.at===a.at}
async function light(){
  if(!stage)return edge(); const home=stage.dataset.light==='sanctuary',cv=$('canvas',stage);
  if(calm||location.hash==='#still'||await died())return plain();
  let L,stop=false,lost=false,woke=0,ql=1,beat=0; const arm=()=>{if(!lost&&!document.hidden)store.set('gl',{state:'try',at:Date.now(),tab})},ok=()=>{clearInterval(beat);beat=0;if(!lost)store.set('gl',0)},watch=()=>{if(stop)return;arm();if(!beat)beat=setInterval(arm,1000)};
  watch();document.addEventListener('visibilitychange',()=>{if(document.hidden)ok();else{woke=Date.now();watch()}});
  /* leaving: give the picture memory back at once (Safari is slow to do it alone). Coming back with Back: take it again. */
  addEventListener('pagehide',()=>{ok();if(L&&!stop)L.rest()});addEventListener('pageshow',e=>{if(e.persisted){watch();if(L&&!stop){L.setQuality(ql);kick()}}});
  try{L=await Light(cv,{mode:stage.dataset.light,glass:stage.dataset.glass,look:stage.dataset.look})}catch(e){stop=true;ok();return plain()}
  /* the phone took the 3D away while someone was looking: stills for the next hour. Just back from another app it means nothing. */
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(stop)return;stop=true;ok();if(!document.hidden&&Date.now()-woke>3e3){lost=true;store.set('gl',{state:'try',at:Date.now()-828e5})}cv.classList.remove('go');plain(true)});
  edge(); let vis=true,px=0,py=0,tx=0,ty=0,n=0,acc=0,prev=0,t0=performance.now(),pr=0;
  const box=home?$('.hero'):stage,s=home?[$('.s1'),$('.s2'),$('.s3'),$('.scrim')]:null;
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(box);
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){L.swing=.22;drift=0;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}},{passive:true});
  /* a finger: on the home page it turns the view. In a room the coloured light goes where the finger goes, coasts a little and stays there. swing: see light.js */
  const lim=x=>Math.max(-1,Math.min(1,x)),dir=home?160:-160;let sx=null,lx=0,lt=0,fv=0,drift=0,held=false;L.swing=matchMedia('(pointer:coarse)').matches?.45:.22;
  stage.addEventListener('touchstart',e=>{const x=e.touches[0].clientX;if(e.target.closest('input,button')){sx=null;return}L.swing=.45;held=true;drift=fv=0;tx=home?tx:px;sx=x-tx*dir;lx=x;lt=e.timeStamp},{passive:true});
  stage.addEventListener('touchmove',e=>{if(sx===null)return;const x=e.touches[0].clientX,d=e.timeStamp-lt;tx=lim((x-sx)/dir);if(d>0){fv=fv*.5+(x-lx)/d*.5;lx=x;lt=e.timeStamp}},{passive:true});
  stage.addEventListener('touchend',e=>{held=false;if(!home&&sx!==null&&e.timeStamp-lt<60)tx=lim(tx+fv*130/dir)},{passive:true});stage.addEventListener('touchcancel',()=>held=false,{passive:true});
  /* once a visit, in the first room, the light drifts out and back by itself. With a finger there are words with it, until somebody has moved the light once. */
  let tip=null;const told=()=>{if(!tip)return;const e=tip;tip=null;e.classList.remove('in');setTimeout(()=>e.remove(),450)},tell=()=>{if(!matchMedia('(pointer:coarse) and (max-width:760px),(pointer:coarse) and (max-aspect-ratio:1/1)').matches||store.get('drag',0)||scrollY>200)return;tip=document.createElement('p');tip.className='tip';tip.setAttribute('aria-hidden','true');tip.innerHTML='<i></i>Drag the light';stage.append(tip);tip.offsetWidth;tip.classList.add('in');setTimeout(told,6000)};
  if(!home){let hx=0,moved=false;stage.addEventListener('touchstart',e=>{hx=e.touches[0].clientX},{passive:true});stage.addEventListener('touchmove',e=>{if(moved||sx===null||Math.abs(e.touches[0].clientX-hx)<9)return;moved=true;store.set('drag',1);told()},{passive:true})}
  if(!home)setTimeout(()=>{let seen=1;try{seen=sessionStorage.getItem('ccc-drift');if(!seen&&!tx&&L.az===null)sessionStorage.setItem('ccc-drift',1)}catch(e){}if(!seen&&!tx&&L.az===null){drift=performance.now();tell()}},900);
  let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw||!matchMedia('(pointer:coarse)').matches){rw=innerWidth;L.resize()}});
  const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};let raf=0;const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  function loop(now){raf=0;window.__loops=(window.__loops||0)+1;if(stop||!vis||document.hidden||dl.open)return; // nothing is drawn behind the open menu
    const dt=now-prev;prev=now;if(dt<200&&n<400){acc+=dt;n++;if(n%50===0){if(acc/50>42&&ql>.75){ql*=.74;L.setQuality(ql)}acc=0}} // softer only for a device that cannot hold 24 a second. A steady 30 (a phone saving power) stays sharp.
    if(drift){const k=(now-drift)/2400;tx=k<1?.7*Math.sin(Math.PI*Math.max(0,k))**2:0;if(k>=1)drift=0}
    px+=(tx-px)*(home?.05:held?.2:.08);py+=(ty-py)*.05;let g=0;
    if(home){const r=box.getBoundingClientRect();g=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));pr+=(g-pr)*(Math.abs(g-pr)>.3?1:.16);if(Math.abs(g-pr)<.0004)pr=g;
      const a=1-ease(.03,.14,pr),b=ease(.17,.23,pr)*(1-ease(.36,.42,pr)),c=ease(.78,.90,pr);s[0].style.opacity=a;s[0].style.visibility=a<.02?'hidden':'';s[0].style.transform=`translateY(${(1-a)*-40}px)`;s[1].style.opacity=b;s[1].style.visibility=b<.02?'hidden':'';s[2].style.opacity=c;s[2].style.visibility=c<.02?'hidden':'';s[3].style.opacity=a}
    L.draw((now-t0)/1000+7,pr,px,py);if(!cv.classList.contains('go')){cv.classList.add('go');document.dispatchEvent(new Event('ccc:light'))}kick()}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});dl.addEventListener('close',kick);window.__L=L;kick();
}
light();
/* ---- events ---- */
const kind=n=>/at home/i.test(n)?'h':/Worship|Eve|Easter/.test(n)?'w':/Youth/.test(n)?'y':/Pray/.test(n)?'p':'o',link={'Worship Gathering':'visit.html','Sound Youth':'youth.html','CONNECT Lunch':'connect.html','LifeGroup':'groups.html','Day of Prayer':'prayer.html','Pre-service Prayer':'prayer.html',"Men's Breakfast":'men-women.html','Church at home':'sermons.html#watch'};
const say={'Church at home':'No in-person service. Join online.','CONNECT Lunch':'After the service','Pantry Sunday':'Bring food, personal care items or baby supplies for the church pantry','Day of Prayer':'All day','LifeGroup':'With Pastor Landon, before the service'};
const row=e=>`<li><span class="d">${fmt(e[0],{weekday:'long',month:'long',day:'numeric'})}</span><span><b>${link[e[3]]?`<a style="color:inherit" href="${link[e[3]]}">${esc(e[3])}</a>`:esc(e[3])}</b>${say[e[3]]?`<br><span class="d">${say[e[3]]}</span>`:''}</span><span class="d">${e[1]?T(e[1])+(e[2]?' to '+T(e[2]):''):''}</span></li>`;
/* <span data-when="Sound Youth">words if there is no date yet</span> */
daily(()=>$$('[data-when]').forEach(el=>{const n=ny(),e=EV.find(x=>x[3]===el.dataset.when&&(x[0]>n.d||x[0]===n.d&&(!x[2]||n.m<mins(x[2]))));if(e)el.textContent=(e[0]===n.d?'Next: today':'Next: '+fmt(e[0]))+(e[1]?' at '+T(e[1]):'')+'.'}));
daily(()=>$$('[data-next]').forEach(ul=>{const n=ny().d,seen={},max=+ul.dataset.next,L=[];for(const e of EV){if(e[0]<n||/Pre-service|Decorations/.test(e[3])||seen[e[3]])continue;seen[e[3]]=1;L.push(e);if(L.length>=max)break}ul.innerHTML=L.map(row).join('')||'<li>See the full calendar for what is next.</li>'}));
/* the week and the month: assets/week.js */
/* ---- sermons: the player at the foot of the screen, the rows with a play button, and the search ----
   SV.api: item(i) makes a row, bind(el) wakes its buttons, play(i) plays or pauses, stop() pauses, now() is [which, is it playing]. 'ccc:sermon' fires on document whenever that changes. */
const SV=window.SERMONS;if(SV){const B='https://t.subsplash.com/r/';let au=null,cur=-1,from=0,bad=false,r=0;const dead=v=>{bad=v;[b15,f30,rg].forEach(e=>e.disabled=v)},pl=document.createElement('div');pl.className='pl';pl.setAttribute('role','region');pl.setAttribute('aria-label','Player');
  pl.innerHTML='<button class="pp" aria-label="Play"></button><div class="nm"><b></b><span class="t"></span></div><div class="tr"><button aria-label="Back 15 seconds">-15</button><input type="range" class="sunbar" min="0" max="1000" value="0" aria-label="Position"><button aria-label="Forward 30 seconds">+30</button><button aria-label="Speed: 1x">1x</button></div><button class="x" aria-label="Stop and close the player"></button>';document.body.append(pl);
  const[b15,f30,sp]=$$('.tr button',pl),pp=$('.pp',pl),rg=$('input',pl),tt=$('.t',pl),mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),len=()=>SV[cur]&&SV[cur][3]||au&&au.duration||1,on=()=>!!au&&cur>=0&&!au.paused;
  const mark=()=>{const o=on();$$('.sv').forEach(x=>{const y=o&&+x.dataset.i===cur,z=$('button',x);x.classList.toggle('on',y);z.setAttribute('aria-label',z.getAttribute('aria-label').replace(/^(Play|Pause)/,y?'Pause':'Play'))});pl.classList.toggle('on',o);pp.setAttribute('aria-label',o?'Pause':'Play');document.dispatchEvent(new Event('ccc:sermon'))};
  const at=()=>{const k=au.currentTime/len();rg.value=k*1000;rg.style.setProperty('--p',Math.min(100,k*100)+'%');tt.textContent=mm(au.currentTime)+' of '+mm(len());rg.setAttribute('aria-valuetext',tt.textContent)},keep=()=>{if(cur>=0&&au.currentTime>5)store.set('last',[SV[cur][0]+SV[cur][1],au.currentTime])};
  /* the page ends above the bar, however tall the bar is */
  const room=()=>{const h=pl.offsetHeight;document.body.style.paddingBottom=h?h+'px':'';H.style.scrollPaddingBottom=h?h+12+'px':''};if(window.ResizeObserver)new ResizeObserver(room).observe(pl);
  const go=()=>{const p=au.play();p&&p.catch(mark)};
  function play(i){if(!au){au=new Audio();au.preload='none';['play','pause','ended'].forEach(e=>au.addEventListener(e,mark));au.addEventListener('pause',keep);au.addEventListener('loadedmetadata',()=>{if(from&&from<len()-20)au.currentTime=from;from=0});au.addEventListener('waiting',()=>{if(!bad)tt.textContent='Loading'});
      au.addEventListener('error',()=>{if(cur<0)return;dead(true);au.pause();tt.innerHTML='Could not load. Check the connection, or listen in the <a href="https://subsplash.com/christcommunityct">church app</a>.';mark()});
      au.addEventListener('timeupdate',()=>{if(cur<0||bad)return;at();if(Math.floor(au.currentTime)%5===0)keep()})}
    if(i===cur&&!bad){au.paused?go():au.pause();return}
    cur=i;dead(false);const s=SV[i],l=store.get('last');from=l&&l[0]===s[0]+s[1]&&l[1]>20?l[1]:0;au.src=B+s[4];au.playbackRate=au.defaultPlaybackRate;rg.value=0;rg.style.setProperty('--p','0%');$('b',pl).textContent=s[1];tt.textContent='Loading';pl.classList.add('show');room();go();
    if('mediaSession'in navigator)try{const m=navigator.mediaSession;m.metadata=new MediaMetadata({title:s[1],artist:s[2]||'Christ Community Church',album:'Christ Community Church, Darien'});m.setActionHandler('seekbackward',()=>b15.click());m.setActionHandler('seekforward',()=>f30.click())}catch(e){}}
  const stop=()=>{if(on())au.pause()};
  pp.onclick=()=>play(cur);b15.onclick=()=>{au.currentTime=Math.max(0,au.currentTime-15)};f30.onclick=()=>{au.currentTime=Math.min(len()-1,au.currentTime+30)};sp.onclick=()=>{r=(r+1)%4;au.defaultPlaybackRate=au.playbackRate=[1,1.25,1.5,.85][r];sp.textContent=au.playbackRate+'x';sp.setAttribute('aria-label','Speed: '+au.playbackRate+'x')};rg.oninput=()=>{au.currentTime=rg.value/1000*len();at()};
  $('.x',pl).onclick=()=>{const b=$$(`.sv[data-i="${cur}"] button`).find(x=>x.offsetParent);keep();au.pause();cur=-1;au.removeAttribute('src');au.load();pl.classList.remove('show');room();mark();b&&b.focus({preventScroll:true})};
  /* short months on a phone: date, name and length stay on one line; on the smallest screens the date stands alone */
  const item=i=>{const s=SV[i];return`<div class="sv" data-i="${i}"><button aria-label="Play ${esc(s[1])}"></button><div><b>${esc(s[1]).replace(/ - /g,'\u00a0- ')}</b><span>${fmt(s[0],{month:innerWidth<700?'short':'long',day:'numeric',year:'numeric'}).replace(/ /g,'\u00a0')}${s[2]?', '+esc(s[2]).replace(/([^,\s]) /g,'$1\u00a0'):''}${s[3]?',\u00a0'+Math.round(s[3]/60)+'\u00a0min':''}</span></div></div>`};
  const bind=r=>{$$('.sv button',r).forEach(b=>b.onclick=()=>play(+b.parentNode.dataset.i));if(cur>=0)mark()};$$('[data-latest]').forEach(e=>{e.innerHTML=Array.from({length:+e.dataset.latest},(_,i)=>item(i)).join('');bind(e)});
  SV.api={item,bind,play,stop,now:()=>[cur,on()]};
  const list=$('#sl');if(list){let f='',sr='',n=12;const cs=$('#sc'),yrs=[...new Set(SV.map(s=>s[0].slice(0,4)))];cs.innerHTML=['',...yrs].map(x=>`<button aria-pressed="${!x}" data-f="${x}">${x||'All years'}</button>`).join('');
    const draw=()=>{const w=sr.toLowerCase().split(/\s+/).filter(Boolean),R=SV.map((s,i)=>i).filter(i=>{const s=SV[i];return s[0].startsWith(f)&&w.every(x=>(s[1]+' '+s[2]+' '+s[5]+' '+fmt(s[0],{month:'long',year:'numeric'})).toLowerCase().includes(x))});list.innerHTML=R.slice(0,n).map(item).join('')||'<p>No message matches. Try one word from the title, or a month.</p>';$('#sn').textContent=R.length+(R.length===1?' message':' messages')+(f?' in '+f:'');$('#sm').hidden=R.length<=n;bind(list)};
    $$('button',cs).forEach(b=>b.onclick=()=>{f=b.dataset.f;n=12;$$('button',cs).forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});$('#sq').oninput=e=>{sr=e.target.value;n=12;draw()};$('#sm').onclick=()=>{const a=n;n+=12;draw();const b=$$('.sv button',list)[a];b&&b.focus({preventScroll:true})};draw()}}
/* ---- ten minutes ---- */
const tm=$('#tm');if(tm){const FULL=600,HALF=432e5,tb=$('#tb'),tw=$('#tw'),P=$('#panes'),pn=$('#pn');let left=FULL,end=0,iv=null,lit=store.get('ten',[]);
  /* the picture, pane 1 to 64: a gold cross over green hills under a deep blue sky. Only the numbers of the lit panes are kept, so a picture half done stays. */
  const PIC='NGGNNNGGNNMMGGMMMGGGGGGMPPPGGPPPLLLGGLLLHOHGGHOHggdGGdggdddggddd',COL={N:'#1d4f86',M:'#2a779b',P:'#7fb4d2',L:'#b9dbe6',H:'#f6c98a',O:'#f29a5c',G:'#efb236',g:'#8fc79a',d:'#3f7a48'};
  P.innerHTML=Array.from({length:64},(_,i)=>`<button aria-label="Day ${i+1}"><span>${i+1}</span></button>`).join('');const pb=$$('button',P);/* only the classes change, so the keyboard keeps its place */
  const pd=()=>{pb.forEach((b,i)=>{const on=lit.includes(i);b.className=on?'lit'+('NMd'.includes(PIC[i])?' dk':''):'';b.style.setProperty('--c',on?COL[PIC[i]]:'');b.setAttribute('aria-pressed',on)});const n=lit.length;P.classList.toggle('whole',n===64);pn.textContent=!n?'Tap a pane to light it. There is a picture in here.':n<64?`${n} of 64 days lit.`:'All 64 days are lit.'};
  pb.forEach((b,i)=>b.onclick=()=>{lit=lit.includes(i)?lit.filter(x=>x!==i):[...lit,i];store.set('ten',lit);pd()});
  /* the clock. It is kept too: go and read, come back, and it is where it should be. */
  const keep=()=>store.set('tm',{end,left,on:!!iv,at:Date.now()}),sh=()=>tm.textContent=Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0');
  function over(){clearInterval(iv);iv=null;const s=store.get('tm',null),mine=s&&s.on&&s.end===end;lit=store.get('ten',lit);/* one run lights one pane, also with the page open twice */
    if(mine){left=0;keep();const i=pb.findIndex((_,k)=>!lit.includes(k));if(i>=0){lit.push(i);store.set('ten',lit);tw.textContent=`Day ${i+1} is lit.`}}pd();left=0;tb.textContent='Start again';tm.textContent='Done'}
  const beat=()=>{left=Math.max(0,Math.ceil((end-Date.now())/1000));if(left)sh();else over()},go=()=>{tb.textContent='Pause';iv=setInterval(beat,250);keep()};
  tb.onclick=()=>{tw.textContent='';if(iv){clearInterval(iv);iv=null;tb.textContent='Keep going';keep();return}if(left<=0)left=FULL;end=Date.now()+left*1000;sh();go()};
  const s=store.get('tm',null),now=Date.now();if(s&&s.on&&s.end>now&&s.end-now<=FULL*1000){end=s.end;left=Math.ceil((end-now)/1000);go()}else if(s&&s.on&&now-s.end<HALF&&s.end<=now){end=s.end;over()}else if(s&&!s.on&&s.left>0&&s.left<FULL&&now-s.at<HALF){left=s.left;tb.textContent='Keep going'}
  if(left)sh();pd()}
/* ---- next steps ---- */
const G=window.GROW;if(G&&$('#ga')){let a=0,st=0;const ga=$('#ga'),gs=$('#gs'),go=$('#go'),lab=['Starting','Growing','Leading others','With kids'];ga.innerHTML=G.map((g,i)=>`<button data-i="${i}">${g.n}</button>`).join('');gs.innerHTML=lab.map((l,i)=>`<button data-i="${i}">${l}</button>`).join('');
  const show=()=>{const g=G[a],k=['1','2','3','k'];$$('button',ga).forEach((b,i)=>b.setAttribute('aria-pressed',i===a));$$('button',gs).forEach((b,i)=>{b.setAttribute('aria-pressed',i===st);b.hidden=!g.s[k[i]]});if(!g.s[k[st]]){st=0;return show()}go.innerHTML=`<div class="panel" data-tone="${g.t}"><h3>${g.n}: ${lab[st].toLowerCase()}</h3><p>${g.s[k[st]]}</p>${g.s.r?`<p class="note">Helpful: ${g.s.r}</p>`:''}</div>`};
  $$('button',ga).forEach(b=>b.onclick=()=>{a=+b.dataset.i;show()});$$('button',gs).forEach(b=>b.onclick=()=>{st=+b.dataset.i;show()});show()}
/* ---- filters (teams, archive) ---- */
$$('[data-filter]').forEach(c=>{const L=$$(c.dataset.filter);$$('button',c).forEach(b=>b.onclick=()=>{$$('button',c).forEach(x=>x.setAttribute('aria-pressed',x===b));L.forEach(e=>e.hidden=!!b.dataset.k&&!e.dataset.k.split(' ').includes(b.dataset.k))})});
/* ---- globe ---- */
const gb=$('#globe');if(gb&&window.LAND){const c=gb.getContext('2d'),pins=window.PINS;let lo=-40,la=22,tl=null,vis=false,drag=null,spin=!calm,W=0,act=-1;const col=['#3f7a48','#5b8f4c','#2f6a44','#78a45a','#8a9a3c','#4c8a5e'],R=Math.PI/180;
  const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=gb.width=gb.height=Math.round(gb.clientWidth*d)};
  const pj=(x,y)=>{const a=y*R,b=(x-lo)*R,p=la*R,X=Math.cos(a)*Math.sin(b),Y=Math.cos(p)*Math.sin(a)-Math.sin(p)*Math.cos(a)*Math.cos(b),Z=Math.sin(p)*Math.sin(a)+Math.cos(p)*Math.cos(a)*Math.cos(b);return[X,Y,Z]};
  function draw(){const r=W*.445,m=W/2;c.clearRect(0,0,W,W);let g=c.createRadialGradient(m-r*.35,m-r*.4,r*.1,m,m,r);g.addColorStop(0,'#4fa3c4');g.addColorStop(.6,'#22678f');g.addColorStop(1,'#123c5c');c.beginPath();c.arc(m,m,r,0,7);c.fillStyle=g;c.fill();c.lineJoin='round';
    c.strokeStyle='rgba(14,22,28,.75)';c.lineWidth=W*.0022;for(let k=-60;k<=60;k+=30)line(Array.from({length:73},(_,i)=>[i*5-180,k]));for(let k=-180;k<180;k+=30)line(Array.from({length:35},(_,i)=>[k,i*5-85]));
    LAND.forEach((p,i)=>{let any=false;c.beginPath();for(let k=0;k<p.length;k+=2){let[X,Y,Z]=pj(p[k],p[k+1]);if(Z<0){const l=Math.hypot(X,Y)||1;X/=l;Y/=l}else any=true;c.lineTo(m+X*r,m-Y*r)}if(!any)return;c.closePath();c.fillStyle=col[i%col.length];c.fill();c.strokeStyle='#101a21';c.lineWidth=W*.004;c.stroke()});
    c.save();c.beginPath();c.arc(m,m,r,0,7);c.clip();g=c.createRadialGradient(m-r*.45,m-r*.5,0,m-r*.45,m-r*.5,r*1.7);g.addColorStop(0,'rgba(255,250,220,.42)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(8,16,24,.45)');c.fillStyle=g;c.fillRect(0,0,W,W);c.restore();
    const h=pj(-73.47,41.08);pins.forEach((p,i)=>{const q=pj(p[1],p[2]);/* arc from Darien */c.beginPath();let up=false;for(let k=0;k<=40;k++){const t=k/40,A=sl(h,q,t),l=1+Math.sin(t*Math.PI)*.22*Math.min(1,ds(h,q));const v=A[2]>0||Math.hypot(A[0],A[1])*l>1;if(!v){up=false;continue}const x=m+A[0]*l*r,y=m-A[1]*l*r;up?c.lineTo(x,y):c.moveTo(x,y);up=true}c.strokeStyle=i===act?'#fff':'rgba(255,214,110,.95)';c.lineWidth=W*(i===act?.0065:.004);c.stroke()});
    pins.concat([['Darien',-73.47,41.08]]).forEach((p,i)=>{const q=pj(p[1],p[2]);if(q[2]<.02)return;const x=m+q[0]*r,y=m-q[1]*r;c.beginPath();c.arc(x,y,W*(i===act?.017:.011),0,7);c.fillStyle=i===pins.length?'#c63b34':'#ffd964';c.fill();c.strokeStyle='#101a21';c.lineWidth=W*.004;c.stroke();if(i===act||i===pins.length&&act<0){c.font=`600 ${W*.031}px Commissioner,sans-serif`;const w=c.measureText(p[0]).width+W*.03;c.fillStyle='#fff';const bx=Math.min(W-w-4,Math.max(4,x-w/2));c.fillRect(bx,y-W*.075,w,W*.047);c.fillStyle='#1f2b33';c.fillText(p[0],bx+W*.015,y-W*.041)}});
    c.beginPath();c.arc(m,m,r+W*.018,0,7);c.strokeStyle='#e2a932';c.lineWidth=W*.028;c.stroke();c.strokeStyle='#101a21';c.lineWidth=W*.004;for(const k of[.004,.032]){c.beginPath();c.arc(m,m,r+W*k,0,7);c.stroke()}for(let k=0;k<24;k++){const a=k/24*6.2832;c.beginPath();c.moveTo(m+Math.cos(a)*(r+W*.004),m+Math.sin(a)*(r+W*.004));c.lineTo(m+Math.cos(a)*(r+W*.032),m+Math.sin(a)*(r+W*.032));c.stroke()}
    function line(P){c.beginPath();let u=false;for(const p of P){const q=pj(p[0],p[1]);if(q[2]<0){u=false;continue}u?c.lineTo(m+q[0]*r,m-q[1]*r):c.moveTo(m+q[0]*r,m-q[1]*r);u=true}c.stroke()}}
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ds=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b)))),sl=(a,b,t)=>{const o=ds(a,b)||1e-4,s=Math.sin(o),x=Math.sin((1-t)*o)/s,y=Math.sin(t*o)/s;return[0,1,2].map(i=>a[i]*x+b[i]*y)};
  let run=false;function tick(){if(!vis){run=false;return}if(tl){let d=((tl[0]-lo+540)%360)-180;lo+=d*.08;la+=(tl[1]-la)*.08;if(Math.abs(d)<.1)tl=null}else if(spin&&!drag)lo+=.045;draw();requestAnimationFrame(tick)}
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!run){run=true;size();tick()}}).observe(gb);addEventListener('resize',size);
  gb.onpointerdown=e=>{drag=[e.clientX,e.clientY,lo,la];tl=null;gb.setPointerCapture(e.pointerId)};gb.onpointermove=e=>{if(drag){const k=180/gb.clientWidth;lo=drag[2]-(e.clientX-drag[0])*k;if(e.pointerType==='mouse')la=Math.max(-60,Math.min(60,drag[3]+(e.clientY-drag[1])*k))}};gb.onpointerup=gb.onpointercancel=()=>{drag=null;spin=false};
  $$('#pins button').forEach((b,i)=>b.onclick=()=>{act=i;spin=false;tl=[pins[i][1]-8,Math.max(-10,pins[i][2]*.8)];$$('#pins button').forEach(x=>x.setAttribute('aria-pressed',x===b))})}
/* sample form: says clearly that it sends nothing */
$$('form[data-sample]').forEach(f=>f.onsubmit=e=>{e.preventDefault();$('.r',f).textContent='This is a mockup, so nothing was sent. The real form is linked above.'});
/* ---- shared with the page's own scripts (assets/NAME.js, loaded after this file) ----
   CCC.light(f): runs f(L) once the 3D is showing. Never runs without WebGL, so a page must be complete without it. */
window.CCC={$,$$,H,store,esc,ny,D,iso,add,fmt,T,mins,EV,kind,link,say,row,sunday,daily,calm,light(f){window.__L&&$('canvas.go')?f(window.__L):document.addEventListener('ccc:light',()=>f(window.__L),{once:true})}};
/* looked at again after a while, back from memory, or simply still open: is it another day, has the service begun, or ended? */
const stand=()=>{const s=sunday();return ny().d+(s?s.d+s.live:'')};let was=stand();const fresh=()=>{if(document.hidden)return;const s=stand();if(s===was)return;was=s;jobs.forEach(f=>{try{f()}catch(e){console.error(e)}})};
document.addEventListener('visibilitychange',fresh);addEventListener('pageshow',e=>e.persisted&&fresh());setInterval(fresh,20000);
})();
