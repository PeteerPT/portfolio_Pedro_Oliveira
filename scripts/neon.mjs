import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import pg from 'pg';
import { dbOptions, transaction } from '../server/db.mjs';
import { snake } from '../server/snake.mjs';
import { configured, contact } from '../server/contact.mjs';

// The Neon integration supplies the URL for the selected Vercel environment.
// A preview deployment uses its own database branch. No developer data is read.
export async function provision(env) {
  const preview=env.VERCEL_ENV==='preview';
  if(env.VERCEL!=='1'||(!preview&&env.VERCEL_ENV!=='production'))return;
  if(env.VERCEL_GIT_REPO_OWNER?.toLowerCase()!=='peteerpt' ||
     env.VERCEL_GIT_REPO_SLUG?.toLowerCase()!=='portfolio_pedro_oliveira'){
    if(!preview)throw Error('PO95: origem de produção não confirmada.');
    return;
  }
  if(preview&&env.VERCEL_GIT_COMMIT_REF!=='release/po95-v7-3')return;
  if(!preview&&!configured(env))throw Error('PO95: serviços de produção ainda não configurados.');
  let step='configuração',migration;
  try {
    const direct=env.DATABASE_URL_UNPOOLED||env.DATABASE_URL;
    for(const url of [direct,env.DATABASE_URL]){
      if(!url||!new URL(url).hostname.endsWith('.neon.tech'))throw Error();
      dbOptions(url);
    }
    const options=url=>({...dbOptions(url),connectionTimeoutMillis:10000,query_timeout:12000});
    migration=new pg.Pool(options(direct));
    migration.on('error',()=>{});
    step='migração';
    const ddl=await readFile(new URL('../db/001.sql',import.meta.url),'utf8');
    await transaction(migration,95030,c=>c.query(ddl));
    console.log('PO95: esquema pronto.');
    if(preview){
      step='teste de persistência';
      await verify(options(env.DATABASE_URL));
      console.log('PO95: dois clientes, reconexão, concorrência e limites verificados em tabelas isoladas.');
    }
  }catch{
    // Do not leak vendor errors, credentials, query strings or row values into build logs.
    throw Error('PO95: falha na etapa de '+step+'.');
  }finally{if(migration)await migration.end()}
}

async function verify(options) {
  const prefix='po95.qa_'+randomBytes(8).toString('hex')+'_';
  const pool=()=>{const p=new pg.Pool(options);p.on('error',()=>{});return p};
  const a=pool(), b=pool();
  let reader,created=false;
  // Only test tables in the dedicated preview schema receive synthetic writes.
  const isolated=client=>({
    query:(sql,params)=>client.query(sql.replaceAll('po95.snake_',prefix).replaceAll('po95.contact_',prefix),params)
  });
  const session=db=>({
    ...isolated(db),
    async connect(){
      const client=await db.connect();
      return {...isolated(client),release:discard=>client.release(discard)};
    }
  });
  const origin='https://qa.example.invalid';
  const qaEnv={PO95_ORIGINS:origin,CONTACT_LIMIT_SECRET:randomBytes(32).toString('hex')};
  const play=(db,data,ip='192.0.2.1',env=qaEnv)=>snake(new Request(origin+'/api/snake',{
    method:data?'POST':'GET',headers:{origin,'content-type':'application/json','sec-fetch-site':'same-origin',
      ...(ip?{'x-vercel-forwarded-for':ip}:{})},
    body:data?JSON.stringify(data):undefined
  }),env,()=>session(db));
  try{
    await transaction(a,95030,async c=>{
      for(const suffix of ['best','quota','origin']){
        await c.query('CREATE TABLE '+prefix+suffix+' (LIKE po95.snake_'+suffix+' INCLUDING ALL)');
      }
      for(const suffix of ['attempt','code']){
        await c.query('CREATE TABLE '+prefix+suffix+' (LIKE po95.contact_'+suffix+' INCLUDING ALL)');
      }
    });
    created=true;
    const one={player:randomBytes(16).toString('hex'),nick:'QA-A',score:40};
    const two={player:randomBytes(16).toString('hex'),nick:'QA-B',score:60};
    assert.equal((await play(a,one,null)).status,403);
    assert.equal((await play(a,one,'192.0.2.1',{PO95_ORIGINS:origin})).status,403);
    const results=await Promise.all([play(a,one),play(b,two)]);
    assert(results.every(r=>r.status===200));
    assert.equal((await play(b,{...one,score:80})).status,429);
    assert.equal((await play(a,{...two,score:13})).status,400);
    await b.query('UPDATE '+prefix+'best SET updated=updated-4000');
    assert.equal((await play(a,{...one,score:80})).status,200);
    reader=pool();
    const res=await play(reader);
    assert.equal(res.status,200);
    assert.deepEqual((await res.json()).scores,[{nick:'QA-A',score:80},{nick:'QA-B',score:60}]);

    // Both players share one synthetic network identity, even over reconnects.
    const sources=await reader.query('SELECT DISTINCT actor FROM '+prefix+'origin');
    assert.equal(sources.rowCount,1);
    const actor=sources.rows[0].actor;
    assert.match(actor,/^[a-f0-9]{64}$/);
    const rotated={...one,player:randomBytes(16).toString('hex')};
    const minute=Math.floor(Date.now()/60000);
    // Cover a possible minute boundary without waiting for the clock.
    await a.query('INSERT INTO '+prefix+'origin (actor,bucket,attempts) '+
      'VALUES ($1,$2,8),($1,$3,8),($1,$4,1) ON CONFLICT(actor,bucket) DO UPDATE SET attempts=8',
      [actor,minute,minute+1,minute-5]);
    const budget=async()=>Number((await reader.query('SELECT sum(attempts) AS n FROM '+prefix+'quota')).rows[0].n);
    const used=await budget();
    assert.equal((await play(b,rotated)).status,429);
    assert.equal(await budget(),used);
    assert.equal((await reader.query('SELECT 1 FROM '+prefix+'origin WHERE bucket=$1',[minute-5])).rowCount,0);
    assert.equal((await play(a,rotated,'192.0.2.2')).status,200);
    await a.query('INSERT INTO '+prefix+'quota (bucket,attempts) VALUES ($1,30),($2,30) '+
      'ON CONFLICT(bucket) DO UPDATE SET attempts=30',[minute,minute+1]);
    const count=async()=>(await reader.query('SELECT DISTINCT actor FROM '+prefix+'origin')).rowCount;
    assert.equal(await count(),2);
    assert.equal((await play(b,rotated,'192.0.2.3')).status,429);
    assert.equal(await count(),2);

    // Two independent pools, only synthetic addresses and a memory-only provider.
    // No production server credentials or delivery transports are used here.
    const config={...qaEnv,CONTACT_ENABLED:'1',RESEND_API_KEY:randomBytes(16).toString('hex'),
      DATABASE_URL:'postgres://unit:example@postgres.invalid/po95?sslmode=require',
      CONTACT_FROM:'sender@example.invalid',CONTACT_TO:'owner@example.invalid'};
    const mail=[];
    const mock=async(_,req)=>{mail.push(JSON.parse(req.body));return Response.json({id:'simulated'})};
    const checkMail=(db,payload)=>contact(new Request(origin+'/api/contacto',{
      method:payload?'POST':'GET',headers:{origin,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.12'},
      body:payload?JSON.stringify(payload):undefined
    }),config,()=>session(db),mock);
    const {token,verification}=await (await checkMail(a)).json();
    assert(verification&&token);
    await new Promise(resolve=>setTimeout(resolve,2100));
    const ask={action:'verify',email:'qa@example.invalid',lang:'pt',website:'',token};
    const requests=await Promise.all([checkMail(a,ask),checkMail(b,ask)]);
    assert.deepEqual(requests.map(r=>r.status).sort(),[200,429]);
    assert.equal(mail.length,1);
    const {challenge}=await requests.find(r=>r.ok).json();
    const proof={email:ask.email,token,challenge,website:'',code:mail[0].text.match(/\b\d{6}\b/)[0],
      name:'QA',title:'Preview',message:'Simulated'};
    const verified=await Promise.all([checkMail(a,proof),checkMail(b,proof)]);
    assert.deepEqual(verified.map(r=>r.status).sort(),[200,403]);
    assert.equal(mail.length,2);
    assert.deepEqual(mail[1].to,[config.CONTACT_TO]);
    assert.equal((await reader.query('SELECT 1 FROM '+prefix+'attempt')).rowCount,2);
    assert.equal((await reader.query('SELECT 1 FROM '+prefix+'code')).rowCount,0);
  }finally{
    try{if(created)await a.query('DROP TABLE '+['best','quota','origin','code','attempt'].map(x=>prefix+x).join(', '))}
    finally{await Promise.all([a.end(),b.end(),reader?.end()])}
  }
}
