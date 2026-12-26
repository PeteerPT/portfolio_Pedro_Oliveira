import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname,relative,sep} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const site=join(root,'site'),out=join(root,'public');
const inventory=JSON.parse(readFileSync(join(root,'scripts/release.json'),'utf8'));
function files(folder,base=folder){
 if(!existsSync(folder))return [];
 if(lstatSync(folder).isSymbolicLink())throw Error('Use apenas pastas locais.');
 return readdirSync(folder,{withFileTypes:true}).flatMap(entry=>{
  const file=join(folder,entry.name);
  if(entry.isDirectory())return files(file,base);
  if(!entry.isFile())throw Error('Tipo de ficheiro não permitido.');
  return [relative(base,file).split(sep).join('/')];
 });
}
const allowed=Object.keys(inventory).filter(n=>n.startsWith('site/')).map(n=>n.slice(5)).sort();
if(!allowed.includes('index.html')||allowed.filter(n=>/^track\d+\.mp3$/.test(n)).length!==30)throw Error('Frontend incompleto.');
const resume=n=>/^cv\/(?:pt|en|fr|es)\.pdf$/.test(n);
if(allowed.filter(resume).length!==4)throw Error('Currículos incompletos.');
if(allowed.some(n=>!resume(n)&&!/^(?:projetos\/)?[A-Za-z0-9_-]+\.(?:js|html|css|mp3|webp|svg|png|txt)$/.test(n)))throw Error('Verifique o inventário.');
if(JSON.stringify(files(site).sort())!==JSON.stringify(allowed))throw Error('Origem diferente do inventário.');
const preview=process.env.VERCEL_ENV==='preview';
if(process.env.VERCEL==='1'){
 const {provision}=await import('./neon.mjs');
 await provision(process.env);
}
if(files(out).some(n=>!allowed.includes(n)&&!(preview&&n==='validacao.html')))throw Error('Use uma pasta de saída limpa.');
for(const name of allowed){
 const data=readFileSync(join(site,name));
 if(createHash('sha256').update(data).digest('hex')!==inventory['site/'+name])throw Error('Conteúdo alterado em '+name);
 const file=join(out,name);
 mkdirSync(dirname(file),{recursive:true});writeFileSync(file,data);
}
if(preview){
 const expected=Object.fromEntries(allowed.filter(resume).map(n=>[n,inventory['site/'+n]]));
 const html=readFileSync(join(root,'scripts','validation.html'),'utf8');
 writeFileSync(join(out,'validacao.html'),html.replace('__APPROVED_PDFS__',JSON.stringify(expected)));
}
console.log('PO95 · '+allowed.length+' ficheiros em public/');
