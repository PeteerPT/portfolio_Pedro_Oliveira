import { createHash } from 'node:crypto';
import { database, transaction } from './db.mjs';
import { actorKey, denied, readJSON, reply } from './http.mjs';

const lock = 95031;
const ranking = 'SELECT nick, score FROM po95.snake_best ORDER BY score DESC, updated ASC, player ASC LIMIT 10';
const prune = 'DELETE FROM po95.snake_best WHERE player IN (SELECT player FROM po95.snake_best ORDER BY score DESC, updated ASC, player ASC OFFSET 100)';
const save = 'INSERT INTO po95.snake_best AS current_best (player,nick,score,updated) VALUES ($1,$2,$3,$4) ON CONFLICT(player) DO UPDATE SET nick=excluded.nick,score=excluded.score,updated=excluded.updated ';
const validScore = n => Number.isInteger(n) && n > 0 && n <= 3150 && n % 10 === 0;
const validNick = s => typeof s === 'string' && /^[A-Za-zÀ-ÖØ-öø-ÿ0-9 _-]{0,16}$/.test(s);
const validID = (s, width) => typeof s === 'string' && s.length === width && /^[a-f0-9]+$/.test(s);
const fields = (entry, expected) => entry && typeof entry === 'object' && Object.keys(entry).sort().join(',') === expected;
const fail = status => reply(status, status === 503 ? {error:'ranking_unavailable'} : {});

async function record(client, actor, player, nick, score) {
  const now = Date.now(), bucket = Math.floor(now / 60000);
  await client.query('DELETE FROM po95.snake_quota WHERE bucket < $1', [bucket - 1]);
  await client.query('DELETE FROM po95.snake_origin WHERE bucket < $1', [bucket - 1]);
  // The ranking transaction lock covers both budgets. Never grow the origin
  // table once full, or spend a global slot on a throttled source.
  const source = await client.query(
    'INSERT INTO po95.snake_origin AS o (actor,bucket,attempts) ' +
    'SELECT $1::text,$2::bigint,1 WHERE NOT EXISTS ' +
    '(SELECT 1 FROM po95.snake_quota WHERE bucket=$2 AND attempts>=30) ' +
    'ON CONFLICT(actor,bucket) DO UPDATE SET attempts=o.attempts+1 WHERE o.attempts<8',
    [actor,bucket]);
  if (!source.rowCount) return fail(429);
  const quota = await client.query('INSERT INTO po95.snake_quota AS q (bucket,attempts) VALUES ($1,1) ON CONFLICT(bucket) DO UPDATE SET attempts=q.attempts+1 WHERE q.attempts<30', [bucket]);
  if (!quota.rowCount) return fail(429);
  const result = await client.query(save + 'WHERE excluded.score>=current_best.score AND current_best.updated<=$5', [player,nick,score,now,now-3000]);
  if (!result.rowCount) {
    const { rows } = await client.query('SELECT score FROM po95.snake_best WHERE player=$1', [player]);
    if (rows[0] && rows[0].score <= score) return fail(429);
  }
  await client.query(prune);
  return reply(200,{scores:(await client.query(ranking)).rows});
}

export async function snake(req, env, dbFactory = database) {
  const url = new URL(req.url);
  if (url.pathname !== '/api/snake' || url.search) return fail(400);
  if (!['GET','POST'].includes(req.method)) return fail(405);
  const denial=denied(req,env);
  if (denial) return denial;
  try {
    if (req.method === 'GET') return reply(200,{scores:(await dbFactory(env).query(ranking)).rows});
    const actor = actorKey(req,env,'snake');
    if (!actor) return fail(403);
    const { status, data } = await readJSON(req,512);
    if (status) return fail(status);
    if (!fields(data,'nick,player,score') || !validID(data.player,32) ||
        !validNick(data.nick) || !validScore(data.score)) return fail(400);
    const id = createHash('sha256').update(data.player).digest('hex');
    return await transaction(dbFactory(env),lock,client => record(client,actor,id,data.nick.trim(),data.score));
  } catch {
    return fail(503);
  }
}

// CLI-only. Import D1's private rows without hashing a stored ID a second time.
export async function importScores(db, rows) {
  const ids = new Set();
  if (!Array.isArray(rows) || rows.length > 100) throw Error('expected up to 100 rows');
  for (const row of rows) {
    if (!fields(row,'nick,player,score,updated') || !validID(row.player,64) || ids.has(row.player) ||
        !validNick(row.nick) || !validScore(row.score) || !Number.isSafeInteger(row.updated) ||
        row.updated < 1000000000000 || row.updated > Date.now()+60000) throw Error('invalid score export');
    ids.add(row.player);
  }
  return transaction(db,lock,async client=>{
    let changed = 0;
    for (const {player,nick,score,updated} of rows) {
      const result = await client.query(save + 'WHERE excluded.score>current_best.score OR (excluded.score=current_best.score AND excluded.updated<current_best.updated)', [player,nick.trim(),score,updated]);
      changed += result.rowCount;
    }
    await client.query(prune);
    return changed;
  });
}
