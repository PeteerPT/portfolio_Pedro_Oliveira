import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { database, dbReady, transaction } from './db.mjs';
import { actorKey, denied, readJSON, reply } from './http.mjs';

const MAX_BYTES = 16384;
const LIMITS = { name: 80, email: 200, company: 100, title: 120, message: 3000, website: 0 };
const PROVIDER = 'https://api.resend.com/emails';

function result(status, error, headers = {}) {
  return reply(status,status === 200 ? {sent:true} : {sent:false,error},headers);
}

function isMailbox(s) {
  if (typeof s !== 'string' || s.length > 254 || s.includes('..')) return false;
  const [user, domain, extra] = s.split('@');
  if (!user || !domain || extra !== undefined || !domain.includes('.') || user.length > 64) return false;
  if (!/^[a-z0-9!#$%&'*+/=?^_{|}~.-]+$/i.test(user) || user.startsWith('.') || user.endsWith('.')) return false;
  if(!/\.[a-z]{2,63}$/i.test(domain)&&!/\.xn--[a-z0-9-]{2,59}$/i.test(domain))return false;
  return domain.split('.').every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part));
}

function normalise(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return;
  if (Object.keys(data).some(k => !Object.hasOwn(LIMITS, k))) return;
  const fields = {};
  for (const [k, max] of Object.entries(LIMITS)) {
    const value = Object.hasOwn(data, k) ? data[k] : k === 'company' ? '' : undefined;
    if (typeof value !== 'string' || value.length > max) return;
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(value)) return;
    if (k !== 'message' && /[\r\n\t\u2028\u2029\u202a-\u202e\u2066-\u2069]/.test(value)) return;
    fields[k] = value.trim();
    if (!fields[k] && k !== 'company' && k !== 'website') return;
  }
  if (isMailbox(fields.email)) return fields;
}


export function configured(env) {
  return env?.CONTACT_ENABLED === '1' && dbReady(env) &&
    typeof env.CONTACT_LIMIT_SECRET === 'string' && env.CONTACT_LIMIT_SECRET.length >= 32 &&
    typeof env.RESEND_API_KEY === 'string' && /^[\x21-\x7e]+$/.test(env.RESEND_API_KEY) &&
    isMailbox(env.CONTACT_FROM) && isMailbox(env.CONTACT_TO);
}


function digest(secret, data) {
  return createHmac('sha256', secret).update(JSON.stringify(data)).digest('hex');
}

const DAY=86400, CODE_SECONDS=600, MIN_SECONDS=2, TOKEN_TTL=7200;
const clock=()=>Math.floor(Date.now()/1000);
const messages={
  pt:['Código de contacto · Pedro Oliveira','O teu código de contacto é','Expira em 10 minutos. Se não o pediste, ignora esta mensagem. Não partilhes o código.'],
  en:['Contact code · Pedro Oliveira','Your contact code is','It expires in 10 minutes. If you did not request it, ignore this email. Do not share the code.'],
  es:['Código de contacto · Pedro Oliveira','Tu código de contacto es','Caduca en 10 minutos. Si no lo has solicitado, ignora este correo. No compartas el código.'],
  fr:['Code de contact · Pedro Oliveira','Votre code de contact est','Il expire dans 10 minutes. Si vous ne l’avez pas demandé, ignorez ce courriel. Ne partagez pas ce code.']
};

function same(a,b){
  return typeof a==='string' && /^[a-f0-9]{64}$/.test(a) && timingSafeEqual(Buffer.from(a),Buffer.from(b));
}
function issue(secret,actor,now){
  const prefix=now+'.'+randomBytes(12).toString('hex');
  return prefix+'.'+digest(secret,['form-v1',actor,prefix]);
}
function cooldown(seconds,error='rate_limited',status=429) {
  const retryAfter=Math.max(1,Math.ceil(seconds));
  return reply(status,{sent:false,error,retryAfter},{'Retry-After':String(retryAfter)});
}
function checkToken(token,actor,secret,now){
  if(typeof token!=='string'||!/^\d{10}\.[0-9a-f]{24}\.[0-9a-f]{64}$/.test(token))return result(403,'expired');
  const [stamp,nonce,mac]=token.split('.'),age=now-Number(stamp);
  if(!same(mac,digest(secret,['form-v1',actor,stamp+'.'+nonce]))||age<0||age>TOKEN_TTL)return result(403,'expired');
  if(age<MIN_SECONDS)return cooldown(MIN_SECONDS-age,'too_fast');
}

// Consolidate common aliases for quotas only. A proof never authorizes a
// different Reply-To, including a different alias or local-part spelling.
function quotaAddress(email){
  const [user,host]=email.toLowerCase().split('@');
  const [brand,tld,extra]=host.split('.');
  if(extra)return user+'@'+host;
  if(tld==='com'&&['googlemail','gmail'].includes(brand))
    return 'google:'+user.split('+')[0].replaceAll('.','');
  const hasAliases=(tld==='com'&&['hotmail','outlook','live','icloud','protonmail'].includes(brand))||
    (brand==='proton'&&tld==='me');
  return (hasAliases?user.split('+')[0]:user)+'@'+host;
}
const cleanText=s=>s.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();

// Both pools have an independent hard cap. A verification flood cannot spend
// delivery slots. In total at most 24 codes + 20 messages per rolling day.
// Query under the transaction lock. With this cap the scan is bounded.
async function reserve(db,ctx) {
  const {kind,actor,identity,mailbox,fingerprint,challenge,proof}=ctx;
  const verify=kind==='verify';
  return transaction(db,95032,async client=>{
    const now=clock();
    await client.query('DELETE FROM po95.contact_attempt WHERE created <= $1',[now-DAY]);
    await client.query('DELETE FROM po95.contact_code WHERE expires <= $1',[now]);
    if(!verify){
      const {rows:[row]}=await client.query('SELECT actor,mailbox,proof,tries FROM po95.contact_code WHERE challenge=$1',[challenge]);
      if(!row||row.actor!==actor||row.mailbox!==mailbox||Number(row.tries)>=5)return result(403,'expired');
      if(!same(row.proof,proof)){
        await client.query('UPDATE po95.contact_code SET tries=tries+1 WHERE challenge=$1',[challenge]);
        return Number(row.tries)>=4?result(403,'expired'):result(400,'invalid_code');
      }
    }
    const {rows}=await client.query(
      'SELECT actor,identity_key,fingerprint,created FROM po95.contact_attempt WHERE kind=$1 ORDER BY created DESC',[kind]);
    const fromIP=rows.filter(x=>x.actor===actor);
    const fromMail=rows.filter(x=>x.identity_key===identity);
    const wait=(items,max,seconds)=>Number(items[max-1]?.created??0)+seconds-now;
    if(!verify){
      const duplicate=rows.find(x=>x.fingerprint===fingerprint);
      if(duplicate)return cooldown(Number(duplicate.created)+DAY-now,'duplicate',409);
    }
    const retry=Math.max(wait(fromIP,3,900),wait(fromIP,8,DAY),
      wait(rows,verify?8:6,3600),wait(rows,verify?24:20,DAY),
      wait(fromMail,verify?5:3,DAY),verify?wait(fromMail,1,90):0,verify?wait(fromMail,3,3600):0);
    if(retry>0)return cooldown(retry);
    if(verify){
      await client.query('DELETE FROM po95.contact_code WHERE actor=$1 AND mailbox=$2',[actor,mailbox]);
      await client.query('INSERT INTO po95.contact_code (challenge,actor,mailbox,proof,expires,tries) VALUES ($1,$2,$3,$4,$5,0)',
        [challenge,actor,mailbox,proof,now+CODE_SECONDS]);
    }else{
      const used=await client.query('DELETE FROM po95.contact_code WHERE challenge=$1',[challenge]);
      if(used.rowCount!==1)throw Error('challenge unavailable');
    }
    const slot=await client.query('INSERT INTO po95.contact_attempt (actor,created,kind,identity_key,fingerprint) VALUES ($1,$2,$3,$4,$5)',
      [actor,now,kind,identity,fingerprint]);
    if(slot.rowCount!==1)throw Error('reservation unavailable');
    return null;
  });
}

// Read-only check. Never spend a message or reserve a visitor slot on GET.
async function ready(env, dbFactory, actor) {
  if (!configured(env) || !actor) return false;
  try {
    const r = await dbFactory(env).query(
      "SELECT has_schema_privilege('po95','USAGE') AND " +
      "has_table_privilege('po95.contact_attempt','SELECT') AND " +
      "has_table_privilege('po95.contact_attempt','INSERT') AND " +
      "has_table_privilege('po95.contact_attempt','DELETE') AND " +
      "has_table_privilege('po95.contact_code','SELECT') AND " +
      "has_table_privilege('po95.contact_code','INSERT') AND " +
      "has_table_privilege('po95.contact_code','UPDATE') AND " +
      "has_table_privilege('po95.contact_code','DELETE') AS ready");
    return r.rows[0]?.ready === true;
  } catch { return false; }
}

async function submit(env, mail, key, send, deadline) {
  const remaining = Math.min(9000, deadline - Date.now());
  if (remaining < 500) return result(504,'unconfirmed');
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), remaining);
  try {
    const response = await send(PROVIDER, {
      method: 'POST',
      redirect: 'error',
      signal: abort.signal,
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'po95/' + key
      },
      body: JSON.stringify(mail)
    });
    if (response.status === 401 || response.status === 403) return result(503, 'unavailable');
    if (response.status === 429) return cooldown(90);
    if (response.status !== 200 || !/^application\/json\b/i.test(response.headers.get('content-type') || '')) {
      return result(502, 'unconfirmed');
    }
    const receipt = await response.json();
    if (typeof receipt?.id !== 'string' || !receipt.id.trim() || receipt.error || receipt.message) {
      return result(502, 'unconfirmed');
    }
    return result(200);
  } catch {
    return abort.signal.aborted ? result(504, 'unconfirmed') : result(502, 'unconfirmed');
  } finally {
    clearTimeout(timeout);
  }
}


export async function contact(request, env, dbFactory = database, send = fetch) {
  const deadline=Date.now()+16000;
  const url=new URL(request.url);
  if(url.pathname!=='/api/contacto'||url.search)return result(404,'not_found');
  if(!['GET','POST'].includes(request.method))return result(405,'method',{Allow:'GET, POST'});
  const denial=denied(request,env);
  if(denial)return denial;
  const actor=actorKey(request,env,'contact');
  const secret=env.CONTACT_LIMIT_SECRET;
  if(request.method==='GET'){
    if(!await ready(env,dbFactory,actor))return reply(200,{enabled:false});
    return reply(200,{enabled:true,verification:true,wait:MIN_SECONDS,token:issue(secret,actor,clock())});
  }
  if(!configured(env))return result(503,'unavailable');
  if(!actor)return result(403,'forbidden');
  const {status,data}=await readJSON(request,MAX_BYTES);
  if(status)return result(status,status===415?'content_type':status===413?'too_large':'invalid');
  if(!data||typeof data!=='object'||Array.isArray(data)||data.website!==''||
    typeof data.email!=='string'||data.email.length>LIMITS.email||!isMailbox(data.email))return result(400,'invalid');
  const {email,token}=data;
  if(env.VERCEL==='1'&&/\.(?:test|invalid|localhost|example)$|@example\.(?:net|org|com)$/i.test(email))return result(400,'invalid');
  const verify=data.action==='verify';
  let fields;
  if(verify){
    if(Object.keys(data).sort().join(',')!=='action,email,lang,token,website'||typeof data.lang!=='string'||
       !Object.hasOwn(messages,data.lang))return result(400,'invalid');
  }else{
    const {token:_,challenge,code,...values}=data;
    fields=normalise(values);
    if(!fields)return result(400,'invalid');
    if(typeof challenge!=='string'||!/^[0-9a-f]{32}$/.test(challenge)||
       typeof code!=='string'||!/^[0-9]{6}$/.test(code))return result(403,'expired');
  }
  const rejected=checkToken(token,actor,secret,clock());
  if(rejected)return rejected;
  const kind=verify?'verify':'message';
  const identity=digest(secret,['address-quota',quotaAddress(email)]);
  const mailbox=digest(secret,['mailbox',email]);
  const challenge=verify?randomBytes(16).toString('hex'):data.challenge;
  const code=verify?String(randomInt(1000000)).padStart(6,'0'):data.code;
  const proof=digest(secret,['proof',actor,mailbox,challenge,code]);
  const fingerprint=verify?null:digest(secret,['duplicate',identity,cleanText(fields.title),cleanText(fields.message)]);
  try{
    // Reserve BEFORE contacting the provider. Even timeouts consume one slot.
    // The transaction commits the proof consumption and reservation together.
    const stopped=await reserve(dbFactory(env),{kind,actor,identity,mailbox,fingerprint,challenge,proof});
    if(stopped)return stopped;
    const key=digest(secret,['provider-v2',kind,challenge]);
    if(verify){
      const [subject,intro,after]=messages[data.lang];
      const receipt=await submit(env,{
        from:env.CONTACT_FROM,to:[email],subject,text:intro+'\n\n'+code+'\n\n'+after
      },key,send,deadline);
      return receipt.status===200?reply(200,{requested:true,challenge,expiresIn:CODE_SECONDS,retryAfter:90}):receipt;
    }
    const mail={
      from:env.CONTACT_FROM,to:[env.CONTACT_TO],reply_to:email,
      subject:'[Portfólio] '+fields.title,
      text:['Nome — '+fields.name,'E-mail — '+email,...(fields.company?['Empresa — '+fields.company]:[]),'',fields.message].join('\n')
    };
    return await submit(env,mail,key,send,deadline);
  }catch{return result(503,'unavailable')}
}
