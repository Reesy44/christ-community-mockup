/* The rose of twelve (sermons.html). A petal, a name or the address (#rose=advent) opens a series; the jewel plays the newest message. Rows and player: SERMONS.api in site.js. */
(function(){const C=window.CCC,R=window.ROSE,V=window.SERMONS,rs=C&&C.$('#rose');if(!rs||!R||!V)return;const{$,$$,fmt,esc,calm}=C,A=V.api;
const at=new Map(V.map((s,i)=>[s[0]+s[1],i])),G=R.map(([slug,name,years,,L])=>({slug,name,years,L:L.map(m=>at.get(m[0]+m[1])).filter(i=>i>=0)}));
const K=$$('.k',rs),B=$$('.rn button',rs),W=$('.rw',rs),I=$$('.cast .c',rs),J=$('[data-jewel]',rs),out=$('[data-out]',rs),more=$('[data-more]',rs);let cur=-1;
const tall=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'),few=()=>tall.matches?4:6;
function rows(n){const g=G[cur],L=g.L.slice(0,n),many=/ to /.test(g.years);let y='';out.innerHTML=L.map(i=>{const k=V[i][0].slice(0,4),h=many&&k!==y?`<p class="yr">${y=k}</p>`:'';return h+A.item(i)}).join('');A.bind(out);more.hidden=g.L.length<=n;more.textContent=`Show all ${g.L.length}`}
/* the answer stands above the rose on a phone: a finger covers what is below it. At rest it holds the sentence that says what to do. */
const said=$('.rh .lead',rs),wide=said.innerHTML,cap=$('[data-newest]',rs),bar=()=>($('.bar')||rs).offsetHeight+8,words=i=>`<b>${esc(G[i].name)}</b>${G[i].L.length} messages just below, ${G[i].years}`;let asked=-1;
function tell(i){asked=i;const t=tall.matches,n=t&&i>=0;said.classList.toggle('nm',n);if(n)said.innerHTML=words(i);else if(!t)said.innerHTML=wide;else said.textContent='Slide your finger around the rose, or tap a petal to open its series.'}
tell(-1);tall.addEventListener('change',()=>tell(asked));
/* bring the answer out from under the bar */
const up=far=>{const y=said.getBoundingClientRect().top-bar()-8;if(far||y<0)scrollBy({top:y,behavior:calm||far===2?'instant':'smooth'})};
function show(i,o){o=o||{};if(i!==cur){cur=i;const g=G[i],h='#rose='+g.slug;K.forEach((k,j)=>k.classList.toggle('on',j===i));B.forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1});
    I.forEach((l,j)=>l.classList.toggle('on',j===i));
    $('[data-name]',rs).textContent=g.name;$('[data-meta]',rs).textContent=`${g.years}, ${g.L.length} messages, ${/ to /.test(g.years)?'the newest year first':'in order'}`;rows(few());sing();if(!o.first)try{history.replaceState(history.state,'',h)}catch(e){}}
  if(!o.first||o.named)tell(i);
  if(o.look&&tall.matches){const r=W.getBoundingClientRect();if(o.look===2||said.getBoundingClientRect().top<bar()||r.bottom>innerHeight)up(o.look)}
  else if(o.look){const r=W.getBoundingClientRect(),n=$('[data-name]',rs).getBoundingClientRect();if(o.look===2||r.top<60||n.bottom>innerHeight||n.top<60)W.scrollIntoView({block:'start',behavior:calm||o.look===2?'instant':'smooth'})}}
/* hover: the petal half wakes, and its name with it */
const hint=(i,v)=>{K[i].classList.toggle('hint',v);B[i].classList.toggle('hint',v)};
[K,B].forEach(L=>L.forEach((e,i)=>{e.addEventListener('pointerenter',x=>x.pointerType==='mouse'&&hint(i,true));e.addEventListener('pointerleave',()=>hint(i,false))}));
K.forEach((k,i)=>k.addEventListener('click',()=>{if(Date.now()-turned<400)return;show(i);if(tall.matches)up()}));
/* the dial: a finger that starts on the glass and goes sideways turns from petal to petal. Up and down still scrolls the page.
   The petal lights and its name changes on the way; messages, address and the light on the wall follow when the finger lifts. */
let turned=0,d=null;const pass=j=>{if(j===d.j)return;d.j=j;K.forEach((k,n)=>k.classList.toggle('on',n===j));B.forEach((b,n)=>b.classList.toggle('hint',n===j));if(!tall.matches)return;if(d.cap)cap.innerHTML=words(j).replace('</b>','</b><br>');else{const a=asked;tell(j);asked=a}},
petal=e=>{const r=$('.g',W).getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,q=Math.hypot(x,y)/r.width;return q<.16||q>.52?-1:(Math.round(Math.atan2(x,-y)/Math.PI*6)+12)%12},
done=keep=>{if(!d)return;const t=d;d=null;if(!t.on)return;turned=Date.now();W.classList.remove('turn');B.forEach(b=>b.classList.remove('hint'));if(t.cap){cap.innerHTML=t.cap;cap.style.minHeight=''}
  const j=keep?t.j:cur;K.forEach((k,n)=>k.classList.toggle('on',n===j));if(keep){show(j);if(tall.matches)up()}else tell(asked)};
W.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!e.isPrimary){done(false);return}if(e.target.closest('.jw')||petal(e)<0)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,j:cur,p:petal(e),on:false}});
W.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.on){const x=Math.abs(e.clientX-d.x),y=Math.abs(e.clientY-d.y);if(x<8||x<y)return;d.on=true;try{W.setPointerCapture(d.id)}catch(x){}W.classList.add('turn');K.forEach(k=>k.getAnimations&&k.getAnimations().forEach(a=>a instanceof CSSTransition||a.cancel()));
    if(tall.matches&&said.getBoundingClientRect().top<bar()-4){cap.style.minHeight=cap.offsetHeight+'px';d.cap=cap.innerHTML}}const j=petal(e);if(j>=0)pass(j)});
/* a tap counts where the finger is: on a small phone the browser's own guess can land on the petal beside it */
W.addEventListener('pointerup',e=>{if(!d||e.pointerId!==d.id)return;if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<12){const i=d.p;d=null;turned=Date.now();show(i);if(tall.matches)up();return}done(true)});W.addEventListener('pointercancel',e=>{if(d&&e.pointerId===d.id)done(false)});
/* once the finger turns the rose the page holds still, also in Safari */
W.addEventListener('touchmove',e=>{if(d&&d.on&&e.cancelable)e.preventDefault()},{passive:false});
B.forEach((b,i)=>{b.onclick=()=>show(i,{look:1});b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key],n=e.key==='Home'?0:e.key==='End'?11:d?(i+d+12)%12:-1;if(n>=0){e.preventDefault();show(n);B[n].focus({preventScroll:!tall.matches})}else if(e.key==='Enter'){e.preventDefault();show(i);A.play(G[i].L[0])}}});
more.onclick=()=>{const n=few();rows(999);const b=$$('.sv button',out)[n];b&&b.focus({preventScroll:true})};
/* the jewel */
const s=V[0];$('[data-newest]',rs).innerHTML=`In the middle, the newest: <b>${esc(s[1]).replace(' - ','\u00a0- ')}</b>, ${fmt(s[0],{month:'long',day:'numeric'}).replace(' ','\u00a0')}`;J.onclick=()=>A.play(0);
function sing(){const[i,on]=A.now();J.classList.toggle('on',on&&i===0);J.setAttribute('aria-label',`${on&&i===0?'Pause':'Play'} the newest message, ${s[1]}`);W.classList.toggle('sing',on&&cur>=0&&G[cur].L.includes(i))}
document.addEventListener('ccc:sermon',sing);
/* the address */
const hash=()=>{const m=/^#rose(?:=([\w-]+))?$/.exec(location.hash);return m?m[1]?G.findIndex(g=>g.slug===m[1]):0:-2};
const h=hash(),nav=(performance.getEntriesByType('navigation')[0]||{}).type;show(h>=0?h:0,{first:1,named:h>=0&&/=/.test(location.hash)});
if(h>=0&&nav!=='reload'&&nav!=='back_forward'){const go=()=>{show(h,{look:2});return scrollY},y=go();addEventListener('load',()=>{if(Math.abs(scrollY-y)<200)go()},{once:true})}
addEventListener('hashchange',()=>{const i=hash();if(i>=0)show(i,{look:1})});
/* during a service the button goes straight to YouTube */
const l=$('[data-live]');if(l)C.daily(()=>{const n=C.sunday(),v=!!n&&n.live;l.href=v?l.dataset.live:'#watch';l.textContent=v?'Watch live now':'Watch live'})
/* once, when you first reach it: light runs round the rose and comes to rest on the chosen petal */
if(!calm&&'IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();K.forEach((k,j)=>{const a=(j-cur+12)%12;if(k.animate&&a)k.animate([{opacity:.56},{opacity:0,offset:.3},{opacity:.56}],{duration:620,delay:a*75,easing:'ease-out'})})},{threshold:.55});o.observe(W)}
})();
