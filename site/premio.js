/* Secret souvenirs. Only confirmed virtual shutdowns count. The artwork is drawn
   locally, in whole pixels, and the large postcard exists only when saved. */
(() => {
  'use strict';
  let lang = document.documentElement.lang.slice(0, 2);
  const words = {
    pt: {
      gallery:'Troféus', close:'Fechar', save:'Guardar PNG', unlock:'Troféu desbloqueado',
      hint:'Tentativas de desligar', next:'Próximo segredo', route:'Iniciar → Troféus',
      power:'Desligar sem conversa',
      3:['Um café para o rato', 'Três tentativas. O rato pediu uma pausa. O café é dele, mas podes ficar com a caneca.'],
      10:['Botão de Ouro', 'Desisto. Ganhaste um botão que me cala e desliga o computador à primeira.']
    },
    en: {
      gallery:'Trophies', close:'Close', save:'Save PNG', unlock:'Trophy unlocked',
      hint:'Shutdown attempts', next:'Next secret', route:'Start → Trophies',
      power:'Shut down without jokes',
      3:['Coffee for the mouse', 'Three attempts. Your mouse asked for a break. The coffee is for the mouse. You get to keep the mug.'],
      10:['Golden Button', 'I give up. You won a button that shuts me up and turns off the computer on the first try.']
    },
    fr: {
      gallery:'Trophées', close:'Fermer', save:'Enregistrer en PNG', unlock:'Trophée débloqué',
      hint:'Tentatives d’arrêt', next:'Prochain secret', route:'Démarrer → Trophées',
      power:'Éteindre sans blague',
      3:['Un café pour la souris', 'Trois tentatives. Ta souris réclame une pause. Le café est pour elle, mais tu peux garder la tasse.'],
      10:['Bouton d’or', 'Je capitule. Tu as gagné un bouton qui me fait taire et éteint le PC du premier coup.']
    },
    es: {
      gallery:'Trofeos', close:'Cerrar', save:'Guardar PNG', unlock:'Trofeo desbloqueado',
      hint:'Intentos de apagado', next:'Próximo secreto', route:'Inicio → Trofeos',
      power:'Apagar sin bromas',
      3:['Un café para el ratón', 'Tres intentos. El ratón ha pedido un descanso. El café es para él, pero puedes quedarte con la taza.'],
      10:['Botón de oro', 'Me rindo. Has ganado un botón que me hace callar y apaga el ordenador a la primera.']
    }
  };
  let t = words[lang] || words.en;
  const number = n => String(n).padStart(2, '0');
  const dark = '#151433', teal = '#93ffd2', gold = '#ffdb69';
  const code = n => n === 3 ? 'CAFE.SYS' : 'POWER.OFF';
  function node(tag, name, text) {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    return el;
  }

  function sprite(n) {
    const canvas = node('canvas','trophy-art');
    canvas.width = canvas.height = 32;
    canvas.setAttribute('aria-hidden','true');
    const ink = canvas.getContext('2d');
    if (!ink) return canvas;
    function rect(c,x,y,w,h){ink.fillStyle=c; ink.fillRect(x,y,w,h)}
    function glint(c,x,y){rect(c,x,y-1,1,3);rect(c,x-1,y,3,1)}
    if (n === 3) {
      // An espresso with a crooked smile, on a saucer.
      const cream='#fff4d5', shade='#c7815e', coral='#ff8d72';
      rect(dark,3,25,24,3);rect(dark,6,28,18,1);
      rect(cream,3,24,24,2);rect(shade,5,26,20,1);
      rect(dark,20,12,8,11);rect(dark,28,14,2,7);
      rect(cream,21,13,6,9);rect(cream,27,15,2,5);
      rect(dark,21,16,5,4);
      rect(dark,5,10,18,13);rect(dark,7,23,14,2);
      rect(cream,6,11,16,11);rect(cream,8,22,12,2);
      rect('#f1bf85',20,13,2,9);rect(shade,19,22,2,1);rect(shade,9,23,11,1);
      rect('#7e3a32',7,11,14,2);rect('#c67149',9,11,9,1);
      rect(dark,9,16,2,3);rect(dark,17,16,2,3);
      rect(coral,7,19,3,1);rect(coral,18,19,3,1);
      rect(dark,12,19,1,1);rect(dark,13,20,2,1);rect(dark,15,19,1,1);
      for(const [x,y] of [[9,4],[14,2],[18,4]]){
        rect(teal,x,y,1,2);rect(teal,x-1,y+2,1,2);rect(teal,x,y+4,1,2);
      }
      glint(gold,25,7);glint(gold,3,5);glint(teal,2,19);
    } else {
      // A ribbon supporting a working gold power switch.
      rect(dark,7,2,18,10);rect('#ef5257',8,3,7,8);rect('#b53752',17,3,7,8);
      rect('#ffaf91',10,3,2,8);rect('#ffaf91',19,3,2,8);
      function disc(c,x,y,w,h){
        rect(c,x+5,y,w-10,h);rect(c,x+3,y+1,w-6,h-2);
        rect(c,x+1,y+3,w-2,h-6);rect(c,x,y+5,w,h-10);
      }
      disc(dark,4,8,24,24);disc('#b86529',5,9,22,22);
      disc(gold,5,9,22,20);disc('#fff5b4',6,10,20,18);
      disc('#ef9c30',8,12,16,15);disc(gold,9,13,14,13);
      rect(dark,15,13,2,7);
      for(const x of [11,19]){
        rect(dark,x,16,2,2);rect(dark,x===11?10:20,18,2,4);rect(dark,x,22,2,2);
      }
      rect(dark,13,23,6,2);
      glint('#fff',8,13);glint(gold,3,8);glint(teal,28,4);glint(teal,29,25);
    }
    return canvas;
  }

  function save(n, art) {
    const canvas = node('canvas');
    canvas.width=960; canvas.height=760;
    const c=canvas.getContext('2d');
    if (!c) return;
    const tint=n===3?teal:gold;
    c.fillStyle='#11132b';c.fillRect(0,0,960,760);
    c.strokeStyle=tint;c.lineWidth=4;c.strokeRect(22,22,916,716);
    c.fillStyle='#1e2751';c.fillRect(26,26,908,70);
    c.font='bold 30px Consolas, monospace';c.fillStyle=tint;
    c.fillText('PEDRO OS 95   /   '+code(n),55,72);
    c.textAlign='right';c.fillText('#'+number(n),900,72);
    c.imageSmoothingEnabled=false;c.drawImage(art,320,112,320,320);
    c.textAlign='center';c.fillStyle=tint;c.font='bold 54px Tahoma, Arial, sans-serif';
    c.fillText(t[n][0],480,505,830);
    c.font='32px Tahoma, Arial, sans-serif';c.fillStyle='#fcf6e8';
    let line='',y=576;
    for(const word of t[n][1].split(' ')){
      if (c.measureText(line+' '+word).width>815){c.fillText(line,480,y);line='';y+=43}
      line+=(line?' ':'')+word;
    }
    c.fillText(line,480,y);
    const link=node('a');
    link.download='PO95-'+number(n)+'-'+lang+'.png';
    link.href=canvas.toDataURL('image/png');link.click();
  }

  function card(n, unlocked) {
    const panel=node('div','trophy-card'+(n===10?' gold':''));
    panel.dataset.prize=n;
    const art=sprite(n);
    const text=node('div','trophy-copy');
    text.append(node('b',null,t[n][0]),node('span',null,t[n][1]));
    const actions=node('div','trophy-tools');
    const download=node('button','raised trophy-save',t.save);
    download.onclick=()=>save(n,art);
    actions.append(download);
    if (unlocked) actions.append(node('span',null,t.route));
    else if(n===10){
      const quiet=node('button','raised trophy-off',t.power);
      quiet.onclick=()=>document.querySelector('dialog').close('gold');
      actions.append(quiet);
    }
    panel.append(node('div','trophy-title', (unlocked?t.unlock+' · ':'')+code(n)+' #'+number(n)),art,text,actions);
    return panel;
  }

  window.PORewards=({modal,menu,setMenu,syncPlayers,tone})=>{
    const key='po95v7:power';
    let count=0;
    function read(){
      for(const storage of ['localStorage','sessionStorage']){
        try{
          const n=Number(window[storage].getItem(key));
          if(Number.isSafeInteger(n)&&n>count) count=n;
        }catch{/* Keep the in-memory collection when storage is denied. */}
      }
      return count;
    }
    const gag=document.getElementById('gag');
    const slot=node('div');slot.id='prize';slot.setAttribute('aria-live','polite');
    gag.querySelector('.post-top').after(slot);
    const hint=node('small','trophy-progress');
    modal.querySelector('form').before(hint);
    const button=node('button');button.id='trophies';
    const gallery=node('div','trophy-collection');
    const label=modal.getAttribute('aria-labelledby');
    function update(){
      read();
      const next = count<3?3:count<10?10:0;
      hint.hidden = count===0;
      hint.textContent=t.hint+' · '+count+(next?'   /   '+t.next+' · '+next:'');
      if(count>=3){
        button.replaceChildren(sprite(count<10?3:10),document.createTextNode(t.gallery));
        if(!button.isConnected)menu.querySelector('div').prepend(button);
      }
    }
    button.onclick=()=>{
      setMenu(false);
      const title=node('h2',null,t.gallery+'   ·   '+(count>=10?'2/2':'1/2'));
      title.id='prizeTitle';
      const close=node('button','raised',t.close);close.autofocus=true;
      close.onclick=()=>modal.close('cancel');
      gallery.replaceChildren(title);
      if(count>=10)gallery.append(card(10,false));
      gallery.append(card(3,false),close);
      modal.append(gallery);
      modal.classList.add('trophy-mode');
      modal.setAttribute('aria-labelledby',title.id);
      modal.returnValue='cancel';
      modal.showModal();syncPlayers();close.focus({preventScroll:true});modal.scrollTop=0;
    };
    modal.addEventListener('close',()=>{
      if(!gallery.isConnected)return;
      gallery.remove();modal.classList.remove('trophy-mode');
      modal.setAttribute('aria-labelledby',label);
    });
    function next(){
      count=read()+1;
      for(const storage of ['localStorage','sessionStorage']){
        try{window[storage].setItem(key,String(count))}catch{}
      }
      update();
      slot.replaceChildren();
      gag.classList.remove('prize-round');
      gag.scrollTop=0;
      return count;
    }
    function award(n){
      slot.replaceChildren(card(n,true));
      gag.classList.add('prize-round');
      gag.scrollTop=0;
      [523.25,659.26,783.99,n===3?880:1046.5].forEach((hz,i)=>tone(hz,.29,i*.085,.027));
    }
    addEventListener('storage',e=>{if(e.key===key)update()});
    window.addEventListener('po-language',()=>{
      lang=document.documentElement.lang.slice(0,2);
      t=words[lang] || words.en;
      update();
      if(gallery.isConnected){
        gallery.querySelector('#prizeTitle').textContent=t.gallery+'   ·   '+(count>=10?'2/2':'1/2');
        gallery.lastElementChild.textContent=t.close;
      }
      for(const area of [gallery,slot])for(const panel of area.querySelectorAll('.trophy-card')){
        const n=+panel.dataset.prize;
        panel.querySelector('.trophy-title').textContent=(area===slot?t.unlock+' · ':'')+code(n)+' #'+number(n);
        panel.querySelector('.trophy-copy b').textContent=t[n][0];
        panel.querySelector('.trophy-copy span').textContent=t[n][1];
        panel.querySelector('.trophy-save').textContent=t.save;
        const route=panel.querySelector('.trophy-tools span'),off=panel.querySelector('.trophy-off');
        if(route)route.textContent=t.route;
        if(off)off.textContent=t.power;
      }
    });
    addEventListener('pageshow',update);
    update();
    return {next,award,gold:()=>count>=10};
  };
})();
