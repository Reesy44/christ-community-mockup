/* The rose of twelve (sermons.html). A petal, a name or the address (#rose=advent) opens a series; the jewel plays the newest message. Rows and player: SERMONS.api in site.js. */
(function(){const C=window.CCC,R=window.ROSE,V=window.SERMONS,rs=C&&C.$('#rose');if(!rs||!R||!V)return;const{$,$$,fmt,esc,calm}=C,A=V.api;
const at=new Map(V.map((s,i)=>[s[0]+s[1],i])),G=R.map(([slug,name,years,,L])=>({slug,name,years,L:L.map(m=>at.get(m[0]+m[1])).filter(i=>i>=0)}));
const K=$$('.k',rs),B=$$('.rn button',rs),W=$('.rw',rs),I=$$('.cast .c',rs),J=$('[data-jewel]',rs),out=$('[data-out]',rs),more=$('[data-more]',rs);let cur=-1;
const tall=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'),few=()=>tall.matches?4:6;
function rows(n){const g=G[cur],L=g.L.slice(0,n),many=/ to /.test(g.years);let y='';out.innerHTML=L.map(i=>{const k=V[i][0].slice(0,4),h=many&&k!==y?`<p class="yr">${y=k}</p>`:'';return h+A.item(i)}).join('');A.bind(out);more.hidden=g.L.length<=n;more.textContent=`Show all ${g.L.length}`}
function show(i,o){o=o||{};if(i!==cur){cur=i;const g=G[i],h='#rose='+g.slug;K.forEach((k,j)=>k.classList.toggle('on',j===i));B.forEach((b,j)=>{b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1});
    I.forEach((l,j)=>l.classList.toggle('on',j===i));
    $('[data-name]',rs).textContent=g.name;$('[data-meta]',rs).textContent=`${g.years}, ${g.L.length} messages, ${/ to /.test(g.years)?'the newest year first':'in order'}`;rows(few());sing();if(!o.first)try{history.replaceState(history.state,'',h)}catch(e){}}
  if(o.look){const r=W.getBoundingClientRect(),n=$('[data-name]',rs).getBoundingClientRect();if(o.look===2||r.top<60||n.bottom>innerHeight||n.top<60)W.scrollIntoView({block:'start',behavior:calm||o.look===2?'instant':'smooth'})}}
/* hover: the petal half wakes, and its name with it */
const hint=(i,v)=>{K[i].classList.toggle('hint',v);B[i].classList.toggle('hint',v)};
[K,B].forEach(L=>L.forEach((e,i)=>{e.addEventListener('pointerenter',x=>x.pointerType==='mouse'&&hint(i,true));e.addEventListener('pointerleave',()=>hint(i,false))}));
K.forEach((k,i)=>k.addEventListener('click',()=>show(i)));
B.forEach((b,i)=>{b.onclick=()=>show(i,{look:1});b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key],n=e.key==='Home'?0:e.key==='End'?11:d?(i+d+12)%12:-1;if(n>=0){e.preventDefault();show(n);B[n].focus({preventScroll:!tall.matches})}else if(e.key==='Enter'){e.preventDefault();show(i);A.play(G[i].L[0])}}});
more.onclick=()=>{const n=few();rows(999);const b=$$('.sv button',out)[n];b&&b.focus({preventScroll:true})};
/* the jewel */
const s=V[0];$('[data-newest]',rs).innerHTML=`In the middle, the newest: <b>${esc(s[1]).replace(' - ','\u00a0- ')}</b>, ${fmt(s[0],{month:'long',day:'numeric'}).replace(' ','\u00a0')}`;J.onclick=()=>A.play(0);
function sing(){const[i,on]=A.now();J.classList.toggle('on',on&&i===0);J.setAttribute('aria-label',`${on&&i===0?'Pause':'Play'} the newest message, ${s[1]}`);W.classList.toggle('sing',on&&cur>=0&&G[cur].L.includes(i))}
document.addEventListener('ccc:sermon',sing);
/* the address */
const hash=()=>{const m=/^#rose(?:=([\w-]+))?$/.exec(location.hash);return m?m[1]?G.findIndex(g=>g.slug===m[1]):0:-2};
const h=hash(),nav=(performance.getEntriesByType('navigation')[0]||{}).type;show(h>=0?h:0,{first:1});
if(h>=0&&nav!=='reload'&&nav!=='back_forward'){const go=()=>{show(h,{look:2});return scrollY},y=go();addEventListener('load',()=>{if(Math.abs(scrollY-y)<200)go()},{once:true})}
addEventListener('hashchange',()=>{const i=hash();if(i>=0)show(i,{look:1})});
/* during a service the button goes straight to YouTube */
const l=$('[data-live]');if(l)C.daily(()=>{const n=C.sunday(),v=!!n&&n.live;l.href=v?l.dataset.live:'#watch';l.textContent=v?'Watch live now':'Watch live'})
/* once, when you first reach it: light runs round the rose and comes to rest on the chosen petal */
if(!calm&&'IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();K.forEach((k,j)=>{const a=(j-cur+12)%12;if(k.animate&&a)k.animate([{opacity:.56},{opacity:0,offset:.3},{opacity:.56}],{duration:620,delay:a*75,easing:'ease-out'})})},{threshold:.55});o.observe(W)}
})();
