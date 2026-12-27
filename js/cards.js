import{createPicker,esc,registerOffline}from'./picker.js';
import{totals,placings,tap,undoTap,placeScores,orderOf,checkPoints}from'./cards-rules.js';
const $=id=>document.getElementById(id);
const COLORS=['#c8102e','#0d7a3e','#1f5fbf','#e59a00','#7a3fb0','#00838f','#b0457b','#5b6b1f'];
const KEY='family-cards-v1',GAMES='family-scores-card-games';
const def=()=>({phase:'setup',names:[],game:'Rummy',style:'place',high:false,players:[],hands:[],order:[],draft:[],edit:null,confirm:false});
let S=def();
const ORD=n=>n+(['','st','nd','rd'][n]||'th');
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const save=()=>write(KEY,S);
const games=()=>{const g=read(GAMES);return Array.isArray(g)?g:[{name:'Rummy',style:'place',high:false}]};
const same=(a,b)=>a.trim().toLowerCase()==b.trim().toLowerCase();
let tt;
const toast=(m,bad)=>{const t=$('toast');t.textContent=m;t.className='show'+(bad?' bust':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',2200)};
const picker=createPicker($('plist'),{max:8,colors:COLORS,get:()=>S.names,set:n=>{S.names=n;save()}});

const render=()=>{
 $('setup').hidden=S.phase!='setup';$('game').hidden=S.phase=='setup';$('newBtn').hidden=S.phase=='setup';
 if(S.phase=='setup')renderSetup();else renderGame();
 $('modal').hidden=!S.confirm;
 save();
};

const renderChips=()=>{
 const g=games();
 $('gameChips').innerHTML=g.map((x,i)=>`<button class="chip${same(x.name,S.game)?' on':''}" data-act="pick" data-v="${i}">${esc(x.name)}</button>`).join('');
 $('forget').hidden=!g.some(x=>same(x.name,S.game));
};
const renderSetup=()=>{
 picker.render();renderChips();
 if($('gname').value!=S.game)$('gname').value=S.game;
 const on=c=>c?'on':'';
 $('styles').innerHTML=`<button data-act="style" data-v="place" class="${on(S.style=='place')}">By place</button><button data-act="style" data-v="points" class="${on(S.style=='points')}">By points</button>`;
 $('styleNote').textContent=S.style=='place'?'First out scores 1, second 2, third 3 and so on. Lowest total wins.':'Type in the points for each player after every hand.';
 $('winBox').hidden=S.style=='place';
 $('wins').innerHTML=`<button data-act="high" data-v="0" class="${on(!S.high)}">Lowest total</button><button data-act="high" data-v="1" class="${on(S.high)}">Highest total</button>`;
};

const renderGame=()=>{
 const n=S.players.length,t=totals(S.hands,n),fixing=S.edit!=null,place=S.style=='place',pl=placings(t,S.high),g=esc(S.game);
 const lead=S.hands.length?pl.filter(x=>x.place==1).map(x=>x.p):[];
 if(S.phase=='over'&&!fixing){
  const w=lead.map(p=>esc(S.players[p]));
  $('play').innerHTML=`<div class="round"><div class="who">${w.length>1?w.join(' and ')+' tie!':w[0]+' wins!'}</div><div>${g}, ${S.hands.length} hand${S.hands.length>1?'s':''}, ${S.high?'highest':'lowest'} total first</div></div>
   <ol class="final">${pl.map(x=>`<li style="border-left-color:${COLORS[x.p]}"><b>${ORD(x.place)}</b><span>${esc(S.players[x.p])}</span><b>${x.total}</b></li>`).join('')}</ol>
   <div class="acts"><button data-act="resume">Keep playing</button><button class="ok" data-act="again">Play again</button></div>`;
 }else{
  const star=i=>lead.includes(i)?' <i title="Leading">★</i>':'';
  const rows=S.players.map((p,i)=>{const k=S.order.indexOf(i);
   return place
    ?`<button class="fr pr${k>=0?' in':''}" data-act="tap" data-v="${i}" aria-pressed="${k>=0}" style="border-left-color:${COLORS[i]}"><b class="pos">${k>=0?ORD(k+1):''}</b><span class="fn"><span>${esc(p)}${star(i)}</span></span><small>total ${t[i]}</small></button>`
    :`<div class="fr" style="border-left-color:${COLORS[i]}"><div class="fn"><span>${esc(p)}${star(i)}</span><small>total ${t[i]}</small></div><input id="s${i}" data-i="${i}" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="–" aria-label="${esc(p)}'s points this hand" value="${esc(S.draft[i]??'')}"></div>`}).join('');
  $('play').innerHTML=`<div class="round"><div class="who">${fixing?`Fixing hand ${S.edit+1}`:`${g} · Hand ${S.hands.length+1}`}</div><div>${place?'Tap players in the order they go out':'Enter the points for this hand'}</div></div>
   <div class="rows">${rows}</div>
   <div class="acts">${place?`<button data-act="undo" ${S.order.length?'':'disabled'}>Undo</button>`:''}${fixing?'<button data-act="cancelfix">Cancel</button>':`<button data-act="finish" ${S.hands.length?'':'disabled'}>Finish game</button>`}<button class="ok" data-act="save" ${place&&S.order.length<n?'disabled':''}>${fixing?'Save fix':'Save hand'}</button></div>`;
 }
 $('sheet').innerHTML=S.hands.length?`<h3>Hands</h3><div class="scroll"><table><thead><tr><th>Hand</th>${S.players.map(p=>`<th>${esc(p)}</th>`).join('')}</tr></thead>
  <tbody>${S.hands.map((x,i)=>`<tr class="${S.edit===i?'on':''}"><td><button data-act="fix" data-v="${i}" aria-label="Fix hand ${i+1}">Fix</button> ${i+1}</td>${x.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th>Total</th>${t.map(v=>`<th>${v}</th>`).join('')}</tr></tfoot></table></div>`:'';
};

const clear=()=>{S.order=[];S.draft=[]};
const begin=()=>{S.hands=[];clear();S.edit=null;S.phase='play'};
let held=null;// part-entered hand, kept while an earlier one is fixed
const unfix=()=>{S.edit=null;S.order=held?.order||[];S.draft=held?.draft||[];held=null};
const act={
 pick:b=>{const g=games()[+b.dataset.v];S.game=g.name;S.style=g.style;S.high=!!g.high},
 forget:()=>{write(GAMES,games().filter(x=>!same(x.name,S.game)));S.game=''},
 style:b=>{S.style=b.dataset.v;if(S.style=='place')S.high=false},
 high:b=>{S.high=b.dataset.v=='1'},
 go:()=>{
  picker.flush();
  if(S.names.length<2){picker.warn('Choose at least 2 players.');$('plist').scrollIntoView({block:'center'});return false}
  S.game=S.game.trim()||'Card game';
  const g={name:S.game,style:S.style,high:S.high},all=games(),i=all.findIndex(x=>same(x.name,g.name));
  if(i>=0)all[i]=g;else all.push(g);
  write(GAMES,all);S.players=[...S.names];begin();scrollTo(0,0);
 },
 tap:b=>{S.order=tap(S.order,+b.dataset.v,S.players.length)},
 undo:()=>{S.order=undoTap(S.order,S.players.length)},
 save:()=>{
  const n=S.players.length,c=S.style=='place'?{scores:placeScores(S.order,n),error:'Tap everyone in order first'}:checkPoints(S.draft,S.players);
  if(!c.scores){toast(c.error,true);return false}
  if(S.edit!=null){const h=S.edit;S.hands[h]=c.scores;unfix();toast(`Hand ${h+1} fixed`)}
  else{S.hands.push(c.scores);clear();toast(`Hand ${S.hands.length} saved`)}
  document.activeElement?.blur();scrollTo(0,0);
 },
 fix:b=>{if(S.edit==null)held={order:S.order,draft:S.draft};S.edit=+b.dataset.v;const h=S.hands[S.edit];S.order=S.style=='place'?orderOf(h):[];S.draft=h.map(String);scrollTo(0,0)},
 cancelfix:unfix,
 finish:()=>{if(S.order.length||S.draft.some(v=>String(v??'').trim())){toast('Save or clear this hand first',true);return false}S.phase='over';scrollTo(0,0)},
 resume:()=>{S.phase='play'},
 again:begin,
 ask:()=>{S.confirm=true},
 cancel:()=>{S.confirm=false},
 newgame:()=>{S.confirm=false;S.phase='setup';S.hands=[];clear();S.edit=null},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled&&act[b.dataset.act](b)!==false)render()});
$('gname').addEventListener('input',e=>{S.game=e.target.value;renderChips();save()});
$('play').addEventListener('input',e=>{if(e.target.dataset.i!=null){S.draft[+e.target.dataset.i]=e.target.value;save()}});
$('play').addEventListener('keydown',e=>{if(e.key!='Enter'||e.target.dataset.i==null)return;e.preventDefault();
 const next=$('s'+(+e.target.dataset.i+1));if(next)next.focus();else if(act.save()!==false)render()});

const saved=read(KEY);S=Object.assign(def(),saved&&saved.phase?saved:{});S.confirm=false;
if(S.edit!=null){S.edit=null;clear()}
render();registerOffline();
