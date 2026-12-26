'use strict';
(()=>{
 const form=document.getElementById('messageForm');if(!form)return;
 const phrases={
 pt:['A enviar…','O serviço de correio aceitou a mensagem. Obrigado pelo contacto!','Preenche este campo.','Não foi possível confirmar o envio. A mensagem continua aqui.','Atingiste o limite de mensagens. Tenta mais tarde.','Verifica os campos da mensagem.'],
 en:['Sending…','The email service accepted your message. Thank you!','Please fill in this field.','Could not confirm sending. Your message is still here.','Message limit reached. Try again later.','Check the message fields.'],
 fr:['Envoi en cours…','Le service de messagerie a accepté votre message. Merci !','Veuillez remplir ce champ.','Envoi non confirmé. Votre message est conservé ici.','Limite de messages atteinte. Réessayez plus tard.','Vérifiez les champs du message.'],
 es:['Enviando…','El servicio de correo ha aceptado el mensaje. ¡Gracias!','Rellena este campo.','No se ha podido confirmar el envío. El mensaje sigue aquí.','Has alcanzado el límite de mensajes. Inténtalo más tarde.','Revisa los campos del mensaje.']
 };
 const btn=form.querySelector('button'),info=document.getElementById('sendInfo'),result=document.getElementById('feedback');
 const fields=[...form.querySelectorAll('input,textarea')],field=k=>form.elements.namedItem(k).value.trim();
 const notices={
  pt:['O envio está indisponível. Podes contactar-me pelo LinkedIn.','Envio via Resend. Uso os teus dados para responder. Evita informação sensível.','A verificar o serviço de correio…'],
  en:['Sending is unavailable. You can reach me on LinkedIn.','Sent via Resend. I use your details to reply. Please avoid sensitive information.','Checking the email service…'],
  fr:['L’envoi est indisponible. Vous pouvez me contacter sur LinkedIn.','Envoi via Resend. J’utilise vos données pour vous répondre. Évitez les informations sensibles.','Vérification du service de messagerie…'],
  es:['El envío no está disponible. Puedes contactar conmigo por LinkedIn.','Envío mediante Resend. Uso tus datos para responderte. Evita información sensible.','Comprobando el servicio de correo…']
 };
 let busy=false,enabled=false,checking=false,state=null,visible=false,lastCheck=0;
 const t=i=>phrases[document.documentElement.lang.slice(0,2)][i];
 function report(i){state=i;result.className=i>1?'failure':'';result.textContent=i===null?'':t(i)}
 function display(){
  btn.disabled=busy||!enabled||checking;
  info.firstChild.data=notices[document.documentElement.lang.slice(0,2)][checking?2:enabled?1:0];
  fields.forEach(f=>f.readOnly=busy)
 }
 form.hidden=false;document.getElementById('noMail').hidden=true;display();
 window.addEventListener('po-language',()=>{display();report(state);for(const f of fields)f.setCustomValidity('')});
 for(const f of fields)f.addEventListener('input',()=>{f.setCustomValidity('');if(!busy)report(null)});
 async function check(force=false){
  if(!visible||busy||checking||(!force&&Date.now()-lastCheck<30000))return;
  checking=true;display();
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),10000);
  try{
   const r=await fetch(form.action,{cache:'no-store',mode:'same-origin',redirect:'error',signal:c.signal});
   enabled=r.ok&&(await r.json()).enabled===true;
  }catch{enabled=false}
  finally{clearTimeout(timer);lastCheck=Date.now();checking=false;display()}
 }
 if(/^https?:$/.test(location.protocol)){
  if('IntersectionObserver' in window){
   new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;if(visible)check()}).observe(form)
  }else{visible=true;check()}
  window.addEventListener('online',()=>check(true));
  form.addEventListener('focusin',()=>{if(!enabled)check()});
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!enabled||busy||checking||field('website'))return;
  for(const f of fields)if(f.required&&!f.value.trim())f.setCustomValidity(t(2));
  if(!form.reportValidity())return;
  const data={name:field('name'),email:field('email'),company:field('company'),title:field('subject'),message:field('message'),website:''};
  busy=true;display();report(0);
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),21000);
  try{
   const r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',mode:'same-origin',body:JSON.stringify(data),signal:c.signal});
   if(r.status===200&&(await r.json()).sent===true){form.reset();report(1)}
   else {if(r.status===503)enabled=false;report(r.status===429?4:r.status===400?5:3)}
  }catch{report(3)}
  finally{clearTimeout(timer);busy=false;display();result.scrollIntoView({block:'nearest'})}
 });
})();
