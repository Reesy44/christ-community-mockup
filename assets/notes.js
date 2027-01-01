/* Notes for the church: a ticked question lights its window. Saved on this device only. */
(function(){const C=window.CCC,L=C?C.$$('[data-q]'):[];if(!L.length)return;const c=C.$('[data-count]');let on=C.store.get('notes',[]);
const show=()=>{const n=L.filter(x=>x.checked).length;c.hidden=false;c.textContent=n?(n===L.length?'All '+n+' are settled.':n+' of '+L.length+' settled.'):L.length+' questions, none settled yet.'};
L.forEach(x=>{x.checked=on.includes(x.dataset.q);x.onchange=()=>{on=L.filter(y=>y.checked).map(y=>y.dataset.q);C.store.set('notes',on);show()}});show()})();
