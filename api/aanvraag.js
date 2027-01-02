// Aanvraag van /gratisconcept: mailt de antwoorden naar Thijs en stuurt de aanvrager na 60 seconden een reactie.
// De sleutel staat in Vercel als RESEND_API_KEY en nooit in deze code. Opmaak: _mail.js, persoonlijke link: _portaal.js
const { NAAR, opmaak, stuur, voornaam, aanvraagMail } = require('./_mail.js'), { HERKEN, DOEL, FASE, maakLink } = require('./_portaal.js');
const { nieuweLead, moment, mailMoment, noteer, beheerKnop } = require('./_opslag.js');   // bewaren voor /beheer
const WACHT = 60;   // seconden tot de reactie
const BUDGET = /^(Ik wil eerst advies|€ [\d.]{2,6}\+? (in één keer|per maand))$/;
/* Iedereen wordt goedgekeurd, behalve wie zich er heel kort van afmaakt: bij beide vinkvragen maar een antwoord en ook geen budget gekozen. Dan eerst een gesprek */
const goedgekeurd = a => !(a.herken.length < 2 && a.doel.length < 2 && !a.budget.startsWith('€'));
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
  if (b.val) return res.status(200).json({ ok: true, bevestigd: true, akkoord: true, wacht: WACHT });   // een robot vulde het verborgen veld in
  const naam = schoon(b.naam, 60), bedrijf = schoon(b.bedrijf, 80), email = schoon(b.email, 120), website = schoon(b.website, 160);
  const telefoon = schoon(b.telefoon, 24).replace(/[^\d+() .-]/g, ''), cijfers = telefoon.replace(/\D/g, '').length;
  const herken = kies(b.herken, HERKEN), doel = kies(b.doel, DOEL), fase = FASE.includes(b.fase) ? b.fase : '', budget = BUDGET.test(b.budget) ? b.budget : '';
  if (naam.length < 2 || bedrijf.length < 2 || cijfers < 9 || cijfers > 15 || !/^[^\s@,;:"()]+@[^\s@,;:"()]+\.[^\s@,;:"()]{2,}$/.test(email)) return res.status(400).json({ ok: false });

  const ip = String(req.headers['x-real-ip'] || ''), nu = Date.now(), eerder = (keer.get(ip) || []).filter(t => nu - t < 600000);
  if (eerder.length >= 4) return res.status(429).json({ ok: false });
  if (keer.size > 2000) keer.clear(); keer.set(ip, [...eerder, nu]);

  if (!sleutel) { console.error('RESEND_API_KEY ontbreekt'); return res.status(503).json({ ok: false }); }
  const a = { naam, bedrijf, email, telefoon, website, herken, doel, fase, budget }, akkoord = goedgekeurd(a), voor = voornaam(naam);
  const link = akkoord ? maakLink(a, gast) : '', bel = telefoon.replace(/[^\d+]/g, '');
  const lead = nieuweLead('aanvraag', { naam, bedrijf, tel: telefoon, mail: email, site: website }, [['Budget', budget], ['Hoe ver', fase], ['Herkent', herken.join(', ')], ['Moet opleveren', doel.join(', ')]].filter(r => r[1]), [moment('vorm', 'Aanvraag binnen', akkoord ? 'Automatisch goedgekeurd' : 'Korte antwoorden, dus eerst een gesprek', { k: 'a' })]);
  const aanThijs = aanvraagMail(a, akkoord ? '**Automatisch goedgekeurd.** De mail met de link naar het portaal gaat over een minuut weg.' : '**Eerst een gesprek.** De antwoorden zijn heel kort. Over een minuut gaat de uitnodiging om te bellen weg.', [beheerKnop(lead, gast), ...(link ? [{ tekst: 'Bekijk het portaal', url: link.replace('#', '?kijk#') }] : [])]), nr = await stuur(aanThijs);
  if (!nr) return res.status(502).json({ ok: false });

  /* de reactie aan de aanvrager bevat geen vrije tekst, alleen de voornaam */
  const reactie = akkoord ? { subject: voor ? `${voor}, je bent goedgekeurd` : 'Je bent goedgekeurd', ...opmaak({ foto: 'feest', kop: [voor ? `Gefeliciteerd ${voor},` : 'Gefeliciteerd,', 'je bent', 'goedgekeurd'], preview: 'Nog twee dingen te doen voor je gratis websiteconcept.',
    voor: ['Nog **twee dingen** te doen voor je gratis websiteconcept. Daarna **bel ik je even**.'], taken: [['Aanvraag versturen', true], ['**Vul je gegevens** aan'], ['**Beantwoord een paar vragen**']],
    knoppen: [{ tekst: 'Open mijn portaal', url: link }], na: ['**Hoe beter je antwoorden, hoe beter je concept.**'], hulp: true, klein: 'Deze link is persoonlijk. Stuur deze mail dus niet door.' }) }
    : { subject: voor ? `${voor}, je aanvraag is binnen` : 'Je aanvraag is binnen', ...opmaak({ foto: 'praten', kop: voor ? [`${voor},`, 'je aanvraag is binnen.'] : ['Je aanvraag', 'is binnen.'], preview: 'Ik bespreek je antwoorden graag even met je.',
    voor: ['Ik **bespreek je antwoorden graag even** voordat wij aan de gang gaan.', 'Ik heb nog een paar vragen over je bedrijf en over wat je met je website wilt bereiken. Daarom bel ik altijd eerst even met de ondernemer.', '**Een belletje van 10 minuten is genoeg.**'],
    knoppen: [{ tekst: 'App wanneer ik kan bellen', url: 'https://wa.me/31659143931?text=Hoi%20Thijs%2C%20ik%20heb%20een%20gratis%20websiteconcept%20aangevraagd.%20Je%20kunt%20me%20bellen%20op%3A%20' }] }) };
  const aanKlant = { to: [email], reply_to: NAAR, scheduled_at: new Date(Date.now() + WACHT * 1000).toISOString(), ...reactie }, nr2 = await stuur(aanKlant), bevestigd = !!nr2;
  lead.t.push(mailMoment(nr, aanThijs), nr2 ? mailMoment(nr2, aanKlant) : moment('fout', 'Mail aan de klant kon niet weg', `Aan ${email}`, { k: 'r' }));
  if (!bevestigd) await stuur({ to: [NAAR], reply_to: email, subject: `Let op: ${bedrijf} kreeg geen mail`, ...opmaak({ kop: ['Neem zelf contact op met', naam], groet: false, voor: [`De automatische mail naar ${email} kon niet weg.`, ...(link ? ['De tweede knop opent het portaal. Die link kun je zelf doorsturen.'] : [])], knoppen: [{ tekst: `Bel ${voor || 'nu'}`, url: `tel:${bel}` }, ...(link ? [{ tekst: 'Bekijk het portaal', url: link }] : [])] }) });
  await noteer(d => { d.leads.push(lead); });
  return res.status(200).json({ ok: true, bevestigd, akkoord, wacht: WACHT, open: true });   // open is voor wie de pagina van voor deze versie nog open heeft
};
