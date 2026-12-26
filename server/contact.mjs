import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { database, dbReady, transaction } from './db.mjs';
import { denied, readJSON, reply } from './http.mjs';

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
    if (k !== 'message' && /[\r\n\t\u2028\u2029]/.test(value)) return;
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

async function reserve(db, actor, now) {
  return transaction(db,95032,async client=>{
    await client.query('DELETE FROM po95.contact_attempt WHERE created <= $1',[now-86400]);
    const entry = await client.query(
      'INSERT INTO po95.contact_attempt (actor,created) SELECT $1::text,$2::bigint ' +
      'WHERE (SELECT COUNT(*) FROM po95.contact_attempt WHERE actor=$1 AND created>$3)<3 ' +
      'AND (SELECT COUNT(*) FROM po95.contact_attempt WHERE created>$4)<15 ' +
      'AND (SELECT COUNT(*) FROM po95.contact_attempt)<60',
      [actor,now,now-900,now-3600]);
    return entry.rowCount === 1;
  });
}

// Read-only check. Never spend a message or reserve a visitor slot on GET.
async function ready(env, dbFactory, ip) {
  if (!configured(env) || !isIP(ip || '')) return false;
  try {
    const r = await dbFactory(env).query(
      "SELECT has_schema_privilege('po95','USAGE') AND " +
      "has_table_privilege('po95.contact_attempt','SELECT') AND " +
      "has_table_privilege('po95.contact_attempt','INSERT') AND " +
      "has_table_privilege('po95.contact_attempt','DELETE') AS ready");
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
    if (response.status === 429) return result(429, 'rate_limited');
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
  const deadline = Date.now() + 16000;
  const url = new URL(request.url);
  if (url.pathname !== '/api/contacto' || url.search) return result(404,'not_found');
  if (!['GET','POST'].includes(request.method)) return result(405,'method',{Allow:'GET, POST'});
  const denial=denied(request,env);
  if (denial) return denial;
  // Only trust the header added by the Vercel proxy. No IP or message body is logged.
  const ip = request.headers.get('x-vercel-forwarded-for');
  if (request.method === 'GET') return reply(200,{enabled:await ready(env,dbFactory,ip)});
  const { status, data } = await readJSON(request,MAX_BYTES);
  if (status) return result(status,status === 415 ? 'content_type' : status === 413 ? 'too_large' : 'invalid');
  const fields = normalise(data);
  if (!fields) return result(400,'invalid');
  if (!configured(env)) return result(503,'unavailable');
  if (!isIP(ip || '')) return result(403,'forbidden');
  const mail = {
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    reply_to: fields.email,
    subject: '[Portfólio] ' + fields.title,
    text: [
      'Nome — ' + fields.name,
      'E-mail — ' + fields.email,
      ...(fields.company ? ['Empresa — ' + fields.company] : []),
      '',
      fields.message
    ].join('\n')
  };
  try {
    const now = Math.floor(Date.now() / 1000);

    const secret = env.CONTACT_LIMIT_SECRET;
    const actor = digest(secret,['quota',ip]);
    if (!await reserve(dbFactory(env),actor,now)) return result(429,'rate_limited');
    const key = digest(secret,['message',actor,Math.floor(now/900),mail]);
    return await submit(env,mail,key,send,deadline);
  } catch {
    return result(503,'unavailable');
  }
}
