'use strict';
(() => {
  const ptSignals = [
    ['PACOTE', 'Viajo pela rede com um cabeçalho e dados.'],
    ['FIBRA', 'Levo os dados em impulsos de luz.'],
    ['SERVIDOR', 'Respondo aos pedidos de vários clientes.'],
    ['DISCO', 'Guardo ficheiros mesmo com o computador desligado.'],
    ['TECLADO', 'Tenho letras, números e uma barra de espaços.'],
    ['ROTA', 'Indico o caminho a seguir até outra rede.'],
    ['JANELA', 'Posso ser minimizada, restaurada ou fechada.'],
    ['RATO', 'Deslizo sobre a mesa e movo o ponteiro.'],
    ['MONITOR', 'Transformo um sinal de vídeo numa imagem.'],
    ['PASTA', 'Organizo ficheiros e posso conter outras como eu.'],
    ['CABO', 'Faço a ligação física entre dois equipamentos.'],
    ['PORTA', 'Num servidor web, o meu número costuma ser 80 ou 443.']
  ];
  // Each tray supplies one finite set of clue answers, without a remote dictionary.
  const ptTrays = [
    ['TAROPS', [['RATO', 'Periférico com botões'], ['SAPO', 'Anfíbio que coaxa'], ['PORTAS', 'Entradas e saídas de um edifício']]],
    ['ACERTO', [['ROTA', 'Caminho até ao destino'], ['TROCA', 'Dou uma coisa e recebo outra'], ['CERTO', 'O contrário de errado']]],
    ['MARCAS', [['RAM', 'Memória de trabalho do computador'], ['CASA', 'Lugar onde moras'], ['MARCA', 'Nome comercial de um produto']]],
    ['REDOAS', [['SEDA', 'Tecido produzido a partir de casulos'], ['DOSE', 'Quantidade de um medicamento'], ['RODAS', 'Um carro costuma ter quatro']]],
    ['RIHLTA', [['ILHA', 'Terra rodeada por água'], ['LIRA', 'Instrumento de cordas antigo'], ['TRILHA', 'Caminho por entre a vegetação']]],
    ['PARCEL', [['PARE', 'Ordem para ficar imóvel'], ['LAR', 'Sinónimo de casa'], ['PELA', 'Contração de por e a']]],
    ['ROSTEC', [['SER', 'Verbo conjugado em «eu sou»'], ['SETOR', 'Divisão de uma empresa'], ['CORTES', 'Marcas de uma tesoura']]],
    ['ASTERO', [['ASTRO', 'Corpo celeste'], ['RESTO', 'O que sobra de uma divisão'], ['SORTE', 'Quem a tem pode ganhar o sorteio']]]
  ];
  const instances=new Map();
  function useLanguage(){
    const code=document.documentElement.lang.slice(0,2);
    if(!instances.has(code))instances.set(code,localGame(code));
    return instances.get(code);
  }
  let active;
  window.initArcade=owner=>{
    if(!owner)return;
    const instance=useLanguage();
    if(active!==instance){
      const wasDictionary=active?.panel?.dataset.mode==='2';
      active?.panel?.remove();
      active=instance;
      if(active.panel)owner.append(active.panel);
      else if(wasDictionary)window.PO95PickLexicon=true;
    }
    active.mount(owner);
    active.panel=owner.querySelector('.po-arcade');
    owner.onkeydown=active.keys;
  };
  window.addEventListener('po-language',()=>{if(active)window.initArcade(document.getElementById('arcade'))});
  function localGame(locale){
  const instance={};
  const lang=['pt','en','fr','es'].includes(locale)?locale:'pt';
  function t(pt,en,fr,es){return ({pt,en,fr,es})[lang]}
  const signals=t(null,[
    ['PACKET','I travel across the network with a header and data.'],
    ['FIBRE','I carry data using pulses of light.'],
    ['SERVER','I respond to requests from multiple clients.'],
    ['DISK','I keep files even when the computer is off.'],
    ['KEYBOARD','I have letters, numbers and a space bar.'],
    ['ROUTE','I point the way to another network.'],
    ['WINDOW','You can minimise, restore or close me.'],
    ['MOUSE','I slide over a desk and move the pointer.'],
    ['MONITOR','I turn a video signal into an image.'],
    ['FOLDER','I hold files and others like me.'],
    ['CABLE','I connect two devices physically.'],
    ['PORT','On a web server my number is often 80 or 443.']
  ],[
    ['PAQUET','Je traverse le réseau avec un en-tête et des données.'],
    ['FIBRE','Je transporte les données par impulsions lumineuses.'],
    ['SERVEUR','Je réponds aux requêtes de plusieurs clients.'],
    ['DISQUE','Je conserve les fichiers même quand le PC est éteint.'],
    ['CLAVIER','Je possède des lettres, des chiffres et une barre d’espace.'],
    ['ROUTE','Je montre le chemin vers un autre réseau.'],
    ['FENETRE','On peut me réduire, me restaurer ou me fermer.'],
    ['SOURIS','Je glisse sur le bureau et déplace le pointeur.'],
    ['ECRAN','Je transforme un signal vidéo en image.'],
    ['DOSSIER','Je contiens des fichiers et d’autres éléments comme moi.'],
    ['CABLE','Je relie physiquement deux appareils.'],
    ['PORT','Sur un serveur web, mon numéro est souvent 80 ou 443.']
  ],[
    ['PAQUETE','Viajo por la red con una cabecera y datos.'],
    ['FIBRA','Transmito datos mediante pulsos de luz.'],
    ['SERVIDOR','Respondo a las peticiones de varios clientes.'],
    ['DISCO','Guardo archivos incluso con el ordenador apagado.'],
    ['TECLADO','Tengo letras, números y una barra espaciadora.'],
    ['RUTA','Indico el camino hacia otra red.'],
    ['VENTANA','Me puedes minimizar, restaurar o cerrar.'],
    ['RATON','Me deslizo por la mesa y muevo el puntero.'],
    ['PANTALLA','Convierto una señal de vídeo en una imagen.'],
    ['CARPETA','Organizo archivos y puedo contener otras como yo.'],
    ['CABLE','Conecto físicamente dos equipos.'],
    ['PUERTO','En un servidor web mi número suele ser 80 o 443.']
  ])||ptSignals;
  const trays=t(null,[
    ['ATREHS',[['HAT','Wear it on your head'],['EAST','Where the sun rises'],['HEART','Organ that pumps blood']]],
    ['NEPLAT',[['PEN','Ink writing tool'],['LATE','After the agreed time'],['PLANET','Earth is one']]],
    ['TSAOCE',[['TEA','Drink made with leaves'],['CASE','Protective cover'],['COAST','Where the land meets the sea']]],
    ['SETNOR',[['TEN','One more than nine'],['NOTE','A short message'],['STONE','Small piece of rock']]],
    ['CTRAES',[['CAT','Pet that purrs'],['REST','Take a break'],['TRACE','A mark left behind']]],
    ['DBRIEG',[['BED','A place to sleep'],['RIDE','Travel on a bicycle'],['BRIDGE','A way across a river']]],
    ['ELTBRU',[['TUB','Fill this to take a bath'],['BLUE','Colour of a clear sky'],['TRUE','The opposite of false']]],
    ['GALRDE',[['RED','Colour of a ripe tomato'],['READ','Follow the words of a book'],['LARGE','The opposite of small']]]
  ],[
    ['EPOSTR',[['POT','Récipient pour une plante'],['ROSE','Fleur à épines'],['PORTE','Entrée d’une pièce']]],
    ['SALTON',[['SOL','Sous les pieds'],['NOTA','Le début de « … bene »'],['SALON','Pièce avec canapé']]],
    ['CRTEAS',[['SAC','Pour porter ses affaires'],['RACE','Catégorie de chiens'],['CARTE','Plan géographique']]],
    ['RADION',[['AIR','Ce que tu respires'],['NOIR','Couleur du charbon'],['RADIO','Appareil pour écouter les ondes']]],
    ['RTEAIB',[['ART','Domaine de la peinture'],['TIRE','Le contraire de « pousse »'],['ABRI','Refuge contre la pluie']]],
    ['MSECOR',[['MER','Grande étendue d’eau salée'],['ROSE','Couleur entre blanc et rouge'],['SCORE','Résultat d’un match']]],
    ['EGALPS',[['PAS','Mouvement du pied pour marcher'],['PAGE','Feuille d’un livre'],['PLAGE','Bord de mer sablonneux']]],
    ['GELONI',[['ILE','Terre entourée d’eau'],['LION','Grand félin à crinière'],['LIGNE','Trait entre deux points']]]
  ],[
    ['STOARP',[['OSA','Hembra del oso'],['SAPO','Anfibio que croa'],['PASTO','Hierba que come el ganado']]],
    ['OTRACE',[['ARO','Objeto circular'],['ROCA','Piedra grande'],['ACTOR','Interpreta un personaje']]],
    ['RASACM',[['ASA','Parte por donde sujetas una taza'],['CASA','Lugar donde vives'],['MARCA','Nombre comercial de un producto']]],
    ['DESARO',[['DOS','Uno más uno'],['SEDA','Tejido hecho con capullos'],['ARDES','Verbo arder en segunda persona']]],
    ['ALIRHT',[['IRA','Enfado intenso'],['LIRA','Instrumento de cuerda antiguo'],['HILAR','Convertir fibras en hilo']]],
    ['PLECAR',[['PAR','Conjunto de dos'],['PERA','Fruta con forma de campana'],['PLACER','Sensación agradable']]],
    ['CRETOS',[['SER','Verbo en «yo soy»'],['SECO','Lo contrario de mojado'],['CORTE','Marca que deja una tijera']]],
    ['ATROSE',[['OSA','Hembra del oso'],['ROSA','Flor con espinas'],['ASTRO','Cuerpo celeste']]]
  ])||ptTrays;
  const messages={
    choose:t('Escolher jogo','Choose a game','Choisir un jeu','Elegir juego'),
    signal:t('Último sinal','Last signal','Dernier signal','Última señal'),
    pieces:t('Letras soltas','Loose letters','Lettres mêlées','Letras sueltas'),
    available:t('Letras disponíveis','Available letters','Lettres disponibles','Letras disponibles'),
    del:t('Apagar','Delete','Effacer','Borrar'),
    clear:t('Limpar','Clear','Vider','Limpiar'),
    skip:t('Passar','Skip','Passer','Saltar'),
    next:t('Continuar','Next','Continuer','Continuar'),
    words:t('Palavras','Words','Mots','Palabras'),
    level:t('Sinal','Signal','Signal','Señal'),
    group:t('Grupo','Group','Groupe','Grupo'),
    round:t('Ronda','Round','Manche','Ronda'),
    pts:t('pontos','points','points','puntos'),
    good:t('certa','correct','présente','correcta'),
    wrong:t('ausente','absent','absente','ausente'),
    win:t('Ligação restabelecida! Ganhaste 10 pontos.','Connection restored! You earned 10 points.','Connexion rétablie ! Tu gagnes 10 points.','¡Conexión restablecida! Has ganado 10 puntos.'),
    lost:t('Sinal perdido. A resposta era ','Signal lost. The answer was ','Signal perdu. La réponse était ','Señal perdida. La respuesta era '),
    pick:t('Escolhe uma letra. Cada erro custa uma barra de sinal.','Pick a letter. Each miss costs one bar of signal.','Choisis une lettre. Chaque erreur coûte une barre de signal.','Elige una letra. Cada error cuesta una barra de señal.'),
    letters:t('letras','letters','lettres','letras'),
    done:t('Grupo completo! Ganhaste 15 pontos.','Group complete! You earned 15 points.','Groupe terminé ! Tu gagnes 15 points.','¡Grupo completo! Has ganado 15 puntos.'),
    use:t('Combina letras para resolver as pistas. Podes reutilizá-las na palavra seguinte.','Combine the letters to solve the clues. You can reuse them for the next word.','Combine les lettres pour résoudre les indices. Tu peux les réutiliser au mot suivant.','Combina letras para resolver las pistas. Puedes reutilizarlas en la siguiente palabra.'),
    right:c=>t('A letra '+c+' faz parte da resposta.',c+' is in the answer.',c+' est dans la réponse.',c+' forma parte de la respuesta.'),
    miss:c=>t('Sem '+c+'. Perdeste uma barra de sinal.','No '+c+'. You lost one signal bar.','Pas de '+c+'. Tu perds une barre de signal.','Sin '+c+'. Pierdes una barra de señal.'),
    missing:c=>t(messages.missing(c),c+' is unavailable.',c+' est indisponible.',c+' no está disponible.'),
    repeat:t('Já encontraste essa palavra.','You already found that word.','Tu as déjà trouvé ce mot.','Ya has encontrado esa palabra.'),
    plus:t('Mais 5 pontos.','5 more points.','5 points de plus.','5 puntos más.'),
    order:t('Tenta outra ordem ou apaga uma letra.','Try another order or delete a letter.','Change l’ordre ou efface une lettre.','Prueba otro orden o borra una letra.'),
    solve:t('Forma uma das respostas das pistas.','Spell one of the answers to the clues.','Trouve une réponse aux indices.','Forma una de las respuestas a las pistas.')
  };

  const key = 'po95v7:jogos:'+lang;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const start = () => ({mode:0, stage:0, guesses:'', row:0, solved:[], letters:'', score:[0,0]});
  const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  function read() {
    try {
      const s = JSON.parse(sessionStorage.getItem(key));
      if ([0,1].includes(s.mode) && signals[s.stage] && trays[s.row] &&
          /^[A-Z]{0,26}$/.test(s.guesses) && /^[A-Z]{0,6}$/.test(s.letters) &&
          Array.isArray(s.solved) && s.solved.every(n => [0,1,2].includes(n)) &&
          Array.isArray(s.score) && s.score.length===2 && s.score.every(Number.isSafeInteger)) return s;
    } catch { /* sessionStorage can be disabled. */ }
    return start();
  }
  function makeButton(text,action) {
    const b = document.createElement('button');
    b.type='button';
    b.className='raised';
    b.textContent=text;
    b.onclick=action;
    return b;
  }
  function letterCells(word,guessed) {
    return [...word].map(c=>'<span>'+(guessed.includes(c) ? c : '_')+'</span>').join('');
  }
  instance.mount = function initArcade(owner) {
    if(!owner)return;
    if(owner.querySelector('.po-arcade')){
      if(window.PO95PickLexicon){window.PO95PickLexicon=false;owner.querySelector('.dict-tab').click()}
      return;
    }
    const s = read();
    const panel = document.createElement('div');
    panel.className='po-arcade';
    panel.innerHTML=`
      <div class="arc-switch" role="group" aria-label="${messages.choose}">
        <button type="button" class="raised">${messages.signal}</button>
        <button type="button" class="raised">${messages.pieces}</button>
        <button type="button" class="raised dict-tab">${t('Dicionário','Dictionary','Dictionnaire','Diccionario')}</button>
      </div>
      <div class="arc-scroll inset">
        <div class="arc-body">
          <div class="arc-head">
            <svg viewBox="0 0 42 36" shape-rendering="crispEdges" aria-hidden="true">
              <path fill="#030f33" d="M3 3h31v22H3zM0 26h37v8H0z"/>
              <path fill="#dadfe1" d="M4 4h29v19H4zM1 26h35v6H1z"/>
              <path fill="#fafce9" d="M4 4h29v1H5v18H4zM1 26h35v1H1z"/>
              <path fill="#31455c" d="M6 6h25v15H6zM3 28h17v2H3z"/>
              <path fill="#10222d" d="M7 7h23v13H7zM25 29h8v1h-8z"/>
              <path fill="#93ffb5" d="M12 10h2v3h-2zm11 0h2v3h-2zm-11 5h2v1h-2zm2 1h9v1h-9zm9-1h2v1h-2z"/>
              <path fill="#ffce55" d="M36 0h2v3h-2zm0 6h2v3h-2zm-3-3h3v3h-3zm5 0h3v3h-3z"/>
            </svg>
            <div class="arc-copy"><strong></strong><div class="arc-stats"></div></div>
            <div class="arc-meter" aria-hidden="true"></div>
          </div>
          <div class="arc-clue"></div>
          <div class="arc-word" aria-live="polite"></div>
          <div class="arc-pad" role="group" aria-label="${messages.available}"></div>
          <div class="arc-status" role="status"></div>
          <div class="arc-controls"></div>
        </div>
      </div>`;
    owner.append(panel);
    const $ = sel => panel.querySelector(sel);
    const tabs=[...panel.querySelectorAll('.arc-switch button')];
    const pad=$('.arc-pad'), word=$('.arc-word'), hint=$('.arc-clue'), status=$('.arc-status');
    const remove=makeButton(messages.del,erase), clear=makeButton(messages.clear,reset), next=makeButton(messages.skip,advance);
    $('.arc-controls').append(remove,clear,next);
    let buttons=[];
    function save(){
      try { sessionStorage.setItem(key,JSON.stringify(s)); } catch {}
    }
    function signal(){
      const answer=signals[s.stage][0];
      const misses=[...s.guesses].filter(c=>!answer.includes(c)).length;
      const win=[...answer].every(c=>s.guesses.includes(c));
      return {answer,left:6-misses,win,over:win||misses>=6};
    }
    function trayComplete(){return s.solved.length===trays[s.row][1].length}
    function draw(message=''){
      const game=signal(), targets=trays[s.row][1];
      const over=s.mode?trayComplete():game.over;
      const limit=s.mode?targets.length:6;
      const count=s.mode?s.solved.length:game.left;
      $('.arc-head strong').textContent=(s.mode?messages.words:messages.level)+' '+count+' / '+limit;
      $('.arc-stats').textContent=(s.mode?messages.group+' '+(s.row+1):messages.round+' '+(s.stage+1))+' · '+s.score[s.mode]+' '+messages.pts;
      $('.arc-meter').innerHTML=Array.from({length:limit},(_,n)=>'<i class="'+(n<count?'live':'')+'"></i>').join('');
      next.textContent=over?messages.next:messages.skip;
      remove.hidden=clear.hidden=!s.mode||over;
      remove.disabled=clear.disabled=!s.letters;
      if(s.mode===0){
        hint.textContent=signals[s.stage][1];
        word.innerHTML=letterCells(game.answer,over?alphabet:s.guesses);
        for(const b of buttons){
          const c=b.textContent, used=s.guesses.includes(c);
          const label=used?(game.answer.includes(c)?'certa':'ausente'):'';
          b.dataset.match=label;
          b.setAttribute('aria-label',c+(used?', '+(label==='certa'?messages.good:messages.wrong):''));
          b.setAttribute('aria-disabled',String(over||used));
        }
        status.textContent=over?(game.win?messages.win:messages.lost+game.answer+'.'):
          message||messages.pick;
      }else{
        hint.replaceChildren();
        targets.forEach(([answer,clue],i)=>{
          const row=document.createElement('div');
          const marker=document.createElement('strong');
          marker.textContent=s.solved.includes(i)?answer:answer.length+' '+messages.letters;
          row.append(marker,document.createTextNode(clue));
          if(s.solved.includes(i))row.className='arc-solved';
          hint.append(row);
        });
        word.textContent=s.letters||'·  ·  ·';
        let used=s.letters;
        buttons.forEach(b=>{
          const c=b.textContent,inUse=used.includes(c);
          b.setAttribute('aria-disabled',String(over||inUse));
          b.dataset.match=inUse?'usada':'';
          if(inUse)used=used.replace(c,'');
        });
        status.textContent=over?messages.done:message||messages.use;
      }
      save();
    }
    function board(){
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.mode)));
      panel.dataset.mode=String(s.mode);
      pad.replaceChildren();
      const letters=s.mode?trays[s.row][0]:alphabet;
      buttons=[...letters].map(c=>{
        const b=makeButton(c,()=>{if(b.getAttribute('aria-disabled')!=='true')pick(c)});
        pad.append(b);return b;
      });
      draw();
      $('.arc-scroll').scrollTop=0;
    }
    function pick(c){
      if(!s.mode){
        const game=signal();
        if(game.over||s.guesses.includes(c))return;
        s.guesses+=c;
        if(signal().win)s.score[0]+=10;
        draw(game.answer.includes(c)?messages.right(c):messages.miss(c));
      }else{
        if(trayComplete())return;
        const [bank,targets]=trays[s.row];
        let available=bank;
        for(const ch of s.letters)available=available.replace(ch,'');
        if(!available.includes(c)){draw(messages.missing(c));return}
        s.letters+=c;
        const match=targets.findIndex(t=>t[0]===s.letters);
        if(match>=0){
          const repeated=s.solved.includes(match);
          if(!repeated){s.solved.push(match);s.score[1]+=5}
          s.letters='';
          draw(repeated?messages.repeat:targets[match][0]+'! '+messages.plus);
        }else draw(s.letters.length===bank.length?messages.order:messages.solve);
      }
    }
    function erase(){if(s.mode&&s.letters){s.letters=s.letters.slice(0,-1);draw()}}
    function reset(){if(s.mode){s.letters='';draw()}}
    function advance(){
      if(s.mode){s.row=(s.row+1)%trays.length;s.solved=[];s.letters=''}
      else{s.stage=(s.stage+1)%signals.length;s.guesses=''}
      board();
    }
    const dictionary=document.createElement('div'),standard=$('.arc-body'),scroll=$('.arc-scroll');
    dictionary.className='arc-body dict-panel';
    dictionary.hidden=true;scroll.append(dictionary);
    let lexicon=null,loading=false,dictionaryKey=()=>{};
    function showLexicon(){
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===2)));
      panel.dataset.mode='2';standard.hidden=true;dictionary.hidden=false;scroll.scrollTop=0;
      if(loading||lexicon)return;
      loading=true;
      dictionary.textContent=t('A abrir o dicionário…','Opening the dictionary…','Ouverture du dictionnaire…','Abriendo el diccionario…');
      const script=document.createElement('script');
      script.src='lex-'+lang+'.js';
      script.onload=()=>{
        loading=false;
        const raw=window.PO95Lexicon;
        if(!raw){script.onerror();return}
        lexicon=new Map();
        for(const entry of raw.trim().split(/\s+/)){
          const token=clean(entry);
          if(!lexicon.has(token)||entry===token.toLowerCase())lexicon.set(token,entry);
        }
        window.PO95Lexicon='';dictionaryBoard();
      };
      script.onerror=()=>{
        loading=false;script.remove();
        dictionary.textContent=t('Volta a escolher o dicionário para tentar de novo.','Choose Dictionary again to retry.','Appuie à nouveau sur Dictionnaire.','Vuelve a elegir Diccionario para intentarlo de nuevo.');
      };
      document.head.append(script);
    }
    function dictionaryBoard(){
      const banks=['CAMPISTERO','SOLTARNEPI','CORRENTIAS','VIDROCASEL','MANOSTERIA','ROTACELINS','SALDENTIRO','REDINASTOL'];
      const tag=key+':dictionary';
      let state={bank:0,word:'',found:[]};
      function legal(word){
        let bank=banks[state.bank];
        for(const char of word){
          if(!bank.includes(char))return false;
          bank=bank.replace(char,'');
        }
        return true;
      }
      try{
        const prev=JSON.parse(sessionStorage.getItem(tag));
        if(Number.isInteger(prev.bank)&&banks[prev.bank]&&Array.isArray(prev.found)&&prev.found.length<=5){
          state.bank=prev.bank;
          if(prev.found.every(w=>lexicon.has(w)&&legal(w)))state.found=prev.found;
          if(typeof prev.word==='string'&&prev.word.length<=7&&legal(prev.word))state.word=prev.word;
        }
      }catch{}
      const title=t('Cinco palavras','Five words','Cinq mots','Cinco palabras');
      const rules=t('Forma cinco palavras de 3 a 7 letras. Usa cada peça uma vez por palavra e escreve sem acentos.','Make five words of 3 to 7 letters. Use each tile once per word. Accents are optional.','Trouve cinq mots de 3 à 7 lettres. Chaque tuile sert une fois par mot. Les accents sont facultatifs.','Forma cinco palabras de 3 a 7 letras. Usa cada ficha una vez por palabra y escribe sin tildes.');
      const invalid=t('Esta palavra não consta da lista local. Tenta outra.','That word is not in this local list. Try another.','Ce mot ne figure pas dans la liste locale. Essaie un autre mot.','La palabra no figura en esta lista local. Prueba otra.');
      const success=t('Conseguiste as cinco!','You found all five!','Les cinq mots sont trouvés !','¡Has encontrado las cinco!');
      const local=t('Palavras-base Hunspell de 3 a 7 letras. Podem faltar formas flexionadas.','Hunspell headwords of 3 to 7 letters. Some inflected forms are missing.','Entrées Hunspell de 3 à 7 lettres. Certaines formes fléchies manquent.','Entradas Hunspell de 3 a 7 letras. Pueden faltar algunas formas flexionadas.');
      dictionary.innerHTML='<div class="arc-head"><div class="arc-copy"><strong></strong><div class="arc-stats"></div></div></div><div class="arc-clue"></div><div class="arc-word" aria-live="polite"></div><div class="arc-pad" role="group"></div><div class="arc-controls"></div><div class="arc-status" role="status"></div><div class="dict-found"></div><small></small>';
      const find=q=>dictionary.querySelector(q);
      find('strong').textContent=title;
      find('.arc-clue').textContent=rules;
      find('small').textContent=local;
      const pad=find('.arc-pad');
      pad.setAttribute('aria-label',messages.available);
      function add(c){
        if(state.found.length>=5||state.word.length>=7)return;
        if(!legal(state.word+c)){paint(messages.missing(c));return}
        state.word+=c;paint();
      }
      function eraseLetter(){state.word=state.word.slice(0,-1);paint()}
      function submit(){
        const w=state.word;
        if(state.found.length>=5)return;
        if(w.length<3){paint(t('Usa pelo menos três letras.','Use at least three letters.','Utilise au moins trois lettres.','Usa al menos tres letras.'));return}
        if(!lexicon.has(w)){paint(invalid);return}
        if(state.found.includes(w)){paint(messages.repeat);return}
        state.found.push(w);state.word='';paint();
      }
      const ok=makeButton(t('Validar','Enter','Valider','Validar'),submit);
      const del=makeButton('⌫',eraseLetter);del.setAttribute('aria-label',messages.del);
      const clear=makeButton(messages.clear,()=>{state.word='';paint()});
      const next=makeButton(messages.skip,()=>{state={bank:(state.bank+1)%banks.length,word:'',found:[]};build()});
      find('.arc-controls').append(ok,del,clear,next);
      function paint(note=''){
        const done=state.found.length===5;
        find('.arc-word').textContent=state.word||'·  ·  ·';
        find('.arc-status').textContent=done?success:note;
        find('.arc-stats').textContent=messages.round+' '+(state.bank+1)+' · '+state.found.length+' / 5';
        find('.dict-found').textContent=state.found.map(w=>lexicon.get(w)).join('  ·  ')||'—';
        next.textContent=done?messages.next:messages.skip;
        del.disabled=clear.disabled=!state.word;
        ok.disabled=done;
        let used=state.word;
        for(const b of pad.children){
          const c=b.textContent,hit=used.includes(c);
          if(hit)used=used.replace(c,'');
          b.setAttribute('aria-disabled',String(hit||done||state.word.length>=7));
          b.dataset.match=hit?'usada':'';
        }
        try{sessionStorage.setItem(tag,JSON.stringify(state))}catch{}
      }
      function build(){
        pad.replaceChildren();
        for(const c of banks[state.bank]){
          const b=makeButton(c,()=>{if(b.getAttribute('aria-disabled')!=='true')add(c)});
          pad.append(b);
        }
        paint();
      }
      dictionaryKey=e=>{
        if(e.key==='Backspace'){e.preventDefault();eraseLetter();return}
        if(e.key==='Enter'&&(!e.target.matches('button')||pad.contains(e.target)||e.target===ok||state.word)){e.preventDefault();submit();return}
        const c=clean(e.key);
        if(/^[A-Z]$/.test(c)){e.preventDefault();if(!e.repeat)add(c)}
      };
      build();
    }
    tabs.forEach((tab,i)=>{tab.onclick=()=>{
      if(i===2){showLexicon();return}
      standard.hidden=false;dictionary.hidden=true;s.mode=i;board();
    }});

    instance.keys=e=>{
      if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
      if(panel.dataset.mode==='2'){dictionaryKey(e);return}
      if(e.key==='Backspace'&&s.mode){e.preventDefault();erase();return}
      const c=clean(e.key);
      if(/^[A-Z]$/.test(c)){e.preventDefault();if(!e.repeat)pick(c)}
    };
    if(window.PO95PickLexicon){window.PO95PickLexicon=false;showLexicon()}
    else board();
  };
  return instance;
  }
})();
