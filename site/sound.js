/* PO95 · Lo-fi lounge, keys and machine noises. */
(()=>{
'use strict';
const q=s=>document.querySelector(s),root=document.documentElement;
let intro=!!q('#languages'),room=q('#room');
// A fresh visit enables all three channels. Never overwrite an explicit mute.
const pref={enabled:true,bed:32,air:24,fx:40,still:false,bedOn:true,airOn:true,fxOn:true};
const audioKey='po95v7:audio';
function loadAudio(){
 let manual,tab;
 try{manual=JSON.parse(localStorage.getItem(audioKey))}catch{}
 try{tab=JSON.parse(sessionStorage.getItem('po95v7:mixer'))}catch{}
 // 7.2 wrote this exact default to the session on every page load. Persistent
 // settings were only written by a user action, so preserve those as-is.
 if(tab&&!tab.audioVersion&&tab.enabled&&tab.bedOn&&tab.bed===32&&
    tab.air===24&&tab.fx===40&&tab.airOn===false&&tab.fxOn===false){
  delete tab.airOn;delete tab.fxOn;
  if(manual)tab={still:!!tab.still}
 }
 Object.assign(pref,manual,tab,{audioVersion:73})
}
loadAudio();
function saveAudio(){
 const {enabled,bed,air,fx,bedOn,airOn,fxOn,tune,category}=pref;
 try{localStorage.setItem(audioKey,JSON.stringify({enabled,bed,air,fx,bedOn,airOn,fxOn,tune,category}))}catch{}
}
const save=()=>{try{sessionStorage.setItem('po95v7:mixer',JSON.stringify(pref))}catch{}};
const tr=(a,b,c,d)=>({pt:a,en:b,fr:c,es:d}[root.lang.slice(0,2)]||a);
const panel=document.createElement('aside');
panel.id='mixbox';panel.hidden=true;panel.setAttribute('role','dialog');
panel.innerHTML='<div class="mx-title"><strong></strong><button type="button" class="mx-x">×</button></div><button type="button" id="mxpower"></button><div class="mx-list"></div><label class="mx-pause"><input type="checkbox" id="mxstill"><span></span></label><small role="status"></small>';
document.body.appendChild(panel);
const get=s=>panel.querySelector(s);
const eq='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9v6M9 4v16M15 7v10M21 10v4"/></svg>';
let activateHint=false,unavailable=false;
let cx,buses={},fan=[],anchor,sleepTimer;
const controls=[];
function bindControls(){
 controls.length=0;
 controls.push(...document.querySelectorAll('button.audio'));
 if(intro){
  const group=document.createElement('div');group.className='mix-launch';
  group.innerHTML='<button id="theme" type="button">'+eq+'<span></span></button><button type="button" id="mxoptions"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg></button>';
  q('header b').after(group);controls.push(q('#mxoptions'));
  q('#theme').onclick=togglePower;
  new MutationObserver(()=>{if(intro)refresh()}).observe(root,{attributes:true,attributeFilter:['lang']});
 }else if(room){
  const b=document.createElement('button');b.id='phaseMixer';b.type='button';b.innerHTML=eq;b.hidden=true;
  document.body.append(b);controls.push(b);
 }
 for(const button of controls)button.addEventListener('click',toggleMixer);
}
const groups=['bed','air','fx'];
const titles=()=>[tr('Música lo-fi','Lo-fi music','Musique lo-fi','Música lo-fi'),tr('Ventoinha e luz','Fan and lamp','Ventilateur et lampe','Ventilador y lámpara'),tr('Teclas e sistema','Keys and system','Touches et système','Teclas y sistema')];
for(const key of groups){
 const row=document.createElement('div');
 row.className='mx-row';row.dataset.item=key;
 row.innerHTML='<button type="button"></button><input id="mx'+key+'" min="0" max="100" step="1" type="range"><output for="mx'+key+'"></output>';
 get('.mx-list').append(row);
 const range=row.querySelector('input');
 row.querySelector('button').onclick=()=>{if(!pref.enabled&&key!=='bed')pref.bedOn=false;if(pref.enabled&&pref[key+'On']&&pref[key])pref[key+'On']=false;else{pref[key+'On']=true;pref.enabled=true;if(!pref[key])pref[key]=32}saveAudio();apply(true);if(key==='fx')tap()};
 range.oninput=()=>{if(!pref.enabled&&key!=='bed')pref.bedOn=false;pref[key]=Number(range.value);pref[key+'On']=!!pref[key];if(pref[key])pref.enabled=true;saveAudio();apply(true)};
 range.onchange=()=>{if(key==='fx')tap()};
}
const active=key=>pref.enabled&&pref[key+'On']&&pref[key]>0;
const enabled=()=>active('bed')||(!unavailable&&(active('air')||active('fx')));
// Only request the selected track. This same element survives a language choice.
const music=window.PO95Music;
const library=new Map((music?.songs||[]).map(s=>[s.id,s]));
const categories=['all',...(music?.categories||[])];
const ids=category=>(music?.ids?.(category)||[]).filter(id=>library.has(id));
const inLounge=()=>intro||!!room&&!room.hidden&&!room.classList.contains('starting');
let queue=[],queuedFilter,renderedLanguage;
const selector=document.createElement('div');
selector.className='mx-tune';
selector.innerHTML='<div class="mx-style"><label for="mxcategory"></label><select id="mxcategory"></select></div><button id="songBack" type="button">◀</button><select id="mxtrack"></select><button id="songNext" type="button">▶</button>';
get('[data-item="bed"]').after(selector);
const category=get('#mxcategory'),choice=get('#mxtrack');
const radio=document.createElement('audio');
radio.id='lounge';radio.preload='none';radio.hidden=true;document.body.appendChild(radio);
let attempt=0,blocked=false,broken=false,fadeTimer=0,leaving=false;
let carried=null;
// The desktop can remember a selection without starting a second player.
function remember(id,filter='all'){
 if(!categories.includes(filter)||!ids(filter).length)filter='all';
 if(filter!==queuedFilter){
  queuedFilter=filter;
  queue=ids(filter);
  choice.replaceChildren(...queue.map(n=>new Option(library.get(n).title,String(n))));
 }
 const next=queue.includes(Number(id))?Number(id):queue[0];
 if(next!==pref.tune){carried=null;broken=blocked=false}
 pref.tune=next;pref.category=filter;
 category.value=filter;choice.value=String(next);
 save()
}
remember(pref.tune,pref.category);
try{
 const stamp=JSON.parse(sessionStorage.getItem('po95v7:lounge'));
 if(stamp&&Date.now()-stamp.at<7000&&stamp.song===pref.tune)carried=stamp.position;
 sessionStorage.removeItem('po95v7:lounge')
}catch{}
function holdLounge(){
 if(radio.dataset.track!=='track'+pref.tune+'.mp3'||radio.paused)return;
 try{sessionStorage.setItem('po95v7:lounge',JSON.stringify({song:pref.tune,at:Date.now(),position:radio.currentTime}))}catch{}
}
function chooseSong(id,explicit=true,filter=pref.category,gesture=explicit){
 remember(id,filter);
 broken=blocked=false;
 if(explicit){pref.enabled=true;pref.bedOn=true;if(!pref.bed)pref.bed=32;saveAudio()}
 apply(gesture)
}
function advance(by,explicit=true){
 if(queue.length)chooseSong(queue[(queue.indexOf(pref.tune)+by+queue.length)%queue.length],explicit)
}
function transport(){
 selector.hidden=!inLounge()||!queue.length;
 const language=root.lang.slice(0,2);
 if(queue.length&&renderedLanguage!==language){
  renderedLanguage=language;
  get('[for="mxcategory"]').textContent=tr('Categoria','Category','Catégorie','Categoría');
  category.replaceChildren(...categories.filter(c=>ids(c).length).map(c=>{
   const label=music.label(c,language);
   return new Option(label+' · '+ids(c).length,c)
  }));
  category.value=pref.category;
 }
 choice.setAttribute('aria-label',tr('Faixa da sala','Room track','Musique de la pièce','Pista de la sala'));
 get('#songBack').setAttribute('aria-label',tr('Faixa anterior','Previous track','Piste précédente','Pista anterior'));
 get('#songNext').setAttribute('aria-label',tr('Faixa seguinte','Next track','Piste suivante','Pista siguiente'));
 if(blocked||broken)get('small').textContent=broken?tr('Faixa indisponível. Escolhe outra.','Track unavailable. Choose another.','Piste indisponible. Choisissez-en une autre.','Pista no disponible. Elige otra.'):tr('A música começa ao tocar na página.','Music starts when you tap the page.','Touchez la page pour lancer la musique.','La música comienza al tocar la página.');
}
// Changing category must never undo a manual mute.
category.onchange=()=>{chooseSong(pref.tune,false,category.value,true);saveAudio()};
choice.onchange=()=>chooseSong(Number(choice.value));
get('#songBack').onclick=()=>advance(-1);
get('#songNext').onclick=()=>advance(1);
radio.onended=()=>{if(!document.hidden&&active('bed')&&inLounge()&&!leaving)advance(1,false)};
function setVol(v){try{radio.volume=Math.max(0,Math.min(1,v))}catch{}}
function easeVolume(target,stop=false){
 clearInterval(fadeTimer);
 const t=performance.now(),from=radio.volume;
 if(radio.paused||document.hidden||Math.abs(target-from)<.005){setVol(target);if(stop)radio.pause();return}
 fadeTimer=setInterval(()=>{
   const x=Math.min(1,(performance.now()-t)/260);
   setVol(from+(target-from)*x);
   if(x===1){clearInterval(fadeTimer);if(stop)radio.pause()}
 },22)
}
// The private preview can answer a byte-range request with the entire MP3.
// Give WebKit a local, seekable URL for the selected track. A very early
// tap must still have a real source to play while that request is pending.
const appleMedia=/^https?:$/.test(location.protocol)&&
 (/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.vendor==='Apple Computer, Inc.');
let pendingTrack,objectURL;
function releaseTrack(){
 pendingTrack?.abort();pendingTrack=null;
 if(objectURL)URL.revokeObjectURL(objectURL);
 objectURL=null
}
async function prepareTrack(url){
 const request=pendingTrack=new AbortController();
 try{
  const response=await fetch(url,{signal:request.signal,mode:'same-origin'});
  if(!response.ok||!response.headers.get('content-type')?.startsWith('audio/'))throw Error('Missing audio');
  const file=await response.blob();
  if(pendingTrack!==request)return;
  // The direct stream can win on hosts that support range requests.
  if(!radio.paused&&radio.readyState>=2){pendingTrack=null;return}
  objectURL=URL.createObjectURL(file)
 }catch{
  if(pendingTrack!==request)return
 }
 pendingTrack=null;
 if(!objectURL&&radio.getAttribute('src')===url&&!radio.error)return;
 ++attempt;radio.src=objectURL||url;
 if(!leaving&&!document.hidden&&active('bed')&&inLounge())lounge(true)
}
// Some media backends only accept an HTTP source. Fall back once on
// decoder failure, keeping the same element, selection and mute state.
radio.addEventListener('error',()=>{
 if(!objectURL||radio.currentSrc!==objectURL)return;
 ++attempt;radio.pause();releaseTrack();
 radio.src=radio.dataset.track;
 if(!leaving&&!document.hidden&&active('bed')&&inLounge())lounge(true)
});
function lounge(on,gesture=false){
 if(leaving)return;
 if(!on||!queue.length){
  ++attempt;blocked=false;
  if(pendingTrack){releaseTrack();delete radio.dataset.track;radio.pause()}
  else if(!radio.paused||radio.getAttribute('src'))easeVolume(0,true);
  return
 }
 const url='track'+pref.tune+'.mp3';
 if(radio.dataset.track!==url){
  ++attempt;clearInterval(fadeTimer);radio.pause();releaseTrack();
  radio.dataset.track=url;
  if(appleMedia&&window.AbortController&&URL.createObjectURL){
   if(radio.hasAttribute('src')){radio.removeAttribute('src');radio.load()}
   prepareTrack(url)
  }else radio.src=url
 }
 if(pendingTrack&&!radio.hasAttribute('src')){
  if(!gesture)return;
  radio.src=url
 }
 if(carried>0){try{radio.currentTime=carried}catch{}carried=null}
 const level=pref.bed/100*.78;
 if(!radio.paused){easeVolume(level);return}
 const run=++attempt;clearInterval(fadeTimer);setVol(.001);
 radio.play().then(()=>{
   if(run!==attempt||leaving)return;
   blocked=broken=false;easeVolume(level);refresh()
 }).catch(e=>{
   if(run!==attempt||leaving||e.name==='AbortError'||pendingTrack)return;
   blocked=e.name==='NotAllowedError';broken=!blocked;refresh()
 })
}
// Language changes stay in this document. Only pagehide should stop playback.
window.addEventListener('po-language',refresh);
window.addEventListener('pagehide',()=>{holdLounge();leaving=true;clearInterval(fadeTimer);++attempt;radio.pause()});
window.addEventListener('pageshow',()=>{leaving=false});
get('small').onclick=()=>{if(blocked||activateHint)apply(true)};

function refresh(){
 const on=enabled();
 const name=tr('Som e movimento','Sound and motion','Son et mouvement','Sonido y movimiento');
 const short=on?tr('Som ligado','Sound on','Son activé','Son activado'):tr('Som desligado','Sound off','Son désactivé','Sonido desactivado');
 panel.setAttribute('aria-label',name);get('strong').textContent=name;
 get('.mx-x').setAttribute('aria-label',tr('Fechar','Close','Fermer','Cerrar'));
 get('#mxpower').textContent=on?tr('Silenciar tudo','Mute all','Tout couper','Silenciar todo'):tr('Ativar som','Enable sound','Activer le son','Activar sonido');
 get('#mxpower').setAttribute('aria-pressed',String(on));
 get('.mx-pause span').textContent=tr('Pausar animações','Pause animations','Suspendre les animations','Pausar animaciones');
 get('#mxstill').checked=pref.still;
 get('small').textContent=unavailable?tr('Efeitos do computador indisponíveis.','Computer sounds unavailable.','Sons de l’ordinateur indisponibles.','Sonidos del ordenador no disponibles.'):activateHint?tr('Toca para retomar o áudio.','Tap to resume audio.','Touchez pour reprendre le son.','Toca para reanudar el audio.'):tr('A música de fundo toca na entrada e na sala. O leitor tem volume próprio.','Lo-fi plays on the welcome screen and in the room. The player has its own volume.','La musique lo-fi accompagne l’accueil et la pièce. Le lecteur a son propre volume.','La música suena al entrar y en la sala. El reproductor tiene su propio volumen.');
 if(!queue.length)get('small').textContent=tr('Catálogo de música indisponível.','Music catalogue unavailable.','Catalogue musical indisponible.','Catálogo de música no disponible.');
 transport();
 controls.forEach(b=>{b.setAttribute('aria-label',name+' · '+short);b.title=name;b.setAttribute('aria-controls','mixbox');b.setAttribute('aria-expanded',String(anchor===b&&!panel.hidden));b.setAttribute('aria-pressed',String(on));const span=b.querySelector('span');if(span)span.textContent=short});
 if(intro){
  q('#theme').setAttribute('aria-pressed',String(on));
  q('#theme span').textContent=on?tr('Silenciar','Mute','Couper le son','Silenciar'):tr('Ativar som','Enable sound','Activer le son','Activar sonido');
 }
 titles().forEach((label,i)=>{
   const k=groups[i],row=get('[data-item='+k+']'),b=row.querySelector('button'),v=row.querySelector('input');
   b.disabled=v.disabled=k==='bed'?!queue.length:unavailable;
   b.textContent=label;b.setAttribute('aria-pressed',String(active(k)&&!b.disabled));b.setAttribute('aria-label',label);
   v.value=pref[k];v.setAttribute('aria-label',label+' · '+tr('Volume','Volume','Volume','Volumen'));row.querySelector('output').textContent=pref[k]+'%'
 });
}
function close(focus=true){
 if(panel.hidden)return;
 panel.hidden=true;if(focus)anchor?.focus({preventScroll:true});refresh();notify()
}
function toggleMixer(e){
 const button=e.currentTarget;e.preventDefault();if(!panel.hidden&&anchor===button){close();return}
 anchor=button;panel.hidden=false;panel.classList.toggle('low',!!button.closest('.tray'));refresh();get('#mxpower').focus({preventScroll:true});notify();
}
get('.mx-x').onclick=()=>close();
function togglePower(){
 pref.enabled=!enabled();
 if(pref.enabled&&!enabled()){pref.bedOn=true;if(!pref.bed)pref.bed=32}
 saveAudio();apply(true);if(pref.enabled)tap()
}
get('#mxpower').onclick=togglePower;
get('#mxstill').onchange=e=>{pref.still=e.target.checked;root.classList.toggle('still',pref.still);save();window.dispatchEvent(new Event('po-motion'))};
root.classList.toggle('still',pref.still);
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!anchor.contains(e.target))close(false)},true);
document.addEventListener('keydown',e=>{
 if(panel.hidden)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
 if(e.key==='Tab'){
   const f=[...panel.querySelectorAll('button,input,select')].filter(e=>!e.disabled&&!e.closest('[hidden]')),i=f.indexOf(document.activeElement);
   e.preventDefault();f[(i+(e.shiftKey?f.length-1:1))%f.length].focus()
 }
},true);
function notify(){document.dispatchEvent(new Event('po-mix'))}
function ramp(node,level,t=.09){const g=node.gain;g.cancelScheduledValues(cx.currentTime);g.setTargetAtTime(level,cx.currentTime,t)}
let noise,clack;
function context(){
 if(cx)return;
 cx=new (window.AudioContext||window.webkitAudioContext)();
 for(const key of groups){const g=buses[key]=cx.createGain();g.gain.value=0;g.connect(cx.destination)}
 const random=(seconds,decay=0)=>{
  const b=cx.createBuffer(1,Math.floor(cx.sampleRate*seconds),cx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-decay*i/d.length);
  return b
 };
 noise=random(2.3);clack=random(.046,8);
 cx.onstatechange=()=>{if(cx.state==='running'&&activateHint){activateHint=false;refresh();notify()}};
}
let cue=0;
function voice(dst,hz,at,dur,level,type='sine',attack=.015,endHz=0){
 ++cue;
 const osc=cx.createOscillator(),gain=cx.createGain();
 osc.type=type;osc.frequency.value=hz;if(endHz){osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(endHz,at+dur)}
 gain.gain.setValueAtTime(.00001,at);gain.gain.linearRampToValueAtTime(level,at+attack);gain.gain.exponentialRampToValueAtTime(.00001,at+dur);
 osc.connect(gain);gain.connect(dst);osc.start(at);osc.stop(at+dur+.03)
}
function tone(hz,dur,delay=0,level=.045){
 if(!active('fx')||!cx||document.hidden||cx.state!=='running')return;
 voice(buses.fx,hz,cx.currentTime+delay,dur,level*1.9,'triangle',.006)
}
let lastKey=-1;
function tap(){
 if(!active('fx')||!cx||document.hidden||cx.state!=='running')return;
 const t=cx.currentTime,r=.87+Math.random()*.26;
 // The shutdown lines are typed faster than speech. Leave space between the key sounds.
 if(t-lastKey<.062)return;
 const gainScale=t-lastKey<.085?.36:.75;lastKey=t;
 const b=cx.createBufferSource(),g=cx.createGain(),f=cx.createBiquadFilter();f.type='bandpass';f.frequency.value=2800*r;f.Q.value=.85;
 b.buffer=clack;b.playbackRate.value=r;g.gain.value=.34*gainScale;b.connect(f);f.connect(g);g.connect(buses.fx);b.start(t);
 voice(buses.fx,310*r,t,.047,.125*gainScale,'triangle',.002,155*r);voice(buses.fx,950*r,t+.027,.02,.039*gainScale,'sine',.002,635)
}
// Mono CRT foley. Build each short transient once, on demand, in the existing mixer.
const monitorBuffers=new Map();
let monitorSource=null,monitorTicket=0;
function monitorBuffer(mode){
 if(monitorBuffers.has(mode))return monitorBuffers.get(mode);
 const rate=cx.sampleRate,duration=mode==='restart'?.66:mode==='on'?.63:.54;
 const buffer=cx.createBuffer(1,Math.ceil(rate*duration),rate);
 const pcm=buffer.getChannelData(0),tau=Math.PI*2;
 function pulse(on,start,span,level){
  let low=0,mid=0;
  const first=Math.round(start*rate),end=Math.min(pcm.length,Math.round((start+span)*rate));
  const slow=1-Math.exp(-tau*620/rate),fast=1-Math.exp(-tau*3900/rate);
  for(let i=first;i<end;i++){
   const t=(i-first)/rate,u=t/span;
   const white=Math.random()*2-1;
   low+=slow*(white-low);mid+=fast*(white-mid);
   const grain=mid-low;
   // Relay contact, short case resonance and a little spring chatter.
   const click=(grain*.42+Math.sin(tau*(on?580:425)*t)*.105)*Math.exp(-t*142);
   const bounce=t>.017?grain*.13*Math.exp(-245*(t-.017)):0;
   const env=(1-Math.exp(-t*85))*Math.exp(-u*5.6);
   const hum=on
    ? (.114*Math.sin(tau*100*t)+.052*Math.sin(tau*201*t)+.029*Math.sin(tau*301*t))*env
    : .077*Math.sin(tau*(185-72*u)*t)*env;
   // A faint line whistle settles on power-up and falls away on discharge.
   const coil=on
    ? .011*Math.sin(tau*(3950+910*(2-u)*u)*t)*env
    : .019*Math.sin(tau*(3640-1580*u)*t)*env;
   const staticTail=grain*(on?.038:.077)*(1-Math.exp(-t*30))*Math.exp(-u*4);
   const edge=Math.min(1,t*2600,(end-i-1)/(rate*.012));
   pcm[i]+=level*edge*(click+bounce+hum+coil+staticTail)
  }
 }
 // One compressed power cycle spans the 680 ms reboot screen.
 if(mode==='restart'){pulse(false,0,.24,.63);pulse(true,.235,.425,.70)}
 else pulse(mode==='on',0,duration,mode==='on'?.80:.86);
 monitorBuffers.set(mode,buffer);return buffer
}
function stopMonitor(){
 ++monitorTicket;
 if(monitorSource){monitorSource.stop();monitorSource.disconnect();monitorSource=null}
}
function monitor(mode){
 stopMonitor();
 if(!active('fx')||!cx||unavailable||document.hidden||leaving)return;
 ++cue; // The relay is the click for this action.
 const ticket=monitorTicket,when=performance.now();
 function play(){
  if(ticket!==monitorTicket||!active('fx')||cx.state!=='running'||document.hidden||leaving||performance.now()-when>220)return;
  const source=cx.createBufferSource();
  source.buffer=monitorBuffer(mode);source.connect(buses.fx);monitorSource=source;
  source.onended=()=>{source.disconnect();if(monitorSource===source)monitorSource=null};
  const t=cx.currentTime;source.start(t);
  if(mode==='on'){
   voice(buses.fx,49,t,1.3,.16,'sine',.28,205);
   voice(buses.fx,180,t+.035,.41,.09,'triangle',.004,61)
  }
 }
 if(cx.state==='running')play();
 else cx.resume().then(play).catch(()=>{})
}
function motor(on){
 if(on&&fan.length===0){
   const b=cx.createBufferSource(),f=cx.createBiquadFilter(),g=cx.createGain();
   b.buffer=noise;b.loop=true;f.type='lowpass';f.frequency.value=750;g.gain.value=.23;
   b.connect(f);f.connect(g);g.connect(buses.air);b.start();fan.push(b);
   for(const [hz,vol] of [[74,.052],[100,.018],[149.5,.018],[403,.004]]){
    const o=cx.createOscillator(),g=cx.createGain();o.frequency.value=hz;g.gain.value=vol;o.connect(g);g.connect(buses.air);o.start();fan.push(o)
   }
 }else if(!on&&fan.length){for(const o of fan)o.stop(cx.currentTime+.46);fan=[]}
}
function ambience(gesture=false){
 const inRoom=room&&!room.hidden&&!room.classList.contains('starting');
 if(q('#phaseMixer')){
  const btn=q('#phaseMixer');btn.hidden=!!(inRoom||!q('#desktop').hidden||room.classList.contains('starting'));
  if(btn.hidden&&anchor===btn)close(false)
 }
 lounge(!document.hidden&&active('bed')&&inLounge(),gesture);
 if(!cx)return;
 const live=!document.hidden&&!unavailable;
 if(!live||!active('fx'))stopMonitor();
 const air=live&&active('air')&&inRoom;
 ramp(buses.air,air?pref.air/100:0,.12);ramp(buses.fx,live&&active('fx')?pref.fx/100:0,.04);
 motor(air);
 clearTimeout(sleepTimer);
 if(!live||(!active('air')&&!active('fx')))sleepTimer=setTimeout(()=>{if(cx.state==='running')cx.suspend().catch(()=>{})},live?490:40);
}
function apply(gesture=false){
 save();activateHint=false;
 try{
  if((active('air')||active('fx'))&&!document.hidden&&!unavailable){
    context();
    if(cx.state!=='running'){
      activateHint=true;
      cx.resume().then(()=>{activateHint=false;refresh();ambience();notify()}).catch(()=>{activateHint=true;refresh()})
    }
  }
 }catch{unavailable=true}
 ambience(gesture);refresh();notify()
}
function connectRoom(){
 const pause=q('#pause');
 pause?.addEventListener('click',e=>{
  if(pref.still){
    e.stopImmediatePropagation();
    get('#mxstill').checked=false;get('#mxstill').onchange({target:get('#mxstill')})
  }
 },true)
 const update=()=>{if(!panel.hidden&&anchor?.closest('[hidden]'))close(false);ambience();if(!panel.hidden)refresh()};
 const observer=new MutationObserver(update);
 for(const n of [room,q('#desktop')])observer.observe(n,{attributes:true,attributeFilter:['class','hidden']});
}
bindControls();
if(room)connectRoom();
window.POAudio={
 get carryMusic(){return intro&&enabled()},
 enterRoom(){
  close(false);anchor=null;intro=false;room=q('#room');leaving=false;
  bindControls();connectRoom();apply()
 },
 get selection(){return {id:pref.tune,category:pref.category}},
 remember,
 get open(){return !panel.hidden},
 get effects(){return active('fx')&&cx?.state==='running'&&!unavailable},
 tone,tap,monitor,close
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)ambience();else apply()});
window.addEventListener('pagehide',()=>{stopMonitor();if(cx)cx.suspend().catch(()=>{})});
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 // A history restore can return a cached mixer from before a different song was chosen.
 loadAudio();
 remember(pref.tune,pref.category);
 root.classList.toggle('still',pref.still);
 apply()
});
// On iOS the trusted touchend/click itself must start playback. A touch
// pointerdown, timer or a later promise continuation cannot grant permission.
function resume(e){
 if(!e.isTrusted||leaving||!pref.enabled||e.target.closest?.('#theme,#mixbox'))return;
 if(e.type==='keydown'&&(e.repeat||e.key==='Tab'||e.metaKey||e.ctrlKey||e.altKey||e.key==='Escape'))return;
 if(activateHint||cx&&cx.state!=='running'&&(active('air')||active('fx'))||
   active('bed')&&inLounge()&&(blocked||radio.paused)&&!broken)apply(true)
}
for(const type of ['touchend','click','keydown'])document.addEventListener(type,resume,{capture:true,passive:true});
// A touch, pointer or keyboard activation all result in one trusted click.
// Prefer the OS's own startup, navigation and menu sounds to a generic tap.
document.addEventListener('click',e=>{
 if(!e.isTrusted||!active('fx')||!e.target.closest?.('button,a[href]')||
    e.target.closest('#theme,#mixbox,.game,#snake,#mines,#arcade,#music'))return;
 const before=cue,when=performance.now();
 function tick(){
  if(cue!==before||leaving||document.hidden||!active('fx'))return;
  if(cx?.state==='running')tap();
  else if(cx&&!unavailable&&performance.now()-when<150)setTimeout(tick,20)
 }
 setTimeout(tick,0)
},true);
apply()
})();
