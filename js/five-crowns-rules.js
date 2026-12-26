// Five Crowns scoring rules, kept apart from the screen code so they can be tested.
export const ROUNDS=11;
const WILD=['3s','4s','5s','6s','7s','8s','9s','10s','Jacks','Queens','Kings'];
export const cards=r=>r+3;
export const wild=r=>WILD[r];
export const dealer=(first,r,n)=>(first+r)%n;
export const totals=(rounds,n)=>Array.from({length:n},(_,p)=>rounds.reduce((a,r)=>a+r[p],0));
// Lowest total first; equal totals share a place.
export const placings=t=>t.map((total,p)=>({p,total,place:1+t.filter(x=>x<total).length})).sort((a,b)=>a.total-b.total||a.p-b.p);
// Returns {scores} or {error}. The most a card can cost is 50 (a joker).
export const checkRound=(entries,r,names)=>{
 const scores=[];
 for(let i=0;i<names.length;i++){
  const v=String(entries[i]??'').trim();
  if(v==='')return{error:`Enter a score for ${names[i]}`};
  if(!/^\d+$/.test(v))return{error:`Check ${names[i]}'s score`};
  if(+v>cards(r)*50)return{error:`${v} is too high for ${cards(r)} cards`};
  scores.push(+v);
 }
 return scores.includes(0)?{scores}:{error:'Whoever went out needs a 0'};
};
