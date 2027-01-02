// Alleen op de testversie: controleert of opslag en Resend te lezen zijn. Nooit naar main
const { lees, pas } = require('./_opslag.js');
module.exports = async (req, res) => {
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end();
  const uit = {}; try { await Promise.all([1, 2, 3, 4].map(() => pas(d => { d.proef = (d.proef || 0) + 1; }))); uit.proef = (await lees()).data.proef; uit.leads = (await lees()).data.leads.length; uit.winkel = true; } catch (e) { uit.opslag = e.message; }
  const r = await fetch('https://api.resend.com/emails?limit=1', { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` } }); uit.resend = r.status; if (!r.ok) uit.reden = (await r.json()).name;
  res.status(200).json(uit);
};
