// Aanvraag van /gratisconcept: mailt de antwoorden via Resend naar Thijs en stuurt de aanvrager een bevestiging.
// De sleutel staat in Vercel als RESEND_API_KEY en nooit in deze code.
const { NAAR, stuur, aanvraagMail } = require('./_mail.js');   // opmaak van de mail aan Thijs
const { nieuweLead, moment, mailMoment, noteer, beheerKnop } = require('./_opslag.js');   // bewaren voor /beheer
/* zelfde antwoorden als VRAGEN in assets/gratisconcept.js. Iets anders komt er niet door */
const HERKEN = ['Te weinig aanvragen via mijn site', 'Mijn site is verouderd', 'Ik word slecht gevonden', 'Mijn site past niet meer bij mijn bedrijf', 'Ik heb nog geen website', 'Aanpassen is gedoe'];
const DOEL = ['Meer aanvragen', 'Meer verkopen', 'Betere klanten', 'Professioneler overkomen', 'Nieuw personeel', 'Minder losse vragen'];
const FASE = ['Ik oriënteer me nog', 'Ik vergelijk bureaus', 'Ik wil binnen 3 maanden online', 'Ik wil zo snel mogelijk starten'];
const BUDGET = /^(Ik wil eerst advies|€ [\d.]{2,6}\+? (in één keer|per maand))$/;
/* tussen deze uren kijkt er iemand direct mee en beloven we reactie binnen een paar minuten. Daarbuiten zeggen we eerlijk wanneer wel */
const VAN_UUR = 9, TOT_UUR = 21;
const meekijken = () => { const u = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', hourCycle: 'h23' }).format(new Date())); return { open: u >= VAN_UUR && u < TOT_UUR, straks: `${u < VAN_UUR ? 'vanochtend' : 'morgenochtend'} vanaf ${VAN_UUR} uur` }; };
const keer = new Map();   // een rem per bezoeker tegen misbruik
const schoon = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const kies = (x, lijst) => lijst.filter(l => Array.isArray(x) && x.includes(l));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const sleutel = process.env.RESEND_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ klaar: !!sleutel });
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let gast = ''; try { gast = new URL(req.headers.origin).host; } catch (e) {}
  if (gast !== req.headers.host) return res.status(403).json({ ok: false });

  let b = {}; try { b = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) || {}; } catch (e) { return res.status(400).json({ ok: false }); }
  if (b.val) return res.status(200).json({ ok: true, bevestigd: true, ...meekijken() });   // een robot vulde het verborgen veld in
  const naam = schoon(b.naam, 60), bedrijf = schoon(b.bedrijf, 80), email = schoon(b.email, 120), website = schoon(b.website, 160);
  const telefoon = schoon(b.telefoon, 24).replace(/[^\d+() .-]/g, ''), cijfers = telefoon.replace(/\D/g, '').length;
  const herken = kies(b.herken, HERKEN), doel = kies(b.doel, DOEL), fase = FASE.includes(b.fase) ? b.fase : '', budget = BUDGET.test(b.budget) ? b.budget : '';
  if (naam.length < 2 || bedrijf.length < 2 || cijfers < 9 || cijfers > 15 || !/^[^\s@,;:"()]+@[^\s@,;:"()]+\.[^\s@,;:"()]{2,}$/.test(email)) return res.status(400).json({ ok: false });

  const ip = String(req.headers['x-real-ip'] || ''), nu = Date.now(), eerder = (keer.get(ip) || []).filter(t => nu - t < 600000);
  if (eerder.length >= 4) return res.status(429).json({ ok: false });
  if (keer.size > 2000) keer.clear(); keer.set(ip, [...eerder, nu]);

  if (!sleutel) { console.error('RESEND_API_KEY ontbreekt'); return res.status(503).json({ ok: false }); }
  const { open, straks } = meekijken(), info = [['Budget', budget], ['Hoe ver', fase], ['Herkent', herken.join(', ')], ['Moet opleveren', doel.join(', ')]].filter(r => r[1]);
  const lead = nieuweLead('aanvraag', { naam, bedrijf, tel: telefoon, mail: email, site: website }, info, [moment('vorm', 'Aanvraag binnen', 'Via /gratisconcept', { k: 'a' })]);
  const aanThijs = aanvraagMail({ naam, bedrijf, email, telefoon, website, herken, doel, fase, budget }, `Beloofd: **reactie ${open ? 'binnen een paar minuten' : straks}**.`, [beheerKnop(lead, gast)]), nr = await stuur(aanThijs);
  if (!nr) return res.status(502).json({ ok: false });

  /* de bevestiging bevat geen vrije tekst, alleen een voornaam van letters: zo kan niemand er reclame mee rondsturen */
  const voor = (/^[\p{L}'-]{2,20}(?= |$)/u.exec(naam) || [''])[0], hoi = voor ? `Hoi ${voor},` : 'Hoi,';
  const delen = ['Je aanvraag voor een gratis websiteconcept is binnen. Leuk!', `${open ? 'We kijken er nu direct naar. Binnen een paar minuten krijg je een reactie in je mail.' : `We kijken er ${straks} als eerste naar en mailen je dan een reactie.`} Daarna maken we drie concepten voor je. Jij kiest, en je zit nergens aan vast.`, 'Wil je nog iets kwijt? Antwoord gewoon op deze mail, of app me op 06 59 14 39 31.'];
  const reactie = { to: [email], reply_to: NAAR, subject: 'Je aanvraag is binnen', text: `${hoi}\n\n${delen.join('\n\n')}\n\nGroet,\nThijs\nthijsmaaktwebsites.nl`,
    html: `<div style="max-width:520px;margin:0 auto;padding:32px 20px;font:16px/1.6 Inter,Helvetica,Arial,sans-serif;color:#0b0b0c"><p style="margin:0 0 18px">${hoi}</p>${delen.map(d => `<p style="margin:0 0 18px">${d}</p>`).join('')}<p style="margin:0">Groet,<br><b>Thijs</b><br><a href="https://thijsmaaktwebsites.nl" style="color:#0b0b0c">thijsmaaktwebsites.nl</a></p></div>` }, nr2 = await stuur(reactie), bevestigd = !!nr2;
  lead.t.push(mailMoment(nr, aanThijs), nr2 ? mailMoment(nr2, reactie) : moment('fout', 'Bevestiging kon niet weg', `Mail aan ${email}`, { k: 'r' }));
  await noteer(d => { d.leads.push(lead); });
  return res.status(200).json({ ok: true, bevestigd, open, straks });
};
