/* The week and the month in glass. Everything comes from data/events.js. The week: <div data-week> on the home page. The month: calendar.html. One line on youth.html: <p data-nextof="Sound Youth">. Looks: week.css. */
(function(){const C=window.CCC;if(!C)return;const{$,$$,esc,ny,D,iso,add,fmt,T,mins,EV,link,say,daily,calm}=C;
/* what an event is: [kind (its colour), its glass, how important (0 first; 5 is only named when you open the day)] */
const what=n=>/at home/i.test(n)?['h','lamp',0]:/Worship/.test(n)?['w','main',0]:/Eve|Easter|Good Friday/.test(n)?['w','cross',1]:/Youth/.test(n)?['y','wave',2]:/Pre-service/.test(n)?['p','prayer',5]:/Pray/.test(n)?['p','prayer',3]:/LifeGroup/.test(n)?['l','tree',4]:['o',/Lunch/.test(n)?'door':/Pantry/.test(n)?'loaves':'sound',/Decorations/.test(n)?5:1];
const NAME={w:'Worship',h:'Church at home',y:'Sound Youth',p:'Prayer',l:'LifeGroup',o:'Everything else'};
const on=d=>EV.filter(e=>e[0]===d),best=L=>L.map((e,i)=>[what(e[3])[2],i,e]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
/* set again when the day changes, before anything below is drawn again: see daily() in site.js */
let now,today;daily(()=>{now=ny();today=now.d});
const long=d=>fmt(d),past=e=>e[0]<today||e[0]===today&&e[2]&&now.m>=mins(e[2]);
const span=(a,b)=>!a?'':!b?T(a):(T(a).slice(-2)===T(b).slice(-2)?T(a).slice(0,-3):T(a))+' to '+T(b);
const tell=d=>long(d)+(d===today?', today':'')+': '+(on(d).map(e=>e[3]+(e[1]?', '+span(e[1],e[2]):'')).join('. ')||'nothing on the calendar');
const title=d=>(d===today?'Today, ':d===add(today,1)?'Tomorrow, ':'')+long(d);
/* a file for the phone's own calendar. A whole-day entry, such as the Day of Prayer, has no place in the church's calendar, so it gets none here. */
const ics=e=>{const z=(d,t)=>d.replace(/-/g,'')+(t?'T'+t.replace(':','')+'00':''),home=/at home/i.test(e[3]),b=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//CCC mockup//EN\r\nBEGIN:VEVENT\r\nUID:${z(e[0],e[1])}-${e[3].replace(/\W/g,'')}@ccc\r\nDTSTAMP:20261225T000000Z\r\n${e[1]?`DTSTART;TZID=America/New_York:${z(e[0],e[1])}\r\nDTEND;TZID=America/New_York:${z(e[0],e[2]||e[1])}`:`DTSTART;VALUE=DATE:${z(e[0])}`}\r\nSUMMARY:${e[3]}${home?'\r\nLOCATION:Online':e[1]?'\r\nLOCATION:988 Post Rd\\, Darien\\, CT 06820':''}\r\nEND:VEVENT\r\nEND:VCALENDAR`;return'data:text/calendar;charset=utf-8,'+encodeURIComponent(b)};
C.ics=ics;
/* one event, next to its own small window */
const item=e=>{const[k,g]=what(e[3]),u=link[e[3]];return`<li${k==='w'||k==='h'?' class="big"':''}><span class="mini"><img src="assets/pic/s/${g}.webp" alt="" width="236" height="360"></span><div><b>${u?`<a href="${u}">${esc(e[3])}</a>`:esc(e[3])}</b>${e[1]?`<span class="t">${span(e[1],e[2])}</span>`:''}${say[e[3]]?`<span class="s">${say[e[3]]}</span>`:''}${past(e)?'':`<a class="ad" download="${esc(e[3])}.ics" href="${ics(e)}" aria-label="Add ${esc(e[3])}, ${long(e[0])}, to my calendar">Add to my calendar</a>`}</div></li>`};
/* The copy of the calendar stops somewhere. After its last date we know nothing, and say so. */
const END=EV.length?EV[EV.length-1][0]:'',GC=($('a[href*="calendar.google.com/calendar/embed"]')||{}).href,after=`This copy of the calendar ends in ${END&&fmt(END,{month:'long'})}. ${GC?`<a href="${GC}">See the church’s own calendar</a>.`:''}`;
/* Is something missing that is usually there? Only when the same weekday has it within three weeks before or after. We say 'not on the calendar', because that is all we know. */
const USUAL=['Worship Gathering','LifeGroup','Sound Youth'];
function missing(n,d,soon){if(!EV.length||d>END||EV.some(e=>e[0]===d&&e[3]===n))return'';const w=D(d).getUTCDay(),a=add(d,-21),b=add(d,21);if(!EV.some(e=>e[3]===n&&e[0]>=a&&e[0]<=b&&D(e[0]).getUTCDay()===w))return'';
  const day=fmt(d,{weekday:'long'}),when=d===today?'today':soon?'this '+day:'on '+long(d),nx=EV.find(e=>e[3]===n&&e[0]>d),next=nx?long(nx[0])+(nx[1]?' at '+T(nx[1]):'')+'.':'',was=d<today?'was':'is';
  if(n==='Worship Gathering'&&on(d).some(e=>/at home/i.test(e[3])))return`Church ${was} at home ${when}.${next?' In person again: '+next:''}`;
  return`${n==='Worship Gathering'?'Worship':n} ${was} not on the calendar ${when}.${next?' Next: '+next:''}`}
const gaps=(d,soon)=>USUAL.map(n=>missing(n,d,soon)).filter(Boolean);
/* the day, by the clock */
const plan=(d,soon)=>{const L=on(d),G=L.length?[]:gaps(d,soon);return L.length?`<ul class="evs n${Math.min(L.length,4)}">${L.map(item).join('')}</ul>`:`<div class="none">${d>END?`<p class="lead">${after}</p>`:G.length?G.map(x=>`<p class="lead">${x}</p>`).join(''):`<p class="lead">Nothing on the calendar ${d===today?'today':'this day'}.</p>`}</div>`};

/* ---- youth.html: one line, only when this week is different ---- */
daily(()=>$$('[data-nextof]').forEach(p=>{const n=p.dataset.nextof,w=$$('[data-when]').filter(x=>x.dataset.when===n);p.hidden=true;w.forEach(x=>x.hidden=false);for(let i=0;i<7;i++){const t=missing(n,add(today,i),true);if(t){p.textContent=t;p.hidden=false;w.forEach(x=>x.hidden=true);break}}}));

/* ---- the week ---- */
const W=$('[data-week]');if(W&&EV.length){const MAX=8;let off=0,sel=null,days=[];
  const chev=(d)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  W.className='week';W.innerHTML=`<div class="wh"><h2 aria-live="polite"></h2><div class="wn2"><button data-go="-1" aria-label="Earlier week">${chev('M15 4l-8 8 8 8')}<span>Earlier</span></button><button data-go="1" aria-label="Later week"><span>Later</span>${chev('M9 4l8 8-8 8')}</button></div></div><div class="wr" role="tablist" aria-label="Choose a day"></div><div class="plan" role="tabpanel" id="wp" tabindex="-1"></div><p class="notes" hidden></p><div class="btns"><a class="btn w" href="calendar.html">Full calendar</a></div>`;
  const R=$('.wr',W),P=$('.plan',W),N=$('.notes',W),H2=$('h2',W),[B0,B1]=$$('.wn2 button',W);
  const pick=(d,f)=>{sel=d;$$('button',R).forEach(b=>{const o=b.dataset.d===d;b.setAttribute('aria-selected',o);b.tabIndex=o?0:-1;if(o&&f)b.focus({preventScroll:true})});
    P.innerHTML=`<h3>${title(d)}</h3>${plan(d,!off)}`;P.setAttribute('aria-label',title(d));const G=days.filter(x=>x!==d||on(d).length).flatMap(x=>gaps(x,!off));N.innerHTML=G.join('<br>');N.hidden=!G.length;$('.btn',W).href='calendar.html#'+d};
  const draw=()=>{days=Array.from({length:7},(_,i)=>add(today,off*7+i));const a=days[0],z=days[6],m={month:innerWidth<700?'short':'long',day:'numeric'};
    H2.textContent=off?fmt(a,m)+' to '+(a.slice(0,7)===z.slice(0,7)?+z.slice(8):fmt(z,m)):'The week ahead';B0.disabled=!off;B1.disabled=off>=MAX;
    R.innerHTML=days.map(d=>{const L=best(on(d)),w=L[0]&&what(L[0][3]),n=fmt(d,{weekday:'long'}),s=D(d).getUTCDay()===0;
      return`<button role="tab" aria-controls="wp" class="${[w?'gls':'',s?'sdy':'',d===today?'tdy':'',w?'g-'+w[1]:''].filter(Boolean).join(' ')}" data-d="${d}" aria-label="${esc(tell(d))}"><span class="wo"><span class="wi">${w?`<img src="assets/pic/s/${w[1]}.webp" alt="" width="236" height="360">${w[1]==='main'?'<img class="one" src="assets/pic/s/one.webp" alt="">':''}`:''}</span></span>${w?`<span class="wth"><img src="assets/pic/s/l-${w[1]}.webp" alt=""></span>`:''}<span class="wnm"><b>${n[0]}<i>${n.slice(1,3)}</i><u>${n.slice(3)}</u></b><span>${+d.slice(8)}</span></span></button>`}).join('');
    const s=C.sunday(),at=s&&days.includes(s.d)?s.d:days.find(d=>on(d).some(e=>what(e[3])[2]===0&&!past(e)))||days.find(d=>on(d).some(e=>what(e[3])[2]<5&&!past(e)))||days[0];pick(at)};
  R.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.d!==sel)pick(b.dataset.d)});
  R.addEventListener('keydown',e=>{const i=days.indexOf(sel),k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:6}[e.key];if(k===undefined)return;e.preventDefault();if(days[k])pick(days[k],true)});
  /* a finger can also slide along the windows. Up and down still scrolls the page (touch-action: pan-y). */
  let sx=null,sl=false;R.addEventListener('pointerdown',e=>{sx=e.clientX;sl=false});
  R.addEventListener('pointermove',e=>{if(sx===null||e.pointerType==='mouse'&&!e.buttons)return;if(!sl&&Math.abs(e.clientX-sx)<9)return;sl=true;const b=$$('button',R).find(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right});if(b&&b.dataset.d!==sel)pick(b.dataset.d)});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>R.addEventListener(t,()=>sx=null));
  $$('.wn2 button',W).forEach(b=>b.onclick=()=>{off=Math.max(0,Math.min(MAX,off+ +b.dataset.go));draw();R.classList.remove('in');void R.offsetWidth;R.classList.add('in');if(b.disabled)(b===B0?B1:B0).focus()});
  /* another day: start again from today. The service began or ended: the chosen day stays. */
  let drawn='';daily(()=>{const keep=drawn===today?sel:null,f=R.contains(document.activeElement);if(!keep)off=0;drawn=today;draw();if(keep||f)pick(keep||sel,f)});
  /* asleep until you reach it, then the lit windows wake one after the other */
  if(!calm&&'IntersectionObserver'in window){R.classList.add('dim');$$('.gls',R).forEach((b,i)=>b.style.setProperty('--w',i*.16+'s'));new IntersectionObserver((L,o)=>{if(L.some(e=>e.isIntersecting)){o.disconnect();R.classList.add('up');R.classList.remove('dim');setTimeout(()=>R.classList.remove('up'),2200)}},{rootMargin:'0px 0px -30% 0px'}).observe(R)}
}

/* ---- the month ---- */
const M=$('#cal');if(M&&EV.length){const win=$('.mwin'),out=$('#day'),key=$('#key'),pool=$('#pool'),pv=$('#pv'),nx=$('#nx'),last=END<today?today.slice(0,7):END.slice(0,7);let first=today.slice(0,7),mo=first,sel=today;
  const SEASON=['sea','sea','leaf','leaf','leaf','gold','gold','gold','ruby','ruby','ruby','sea'],LIGHT={w:'#ffc53a',h:'#5cc795',y:'#4fb0ea',p:'#a97be0',o:'#f07f7f',l:'#62b46a'},short=n=>n.replace(' Gathering','').replace(' Candlelight Service','');
  const head=d=>best(on(d)).filter(e=>what(e[3])[2]<5),kinds=d=>[...new Set(head(d).map(e=>what(e[3])[0]))];
  /* the light on the floor: the window again, upside down, softer with every row it is further away. The stretching is the blur. */
  function light(){const B=[...M.children],rows=B.length/7,c=pool.getContext('2d'),w=54,h=48,A=document.createElement('canvas'),S=document.createElement('canvas');A.width=w;A.height=h;S.width=9;S.height=8;const a=A.getContext('2d'),s=S.getContext('2d');
    B.forEach((b,i)=>{if(!b.dataset.d)return;const k=b.dataset.k,x=1+i%7,y=1+(rows-1-Math.floor(i/7)),on=b.dataset.d===sel,al=(k?1:.5)*(b.classList.contains('old')?.45:1)*(on?1:k?.72:1);
      for(const[g,px]of[[a,6],[s,1]]){g.globalAlpha=al;g.fillStyle=k?LIGHT[k]:on?'#fff6d8':'#fff';px>1?g.fillRect(x*px,y*px,px-1,px-1):g.fillRect(x,y,1,1)}});
    const g=a.createLinearGradient(0,6,0,40);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.75,'rgba(0,0,0,0)');a.globalAlpha=1;a.globalCompositeOperation='destination-in';a.fillStyle=g;a.fillRect(0,0,w,h);
    c.clearRect(0,0,w,h);c.imageSmoothingEnabled=true;c.globalAlpha=1;c.drawImage(S,0,0,w,h);c.globalAlpha=.45;c.drawImage(A,0,0);c.globalAlpha=1;const f=c.createLinearGradient(0,4,0,h-2);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(1,'rgba(0,0,0,.12)');c.globalCompositeOperation='destination-in';c.fillStyle=f;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'}
  const pick=(d,f)=>{sel=d;$$('button',M).forEach(b=>{const o=b.dataset.d===d;b.setAttribute('aria-pressed',o);b.tabIndex=o?0:-1;if(o&&f)b.focus({preventScroll:true})});out.innerHTML=`<h3>${title(d)}</h3>${plan(d,false)}`;light()};
  /* the hour goes in the key, if it is the same all month */
  const hour=k=>{if(k!=='w'&&k!=='y')return'';const t=[...new Set(EV.filter(e=>e[0].slice(0,7)===mo&&e[1]&&what(e[3])[0]===k&&what(e[3])[2]!==1).map(e=>e[1]))];return t.length===1?', '+T(t[0]).replace(' ','\u00a0'):''};
  const draw=()=>{const f=mo+'-01',w=D(f).getUTCDay(),n=new Date(Date.UTC(+mo.slice(0,4),+mo.slice(5),0)).getUTCDate(),rows=Math.ceil((w+n)/7),K={},dot={};let h='';
    for(let i=0;i<rows*7;i++){const j=i-w+1;if(j<1||j>n){h+='<i></i>';continue}const d=mo+'-'+String(j).padStart(2,'0'),E=head(d),k=E[0]?what(E[0][3])[0]:'',ks=kinds(d).slice(1,5);if(k)K[k]=1;ks.forEach(x=>dot[x]=1);
      h+=`<button data-d="${d}" data-k="${k}" class="${(k?'k-'+k:'')+(d===today?' now':d<today?' old':'')}"${d===today?' aria-current="date"':''} aria-label="${esc(tell(d))}"><span>${j}</span>${E.slice(0,2).map(e=>`<small>${esc(short(e[3]))}</small>`).join('')}${E.length>2?`<small class="more">+${E.length-2} more</small>`:''}${ks.length?`<em>${ks.map(x=>`<i class="c-${x}"></i>`).join('')}</em>`:''}</button>`}
    M.innerHTML=h;win.dataset.tone=SEASON[+mo.slice(5)-1];$('#mo').textContent=fmt(mo+'-15',{month:'long',year:'numeric'});pv.disabled=mo<=first;nx.disabled=mo>=last;
    key.innerHTML=Object.keys(NAME).filter(k=>K[k]||dot[k]).map(k=>`<span${K[k]?'':' class="phn"'}><i class="c-${k}${K[k]?'':' dot'}"></i>${NAME[k]}${hour(k)}</span>`).join('')};
  /* the day to open with: what is left of today, else the next day with worship or church at home */
  const start=m=>{if(m===first){const s=C.sunday();if(s&&s.d.slice(0,7)===m)return s.d;return(EV.find(e=>!past(e)&&e[0].slice(0,7)===m&&what(e[3])[2]<5)||[today])[0]}return(EV.find(e=>e[0].slice(0,7)===m&&what(e[3])[2]===0)||[m+'-01'])[0]};
  const go=(n,d,f)=>{const x=D(mo+'-15');x.setUTCMonth(x.getUTCMonth()+n);const m=iso(x).slice(0,7);if(m<first||m>last)return;mo=m;draw();pick(d||start(m),f);win.classList.remove('in');void win.offsetWidth;win.classList.add('in')};
  pv.onclick=()=>{go(-1);if(pv.disabled)nx.focus()};nx.onclick=()=>{go(1);if(nx.disabled)pv.focus()};
  M.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick(b.dataset.d);
    /* on a phone the day may be below the edge: bring just enough of it up */
    const r=out.getBoundingClientRect(),low=r.top+Math.min(r.height,190)+16-innerHeight;if(innerWidth<=1000&&low>0)scrollBy({top:low,behavior:calm?'auto':'smooth'})});
  M.addEventListener('keydown',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset.d,w=D(d).getUTCDay(),n={ArrowRight:1,ArrowLeft:-1,ArrowDown:7,ArrowUp:-7,Home:-w,End:6-w}[e.key];
    if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();go(e.key==='PageDown'?1:-1,null,true);return}if(n===undefined)return;e.preventDefault();const to=add(d,n),m=to.slice(0,7);if(m<first||m>last)return;if(m!==mo)go(m>mo?1:-1,to,true);else pick(to,true)});
  /* calendar.html#2027-02-07 opens that day. Otherwise the month with the next thing in it, so on December 31 that is January. */
  const h=location.hash.slice(1),ok=/^\d{4}-\d\d-\d\d$/.test(h)&&h.slice(0,7)>=first&&h.slice(0,7)<=last;const nxt=EV.find(e=>e[0]>=today&&!past(e)&&what(e[3])[2]<5);mo=ok?h.slice(0,7):nxt?nxt[0].slice(0,7):first;draw();pick(ok&&$(`[data-d="${h}"]`,M)?h:start(mo));
  /* left open overnight, or until the service began: the same page with today in its new place */
  let drawn=today;daily(()=>{first=today.slice(0,7);if(mo<first)mo=first;const f=M.contains(document.activeElement);draw();pick(drawn===today||sel>today?sel:start(mo),f);drawn=today});
}
})();
