/* One painted wall: works out the headings, puts the right window in the season slot, and wakes each window when you reach it. Nothing here is needed to read the page: without this file everything is lit. */
(function(){const C=window.CCC;if(!C)return;const{$,$$,ny,D,add,fmt,EV,daily,calm}=C,md={month:'long',day:'numeric'};
/* the latest message: say 'last Sunday' only when it is */
const h=$('[data-msg]'),S=window.SERMONS;if(h&&S&&S[0])daily(()=>{const now=ny(),p=$('[data-athome]');p.hidden=true;const w=D(now.d).getUTCDay(),last=add(now.d,-(w||7)),d=S[0][0];
  if(d===last)h.textContent='Listen to last Sunday';else{h.innerHTML='The latest message, <span>'+fmt(d,md)+'</span>';
    if(d<last&&EV.some(e=>e[0]===last&&/at home/i.test(e[3]))){/* church at home is a video, not a stream, so it is not in the list of past streams */p.innerHTML='Last Sunday was church at home. <a href="https://www.youtube.com/@christcommunitychurchct/videos">Watch it on YouTube</a>.';p.hidden=false}}});
/* on a phone the short month keeps date, name and length on one line */
if(innerWidth<700)$$('.said .sv span').forEach(e=>e.textContent=e.textContent.replace(/^([A-Z][a-z]{2})[a-z]+ /,'$1 '));
/* the season window: data/season.js */
const z=$('[data-season]'),rest=z&&['','',/pic\/(\w+)/.exec($('img[src*="pic/"]',z).src)[1],$('h2',z).textContent,$('.lead',z).textContent,$('.btn',z).textContent,$('.btn',z).getAttribute('href'),'',z.dataset.tone];let hung='';
if(z)daily(()=>{const d=ny().d,r=(window.SEASON||[]).find(r=>d>=r[0]&&d<=r[1])||rest;if(hung===r[0]+r[3])return;hung=r[0]+r[3];const[, ,g,t,x,b,u,s,c]=r,I=$$('img',z);I.forEach(i=>{const n=i.src.replace(/(pic|asleep|throw)\/\w+(?=\.webp)/,'$1/'+g);if(n!==i.src)i.src=n});$('h2',z).textContent=t;$('.lead',z).textContent=x;const m=$('.sm',z);m.textContent=s;m.hidden=!s;$('.btn',z).textContent=b;$$('a',z).forEach(a=>a.href=u);z.dataset.tone=c});
/* an iPhone only knows :active (a finger on a window) when somebody listens */document.addEventListener('touchstart',()=>{},{passive:true});
/* waking: the windows are asleep until nearly all of their glass is on the screen, then the glass comes alive and throws its light. Once. */
if(calm||!('IntersectionObserver'in window))return;
const R=$$('.room');R.forEach(r=>r.classList.add('sleep'));
const wake=w=>{if(w.classList.contains('lit'))return;w.classList.add('lit','waking');setTimeout(()=>$$('.zz',w).forEach(i=>i.remove()),1400);setTimeout(()=>w.classList.remove('waking'),2100)};
const io=new IntersectionObserver(L=>L.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);wake(e.target.closest('[data-wake]'))}}),{rootMargin:'99999px 0px -4% 0px'});
$$('[data-wake]').forEach(w=>{const g=$('.gl',w),m=document.createElement('i');m.className='mid';(g||w).append(m);io.observe(m);w.addEventListener('focusin',()=>wake(w))});
})();
