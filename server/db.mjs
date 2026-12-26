import pg from 'pg';

export function dbOptions(raw) {
  const url = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname ||
      url.pathname.length < 2 || !url.username || !url.password) throw Error('postgres configuration');
  // pg replaces the supplied TLS settings when it sees sslmode in the URI.
  // Never downgrade validation even if a provider uses sslmode=require.
  for (const [k,v] of url.searchParams) {
    if (k === 'sslmode' && ['require', 'verify-full'].includes(v)) continue;
    if (k === 'channel_binding' && ['prefer', 'require'].includes(v)) continue;
    throw Error('unsupported connection option');
  }
  const enableChannelBinding = url.searchParams.has('channel_binding');
  url.search = '';
  return { connectionString:url.href, ssl:{rejectUnauthorized:true}, enableChannelBinding,
    max:2, idleTimeoutMillis:10000, connectionTimeoutMillis:2500, query_timeout:3500,
    allowExitOnIdle:true };
}

export function dbReady(env) {
  try { dbOptions(env.DATABASE_URL); return true; } catch { return false; }
}

let pool;
export function database(env) {
  if (!pool) {
    pool = new pg.Pool(dbOptions(env.DATABASE_URL));
    pool.on('error', () => { /* pg discards a failed idle connection. Do not log its URI. */ });
  }
  return pool;
}

// Transaction-scoped locks support pooled connections. One key per resource.
// Obtain a fresh snapshot after locking so simultaneous requests see the last write.
export async function transaction(db, key, work) {
  const client = await db.connect();
  let discard = false;
  try {
    await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
    await client.query("SET LOCAL lock_timeout = '2s'");
    await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [key]);
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { discard = true; }
    throw error;
  } finally {
    client.release(discard);
  }
}
