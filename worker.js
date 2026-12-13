// Cloudflare Worker: serves the invitation page and a shared Christmas leaderboard.
// Scores are stored in one KV key ("board"), top 50, best score per name.
const MAX_SCORE = 50000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

async function loadBoard(env) {
  const raw = await env.SCORES.get('board');
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/scores') {
      if (request.method === 'GET') {
        return json({ scores: (await loadBoard(env)).slice(0, 25) });
      }
      if (request.method === 'POST') {
        let body;
        try { body = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
        if (!body || typeof body !== 'object') return json({ error: 'bad json' }, 400);
        const name = String(body.name ?? '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
        const score = Math.floor(Number(body.score));
        if (!name || !Number.isFinite(score) || score < 1 || score > MAX_SCORE) {
          return json({ error: 'invalid name or score' }, 400);
        }
        const board = await loadBoard(env);
        const existing = board.find((e) => e.name.toLowerCase() === name.toLowerCase());
        if (existing) {
          if (score > existing.score) { existing.score = score; existing.name = name; existing.t = Date.now(); }
        } else {
          board.push({ name, score, t: Date.now() });
        }
        board.sort((a, b) => b.score - a.score || a.t - b.t);
        const top = board.slice(0, 50);
        await env.SCORES.put('board', JSON.stringify(top));
        return json({ scores: top.slice(0, 25) });
      }
      return json({ error: 'method not allowed' }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
