// "Bel mij terug": stuurt naam en nummer via Resend naar de mail van Thijs.
// De sleutel staat in Vercel als RESEND_API_KEY en nooit in deze code.
const NAAR = 'thijs@webpakket.io', VAN = 'Thijs maakt websites <website@thijsmaaktwebsites.nl>';
const KEUZES = ['Een nieuwe website', 'Een webshop', 'Beter gevonden worden', 'Weet ik nog niet', 'Gratis websiteconcept'];
const keer = new Map();   // een rem per bezoeker tegen misbruik
const schoon = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const sleutel = process.env.RESEND_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ klaar: !!sleutel });
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let gast = ''; try { gast = new URL(req.headers.origin).host; } catch (e) {}
  if (gast !== req.headers.host) return res.status(403).json({ ok: false });

  let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}; } catch (e) { return res.status(400).json({ ok: false }); }
  if (b.val) return res.status(200).json({ ok: true });   // een robot vulde het verborgen veld in
  const naam = schoon(b.naam, 60), nummer = schoon(b.nummer, 24).replace(/[^\d+() -]/g, ''), hulp = KEUZES.includes(b.hulp) ? b.hulp : 'Niet gekozen', cijfers = nummer.replace(/\D/g, '').length;
  if (cijfers < 9 || cijfers > 15) return res.status(400).json({ ok: false });

  const ip = String(req.headers['x-real-ip'] || ''), nu = Date.now(), eerder = (keer.get(ip) || []).filter(t => nu - t < 600000);
  if (eerder.length >= 5) return res.status(429).json({ ok: false });
  if (keer.size > 2000) keer.clear(); keer.set(ip, [...eerder, nu]);

  if (!sleutel) { console.error('RESEND_API_KEY ontbreekt'); return res.status(503).json({ ok: false }); }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${sleutel}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: VAN, to: [NAAR], subject: `Bel mij terug: ${naam || nummer}`, text: `Er wil iemand teruggebeld worden.\n\nNaam: ${naam || 'Niet ingevuld'}\nTelefoonnummer: ${nummer}\nWaarmee helpen: ${hulp}\n\nVerstuurd via thijsmaaktwebsites.nl` })
    });
    if (!r.ok) { const f = await r.json().catch(() => ({})); console.error('Resend', r.status, f.name || '', f.message || ''); return res.status(502).json({ ok: false }); }
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('Resend onbereikbaar', e.name); return res.status(502).json({ ok: false }); }
};
