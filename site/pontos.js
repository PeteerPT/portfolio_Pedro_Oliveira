/* PO95 · Explore the objects on the desk. No network or audio required. */
(()=>{
'use strict';
const q=s=>document.querySelector(s),room=q('#room'),nav=q('#spots');
if(!room||!nav)return;
let lang=document.documentElement.lang.slice(0,2);
const tr=(a,b,c,d)=>({pt:a,en:b,fr:c,es:d})[lang]||a;
const read=key=>{try{return JSON.parse(sessionStorage.getItem('po95v7:'+key))}catch{return null}};
const save=(key,value)=>{try{sessionStorage.setItem('po95v7:'+key,JSON.stringify(value))}catch{}};
const lamp=q('#spot-lamp'),books=q('#spot-books'),coffee=q('#spot-coffee');
const label=(el,s)=>{el.setAttribute('aria-label',s);el.querySelector('span').textContent=s};
const cupTitle=()=>tr('Pausa para café','Coffee break','Pause café','Pausa para el café');
label(books,tr('Abrir o caderno','Open notebook','Ouvrir le carnet','Abrir el cuaderno'));
label(coffee,cupTitle());
function setLamp(on,changed=false){
 room.classList.toggle('lamp-off',!on);
 lamp.setAttribute('aria-pressed',String(on));
 label(lamp,on?tr('Apagar a luz','Turn light off','Éteindre la lampe','Apagar la luz'):tr('Acender a luz','Turn light on','Allumer la lampe','Encender la luz'));
 save('lamp',on);
 if(changed)window.dispatchEvent(new Event('po-lamp'))
}
const savedLamp=read('lamp');
setLamp(savedLamp!==false,savedLamp===false);
lamp.onclick=()=>setLamp(room.classList.contains('lamp-off'),true);
const journal=document.createElement('dialog'),pause=document.createElement('dialog');
journal.id='journal';pause.id='cafe';
for(const el of [journal,pause]){document.body.appendChild(el);el.className='room-card'}
const closeTitle=()=>tr('Fechar','Close','Fermer','Cerrar');
const exit='<button type="button" class="leaf-close" aria-label="'+closeTitle()+'">×</button>';
let opener=null,over=false;
function held(){window.poScene?.hold?.(journal.open||pause.open||over||(nav.contains(document.activeElement)&&document.activeElement.matches(":focus-visible")))}
nav.onfocusin=held;nav.onfocusout=()=>requestAnimationFrame(held);
for(const button of [lamp,books,coffee]){
 button.onpointerenter=e=>{if(e.pointerType==='mouse'){over=true;held()}};
 button.onpointerleave=()=>{over=false;held()}
}
function openCard(el,button){
 if(el.open||room.hidden||room.classList.contains('starting'))return;
 opener=button;window.POAudio?.close?.(false);
 if(el.showModal)el.showModal();else el.setAttribute('open','');
 held()
}
function closeCard(el){
 if(el.close)el.close();
 else{el.removeAttribute('open');el.dispatchEvent(new Event('close'))}
}
for(const el of [journal,pause]){
 el.addEventListener('close',()=>{if(!room.hidden)opener?.focus({preventScroll:true});opener=null;over=false;held()});
 el.addEventListener('click',e=>{
  if(e.target.closest('.leaf-close')){closeCard(el);return}
  if(e.target!==el)return;
  const r=el.getBoundingClientRect();
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)closeCard(el)
 });
 el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();closeCard(el)}})
}
new MutationObserver(()=>{if(room.hidden||room.classList.contains('starting')){for(const el of [journal,pause])if(el.open)closeCard(el);over=false;window.poScene?.hold?.(false)}}).observe(room,{attributes:true,attributeFilter:['hidden','class']});
// Printed two-colour diagrams for the left leaf of the notebook.
const plates=[
 '<path fill="#edc578" d="M56 126h22v12H56zM38 138h58v6H38z"/><rect x="22" y="12" width="116" height="96" rx="6" fill="#edc578"/><rect x="33" y="22" width="94" height="66" rx="5" fill="#17403d"/><path d="M47 36l7 6-7 6m14 0h17m-31 13h35m6 0h16" stroke="#fff1bc" stroke-width="4"/><path d="M108 98h8"/><path fill="#e9b564" d="M19 108h122v19H19z"/><path d="M30 117h35m40 0h18"/>',
 '<rect x="30" y="14" width="101" height="123" rx="8" fill="#edc578"/><circle cx="80" cy="68" r="37" fill="#fbf4d8"/><circle cx="80" cy="68" r="9" fill="#24534c"/><path fill="#efa858" d="M116 95L81 72l23 32z"/><path d="M44 120h52m13 0h8M42 25h5m66 0h5"/>',
 '<path fill="#edc578" d="M26 23h106v105H26z"/><path fill="#fbf4d8" d="M44 41h70v69H44z"/><path d="M13 44h13m-13 20h13m-13 20h13m-13 20h13m106-60h13m-13 20h13m-13 20h13m-13 20h13M49 10v13m20-13v13m20-13v13m20-13v13M49 128v13m20-13v13m20-13v13m20-13v13M109 75H96l-7-17-13 35-8-27-6 9H49" />',
 '<path fill="#edc578" d="M16 40h45v82H16zM99 40h45v82H99z"/><path fill="#fbf4d8" d="M24 13h29v27H24zM107 13h29v27h-29z"/><path d="M33 22v8m11-8v8m72-8v8m11-8v8M67 70h25l-8-8m8 25H67l8 8M28 105h21m62 0h21" />'
];
// Illustrated, device-local pocket guide. No system settings are read or changed.
const icons={
 network:'<path d="M80 68v24M36 110V92h88v18"/><rect x="34" y="13" width="92" height="58" rx="6" fill="#edc578"/><path d="M43 22h74v38H43z" fill="#17403d"/><path stroke="#fdf1bf" d="M53 33h12m5 0h9m6 0h20M53 45h39"/><path d="M12 108h48v28H12zM100 108h48v28h-48z" fill="#edc578"/><path d="M21 122h7m6 0h7m68 0h7m6 0h7"/>',
 terminal:plates[0],
 keys:'<rect x="8" y="41" width="144" height="82" rx="7" fill="#edc578"/><path stroke-width="10" stroke-dasharray="13 5" d="M19 58h124M19 80h124"/><path d="M47 98h68v13H47z" fill="#fff5dc"/><path d="M20 104h14m91 0h15"/>',
 cut:'<path d="M20 20h121v85H20z" fill="#edc578"/><path d="M21 37h119M30 28h3m8 0h3"/><path d="M49 55h71v68H49z" fill="#fff3cd" stroke-dasharray="6 4"/><path d="M65 70v38h37M79 62v14h28v21"/><path d="M113 101l-3 40 14-9 10 16 9-5-10-17 14-1z" fill="#d18448"/>',
 screens:'<rect x="8" y="39" width="68" height="60" rx="3" fill="#edc578"/><rect x="83" y="39" width="69" height="60" rx="3" fill="#edc578"/><path d="M42 100v20m-20 1h40m56-21v20m-20 1h40M36 69h87m-14-14 15 14-15 14"/>',
 print:'<path fill="#fff7df" d="M42 55V13h76v42"/><rect x="16" y="47" width="128" height="66" rx="9" fill="#edc578"/><path d="M28 66h11m7 0h6M34 88h92"/><path d="M42 88h76v56H42z" fill="#fff7df"/><path d="M55 103h52m-52 12h52m-52 12h32"/>',
 lock:'<path d="M51 67V43a29 29 0 0 1 58 0v24" stroke-width="12"/><rect fill="#edc578" x="30" y="57" width="100" height="80" rx="9"/><circle fill="#204840" cx="80" cy="90" r="8"/><path stroke-width="8" d="M80 96v17"/>',
 storage:plates[1]
};
const subjects=['network','terminal','keys','cut','screens','print','lock','storage'];
const help=[
 'windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows',
 'https://learn.microsoft.com/pt-pt/windows-server/administration/windows-commands/ipconfig',
 'accessibility/windows/keyboard-shortcuts-in-windows',
 'office/copy-the-window-or-screen-contents',
 'windows/hardware/display-graphics/how-to-use-multiple-monitors-in-windows',
 'windows/hardware/printer/fix-print-job-stuck-in-queue-errors-in-windows',
 'accessibility/windows/keyboard-shortcuts-in-windows',
 'accessibility/windows/keyboard-shortcuts-in-windows'
];
const guideLines=()=>tr([
 ['Rede','Como definir um IP fixo','Um IP fixo mantém o mesmo endereço na rede. Pede primeiro um endereço reservado para o teu PC e anota as definições atuais.',[
 'Abre Definições › Rede e Internet. Escolhe a ligação Wi-Fi ou Ethernet em uso.',
 'Em Atribuição de IP, escolhe Editar › Manual e ativa IPv4.',
 'Indica o IP, a máscara de sub-rede, o gateway e o DNS fornecidos para essa rede. Carrega em Guardar.'
 ],'Se antes usavas Automático (DHCP), volta a essa opção para desfazer a alteração.'],
 ['Rede','Qual é o meu IP?','O PC pode ter um endereço na rede de casa e outro na rede do trabalho. Para ver o atual no Windows, bastam três passos.',[
 'Prime Win + R, escreve cmd e carrega em Enter.',
 'Escreve ipconfig e carrega em Enter.',
 'Procura Endereço IPv4 na ligação Wi-Fi ou Ethernet que estás a usar.'
 ],'O gateway predefinido costuma ser o endereço do router. O IP local pode ser diferente do IP público.'],
 ['Teclado','Apaguei uma frase. E agora?','Antes de começares a escrever tudo outra vez, experimenta desfazer a última ação.',[
 'No editor onde estavas a escrever, prime Ctrl + Z uma vez.',
 'Se desfizeste demais, experimenta Ctrl + Y para refazer.',
 'Quando o texto estiver certo, usa Ctrl + S para guardar, se a aplicação aceitar esse atalho.'
 ],'Os atalhos dependem da aplicação. No Bloco de Notas do Windows, experimenta primeiro numa frase de teste.'],
 ['Capturas','Fotografar só uma parte do ecrã','Se queres mostrar um erro, basta recortar a mensagem. Podes deixar o resto da janela de fora.',[
 'Prime Win + Shift + S e escolhe o recorte retangular.',
 'Arrasta sobre a área que queres capturar.',
 'Abre a conversa ou o documento e prime Ctrl + V para colar.'
 ],'Antes de partilhares, confirma que o recorte não mostra nomes, mensagens ou dados privados.'],
 ['Ecrãs','Dois ecrãs, duas tarefas','O projetor mostra o mesmo que o portátil? É o modo de apresentação que decide.',[
 'Liga o segundo ecrã e prime Win + P.',
 'Escolhe Duplicar para mostrar a mesma coisa nos dois.',
 'Escolhe Expandir para arrastar uma janela de um ecrã para o outro.'
 ],'Ao apresentar, usa Expandir para deixar as notas no portátil e os diapositivos no projetor.'],
 ['Impressão','Porque saíram cinco cópias?','Cada clique em Imprimir pode enviar outro trabalho. Se não sair nada, espreita a fila antes de tentares novamente.',[
 'Abre Definições › Bluetooth e dispositivos › Impressoras e scanners.',
 'Escolhe a impressora e abre a fila de impressão.',
 'Nos teus trabalhos repetidos, clica com o botão direito e escolhe Cancelar.'
 ],'Numa impressora partilhada, confirma quem enviou cada documento. Um trabalho já em impressão pode ainda sair.'],
 ['Atalhos','Vou só buscar um café','Podes deixar os programas abertos sem deixar a sessão acessível.',[
 'Antes de te afastares, prime Win + L.',
 'O Windows bloqueia a sessão e mostra o ecrã de bloqueio.',
 'Quando voltares, inicia sessão para continuar no mesmo ponto.'
 ],'Bloquear não guarda o documento. Guarda o trabalho antes de te afastares.'],
 ['Ficheiros','Onde ficou a transferência?','Um ficheiro descarregado pode ter um nome pouco óbvio. Começa pela pasta onde o navegador o guardou.',[
 'Prime Win + E para abrir o Explorador de Ficheiros.',
 'Abre Transferências e ordena pela data de modificação, da mais recente para a mais antiga.',
 'Se não estiver lá, consulta a lista de transferências do navegador e abre a localização do ficheiro.'
 ],'No Explorador podes escrever parte do nome na caixa de pesquisa para reduzir a lista.']
],[
 ['Network','Set a fixed IP address','A fixed address stays the same on that network. First get an address reserved for your PC and note your current settings.',[
 'Open Settings › Network & internet. Select your active Wi-Fi or Ethernet connection.',
 'Under IP assignment, select Edit › Manual and enable IPv4.',
 'Enter the address, subnet mask, gateway and DNS supplied for that network. Select Save.'
 ],'If you were using Automatic (DHCP), select it again to undo the change.'],
 ['Network','What is my IP address?','Your computer may have different addresses at home and at work. Here is how to check the current one.',[
 'Press Win + R, type cmd and press Enter.',
 'Type ipconfig and press Enter.',
 'Find IPv4 Address under the Wi-Fi or Ethernet connection you are using.'
 ],'The default gateway is often your router. Your local IP can differ from your public IP.'],
 ['Keyboard','I deleted a sentence!','Before you type it all again, try undoing your last edit.',[
 'In the editor you were using, press Ctrl + Z once.',
 'Went too far? Try Ctrl + Y to redo.',
 'Once the text looks right, save with Ctrl + S if the app supports it.'
 ],'Shortcuts depend on the app. Try a practice sentence in Windows Notepad first.'],
 ['Screenshots','Capture just one detail','You only need the error message. Leave the rest of the window out.',[
 'Press Win + Shift + S and select a rectangular snip.',
 'Drag across the area you need.',
 'Open your chat or document and press Ctrl + V to paste.'
 ],'Before sharing, check the selection for names, messages and private information.'],
 ['Displays','Two screens, two tasks','Does your projector show the same image as your laptop? The projection mode controls that.',[
 'Connect the second screen and press Win + P.',
 'Select Duplicate to mirror your screen.',
 'Select Extend to drag a window from one screen to the other.'
 ],'When presenting, try Extend to keep your notes on your laptop and slides on the projector.'],
 ['Printing','Why did five copies print?','Every click on Print can queue another job. If the printer is quiet, check the queue before clicking again.',[
 'Open Settings › Bluetooth & devices › Printers & scanners.',
 'Select the printer and open the print queue.',
 'Right-click your duplicate jobs and select Cancel.'
 ],'Check the owner of each job on a shared printer. Pages already printing may still come out.'],
 ['Shortcuts','Time for a coffee','Leave your apps open while keeping your session private.',[
 'Press Win + L before you walk away.',
 'Windows locks your session and shows the lock screen.',
 'Sign in again when you return to pick up where you left off.'
 ],'Locking your computer does not save documents. Save your work before stepping away.'],
 ['Files','Where did my download go?','A downloaded file might have an unfamiliar name. Start in the folder where the browser saved it.',[
 'Press Win + E to open File Explorer.',
 'Open Downloads and sort by date modified, newest first.',
 'If it is missing, check your browser’s downloads and open the file location.'
 ],'Try typing part of the name in the File Explorer search box to narrow the results.']
],[
 ['Réseau','Définir une adresse IP fixe','Une adresse fixe reste la même sur ce réseau. Demandez une adresse réservée à votre PC et notez les paramètres actuels.',[
 'Ouvrez Paramètres › Réseau et Internet. Choisissez la connexion Wi-Fi ou Ethernet active.',
 'Dans Attribution d’adresse IP, choisissez Modifier › Manuel et activez IPv4.',
 'Saisissez l’adresse, le masque de sous-réseau, la passerelle et le DNS fournis pour ce réseau. Enregistrez.'
 ],'Si vous utilisiez Automatique (DHCP), sélectionnez à nouveau cette option pour annuler.'],
 ['Réseau','Quelle est mon adresse IP ?','Votre PC peut avoir une adresse différente à la maison et au travail.',[
 'Appuyez sur Win + R, tapez cmd et appuyez sur Entrée.',
 'Tapez ipconfig puis appuyez sur Entrée.',
 'Cherchez Adresse IPv4 dans la connexion Wi-Fi ou Ethernet active.'
 ],'La passerelle par défaut est souvent le routeur. Votre IP locale peut différer de votre IP publique.'],
 ['Clavier','Une phrase effacée par erreur ?','Avant de tout retaper, essayez d’annuler la dernière modification.',[
 'Dans votre éditeur, appuyez une fois sur Ctrl + Z.',
 'Vous êtes allé trop loin ? Essayez Ctrl + Y pour rétablir.',
 'Quand le texte vous convient, utilisez Ctrl + S pour enregistrer si le logiciel le permet.'
 ],'Les raccourcis varient selon le logiciel. Faites un essai dans le Bloc-notes de Windows.'],
 ['Capture','Capturer un détail','Pour montrer un message d’erreur, vous pouvez exclure le reste de la fenêtre.',[
 'Appuyez sur Win + Maj + S et choisissez la capture rectangulaire.',
 'Faites glisser le pointeur sur la zone à capturer.',
 'Dans votre conversation ou document, appuyez sur Ctrl + V pour coller.'
 ],'Avant le partage, vérifiez que la capture ne révèle aucun nom, message ou renseignement privé.'],
 ['Écrans','Deux écrans, deux tâches','Le vidéoprojecteur reproduit votre écran ? Cela dépend du mode de projection.',[
 'Branchez le second écran et appuyez sur Win + P.',
 'Choisissez Dupliquer pour afficher la même image sur les deux écrans.',
 'Choisissez Étendre pour faire passer une fenêtre d’un écran à l’autre.'
 ],'Le mode Étendre permet de garder vos notes sur le PC pendant la projection des diapositives.'],
 ['Impression','Pourquoi cinq exemplaires ?','Chaque clic sur Imprimer peut ajouter un travail. Vérifiez la file avant de réessayer.',[
 'Ouvrez Paramètres › Bluetooth et appareils › Imprimantes et scanners.',
 'Sélectionnez l’imprimante et ouvrez la file d’attente.',
 'Faites un clic droit sur vos impressions en double et choisissez Annuler.'
 ],'Vérifiez le propriétaire des travaux sur une imprimante partagée. Certaines pages peuvent déjà être en cours d’impression.'],
 ['Raccourcis','Une pause café','Vous pouvez garder vos programmes ouverts tout en protégeant votre session.',[
 'Appuyez sur Win + L avant de partir.',
 'Windows verrouille votre session et affiche l’écran de verrouillage.',
 'À votre retour, reconnectez-vous pour reprendre votre travail.'
 ],'Le verrouillage n’enregistre pas vos documents. Enregistrez votre travail avant de partir.'],
 ['Fichiers','Où est mon téléchargement ?','Le fichier peut porter un nom inattendu. Vérifiez le dossier utilisé par le navigateur.',[
 'Appuyez sur Win + E pour ouvrir l’Explorateur de fichiers.',
 'Ouvrez Téléchargements et triez les fichiers par date de modification, du plus récent au plus ancien.',
 'Sinon, ouvrez la liste des téléchargements du navigateur, puis le dossier du fichier.'
 ],'Dans l’Explorateur, saisissez une partie du nom dans le champ de recherche.']
],[
 ['Red','Configurar una IP fija','Una dirección fija se mantiene en esa red. Pide una dirección reservada para tu equipo y anota los ajustes actuales.',[
 'Abre Configuración › Red e Internet. Elige la conexión Wi-Fi o Ethernet que utilizas.',
 'En Asignación de IP, elige Editar › Manual y activa IPv4.',
 'Escribe la IP, la máscara de subred, la puerta de enlace y el DNS facilitados para esa red. Pulsa Guardar.'
 ],'Si antes usabas Automático (DHCP), vuelve a elegir esa opción para deshacer el cambio.'],
 ['Red','¿Cuál es mi IP?','Tu ordenador puede tener direcciones distintas en casa y en el trabajo.',[
 'Pulsa Win + R, escribe cmd y pulsa Intro.',
 'Escribe ipconfig y pulsa Intro.',
 'Busca Dirección IPv4 en la conexión Wi-Fi o Ethernet que estés usando.'
 ],'La puerta de enlace predeterminada suele ser el router. La IP local puede ser distinta de la pública.'],
 ['Teclado','¡He borrado una frase!','Antes de escribirla otra vez, prueba a deshacer el último cambio.',[
 'En el editor, pulsa Ctrl + Z una vez.',
 '¿Has ido demasiado lejos? Prueba Ctrl + Y para rehacer.',
 'Cuando esté bien, usa Ctrl + S para guardar si la aplicación admite ese atajo.'
 ],'Los atajos dependen de la aplicación. Prueba primero con una frase en el Bloc de notas de Windows.'],
 ['Capturas','Capturar solo un detalle','Para mostrar un error basta con recortar el mensaje y dejar fuera el resto de la ventana.',[
 'Pulsa Win + Mayús + S y elige el recorte rectangular.',
 'Arrastra el puntero por el área que necesitas.',
 'Abre el chat o el documento y pulsa Ctrl + V para pegar.'
 ],'Antes de compartir, comprueba que la captura no muestre nombres, mensajes ni datos privados.'],
 ['Pantallas','Dos pantallas, dos tareas','¿El proyector muestra lo mismo que el portátil? Depende del modo de proyección.',[
 'Conecta la segunda pantalla y pulsa Win + P.',
 'Elige Duplicar para mostrar lo mismo en las dos.',
 'Elige Extender para mover una ventana de una pantalla a otra.'
 ],'Al presentar, usa Extender para dejar las notas en el portátil y las diapositivas en el proyector.'],
 ['Impresión','¿Por qué salieron cinco copias?','Cada clic en Imprimir puede añadir otro trabajo. Si no sale nada, revisa la cola antes de volver a intentarlo.',[
 'Abre Configuración › Bluetooth y dispositivos › Impresoras y escáneres.',
 'Elige la impresora y abre la cola de impresión.',
 'Haz clic con el botón derecho en tus trabajos repetidos y selecciona Cancelar.'
 ],'En una impresora compartida, comprueba quién envió cada documento. Puede que alguna página ya se esté imprimiendo.'],
 ['Atajos','Voy a por un café','Puedes dejar los programas abiertos sin dejar tu sesión accesible.',[
 'Pulsa Win + L antes de levantarte.',
 'Windows bloquea tu sesión y muestra la pantalla de bloqueo.',
 'Cuando vuelvas, inicia sesión y continúa donde lo dejaste.'
 ],'Bloquear el ordenador no guarda los documentos. Guarda tu trabajo antes de irte.'],
 ['Archivos','¿Dónde está la descarga?','Un archivo puede tener un nombre inesperado. Empieza por la carpeta donde lo guardó el navegador.',[
 'Pulsa Win + E para abrir el Explorador de archivos.',
 'Abre Descargas y ordena por fecha de modificación, de la más reciente a la más antigua.',
 'Si no aparece, consulta las descargas del navegador y abre la ubicación del archivo.'
 ],'Escribe parte del nombre en el cuadro de búsqueda del Explorador para acotar la lista.']
]);
let lines=guideLines();
const bookName=()=>tr('Informática do dia a dia','Everyday computing','Informatique au quotidien','Informática cotidiana');
const guide=()=>tr('Escolher dica','Choose a tip','Choisir une astuce','Elegir un consejo');
const sourceText=()=>tr('Guia da Microsoft','Microsoft guide','Guide Microsoft','Guía de Microsoft');
journal.setAttribute('aria-label',bookName());
journal.innerHTML=exit+'<div class="leaves"><div class="plate"><div>'+bookName()+'</div><div class="engraving"></div><small>Pedro Oliveira</small></div><div class="leaf"><select id="guide-index" aria-label="'+guide()+'"></select><article tabindex="0" aria-labelledby="guide-title" aria-live="polite" aria-atomic="true"></article><div class="turns"><button id="leaf-back" type="button">←</button><output></output><button type="button" id="leaf-next">→</button></div></div></div>';
const back=q('#leaf-back'),next=q('#leaf-next'),paper=q('#journal article'),index=q('#guide-index');
lines.forEach((v,n)=>index.add(new Option(String(n+1).padStart(2,'0')+'   '+v[1],String(n))));
back.setAttribute('aria-label',tr('Página anterior','Previous page','Page précédente','Página anterior'));
next.setAttribute('aria-label',tr('Página seguinte','Next page','Page suivante','Página siguiente'));
let page=Math.max(0,Math.min(lines.length-1,Math.floor(Number(read('guide'))||0)));
function leaf(n,translate=false){
 page=(n+lines.length)%lines.length;save('guide',page);index.value=String(page);
 q('#journal .engraving').innerHTML='<svg viewBox="0 0 160 160" fill="none" stroke="#204840" stroke-width="4" stroke-linejoin="round" aria-hidden="true">'+icons[subjects[page]]+'</svg>';
 const [topic,title,intro,steps,tip]=lines[page];
 const marks=s=>s.replace(/(Win \+ (?:Shift \+ |Maj \+ |Mayús \+ )?[A-Z]|Ctrl \+ [A-Z]|ipconfig|cmd|Enter|Entrée|Intro)/g,'<kbd>$1</kbd>');
 const slug=help[page];
 const locale=tr('pt-pt','en-us','fr-fr','es-es');
 const helpURL=slug.startsWith('https:')?slug.replace('/pt-pt/','/'+locale+'/'):'https://support.microsoft.com/'+locale+'/'+slug;
 paper.innerHTML='<small>Windows 11 · '+topic+'</small><h2 id="guide-title">'+title+'</h2><p>'+intro+'</p><ol>'+steps.map(text=>'<li>'+marks(text)+'</li>').join('')+'</ol><aside>'+tip+'</aside><a class="guide-source" target="_blank" rel="noopener noreferrer" href="'+helpURL+'">'+sourceText()+'</a>';
 paper.setAttribute('lang',lang);q('#journal output').textContent=String(page+1).padStart(2,'0')+' / '+String(lines.length).padStart(2,'0');
 if(translate)return;
 paper.scrollTop=0;journal.scrollTop=0;
 if(journal.open&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('still')&&q('#pause')?.getAttribute('aria-pressed')!=='true')paper.animate?.([{opacity:.42,transform:'translateX(6px)'},{opacity:1,transform:'translateX(0)'}],{duration:225})
}
index.onchange=()=>leaf(+index.value);
books.onclick=()=>{leaf(page);openCard(journal,books)};
back.onclick=()=>leaf(page-1);next.onclick=()=>leaf(page+1);
journal.addEventListener('keydown',e=>{
 if(e.target===index)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();leaf(page+(e.key==='ArrowRight'?1:-1))}
});
let finger;
paper.ontouchstart=e=>{finger=e.touches.length===1?e.touches[0]:null};
paper.ontouchcancel=()=>{finger=null};
paper.ontouchend=e=>{
 if(!finger)return;const x=e.changedTouches[0].clientX-finger.clientX,y=e.changedTouches[0].clientY-finger.clientY;
 if(Math.abs(x)>62&&Math.abs(y)<38)leaf(page+(x<0?1:-1));finger=null
};
// A session-only timer, driven by its deadline even when a hidden tab sleeps.
pause.setAttribute('aria-labelledby','cup-title');
const timerLabel=()=>tr('TEMPORIZADOR','TIMER','MINUTEUR','TEMPORIZADOR');
const resetLabel=()=>tr('Repor','Reset','Réinitialiser','Reiniciar');
const musicLabel=()=>tr('Escolher música lo-fi','Choose lo-fi music','Choisir du lo-fi','Elegir música lo-fi');
pause.innerHTML=exit+'<div class="cup-label">PO95  /  '+timerLabel()+'</div><h2 id="cup-title">'+cupTitle()+'</h2><div class="cup-options"><button data-minutes="5">5 min</button><button data-minutes="15">15 min</button><button data-minutes="25">25 min</button></div><div role="timer" id="cup-clock">05:00</div><p role="status" id="cup-note"></p><div class="cup-options"><button id="cup-go"></button><button id="cup-reset">'+resetLabel()+'</button></div><button id="cup-songs">♫ '+musicLabel()+'</button>';
const go=q('#cup-go'),note=q('#cup-note'),clock=q('#cup-clock');
let tick=0,minutes=5,seconds=300,until=0;
const stored=read('timer');
if(stored&&[5,15,25].includes(stored.minutes)){minutes=stored.minutes;seconds=stored.seconds;until=stored.until}
const remember=()=>save('timer',{minutes,seconds,until});
function timer(){
 clearTimeout(tick);
 if(until){
   seconds=Math.max(0,Math.ceil((until-Date.now())/1000));
   if(!seconds){until=0;remember()}
 }
 const value=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 if(clock.textContent!==value)clock.textContent=value;
 go.textContent=until?tr('Pausa','Pause','Pause','Pausa'):seconds&&seconds<minutes*60?tr('Continuar','Resume','Reprendre','Continuar'):tr('Começar','Start','Démarrer','Empezar');
 const done=tr('Pausa terminada','Break over','Pause terminée','Fin de la pausa');
 const message=!seconds?done:tr('Um intervalo longe do ecrã.','Take a screen break.','Une pause loin de l’écran.','Una pausa lejos de la pantalla.');
 if(note.textContent!==message)note.textContent=message;
 coffee.classList.toggle('ticking',!!until||seconds===0);
 label(coffee,until?cupTitle()+' · '+value:seconds?cupTitle():done);
 for(const b of pause.querySelectorAll('[data-minutes]'))b.setAttribute('aria-pressed',String(+b.dataset.minutes===minutes));
 if(until&&!document.hidden&&!room.hidden)tick=setTimeout(timer,1000)
}
coffee.onclick=()=>{timer();openCard(pause,coffee)};
go.onclick=()=>{
 if(!seconds)seconds=minutes*60;
 if(until){seconds=Math.max(0,Math.ceil((until-Date.now())/1000));until=0}
 else until=Date.now()+seconds*1000;
 remember();timer()
};
q('#cup-reset').onclick=()=>{until=0;seconds=minutes*60;remember();timer()};
for(const b of pause.querySelectorAll('[data-minutes]'))b.onclick=()=>{minutes=+b.dataset.minutes;q('#cup-reset').click()};
q('#cup-songs').onclick=()=>{closeCard(pause);q('#room .audio').click()};
document.addEventListener('visibilitychange',timer);
new MutationObserver(timer).observe(room,{attributes:true,attributeFilter:['hidden']});timer();

window.addEventListener('po-language',()=>{
 lang=document.documentElement.lang.slice(0,2);
 lines=guideLines();
 label(books,tr('Abrir o caderno','Open notebook','Ouvrir le carnet','Abrir el cuaderno'));
 back.setAttribute('aria-label',tr('Página anterior','Previous page','Page précédente','Página anterior'));
 next.setAttribute('aria-label',tr('Página seguinte','Next page','Page suivante','Página siguiente'));
 setLamp(!room.classList.contains('lamp-off'));
 for(const card of [journal,pause])card.querySelector('.leaf-close').setAttribute('aria-label',closeTitle());
 journal.setAttribute('aria-label',bookName());
 journal.querySelector('.plate > div').textContent=bookName();
 index.setAttribute('aria-label',guide());
 lines.forEach((v,n)=>{index.options[n].textContent=String(n+1).padStart(2,'0')+'   '+v[1]});
 if(paper.childElementCount)leaf(page,true);
 pause.querySelector('.cup-label').textContent='PO95  /  '+timerLabel();
 q('#cup-title').textContent=cupTitle();
 q('#cup-reset').textContent=resetLabel();
 q('#cup-songs').textContent='♫ '+musicLabel();
 timer();
});
nav.hidden=false;
})();
