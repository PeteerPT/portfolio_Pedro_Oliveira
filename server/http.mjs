export function reply(status, body, extra = {}) {
  return Response.json(body, { status, headers: {
    'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff', ...extra
  }});
}

// No wildcard origin, credentialed CORS, or origin derived from a Host header.
// Only Vercel's own deployment/branch aliases are automatically trusted on previews.
export function originIssue(request, env) {
  const url = new URL(request.url);
  const allow = (env.PO95_ORIGINS || '').split(',').map(s => s.trim());
  if (env.VERCEL_ENV === 'preview') {
    for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL]) {
      if (host && /^[a-z0-9.-]+$/i.test(host)) allow.push('https://' + host);
    }
  }
  if (env.VERCEL_ENV === 'production' && !env.PO95_ORIGINS) allow.push('https://www.portfolio-web.site');
  if (url.protocol !== 'https:') return 'scheme';
  if (!allow.includes(url.origin)) return 'host';
  const origin = request.headers.get('origin');
  if (request.method === 'POST' || origin !== null) {
    if (origin !== url.origin) return 'origin';
  }
  const site = request.headers.get('sec-fetch-site');
  // Address-bar navigation has no initiating origin. Only allow reads, on the
  // deployment host already checked above. A POST still requires its Origin.
  if (site === 'none' && request.method === 'GET' && origin === null &&
    request.headers.get('sec-fetch-mode') === 'navigate') return null;
  return !site || site === 'same-origin' ? null : 'context';
}

export function denied(request,env) {
  const reason=originIssue(request,env);
  if(!reason)return null;
  const detail=request.method==='GET' && env.VERCEL_ENV==='preview' ? {reason} : {};
  return reply(403,{sent:false,error:'forbidden',...detail});
}

export async function readJSON(request, max) {
  const headers = request.headers;
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*"?utf-8"?)?$/i.test(headers.get('content-type') || '') ||
      headers.has('content-encoding')) return { status: 415 };
  if (Number(headers.get('content-length')) > max) return { status: 413 };
  if (!request.body) return { status: 400 };
  const reader = request.body.getReader();
  const data = new Uint8Array(max);
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.byteLength > max) {
        await reader.cancel();
        return { status: 413 };
      }
      data.set(value, length);
      length += value.byteLength;
    }
    const text = new TextDecoder('utf-8', { fatal: true }).decode(data.subarray(0, length));
    return { data: JSON.parse(text) };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
}
