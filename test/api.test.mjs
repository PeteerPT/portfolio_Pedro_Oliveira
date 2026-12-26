import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { snake, importScores } from '../server/snake.mjs';
import { contact, configured } from '../server/contact.mjs';
import { dbOptions } from '../server/db.mjs';
import contactEntry from '../api/contacto.js';
import snakeEntry from '../api/snake.js';

// Isolated harness. Translate only PostgreSQL-specific syntax to exercise queries
// with ephemeral records. Production TLS, proxy and transaction locks require a staging test.
function tempDB(t) {
  const local = new DatabaseSync(':memory:');
  local.exec('CREATE TABLE snake_best(player TEXT PRIMARY KEY, nick TEXT, score INTEGER, updated INTEGER);' +
    'CREATE TABLE snake_quota(bucket INTEGER PRIMARY KEY, attempts INTEGER);' +
    'CREATE TABLE snake_origin(actor TEXT,bucket INTEGER,attempts INTEGER,PRIMARY KEY(actor,bucket));' +
    'CREATE TABLE contact_code(challenge TEXT PRIMARY KEY,actor TEXT,mailbox TEXT,proof TEXT,expires INTEGER,tries INTEGER);' +
    'CREATE TABLE contact_attempt(actor TEXT, created INTEGER,kind TEXT,identity_key TEXT,fingerprint TEXT);');
  t.after(()=>local.close());
  const db = {
    local, released:0, locks:[],
    async connect(){return db},
    release(){this.released++},
    async query(statement,params=[]) {
      if (statement.startsWith('SELECT has_schema_privilege')) return {rows:[{ready:true}]};
      if (statement.startsWith('SELECT pg_advisory_xact_lock')) {this.locks.push(params[0]);return}
      if (statement.startsWith('SET LOCAL')) return;
      const sql = statement.replace('BEGIN ISOLATION LEVEL READ COMMITTED','BEGIN')
        .replaceAll('po95.','').replace(/::(?:text|bigint)/g,'').replace(' OFFSET 100',' LIMIT -1 OFFSET 100');
      const q = local.prepare(sql);
      const bindings = Object.fromEntries(params.map((v,i)=>['$'+(i+1),v]));
      if (sql.startsWith('SELECT')) return {rows:q.all(bindings)};
      return {rowCount:q.run(bindings).changes};
    }
  };
  return db;
}

const origin='https://portfolio.example.invalid';
const env={PO95_ORIGINS:origin, DATABASE_URL:'postgres://unit:example@postgres.invalid/po95?sslmode=require',
  CONTACT_ENABLED:'1', CONTACT_FROM:'sender@example.invalid', CONTACT_TO:'owner@example.invalid',
  CONTACT_LIMIT_SECRET:'X'.repeat(32), RESEND_API_KEY:'fake_for_tests_only'};
const player='ab'.repeat(16);
const id=createHash('sha256').update(player).digest('hex');
const score={nick:'Mário',score:40,player};
const fields={name:'Teste',email:'visitor@example.invalid',company:'',title:'Contacto',message:'Texto fictício',website:''};
const make=(endpoint,data,opt={},host=origin)=>new Request(host+'/api/'+endpoint,{
  method:data?'POST':'GET',headers:{origin:host,'x-vercel-forwarded-for':'192.0.2.1','content-type':'application/json',...opt},
  body:data?JSON.stringify(data):undefined
});

test('Vercel web handlers, exact origins and configuration',async t=>{
  assert.equal(typeof contactEntry.fetch,'function');
  assert.equal(typeof snakeEntry.fetch,'function');
  const db=tempDB(t);
  const opt=dbOptions(env.DATABASE_URL);
  assert.equal(opt.ssl.rejectUnauthorized,true);
  assert.equal(opt.connectionString.includes('sslmode'),false);
  assert.throws(()=>dbOptions(env.DATABASE_URL.replace('require','disable')));
  for (const key of ['DATABASE_URL','CONTACT_ENABLED','CONTACT_TO','CONTACT_FROM','CONTACT_LIMIT_SECRET','RESEND_API_KEY'])
    assert.equal(configured({...env,[key]:''}),false);
  const disabled={...env,CONTACT_ENABLED:'0'};
  assert.deepEqual(await (await contact(make('contacto'),disabled)).json(),{enabled:false});
  assert.equal((await contact(make('contacto',fields),disabled)).status,503);
  const preview={...env,PO95_ORIGINS:'',VERCEL_ENV:'preview',VERCEL_URL:'preview.example.invalid',VERCEL_BRANCH_URL:'branch.example.invalid'};
  for(const host of [preview.VERCEL_URL,preview.VERCEL_BRANCH_URL]){
    const r=await snake(make('snake',score,{},'https://'+host),preview,()=>db);
    assert([200,429].includes(r.status));
    assert(!r.headers.has('access-control-allow-origin'));
  }
  assert.equal((await snake(make('snake',null,{},'https://preview.example.invalid.other.invalid'),preview,()=>db)).status,403);
  for(const h of [{origin:'https://other.invalid'},{origin:''},{'sec-fetch-site':'cross-site'}]){
    assert.equal((await contact(make('contacto',fields,h),env)).status,403);
    assert.equal((await snake(make('snake',score,h),env,()=>db)).status,403);
  }
  assert.equal((await contact(make('contacto',fields,{'x-vercel-forwarded-for':''}),env)).status,403);
});

test('typed URLs can read same-deployment status without permitting cross-site requests or writes',async ()=>{
  const host='preview.example.invalid';
  const ctx={VERCEL_ENV:'preview',VERCEL_URL:host};
  const call=(endpoint,options={},body=null,domain=host)=>new Request('https://'+domain+'/api/'+endpoint,{
    method:body?'POST':'GET',headers:{'sec-fetch-site':'none','sec-fetch-mode':'navigate',...options},
    body:body?JSON.stringify(body):undefined
  });
  assert.deepEqual(await (await contact(call('contacto'),ctx)).json(),{enabled:false});
  const rank=await snake(call('snake'),ctx);
  assert.equal(rank.status,503);
  assert.deepEqual(await rank.json(),{error:'ranking_unavailable'});
  for(const headers of [{'sec-fetch-site':'cross-site'},{'sec-fetch-site':'same-site'},{'sec-fetch-mode':'cors'},{origin:'https://other.invalid'}]){
    assert.equal((await contact(call('contacto',headers),ctx)).status,403);
    assert.equal((await snake(call('snake',headers),ctx)).status,403);
  }
  assert.equal((await contact(call('contacto',{},null,'other.invalid'),ctx)).status,403);
  assert.equal((await contact(call('contacto',{origin:'https://'+host},fields),ctx)).status,403);
  assert.equal((await snake(call('snake',{},score),ctx)).status,403);
});

test('ranking for independent players, no IDs, no regressions, 3 second throttle',async t=>{
  const db=tempDB(t);
  const play=data=>snake(make('snake',data),env,()=>db);
  assert.deepEqual(await (await play()).json(),{scores:[]});
  assert.equal((await play(score)).status,200);
  assert.equal((await play({...score,score:60})).status,429);
  db.local.exec('UPDATE snake_best SET updated=updated-4000');
  await play({...score,score:60});
  await play({...score,score:30});
  const r=await play({nick:'',player:'cc'.repeat(16),score:100});
  assert.deepEqual(await r.json(),{scores:[{nick:'',score:100},{nick:'Mário',score:60}]});
  assert.equal(db.local.prepare('SELECT player FROM snake_best WHERE score=60').get().player,id);
  assert.equal(db.locks.length,db.released);
  assert.deepEqual([...new Set(db.locks)],[95031]);
});

test('ranking rejects invalid records, imposes global budget and fails closed',async t=>{
  const db=tempDB(t);
  const play=(data,h)=>snake(make('snake',data,h),env,()=>db);
  for (const bad of [{nick:'<img>'},{nick:'a'.repeat(17)},{player:'xyz'},{score:0},{score:10.1},{score:3151},{extra:true}])
    assert.equal((await play({...score,...bad})).status,400);
  assert.equal((await play({x:'x'.repeat(600)})).status,413);
  assert.equal((await play(score,{'content-type':'text/plain'})).status,415);
  assert.equal((await snake(make('snake'),{PO95_ORIGINS:origin})).status,503);
  db.local.prepare('INSERT INTO snake_quota VALUES (?,30)').run(Math.floor(Date.now()/60000));
  assert.equal((await play(score)).status,429);
  db.local.exec('DELETE FROM snake_quota; DROP TABLE snake_best');
  assert.equal((await play(score)).status,503);
  assert.equal(db.local.prepare('SELECT COUNT(*) AS n FROM snake_quota').get().n,0);
});

test('private D1 import is idempotent and only improves scores',async t=>{
  const db=tempDB(t);
  const a={...score,player:id,updated:Date.now()-4000};
  assert.equal(await importScores(db,[a]),1);
  assert.equal(await importScores(db,[a]),0);
  assert.equal(await importScores(db,[{...a, score:30}]),0);
  assert.equal(await importScores(db,[{...a, score:50}]),1);
  for(const invalid of [[a,a],[score],[{...a,player}],[{...a,updated:'1'}],[{...a,nick:'<'}],[{...a,extra:1}]])
    await assert.rejects(importScores(db,invalid));
  assert.equal(db.local.prepare('SELECT player FROM snake_best').get().player,id);
  const rows=Array.from({length:100},(_,i)=>({...a,player:i.toString(16).padStart(64,'0'),score:(i+1)*10}));
  await importScores(db,rows);
  assert.equal(db.local.prepare('SELECT COUNT(*) AS n FROM snake_best').get().n,100);
  assert.equal((await (await snake(make('snake'),env,()=>db)).json()).scores.length,10);
});

test('contact readiness is read-only and fails closed on proxy or database errors',async ()=>{
  let queries=0;
  const probe=(ready,headers={},config=env)=>contact(make('contacto',null,headers),config,()=>({
    async query(sql) {
      queries++;
      assert.match(sql,/^SELECT has_schema_privilege/);
      if (ready===null) throw Error('missing schema');
      return {rows:[{ready}]};
    }
  }),()=>{throw Error('must never send on GET')}).then(r=>r.json());
  assert.deepEqual(await probe(true,{'x-vercel-forwarded-for':'invalid'}),{enabled:false});
  assert.deepEqual(await probe(true,{}, {...env,CONTACT_TO:'invalid'}),{enabled:false});
  assert.equal(queries,0);
  assert.deepEqual(await probe(null),{enabled:false});
  assert.deepEqual(await probe(false),{enabled:false});
  const fresh=await probe(true);
  assert(fresh.enabled&&fresh.verification&&fresh.token&&fresh.wait===2);
  assert.equal(queries,3);
});

function harness(t,ip='192.0.2.1') {
  const db=tempDB(t),calls=[];
  let now=Date.now(),receipt={id:'mocked'};
  t.mock.method(Date,'now',()=>now);
  const post=async(data,headers={})=>contact(make('contacto',data,{'x-vercel-forwarded-for':ip,...headers}),env,()=>db,
    async (url,opt)=>{
      const mail=JSON.parse(opt.body);
      calls.push({url,mail,key:opt.headers['Idempotency-Key']});
      return Response.json(receipt);
    });
  const step=seconds=>{now+=seconds*1000};
  const get=async()=>{const r=await post();step(3);return (await r.json()).token};
  const ask=(token,email=fields.email)=>({action:'verify',email,token,lang:'pt',website:''});
  const proof=async(email=fields.email)=>{
    const token=await get();
    const res=await post(ask(token,email));
    assert.equal(res.status,200);
    const {challenge,requested}=await res.json();
    assert(requested);assert.match(challenge,/^[a-f0-9]{32}$/);
    return {...fields,email,token,challenge,code:calls.at(-1).mail.text.match(/\b\d{6}\b/)[0]};
  };
  return {db,calls,post,step,get,ask,proof,receipt:r=>{receipt=r}};
}

test('direct API, signed dwell time, expired or tampered tokens, headers, honeypot, length, malformed input',async t=>{
  const {post,calls,step,ask}=harness(t);
  const {token}=await (await post()).json();
  assert.equal((await post(fields)).status,403);
  const early=await post(ask(token));
  assert.equal(early.status,429);assert.equal(early.headers.get('retry-after'),'2');
  step(3);
  assert.equal((await post(ask(token+'x'))).status,403);
  assert.equal((await post(ask(token),{'x-vercel-forwarded-for':'192.0.2.2'})).status,403);
  assert.equal((await post(ask(token),{'x-vercel-forwarded-for':'','x-forwarded-for':'192.0.2.1'})).status,403);
  for(const bad of [{website:'bot'},{email:'x@@invalid.net'},{email:'.bad@example.invalid'},{email:'x@example.invalid\r\nCc:other'},
    {email:'x@example..org'},{lang:'__proto__'},{to:'other'},{message:'free text'},{subject:'hi'}])
    assert.equal((await post({...ask(token),...bad})).status,400);
  for(const bad of [{website:'bot'},{title:'a\ncc:'},{to:'intruder@example.invalid'},{message:''},{name:'a'.repeat(81)}])
    assert.equal((await post({...fields,...bad})).status,400);
  assert.equal((await post({...fields,message:'x'.repeat(17000)})).status,413);
  assert.equal((await post(ask(token),{'content-type':'text/plain'})).status,415);
  step(7200);assert.equal((await post(ask(token))).status,403);
  assert.equal(calls.length,0);
});

test('OTP is private, bound to address and network, single-use, with fixed transactional content',async t=>{
  const {db,calls,proof,post}=harness(t);
  const payload=await proof();
  assert.equal(calls.length,1);
  const first=calls[0];
  assert.deepEqual(first.mail.to,[fields.email]);assert.equal(first.mail.reply_to,undefined);
  assert(!first.mail.text.includes(fields.message));assert(!first.mail.text.includes(fields.name));
  const rows=db.local.prepare('SELECT * FROM contact_code').all();
  assert.equal(rows.length,1);assert.match(rows[0].proof,/^[a-f0-9]{64}$/);
  assert(!Object.values(rows[0]).includes(payload.code));
  assert.equal((await post({...payload,email:'other@example.invalid'})).status,403);
  assert.equal((await post(payload,{'x-vercel-forwarded-for':'192.0.2.2'})).status,403);
  const wrong=String((Number(payload.code)+1)%1000000).padStart(6,'0');
  assert.equal((await post({...payload,code:wrong})).status,400);
  assert.deepEqual(await (await post(payload)).json(),{sent:true});
  assert.equal((await post(payload)).status,403);
  assert.equal(calls.length,2);
  const {mail,url,key}=calls[1];assert.notEqual(key,first.key);
  assert.equal(url,'https://api.resend.com/emails');assert.deepEqual(mail.to,[env.CONTACT_TO]);
  assert.equal(mail.from,env.CONTACT_FROM);assert.equal(mail.reply_to,fields.email);
  const stored=JSON.stringify(db.local.prepare('SELECT * FROM contact_attempt').all());
  for(const v of ['192.0.2.1',fields.email,fields.message])assert(!stored.includes(v));
  assert.equal(db.local.prepare('SELECT COUNT(*) AS n FROM contact_code').get().n,0);
});

test('5 tries, resend delay, TTL and revocation',async t=>{
  const {calls,post,step,ask,proof}=harness(t);
  const a=await proof(),bad=a.code==='000000'?'111111':'000000';
  for(let i=1;i<=5;i++)assert.equal((await post({...a,code:bad})).status,i<5?400:403);
  assert.equal((await post(a)).status,403);
  assert.equal((await post(ask(a.token))).status,429);
  step(91);const b=await proof();
  step(91);const c=await proof();
  assert.equal((await post(b)).status,403);
  step(601);assert.equal((await post(c)).status,403);assert.equal(calls.length,3);
});

test('50 fictitious emails, spoofed XFF, rotating IPv6 addresses and retry window',async t=>{
  const {calls,get,post,ask,step}=harness(t,'2001:db8:0:1::1');
  const token=await get();
  for(let n=1;n<=50;n++){
    const r=await post(ask(token,'qa'+n+'@example.invalid'),{'x-forwarded-for':'203.0.113.'+n,'x-vercel-forwarded-for':'2001:0db8:0000:0001::'+n});
    assert.equal(r.status,n<=3?200:429);
    if(n>3)assert.equal(Number(r.headers.get('retry-after')),900);
  }
  assert.equal(calls.length,3);step(901);
  assert.equal((await post(ask(token,'new@example.invalid'))).status,200);
});

test('no false receipt, no deliveries after a failed transaction, duplicate payload blocked',async t=>{
  const {db,calls,post,step,ask,get,proof,receipt}=harness(t);
  const a=await proof();
  assert.equal((await post(a)).status,200);
  step(91);const b=await proof();
  assert.equal((await post({...b,message:'  TEXTO   fictício  '})).status,409);
  receipt({error:true,id:'not-a-receipt'});
  assert.equal((await post({...b,title:'New subject'})).status,502);
  assert.equal((await post({...b,title:'New subject'})).status,403);
  receipt({});step(91);
  assert.equal((await post(ask(await get()))).status,502);
  db.local.exec('DROP TABLE contact_attempt');
  const hits=calls.length;
  assert.equal((await post(ask(await get()))).status,503);
  assert.equal(calls.length,hits);
});
