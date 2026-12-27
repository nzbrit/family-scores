// Scoring for the general card game page, kept apart from the screen code so it can be tested.
export{totals}from'./five-crowns-rules.js';
// Best total first; equal totals share a place.
export const placings=(t,high)=>t.map((total,p)=>({p,total,place:1+t.filter(x=>high?x>total:x<total).length})).sort((a,b)=>a.place-b.place||a.p-b.p);
// Tap a player to place them next, or again to take them out. The last one left is placed automatically.
export const tap=(order,p,n)=>{
 const auto=order.length==n;
 if(order.includes(p)){const o=auto?order.slice(0,-1):order;return o.filter(x=>x!=p)}
 return fill([...order,p],n);
};
const fill=(o,n)=>o.length==n-1?[...o,[...Array(n).keys()].find(i=>!o.includes(i))]:o;
export const undoTap=(order,n)=>order.slice(0,order.length==n?-2:-1);
export const placeScores=(order,n)=>order.length==n?Array.from({length:n},(_,p)=>order.indexOf(p)+1):null;
export const orderOf=scores=>scores.map((_,p)=>p).sort((a,b)=>scores[a]-scores[b]);
export const checkPoints=(entries,names)=>{
 const scores=[];
 for(let i=0;i<names.length;i++){
  const v=String(entries[i]??'').trim();
  if(v==='')return{error:`Enter a score for ${names[i]}`};
  if(!/^\d{1,4}$/.test(v))return{error:`Check ${names[i]}'s score`};
  scores.push(+v);
 }
 return{scores};
};
