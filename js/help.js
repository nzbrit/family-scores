import{registerOffline}from'./picker.js';
// Opened from a game: show that game's section and offer the way back to it.
const FROM={darts:['darts.html','Darts'],'five-crowns':['five-crowns.html','Five Crowns'],cards:['cards.html','Card Games']};
const id=location.hash.slice(1),el=id&&document.getElementById(id);
if(FROM[id]){const b=document.getElementById('back');b.href=FROM[id][0];b.textContent='‹ '+FROM[id][1]}
if(el?.tagName=='DETAILS'){el.open=true;el.scrollIntoView()}else document.getElementById('start').open=true;
const offline=()=>{document.getElementById('vidnote').textContent="The video needs an internet connection. Everything it covers is written below."};
if(!navigator.onLine)offline();
addEventListener('offline',offline);document.querySelector('#vid source').addEventListener('error',offline);
registerOffline();
