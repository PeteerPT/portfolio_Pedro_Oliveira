'use strict';
(()=>{
const word=choices=>choices[['pt','en','fr','es'].indexOf(document.documentElement.lang.slice(0,2))]??choices[0];
'use strict';
(() => {
  // Only this fictional catalogue supplies text to the report.
  const inventoryTemplate=()=>word(["\n      <div class=\"inv-demo\"><strong>Inventário</strong> · Demonstração com dados fictícios</div>\n      <div class=\"inv-tools\">\n        <button type=\"button\" class=\"raised inv-view\">Histórico</button>\n        <button type=\"button\" class=\"raised inv-csv\" title=\"Exportar o inventário completo\">Exportar CSV</button>\n        <button type=\"button\" class=\"raised inv-reset\">Repor exemplo</button>\n      </div>\n      <div class=\"inv-confirm inset\" hidden>\n        <span>Repor os valores iniciais e apagar os movimentos do exemplo?</span>\n        <button type=\"button\" class=\"raised inv-no\">Cancelar</button>\n        <button type=\"button\" class=\"raised inv-yes\">Sim, repor</button>\n      </div>\n      <div class=\"inv-main\">\n        <div class=\"inv-filter\">\n          <label>Filtrar <input class=\"inset inv-search\" type=\"search\" maxlength=\"60\" placeholder=\"Material ou prateleira\"></label>\n          <label><input type=\"checkbox\" class=\"inv-low\"> Só a repor</label>\n        </div>\n        <div class=\"inv-table inset\">\n          <div class=\"inv-row inv-heading\" aria-hidden=\"true\">\n            <span>Prat.</span><span>Material</span><span>Qtd.</span><span>Mín.</span><span>Estado</span>\n          </div>\n          <div class=\"inv-rows\" role=\"group\" aria-label=\"Selecionar material\"></div>\n        </div>\n        <div class=\"inv-selection\"></div>\n        <div class=\"inv-change\">\n          <label>Quantidade <input class=\"inset inv-qty\" type=\"text\" inputmode=\"numeric\" autocomplete=\"off\" value=\"1\"></label>\n          <button type=\"button\" class=\"raised inv-add\">Entrada</button>\n          <button type=\"button\" class=\"raised inv-sub\">Saída</button>\n        </div>\n      </div>\n      <div class=\"inv-history inset\" hidden>\n        <strong>Últimos movimentos</strong>\n        <ol></ol>\n      </div>\n      <div role=\"status\" class=\"inv-message inset\"></div>","\n      <div class=\"inv-demo\"><strong>Inventory</strong> · Sample data only</div>\n      <div class=\"inv-tools\">\n        <button type=\"button\" class=\"raised inv-view\">History</button>\n        <button type=\"button\" class=\"raised inv-csv\" title=\"Export entire inventory\">Export CSV</button>\n        <button type=\"button\" class=\"raised inv-reset\">Reset demo</button>\n      </div>\n      <div class=\"inv-confirm inset\" hidden>\n        <span>Reset initial quantities and clear the demo history?</span>\n        <button type=\"button\" class=\"raised inv-no\">Cancel</button>\n        <button type=\"button\" class=\"raised inv-yes\">Yes, reset</button>\n      </div>\n      <div class=\"inv-main\">\n        <div class=\"inv-filter\">\n          <label>Filter <input class=\"inset inv-search\" type=\"search\" maxlength=\"60\" placeholder=\"Item or shelf\"></label>\n          <label><input type=\"checkbox\" class=\"inv-low\"> Low stock</label>\n        </div>\n        <div class=\"inv-table inset\">\n          <div class=\"inv-row inv-heading\" aria-hidden=\"true\">\n            <span>Shelf</span><span>Item</span><span>Qty</span><span>Min.</span><span>Status</span>\n          </div>\n          <div class=\"inv-rows\" role=\"group\" aria-label=\"Select item\"></div>\n        </div>\n        <div class=\"inv-selection\"></div>\n        <div class=\"inv-change\">\n          <label>Quantity <input class=\"inset inv-qty\" type=\"text\" inputmode=\"numeric\" autocomplete=\"off\" value=\"1\"></label>\n          <button type=\"button\" class=\"raised inv-add\">Stock in</button>\n          <button type=\"button\" class=\"raised inv-sub\">Stock out</button>\n        </div>\n      </div>\n      <div class=\"inv-history inset\" hidden>\n        <strong>Recent transactions</strong>\n        <ol></ol>\n      </div>\n      <div role=\"status\" class=\"inv-message inset\"></div>","\n      <div class=\"inv-demo\"><strong>Inventaire</strong> · Démonstration avec données fictives</div>\n      <div class=\"inv-tools\">\n        <button type=\"button\" class=\"raised inv-view\">Historique</button>\n        <button type=\"button\" class=\"raised inv-csv\" title=\"Exporter tout l’inventaire\">Exporter en CSV</button>\n        <button type=\"button\" class=\"raised inv-reset\">Réinitialiser</button>\n      </div>\n      <div class=\"inv-confirm inset\" hidden>\n        <span>Rétablir les quantités initiales et effacer l’historique ?</span>\n        <button type=\"button\" class=\"raised inv-no\">Annuler</button>\n        <button type=\"button\" class=\"raised inv-yes\">Oui, réinitialiser</button>\n      </div>\n      <div class=\"inv-main\">\n        <div class=\"inv-filter\">\n          <label>Filtrer <input class=\"inset inv-search\" type=\"search\" maxlength=\"60\" placeholder=\"Article ou rayon\"></label>\n          <label><input type=\"checkbox\" class=\"inv-low\"> Stock faible</label>\n        </div>\n        <div class=\"inv-table inset\">\n          <div class=\"inv-row inv-heading\" aria-hidden=\"true\">\n            <span>Ray.</span><span>Article</span><span>Qté</span><span>Min.</span><span>État</span>\n          </div>\n          <div class=\"inv-rows\" role=\"group\" aria-label=\"Choisir un article\"></div>\n        </div>\n        <div class=\"inv-selection\"></div>\n        <div class=\"inv-change\">\n          <label>Quantité <input class=\"inset inv-qty\" type=\"text\" inputmode=\"numeric\" autocomplete=\"off\" value=\"1\"></label>\n          <button type=\"button\" class=\"raised inv-add\">Entrée</button>\n          <button type=\"button\" class=\"raised inv-sub\">Sortie</button>\n        </div>\n      </div>\n      <div class=\"inv-history inset\" hidden>\n        <strong>Derniers mouvements</strong>\n        <ol></ol>\n      </div>\n      <div role=\"status\" class=\"inv-message inset\"></div>","\n      <div class=\"inv-demo\"><strong>Inventario</strong> · Demostración con datos ficticios</div>\n      <div class=\"inv-tools\">\n        <button type=\"button\" class=\"raised inv-view\">Historial</button>\n        <button type=\"button\" class=\"raised inv-csv\" title=\"Exportar el inventario completo\">Exportar CSV</button>\n        <button type=\"button\" class=\"raised inv-reset\">Restablecer</button>\n      </div>\n      <div class=\"inv-confirm inset\" hidden>\n        <span>¿Restablecer las cantidades y borrar los movimientos del ejemplo?</span>\n        <button type=\"button\" class=\"raised inv-no\">Cancelar</button>\n        <button type=\"button\" class=\"raised inv-yes\">Sí, restablecer</button>\n      </div>\n      <div class=\"inv-main\">\n        <div class=\"inv-filter\">\n          <label>Filtrar <input class=\"inset inv-search\" type=\"search\" maxlength=\"60\" placeholder=\"Artículo o estante\"></label>\n          <label><input type=\"checkbox\" class=\"inv-low\"> Stock bajo</label>\n        </div>\n        <div class=\"inv-table inset\">\n          <div class=\"inv-row inv-heading\" aria-hidden=\"true\">\n            <span>Est.</span><span>Artículo</span><span>Cant.</span><span>Mín.</span><span>Estado</span>\n          </div>\n          <div class=\"inv-rows\" role=\"group\" aria-label=\"Elegir artículo\"></div>\n        </div>\n        <div class=\"inv-selection\"></div>\n        <div class=\"inv-change\">\n          <label>Cantidad <input class=\"inset inv-qty\" type=\"text\" inputmode=\"numeric\" autocomplete=\"off\" value=\"1\"></label>\n          <button type=\"button\" class=\"raised inv-add\">Entrada</button>\n          <button type=\"button\" class=\"raised inv-sub\">Salida</button>\n        </div>\n      </div>\n      <div class=\"inv-history inset\" hidden>\n        <strong>Últimos movimientos</strong>\n        <ol></ol>\n      </div>\n      <div role=\"status\" class=\"inv-message inset\"></div>"]);
  const inventoryItems=()=>[
    {shelf:'A1', name:word(["Cabo de rede","Network cable","Câble réseau","Cable de red"]), start:14, min:5},
    {shelf:'A2', name:word(["Adaptador USB","USB adapter","Adaptateur USB","Adaptador USB"]), start:2, min:3},
    {shelf:'B1', name:word(["Teclado","Keyboard","Clavier","Teclado"]), start:6, min:2},
    {shelf:'B2', name:word(["Rato","Mouse","Souris","Ratón"]), start:8, min:4},
    {shelf:'C1', name:word(["Disco SSD","SSD","Disque SSD","Unidad SSD"]), start:1, min:2},
    {shelf:'C2', name:word(["Memória RAM","RAM","Mémoire vive","Memoria RAM"]), start:4, min:2}
  ];
  let items=inventoryItems();
  const key='po95v7:inventario:1', limit=9999;
  const example=()=>({qty:items.map(item=>item.start), recent:[], selected:0});
  const validIndex=i=>Number.isInteger(i)&&i>=0&&i<items.length;
  const validQty=q=>Number.isInteger(q)&&q>=0&&q<=limit;
  function restore(){
    try {
      const state=JSON.parse(sessionStorage.getItem(key));
      if (validIndex(state.selected) && Array.isArray(state.qty) && state.qty.length===items.length &&
          state.qty.every(validQty) && Array.isArray(state.recent) && state.recent.length<=8 &&
          state.recent.every(m=>validIndex(m.item)&&Number.isSafeInteger(m.at)&&m.at>0&&m.at<8640000000000000&&
            validQty(m.before)&&validQty(m.after)&&m.before!==m.after)) return state;
    } catch { /* Continue in memory if storage is unavailable. */ }
    return example();
  }
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const cell=value=>'"'+String(value).replace(/^[\s=+@-]/,"'$&").replace(/"/g,'""')+'"';
  window.initInventory=function initInventory(owner) {
    if(!owner||owner.querySelector('.po-inv'))return;
    let state=restore();
    const app=document.createElement('div');
    app.className='po-inv';
    app.innerHTML=inventoryTemplate();
    const updateInventory=window.POLocale.bind(app);
    owner.append(app);
    window.addEventListener('po-language',()=>{
      items=inventoryItems();
      const template=document.createElement('div');template.innerHTML=inventoryTemplate();
      updateInventory(template);refresh();if(main.hidden)history();
      $('view').textContent=main.hidden?word(['Materiais','Items','Matériel','Materiales']):word(['Histórico','History','Historique','Historial']);
    });
    const $=s=>app.querySelector('.inv-'+s);
    const input=$('qty'), main=$('main'), log=$('history'), confirm=$('confirm');
    const needs=i=>state.qty[i]<items[i].min;
    const flag=i=>needs(i)?word(["A repor","Low","Faible","Bajo"]):'OK';
    function store(){
      try {sessionStorage.setItem(key,JSON.stringify(state));return true}
      catch{return false}
    }
    function report(message,error=false){
      $('message').textContent=message;
      $('message').classList.toggle('inv-error',error);
      input.setAttribute('aria-invalid',String(error));
    }
    function visible(i){
      const item=items[i];
      return (!$('low').checked||needs(i))&&fold(item.shelf+' '+item.name).includes(fold($('search').value));
    }
    function refresh(message){
      const shown=items.map((_,i)=>i).filter(visible);
      if(!shown.includes(state.selected)&&shown.length)state.selected=shown[0];
      rows.forEach((b,i)=>{
        b.hidden=!shown.includes(i);
        b.setAttribute('aria-pressed',String(i===state.selected));
        b.children[2].textContent=state.qty[i];
        b.children[4].textContent=flag(i);
        b.classList.toggle('inv-warning',needs(i));
        b.setAttribute('aria-label',items[i].name+word([", prateleira ",", shelf ",", rayon ",", estante "])+items[i].shelf+word([", quantidade ",", quantity ",", quantité ",", cantidad "])+state.qty[i]+word([", mínimo ",", minimum ",", minimum ",", mínimo "])+items[i].min+', '+flag(i));
      });
      input.disabled=$('add').disabled=$('sub').disabled=!shown.length;
      const i=state.selected;
      $('selection').textContent=shown.length?items[i].shelf+' · '+items[i].name+' · '+state.qty[i]+word([" em stock"," in stock"," en stock"," en stock"]):word(["Sem resultados. Altera o filtro.","No results. Try a different filter.","Aucun résultat. Changez le filtre.","Sin resultados. Cambia el filtro."]);
      const count=shown.filter(needs).length;
      const saved=store();
      report((message||shown.length+word([" de "," of "," sur "," de "])+items.length+word([" materiais · "," items · "," articles · "," artículos · "])+count+word([" a repor"," low"," à renouveler"," con stock bajo"]))+(saved?'':word([" · Apenas em memória"," · In memory only"," · En mémoire uniquement"," · Solo en memoria"])));
      if(!log.hidden)history();
    }
    const rows=items.map((item,i)=>{
      const b=document.createElement('button');
      b.className='inv-row';b.type='button';
      for(const value of [item.shelf,item.name,'',item.min,'']){
        const span=document.createElement('span');span.textContent=value;b.append(span);
      }
      b.onclick=()=>{state.selected=i;input.value='1';refresh()};
      $('rows').append(b);
      return b;
    });
    function move(sign){
      const i=state.selected;
      if(!visible(i))return;
      if(!/^[1-9]\d{0,3}$/.test(input.value.trim())){
        report(word(["Indica uma quantidade inteira de 1 a 9999.","Enter a whole number between 1 and 9999.","Saisissez un entier entre 1 et 9999.","Introduce un número entero entre 1 y 9999."]),true);return;
      }
      const n=Number(input.value),before=state.qty[i],after=before+sign*n;
      if(after<0){report(word(["Stock insuficiente. Quantidade disponível: ","Insufficient stock. Available: ","Stock insuffisant. Disponible : ","Stock insuficiente. Disponible: "])+before+'.',true);return}
      if(after>limit){report(word(["O stock não pode ultrapassar 9999 unidades.","Stock cannot exceed 9999 units.","Le stock ne peut pas dépasser 9999 unités.","El stock no puede superar las 9999 unidades."]),true);return}
      state.qty[i]=after;
      state.recent.unshift({item:i,before,after,at:Date.now()});
      state.recent.length=Math.min(8,state.recent.length);
      input.value='1';
      refresh(items[i].name+' · '+(sign===1?word(["Entrada","Stock in","Entrée","Entrada"]):word(["Saída","Stock out","Sortie","Salida"]))+' · '+n+word([" · Saldo "," · Balance "," · Solde "," · Saldo "])+after+' · '+flag(i));
    }
    function history(){
      const list=log.querySelector('ol');
      list.replaceChildren();
      if(!state.recent.length)list.textContent=word(["Ainda não há movimentos neste exemplo.","No transactions in this demo yet.","Aucun mouvement pour le moment.","Aún no hay movimientos en este ejemplo."]);
      for(const m of state.recent){
        const li=document.createElement('li');
        const time=new Date(m.at).toLocaleTimeString(word(["pt-PT","en-GB","fr-FR","es-ES"]),{hour:'2-digit',minute:'2-digit'});
        const item=items[m.item];
        const label=document.createElement('strong');
        label.textContent=time+' · '+item.shelf+' · '+item.name;
        const change=m.after-m.before;
        const details=document.createElement('span');
        details.textContent=(change>0?word(["Entrada","Stock in","Entrée","Entrada"]):word(["Saída","Stock out","Sortie","Salida"]))+' · '+Math.abs(change)+' · '+m.before+' → '+m.after;
        li.append(label,details);list.append(li);
      }
    }
    $('search').oninput=$('low').onchange=()=>{input.value='1';refresh()};
    function register(sign){
      move(sign);
      app.scrollTop=app.scrollHeight;
    }
    $('add').onclick=()=>register(1);$('sub').onclick=()=>register(-1);
    $('view').onclick=()=>{
      confirm.hidden=true;
      main.hidden=!main.hidden;log.hidden=!main.hidden;
      $('view').textContent=main.hidden?word(["Materiais","Items","Articles","Artículos"]):word(["Histórico","History","Historique","Historial"]);
      if(main.hidden){history();report(word(["Até oito movimentos, do mais recente para o mais antigo.","Up to eight transactions, most recent first.","Huit mouvements au maximum, du plus récent au plus ancien.","Hasta ocho movimientos, del más reciente al más antiguo."]))}
      else refresh();
    };
    $('reset').onclick=()=>{confirm.hidden=false;$('no').focus()};
    $('no').onclick=()=>{confirm.hidden=true;$('reset').focus()};
    $('yes').onclick=()=>{
      state=example();$('low').checked=false;$('search').value='';input.value='1';
      if(main.hidden)$('view').click();
      confirm.hidden=true;refresh(word(["Valores iniciais repostos.","Initial values restored.","Valeurs initiales rétablies.","Valores iniciales restaurados."]));$('reset').focus();
    };
    $('csv').onclick=()=>{
      const data=[[word(["Origem","Source","Source","Origen"]),word(["Prateleira","Shelf","Rayon","Estante"]),word(["Material","Item","Article","Artículo"]),word(["Quantidade","Quantity","Quantité","Cantidad"]),word(["Mínimo","Minimum","Minimum","Mínimo"]),word(["Estado","Status","État","Estado"])]];
      items.forEach((item,i)=>data.push([word(["Exemplo fictício","Sample data","Données fictives","Datos ficticios"]),item.shelf,item.name,state.qty[i],item.min,flag(i)]));
      const csv='\uFEFF'+data.map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
      link.download=word(["inventario-exemplo.csv","inventory-demo.csv","inventaire-exemple.csv","inventario-ejemplo.csv"]);
      app.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      report(word(["CSV preparado com os seis materiais fictícios.","CSV prepared with all six sample items.","CSV préparé avec les six articles fictifs.","CSV preparado con los seis artículos ficticios."]));
    };
    refresh();
  };
})();

'use strict';
(() => {
  const root = document.getElementById('rede');
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const cidr = find('#cidr'), status = find('#ip-status'), result = find('#result');
  const samples = [...root.querySelectorAll('button[data-ip]')];
  const bits = [];
  let count = 0;
  for (let octet = 0; octet < 4; octet++) {
    const group = document.createElement('span');
    find('.ip-bits').append(group);
    for (let i = 0; i < 8; i++) {
      const bit = document.createElement('i');
      bits.push(bit);
      group.append(bit);
    }
  }
  function invalid(message) {
    result.hidden = true;
    cidr.setAttribute('aria-invalid', 'true');
    status.classList.add('error');
    status.textContent = message;
  }
  function calculate(action) {
    const value = cidr.value.trim();
    const parts = value.split('/');
    samples.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.ip === value)));
    if (!value) return invalid(word(["Introduz um IPv4 com prefixo, por exemplo 192.168.1.10/24.","Enter an IPv4 address with a prefix, e.g. 192.168.1.10/24.","Indiquez une IPv4 avec préfixe, par exemple 192.168.1.10/24.","Introduce una IPv4 con prefijo, por ejemplo 192.168.1.10/24."]));
    const octets = parts[0].split('.');
    if (octets.length !== 4 || octets.some(n => !/^(?:0|[1-9]\d{0,2})$/.test(n) || +n > 255)) {
      return invalid(word(["Verifica os quatro octetos. Usa números de 0 a 255 sem zeros à esquerda.","Check all four octets. Use 0 to 255 without leading zeros.","Vérifiez les quatre octets. Utilisez des nombres de 0 à 255 sans zéro initial.","Comprueba los cuatro octetos. Usa números de 0 a 255 sin ceros iniciales."]));
    }
    if (parts.length !== 2 || !/^(?:0|[1-9]\d?)$/.test(parts[1]) || +parts[1] > 32) {
      return invalid(word(["Indica um prefixo de /0 a /32. Experimenta ","Enter a prefix from /0 to /32. Try ","Indiquez un préfixe de /0 à /32. Essayez ","Indica un prefijo de /0 a /32. Prueba "]) + parts[0] + '/24.');
    }
    const prefix = Number(parts[1]);
    const address = octets.reduce((n, octet) => n * 256 + Number(octet), 0);
    const size = 2 ** (32 - prefix), base = Math.floor(address / size) * size;
    const end = base + size - 1, reserve = prefix < 31 ? 1 : 0;
    const ip = n => [24,16,8,0].map(shift => (n >>> shift) & 255).join('.');
    const useful = (size - 2 * reserve).toLocaleString(word(["pt-PT","en-GB","fr-FR","es-ES"]));
    const summary = prefix === 32 ? word(["1 endereço único","1 single address","1 seule adresse","1 dirección única"]) : prefix === 31 ? word(["2 endereços ponto a ponto","2 point-to-point addresses","2 adresses point à point","2 direcciones punto a punto"]) : useful + word([" endereços úteis"," usable addresses"," adresses utilisables"," direcciones útiles"]);
    find('#ip-network').textContent = ip(base) + '/' + prefix;
    find('#ip-mask').textContent = ip(2 ** 32 - size);
    find('#ip-broadcast').textContent = prefix < 31 ? ip(end) : word(["Não aplicável","Not applicable","Sans objet","No aplicable"]);
    find('#ip-range').textContent = prefix === 32 ? ip(base) : ip(base + reserve) + ' – ' + ip(end - reserve);
    find('#ip-count').textContent = useful;
    bits.forEach((bit, index) => bit.classList.toggle('prefix', index < prefix));
    const nbits = n => n + (n === 1 ? ' bit' : ' bits');
    const legend = find('#ip-legend');
    const hosts = document.createElement('span');
    hosts.textContent = word(["Dispositivos · ","Devices · ","Appareils · ","Dispositivos · "]) + nbits(32 - prefix);
    legend.textContent = word(["Rede · ","Network · ","Réseau · ","Red · "]) + nbits(prefix);
    legend.append(hosts);
    cidr.setAttribute('aria-invalid', 'false');
    result.hidden = false;
    status.classList.remove('error');
    const label = action === 'submit' ? word(["Cálculo ","Calculation ","Calcul ","Cálculo "]) + (++count) + word([" concluído"," complete"," terminé"," completado"]) :
      action === 'example' ? word(["Exemplo /","Example /","Exemple /","Ejemplo /"]) + prefix : word(["Resultado em tempo real","Live result","Résultat en temps réel","Resultado en tiempo real"]);
    status.textContent = label + ' · ' + summary;
    try { sessionStorage.setItem('po95v7:cidr', JSON.stringify(value)); } catch {}
  }
  samples.forEach(button => button.addEventListener('click', () => {
    cidr.value = button.dataset.ip;
    calculate('example');
  }));
  cidr.addEventListener('input', () => calculate('live'));
  find('form').addEventListener('submit', event => {
    event.preventDefault();
    calculate('submit');
  });
  try {
    const previous = JSON.parse(sessionStorage.getItem('po95v7:cidr'));
    if (typeof previous === 'string') cidr.value = previous;
  } catch {}
  window.addEventListener('po-language',()=>calculate('live'));
  calculate('live');
})();

'use strict';
(() => {
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const room = $('#room'), desk = $('#desktop'), area = $('#windows'), boot = $('#boot');
const menu = $('#menu'), start = $('#start'), modal = $('dialog');
const wide = matchMedia('(min-width:800px) and (min-height:550px)');
const reduce={get matches(){return matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('still')}};
const loadApps = ()=>({
  snake:[word(["Cobrinha","Snake","Serpent","Serpiente"]),'snake',568,602],mines:[word(["Campo Minado","Minefield","Champ de mines","Campo minado"]),'mines',570,620],
  portfolio:[word(["Portfólio","Portfolio","Portfolio","Portafolio"]),'folder',954,692], computer:[word(["O meu computador","My Computer","Poste de travail","Mi PC"]),'pc',534,520],
  inventario:[word(["Inventário","Inventory","Inventaire","Inventario"]),'inventario',752,588], jogos:[word(["Jogos","Games","Jeux","Juegos"]),'arcade',680,572],
  arcade:[word(["Jogos de palavras","Word games","Jeux de lettres","Juegos de palabras"]),'arcade',560,562],
  doom:['DOOM','arcade',800,590],trail:['The Oregon Trail','arcade',800,590],
  scrabble:['Scrabble','arcade',800,590],minecraft:['Minecraft Classic','arcade',860,610],wordle:['Word Guess','arcade',800,590],
  rede:[word(["Rede IPv4","IPv4 network","Réseau IPv4","Red IPv4"]),'rede',560,500], term:['Terminal','term',530,340],
  note:[word(["Bloco de notas","Notepad","Bloc-notes","Bloc de notas"]),'note',490,355], calc:[word(["Calculadora","Calculator","Calculatrice","Calculadora"]),'calc',322,410],
  paint:['Paint','paint',715,640], music:[word(["Música","Music","Musique","Música"]),'music',544,654]
});
let apps=loadApps();
const gameIds=all('section.game').map(e=>e.id);
const movable=id=>wide.matches||gameIds.includes(id)||id==='snake'||id==='mines';
const pages = all('article').map(el=>el.id);
const routes = [...pages,...Object.keys(apps),'desktop','login','bios'];
const read = k => {try{return JSON.parse(sessionStorage.getItem('po95v7:'+k))}catch{return null}};
function write(k,v){try{sessionStorage.setItem('po95v7:'+k,JSON.stringify(v));return true}catch{return false}}
let state = read('session')||{stack:[],mini:[],page:'perfil',sizes:{}};
const save = ()=>write('session',state);
let drag=null;
const visited=[];
const parentDir={media:'sistemas',hitori:'sistemas',sistemas:'projetos',infraestrutura:'projetos',logistica:'projetos',software:'projetos',estudos:'software',formacao:'competencias'};
const dirNames=()=>({competencias:word(["Competências","Skills","Compétences","Competencias"]),formacao:word(["Formação","Education","Formation","Formación"]),media:'Media Manager',percurso:word(["Experiência","Experience","Expérience","Experiencia"])});
let dirName=dirNames();
for(const [index,details] of all('#percurso details').entries()){
 details.open=!!read('detail-'+index);
 details.addEventListener('toggle',()=>write('detail-'+index,details.open));
}
function updatePath(){
 const route=state.page,parts=[];
 for(let id=route;id&&id!=='perfil';id=parentDir[id])parts.unshift(dirName[id]||el(id).querySelector('h2').textContent);
 const path=['C:','Pedro',...parts].join(String.fromCharCode(92));
 $('#filepath').textContent=path;$('#filepath').title=path;
 $('#upDir').href='#'+(parentDir[route]||'perfil');
 $('#previousPage').disabled=!visited.length&&route==='perfil';
 $('#lightview').href=word(["leve.html#","leve-en.html#","leve-fr.html#","leve-es.html#"])+route;
}
$('#previousPage').onclick=()=>{
 const to=visited.pop()||parentDir[state.page]||'perfil';
 address(to,true);show(to,false,true);
};
function syncPlayers(){
 for(const id of ['snake','mines']){
  if(!state.stack.includes(id))window.POClassic?.close(id);
  else window.POClassic?.sync(id,!document.hidden&&!desk.hidden&&front()===id&&!modal.open&&menu.hidden&&!window.POAudio?.open)
 }

 for(const id of gameIds)window.syncGame?.(id,state.stack.includes(id),!document.hidden&&!desk.hidden&&front()===id&&!modal.open&&menu.hidden&&!window.POAudio?.open,sound);
}
document.addEventListener('visibilitychange',syncPlayers);
const bios=$('#bios'),login=$('#login'),gag=$('#gag');
const typers=new Set();
// Use actual characters rather than clipping the text. Leave a stable accessible name.
function typeIn(element,value,delay=0,speed=62,click=true){
 if(!element)return;
 element.setAttribute('aria-label',value);
 const finish=()=>{element.classList.remove('typing');element.textContent=value;typers.delete(finish)};
 if(reduce.matches||!value){finish();return}
 element.textContent='';element.classList.add('typing');typers.add(finish);
 let n=0;
 function step(){
   if(!typers.has(finish))return;
   if(document.hidden||reduce.matches||n===value.length){finish();return}
   const part=value[n++];element.textContent+=part;
   if(click&&part!==' '&&element.getClientRects().length)window.POAudio?.tap();
   if(n===value.length){finish();return}
   later(step,speed*(part===' '?1.36:1)+Math.floor(Math.random()*Math.min(18,speed*.18)))
 }
 later(step,delay)
}
window.addEventListener('po-motion',()=>{if(reduce.matches){for(const finish of typers)finish();if(!bios.hidden)holdBoot()}});
const biosHead=$('.post-top b').textContent;
const timers=new Set();
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function cancelTimers(){for(const id of timers)clearTimeout(id);timers.clear();for(const finish of typers)finish()}
let selection=0,hold=false;
function setMenu(open){
  menu.hidden=!open;syncPlayers();
  start.setAttribute('aria-expanded',String(open));if(open)menu.scrollTop=0;
}
function button(text,label,action){
  let b=document.createElement('button');
  b.type='button'; b.className='raised'; b.textContent=text;
  b.title=label;b.setAttribute('aria-label',label);b.onclick=action;return b;
}
const el = id=>document.getElementById(id);
const front = ()=>state.stack.slice().reverse().find(id=>!state.mini.includes(id));
const icon = name=>'<img alt="" src="'+name+'.svg">';
const locationId = ()=>location.hash.slice(1);
function address(id,replace=false){
  if(locationId()===id)return;
  try{history[replace?'replaceState':'pushState'](null,'',id?'#'+id:location.href.split('#')[0])}
  catch{location.hash=id}
}
function syncURL(){let id=front();address(id==='portfolio'?state.page:id||'desktop',true)}
function position(id){
  const w=el(id),pos=state.sizes[id]||{}, [, ,dw,dh]=apps[id];
  if(!movable(id)||w.classList.contains('max'))return;
  const aw=area.clientWidth,ah=area.clientHeight;
  if(!wide.matches){
    const W=Math.min(aw-12,710),H=Math.min(ah-(ah>550?108:26),594);
    w.style.setProperty('--w',W+'px');w.style.setProperty('--h',H+'px');
    w.style.setProperty('--x',Math.max(0,Math.min(pos.mobileX??(aw-W)/2,aw-W))+'px');
    w.style.setProperty('--y',Math.max(0,Math.min(pos.mobileY??(ah-H-6),ah-H))+'px');
    return;
  }
  const width=Math.min(aw-(id==="portfolio"?124:10),pos.width||dw),height=Math.min(ah-10,pos.height||dh);
  const x=pos.x??(id==='portfolio'?Math.max(111,(aw-width)/2+18):(aw-width)/2+18);
  const y=pos.y??((ah-height)/2+(id==='portfolio'?0:24));
  w.style.setProperty('--w',width+'px');w.style.setProperty('--h',height+'px');
  w.style.setProperty('--x',Math.max(0,Math.min(x,aw-width))+'px');
  w.style.setProperty('--y',Math.max(0,Math.min(y,ah-height))+'px');
}
function placeAll(){
  for(const id of state.stack){
    const w=el(id);
    if(w.style.width){
      w.style.removeProperty('width');w.style.removeProperty('height');
    }
    position(id);
  }
}
function draw(){
  const top=front();
  for(const id of Object.keys(apps)){
    const w=el(id),idx=state.stack.indexOf(id);
    w.hidden=idx<0||state.mini.includes(id)||(!wide.matches&&id!==top);
    w.style.zIndex=idx+1;w.classList.toggle('front',top===id);
    const max=!!state.sizes[id]?.max;
    w.classList.toggle('max',max);
    const size=w.querySelector('.size');
    size.setAttribute('aria-pressed',String(max));size.textContent=max?'❐':'□';
    if(max){w.style.removeProperty('width');w.style.removeProperty('height')}
    if(!w.hidden){position(id);if(id==='paint')initPaint();if(id==='arcade')window.initArcade?.(w);if(id==='inventario')window.initInventory?.(w)}
    const task=el('task-'+id);
    task.hidden=idx<0;task.classList.toggle('current',top===id);
    task.setAttribute('aria-pressed',String(top===id));
  }
  syncPlayers();updatePath();
  for(const p of pages)el(p).hidden=p!==state.page;
  all('.tabs a').forEach(a=>{if(a.hash==='#'+(el(state.page).dataset.tab||state.page))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('#portfolio .status').textContent='Pedro Oliveira  ·  '+(state.page==='perfil'?word(["Sistemas e Infraestrutura","Systems and Infrastructure","Systèmes et infrastructure","Sistemas e infraestructura"]):el(state.page).querySelector('h2').textContent);
  save();
}
function raise(id){
  state.stack=state.stack.filter(a=>a!==id).concat(id);
  state.mini=state.mini.filter(a=>a!==id);
}
function focusApp(id){
  const target=id==='term'?$('#cmd'):id==='note'?$('#note textarea'):id?el(id):start;
  target.focus({preventScroll:true});
}
function hideApp(id,close){
  if(!reduce.matches&&el(id).animate){
    const from=el(id).getBoundingClientRect(),to=el('task-'+id).getBoundingClientRect();
    const outline=document.createElement('div');outline.className='shrinking';
    document.body.append(outline);
    const box=r=>({left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});
    const move=outline.animate([box(from),box(to)],{duration:165,easing:'ease-in'});
    move.onfinish=move.oncancel=()=>outline.remove();
  }
  if(close){
    state.stack=state.stack.filter(a=>a!==id);
    state.mini=state.mini.filter(a=>a!==id);
    if(id==='music')stopMusic();
  }else if(!state.mini.includes(id))state.mini.push(id);
  draw();syncURL();focusApp(front());
}
function maximize(id){
  if(!movable(id))return;
  let p=state.sizes[id]??={};
  p.max=!p.max;
  draw();el(id).querySelector('.size').setAttribute('aria-pressed',String(p.max));
}
for(const [id,[name,img]] of Object.entries(apps)){
  const w=el(id),bar=document.createElement('div'),image=icon(img);
  w.tabIndex=-1;w.setAttribute('aria-label',name);
  bar.className='title';bar.innerHTML=image+'<strong>'+name+'</strong>';
  const max=button('□',word(["Maximizar ou restaurar","Maximise or restore","Agrandir ou restaurer","Maximizar o restaurar"]),()=>maximize(id));max.classList.add('size');
  bar.append(button('−',word(["Minimizar","Minimise","Réduire","Minimizar"]),()=>hideApp(id,false)),max,button('×',word(["Fechar","Close","Fermer","Cerrar"]),()=>hideApp(id,true)));
  w.prepend(bar);
  const link=document.createElement('a');link.href='#'+(id==='portfolio'?'perfil':id);
  link.innerHTML=image+'<span>'+name+'</span>';
  if(!gameIds.includes(id)&&!['arcade','snake','mines'].includes(id)){$('#shortcuts').append(link);$('#programs').append(link.cloneNode(true))}
  const task=button('',name,()=>front()===id?hideApp(id,false):navigate(id==='portfolio'?state.page:id));
  task.id='task-'+id;task.innerHTML=link.innerHTML;$('#tasks').append(task);
  function activate(){
    if(front()!==id&&!w.hidden){raise(id);draw();syncURL()}
  }
  w.addEventListener('pointerdown',activate);
  w.addEventListener('focusin',activate);
  bar.ondblclick=e=>{if(!e.target.closest('button'))maximize(id)};
  bar.onpointerdown=e=>{
    if(!movable(id)||w.classList.contains('max')||e.target.closest('button')||e.button!==0)return;
    bar.setPointerCapture(e.pointerId);
    drag={id,x:e.clientX-w.offsetLeft,y:e.clientY-w.offsetTop};
  };
  bar.onpointermove=e=>{
    if(drag?.id!==id)return;
    const pos=state.sizes[id]??={};pos[wide.matches?'x':'mobileX']=e.clientX-drag.x;pos[wide.matches?'y':'mobileY']=e.clientY-drag.y;position(id);
  };
  bar.onlostpointercapture=()=>{drag=null;save()};
  if(window.ResizeObserver)new ResizeObserver(()=>{
    if(w.hidden||!wide.matches||w.classList.contains('max')||!w.style.width)return;
    Object.assign(state.sizes[id]??={}, {width:w.offsetWidth,height:w.offsetHeight});
    position(id);save();
  }).observe(w);
}
function hideScenes(){
  cancelTimers();setMenu(false);
  for(const node of [bios,boot,login,gag])node.hidden=true;
  room.classList.remove('starting');room.inert=false;
  window.poScene?.stop();
}
function show(id,restore=false,returning=false){
  if(id==='lojas')id='software';
  hideScenes();
  if(!routes.includes(id)){
    desk.hidden=true;syncPlayers();room.hidden=false;stopMusic();window.poScene?.reset();return;
  }
  room.hidden=true;desk.hidden=true;if(id==='bios'||id==='login')syncPlayers();
  if(id==='bios'){openBios();return}
  if(id==='login'){
    login.hidden=false;stopMusic();typeIn($('.login-line span'),'Pedro Oliveira',240,86);$('#enter').focus({preventScroll:true});return
  }
  desk.hidden=false;
  if(id==='desktop')state.mini=state.stack.slice();
  else{
    if(pages.includes(id)){
      if(state.page!==id){
        if(!restore&&!returning){visited.push(state.page);if(visited.length>40)visited.shift()}
        state.scroll=0;
      }
      state.page=id;id='portfolio';
    }
    raise(id);
  }
  
  draw();
  if(id==='portfolio')$('.pages').scrollTop=state.scroll||0;
  if(front()){
    const bar=$('#tasks'),b=el('task-'+front());
    const d=b.getBoundingClientRect(),a=bar.getBoundingClientRect();
    if(d.left<a.left||d.right>a.right)bar.scrollLeft+=d.left-a.left;
  }
  if(!restore)focusApp(front());
}
function navigate(id){address(id);show(id);tone(630,.055)}
// Arranque. Os temporizadores só controlam a apresentação, nunca o acesso.
function power(){
  if(room.classList.contains('starting')||room.hidden)return;
  address('bios');window.POAudio?.monitor('on');
  if(reduce.matches){show('bios');return}
  room.classList.add('starting');room.inert=true;
  window.poScene?.zoom();
  later(()=>show('bios'),1050);
}
const choices=all('[data-boot]');
function highlight(i){
  selection=(i+choices.length)%choices.length;
  choices.forEach((b,j)=>{b.classList.toggle('selected',j===selection);b.setAttribute('aria-pressed',String(j===selection))});
}
function holdBoot(){
  hold=true;bios.classList.add('hold');
  $('#countdown').textContent=word(["Escolhe uma opção para continuar.","Choose an option to continue.","Choisissez une option pour continuer.","Elige una opción para continuar."]);
}
function openBios(){
  tone(880,.092);tone(1320,.068,.11);typeIn($('.post-top b'),biosHead,45,38);
  bios.hidden=false;bios.classList.remove('hold');hold=false;
  highlight(0);$('#ram').textContent='0';
  if(reduce.matches){
    $('#ram').textContent='65536';holdBoot();choices[0].focus();return;
  }
  for(let n=1;n<=16;n++)later(()=>{$('#ram').textContent=n*4096;if(n===16)tone(975,.054)},260+n*57);
  const countdown=n=>{
    if(hold)return;
    if(n===0){launch('login');return}
    $('#countdown').textContent=word(["Início automático em ","Automatic start in ","Démarrage automatique dans ","Inicio automático en "])+n+' s';
    later(()=>countdown(n-1),1000);
  };
  $('#countdown').textContent=word(["A verificar o sistema…","Checking the system…","Vérification du système…","Comprobando el sistema…"]);
  later(()=>countdown(5),1850);
}
function launch(id){
  if(bios.hidden)return;
  cancelTimers();
  if(id==='leve'){address('',true);location.assign(word(["leve.html","leve-en.html","leve-fr.html","leve-es.html"]));return}
  address(id,true);
  if(id!=='login'||reduce.matches){show(id);return}
  bios.hidden=true;boot.hidden=false;
  [293.66,440,554.37,659.26,880].forEach((v,i)=>tone(v,1.15,i*.12,.063));
  later(()=>show(id),3200);
}
choices.forEach((b,i)=>{
  b.onclick=()=>launch(b.dataset.boot);
  b.onfocus=()=>{holdBoot();highlight(i)};
});
$('#fast').onclick=()=>launch('perfil');
$('#skipWindows').onclick=()=>{address('login',true);show('login')};
 
 $('#exitLogin').onclick=()=>{address('',true);show('')};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||!routes.includes(a.hash.slice(1)))return;
  e.preventDefault();
  if(a.id==='power')power();
  else if(!login.hidden){address(a.hash.slice(1),true);show(a.hash.slice(1));tone(660,.1)}
  else navigate(a.hash.slice(1));
});
$('.rig').onclick=power;
start.onclick=()=>{
  setMenu(menu.hidden);tone(490,.04);if(!menu.hidden)menu.querySelector('a').focus();
};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!start.contains(e.target))setMenu(false)});
$('#shutdown').onclick=()=>{
  setMenu(false);
  if(modal.showModal){modal.returnValue='';modal.showModal();syncPlayers()}else turnOff();
};
function turnOff(){
  stopMusic();window.POAudio?.monitor('off');
  visited.length=0;state.stack=[];state.mini=[];state.page='perfil';state.scroll=0;save();
  address('',true);show('');$('#power').focus({preventScroll:true});
  if(!reduce.matches&&room.animate){
    const fade=document.createElement('div');fade.className='crt-off';document.body.append(fade);
    const a=fade.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1,.005)',opacity:1,offset:.36},{transform:'scale(.02,.005)',opacity:1,offset:.64},{transform:'scale(.005,.005)',opacity:0}],{duration:610,easing:'ease-out'});
    a.onfinish=a.oncancel=()=>fade.remove();
    room.animate([{opacity:0},{opacity:0,offset:.38},{opacity:1}],{duration:860});
  }
}
let localTurn=0;
const awards=window.PORewards?.({modal,menu,setMenu,syncPlayers,tone:(...args)=>tone(...args)});
const listJokes=()=>[
  [word(["A fechar o portfólio…","Closing the portfolio…","Fermeture du portfolio…","Cerrando el portafolio…"]),word(["A arquivar os projetos… OK","Compressing projects… OK","Archivage des projets… OK","Archivando los proyectos… OK"]),word(["A transferir experiência de liderança…","Moving leadership experience…","Transfert de l’expérience de commandement…","Transfiriendo experiencia de liderazgo…"]),word(["ERRO 404 · A liderança não cabe numa disquete.","ERROR 404 · Leadership will not fit on a floppy disk.","ERREUR 404 · Le commandement ne tient pas sur une disquette.","ERROR 404 · El liderazgo no cabe en un disquete."]),word(["A reiniciar o Pedro OS…","Restarting Pedro OS…","Redémarrage de Pedro OS…","Reiniciando Pedro OS…"])],
  [word(["Segunda tentativa. Desta vez vou comprimir tudo.","Second try. I’ll compress everything this time.","Deuxième essai. Cette fois, je compresse tout.","Segundo intento. Esta vez voy a comprimirlo todo."]),word(["PROJETOS.ZIP    OK","PROJECTS.ZIP    OK","PROJETS.ZIP    OK","PROYECTOS.ZIP    OK"]),word(["EXPERIÊNCIA.ZIP    sem espaço","EXPERIENCE.ZIP    out of space","EXPÉRIENCE.ZIP    espace insuffisant","EXPERIENCIA.ZIP    sin espacio"]),word(["Insere a disquete 2 de 319. Ou espera pelo reinício.","Insert disk 2 of 319. Or wait for the restart.","Insérez la disquette 2 sur 319. Ou attendez le redémarrage.","Inserta el disquete 2 de 319. O espera al reinicio."])],
  [word(["Queres mesmo desligar o meu portfólio, não é?","You really want to shut down my portfolio, don’t you?","Vous tenez vraiment à éteindre mon portfolio ?","De verdad quieres apagar mi portafolio, ¿eh?"]),word(["Fiz o serviço militar, aprendi a programar e montei este computador…","I served in the army, learnt to code and built this computer…","J’ai servi dans l’armée, appris à programmer et monté cet ordinateur…","Serví en el ejército, aprendí a programar y monté este ordenador…"]),word(["E tu descobriste o único botão que eu não queria que usasses.","And you found the one button I hoped you wouldn’t press.","Et vous avez trouvé le seul bouton que je voulais cacher.","Y has descubierto el único botón que no quería que pulsaras."]),word(["Um abraço de Portugal!","Greetings from Portugal!","Bonjour du Portugal !","¡Un abrazo desde Portugal!"])],
  [word(["Outra vez?!","Again?!","Encore ?!","¿Otra vez?!"]),word(["Há jogos, música, um terminal e até um armazém.","There are games, music, a terminal and even a warehouse.","Il y a des jeux, de la musique, un terminal et même un entrepôt.","Hay juegos, música, una terminal y hasta un almacén."]),word(["E o teu programa favorito é DESLIGAR.EXE.","And your favourite program is SHUTDOWN.EXE.","Et votre programme préféré, c’est ARRÊT.EXE.","Y tu programa favorito es APAGAR.EXE."]),word(["Também saltas para o fim dos filmes?","Do you skip to the end of films too?","Vous passez aussi directement à la fin des films ?","¿También te saltas las películas para ver el final?"])],
  [word(["Fui consultar os registos.","I checked the logs.","J’ai consulté les journaux.","He consultado los registros."]),word(["O utilizador passou a tarde a tentar desligar um computador virtual.","The user spent the afternoon trying to shut down a virtual computer.","Le visiteur a passé l’après-midi à essayer d’éteindre un ordinateur virtuel.","El visitante se pasó la tarde intentando apagar un ordenador virtual."]),word(["O computador virtual passou a tarde a tentar perceber porquê.","The virtual computer spent the afternoon wondering why.","L’ordinateur virtuel a passé l’après-midi à se demander pourquoi.","El ordenador virtual se pasó la tarde preguntándose por qué."])],
  [word([">:(   SEIS vezes.",">:(   SIX times.",">:(   SIX fois.",">:(   SEIS veces."]),word(["Já não estou zangado. Estou impressionado.","I’m impressed.","Je suis impressionné.","Estoy impresionado."]),word(["Se isto fosse uma entrevista, já tinhas passado no teste de persistência.","If this were an interview, you’d have passed the persistence test.","En entretien, vous auriez déjà réussi le test de persévérance.","Si esto fuera una entrevista, ya habrías pasado la prueba de perseverancia."])],
  [word(["Tentativa 7 · O número da sorte!","Attempt 7 · Lucky number!","Essai 7 · Le chiffre porte-bonheur !","Intento 7 · ¡El número de la suerte!"]),word(["Vou contar até 1337 para celebrar.","I’ll count to 1337 to celebrate.","Je vais compter jusqu’à 1337 pour fêter ça.","Voy a contar hasta 1337 para celebrarlo."]),'1, 2, 3, 4, 5, 6, 7…',word(["Sabes que mais? Vamos saltar para o reinício.","You know what? Let’s go straight to the restart.","Et si on passait au redémarrage ?","¿Sabes qué? Vamos directamente al reinicio."])],
  [word(["Pronto, desisto. Ganhaste.","Fine. I give up. You win.","Bon, j’abandonne. Vous avez gagné.","Vale, me rindo. Has ganado."]),word(["A desligar…","Shutting down…","Arrêt en cours…","Apagando…"]),word(["Espera. Estás a tentar encontrar todas as mensagens?","Wait. Are you trying to find all the messages?","Une seconde. Vous cherchez tous les messages ?","Espera. ¿Estás intentando encontrar todos los mensajes?"]),word(["APANHEI-TE!","GOT YOU!","JE VOUS AI EU !","¡TE PILLÉ!"])],
  [word(["Disquete 9 encontrada.","Disk 9 found.","Disquette 9 trouvée.","Disquete 9 encontrado."]),word(["A carregar NEVER_GIVE_UP.EXE…","Loading NEVER_GIVE_UP.EXE…","Chargement de PERSÉVÉRER.EXE…","Cargando NO_RENDIRSE.EXE…"]),word(["Regra n.º 1 do Pedro OS","Pedro OS rule number one","Première règle de Pedro OS","Primera regla de Pedro OS"]),word(["Nunca desistir. Nunca te deixar desligar.","Never give up. Never let you shut down.","Ne jamais abandonner. Ne jamais vous laisser éteindre.","Nunca rendirse. Nunca dejarte apagar."])],
  [word(["Dez tentativas. Respeito.","Ten attempts. Respect.","Dix essais. Respect.","Diez intentos. Mis respetos."]),word(["★  Botão de Ouro desbloqueado  ★","★ Golden Button unlocked ★","★ Bouton d’or débloqué ★","★ Botón de oro desbloqueado ★"]),word(["Desta vez sou eu que me despeço.","This time I’ll say goodbye.","Cette fois, c’est moi qui te dis au revoir.","Esta vez me despido yo."]),word(["Obrigado por ficares até ao fim. Até já!","Thanks for staying until the end. See you soon!","Merci d’être resté jusqu’au bout. À bientôt !","Gracias por quedarte hasta el final. ¡Hasta pronto!"])]
];
function startGag(){
  hideScenes();stopMusic();
  const attempt=awards?.next();
  const turn=attempt?(attempt-1)%listJokes().length:(Number(read('turn'))||localTurn)%listJokes().length;
  localTurn=turn+1;
  write('turn',turn+1);
  desk.hidden=true;syncPlayers();room.hidden=true;gag.hidden=false;
  const lines=listJokes()[turn],box=$('#gagtext');
  box.replaceChildren();$('#round').textContent=word(["N.º ","No. ","Nº ","N.º "])+String(attempt||turn+1).padStart(2,'0');
  $('#reallyOff').focus({preventScroll:true});
  gag.classList.toggle('signing-out',!reduce.matches);
  if(!reduce.matches){
    [880,659.26,554.37,440,293.66].forEach((hz,index)=>tone(hz,1.1,index*.105,.042));
    later(()=>gag.classList.remove('signing-out'),1410);
  }
  let delay=1540;
  lines.forEach((line,i)=>{
    const add=()=>{const p=document.createElement('p');box.append(p);typeIn(p,line,0,Math.max(14,Math.min(29,930/line.length)),true)};
    if(reduce.matches)add();else {later(add,delay);delay+=320+Math.ceil(line.length*Math.max(14,Math.min(29,930/line.length))*1.14)}
  });
  const button=$('#reboot');
  const end=turn===9;
  button.textContent=end?word(["Voltar ao ambiente","Return to desktop","Retour au bureau","Volver al escritorio"]):word(["Reiniciar agora","Restart now","Redémarrer maintenant","Reiniciar ahora"]);
  // A new souvenir stays on screen until the visitor chooses either exit.
  if(attempt===3||attempt===10){awards.award(attempt);return}
  if(!reduce.matches){
    const tick=n=>{
      if(!n){if(end)turnOff();else restart();return}
      if(!end)button.textContent=word(["Reiniciar","Restart","Redémarrer","Reiniciar"])+' ('+n+')';
      later(()=>tick(n-1),1000)
    };
    later(()=>tick(4),delay);
  }
}
function restart(){
  window.POAudio?.monitor('restart');
  hideScenes();boot.hidden=false;
  later(()=>{const id=front();show(id==='portfolio'?state.page:id||'desktop',true)},reduce.matches?0:680)
}
$('#reboot').onclick=restart;$('#reallyOff').onclick=turnOff;
modal.onclose=()=>{if(modal.returnValue==='off')startGag();else if(modal.returnValue==='gold'&&awards?.gold())turnOff();else {start.focus();syncPlayers()}};
window.addEventListener('hashchange',()=>{if(modal.open)modal.close('cancel');show(locationId())});
let resizing=0;
window.addEventListener('resize',()=>{
 if(!desk.hidden&&!resizing)resizing=requestAnimationFrame(()=>{
    resizing=0;placeAll();draw();
 });
});
$('.pages').onscroll=e=>{if(!desk.hidden&&!$('#portfolio').hidden){state.scroll=e.target.scrollTop;save()}};
document.addEventListener('keydown',e=>{
  if(document.querySelector('#locales[open]')||modal.open||e.defaultPrevented||window.POAudio?.open||e.target.closest?.('#mixbox'))return;
  if(!gag.hidden){if(e.key==='Escape')turnOff();return}
  if(!login.hidden){
    if(e.key==='Escape')$('#exitLogin').click();
    if(e.key==='Enter'&&e.target===document.body)$('#enter').click();
    return;
  }
  if(!bios.hidden){
    if(e.key==='Escape'){launch('perfil');return}
    if(e.key==='Tab')holdBoot();
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();holdBoot();highlight(selection+(e.key==='ArrowDown'?1:-1));choices[selection].focus();
    }else if(e.key==='Enter'&&e.target!==$('#fast')){
      e.preventDefault();launch(choices[selection].dataset.boot)
    }
    return;
  }
  if(!boot.hidden&&e.key==='Enter'&&e.target.id==='skipWindows')return;
  if(!boot.hidden||room.classList.contains('starting')){
    if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();address('perfil',true);show('perfil')}
    return;
  }
  if(!room.hidden&&e.key==='Enter'&&e.target===document.body){e.preventDefault();power();return}
  if(desk.hidden)return;
  if(!menu.hidden){
    const items=[...menu.querySelectorAll('a,button')];
    if(e.key==='Escape'){setMenu(false);start.focus()}
    if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();items[(items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}
    return;
  }
  if(e.key==='Escape'&&front()&&!gameIds.includes(front())&&!e.target.closest('#messageForm'))hideApp(front(),true);
  if(front()==='calc'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    const k=({'Enter':'=','Backspace':'⌫',',':'.','*':'×','/':'÷','Delete':'C'})[e.key]||e.key;
    if(e.key==='Enter'&&e.target.tagName==='BUTTON')return;
    if(keys.includes(k)){e.preventDefault();calc(k)}
  }
});
function clock(){let d=new Date();$('#clock').textContent=d.toLocaleTimeString(word(["pt-PT","en-GB","fr-FR","es-ES"]),{hour:'2-digit',minute:'2-digit'});setTimeout(clock,60050-d.getSeconds()*1000)}
clock();
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}};
document.onfullscreenchange=()=>$('#full').setAttribute('aria-pressed',String(!!document.fullscreenElement));
// Aplicações locais. Nenhum comando é transmitido ao sistema operativo.
const notes=$('#note textarea');
notes.value=read('note')||'';
notes.oninput=()=>{$('#note .status').textContent=write('note',notes.value)?word(["Guardado neste separador","Saved in this tab","Enregistré dans cet onglet","Guardado en esta pestaña"]):word(["Apenas em memória","In memory only","En mémoire uniquement","Solo en memoria"])};
const keys=['C','⌫','%','÷','7','8','9','×','4','5','6','-','1','2','3','+','±','0','.','='];
let machine=read('calc')||{n:'0'};
function display(){ $('#calc output').textContent=machine.n.replace('.',word([",",".",",",","]));write('calc',machine) }
function calc(k){
  let {n,a,op,next}=machine;
  if(k==='C'||n===word(["Erro","Error","Erreur","Error"])){machine={n:'0'};display();return}
  let v=Number(n);
  if(/^[0-9.]$/.test(k)){
    if(next||n==='0'&&k!=='.')n='';
    if(n.length<15&&!(k==='.'&&n.includes('.')))n+=k;
    if(n==='.')n='0.';next=false;
  }else if(k==='⌫'){n=next?'0':n.slice(0,-1);if(!n||n==='-')n='0';next=false}
  else if(k==='±'||k==='%')n=String(k==='±'?-v:v/100);
  else{
    if(op&&!next){
      v=({'+':a+v,'-':a-v,'×':a*v,'÷':a/v})[op];
      n=Number.isFinite(v)?String(Number(v.toPrecision(12))):word(["Erro","Error","Erreur","Error"]);
    }
    a=v;op=k==='='?null:k;next=true;
  }
  machine={n,a,op,next};display();
}
keys.forEach(k=>$('.keys').append(button(k==='.'?word([",",".",",",","]):k,k,()=>calc(k))));display();
const log=$('.console div'),cmd=$('#cmd');
if(read(word(["log-pt","log-en","log-fr","log-es"])))log.textContent=read(word(["log-pt","log-en","log-fr","log-es"]));
$('.console form').onsubmit=e=>{
  e.preventDefault();let input=cmd.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');cmd.value='';
  const aliases={[word(["cobrinha","snake","serpent","serpiente"])]:"snake",[word(["minas","mines","mines","minas"])]:"mines",[word(["perfil","profile","profil","perfil"])]: "perfil", [word(["projetos","projects","projets","proyectos"])]: "projetos", [word(["sistemas","systems","systemes","sistemas"])]: "sistemas", [word(["software","software","logiciels","software"])]: "software", [word(["estudos","studies","etudes","estudios"])]: "estudos", [word(["infraestrutura","infrastructure","infrastructure","infraestructura"])]: "infraestrutura", [word(["logistica","logistics","logistique","logistica"])]: "logistica", "media": "media", "hitori": "hitori", [word(["competencias","skills","competences","competencias"])]: "competencias", [word(["percurso","career","parcours","trayectoria"])]: "percurso", [word(["formacao","education","formation","formacion"])]: "formacao", [word(["curriculo","cv","cv","cv"])]: "curriculo", [word(["contacto","contact","contact","contacto"])]: "contacto", [word(["inventario","inventory","inventaire","inventario"])]: "inventario", [word(["rede","network","reseau","red"])]: "rede", [word(["jogos","games","jeux","juegos"])]: "jogos", "doom": "doom", "trail": "trail", "scrabble": "scrabble", "minecraft": "minecraft", "wordle": "wordle", "arcade": "arcade", [word(["music","music","musique","musica"])]: "music", "paint": "paint", [word(["calc","calc","calcul","calculadora"])]: "calc", [word(["note","notes","notes","notas"])]: "note", [word(["computer","computer","ordinateur","equipo"])]: "computer", [word(["creditos","credits","credits","creditos"])]: "creditos"};
  const commands={
   [word(['ajuda','help','aide','ayuda'])]:'dir · '+Object.keys(aliases).join(' · ')+word([" · data · hora · limpar"," · date · time · clear"," · date · heure · effacer"," · fecha · hora · borrar"]),
   dir:Object.keys(aliases).map(k=>k.toUpperCase()).join('   '),[word(['data','date','date','fecha'])]:new Date().toLocaleDateString(word(["pt-PT","en-GB","fr-FR","es-ES"])),[word(['hora','time','heure','hora'])]:new Date().toLocaleTimeString(word(["pt-PT","en-GB","fr-FR","es-ES"]))
  };
  const id=Object.hasOwn(aliases,input)?aliases[input]:input;
  const launch=pages.includes(id)||Object.hasOwn(apps,id);
  log.textContent=input===word(["limpar","clear","effacer","borrar"])?'':(log.textContent+'\nC:\\> '+input+'\n'+(launch?word(["A abrir…","Opening…","Ouverture…","Abriendo…"]):Object.prototype.hasOwnProperty.call(commands,input)?commands[input]:word(["Comando desconhecido. Escreve ajuda.","Unknown command. Type help.","Commande inconnue. Tapez aide.","Comando desconocido. Escribe ayuda."]))).slice(-4000);
  write(word(["log-pt","log-en","log-fr","log-es"]),log.textContent);cmd.scrollIntoView({block:'nearest'});
  if(launch)navigate(id);
};
let ctx,pen=null,colour='#10131b',origin,previous;
const paper=$('#paint canvas'),back=[],ahead=[],thickness=$('#sizePaint'),instrument=$('#instrument');
function white(){ctx.fillStyle='#fff';ctx.fillRect(0,0,640,420)}
function buttonsPaint(){$('#undo').disabled=!back.length;$('#redo').disabled=!ahead.length}
function initPaint(){
 if(ctx)return;
 ctx=paper.getContext('2d',{willReadFrequently:true});ctx.lineCap='round';ctx.lineJoin='round';
 white();buttonsPaint();
 const src=read('drawing');if(src){let img=new Image();img.onload=()=>{if(!back.length&&!ahead.length&&pen===null)ctx.drawImage(img,0,0)};img.src=src}
}
function savePaint(){buttonsPaint();try{write('drawing',paper.toDataURL())}catch{}}
function frame(){return ctx.getImageData(0,0,640,420)}
function snapshot(){
 if(back.length>=((wide.matches)?14:7))back.shift();
 back.push(frame());ahead.length=0;buttonsPaint()
}
function restorePaint(from,to){if(!from.length||pen!=null)return;to.push(frame());ctx.putImageData(from.pop(),0,0);savePaint()}
function point(e){let r=paper.getBoundingClientRect();return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*420/r.height]}
function setColor(c,b){
 colour=c;$('#custom').value=c;
 all('.palette button').forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
 if(instrument.value==='rubber')instrument.value='brush'
}
for(const c of ['#10131b','#ffffff','#ff3424','#ff9b19','#fff02a','#108750','#1b81ec','#1a168c','#bb43bf']){
 const label=[word(["Preto","Black","Noir","Negro"]),word(["Branco","White","Blanc","Blanco"]),word(["Vermelho","Red","Rouge","Rojo"]),word(["Laranja","Orange","Orange","Naranja"]),word(["Amarelo","Yellow","Jaune","Amarillo"]),word(["Verde","Green","Vert","Verde"]),word(["Azul","Blue","Bleu","Azul"]),word(["Azul escuro","Dark blue","Bleu foncé","Azul oscuro"]),word(["Roxo","Purple","Violet","Morado"])][$('.palette').childElementCount];
 const b=button('',label,()=>setColor(c,b));b.style.background=c;b.setAttribute('aria-pressed',String(c===colour));$('.palette').append(b)
}
$('#custom').oninput=e=>setColor(e.target.value);
thickness.oninput=()=>$('#sizeOutput').textContent=thickness.value+' px';
function fillPaint(x,y){
 const frame=ctx.getImageData(0,0,640,420),data=new Uint32Array(frame.data.buffer),start=y*640+x;
 const old=data[start], rgb=colour.slice(1).match(/../g).map(v=>parseInt(v,16));
 const next=new Uint32Array(Uint8Array.from([...rgb,255]).buffer)[0];
 if(old===next)return;
 snapshot();
 const queue=new Int32Array(data.length);
 let head=0,end=0;
 function add(p){if(data[p]===old){data[p]=next;queue[end++]=p}}
 add(start);
 while(head<end){
   const p=queue[head++];if(p%640)add(p-1);if(p%640!==639)add(p+1);
   if(p>=640)add(p-640);if(p<data.length-640)add(p+640)
 }
 ctx.putImageData(frame,0,0);savePaint()
}
function drawMark(e){
 if(pen!==e.pointerId)return;
 const [x,y]=point(e),[a,b]=origin,type=instrument.value;
 ctx.lineWidth=+thickness.value;ctx.strokeStyle=type==='rubber'?'#ffffff':colour;
 ctx.beginPath();
 if(type==='brush'||type==='rubber'){ctx.moveTo(...previous);ctx.lineTo(x+.001,y+.001);previous=[x,y]}
 else{
  ctx.putImageData(back[back.length-1],0,0);
  if(type==='line'){ctx.moveTo(a,b);ctx.lineTo(x,y)}
  else if(type==='rect'||type==='fullrect')ctx.rect(a,b,x-a,y-b);
  else ctx.ellipse((a+x)/2,(b+y)/2,Math.abs(a-x)/2,Math.abs(b-y)/2,0,0,2*Math.PI);
 }
 if(type.startsWith("full")){ctx.fillStyle=colour;ctx.fill()}else ctx.stroke()
}
paper.onpointerdown=e=>{
 if(pen!==null||e.button!==0)return;
 initPaint();
 if(['pick','fill'].includes(instrument.value)){
  e.preventDefault();
  const [a,b]=point(e),x=Math.max(0,Math.min(639,Math.floor(a))),y=Math.max(0,Math.min(419,Math.floor(b)));
  if(instrument.value==='fill')fillPaint(x,y);
  else{
   const c='#'+[...ctx.getImageData(x,y,1,1).data.slice(0,3)].map(v=>v.toString(16).padStart(2,'0')).join('');
   setColor(c);instrument.value='brush'
  }
  return
 }
 snapshot();pen=e.pointerId;paper.setPointerCapture(pen);origin=previous=point(e);drawMark(e)
};
paper.onpointermove=drawMark;paper.onpointerup=drawMark;
paper.onlostpointercapture=()=>{pen=null;savePaint()};
$('#clear').onclick=()=>{initPaint();snapshot();white();savePaint()};
$('#undo').onclick=()=>restorePaint(back,ahead);$('#redo').onclick=()=>restorePaint(ahead,back);
$('#save').onclick=e=>{initPaint();e.currentTarget.href=paper.toDataURL()};
document.addEventListener('keydown',e=>{
 if(!desk.hidden&&!modal.open&&!window.POAudio?.open&&front()==='paint'&&(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'#redo':'#undo').click()
 }
});


window.addEventListener('po-language',()=>{
  apps=loadApps();dirName=dirNames();
  for(const [id,[name]] of Object.entries(apps)){
    const w=el(id),task=el('task-'+id),bar=w.querySelector(':scope > .title');
    w.setAttribute('aria-label',name);bar.querySelector('strong').textContent=name;
    const label=(node,t)=>{node.title=t;node.setAttribute('aria-label',t)};
    const names=[word(["Minimizar","Minimise","Réduire","Minimizar"]),word(["Maximizar ou restaurar","Maximise or restore","Agrandir ou restaurer","Maximizar o restaurar"]),word(["Fechar","Close","Fermer","Cerrar"])];
    bar.querySelectorAll('button').forEach((b,i)=>label(b,names[i]));
    label(task,name);task.querySelector('span').textContent=name;
    const ref='#'+(id==='portfolio'?'perfil':id);
    for(const node of all('#shortcuts a,#programs a'))if(node.hash===ref)node.querySelector('span').textContent=name;
  }
  updatePath();
  $('#portfolio .status').textContent='Pedro Oliveira  ·  '+(state.page==='perfil'?word(["Sistemas e Infraestrutura","Systems and Infrastructure","Systèmes et infrastructure","Sistemas e infraestructura"]):el(state.page).querySelector('h2').textContent);
  display();
  const decimal=$('.keys button[aria-label="."]');if(decimal)decimal.textContent=document.documentElement.lang==='en'?'.':',';
  const labels=[["Preto","Branco","Vermelho","Laranja","Amarelo","Verde","Azul","Azul escuro","Roxo"],["Black","White","Red","Orange","Yellow","Green","Blue","Dark blue","Purple"],["Noir","Blanc","Rouge","Orange","Jaune","Vert","Bleu","Bleu foncé","Violet"],["Negro","Blanco","Rojo","Naranja","Amarillo","Verde","Azul","Azul oscuro","Morado"]];
  all('.palette button').forEach((b,i)=>{b.title=word(labels)[i];b.setAttribute('aria-label',b.title)});
});
let sound=!!window.POAudio?.effects;
const tone=(...args)=>window.POAudio?.tone(...args);
document.addEventListener('po-mix',()=>{sound=!!window.POAudio?.effects;syncPlayers()});
function stopMusic(){window.PODisc?.stop()}

if('onpointerdown' in window&&window.matchMedia){
  document.documentElement.classList.add('ready');
  show(locationId(),true);
}
})();



})();
