const { user, redis } = require('./_lib');

module.exports = async (req, res) => {
  const u = user(req);
  if (!u) return res.status(401).json({ error: 'login' });
  const key = 'hpm:' + u.id;
  try {
    if (req.method === 'PUT') {
      const b = req.body;
      if (!b || !Array.isArray(b.projects) || !Array.isArray(b.tasks) || !Array.isArray(b.risks)) return res.status(400).json({ error: 'format data tidak valid' });
      const s = JSON.stringify({ projects: b.projects, tasks: b.tasks, risks: b.risks, mils: Array.isArray(b.mils) ? b.mils : [], hist: Array.isArray(b.hist) ? b.hist.slice(-400) : [] });
      if (s.length > 500000) return res.status(413).json({ error: 'data terlalu besar' });
      await redis('SET', key, s);
      return res.json({ ok: true });
    }
    const r = await redis('GET', key);
    res.json(r ? JSON.parse(r) : null);
  } catch (e) {
    res.status(500).json({ error: 'database error' });
  }
};
