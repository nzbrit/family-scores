// Shared "who's playing" list. Saved names live in this browser only.
const KEY='family-scores-players';
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(n=>typeof n=='string'):[]}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const same=(a,b)=>a.toLowerCase()==b.toLowerCase();

// get() returns the chosen names in playing order; set(names) stores them.
export function createPicker(el,{max,colors,get,set}){
 let typed='',editing=false,msg='';
 const render=()=>{
  const all=load(),sel=get();
  sel.forEach(n=>{if(!all.some(x=>same(x,n)))all.push(n)});
  el.innerHTML=`<div class="chips">${all.map(n=>{const i=sel.indexOf(n);
    return editing
     ?`<button type="button" class="chip" data-pk="del" data-n="${esc(n)}" aria-label="Remove ${esc(n)} from saved names">${esc(n)} <b>×</b></button>`
     :`<button type="button" class="chip${i>=0?' on':''}" data-pk="tog" data-n="${esc(n)}" aria-pressed="${i>=0}">${i>=0?`<b style="background:${colors[i]}">${i+1}</b>`:''}${esc(n)}</button>`}).join('')}</div>
   <div class="prow"><input data-pk="new" value="${esc(typed)}" maxlength="16" placeholder="Add a name" aria-label="Add a name" autocomplete="off" enterkeyhint="done"><button type="button" class="addn" data-pk="add">Add</button></div>
   <p class="note" role="status">${msg||(editing?'Tap a name to remove it from this device.':`Tap names in playing order, up to ${max}.`)} ${all.length?`<button type="button" class="link" data-pk="edit">${editing?'Done':'Remove names'}</button>`:''}</p>`;
 };
 const add=()=>{
  const n=typed.trim();msg='';if(!n)return;
  const all=load(),known=all.find(x=>same(x,n))||n,sel=get();
  if(!all.includes(known))save([...all,known]);
  if(!sel.includes(known)){if(sel.length<max)set([...sel,known]);else msg=`Only ${max} can play. ${esc(known)} is saved for next time.`}
  typed='';
 };
 el.addEventListener('input',e=>{if(e.target.dataset.pk=='new')typed=e.target.value});
 el.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.dataset.pk=='new'){e.preventDefault();add();render();el.querySelector('input').focus()}});
 el.addEventListener('click',e=>{
  const b=e.target.closest('button[data-pk]');if(!b)return;
  const n=b.dataset.n,sel=get();msg='';
  if(b.dataset.pk=='add')add();
  else if(b.dataset.pk=='edit')editing=!editing;
  else if(b.dataset.pk=='del'){save(load().filter(x=>x!=n));set(sel.filter(x=>x!=n));if(!load().length)editing=false}
  else if(sel.includes(n))set(sel.filter(x=>x!=n));
  else if(sel.length<max)set([...sel,n]);
  else msg=`Only ${max} can play.`;
  render();
 });
 // flush() keeps a name that was typed but not added yet.
 return{render,flush:add,warn:m=>{msg=m;render()}};
}
export const registerOffline=()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})};
