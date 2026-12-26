'use strict';
(() => {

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
    Object.assign(ui,labels());for(const [id,data] of Object.entries(descriptions()))Object.assign(games[id],data);
    for(const box of document.querySelectorAll('.game-shell')){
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
    help:t('Ajuda','Help','Aide','Ayuda'),restart:t('Reiniciar','Restart','Relancer','Reiniciar'),
    games:t('Jogos','Games','Jeux','Juegos'),back:t('Voltar','Back','Retour','Volver'),
    off:t('Ligação indisponível','Connection unavailable','Connexion indisponible','Sin conexión'),
    retry:t('Confirma a ligação e escolhe Reiniciar. Os jogos de palavras locais funcionam offline.','Check your connection and choose Restart. The local word games work offline.','Vérifie ta connexion et choisis Relancer. Les jeux de lettres locaux sont accessibles hors ligne.','Comprueba tu conexión y pulsa Reiniciar. Los juegos de palabras locales funcionan sin conexión.'),
    continue:t('Seleciona a janela para continuar.','Select the window to continue.','Sélectionne la fenêtre pour continuer.','Selecciona la ventana para continuar.'),
    loading:t('A ligar ao servidor…','Connecting to the server…','Connexion au serveur…','Conectando al servidor…'),
    local:t('Jogar PT','Play offline','Jouer FR','Jugar ES'),
    dictionary:t('Alternativa em português com dicionário local','Play the alternative with an offline English dictionary','Jouer à un autre jeu avec un dictionnaire français local','Jugar a otra alternativa con un diccionario local en español'),
    en:t('Inglês','English','Anglais','Inglés'),
    doom:t('Clica no jogo e move o rato para virar','Click inside and move the mouse to turn','Clique dans le jeu et bouge pour tourner','Haz clic en el juego y mueve el ratón para girar'),
    pending:t('A aguardar a captura…','Waiting for capture…','En attente de capture…','Esperando la captura…'),
    locked:t('Rato capturado · Esc para libertar','Mouse captured · Esc to release','Souris capturée · Échap pour libérer','Ratón capturado · Esc para liberar'),
    drag:t('Arrasta para virar · Toca para disparar','Drag to turn · Tap to fire','Glisse pour tourner · Touche pour tirer','Arrastra para girar · Toca para disparar'),
    hover:t('Move o rato para virar · Clica para disparar','Move to turn · Click to fire','Bouge pour tourner · Clique pour tirer','Mueve para girar · Haz clic para disparar'),
    fallback:t('Sem captura · Move para virar, clica para disparar','No lock · Move to turn, click to fire','Sans capture · Bouge pour tourner, clique pour tirer','Sin captura · Mueve para girar, haz clic para disparar'),
    test:t('Testar rato','Test mouse','Tester la souris','Probar ratón'),
    testLabel:t('Testar a captura do rato nesta janela e libertá-lo logo a seguir','Test mouse capture in this window and immediately release it','Tester la capture dans cette fenêtre et libérer aussitôt la souris','Probar la captura en esta ventana y soltar el ratón de inmediato'),
    granted:t('A janela aceita a captura. Clica no cenário para jogar. Se o cursor continuar visível, experimenta o Chrome ou o Edge.','This window supports capture. Click inside the world. If the cursor stays visible, try Chrome or Edge.','La fenêtre autorise la capture. Clique dans le décor. Si le curseur reste visible, essaie Chrome ou Edge.','La ventana permite capturar el ratón. Haz clic en el mundo. Si el cursor sigue visible, prueba Chrome o Edge.'),
    copy:t('Copiar endereço','Copy address','Copier l’adresse','Copiar dirección'),
    copied:t('Copiado','Copied','Copié','Copiado'),
    dismiss:t('Fechar aviso','Close notice','Fermer le message','Cerrar aviso'),
    trail:t('Escolhe «Travel the Trail» e «New Game»','Choose “Travel the Trail”, then “New Game”','Choisis « Travel the Trail » puis « New Game »','Elige «Travel the Trail» y «New Game»'),
    minecraft:t('Clica no cenário para jogar · Esc liberta o rato','Click in the world to play · Esc releases the mouse','Clique dans le décor · Échap libère la souris','Haz clic en el mundo · Esc libera el ratón'),
    focus:t('Focar jogo','Focus game','Activer le jeu','Enfocar juego'),
    focused:t('Janela em foco · Esc abre o menu do jogo','Window focused · Esc opens the game menu','Fenêtre active · Échap ouvre le menu du jeu','Ventana activa · Esc abre el menú del juego'),
    resume:t('Para retomar, clica em «Back to game» ou no cenário','To resume, click Back to game or inside the world','Pour reprendre, clique sur « Back to game » ou dans le décor','Para volver, pulsa «Back to game» o haz clic en el mundo')
  });
  const ui=labels();
  const descriptions=()=>({
    doom:{name:'DOOM',help:t(
      'Prime um botão para abrir o menu e usa Enter para escolher «New Game», o episódio e a dificuldade.\nClica no jogo e move o rato para virar. Esc liberta o rato. Se a captura falhar, «Sem arrastar» ativa-se automaticamente. Perto de uma margem continuas a virar. Volta ao centro ou sai do jogo com o cursor para parar. Para prender o rato, escolhe «Prender rato» na barra da janela.\nSetas para andar e virar, Ctrl ou clique para disparar e Espaço para interagir. Em ecrãs táteis, arrasta para virar, toca para disparar e usa as teclas junto ao jogo.',
      'Press any key for the menu. Use Enter to choose New Game, the episode and the difficulty.\nClick in the game and move to turn. Esc releases the mouse. If capture fails, Free look turns on automatically. Staying near an edge keeps you turning. Return to the centre or move outside the game to stop. Use “Lock mouse” on the window toolbar to capture the pointer.\nArrows move and turn, Ctrl or a click fires and Space interacts. On touchscreens, drag to turn, tap to fire and use the on-screen controls.',
      'Appuie sur une touche pour ouvrir le menu. Valide « New Game », l’épisode et la difficulté avec Entrée.\nClique dans le jeu et bouge la souris pour tourner. Échap libère la souris. Si la capture échoue, « Sans glisser » s’active. Près d’un bord, tu continues à tourner. Reviens au centre ou sors le curseur du jeu pour arrêter. Essaie « Capturer la souris » dans la barre de la fenêtre.\nFlèches pour avancer et tourner, Ctrl ou clic pour tirer et Espace pour interagir. Sur écran tactile, glisse pour tourner, touche pour tirer et utilise les commandes à l’écran.',
      'Pulsa una tecla para abrir el menú. Usa Intro para elegir «New Game», el episodio y la dificultad.\nHaz clic en el juego y mueve el ratón para girar. Esc lo libera. Si la captura falla, se activa «Sin arrastrar». Cerca del borde sigues girando. Vuelve al centro o mueve el cursor fuera del juego para parar. Prueba «Fijar ratón» en la barra de la ventana.\nFlechas para moverte y girar, Ctrl o clic para disparar y Espacio para interactuar. En pantallas táctiles, arrastra para girar, toca para disparar y usa los controles en pantalla.'
    )},
    scrabble:{name:'Scrabble',help:t(
      'Esta edição usa um dicionário inglês. Clica ou toca no tabuleiro para jogar. Abre ABC / 123 para escrever no telemóvel.\nPara formar palavras em português, escolhe Jogar PT. Abre um jogo diferente com um dicionário local.',
      'This edition uses an English dictionary. Click or tap the board to play. Open ABC / 123 to type on mobile.\nChoose Play offline to try a different game with a local dictionary.',
      'Cette édition utilise un dictionnaire anglais. Clique ou appuie sur le plateau. Sur mobile, ouvre ABC / 123 pour écrire.\nChoisis Jouer FR pour essayer un autre jeu avec un dictionnaire français local.',
      'Esta edición usa un diccionario inglés. Haz clic o toca el tablero. En el móvil, abre ABC / 123 para escribir.\nPulsa Jugar ES para probar otro juego con un diccionario local en español.'
    )},
    trail:{name:'The Oregon Trail',help:t(
      'Espera pelo menu da diligência. A apresentação alterna entre o desenho e a tabela de recordes.\n1. Clica em «Travel the Trail», em baixo à direita.\n2. Escolhe «New Game» e preenche o nome do viajante e do grupo. Usa um nome fictício.\n3. Escolhe a profissão e compra provisões antes de partir.\nUsa o rato ou toca nos botões do jogo. Em ecrãs táteis, abre ABC / 123 para escrever. O jogo está em inglês.',
      'Wait for the wagon menu. The scene alternates with the high scores.\n1. Click Travel the Trail at the bottom right.\n2. Choose New Game and enter fictional names for your traveller and party.\n3. Choose an occupation and buy supplies before setting out.\nUse the mouse or tap the buttons in the game. Open ABC / 123 to type on touchscreens.',
      'Attends le menu du chariot. L’image alterne avec le tableau des records.\n1. Clique sur « Travel the Trail » en bas à droite.\n2. Choisis « New Game » et donne des noms fictifs aux voyageurs.\n3. Choisis un métier et achète des provisions avant de partir.\nClique ou appuie sur les boutons du jeu. Sur mobile, ouvre ABC / 123 pour écrire. Le jeu est en anglais.',
      'Espera al menú de la carreta. El dibujo se alterna con la lista de récords.\n1. Haz clic en «Travel the Trail», abajo a la derecha.\n2. Elige «New Game» y pon nombres ficticios a los viajeros.\n3. Elige tu profesión y compra provisiones antes de partir.\nHaz clic o toca los botones del juego. En pantallas táctiles, abre ABC / 123 para escribir. El juego está en inglés.'
    )},
    minecraft:{name:'Minecraft Classic',url:'https://classic.minecraft.net/',help:t(
      'Clica no cenário. Esc liberta o rato. Para voltar de outra janela, escolhe «Focar jogo» e depois «Back to game» ou clica no cenário.\nSe o cursor ficar solto, escolhe «Testar rato». O teste verifica a janela do portefólio. Só o jogo oficial controla a captura no cenário. Se for preciso, copia o endereço para o Chrome ou o Edge.\nW, A, S e D para andar, Espaço para saltar. O botão esquerdo atua no bloco e o direito muda o modo. «Options» permite inverter o rato. Precisas de teclado, rato, WebGL e WebRTC. Esta edição não tem ajuste de sensibilidade nem comandos táteis.',
      'Click inside the world. Esc releases the mouse. When returning from another window, choose Focus game and then Back to game, or click in the world.\nIf the cursor remains visible, choose Test mouse. This checks the portfolio window. Only the official game can capture the mouse in the world. If needed, copy the address into Chrome or Edge.\nMove with W, A, S and D. Space jumps. Left click acts on a block and right click changes mode. Options lets you invert the mouse. You need a keyboard, mouse, WebGL and WebRTC. No sensitivity slider or touch controls are available.',
      'Clique dans le décor. Échap libère la souris. Au retour d’une autre fenêtre, choisis « Activer le jeu », puis « Back to game » ou clique dans le décor.\nSi le curseur reste visible, choisis « Tester la souris ». Ce test vérifie la fenêtre du portfolio. Seul le jeu officiel gère la capture dans le décor. Au besoin, copie l’adresse dans Chrome ou Edge.\nW, A, S et D pour se déplacer, Espace pour sauter. Le clic gauche agit sur un bloc et le droit change de mode. « Options » permet d’inverser la souris. Il faut un clavier, une souris, WebGL et WebRTC. Aucun réglage de sensibilité ni commande tactile.',
      'Haz clic en el mundo. Esc libera el ratón. Al regresar de otra ventana, elige «Enfocar juego» y luego «Back to game» o haz clic en el mundo.\nSi el cursor sigue visible, elige «Probar ratón». La prueba comprueba la ventana del portafolio. Solo el juego oficial controla la captura en el mundo. Si hace falta, copia la dirección en Chrome o Edge.\nW, A, S y D para moverte, Espacio para saltar. El clic izquierdo actúa sobre un bloque y el derecho cambia el modo. «Options» permite invertir el ratón. Necesitas teclado, ratón, WebGL y WebRTC. Esta edición no tiene ajuste de sensibilidad ni controles táctiles.'
    )},
    wordle:{name:'Word Guess',url:'https://pixpause.com/games/embed/wordle/',help:t(
      'Escolhe «Play» e tenta adivinhar uma palavra inglesa de cinco letras. Tens seis tentativas. Verde indica a posição certa, amarelo indica uma letra noutra posição. Enter confirma e ⌫ apaga. Desloca a área do jogo se precisares de ver o teclado completo.\nJogar PT abre um desafio diferente com dicionário português.',
      'Choose Play and guess a five-letter English word in six attempts. Green means a correct position, yellow means a letter belongs elsewhere. Enter submits, ⌫ deletes. Scroll inside the window to see the full keyboard if needed.\nPlay offline opens a different word challenge with a local dictionary.',
      'Choisis « Play » et trouve un mot anglais de cinq lettres en six essais. Le vert indique la bonne place, le jaune une autre position. Entrée valide et ⌫ efface. Fais défiler le jeu si nécessaire pour voir tout le clavier.\nJouer FR ouvre un autre défi avec un dictionnaire français.',
      'Pulsa «Play» y adivina una palabra inglesa de cinco letras en seis intentos. El verde indica una posición correcta, el amarillo una letra en otra posición. Intro confirma y ⌫ borra. Si hace falta, desplázate dentro del juego para ver el teclado completo.\nJugar ES abre otro reto con un diccionario español.'
    )}
  });
  const games=descriptions();

  const running=new Map();
  const sensitivityKey='po95v7:doom:sensitivity';
  let sensitivity=100;
  const validSense=n=>Number.isInteger(n)&&n>=25&&n<=200;
  try{
    const saved=Number(sessionStorage.getItem(sensitivityKey));
    if(validSense(saved))sensitivity=saved;
  }catch{}
// DOOM can also consume relative input from an actual lock in this document.
  // Minecraft owns its cross-origin canvas. We can only test the browser here.
  function mouseControl(id,shell,usable,getFrame){
    const dos=id==='doom',screen=shell.querySelector('.game-screen');
    const button=document.createElement('button'),notice=document.createElement('div');
    button.className='raised game-test';button.type='button';
    const caption=dos?t('Prender rato','Lock mouse','Capturer la souris','Fijar ratón'):ui.test;
    button.textContent=caption;
    button.title=dos?t('Capturar o rato nesta janela para jogar DOOM','Lock the mouse in this window for DOOM','Capturer la souris dans cette fenêtre pour DOOM','Capturar el ratón en esta ventana para DOOM'):ui.testLabel;
    button.setAttribute('aria-description',button.title);
    shell.querySelector('.game-info').after(button);
    notice.className='game-proof';notice.hidden=true;
    notice.innerHTML='<span role="status"></span><a class="raised game-edge" hidden></a><button type="button" class="raised game-retry-copy"></button><button type="button" class="raised game-dismiss">×</button><input readonly hidden>';
    shell.querySelector('.game-bar').after(notice);
    const [label,edge,copy,dismiss,field]=notice.children;
    dismiss.setAttribute('aria-label',ui.dismiss);
    field.setAttribute('aria-label',ui.copy);
    const target=new URL(location.href);
    target.search='';target.hash=id;
    const windows=/Win/.test(navigator.platform);
    const online=target.protocol==='https:'||target.protocol==='http:'&&target.hostname==='127.0.0.1';
    if(windows&&online){
      edge.href='microsoft-edge:'+target.href;edge.hidden=false;
      edge.textContent=t('Abrir no Edge','Open in Edge','Ouvrir dans Edge','Abrir en Edge');
    }
    const fallback=t('Abre o portefólio no Chrome ou no Edge.','Open the portfolio in Chrome or Edge.','Ouvre le portfolio dans Chrome ou Edge.','Abre el portafolio en Chrome o Edge.');
    const lost=t('O rato está solto.','The pointer is free.','La souris est libre.','El cursor está libre.');
    const no=t('A captura falhou nesta janela.','Mouse capture failed in this window.','Échec de la capture dans cette fenêtre.','La captura falló en esta ventana.');
    const escaped=t('O cursor saiu do jogo?','Did the pointer leave the game?','Le curseur sort du jeu ?','¿El cursor sale del juego?');
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(target.href);copy.textContent=ui.copied}
      catch{field.hidden=false;field.value=target.href;field.focus();field.select()}
    };
    let waiting=false,held=false,timer,shown=false;
    const owns=()=>document.pointerLockElement===screen;
    const post=(po95,body)=>getFrame()?.contentWindow?.postMessage({po95,...body},'*');
    function explain(kind,msg){
      notice.hidden=false;notice.dataset.result=kind;
      field.hidden=true;copy.textContent=ui.copy;
      label.textContent=msg;shown=true;
    }
    function done(){
      clearTimeout(timer);waiting=false;
      button.disabled=false;button.textContent=caption;
    }
    function release(){
      done();
      if(held){held=false;delete screen.dataset.hostLock;post('hostlock',{on:false})}
      if(owns())document.exitPointerLock();
    }
    function denied(){
      if(!waiting||owns())return;
      done();explain('refused',no+' '+fallback);
    }
    function changed(){
      if(!owns()){if(held)release();return}
      if(!waiting||!usable()){release();return}
      done();
      if(!dos){
        document.exitPointerLock();
        explain('granted',ui.granted);
        return;
      }
      notice.hidden=true;held=true;screen.dataset.hostLock='true';button.textContent='Esc';
      getFrame().focus({preventScroll:true});
      post('hostlock',{on:true});
    }
    function move(e){if(held&&owns()&&e.movementX)post('hostmove',{dx:e.movementX})}
    function fire(e){if(held&&owns()&&e.button===0)post('hostfire',{on:e.type==='mousedown'})}
    function escape(e){if(e.key==='Escape'&&(held||waiting)){e.stopPropagation();release()}}
    function hide(){if(document.hidden||!document.hasFocus())release()}
    button.onclick=()=>{
      if(held){release();return}
      if(waiting||!usable())return;
      notice.hidden=true;waiting=true;button.disabled=true;button.textContent='…';
      timer=setTimeout(denied,3500);
      try{screen.requestPointerLock()?.catch(denied)}catch{denied()}
    };
    dismiss.onclick=()=>{notice.hidden=true;button.focus({preventScroll:true})};
    screen.addEventListener('mousemove',move);
    screen.addEventListener('mousedown',fire);
    screen.addEventListener('mouseup',fire);
    document.addEventListener('keydown',escape,true);
    document.addEventListener('pointerlockchange',changed);
    document.addEventListener('pointerlockerror',denied);
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('blur',hide);
    function reset(){release();notice.hidden=true;shown=false}
    return {
      reset,release,
      ready(frame){
        button.disabled=!usable();
        if(!dos&&frame&&window.matchMedia('(any-pointer:fine)').matches){
          // A real locked pointer cannot cross the iframe boundary. The game
          // can also be paused, so offer help without assuming a failure.
          frame.addEventListener('pointerleave',e=>{
            if(!shown&&usable()&&e.pointerType==='mouse'&&document.activeElement===frame){
              explain('help',escaped+' '+fallback)
            }
          },{passive:true});
        }
      },
      state(value){
        if(value==='fallback'&&!shown)explain('retry',lost+' '+t('Experimenta «Prender rato» na barra do jogo.','Try “Lock mouse” on the game toolbar.','Essaie « Capturer la souris » dans la barre du jeu.','Prueba «Fijar ratón» en la barra del juego.'));
        if(value==='locked')notice.hidden=true;
      },
      close(){
        reset();document.removeEventListener('keydown',escape,true);
        document.removeEventListener('pointerlockchange',changed);
        document.removeEventListener('pointerlockerror',denied);
        document.removeEventListener('visibilitychange',hide);
        window.removeEventListener('blur',hide);
      }
    };
  }


  // Only rights-cleared providers can be enabled in this distribution.
  const permittedExternalGames=new Set(['wordle']);
  function unavailable(id){
    const app=document.getElementById(id);
    const shell=document.createElement('div');
    shell.className='game-shell';
    const panel=document.createElement('div');
    panel.className='game-screen';
    const cover=document.createElement('div');
    cover.className='game-cover';
    const title=document.createElement('strong');
    title.textContent=games[id].name;
    const message=document.createElement('p');
    message.textContent=t('Este jogo externo não está disponível nesta edição. Podes jogar os três títulos locais.',
      'This external game is unavailable in this edition. You can play the three local games.',
      'Ce jeu externe est indisponible dans cette édition. Tu peux jouer aux trois jeux locaux.',
      'Este juego externo no está disponible en esta edición. Puedes jugar a los tres juegos locales.');
    const back=document.createElement('a');
    back.href='#jogos';back.className='raised';back.textContent=ui.games;
    const bar=document.createElement('div');
    bar.className='game-bar';bar.append(back);
    cover.append(title,message);panel.append(cover);shell.append(panel,bar);app.append(shell);
    return {sync(){},receive(){},close(){shell.remove()}};
  }
  function create(id){
    if(!permittedExternalGames.has(id))return unavailable(id);
    const app=document.getElementById(id),game=games[id],dos=!game.url;
    const shell=document.createElement('div');
    shell.className='game-shell';
    shell.innerHTML=`
      <div class="game-screen"><div class="game-panel"></div>
        <div class="game-cover" role="status"><strong></strong><p></p></div>
      </div>
      <div class="game-bar">
        <div class="game-info inset"></div>
        <button type="button" class="raised game-help" aria-pressed="false">${ui.help}</button>
        <button type="button" class="raised game-restart">${ui.restart}</button>
        <a class="raised" href="#jogos">${ui.games}</a>
      </div>`;
    app.append(shell);
    const $=s=>shell.querySelector('.game-'+s);
    if(id==='wordle')$('info').innerHTML='<a href="https://pixpause.com/games/wordle/" target="_blank" rel="noopener noreferrer">Word Guess · PixPause ↗</a>';
    else $('info').textContent=dos?'DOS · js-dos':'Minecraft Classic · Mojang';
    const cover=$('cover'),help=$('help'),panel=$('panel');
    const words=id==='wordle'||id==='scrabble';
    if(words){
      const local=document.createElement('a');
      local.className='game-local raised';local.href='#arcade';local.textContent=ui.local;local.title=ui.dictionary;
      local.setAttribute('aria-label',ui.dictionary);local.onclick=()=>window.PO95PickLexicon=true;
      $('info').after(local);
      $('info').append(' · '+ui.en);
    }
    if(id==='trail')$('info').textContent=ui.trail;
    const controller=id==='minecraft'||id==='doom';
    const info=$('info');
    let refocus,focusTimer,focusFrame,previouslyFocused=false;
    if(controller){
      info.setAttribute('role','status');
      info.textContent=ui[id];
      app.addEventListener('click',afterMaximize);
      app.addEventListener('dblclick',afterMaximize);
    }
    const diagnostic=controller?mouseControl(id,shell,()=>active&&!helping&&phase==='ready'&&!!frame&&!document.hidden,()=>frame):null;
    if(id==='minecraft'){
      // Keep input instructions visible even if the bottom of the window is cropped.
      shell.prepend($('bar'));
      refocus=document.createElement('button');
      refocus.className='raised game-focus';refocus.type='button';
      refocus.textContent=ui.focus;
      refocus.setAttribute('aria-pressed','false');
      refocus.onclick=()=>resumeInput(true);
      info.after(refocus);
      window.addEventListener('blur',checkFocus);
      window.addEventListener('focus',checkFocus);
      document.addEventListener('focusin',checkFocus);
    }
    // Cross-origin Minecraft may receive keyboard focus without mouse lock.
    // Never infer its capture state or inject input into the remote game.
    function checkFocus(){
      if(!refocus)return;
      clearTimeout(focusTimer);
      focusTimer=setTimeout(()=>{
        const focused=frame&&active&&!helping&&document.hasFocus()&&document.activeElement===frame;
        refocus.setAttribute('aria-pressed',String(!!focused));
        if(focused)previouslyFocused=true;
        info.textContent=focused?ui.focused:previouslyFocused?ui.resume:ui.minecraft;
      },0);
    }
    function resumeInput(explicit=false){
      if(!controller)return;
      cancelAnimationFrame(focusFrame);
      focusFrame=requestAnimationFrame(()=>{
        if(!active||helping||!frame||phase!=='ready'||app.hidden||document.hidden)return;
        if(id==='minecraft'&&!explicit){checkFocus();return}
        frame.focus({preventScroll:true});
        if(dos)signal('focus');
        else checkFocus();
      });
    }
    function afterMaximize(e){
      if(e.type==='click'?e.target.closest('.size'):e.target.closest('.title')&&!e.target.closest('button')){
        resumeInput(!!refocus&&previouslyFocused);
      }
    }
    let sizeObserver,scrollKey;
    function scrollLabel(){
      const bottom=panel.scrollTop>(panel.scrollHeight-panel.clientHeight)*.5;
      scrollKey.textContent=bottom?t('↑ Jogo','↑ Game','↑ Jeu','↑ Juego'):t('↓ Teclas','↓ Keys','↓ Clavier','↓ Teclas');
      scrollKey.setAttribute('aria-pressed',String(bottom));
    }
    function fit(){
      if(id!=='wordle'||!frame||!panel.clientWidth||!panel.clientHeight)return;
      const w=panel.clientWidth,h=panel.clientHeight;
      // Preserve the publisher's full UI and the credit even on very short windows.
      const scale=Math.min(1,Math.max(0.66,h/690),w/348);
      const innerWidth=Math.floor(w/scale),innerHeight=Math.max(690,Math.floor(h/scale));
      frame.style.width=innerWidth+'px';frame.style.height=innerHeight+'px';
      frame.style.transform='scale('+scale+')';frame.style.transformOrigin='0 0';
      panel.style.setProperty('--extent',Math.ceil(innerHeight*scale)+'px');
      scrollKey.hidden=h+1>=innerHeight*scale;
      scrollLabel();
    }
    if(id==='wordle'){
      panel.classList.add('game-adapt');
      scrollKey=document.createElement('button');
      scrollKey.type='button';scrollKey.className='game-scroll raised';scrollKey.hidden=true;
      scrollKey.onclick=()=>{panel.scrollTop=panel.scrollTop>(panel.scrollHeight-panel.clientHeight)*.5?0:panel.scrollHeight};
      panel.addEventListener('scroll',scrollLabel,{passive:true});
      $('info').append(scrollKey);
      if(window.ResizeObserver){sizeObserver=new ResizeObserver(fit);sizeObserver.observe(panel)}
      else window.addEventListener('resize',fit);
    }
    let frame=null,timer,audio=false,active=false,helping=false,phase='idle';
    function show(title,text){
      cover.hidden=!title;
      cover.querySelector('strong').textContent=title;
      cover.querySelector('p').textContent=text;
    }
    function signal(value){
      if(dos&&frame)frame.contentWindow?.postMessage({po95:value,audio,sensitivity},'*');
    }
    function update(){
      const playing=active&&!helping;
      if(!playing)diagnostic?.release();
      if(controller)$('test').disabled=!playing||phase!=='ready';
      if(refocus){
        refocus.disabled=!playing||phase!=='ready';
        checkFocus();
      }
      if(frame){
        if(!playing&&document.activeElement===frame)frame.blur();
        frame.tabIndex=playing?0:-1;
        if(phase==='ready')signal(playing?'resume':'pause');
        panel.inert=!playing;
      }
      if(helping)show(game.name,game.help);
      else if(phase==='failed')show(ui.off,ui.retry);
      else if(!active)show(game.name,ui.continue);
      else if(phase==='loading')show(game.name,ui.loading);
      else show('','');
    }
    function dispose(){
      clearTimeout(timer);clearTimeout(focusTimer);cancelAnimationFrame(focusFrame);
      previouslyFocused=false;diagnostic?.reset();
      if(controller){info.textContent=ui[id];delete info.dataset.pointer}
      signal('stop');
      frame?.remove();
      frame=null;
      phase='idle';
    }
    function result(ok){
      if(phase!=='loading')return;
      clearTimeout(timer);
      if(!ok)dispose();
      phase=ok?'ready':'failed';
      if(ok)diagnostic?.ready(frame);
      update();
    }
    function run(){
      if(!active)return;
      dispose();
      phase='loading';
      if(navigator.onLine===false){result(false);return}
      const f=document.createElement('iframe');
      frame=f;
      f.title=game.name;
      f.referrerPolicy='no-referrer';
      f.setAttribute('sandbox',dos?'allow-scripts allow-pointer-lock':
        id==='minecraft'?'allow-scripts allow-same-origin allow-pointer-lock':'allow-scripts allow-same-origin');
      f.setAttribute('allow',"fullscreen 'none'; camera 'none'; microphone 'none'; geolocation 'none'");
      f.addEventListener('error',()=>{if(frame===f)result(false)});
      if(!dos)f.addEventListener('load',()=>{if(frame===f){fit();result(true)}},{once:true});
      f.src=game.url||'dos.html?l='+lang+'#'+id;
      panel.replaceChildren(f);fit();
      timer=setTimeout(()=>{if(frame===f)result(false)},dos?50000:32000);
      update();
    }
    function toggle(on){
      helping=on;
      help.textContent=on?ui.back:ui.help;
      help.setAttribute('aria-pressed',String(on));
      update();
      if(!on)resumeInput(!!refocus&&previouslyFocused);
    }
    help.onclick=()=>toggle(!helping);
    $('restart').onclick=()=>{toggle(false);run()};
    return {
      sync(on,enabled){
        if(active===on&&audio===enabled)return;
        const returning=!active&&on&&phase==='ready';
        audio=enabled;
        active=on;
        if(active&&phase==='idle')run();
        else update();
        if(returning)resumeInput();
      },
      receive(e){
        if(!dos||!frame||e.source!==frame.contentWindow)return;
        if(e.data?.po95==='ready')result(true);
        else if(id==='doom'&&e.data?.po95==='hostrelease')diagnostic.release();
        else if(id==='doom'&&e.data?.po95==='pointer'){
          const value=e.data.value;
          if(['pending','drag','hover','fallback','locked','ready'].includes(value)){
            info.textContent=value==='ready'?ui.doom:ui[value];
            info.dataset.pointer=value;
            diagnostic.state(value);
          }
        }else if(id==='doom'&&e.data?.po95==='sensitivity'&&validSense(e.data.value)){
          sensitivity=e.data.value;
          try{sessionStorage.setItem(sensitivityKey,String(sensitivity))}catch{}
        }
        else if(e.data?.po95==='error')result(false);
      },
      close(){
        app.removeEventListener('click',afterMaximize);
        app.removeEventListener('dblclick',afterMaximize);
        window.removeEventListener('blur',checkFocus);
        window.removeEventListener('focus',checkFocus);
        document.removeEventListener('focusin',checkFocus);
        diagnostic?.close();sizeObserver?.disconnect();window.removeEventListener('resize',fit);dispose();shell.remove();
      }
    };
  }
  window.addEventListener('message',e=>{
    for(const instance of running.values())instance.receive(e);
  });
  window.syncGame=function syncGame(id,open,active,audio){
    if(!Object.prototype.hasOwnProperty.call(games,id))return;
    if(!open){
      running.get(id)?.close();
      running.delete(id);
      return;
    }
    if(!running.has(id)&&active)running.set(id,create(id));
    running.get(id)?.sync(!!active,!!audio);
  };
})();
