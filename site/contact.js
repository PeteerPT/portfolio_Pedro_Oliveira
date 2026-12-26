'use strict';
(() => {
 const form=document.getElementById('messageForm');
 if(!form)return;
 const lang=()=>['pt','en','fr','es'].find(l=>document.documentElement.lang.slice(0,2)===l)||'pt';
 const words={
  verify:['Enviar código','Send code','Envoyer le code','Enviar código'],
  send:['Enviar mensagem','Send message','Envoyer le message','Enviar mensaje'],
  resend:['Reenviar código','Resend code','Renvoyer le code','Reenviar código'],
  label:['Código de 6 algarismos','6-digit code','Code à 6 chiffres','Código de 6 dígitos'],
  privacy:[
   'A Resend envia o código para ti e a mensagem para Pedro. Usamos o teu email para responder e identificadores pseudónimos para limitar envios em 24 h. Evita dados sensíveis.',
   'Resend emails you the code and delivers your message to Pedro. We use your email to reply and pseudonymous identifiers to limit requests over 24 hours. Avoid sensitive details.',
   'Resend t’envoie le code et transmet ton message à Pedro. Ton adresse sert à te répondre. Des identifiants pseudonymes limitent les envois sur 24 h. Évite les données sensibles.',
   'Resend te envía el código y entrega tu mensaje a Pedro. Usamos tu correo para responder e identificadores seudónimos para limitar los envíos en 24 h. Evita datos sensibles.'
  ],
  first:[
   'Primeiro, confirma o teu email. A mensagem só será enviada ao escolheres «Enviar mensagem».',
   'Verify your email first. Your message is only sent when you choose “Send message”.',
   'Confirme d’abord ton adresse e-mail. Pour envoyer ton message, choisis ensuite « Envoyer le message ».',
   'Primero confirma tu correo. El mensaje solo se enviará cuando elijas «Enviar mensaje».'
  ],
  checking:['A verificar o serviço de correio…','Checking the email service…','Vérification du service de messagerie…','Comprobando el servicio de correo…'],
  unavailable:['O envio está indisponível. Podes contactar-me pelo LinkedIn.','Sending is unavailable. You can reach me on LinkedIn.','L’envoi est indisponible. Tu peux me contacter sur LinkedIn.','El envío no está disponible. Puedes contactar conmigo por LinkedIn.'],
  required:['Preenche este campo.','Please fill in this field.','Remplis ce champ.','Rellena este campo.'],
  invalid:['Verifica os campos da mensagem.','Check the message fields.','Vérifie les champs du message.','Revisa los campos del mensaje.'],
  requesting:['A pedir o código…','Requesting a code…','Demande du code en cours…','Solicitando el código…'],
  requested:[
   'Consulta o teu email e introduz o código. A mensagem ainda não foi enviada.',
   'Check your email and enter the code. Your message has not been sent yet.',
   'Consulte tes e-mails et saisis le code. Ton message n’a pas encore été envoyé.',
   'Revisa tu correo e introduce el código. Tu mensaje aún no se ha enviado.'
  ],
  requestFailed:['Não foi possível confirmar o envio do código.','Could not confirm that the code was sent.','Envoi du code non confirmé.','No se ha podido confirmar el envío del código.'],
  sending:['A enviar a mensagem…','Sending your message…','Envoi du message en cours…','Enviando el mensaje…'],
  sent:['O serviço de correio aceitou a mensagem. Obrigado pelo contacto!','The email service accepted your message. Thank you!','Le service de messagerie a accepté ton message. Merci !','El servicio de correo ha aceptado el mensaje. ¡Gracias!'],
  uncertain:[
   'Não foi possível confirmar o envio. A mensagem continua aqui. O código pode já ter sido usado. Se decidires tentar de novo, pede outro código.',
   'Delivery to the email service was not confirmed. Your draft is still here. The code may have been used. Request a new one if you decide to try again.',
   'Envoi non confirmé. Ton brouillon est toujours ici. Le code est peut-être déjà utilisé. Si tu veux réessayer, demande un nouveau code.',
   'No se ha podido confirmar el envío. El borrador sigue aquí. El código podría haberse usado. Si decides volver a intentarlo, pide uno nuevo.'
  ],
  invalid_code:['Código incorreto. Confirma os seis algarismos do último email.','Incorrect code. Check the six digits in the latest email.','Code incorrect. Vérifie les six chiffres du dernier e-mail.','Código incorrecto. Comprueba los seis dígitos del último correo.'],
  expired:['A verificação expirou. Pede outro código.','Verification expired. Request a new code.','La vérification a expiré. Demande un nouveau code.','La verificación ha caducado. Solicita otro código.'],
  changed:['O email mudou. Pede um código para o novo endereço.','Email changed. Request a code for the new address.','Adresse modifiée. Demande un code pour la nouvelle adresse.','El correo ha cambiado. Solicita un código para la nueva dirección.'],
  rate_limited:['Atingiste o limite de pedidos.','Request limit reached.','Limite de demandes atteinte.','Has alcanzado el límite de solicitudes.'],
  too_fast:['Aguarda antes de voltar a tentar.','Wait before trying again.','Patiente avant de réessayer.','Espera antes de volver a intentarlo.'],
  duplicate:['Já recebemos um pedido igual. Não confirmámos um novo envio.','An identical request was already received. No new send was confirmed.','Une demande identique a déjà été reçue. Aucun nouvel envoi confirmé.','Ya se recibió una solicitud idéntica. No se ha confirmado otro envío.'],
  wait:['Aguarda {n}.','Wait {n}.','Patiente {n}.','Espera {n}.'],
  valid:['Código válido por mais {n}.','Code valid for another {n}.','Code valable encore {n}.','Código válido durante {n} más.'],
  again:['Novo código em {n} s.','New code in {n} s.','Nouveau code dans {n} s.','Nuevo código en {n} s.']
 };
 const t=(key,n='')=>words[key][['pt','en','fr','es'].indexOf(lang())].replace('{n}',n);
 const fields=[...form.querySelectorAll('input,textarea')];
 const field=k=>form.elements.namedItem(k).value.trim();
 const btn=form.querySelector('button[type="submit"]'),info=document.getElementById('sendInfo'),result=document.getElementById('feedback');
 const section=document.createElement('div');
 section.id='contactVerification';section.className='body';section.hidden=true;
 section.innerHTML='<label for="contactCode"></label><div class="send"><input id="contactCode" name="code" class="inset" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" spellcheck="false" aria-describedby="codeInfo"><button type="button" class="raised" id="resendCode"></button></div><small id="codeInfo"></small>';
 btn.id='sendContact';
 const btnText=btn.lastChild;
 const code=section.querySelector('input'),resend=section.querySelector('button'),codeInfo=section.querySelector('small');
 const row=btn.closest('.send');
 row.before(section);
 row.style.flexWrap='wrap';
 btn.style.maxWidth='100%';
 info.style.flex='1 1 235px';
 section.querySelector('.send').style.flexWrap='wrap';
 code.style.cssText='max-width:100%;flex:1 1 125px;min-width:0;letter-spacing:.24em;font:18px Consolas,monospace';
 codeInfo.style.cssText='display:block;margin-top:5px';
 btn.setAttribute('aria-describedby','sendInfo feedback');
 resend.setAttribute('aria-describedby','codeInfo');
 form.noValidate=true;
 form.hidden=false;
 document.getElementById('noMail').hidden=true;

 // Only the wait deadlines survive a reload. No draft, email, code, challenge or token is persisted.
 const storageKey='po95:contact:wait';
 const limits=['duplicate','rate_limited','too_fast'];
 let blockedUntil=0,reason='',resendAt=0;
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey));
  if(Number.isSafeInteger(saved?.resendAt))resendAt=saved.resendAt;
  if(Number.isSafeInteger(saved?.until)&&saved.until>Date.now()&&limits.includes(saved.reason)){
   blockedUntil=saved.until;reason=saved.reason;
  }
 }catch{}
 function remember(){
  try{
   if(Math.max(resendAt,blockedUntil)>Date.now())sessionStorage.setItem(storageKey,JSON.stringify({until:blockedUntil,reason,resendAt}));
   else sessionStorage.removeItem(storageKey);
  }catch{}
 }
 let visible=false,checking=false,busy=false,token='',tokenUntil=0,readyAt=0,lastCheck=0;
 let challenge=null,state='',timer,recoverAt=0;
 const seconds=until=>Math.max(0,Math.ceil((until-Date.now())/1000));
 const left=()=>seconds(Math.max(readyAt,blockedUntil,challenge?0:resendAt));
 const current=()=>token!==''&&Date.now()<tokenUntil;
 const network=/^https?:$/.test(location.protocol);
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
 function discard(){
  challenge=null;code.value='';code.setCustomValidity('');
 }
 function invalidated(){
  if(!challenge)return false;
  const why=field('email')!==challenge.email?'changed':Date.now()>=challenge.expires?'expired':'';
  if(!why)return false;
  discard();state=why;return true;
 }
 function display(){
  clearTimeout(timer);
  if(!busy)invalidated();
  if(blockedUntil&&blockedUntil<=Date.now()){blockedUntil=0;reason='';remember()}
  const ready=current(),wait=left(),retry=seconds(resendAt),locked=busy||checking||!ready||wait>0;
  btn.dataset.step=challenge?'send':'verify';
  if(btnText.data!==t(btn.dataset.step))btnText.data=t(btn.dataset.step);
  btn.disabled=locked;
  section.hidden=!challenge;code.disabled=!challenge;code.readOnly=busy;
  resend.disabled=locked||retry>0;
  fields.forEach(f=>f.readOnly=busy);
  text(section.querySelector('label'),t('label'));
  text(resend,t('resend'));
  if(challenge){
   const n=seconds(challenge.expires);
   const time=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
   text(codeInfo,t('valid',time)+(retry?' '+t('again',retry):''));
  }
  const notice=checking?t('checking'):!ready?t('unavailable'):(challenge||state==='sent'?'':t('first')+' ')+t('privacy');
  const duration=wait<120?wait+' s':[Math.floor(wait/3600),Math.floor(wait/60)%60,wait%60].map(n=>String(n).padStart(2,'0')).join(':');
  text(info,(wait?t('wait',duration)+' ':'')+notice);
  const msg=blockedUntil?reason:state;
  result.className=msg&&!['requesting','requested','sending','sent'].includes(msg)?'failure':'';
  text(result,msg?t(msg):'');
  if(!network||!visible||document.hidden||busy||checking)return;
  // Absolute deadlines avoid stale waits when a tab sleeps. No POST is ever scheduled here.
  const wake=wait||challenge?1000:ready||recoverAt?Math.max(1,(ready?tokenUntil:recoverAt)-Date.now()):0;
  if(wake)timer=setTimeout(()=>{
   if(!current()&&!seconds(blockedUntil)&&Date.now()>=recoverAt&&(token||recoverAt||!lastCheck))check(true);
   else display();
  },wake);
 }
 function limit(r,body){
  const key=r.status===409?'duplicate':limits.includes(body?.error)?body.error:'rate_limited';
  const retry=Math.max(Number(r.headers.get('Retry-After'))||0,Number(body?.retryAfter)||0);
  blockedUntil=Date.now()+1000*(Number.isFinite(retry)&&retry>0?Math.ceil(retry):60);
  reason=key;state='';remember();
 }
 async function request(payload){
  const c=new AbortController(),timeout=setTimeout(()=>c.abort(),payload?21000:10000);
  try{
   const options={cache:'no-store',mode:'same-origin',redirect:'error',signal:c.signal};
   if(payload)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const r=await fetch(form.action,options);
   const body=await r.json().catch(()=>null);
   return {r,body};
  }finally{clearTimeout(timeout)}
 }
 async function check(force=false){
  if(!network||!visible||checking||busy||seconds(blockedUntil)||(!force&&(current()||(lastCheck&&Date.now()-lastCheck<30000))))return;
  checking=true;token='';recoverAt=0;display();
  try{
   const {r,body}=await request();
   if(r.status===429){limit(r,body);recoverAt=blockedUntil}
   else if(r.status===200&&body?.enabled===true&&body.verification===true&&typeof body.token==='string'&&body.token.trim()){
    token=body.token;tokenUntil=Date.now()+119*60*1000;
    readyAt=Date.now()+1000*(Number.isFinite(body.wait)&&body.wait>=0?Math.ceil(body.wait):2);
   }
  }catch{token=''}
  finally{lastCheck=Date.now();checking=false;display()}
 }
 function activate(){
  display();
  if(!current())check();
 }
 if(network){
  if('IntersectionObserver' in window){
   new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    if(visible)activate();else clearTimeout(timer);
   }).observe(form);
  }else visible=true;
  window.addEventListener('online',()=>{if(!current())check(true)});
  window.addEventListener('pageshow',activate);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible)activate()});
  form.addEventListener('focusin',()=>{visible=true;activate()});
 }
 window.addEventListener('po-language',()=>{
  for(const f of [...fields,code])f.setCustomValidity('');
  display();
 });
 for(const f of [...fields,code]){
  f.addEventListener('input',()=>{
   f.setCustomValidity('');
   if(busy)return;
   if(reason==='duplicate'&&['subject','message','email'].includes(f.name)){
    blockedUntil=0;reason='';remember();
   }
   if(['invalid','invalid_code','sent'].includes(state))state='';
   display();
  });
 }
 form.elements.namedItem('email').addEventListener('change',display);
 // Enter in a field and OS autofill must never send a message or request another code.
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()});
 function validForm(verify){
  for(const f of fields){
   f.setCustomValidity(f.required&&!f.value.trim()?t('required'):'');
   if(!f.reportValidity())return false;
  }
  if(verify)return true;
  code.setCustomValidity(/^[0-9]{6}$/.test(code.value)?'':t('invalid_code'));
  return code.reportValidity();
 }
 function failed(verify){
  if(!verify)discard();
  state=verify?'requestFailed':'uncertain';
 }
 async function submit(verify){
  if(busy||checking||!network||field('website'))return;
  if(invalidated()){display();return}
  if(!current()){check();return}
  if(left()||(verify&&seconds(resendAt))||(!verify&&!challenge)||!validForm(verify))return;
  const email=field('email');
  const data=verify?{action:'verify',email,token,website:'',lang:lang()}:
   {name:field('name'),email,company:field('company'),title:field('subject'),message:field('message'),website:'',token,challenge:challenge.id,code:code.value};
  busy=true;state=verify?'requesting':'sending';display();
  let focus=false,renew=false;
  try{
   const {r,body}=await request(data);
   if(r.status===429||r.status===409)limit(r,body);
   else if(r.status===403&&body?.error==='expired'){
    discard();state='expired';token='';renew=true;
   }else if(r.status===400&&body?.error==='invalid_code'&&!verify){
    state='invalid_code';code.value='';focus=true;
   }else if(r.status===400)state='invalid';
   else if(r.status===200&&verify&&body?.requested===true&&typeof body.challenge==='string'&&/^[a-f0-9]{32}$/i.test(body.challenge)&&
           Number.isInteger(body.expiresIn)&&body.expiresIn>0&&Number.isInteger(body.retryAfter)&&body.retryAfter>=0){
    discard();
    challenge={id:body.challenge,email,expires:Date.now()+1000*body.expiresIn};
    resendAt=Date.now()+1000*body.retryAfter;remember();
    state='requested';focus=true;
   }else if(r.status===200&&!verify&&body?.sent===true){
    discard();form.reset();state='sent';
   }else{
    if(r.status===503){token='';lastCheck=Date.now();recoverAt=lastCheck+30000}
    failed(verify);
   }
  }catch{failed(verify)}
  finally{
   busy=false;display();
   if(focus&&challenge&&visible&&!document.hidden)code.focus();
   else if(visible&&!document.hidden)result.scrollIntoView({block:'nearest'});
   if(renew)check(true);
  }
 }
 form.addEventListener('submit',e=>{e.preventDefault();submit(!challenge)});
 resend.addEventListener('click',()=>{if(challenge)submit(true)});
 activate();
})();
