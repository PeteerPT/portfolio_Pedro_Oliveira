'use strict';
(()=>{
 const locales={pt:['Português','Idioma','Fechar','Não foi possível mudar de idioma.'],en:['English','Language','Close','Could not switch language.'],fr:['Français','Langue','Fermer','Impossible de changer de langue.'],es:['Español','Idioma','Cerrar','No se pudo cambiar el idioma.']};
 const current=()=>document.documentElement.lang.slice(0,2);
 const light=document.body.classList.contains('light');
 const filename=l=>(light?(l==='pt'?'leve':'leve-'+l):l)+'.html';
 const controls='.top .language, .locale-change, #lightlanguage';
 // Hold the original text nodes, never replace running apps or form controls.
 const roots='body > :is(#room,#bios,#boot,#login,#gag,#desktop,dialog.raised,#plain)';
 function collect(root){
  const nodes=root.nodeType===9?[...root.querySelectorAll(roots)].flatMap(el=>[el,...el.querySelectorAll('*')]):[...root.querySelectorAll('*')];
  return nodes.map(el=>({el,words:[...el.childNodes].filter(n=>n.nodeType===3&&n.data.trim())}));
 }
 function bind(root){
  const original=collect(root);
  return doc=>{
   const fresh=collect(doc);
   if(original.length!==fresh.length||original.some(({el,words},i)=>el.tagName!==fresh[i].el.tagName||words.length!==fresh[i].words.length))throw Error('Locale structure mismatch');
   original.forEach(({el,words},i)=>{
    const target=fresh[i];
    words.forEach((text,j)=>{if(text.data!==target.words[j].data)text.data=target.words[j].data});
    for(const attr of ['aria-label','alt','title','placeholder','data-label','data-title']){
     const v=target.el.getAttribute(attr);if(v!==null&&el.getAttribute(attr)!==v)el.setAttribute(attr,v);
    }
    const href=target.el.getAttribute('href');
    if(href&&/^([a-z-]+)\.html/.test(href)&&!el.matches(controls))el.setAttribute('href',href);
   });
  }
 }
 window.POLocale={bind};
 const patch=bind(document);
 const save=()=>{try{localStorage.setItem('po95v7.language',current())}catch{}};
 save();
 const menu=document.createElement('dialog');
 menu.id='locales';menu.setAttribute('aria-labelledby','lang-label');
 menu.innerHTML='<header><strong id="lang-label"></strong><button type="button" class="raised">×</button></header><nav></nav><output role="status"></output>';
 const close=menu.querySelector('button'),list=menu.querySelector('nav'),status=menu.querySelector('output');
 let anchor=null,pending=null;
 for(const [code,[name]] of Object.entries(locales)){
  const b=document.createElement('button');b.type='button';b.dataset.code=code;b.lang=code;b.textContent=name;
  b.onclick=()=>select(code);list.append(b)
 }
 function update(){
  const l=current();document.getElementById('lang-label').textContent=locales[l][1];close.setAttribute('aria-label',locales[l][2]);
  for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.code===l));
 }
 function dismiss(){
  pending?.abort();
  if(menu.open)menu.close();
 }
 close.onclick=dismiss;
 menu.onclose=()=>{pending?.abort();anchor?.focus({preventScroll:true})};
 menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
 menu.addEventListener('keydown',e=>e.stopPropagation());
 // Appended after the existing shutdown dialog, which stays first in DOM order.
 document.body.append(menu);
 function place(){
  const r=anchor.getBoundingClientRect(),width=menu.offsetWidth,h=menu.offsetHeight;
  const x=Math.max(9,Math.min(innerWidth-width-9,r.left+r.width/2-width/2));
  const y=r.top>innerHeight/2?r.top-h-8:r.bottom+8;
  menu.style.left=x+'px';menu.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
 }
 window.addEventListener('resize',()=>{if(menu.open)place()});
 document.querySelectorAll(controls).forEach(link=>{link.setAttribute('aria-haspopup','dialog');link.setAttribute('aria-controls',menu.id)});
 document.addEventListener('click',e=>{
  const link=e.target.closest(controls);if(!link||!menu.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();e.stopImmediatePropagation();
  anchor=link;menu.classList.toggle('office',!!link.closest('#room'));status.textContent='';update();
  menu.showModal();place();list.querySelector('[aria-pressed=true]').focus({preventScroll:true});
 },true);
 async function select(code){
  if(pending)return;
  if(code===current()){dismiss();return}
  const signal=(pending=new AbortController()).signal;
  const timer=setTimeout(()=>pending?.abort(),8000);
  status.textContent='…';menu.setAttribute('aria-busy','true');
  try{
   const res=await fetch(filename(code),{mode:'same-origin',signal});
   if(!res.ok)throw Error('Locale unavailable');
   const doc=new DOMParser().parseFromString(await res.text(),'text/html');
   if(signal.aborted||!menu.open)return;
   if(doc.documentElement.lang.slice(0,2)!==code)throw Error('Locale mismatch');
   patch(doc);
   document.documentElement.lang=doc.documentElement.lang;document.title=doc.title;
   history.replaceState(history.state,'',filename(code)+location.search+location.hash);
   save();window.dispatchEvent(new CustomEvent('po-language',{detail:code}));
   window.PORefreshCredits?.();dismiss();
  }catch{if(menu.open){status.textContent=locales[current()][3];place()}}
  finally{clearTimeout(timer);pending=null;menu.removeAttribute('aria-busy')}
 }
 window.addEventListener('popstate',()=>{
  if(menu.open)dismiss();
  if(/\/(?:leve(?:-en|-fr|-es)?|pt|en|fr|es)(\.html)?$/.test(location.pathname))
   history.replaceState(history.state,'',filename(current())+location.search+location.hash)
 });
})();
