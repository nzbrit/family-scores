import{createPicker,registerOffline}from'./picker.js';
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS=['#c8102e','#0d7a3e','#1f5fbf','#e59a00','#7a3fb0','#00838f'];
const IMPOSSIBLE=[163,166,169,172,173,175,176,178,179];
const KEY='family-darts-v1';
const def=()=>({phase:'setup',names:[],start:501,dout:true,mode:'total',playOn:true,players:[],cur:0,starter:0,turns:[],darts:[],entry:'',mult:1,wins:[],winner:null,confirm:false});
let S=def();
const picker=createPicker($('plist'),{max:6,colors:COLORS,get:()=>S.names,set:n=>{S.names=n;save()}});

/* ---------- checkout table ---------- */
const ALL=[];for(let n=1;n<=20;n++)ALL.push({l:''+n,v:n},{l:'D'+n,v:2*n,d:1},{l:'T'+n,v:3*n});
ALL.push({l:'25',v:25},{l:'Bull',v:50,d:1});
const DBL=ALL.filter(x=>x.d);
const DORDER=['D20','D16','D18','D12','D10','D8','D19','D17','D14','D15','D13','D11','D9','D7','D6','D5','D4','D3','D2','D1','Bull'];
const sr=x=>{const n=+x.l.slice(1);if(x.l[0]=='T')return n>=10?20-n:42-n;if(x.l[0]=='D')return 50-n;if(x.l=='25')return 31;if(x.l=='Bull')return 32;return 31-(+x.l)};
const CO=[{},{},{},{}];
const put=(k,list)=>{const f=list[list.length-1],t=list.reduce((a,x)=>a+x.v,0);const sc=DORDER.indexOf(f.l)*4+list.slice(0,-1).reduce((a,x,i)=>a+sr(x)*(i?1:2),0);if(!CO[k][t]||CO[k][t].sc>sc)CO[k][t]={sc,l:list.map(x=>x.l)}};
for(const f of DBL){put(1,[f]);for(const a of ALL){put(2,[a,f]);for(const b of ALL)if(sr(a)<=sr(b))put(3,[a,b,f])}}
const checkout=(r,left)=>{for(let k=1;k<=left;k++)if(CO[k][r])return CO[k][r].l;return null};

/* ---------- derived ---------- */
const scored=p=>S.turns.reduce((a,t)=>a+(t.p==p&&!t.bust?t.pts:0),0);
const rem=p=>S.start-scored(p);
const finOrder=()=>S.turns.filter(t=>t.fin).map(t=>t.p);
const ORD=n=>n+(['','st','nd','rd'][n]||'th');
const nextUp=p=>{const f=finOrder(),n=S.players.length;for(let i=1;i<=n;i++){const q=(p+i)%n;if(!f.includes(q))return q}return p};
const ranking=()=>{const f=finOrder();return[...f,...S.players.map((_,i)=>i).filter(i=>!f.includes(i)).sort((a,b)=>rem(a)-rem(b))]};
const dartSum=()=>S.darts.reduce((a,d)=>a+d.v,0);
const stats=p=>{const ts=S.turns.filter(t=>t.p==p),n=ts.reduce((a,t)=>a+t.n,0),pts=scored(p);
 return{n,avg:n?(pts/n*3).toFixed(1):'–',best:Math.max(0,...ts.filter(t=>!t.bust).map(t=>t.pts)),last:ts.length?ts[ts.length-1]:null}};

/* ---------- save ---------- */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};

/* ---------- dartboard picture ---------- */
const drawBoard=()=>{
 const order=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
 const pt=(r,a)=>[(r*Math.sin(a)).toFixed(2),(-r*Math.cos(a)).toFixed(2)];
 const wedge=(r1,r2,a1,a2,fill)=>{const[x1,y1]=pt(r2,a1),[x2,y2]=pt(r2,a2),[x3,y3]=pt(r1,a2),[x4,y4]=pt(r1,a1);
  return `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z" fill="${fill}"/>`};
 let s='<circle r="208" fill="#0b0a08"/><circle r="172" fill="#2a2a2a"/>';
 order.forEach((n,i)=>{const a1=(i-.5)*Math.PI/10,a2=(i+.5)*Math.PI/10,dark=i%2==0;
  const sc=dark?'#1b1b1b':'#eadfc4',rc=dark?'#c8102e':'#0d7a3e';
  s+=wedge(16,99,a1,a2,sc)+wedge(99,107,a1,a2,rc)+wedge(107,162,a1,a2,sc)+wedge(162,170,a1,a2,rc);
  const[x,y]=pt(189,i*Math.PI/10);s+=`<text x="${x}" y="${y}" fill="#eadfc4" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="24" text-anchor="middle" dominant-baseline="central">${n}</text>`});
 s+='<circle r="16" fill="#0d7a3e"/><circle r="6.4" fill="#c8102e"/>';
 s+='<g transform="rotate(-38)"><line x1="0" y1="-60" x2="0" y2="-150" stroke="#9aa3ad" stroke-width="3"/><rect x="-5" y="-185" width="10" height="38" rx="3" fill="#e59a00"/><path d="M0 -180 L-22 -215 L0 -200 L22 -215Z" fill="#c8102e"/></g>';
 $('dartboard').innerHTML=s;
};

/* ---------- render ---------- */
const render=()=>{
 $('setup').hidden=S.phase!='setup';$('game').hidden=S.phase=='setup';$('newBtn').hidden=S.phase=='setup';
 if(S.phase=='setup')renderSetup();else renderGame();
 renderModal();save();
};

const renderSetup=()=>{
 picker.render();
 const std=[301,501,701];
 $('starts').innerHTML=std.map(v=>`<button data-act="start" data-v="${v}" class="${S.start==v?'on':''}">${v}</button>`).join('')+
  `<input id="custom" type="number" inputmode="numeric" min="2" max="9999" placeholder="Other" aria-label="Custom starting score" value="${std.includes(S.start)?'':S.start}">`;
 $('onwin').innerHTML=`<button data-act="playon" data-v="1" class="${S.playOn?'on':''}">Play on for places</button><button data-act="playon" data-v="0" class="${S.playOn?'':'on'}">First out wins</button>`;
 $('finish').innerHTML=`<button data-act="dout" data-v="1" class="${S.dout?'on':''}">Double out</button><button data-act="dout" data-v="0" class="${S.dout?'':'on'}">Any finish</button>`;
};

const renderGame=()=>{
 const fo=finOrder();
 $('players').innerHTML=S.players.map((n,i)=>{const st=stats(i),pl=fo.indexOf(i);
  return `<div class="pc${i==S.cur&&S.phase=='play'?' cur':''}${pl>=0?' out':''}" style="border-left:6px solid ${COLORS[i]}">${pl>=0?`<span class="place">${ORD(pl+1)}</span>`:''}
   <div class="nm">${esc(n)}</div>${S.wins[i]?`<span class="legs" title="Legs won">${S.wins[i]} won</span>`:''}
   <div class="num">${rem(i)}</div>
   <div class="st">avg ${st.avg}${st.last?` · last ${st.last.bust?'bust':st.last.pts}`:''}</div></div>`}).join('');
 const p=S.cur,left=3-S.darts.length,r=rem(p)-(S.mode=='darts'?dartSum():0);
 let hint='';
 if(S.dout&&r<=170){const c=checkout(r,S.mode=='darts'?left:3);hint=c?`<div class="hint">Checkout: ${c.join(' · ')}</div>`:`<div class="hint no">No checkout</div>`}
 else if(!S.dout&&r<=60)hint='<div class="hint">Any finish</div>';
 const body=S.mode=='darts'
  ?`<div class="slots">${[0,1,2].map(i=>{const d=S.darts[i];return `<span class="${d?'f':i==S.darts.length?'n':''}">${d?esc(d.l):i==S.darts.length?`Dart ${i+1}`:''}</span>`}).join('')}</div>`
  :`<div class="entry"><span>${S.entry||'&nbsp;'}</span><small>score this turn</small></div>`;
 $('turn').innerHTML=`<div class="who"><i style="background:${COLORS[p]}"></i><span>${esc(S.players[p])} to throw</span>${S.mode=='darts'?`<b>This turn: ${dartSum()}</b>`:''}</div><div class="big num">${r}<small>left</small></div>${hint}${body}`;
 document.querySelectorAll('.tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.v==S.mode);b.setAttribute('aria-selected',b.dataset.v==S.mode);b.disabled=S.darts.length>0&&b.dataset.v!=S.mode});
 const undo=`<button class="undo" data-act="undo" ${S.turns.length||S.darts.length||S.entry?'':'disabled'}>Undo</button>`;
 if(S.mode=='total'){
  $('pad').innerHTML=`<div class="quick">${[26,41,45,60,81,85,100,121,140,180].map(v=>`<button data-act="quick" data-v="${v}">${v}</button>`).join('')}</div>
   <div class="keys">${[1,2,3,4,5,6,7,8,9].map(v=>`<button data-act="key" data-v="${v}">${v}</button>`).join('')}
   <button data-act="back" aria-label="Delete digit">⌫</button><button data-act="key" data-v="0">0</button><button class="ok" data-act="enter">Enter</button></div>
   <div class="row3" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button data-act="zero">No score</button>${undo}</div>`;
 }else{
  $('pad').innerHTML=`<div class="mults">${[['1','Single'],['2','Double'],['3','Treble']].map(([v,l])=>`<button data-act="mult" data-v="${v}" class="${S.mult==v?'on':''}">${l}</button>`).join('')}</div>
   <div class="nums m${S.mult}">${Array.from({length:20},(_,i)=>`<button data-act="dart" data-v="${i+1}">${i+1}</button>`).join('')}</div>
   <div class="row3"><button data-act="dart" data-v="25" ${S.mult==3?'disabled':''}>${S.mult==2?'Bull 50':'25'}</button><button data-act="miss">Miss</button>${undo}<button data-act="next" ${S.darts.length?'':'disabled'}>End turn</button></div>`;
 }
};

const renderModal=()=>{
 const m=$('modal');
 if(S.confirm){m.hidden=false;$('box').innerHTML=`<h2>Start a new game?</h2><p>The current scores will be cleared.</p><div class="btns"><button data-act="cancel">Keep playing</button><button class="pri" data-act="newgame">New game</button></div>`;return}
 if(S.phase=='over'){m.hidden=false;const w=S.winner;
  $('box').innerHTML=`<h2 style="color:${COLORS[w]}">${esc(S.players[w])} wins!</h2><p>${S.playOn&&S.players.length>1?'Final placings for this leg.':'Checked out '+S.turns.filter(t=>t.fin)[0].pts+' to win the leg.'}</p>
  <table><thead><tr><th>Place</th><th>Left</th><th>Avg</th><th>Best</th><th>Legs</th></tr></thead><tbody>
  ${ranking().map((i,k)=>{const st=stats(i),n=S.players[i];return `<tr><td>${ORD(k+1)} ${esc(n)}</td><td>${rem(i)}</td><td>${st.avg}</td><td>${st.best}</td><td>${S.wins[i]||0}</td></tr>`}).join('')}</tbody></table>
  <div class="btns"><button data-act="undo">Undo last turn</button><button data-act="newgame">New players</button><button class="pri" data-act="again">Play again</button></div>`;return}
 m.hidden=true;
};

let tt;
const toast=(msg,bust)=>{const t=$('toast');t.textContent=msg;t.className='show'+(bust?' bust':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',1800)};

/* ---------- game logic ---------- */
const commit=(pts,n,bust,list)=>{
 const p=S.cur,win=!bust&&rem(p)-pts==0;
 S.turns.push({p,pts,n,bust,list,fin:win||undefined});S.darts=[];S.entry='';S.mult=1;
 const fo=finOrder(),left=S.players.length-fo.length;
 if(win&&(!S.playOn||left<=1)){S.winner=fo[0];S.wins[S.winner]=(S.wins[S.winner]||0)+1;S.phase='over'}
 else if(win){toast(`${S.players[p]} finishes ${ORD(fo.length)}!`);S.cur=nextUp(p)}
 else{S.cur=nextUp(p);toast(bust?`${S.players[p]}: bust!`:`${S.players[p]}: ${list?list.join(' ')+' = ':''}${pts}`,bust)}
};

const enterTotal=v=>{
 if(isNaN(v))return;
 if(v>180||IMPOSSIBLE.includes(v)){toast(`${v} isn't possible with 3 darts`,1);S.entry='';return}
 const nr=rem(S.cur)-v;
 const bust=nr<0||(S.dout&&nr==1)||(S.dout&&nr==0&&!checkout(v,3));
 commit(v,3,bust,null);
};

const throwDart=d=>{
 S.darts.push(d);S.mult=1;
 const r=rem(S.cur)-dartSum();
 if(r<0||(S.dout&&r==1)||(r==0&&S.dout&&!d.d))commit(dartSum(),S.darts.length,true,S.darts.map(x=>x.l));
 else if(r==0||S.darts.length==3)commit(dartSum(),S.darts.length,false,S.darts.map(x=>x.l));
};

const undo=()=>{
 if(S.phase=='play'&&S.darts.length){S.darts.pop();return}
 if(S.phase=='play'&&S.entry){S.entry='';return}
 const t=S.turns.pop();if(!t)return;
 if(S.phase=='over'){S.wins[S.winner]--;S.winner=null;S.phase='play'}
 S.cur=t.p;S.darts=[];S.entry='';
 toast(`Undid ${S.players[t.p]}'s turn`);
};

const startGame=()=>{
 picker.flush();if(!S.names.length){picker.warn('Choose at least one player.');return false}
 const c=$('custom');if(c&&c.value){const v=parseInt(c.value);if(v>=2&&v<=9999)S.start=v}
 S.players=S.names.map((n,i)=>n.trim()||`Player ${i+1}`);S.names=[...S.players];
 S.wins=S.players.map(()=>0);S.starter=0;S.cur=0;S.turns=[];S.darts=[];S.entry='';S.winner=null;S.phase='play';
};

const act={
 start:b=>{S.start=+b.dataset.v},
 dout:b=>{S.dout=b.dataset.v=='1'},
 playon:b=>{S.playOn=b.dataset.v=='1'},
 go:startGame,
 mode:b=>{if(!S.darts.length){S.mode=b.dataset.v;S.entry=''}},
 key:b=>{if(S.entry.length<3)S.entry=(S.entry+b.dataset.v).replace(/^0+(?=\d)/,'')},
 back:()=>{S.entry=S.entry.slice(0,-1)},
 enter:()=>{if(S.entry!=='')enterTotal(parseInt(S.entry))},
 quick:b=>enterTotal(+b.dataset.v),
 zero:()=>enterTotal(0),
 mult:b=>{S.mult=+b.dataset.v},
 dart:b=>{const n=+b.dataset.v,m=S.mult;if(n==25&&m==3)return;
  throwDart({v:n*m,d:m==2,l:n==25?(m==2?'Bull':'25'):(m==1?''+n:(m==2?'D':'T')+n)})},
 miss:()=>throwDart({v:0,d:false,l:'Miss'}),
 next:()=>{if(S.darts.length)commit(dartSum(),3,false,S.darts.map(x=>x.l))},
 undo,
 ask:()=>{S.confirm=true},
 cancel:()=>{S.confirm=false},
 newgame:()=>{S.confirm=false;S.phase='setup';S.turns=[];S.darts=[];S.winner=null},
 again:()=>{S.starter=(S.starter+1)%S.players.length;S.cur=S.starter;S.turns=[];S.darts=[];S.entry='';S.winner=null;S.phase='play'},
};

document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;if(act[b.dataset.act]?.(b)!==false)render()});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id=='custom'){const v=parseInt(t.value);if(v>=2&&v<=9999){S.start=v;document.querySelectorAll('#starts button').forEach(b=>b.classList.remove('on'));save()}}
});
document.addEventListener('keydown',e=>{
 if(S.phase!='play'||S.mode!='total'||e.target.tagName=='INPUT'||S.confirm)return;
 if(/^\d$/.test(e.key))act.key({dataset:{v:e.key}});
 else if(e.key=='Backspace')act.back();
 else if(e.key=='Enter'){e.preventDefault();act.enter()}
 else return;
 render();
});

const saved=load();
S=Object.assign(def(),saved&&saved.phase?saved:{});S.confirm=false;
drawBoard();render();registerOffline();
}
