import{registerOffline}from'./picker.js';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const resume=(id,key)=>{const s=read(key);if(s?.phase=='play')document.getElementById(id).textContent=`Resume${s.game?' '+s.game:''}: ${s.players.join(', ')}`};
const refresh=()=>{resume('darts-sub','family-darts-v1');resume('five-sub','family-five-crowns-v1');resume('cards-sub','family-cards-v1')};
refresh();addEventListener('pageshow',refresh);registerOffline();
