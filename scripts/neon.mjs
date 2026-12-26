import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import pg from 'pg';
import { dbOptions, transaction } from '../server/db.mjs';
import { snake } from '../server/snake.mjs';
import { configured } from '../server/contact.mjs';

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
    query:(sql,params)=>client.query(sql.replaceAll('po95.snake_',prefix),params)
  });
  const session=db=>({
    ...isolated(db),
    async connect(){
      const client=await db.connect();
      return {...isolated(client),release:discard=>client.release(discard)};
    }
  });
  const origin='https://qa.example.invalid';
  const play=(db,data)=>snake(new Request(origin+'/api/snake',{
    method:data?'POST':'GET',headers:{origin,'content-type':'application/json','sec-fetch-site':'same-origin'},
    body:data?JSON.stringify(data):undefined
  }),{PO95_ORIGINS:origin},()=>session(db));
  try{
    await transaction(a,95030,async c=>{
      for(const suffix of ['best','quota']){
        await c.query('CREATE TABLE '+prefix+suffix+' (LIKE po95.snake_'+suffix+' INCLUDING ALL)');
      }
    });
    created=true;
    const one={player:randomBytes(16).toString('hex'),nick:'QA-A',score:40};
    const two={player:randomBytes(16).toString('hex'),nick:'QA-B',score:60};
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
  }finally{
    try{if(created)await a.query('DROP TABLE '+prefix+'best, '+prefix+'quota')}
    finally{await Promise.all([a.end(),b.end(),reader?.end()])}
  }
}
