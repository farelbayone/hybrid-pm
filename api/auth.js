const { sign, user } = require('./_lib');
const ck = (n, v, age) => `${n}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

module.exports = async (req, res) => {
  const a = req.query.a;
  const base = `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const cb = base + '/api/auth?a=callback';

  if (a === 'me') {
    const u = user(req);
    return u ? res.json({ id: u.id, login: u.login, avatar: u.avatar }) : res.status(401).json({ error: 'login' });
  }
  if (a === 'logout') {
    res.setHeader('Set-Cookie', ck('s', '', 0));
    return res.redirect(302, '/');
  }
  if (a === 'login') {
    const st = require('crypto').randomBytes(16).toString('hex');
    res.setHeader('Set-Cookie', ck('st', st, 600));
    return res.redirect(302, 'https://github.com/login/oauth/authorize?' + new URLSearchParams({
      client_id: (process.env.GITHUB_ID || '').trim(), redirect_uri: cb, state: st, scope: 'read:user' }));
  }
  if (a === 'callback') {
    const saved = /(?:^|; )st=([^;]+)/.exec(req.headers.cookie || '');
    if (!saved || saved[1] !== req.query.state || !req.query.code) return res.status(400).send('Login gagal: state tidak cocok. Coba lagi.');
    const t = await (await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: (process.env.GITHUB_ID || '').trim(), client_secret: (process.env.GITHUB_SECRET || '').trim(), code: req.query.code, redirect_uri: cb }) })).json();
    if (!t.access_token) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(400).send('Login gagal: GitHub menolak kode. Alasan: ' + String(t.error_description || t.error || 'tidak ada detail').slice(0, 200));
    }
    const g = await (await fetch('https://api.github.com/user', { headers: { Authorization: 'Bearer ' + t.access_token, 'User-Agent': 'hybrid-pm' } })).json();
    const allow = (process.env.ALLOWED_USERS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    if (allow.length && !allow.includes(String(g.login).toLowerCase())) return res.status(403).send('Akun GitHub ini tidak diizinkan.');
    res.setHeader('Set-Cookie', [ck('s', sign({ id: g.id, login: g.login, avatar: g.avatar_url }), 604800), ck('st', '', 0)]);
    return res.redirect(302, '/');
  }
  res.status(404).end();
};
