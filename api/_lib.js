const c = require('crypto');
const mac = p => c.createHmac('sha256', process.env.SESSION_SECRET).update(p).digest('base64url');

exports.sign = o => {
  const p = Buffer.from(JSON.stringify({ ...o, exp: Date.now() + 7 * 864e5 })).toString('base64url');
  return p + '.' + mac(p);
};

exports.user = req => {
  const m = /(?:^|; )s=([^;]+)/.exec(req.headers.cookie || '');
  if (!m || !process.env.SESSION_SECRET) return null;
  const [p, g] = m[1].split('.');
  if (!p || !g || g.length !== mac(p).length || !c.timingSafeEqual(Buffer.from(g), Buffer.from(mac(p)))) return null;
  const o = JSON.parse(Buffer.from(p, 'base64url'));
  return o.exp > Date.now() ? o : null;
};

// Upstash Redis (REST) – dari Vercel Marketplace, tanpa dependensi npm
exports.redis = async (...cmd) => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + tok }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
};
