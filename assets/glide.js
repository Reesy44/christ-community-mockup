/* In <head>, before anything is drawn. 1: a window glides from page to page. 2: the lights at the end of every page.
   Everything here may fail, or be missing in the browser, and the page is still whole. */
(function(){
const H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>document.querySelector(s);
/* ---- 1. the glide. Tap a window: it lifts off the wall, flies to its opening on the next page, then the sun comes through. Press back and it returns. ----
   BOX: where the window stands in each room, in heights of the picture: from the centre line, from the top, width, height. Wide room, then tall room. Worked out from ROOMS in light.js. */
const BOX={day:[-.188,.123,.369,.560,-.150,.154,.295,.447],night:[-.188,.123,.369,.560,-.161,.156,.317,.477],floor:[-.183,.081,.314,.467,-.123,.141,.267,.394],front:[-.179,.095,.358,.541,-.150,.186,.301,.453],dusk:[-.207,.157,.352,.546,-.160,.178,.293,.447],centre:[-.184,.151,.368,.550,-.152,.160,.304,.456]};
const KEY='ccc-glide',file=u=>new URL(u,location.href).pathname.split('/').pop()||'index.html',glass=i=>(/\/pic\/(\w+)\.webp/.exec(i.currentSrc||i.src)||[])[1],seen=e=>{const r=e.getBoundingClientRect();return r.width>40&&r.bottom>60&&r.top<innerHeight-60&&r.right>20&&r.left<innerWidth-20};
const hung=(f,g)=>{for(const a of document.querySelectorAll('main a[href]'))if(file(a.href)===f)for(const i of a.querySelectorAll('img'))if(glass(i)&&(!g||glass(i)===g)&&seen(i))return i};
/* a window on the wall has a sleeping copy lying over its glass: it is awake now, so that copy goes */
const awake=i=>i.parentNode.querySelectorAll('img').forEach(x=>{if(x!==i){x.style.transition='none';x.style.opacity=0}});
let pane=null,named=[],tap=null,own=false; /* own: the page has hung another picture in the window (the children's), so the old one must not fly home */
document.addEventListener('ccc:light',()=>{const L=window.__L,f=L&&L.setGlass;if(f)L.setGlass=c=>{own=true;return f(c)}},{once:true});
const name=e=>{e.style.viewTransitionName='glass';named.push(e)},clear=()=>{named.splice(0).forEach(e=>e.style.viewTransitionName='')};
function place(){ const c=$('.ph canvas'),p=$('.ph'),r=c.getBoundingClientRect(),o=p.getBoundingClientRect(),h=r.height,as=r.width/h,up=as<1.25||matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches,look=p.dataset.look,b=(BOX[look]||BOX.day).slice(up?4:0),mid=up||look==='centre'?.5:.5+.23*Math.min(1,Math.max(0,(as-.85)/.75));
  if(!pane){pane=new Image();pane.className='pane';pane.alt='';pane.decoding='sync';pane.src='assets/pic/'+p.dataset.glass+'.webp';$('.ph .art').after(pane)}
  Object.assign(pane.style,{left:r.left-o.left+mid*r.width+b[0]*h+'px',top:r.top-o.top+b[1]*h+'px',width:b[2]*h+'px',height:b[3]*h+'px'}) }
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');tap=a?{u:a.href,t:Date.now()}:null},true);
addEventListener('pageswap',e=>{ try{ sessionStorage.removeItem(KEY); if(!e.viewTransition)return; clear(); const A=e.activation,push=A?A.navigationType!=='traverse':!!tap&&Date.now()-tap.t<9e3,to=A&&A.entry?A.entry.url:push?tap.u:null;
  const i=push&&to&&hung(file(to));
  if(i){awake(i);name(i);sessionStorage.setItem(KEY,JSON.stringify({g:glass(i),to:file(to)}))}
  else if(!push&&!own&&pane&&pane.naturalWidth){ place(); if(!seen(pane))return; /* an empty opening stays behind in the wall */
    const c=document.createElement('canvas'),x=c.getContext('2d');c.width=480;c.height=720;x.drawImage(pane,0,0,480,720);x.globalCompositeOperation='source-in';x.fillStyle=getComputedStyle($('.ph')).getPropertyValue('--room')||'#cdd0d2';x.fillRect(0,0,480,720);c.className='pane gap';c.style.cssText=pane.style.cssText;pane.before(c);
    pane.classList.add('lit');name(pane);sessionStorage.setItem(KEY,JSON.stringify({g:$('.ph').dataset.glass,from:file(location.href)}));e.viewTransition.finished.finally(()=>{c.remove();pane.classList.remove('lit');clear()}) } }catch(x){} });
addEventListener('pagereveal',e=>{ try{ clear();document.querySelectorAll('.gap').forEach(c=>c.remove());if(pane)pane.classList.remove('lit'); const s=JSON.parse(sessionStorage.getItem(KEY)||'null');sessionStorage.removeItem(KEY); const v=e.viewTransition; if(!v||!s)return;
  if(s.from){const i=hung(s.from,s.g);if(!i)return;awake(i);name(i);i.style.opacity=0; /* only its place is needed: the glass in flight is the old page's. Safari would show both. */ const home=()=>{i.style.opacity='';clear()};v.finished.then(home,home);return}
  const p=$('.ph'); if(!p||p.dataset.glass!==s.g||scrollY>80)return; place();pane.classList.add('lit');name(pane);H.classList.add('vt');
  const sun=()=>{H.classList.add('vt-sun');H.classList.remove('vt')};setTimeout(sun,430); const rest=()=>{clear();sun();setTimeout(()=>{pane.classList.remove('lit');setTimeout(()=>H.classList.remove('vt-sun'),900)},260)};v.finished.then(rest,rest) }catch(x){H.classList.remove('vt','vt-sun')} });
/* ---- 2. the night at the end: dark until half of it is in view, then its three lights come on one by one, once ---- */
addEventListener('DOMContentLoaded',()=>{
  const n=$('.night');if(!n)return;
  const C=window.CCC,w=n.querySelector('[data-when]');if(C&&C.daily){const most=w.innerHTML;C.daily(()=>{const s=C.sunday(),yt='https://www.youtube.com/@christcommunitychurchct/live',a=t=>`<a href="${yt}">${t}</a>`;
    w.innerHTML=!s?most:s.live?`<b>We are live now.</b> ${a('Watch on YouTube')}`:s.home?`<b>${s.today?'Today':C.fmt(s.d)}: church at home.</b> ${a('Join online')}`:`<b>${s.today?'Today':C.fmt(s.d)} at ${C.T(s.start)}</b><br>Can't make it? ${a('Watch online')}`})}
  if(calm||!('IntersectionObserver'in window))return;
  const img=n.querySelector('img'),on=()=>n.classList.remove('off');n.classList.add('off');
  const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();img.complete?on():img.addEventListener('load',on,{once:true});img.addEventListener('error',on,{once:true});setTimeout(on,4000)},{threshold:.5});o.observe(n.querySelector('.ns'))});
})();
