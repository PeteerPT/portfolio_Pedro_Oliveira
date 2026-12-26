import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Local check for this exact release. No network and no provider credentials.
const root=fileURLToPath(new URL('../',import.meta.url));
const file=n=>readFileSync(join(root,n));
const read=n=>file(n).toString('utf8');
const inventory=JSON.parse(read('scripts/release.json'));
const skip=new Set(['node_modules','.vercel','.git']);
const expected=new Set([...Object.keys(inventory),'scripts/release.json']);
const walk=(prefix='')=>{
  for(const name of readdirSync(join(root,prefix))){
    const n=prefix+name, stat=lstatSync(join(root,n));
    assert(!stat.isSymbolicLink(),'Ligação simbólica inesperada');
    if(!prefix&&skip.has(name)&&stat.isDirectory())continue;
    if(stat.isDirectory()){
      assert([...expected].some(f=>f.startsWith(n+'/')),'Pasta fora do inventário');
      walk(n+'/');
    }else{
      assert(stat.isFile()&&expected.delete(n),'Ficheiro fora do inventário');
    }
  }
};
walk();
assert.equal(expected.size,0,'Ficheiros em falta. Execute primeiro npm run build.');
let bytes=file('scripts/release.json').length;
const scan=/(?:mailto:|tel:\+|(?:hotmail|gmail)\.com\b|libfile_|file_0000|-----BEGIN [\w ]*PRIVATE KEY|postgres(?:ql)?:\/\/[^/\s]+@|(?:re_|ghp_|github_pat_)[a-zA-Z0-9_]{24,})/i;
for(const [n,sha] of Object.entries(inventory)){
  assert(!/(?:^|\/)\.env|\.pem$|\.sqlite|\.zip$|(?:^|\/)approved-cv\//i.test(n));
  const data=file(n);
  if(n.endsWith('.pdf')){
    assert(/^(?:site|public)\/cv\/(?:pt|en|fr|es)\.pdf$/.test(n));
    assert(data.subarray(0,5).toString()==='%PDF-' && data.subarray(-1024).includes('%%EOF'));
  }
  assert(createHash('sha256').update(data).digest('hex')===sha,'O conteúdo diverge da revisão PO95');
  if(!n.startsWith('public/'))bytes+=data.length;
  if(/^(site|public|server|api)\/.*\.(html|css|js|mjs|txt|svg)$/.test(n)){
    const text=data.toString('utf8');
    assert(!scan.test(text),'Verificar privacidade antes de prosseguir');
    if(n.startsWith('public/')&&n.endsWith('.html')&&!['public/index.html'].includes(n)){
      for(const lang of ['pt','en','fr','es']){
        assert.equal(text.split('href="cv/'+lang+'.pdf"').length,3,'Abrir e transferir o currículo');
        assert(text.includes('download="Pedro-Oliveira-'+lang.toUpperCase()+'.pdf"'));
      }
    }
  }
}
assert(bytes<100000000,'O pacote ultrapassa 100 MB');
assert.equal(Object.keys(inventory).filter(n=>/^public\/track\d+\.mp3$/.test(n)).length,30);
const ignore=read('.vercelignore').split(/\r?\n/);
for(const rule of ['public/','node_modules/','approved-cv/','*.pdf','.env*','.vercel/'])assert(ignore.includes(rule));
assert.equal(JSON.parse(read('vercel.json')).outputDirectory,'public');
console.log('PO95 verificada ·',bytes,'bytes de origem · 30 faixas · 4 currículos em 8 páginas · sem publicação');
