/* PO95 · one catalogue for the lounge and all four desktops. */
(()=>{
'use strict';
const app=document.getElementById('music');
const music=window.PO95Music;
if(!app||!music)return;
let lang=document.documentElement.lang.slice(0,2);
const tr=(pt,en,fr,es)=>({pt,en,fr,es})[lang]||pt;
const q=s=>app.querySelector(s), deck=q('#deck'),seek=q('#seek'),filter=q('#music-category'),album=q('.album'),player=q('.player');
const name=c=>music.label(c,lang),byId=new Map(music.songs.map(s=>[s.id,s]));
let group='all',current=1,queue=music.ids('all'),generation=0;
const read=k=>{try{return JSON.parse(sessionStorage.getItem('po95v7:'+k))}catch{return null}};
const save=(k,v)=>{try{sessionStorage.setItem('po95v7:'+k,JSON.stringify(v))}catch{}};
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const fill=(node,text)=>{if(node.textContent!==text)node.textContent=text};
const btns=new Map();
for(const cat of ['all',...music.categories])filter.add(new Option(name(cat)+' ('+music.ids(cat).length+')',cat));
for(const s of music.songs){
 const b=document.createElement('button');b.type='button';b.dataset.file=s.id;b.dataset.duration=s.duration;
 b.innerHTML='<span></span><bdi></bdi><b class="genre"></b><time></time>';
 b.firstChild.textContent=String(s.id).padStart(2,'0');
 b.querySelector('bdi').textContent=s.title;
 b.querySelector('.genre').textContent=name(s.category);
 b.lastChild.textContent=time(s.duration);
 b.addEventListener('click',()=>select(s.id,true));btns.set(s.id,b);album.appendChild(b)
}
function progress(){
 const duration=Number.isFinite(deck.duration)?Math.round(deck.duration):byId.get(current).duration;
 seek.max=duration;seek.value=Math.floor(deck.currentTime);
 fill(q('#elapsed'),time(deck.currentTime));fill(q('#total'),time(duration))
}
let audioFailed=false;
function status(playing,failed=false){
 audioFailed=failed;
 const paused=!playing&&deck.currentTime>0;
 app.classList.toggle('playing',playing);
 fill(q('#play'),playing?tr('Pausa','Pause','Pause','Pausa'):paused?tr('Retomar','Resume','Reprendre','Reanudar'):tr('Reproduzir','Play','Lire','Reproducir'));
 fill(player.querySelector('span'),failed?tr('Áudio indisponível','Audio unavailable','Son indisponible','Audio no disponible'):
 playing?tr('A reproduzir','Playing','Lecture en cours','En reproducción'):paused?tr('Em pausa','Paused','En pause','En pausa'):tr('Parado','Stopped','Arrêt','Detenido'))
}
function reveal(){
 const row=btns.get(current);
 if(!row||!row.offsetHeight)return;
 const d=row.getBoundingClientRect(),r=album.getBoundingClientRect();
 if(d.top<r.top||d.bottom>r.bottom)album.scrollTop+=d.top-r.top-(r.height-d.height)/2;
}
function refresh(){
 const song=byId.get(current);
 filter.value=group;
 for(const [id,b] of btns){
   b.hidden=!queue.includes(id);
   b.setAttribute('aria-pressed',String(id===current))
 }
 fill(player.querySelector('strong'),song.title);
 fill(player.querySelector('small'),'Lo-fi  ·  '+name(song.category));
 fill(q('.disc-count'),String(queue.indexOf(current)+1).padStart(2,'0')+' / '+String(queue.length).padStart(2,'0'));
 app.dataset.mood=song.category;
 reveal();progress()
}
function pause(){++generation;deck.pause();status(false)}
function stop(){
 pause();if(deck.readyState)deck.currentTime=0;
 status(false);progress()
}
async function play(){
 const tag=++generation;
 if(!deck.getAttribute('src'))deck.src='track'+current+'.mp3';
 try{await deck.play();if(generation===tag)status(true)}
 catch{if(generation===tag)status(false,true)}
}
function select(id,playAfter,remember=true){
 if(!queue.includes(id))id=queue[0];
 stop();
 if(deck.getAttribute('src')&&id!==current){deck.removeAttribute('src');deck.load()}
 current=id;
 if(remember)window.POAudio?.remember(current,group);
 refresh();if(playAfter)play()
}
function browse(cat,id,remember=true){
 group=music.categories.includes(cat)?cat:'all';queue=music.ids(group);
 if(!queue.includes(id)||current!==id)select(queue.includes(id)?id:queue[0],!deck.paused,remember);
 else{if(remember)window.POAudio?.remember(id,group);refresh()}
}
function resumeChoice(){
 const s=window.POAudio?.selection;
 if(s&&byId.has(s.id))browse(s.category,s.id,false);
 else refresh();
 requestAnimationFrame(reveal)
}
function step(n,run=!deck.paused){
 select(queue[(queue.indexOf(current)+n+queue.length)%queue.length],run)
}
filter.onchange=()=>browse(filter.value,current);
q('#play').onclick=()=>deck.paused?play():pause();
q('#stopDeck').onclick=stop;
q('#previous').onclick=()=>step(-1);
q('#next').onclick=()=>step(1);
deck.onended=()=>step(1,true);
deck.ontimeupdate=deck.onloadedmetadata=progress;
seek.oninput=()=>{if(deck.readyState>0)deck.currentTime=+seek.value;progress()};
function setVol(){
 const n=+q('#volume').value;
 try{deck.volume=n/100}catch{}
 deck.muted=!!read('mute')||n===0;
 q('#deckMute').setAttribute('aria-pressed',String(deck.muted));save('volume',n)
}
q('#volume').value=read('volume')??35;setVol();
q('#volume').oninput=()=>{save('mute',false);setVol()};
q('#deckMute').onclick=()=>{save('mute',!deck.muted);if(+q('#volume').value===0)q('#volume').value=35;setVol()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!deck.paused)pause()});
new MutationObserver(()=>{if(!app.hidden)resumeChoice()}).observe(app,{attributes:true,attributeFilter:['hidden']});
const desk=document.getElementById('desktop');
new MutationObserver(()=>{if(!desk.hidden)resumeChoice()}).observe(desk,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('po-language',()=>{
 lang=document.documentElement.lang.slice(0,2);
 for(const option of filter.options)fill(option,name(option.value)+' ('+music.ids(option.value).length+')');
 for(const [id,b] of btns)fill(b.querySelector('.genre'),name(byId.get(id).category));
 fill(player.querySelector('small'),'Lo-fi  ·  '+name(byId.get(current).category));
 status(app.classList.contains('playing'),audioFailed)
});
window.PODisc={stop};
status(false);resumeChoice()
})();
