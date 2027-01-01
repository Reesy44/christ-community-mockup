/* Ten minutes a day: every lit pane throws its color on the wall below. The same window again, upside down, drawn very small: stretching it is the blur. */
(function(){const P=document.querySelector('#panes'),c=document.querySelector('#tl');if(!P||!c)return;
const B=[...P.children],x=c.getContext('2d'),S=document.createElement('canvas'),s=S.getContext('2d'),W=c.width,H=c.height;S.width=10;S.height=11;let due=0;
/* where each of the 64 stands: two rows of six under a row of four, then six rows of eight */
const at=i=>i<4?[i+2,0]:i<10?[i-3,1]:i<16?[i-9,2]:[(i-16)%8,3+Math.floor((i-16)/8)];
function light(){due=0;s.clearRect(0,0,10,11);x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);
  B.forEach((b,i)=>{if(!b.classList.contains('lit'))return;const[a,r]=at(i);s.fillStyle=b.style.getPropertyValue('--c');s.fillRect(a+1,9-r,1,1)});
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.globalAlpha=.85;x.drawImage(S,0,0,W,H);x.globalAlpha=1;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,W,H)}
new MutationObserver(()=>{if(!due)due=requestAnimationFrame(light)}).observe(P,{subtree:true,attributes:true,attributeFilter:['class']});light()})();
