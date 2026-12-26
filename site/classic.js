/* PO95 · Two local games. No network access, third-party player or external artwork. */
(() => {
  'use strict';

  // Translate only labels in this window. Preserve the active board, canvas and iframe.
  let lang=document.documentElement.lang.slice(0,2);
  const translations=new Map();
  function t(pt,en,fr,es){
    const row={pt,en,fr,es};
    for(const text of Object.values(row))if(typeof text==='string')translations.set(text,row);
    return row[lang]||pt;
  }
  window.addEventListener('po-language',()=>{
    lang=document.documentElement.lang.slice(0,2);
    Object.assign(word,labels());prepareLabels();
    for(const box of document.querySelectorAll('#snake,#mines')){
      const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
      for(let node=walker.nextNode();node;node=walker.nextNode()){
        if(node.nodeType===3){
          const value=translations.get(node.data.trim())?.[lang];
          if(value&&value!==node.data.trim())node.data=node.data.replace(node.data.trim(),value);
        }else for(const attr of ['aria-label','title']){
          const value=translations.get(node.getAttribute(attr))?.[lang];
          if(value)node.setAttribute(attr,value);
        }
      }
    }
  });
  const labels=()=>({
    game: t('Jogar', 'Play', 'Jouer', 'Jugar'),
    play: t('Continuar', 'Resume', 'Reprendre', 'Continuar'),
    pause: t('Pausa', 'Pause', 'Pause', 'Pausa'),
    paused: t('Em pausa', 'Paused', 'En pause', 'En pausa'),
    restart: t('Novo jogo', 'New game', 'Nouvelle partie', 'Nueva partida'),
    back: t('Voltar', 'Back', 'Retour', 'Volver'),
    help: t('Como jogar', 'How to play', 'Comment jouer', 'Cómo jugar'),
    score: t('Pontos', 'Score', 'Points', 'Puntos'),
    best: t('Recorde', 'Best', 'Record', 'Récord'),
    speed: t('Velocidade', 'Speed', 'Vitesse', 'Velocidad'),
    lost: t('Fim do jogo', 'Game over', 'Partie terminée', 'Fin del juego'),
    win: t('Ganhaste!', 'You win!', 'Victoire !', '¡Has ganado!'),
    snake: t('Cobrinha', 'Snake', 'Serpent', 'Serpiente'),
    mines: t('Campo Minado', 'Minefield', 'Champ de mines', 'Campo minado'),
    arrows: [t('Direita','Right','Droite','Derecha'),t('Baixo','Down','Bas','Abajo'),t('Esquerda','Left','Gauche','Izquierda'),t('Cima','Up','Haut','Arriba')],
    speeds: [t('Lenta','Slow','Lente','Lenta'),t('Normal','Normal','Normale','Normal'),t('Rápida','Fast','Rapide','Rápida')],
    difficulties: [t('Fácil','Easy','Facile','Fácil'),t('Médio','Medium','Moyen','Medio'),t('Difícil','Hard','Difficile','Difícil')],
    levels: t('Dificuldade', 'Difficulty', 'Difficulté', 'Dificultad'),
    time: t('Tempo', 'Time', 'Temps', 'Tiempo'),
    flags: t('Bandeiras', 'Flags', 'Drapeaux', 'Banderas'),
    flag: t('Marcar', 'Flag', 'Marquer', 'Marcar'),
    hidden: t('Fechada','Covered','Fermée','Cerrada'),
    flagged: t('Bandeira','Flag','Drapeau','Bandera'),
    empty: t('Vazia','Empty','Vide','Vacía'),
    mine: t('Mina','Mine','Mine','Mina'),
    snakeReady: t('Usa as setas ou desliza no tabuleiro.', 'Use the arrow keys or swipe the board.', 'Utilise les flèches ou glisse sur la grille.', 'Usa las flechas o desliza en el tablero.'),
    snakeHint: t('Apanha as maçãs. Evita as paredes.', 'Eat the apples. Avoid the walls.', 'Mange les pommes. Évite les murs.', 'Come las manzanas. Evita las paredes.'),
    snakeLost: t('Tenta de novo com Jogar.', 'Press Play to try again.', 'Appuie sur Jouer pour réessayer.', 'Pulsa Jugar para volver a intentarlo.'),
    startMine: t('O primeiro toque é seguro.', 'Your first move is safe.', 'Le premier coup est sûr.', 'El primer toque es seguro.'),
    mineHint: t('Botão direito ou toque longo para marcar.', 'Right-click or hold to flag.', 'Clic droit ou appui long pour marquer.', 'Clic derecho o pulsación larga para marcar.'),
    flagHint: t('Toca para colocar ou retirar bandeiras.', 'Tap to place or remove flags.', 'Touche pour poser ou retirer un drapeau.', 'Toca para poner o quitar banderas.'),
    mineLost: t('Encontraste uma mina.', 'You hit a mine.', 'Tu as touché une mine.', 'Has encontrado una mina.'),
    snakeRules: [
      t('Cada maçã vale 10 pontos e faz a cobra crescer. A cada cinco maçãs, ganha velocidade.', 'Each apple is worth 10 points and makes the snake grow. Every five apples it speeds up.', 'Chaque pomme rapporte 10 points et fait grandir le serpent. Il accélère toutes les cinq pommes.', 'Cada manzana vale 10 puntos y hace crecer a la serpiente. Acelera cada cinco manzanas.'),
      t('Muda de direção com as setas ou WASD. No ecrã tátil desliza na direção desejada ou usa os botões.', 'Turn with the arrows or WASD. On touchscreens swipe in the direction you want or use the buttons.', 'Tourne avec les flèches ou WASD. Sur écran tactile, glisse dans la direction voulue ou utilise les boutons.', 'Gira con las flechas o WASD. En la pantalla táctil, desliza en la dirección que quieras o usa los botones.'),
      t('Evita as paredes e o próprio corpo. Espaço ou P alternam entre jogo e pausa.', 'Avoid the walls and your own tail. Press Space or P to pause and resume.', 'Évite les murs et ta propre queue. Espace ou P pour faire une pause et reprendre.', 'Evita las paredes y tu propio cuerpo. Espacio o P para pausar y continuar.')
    ],
    mineRules: [
      t('Abre todas as casas sem minas. Cada número conta as minas nas oito casas em redor.', 'Reveal every safe tile. A number counts the mines in the eight surrounding tiles.', 'Ouvre toutes les cases sans mine. Chaque chiffre indique le nombre de mines dans les huit cases voisines.', 'Abre todas las casillas sin minas. Cada número cuenta las minas en las ocho casillas que la rodean.'),
      t('Para marcar uma suspeita, usa o botão direito, mantém o dedo na casa ou ativa o modo de bandeiras.', 'Right-click, touch and hold or switch on flag mode to mark a suspected mine.', 'Pour marquer une mine possible, fais un clic droit, maintiens le doigt sur la case ou active le mode drapeau.', 'Usa el botón derecho, mantén el dedo en la casilla o activa el modo bandera para marcar una posible mina.'),
      t('Se já marcaste todas as minas à volta de um número, toca nele para abrir as restantes casas. Uma marca errada pode fazer-te perder.', 'When a number has enough flags around it, select it to open the remaining neighbours. A wrong flag can cost the game.', 'Une fois le bon nombre de drapeaux posés, touche le chiffre pour ouvrir les cases voisines. Un drapeau mal placé peut te faire perdre.', 'Cuando hayas puesto las banderas alrededor de un número, tócalo para abrir el resto. Una bandera incorrecta puede hacerte perder.'),
      t('Usa as setas para navegar, Enter ou Espaço para abrir e F para marcar. O robô inicia uma nova partida.', 'Use the arrow keys to move, Enter or Space to open, and F to flag. The robot starts a new game.', 'Utilise les flèches pour naviguer, Entrée ou Espace pour ouvrir et F pour marquer. Le robot relance la partie.', 'Usa las flechas para moverte, Intro o Espacio para abrir y F para marcar. El robot inicia una nueva partida.')
    ]
  });
  const word=labels();
  const button = (key,label,text=label) => '<button type="button" class="raised cl-'+key+'" data-action="'+key+'" title="'+label+'" aria-label="'+label+'">'+text+'</button>';
  const list = (label,values) => '<select aria-label="'+label+'" title="'+label+'">'+values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>';
  const direction = key => ['arrowright','arrowdown','arrowleft','arrowup','d','s','a','w'].indexOf(key.toLowerCase()) % 4;
  const save = (key,data,local=false) => {
    try {
      const storage=local?localStorage:sessionStorage;
      if(data===null)storage.removeItem('po95v7:'+key);
      else storage.setItem('po95v7:'+key,JSON.stringify(data));
    } catch { /* A closed storage policy must not prevent play. */ }
  };
  function load(key,local=false){
    try{return JSON.parse((local?localStorage:sessionStorage).getItem('po95v7:'+key))}catch{return null}
  }
  const glyphs={
    play:'M3 1h2v1h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1H9v1H7v1H5v1H3Z',
    pause:'M3 2h4v12H3zm6 0h4v12H9z',
    restart:'M5 1h6v1h2v2h2v6h-2v2h-2v2H5v-2H3v-2H2V8h3v2h2v1h3v-1h2V5h-2V4H6v1h2v2H1V1h2v2h2Z',
    flag:'M2 1h7v1h5v7H9V8H4v5h3v2H1v-2h1Z',
    time:'M6 0h5v2H9v1h3v2h2v7h-2v2h-2v1H6v-1H4v-2H2V5h2V3h3V2H6ZM5 5v1H4v5h1v1h6v-1h1V6h-1V5Zm2 1h2v2h2v2H7Z',
    apple:'M8 3V1h4v2h-2v1H8v1h5v2h2v5h-2v2H9v-1H7v1H3v-2H1V7h2V5h4V4H5V2h2v1Z',
    trophy:'M4 1h8v1h4v5h-2v2h-3v1H9v3h3v2H4v-2h3v-3H5V9H2V7H0V2h4ZM2 4v2h1v1h1V4Zm10 0v3h1V6h1V4Z',
    arrow:'M2 7h7V3h2v2h2v2h2v2h-2v2h-2v2H9V9H2Z'
  };
  const icon = key => '<svg class="cl-ico cl-i-'+key+'" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="'+glyphs[key]+'"/></svg>';
  function base(host,id,html){
    const root=document.createElement('div');
    root.className='po-classic';
    root.innerHTML=html+'<div role="status" aria-live="polite" class="cl-hint inset"></div><section class="cl-info inset" hidden><div><h3>'+word.help+'</h3>'+word[id==='snake'?'snakeRules':'mineRules'].map(s=>'<p>'+s+'</p>').join('')+button('back',word.back)+'</div></section>';
    host.append(root);
    const q=s=>root.querySelector(s),help=q('.cl-info');
    let active=false,game;
    function openHelp(show){
      help.hidden=!show;
      game.active(active&&!show);
      if(show)help.scrollTop=0;
      for(const node of [...root.children])if(node!==help)node.inert=show;
      q(show?'.cl-back':'.cl-help').focus({preventScroll:true});
    }
    function onKey(e){
      if(!active||e.ctrlKey||e.altKey||e.metaKey||!host.contains(e.target)&&e.target!==document.body)return;
      if(!help.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();openHelp(false);return}
      if(!help.hidden||e.target.tagName==='SELECT')return;
      if(e.key==='?'){e.preventDefault();openHelp(true);return}
      if(game.key(e)){e.preventDefault();e.stopImmediatePropagation()}
    }
    function pause(){game.active(false);game.save()}
    function focus(){game.active(active&&help.hidden&&!document.hidden)}
    function setHint(text){const node=q('.cl-hint');if(node.textContent!==text) node.textContent=text}
    root.addEventListener('click',e=>{
      const key=e.target.closest('[data-action]')?.dataset.action;
      if(key==='help'||key==='back')openHelp(key==='help');
      else if(key)game.action(key);
    });
    game=id==='snake'?snake(root,q,setHint):mines(root,q,setHint);
    window.addEventListener('blur',pause);
    window.addEventListener('focus',focus);
    window.addEventListener('pagehide',pause);
    window.addEventListener('pageshow',focus);
    document.addEventListener('keydown',onKey,true);
    return {
      sync(next){if(next!==active){active=next;focus()}},
      close(){
        game.active(false);
        save(id,null);
        document.removeEventListener('keydown',onKey,true);
        window.removeEventListener('blur',pause);
        window.removeEventListener('focus',focus);
        window.removeEventListener('pagehide',pause);
        window.removeEventListener('pageshow',focus);
        game.dispose?.();
        root.remove();
      }
    };
  }
  const meters=(before,after)=>'<span class="cl-meter inset"><span>'+icon(before[0])+'<span>'+before[1]+'</span></span><b class="cl-left"></b></span><div class="cl-middle"></div><span class="cl-meter inset"><span>'+icon(after[0])+'<span>'+after[1]+'</span></span><b class="cl-right"></b></span>';
  function header(id){
    const snake=id==='snake';
    const center=snake?list(word.speed,word.speeds):button('restart',word.restart,'<span class="cl-robot" aria-hidden="true"></span>');
    return '<div class="cl-head">'+(snake?meters(['apple',word.score],['trophy',word.best]):meters(['flag',word.flags],['time',word.time])).replace('cl-middle">','cl-middle">'+center)+'</div>';
  }
  let snakeHtml,minesHtml;
  function prepareLabels(){
  const snakeControls=[2,3,1,0].map(d=>button('dir'+d,word.arrows[d],icon('arrow'))).join('');
  const question=button('help',word.help,'?');
  snakeHtml=header('snake')+
    '<div class="cl-playfield inset"><div class="cl-board"><canvas width="400" height="320" aria-label="'+word.snake+'" tabindex="0"></canvas><div class="cl-result" hidden></div></div></div>'+
    '<div class="cl-controls">'+button('toggle',word.game)+'<div class="cl-arrows">'+snakeControls+'</div>'+button('restart',word.restart,icon('restart'))+question+'</div>';
  minesHtml=header('mines')+
    '<div class="cl-playfield inset"><div class="cl-board" role="grid" aria-label="'+word.mines+'"></div></div>'+
    '<div class="cl-controls">'+list(word.levels,word.difficulties)+button('flag',word.flag,icon('flag')+word.flag)+question+'</div>';
  }
  prepareLabels();
  function snake(root,q,hint){
    const W=20,H=16, size=W*H,field=q('canvas'),ctx=field.getContext('2d'),speed=q('select'),toggle=q('.cl-toggle'),banner=q('.cl-result');
    const backdrop=document.createElement('canvas');
    backdrop.width=400;backdrop.height=320;
    const bg=backdrop.getContext('2d');
    for(let n=0;n<size;n++){
      const x=n%W,y=Math.floor(n/W);
      bg.fillStyle=(x+y)%2?'#103c43':'#123f45';bg.fillRect(x*20,y*20,20,20);
      bg.fillStyle='#175056';bg.fillRect(x*20,y*20,2,2);
    }
    for(const [x,y,a,b] of [[0,0,1,1],[399,0,-1,1],[0,319,1,-1],[399,319,-1,-1]]){
      bg.fillStyle='#2e7172';bg.fillRect(x,y,a*16,b*2);bg.fillRect(x,y,a*2,b*16);
    }
    let body,dir,food,mode,active=false,timer,queue=[],finger;
    const valid=n=>Number.isInteger(n)&&n>=0&&n<size;
    const data=load('snake'),high=load('snake.best',true);
    let best=Number.isInteger(high)&&high>=0&&high<=size*10?high:0;
    const score=()=>10*(body.length-5);
    function saveGame(){save('snake',{body,dir,food,mode,speed:speed.selectedIndex})}
    function draw(){
      ctx.drawImage(backdrop,0,0);
      if(food!==-1){
        const x=(food%W)*20,y=Math.floor(food/W)*20;
        ctx.fillStyle='#072628';ctx.fillRect(x+4,y+12,12,7);
        ctx.fillStyle='#fa3450';ctx.fillRect(x+2,y+7,16,8);ctx.fillRect(x+4,y+5,12,12);
        ctx.fillStyle='#b91641';ctx.fillRect(x+4,y+15,12,2);ctx.fillRect(x+14,y+11,4,4);
        ctx.fillStyle='#ffbcc3';ctx.fillRect(x+5,y+7,4,2);ctx.fillRect(x+5,y+9,2,2);
        ctx.fillStyle='#ffca66';ctx.fillRect(x+9,y+3,2,4);
        ctx.fillStyle='#96e957';ctx.fillRect(x+11,y+2,5,2);ctx.fillRect(x+12,y,5,2);
      }
      body.forEach((n,i)=>{
        const x=(n%W)*20,y=Math.floor(n/W)*20;
        ctx.fillStyle='#082a2d';ctx.fillRect(x+2,y+3,17,17);
        ctx.fillStyle=i===0?'#ceff72':i%2?'#71cb42':'#8de44c';
        ctx.fillRect(x+1,y+3,18,14);ctx.fillRect(x+3,y+1,14,18);
        ctx.fillStyle=i===0?'#f4ffae':'#b0f26c';ctx.fillRect(x+3,y+1,13,2);ctx.fillRect(x+2,y+3,2,5);
        ctx.fillStyle='#399841';ctx.fillRect(x+3,y+16,14,3);ctx.fillRect(x+15,y+6,3,10);
        if(i>0){
          ctx.fillStyle='#52b746';ctx.fillRect(x+7,y+6,4,4);return;
        }
        ctx.save();ctx.translate(x+10,y+10);ctx.rotate(dir*Math.PI*.5);
        for(const y of [-7,2]){
          ctx.fillStyle='#fbfff5';ctx.fillRect(-1,y,6,5);
          ctx.fillStyle='#092537';ctx.fillRect(2,y+1,3,3);
        }
        ctx.fillStyle='#ff7880';ctx.fillRect(8,-1,5,2);ctx.restore();
      });
    }
    function render(){
      root.dataset.state=mode;
      const isOver=mode==='lost'||mode==='win';
      const text=mode==='running'?word.pause:mode==='paused'?word.play:word.game;
      toggle.innerHTML=icon(mode==='running'?'pause':'play')+'<span>'+text+'</span>';
      toggle.title=text;toggle.setAttribute('aria-label',text);
      banner.hidden=mode!=='paused'&&!isOver;
      banner.textContent=mode==='paused'?word.paused:mode==='lost'?word.lost:word.win;
      hint(mode==='ready'?word.snakeReady:mode==='running'?word.snakeHint:mode==='paused'?word.paused:mode==='lost'?word.snakeLost:word.win);
      q('.cl-left').textContent=String(score()).padStart(4,'0');
      q('.cl-right').textContent=String(best).padStart(4,'0');
      draw();
    }
    function reset(){
      clearTimeout(timer);
      body=[8,7,6,5,4].map(x=>W*7+x);dir=0;food=W*7+13;mode='ready';queue=[];
      render();saveGame();
    }
    function pause(){
      clearTimeout(timer);finger=null;queue=[];
      if(mode==='running'){mode='paused';render();saveGame()}
    }
    function loop(){
      clearTimeout(timer);
      if(active&&mode==='running')timer=setTimeout(step,Math.max(68,[235,158,105][speed.selectedIndex]-6*Math.floor(score()/50)));
    }
    function step(){
      if(!active||mode!=='running')return;
      if(queue.length)dir=queue.shift();
      const head=body[0],x=head%W+[1,0,-1,0][dir],y=Math.floor(head/W)+[0,1,0,-1][dir],next=y*W+x;
      const eating=next===food;
      if(x<0||x>=W||y<0||y>=H||(body.includes(next)&&(eating||body[body.length-1]!==next))){
        mode='lost';window.POAudio?.tone(185,.27);render();saveGame();return;
      }
      if(!eating)body.pop();
      body.unshift(next);
      if(eating){
        window.POAudio?.tone(658,.11);window.POAudio?.tone(988,.135,.066);
        const empty=[],used=new Set(body);
        for(let i=0;i<size;i++)if(!used.has(i))empty.push(i);
        if(empty.length===0){food=-1;mode='win'}
        else food=empty[Math.floor(Math.random()*empty.length)];
        if(score()>best){best=score();save('snake.best',best,true)}
        render();saveGame();
      }else draw();
      loop();
    }
    function play(next){
      if(!active)return;
      if(mode==='lost'||mode==='win')reset();
      if(mode!=='running'){
        mode='running';render();loop();
      }
      if(next!==undefined){
        const towards=queue.length?queue[queue.length-1]:dir;
        if(towards%2!==next%2&&queue.length<2)queue.push(next);
      }
    }
    function togglePlay(){if(mode==='running')pause();else play()}
    function action(key){
      if(key==='restart')reset();
      else if(key==='toggle')togglePlay();
      else if(key.startsWith('dir'))play(Number(key.slice(-1)));
      if(active)field.focus({preventScroll:true});
    }
    field.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      field.setPointerCapture(e.pointerId);
      finger={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    };
    field.onpointermove=e=>{
      if(!finger||finger.id!==e.pointerId)return;
      const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
      if(Math.max(Math.abs(dx),Math.abs(dy))<15)return;
      finger.x=e.clientX;finger.y=e.clientY;finger.moved=true;
      play(Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3);
    };
    field.onpointerup=e=>{
      if(finger&&finger.id===e.pointerId&&!finger.moved&&mode!=='running')play();
      finger=null;
    };
    field.onpointercancel=()=>{finger=null};
    speed.onchange=()=>{loop();saveGame();field.focus({preventScroll:true})};
    speed.selectedIndex=1;
    if(data&&Array.isArray(data.body)&&data.body.length>=5&&data.body.length<=size&&data.body.every(valid)&&new Set(data.body).size===data.body.length&&[0,1,2,3].includes(data.dir)&&(data.food===-1||valid(data.food))&&[0,1,2].includes(data.speed)){
      body=data.body;dir=data.dir;food=data.food;speed.selectedIndex=data.speed;
      mode=['ready','lost','win'].includes(data.mode)?data.mode:'paused';render();
    }else reset();
    window.addEventListener('resize',pause);
    return {
      action,save:saveGame,
      active(next){active=next;if(!active)pause()},
      key(e){
        const d=direction(e.key);
        if(d!==-1){if(!e.repeat)play(d);return true}
        if(e.key==='Escape'&&mode==='running'){pause();return true}
        if(e.key.toLowerCase()==='p'||([' ','Enter'].includes(e.key)&&e.target.tagName!=='BUTTON')){
          if(!e.repeat)togglePlay();return true;
        }
        return false;
      },
      dispose(){clearTimeout(timer);window.removeEventListener('resize',pause)}
    };
  }
  function mines(root,q,hint){
    const board=q('.cl-board'),level=q('select'),mark=q('.cl-flag');
    const presets=[[9,10],[12,24],[16,46]];
    let n,total,cells,values,tiles,focused,flags,revealed,mode,flagging,active=false;
    let elapsed=0,origin,interval,held,pointer,ignoreClick=-Infinity;
    const saveGame=()=>save('mines',{level:level.selectedIndex,cells,values,mode,focused,elapsed:getElapsed()});
    const getElapsed=()=>elapsed+(origin==null?0:performance.now()-origin);
    function clock(){
      const seconds=Math.min(5999,Math.floor(getElapsed()/1000));
      q('.cl-right').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    }
    function syncTime(){
      if(origin!=null){elapsed=getElapsed();origin=null}
      clearInterval(interval);
      if(active&&mode==='running'){origin=performance.now();interval=setInterval(clock,1000)}
      clock();
    }
    function status(){
      root.dataset.state=mode;
      const over=mode==='lost'||mode==='win';
      mark.disabled=over;
      mark.setAttribute('aria-pressed',String(flagging&&!over));
      q('.cl-left').textContent=String(total-flags).padStart(2,'0');
      hint(over?mode==='win'?word.win:word.mineLost:flagging?word.flagHint:mode==='ready'?word.startMine:word.mineHint);
    }
    function neighbours(i){
      const x=i%n,y=Math.floor(i/n),out=[];
      for(let a=Math.max(0,y-1);a<=Math.min(n-1,y+1);a++){
        for(let b=Math.max(0,x-1);b<=Math.min(n-1,x+1);b++)if(a*n+b!==i)out.push(a*n+b);
      }
      return out;
    }
    function generate(i){
      const safe=new Set([i,...neighbours(i)]),choices=[];
      for(let j=0;j<n*n;j++)if(!safe.has(j))choices.push(j);
      for(let j=0;j<total;j++){
        const at=Math.floor(Math.random()*choices.length),pick=choices[at];
        const last=choices.pop();
        if(at<choices.length)choices[at]=last;
        values[pick]=-1;
        for(const v of neighbours(pick))if(values[v]!==-1)values[v]++;
      }
      mode='running';syncTime();
    }
    function paint(i){
      const value=values[i],tile=tiles[i],state=cells[i];
      const isMine=value===-1,isFlag=state===2,isWrong=mode==='lost'&&isFlag&&!isMine;
      const showMine=mode==='lost'&&isMine&&!isFlag;
      const text=isWrong?'×':isFlag?word.flagged:showMine?word.mine:state===0?word.hidden:value===0?word.empty:String(value);
      tile.setAttribute('aria-label',(Math.floor(i/n)+1)+', '+(i%n+1)+' · '+text);
      tile.className='cl-tile'+(isWrong?' cl-wrong':isFlag?' cl-marked':showMine?' cl-bomb'+(state===1?' cl-hit':''):state===1?' cl-open cl-num'+value:'');
      if(isFlag)tile.innerHTML=icon('flag');
      else tile.textContent=state===1&&value>0?String(value):'';
    }
    function cancel(){
      clearTimeout(held);pointer=null;
      root.classList.remove('cl-press');
    }
    function reset(data){
      cancel();ignoreClick=-Infinity;clearInterval(interval);origin=null;
      const index=data?data.level:level.selectedIndex;
      level.selectedIndex=index;[n,total]=presets[index];
      level.title=word.levels+' · '+n+' × '+n;
      cells=data?.cells||Array(n*n).fill(0);
      values=data?.values||Array(n*n).fill(0);
      focused=data?.focused||0;mode=data?.mode||'ready';elapsed=data?.elapsed||0;
      flagging=false;flags=cells.filter(x=>x===2).length;revealed=cells.filter(x=>x===1).length;
      board.replaceChildren();board.style.setProperty('--cl-n',String(n));
      board.classList.toggle('cl-dense',n===16);
      board.setAttribute('aria-colcount',String(n));board.setAttribute('aria-rowcount',String(n));
      tiles=[];
      for(let y=0;y<n;y++){
        const row=document.createElement('div');row.setAttribute('role','row');
        for(let x=0;x<n;x++){
          const i=y*n+x,tile=document.createElement('button');
          tile.type='button';tile.setAttribute('role','gridcell');tile.tabIndex=i===focused?0:-1;
          tile.dataset.i=String(i);row.append(tile);tiles.push(tile);paint(i);
        }
        board.append(row);
      }
      status();syncTime();saveGame();
    }
    function setFocus(i,move=false){
      tiles[focused].tabIndex=-1;focused=i;tiles[i].tabIndex=0;
      if(move)tiles[i].focus({preventScroll:true});
    }
    function finish(state){
      mode=state;syncTime();
      if(mode==='win')[440,554,659,880].forEach((hz,n)=>window.POAudio?.tone(hz,.24,n*.08));
      else window.POAudio?.tone(155,.32);
      for(let i=0;i<cells.length;i++){
        if(mode==='win'&&values[i]===-1){cells[i]=2;flags=total}
        paint(i);
      }
    }
    function move(i,flag){
      if(!active||mode==='lost'||mode==='win')return;
      setFocus(i);
      if(flag){
        if(cells[i]===1)return;
        if(cells[i]===2){cells[i]=0;flags--}
        else {if(flags>=total)return;cells[i]=2;flags++}
        window.POAudio?.tone(cells[i]===2?660:392,.09);
        paint(i);
      }else{
        if(cells[i]===2)return;
        if(mode==='ready')generate(i);
        window.POAudio?.tap();let pending=[i];
        if(cells[i]===1){
          pending=neighbours(i);
          if(values[i]!==pending.filter(v=>cells[v]===2).length)return;
        }
        while(pending.length){
          const k=pending.pop();
          if(cells[k]!==0)continue;
          cells[k]=1;
          if(values[k]===-1){finish('lost');break}
          revealed++;paint(k);
          if(values[k]===0)pending.push(...neighbours(k));
        }
        if(mode==='running'&&revealed===n*n-total)finish('win');
      }
      status();saveGame();
    }
    function tileIndex(e){const btn=e.target.closest('[data-i]');return btn?Number(btn.dataset.i):-1}
    board.addEventListener('focusin',e=>{const i=tileIndex(e);if(i!==-1)setFocus(i)});
    board.onpointerdown=e=>{
      const i=tileIndex(e);
      if(e.button!==0||i===-1||!e.isPrimary)return;
      cancel();ignoreClick=-Infinity;
      root.classList.add('cl-press');
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
      if(e.pointerType!=='mouse'){
        held=setTimeout(()=>{
          ignoreClick=performance.now()+800;
          cancel();move(i,true);
        },470);
      }
    };
    board.onpointermove=e=>{
      if(pointer&&pointer.id===e.pointerId&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>11){
        ignoreClick=performance.now()+500;cancel();
      }
    };
    board.onpointerup=board.onpointercancel=board.onpointerleave=cancel;
    board.oncontextmenu=e=>{
      e.preventDefault();
      if(e.pointerType==='touch'||pointer||performance.now()<ignoreClick)return;
      const i=tileIndex(e);if(i!==-1)move(i,true);
    };
    board.onclick=e=>{
      const i=tileIndex(e);if(i<0||e.detail&&performance.now()<ignoreClick)return;
      move(i,flagging||e.shiftKey);
    };
    function action(key){
      if(key==='restart')reset();
      if(key==='flag'){flagging=!flagging;status()}
      if(active)setFocus(focused,true);
    }
    function key(e){
      const dir=direction(e.key),k=e.key.toLowerCase();
      if(dir!==-1){
        const x=focused%n,y=Math.floor(focused/n);
        const dx=[1,0,-1,0][dir],dy=[0,1,0,-1][dir];
        if(x+dx>=0&&x+dx<n&&y+dy>=0&&y+dy<n)setFocus(focused+dx+dy*n,true);
        return true;
      }
      if(k==='f'||([' ','Enter'].includes(e.key)&&(e.target.tagName!=='BUTTON'||e.target.hasAttribute('data-i')))){
        if(!e.repeat){setFocus(focused,true);move(focused,k==='f'||flagging||e.shiftKey)}
        return true;
      }
      return false;
    }
    level.onchange=()=>{reset();setFocus(0,true)};
    const data=load('mines');
    const valid=data&&[0,1,2].includes(data.level)&&['ready','running','lost','win'].includes(data.mode)&&
      Array.isArray(data.cells)&&Array.isArray(data.values)&&data.cells.length===presets[data.level][0]**2&&
      data.values.length===data.cells.length&&data.cells.every(v=>[0,1,2].includes(v))&&
      data.values.every(v=>Number.isInteger(v)&&v>=-1&&v<=8)&&Number.isInteger(data.focused)&&data.focused>=0&&data.focused<data.cells.length&&
      Number.isFinite(data.elapsed)&&data.elapsed>=0;
    reset(valid?data:null);
    return {action,key,save:saveGame,
      active(next){active=next;if(!active)cancel();syncTime();if(!active)saveGame()},
      dispose(){cancel();clearInterval(interval)}
    };
  }
  const games=new Map();
  window.POClassic={
    sync(id,active){
      const host=document.getElementById(id);
      if(!host||!['snake','mines'].includes(id))return;
      if(!games.has(id)&&!host.hidden)games.set(id,base(host,id,id==='snake'?snakeHtml:minesHtml));
      games.get(id)?.sync(active);
    },
    close(id){
      if(!games.has(id))return;
      games.get(id).close();games.delete(id);
    }
  };
})();
