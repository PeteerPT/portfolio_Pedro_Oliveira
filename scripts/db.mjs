import { readFile, stat } from 'node:fs/promises';
import { database, transaction } from '../server/db.mjs';
import { importScores } from '../server/snake.mjs';

let db;
try {
  const [action, file, ...extra] = process.argv.slice(2);
  if (extra.length) throw Error();
  if (action === 'migrate' && !file) {
    const sql = await readFile(new URL('../db/001.sql',import.meta.url),'utf8');
    db = database(process.env);
    await transaction(db,95030,c=>c.query(sql));
    console.log('Esquema po95 preparado.');
  } else if (action === 'import-ranking' && file) {
    const f = await stat(file);
    if (!f.isFile() || f.size > 65536) throw Error();
    const records = JSON.parse(await readFile(file,'utf8'));
    db = database(process.env);
    const changed = await importScores(db,records);
    console.log('Recordes inseridos ou melhorados',changed);
  } else throw Error();
} catch {
  console.error('Operação cancelada. Verifica o comando, a ligação, as permissões e o formato dos dados.');
  process.exitCode = 1;
} finally {
  if (db) await db.end();
}
