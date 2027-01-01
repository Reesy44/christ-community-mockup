/* The gospel in broken glass: God (whole), Man (a grey heap), Christ (a cross of light, and the pieces fly home), Response.
   The page is complete without this file: whole glass, lit cross, all four texts. */
(function(){const C=window.CCC,S=C&&C.$('.gsp');if(!S)return;const{$,$$,calm}=C;
const P=$$('.p',S),chips=$$('.gc button',S),A=$$('[data-a]',S),svg=$('.gs',S),cap=$('.cap span',S),tr=$('[data-try]',S),NAME=['god','man','christ','response'];
const CAP=["The church's logo, in 36 pieces of glass.",'','The cross is the space between the pieces.','Every piece is back in its place.'];
const ALT=["The church's cross in glass, whole","The church's cross in glass, broken into pieces","A cross of light, with the pieces of glass back around it","The church's cross in glass, whole, with light in the cross"];
const v=(p,n)=>parseFloat(p.style.getPropertyValue(n)),POS=P.map(p=>{const b=p.getBBox(),x=b.x+b.width/2,y=b.y+b.height/2;return{p,x,y,hx:x+v(p,'--dx'),hy:y+v(p,'--dy')}});
let at=-1,T=[],seen=false;const up=new Map(),later=(f,ms)=>T.push(setTimeout(f,ms)),cls=(c,on)=>S.classList.toggle(c,on),paint=()=>S.getBoundingClientRect();
S.classList.add('js');$$('[data-js]',S).forEach(e=>e.hidden=false);
/* a wave of light over the glass, from the upper left or from where you touch it */
function shine(x,y){cls('shine',false);P.forEach((p,i)=>x===undefined?p.style.removeProperty('--w'):p.style.setProperty('--w',Math.round(Math.hypot(POS[i].x-x,POS[i].y-y)*1.5)+'ms'));paint();cls('shine',true)}
/* without the travel: put everything in a state at once */
function set(down,cross){cls('now',true);cls('quick',false);cls('down',down);cls('cross',cross);paint();cls('now',false)}
function land(){up.forEach((a,p)=>{if(a.cancel){const t=getComputedStyle(p).transform;p.style.transform=t;a.cancel();paint();p.style.transform=''}p.classList.remove('up')});up.clear()}
/* one piece rises to its place, holds, and slides down again */
function lift(o){const p=o.p;if(up.has(p))return;p.parentNode.append(p);
  if(calm){p.classList.add('up');up.set(p,{});later(()=>{p.classList.remove('up');up.delete(p)},1000);return}
  const s=getComputedStyle(p),low=`translate(${s.getPropertyValue('--dx')},${s.getPropertyValue('--dy')}) scale(1,${s.getPropertyValue('--k')}) rotate(${s.getPropertyValue('--r')})`,home='translate(0px,0px) scale(1,1) rotate(0deg)';
  const a=p.animate([{transform:low,easing:'cubic-bezier(.3,0,.1,1)'},{transform:home,offset:.3125},{transform:home,offset:.6875,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:low}],1600);up.set(p,a);a.onfinish=()=>up.delete(p)}
function show(i,move){const was=at,same=i===was;T.forEach(clearTimeout);T=[];land();at=i;S.dataset.s=NAME[i];cls('shine',false);
  chips.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));A.forEach((a,k)=>a.hidden=k!==i);cap.textContent=CAP[i];tr.hidden=i!==1;svg.setAttribute('aria-label',ALT[i]);
  if(move){const h=$('h2',A[i]);h.focus({preventScroll:true})}
  if(was>=0){const g=$('.gc',S),r=g.getBoundingClientRect(),top=($('.bar')||g).offsetHeight+10;if(r.top<top-4||r.bottom>innerHeight)scrollTo({top:scrollY+r.top-top,behavior:calm?'auto':'smooth'})}
  if(calm)return set(i===1,i>1);
  if(i===0){cls('cross',false);cls('down',false);cls('quick',false);if(was>=0)later(()=>shine(),same?0:was===1?1250:300)}
  else if(i===1){if(same)set(false,false);cls('quick',false);cls('cross',false);later(()=>cls('down',true),same?260:was>1?200:60)}
  else if(i===2||was<2){/* the cross comes first, then everything comes home to it */
    let t=0;if(was!==1){cls('cross',false);cls('quick',true);cls('down',true);t=600}/* not broken yet: it falls first, quickly */
    later(()=>cls('cross',true),t+40);later(()=>{cls('quick',false);cls('down',false)},t+700)}
  else{cls('quick',false);cls('down',false);cls('cross',true);shine()}}
chips.forEach((b,i)=>b.onclick=()=>show(i));$$('[data-n]',S).forEach(b=>b.onclick=()=>show(+b.dataset.n,true));
tr.onclick=()=>{const L=POS.filter(o=>!up.has(o.p));if(L.length)lift(L[Math.floor(Math.random()*L.length)])};
svg.addEventListener('click',e=>{const m=svg.getScreenCTM();if(!m)return;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
  if(at!==1){if(!calm)shine(q.x,q.y);return}
  const o=POS.filter(o=>!up.has(o.p)).sort((a,b)=>Math.hypot(a.hx-q.x,(a.hy-q.y)*1.4)-Math.hypot(b.hx-q.x,(b.hy-q.y)*1.4))[0];if(o)lift(o)});
set(false,false);show(0);
if(!calm)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(at===0)shine()}},{threshold:.6}).observe(svg);
})();
