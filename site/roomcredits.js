/* The two desk links are independent of the OS window manager. Read the
   current language's credits and CV links when the book opens. */
(()=>{
'use strict';
const links='#room .bottom a:is([href="#creditos"],[href="#curriculo"])';
const book=document.createElement('dialog');
book.id='office-book';
book.className='room-card';
book.setAttribute('aria-labelledby','office-book-title');
book.innerHTML='<button class="leaf-close" type="button" autofocus>×</button>'+
 '<div class="ob-leaves"><div class="ob-cover"><h2 id="office-book-title"></h2>'+
 '<svg viewBox="0 0 174 158" fill="none" stroke="#204840" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
 '<g class="ob-monitor"><rect x="28" y="12" width="118" height="90" rx="8" fill="#edc578"/><rect x="40" y="23" width="94" height="60" rx="5" fill="#204840"/>'+
 '<path d="m55 43 10 10-10 10m21 0h19" stroke="#fff4cc"/><path d="M40 93h10m74 0h10"/>'+
 '<path d="M22 103h130v25H22zM24 134h126l12 15H12z" fill="#fff5dc"/><path d="M35 116h32m54 0h13M32 141h110" stroke-dasharray="4 6"/></g>'+
 '<g class="ob-paper"><path d="M50 19 24 26l24 125 96-18-8-34" fill="#edc578"/><path d="M50 8h70l27 27v96H50z" fill="#fff5dc"/>'+
 '<path d="M120 8v27h27M67 83h61M67 97h61M67 112h36M106 52h22m-22 13h22"/><circle cx="80" cy="40" r="10" fill="#edc578"/><path d="M63 66c0-20 34-20 34 0z" fill="#edc578"/></g></svg>'+
 '<small>Pedro Oliveira</small></div><div class="ob-leaf"><div class="ob-reading" tabindex="0"></div>'+
 '<div class="ob-paging"><button type="button">←</button><output></output><button type="button">→</button></div></div></div>';
document.body.appendChild(book);
const find=s=>book.querySelector(s),paper=find('.ob-reading'),paging=find('.ob-paging');
const [previous,counter,next]=paging.children;
let opener,section,page=0,start;
const labels={
 pt:['Fechar','Página anterior','Página seguinte'],en:['Close','Previous page','Next page'],
 fr:['Fermer','Page précédente','Page suivante'],es:['Cerrar','Página anterior','Página siguiente']
};
function render(){
 const source=document.getElementById(section);
 if(!source)return;
 const lang=document.documentElement.lang;
 const [closeLabel,backLabel,nextLabel]=labels[lang.slice(0,2)]||labels.pt;
 book.lang=lang;
 find('.leaf-close').setAttribute('aria-label',closeLabel);
 previous.setAttribute('aria-label',backLabel);
 next.setAttribute('aria-label',nextLabel);
 const title=source.querySelector('h2')?.textContent||opener.textContent;
 find('h2').textContent=title;
 paper.setAttribute('aria-label',title);
 const cv=section==='curriculo';
 book.dataset.section=section;
 paging.hidden=cv;
 if(cv){
  const rows=source.querySelectorAll('.cv-row');
  paper.replaceChildren(...Array.from(rows.length?rows:source.querySelectorAll('.document'),el=>el.cloneNode(true)));
 }else{
  const elements=Array.from(source.querySelectorAll('.roll > :not(img)'));
  const split=elements.indexOf(elements.filter(el=>el.tagName==='H3')[3]);
  paging.hidden=split<1;
  if(paging.hidden)page=0;
  const content=paging.hidden?elements:page?elements.slice(split):elements.slice(0,split);
  paper.replaceChildren(...content.map(el=>el.cloneNode(true)));
  counter.textContent='0'+(page+1)+' / 02';
 }
 for(const element of paper.querySelectorAll('[id]'))element.removeAttribute('id');
 paper.scrollTop=0;
}
function turn(){
 if(paging.hidden)return;
 page=1-page;
 render();
}
function dismiss(){
 if(book.close)book.close();
 else{book.removeAttribute('open');book.dispatchEvent(new Event('close'))}
}
function refresh(){
 document.querySelectorAll(links).forEach(a=>{
  a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-controls',book.id)
 });
 if(book.open)render()
}
window.PORefreshCredits=refresh;
refresh();
document.addEventListener('click',e=>{
 const link=e.target.closest(links);
 if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.closest('#room').hidden)return;
 section=link.hash.slice(1);
 if(!document.getElementById(section))return;
 e.preventDefault();e.stopPropagation();
 if(book.open)return;
 opener=link;page=0;
 window.POAudio?.close?.(false);
 render();
 if(book.showModal)book.showModal();else{book.setAttribute('open','');find('.leaf-close').focus()}
 window.poScene?.hold?.(true)
},true);
book.addEventListener('close',()=>{
 const room=document.getElementById('room');
 if(room&&!room.hidden){
  (opener?.isConnected?opener:room.querySelector('.bottom [href="#'+section+'"]'))?.focus({preventScroll:true})
 }
 window.poScene?.hold?.(false);
 opener=start=null;paper.replaceChildren()
});
book.addEventListener('click',e=>{
 if(e.target.closest('.leaf-close')){dismiss();return}
 if(e.target!==book)return;
 const r=book.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
});
book.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.key==='Escape'){e.preventDefault();dismiss()}
 else if(!paging.hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();turn()}
});
previous.onclick=next.onclick=turn;
paper.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
paper.ontouchcancel=()=>{start=null};
paper.ontouchend=e=>{
 if(start&&Math.abs(start.clientX-e.changedTouches[0].clientX)>62&&Math.abs(start.clientY-e.changedTouches[0].clientY)<38)turn();
 start=null
};
})();
