// Alleen op de testversie: controleert het overnemen van oude mails. Nooit naar main
const { hkdfSync, createHmac } = require('crypto');
module.exports = async (req, res) => {
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end();
  const p = Buffer.from(JSON.stringify(['kamer', 'thijs@webpakket.io', Date.now() / 1000 + 60])).toString('base64url'), h = createHmac('sha256', Buffer.from(hkdfSync('sha256', process.env.RESEND_API_KEY, '', `beheer-v1-${process.env.VERCEL_ENV}`, 32))).update(p).digest('base64url');
  const roep = body => new Promise(k => { let s = 200; const r = { setHeader() {}, status(x) { s = x; return r; }, json(o) { k({ s, ...o }); } }; require('./beheer.js')({ method: 'POST', headers: { origin: 'https://x', host: 'x', cookie: `__Host-beheer=${p}.${h}` }, body }, r); });
  const a = await roep({ doe: 'mails' }), b = a.mails?.[0] ? await roep({ doe: 'mail', id: a.mails[0].id }) : {};
  res.status(200).json({ s: a.s, mails: a.mails?.length, standen: a.mails?.map(m => m.stand), leads: a.leads?.map(l => [l.soort, l.st, l.sinds, l.info.length, [l.naam, l.bedrijf, l.tel, l.mail].map(x => !!x), l.t.map(t => t.titel.slice(0, 14))]), html: b.html?.length });
};
