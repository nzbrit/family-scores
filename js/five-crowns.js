import{createPicker,esc,registerOffline}from'./picker.js';
import{ROUNDS,cards,wild,dealer,totals,placings,checkRound}from'./five-crowns-rules.js';
const $=id=>document.getElementById(id);
const COLORS=['#c8102e','#0d7a3e','#1f5fbf','#e59a00','#7a3fb0','#00838f','#b0457b'];
const KEY='family-five-crowns-v1';
const def=()=>({phase:'setup',names:[],players:[],first:0,rounds:[],draft:[],edit:null,confirm:false});
let S=def();
const ORD=n=>n+(['','st','nd','rd'][n]||'th');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
let tt;
const toast=(m,bad)=>{const t=$('toast');t.textContent=m;t.className='show'+(bad?' bust':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',2200)};

const picker=createPicker($('plist'),{max:7,colors:COLORS,get:()=>S.names,set:n=>{const d=S.names[S.first];S.names=n;S.first=Math.max(0,n.indexOf(d));renderDealer();save()}});
const renderDealer=()=>{$('dealerBox').hidden=S.names.length<2;
 $('dealers').innerHTML=S.names.map((n,i)=>`<button data-act="first" data-v="${i}" class="${S.first==i?'on':''}">${esc(n)}</button>`).join('')};

const render=()=>{
 $('setup').hidden=S.phase!='setup';$('game').hidden=S.phase=='setup';$('newBtn').hidden=S.phase=='setup';
 if(S.phase=='setup'){picker.render();renderDealer()}else renderGame();
 $('modal').hidden=!S.confirm;
 save();
};

const renderGame=()=>{
 const n=S.players.length,t=totals(S.rounds,n),over=S.phase=='over',fixing=S.edit!=null,r=fixing?S.edit:S.rounds.length;
 const pl=placings(t),lead=S.rounds.length?pl.filter(x=>x.place==1).map(x=>x.p):[];
 if(over&&!fixing){
  const w=lead.map(p=>esc(S.players[p]));
  $('play').innerHTML=`<div class="round"><div class="who">${w.length>1?w.join(' and ')+' tie!':w[0]+' wins!'}</div><div>Final placings, lowest total first</div></div>
   <ol class="final">${pl.map(x=>`<li style="border-left-color:${COLORS[x.p]}"><b>${ORD(x.place)}</b><span>${esc(S.players[x.p])}</span><b>${x.total}</b></li>`).join('')}</ol>
   <div class="acts"><button data-act="ask">New players</button><button class="ok" data-act="again">Play again</button></div>`;
 }else{
  $('play').innerHTML=`<div class="round"><div class="who">${fixing?'Fixing round':'Round'} ${r+1} of ${ROUNDS}</div>
    <div class="facts"><span><b>${cards(r)}</b> cards</span><span><b>${wild(r)}</b> are wild</span><span>Dealer: <b>${esc(S.players[dealer(S.first,r,n)])}</b></span></div></div>
   <div class="rows">${S.players.map((p,i)=>`<div class="fr" style="border-left-color:${COLORS[i]}"><div class="fn"><span>${esc(p)}${lead.includes(i)?' <i title="Leading">★</i>':''}</span><small>total ${t[i]}</small></div>
     <button data-act="out" data-v="${i}">Out</button><input id="s${i}" data-i="${i}" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="–" aria-label="${esc(p)}'s points this round" value="${esc(S.draft[i]??'')}"></div>`).join('')}</div>
   <div class="acts">${fixing?'<button data-act="cancelfix">Cancel</button>':''}<button class="ok" data-act="save">${fixing?'Save fix':'Save round'}</button></div>
   <p class="note">3 to 10 count face value. Jack 11, Queen 12, King 13, wild card 20, joker 50. Tap Out for whoever went out.</p>`;
 }
 $('sheet').innerHTML=S.rounds.length?`<h3>Rounds</h3><div class="scroll"><table><thead><tr><th>Wild</th>${S.players.map(p=>`<th>${esc(p)}</th>`).join('')}<th></th></tr></thead>
  <tbody>${S.rounds.map((x,i)=>`<tr class="${S.edit===i?'on':''}"><td>${wild(i)}</td>${x.map(v=>`<td>${v}</td>`).join('')}<td><button data-act="fix" data-v="${i}" aria-label="Fix round ${i+1}">Fix</button></td></tr>`).join('')}</tbody>
  <tfoot><tr><th>Total</th>${t.map(v=>`<th>${v}</th>`).join('')}<th></th></tr></tfoot></table></div>`:'';
};

const begin=()=>{S.rounds=[];S.draft=[];S.edit=null;S.phase='play'};
let held=[];// part-entered round, kept while an earlier one is fixed
const act={
 first:b=>{S.first=+b.dataset.v},
 go:()=>{picker.flush();if(S.names.length<2){picker.warn('Five Crowns needs at least 2 players.');return false}S.players=[...S.names];begin()},
 out:b=>{S.draft[+b.dataset.v]='0'},
 save:()=>{
  const r=S.edit??S.rounds.length,c=checkRound(S.draft,r,S.players);
  if(c.error){toast(c.error,true);return false}
  S.rounds[r]=c.scores;
  if(S.edit!=null){S.edit=null;S.draft=held;held=[];toast(`Round ${r+1} fixed`)}
  else{S.draft=[];if(S.rounds.length==ROUNDS)S.phase='over'}
  document.activeElement?.blur();scrollTo(0,0);
 },
 fix:b=>{if(S.edit==null)held=S.draft;S.edit=+b.dataset.v;S.draft=S.rounds[S.edit].map(String);scrollTo(0,0)},
 cancelfix:()=>{S.edit=null;S.draft=held;held=[]},
 again:()=>{S.first=(S.first+1)%S.players.length;begin()},
 ask:()=>{S.confirm=true},
 cancel:()=>{S.confirm=false},
 newgame:()=>{S.confirm=false;S.phase='setup';S.rounds=[];S.draft=[];S.edit=null},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&act[b.dataset.act](b)!==false)render()});
$('play').addEventListener('input',e=>{if(e.target.dataset.i!=null){S.draft[+e.target.dataset.i]=e.target.value;save()}});
$('play').addEventListener('keydown',e=>{if(e.key!='Enter'||e.target.dataset.i==null)return;e.preventDefault();
 const next=$('s'+(+e.target.dataset.i+1));if(next)next.focus();else if(act.save()!==false)render()});

const saved=load();S=Object.assign(def(),saved&&saved.phase?saved:{});S.confirm=false;
if(S.edit!=null){S.edit=null;S.draft=[]}
render();registerOffline();
