// The check-in log: a short list of { id, at, facilitator } entries.
// `store` is anything with read() -> entries[] and write(entries).

const MAX_ENTRIES = 500;
// Reaching the last screen twice in one sitting should not log twice.
const DUPLICATE_WINDOW_MS = 6 * 60 * 60 * 1000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function clean(entries) {
  return (Array.isArray(entries) ? entries : [])
    .filter((e) => e && typeof e.id === 'string' && !Number.isNaN(Date.parse(e.at)))
    .map((e) => ({ id: e.id, at: new Date(e.at).toISOString(), facilitator: String(e.facilitator || '').slice(0, 40) }))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, MAX_ENTRIES);
}

export async function handleLogRequest(request, store, now = () => new Date()) {
  let entries;
  try {
    entries = clean(await store.read());
  } catch (err) {
    if (err && err.code === 'not_configured') return json({ error: 'not_configured' }, 503);
    console.error('check-in log: read failed', err);
    return json({ error: 'storage_error' }, 502);
  }

  if (request.method === 'GET') return json({ entries });

  try {
    if (request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const latest = entries[0];
      if (latest && now().getTime() - Date.parse(latest.at) < DUPLICATE_WINDOW_MS) {
        return json({ entries, added: false });
      }
      const entry = {
        id: crypto.randomUUID(),
        at: now().toISOString(),
        facilitator: String((body && body.facilitator) || '').slice(0, 40),
      };
      entries = clean([entry, ...entries]);
      await store.write(entries);
      return json({ entries, added: true }, 201);
    }

    if (request.method === 'DELETE') {
      const id = new URL(request.url).searchParams.get('id');
      const remaining = entries.filter((e) => e.id !== id);
      if (remaining.length !== entries.length) await store.write(remaining);
      return json({ entries: remaining });
    }
  } catch (err) {
    console.error('check-in log: write failed', err);
    return json({ error: 'storage_error' }, 502);
  }

  return json({ error: 'method_not_allowed' }, 405);
}
