// Aanvraag van /gratisconcept: mailt de antwoorden naar Thijs en stuurt de aanvrager na 60 seconden een reactie.
// De sleutel staat in Vercel als RESEND_API_KEY en nooit in deze code. Opmaak: _mail.js, persoonlijke link: _portaal.js
const { NAAR, opmaak, stuur, voornaam } = require('./_mail.js'), { HERKEN, DOEL, FASE, maakLink } = require('./_portaal.js');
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
  const a = { naam, bedrijf, email, telefoon, website, herken, doel, fase, budget }, akkoord = goedgekeurd(a), voor = voornaam(naam), leeg = x => x && x.length ? x : 'Niet ingevuld';
  const link = akkoord ? maakLink(a) : '', bel = telefoon.replace(/[^\d+]/g, '');
  if (!await stuur({ to: [NAAR], reply_to: email, subject: `Gratis concept: ${bedrijf}`, ...opmaak({
    kop: ['Nieuwe aanvraag van', bedrijf], preview: `${naam}, ${budget || 'geen budget'}`, groet: false,
    voor: [akkoord ? `Automatisch goedgekeurd. ${naam} krijgt over een minuut de link naar het portaal.` : `Niet direct goedgekeurd, want de antwoorden zijn heel kort. ${naam} krijgt over een minuut een mail om eerst met jou te praten.`],
    rijen: [['Naam', naam], ['Telefoon', telefoon], ['E-mail', email], ['Website', leeg(website)], ['Budget', leeg(budget)], ['Hoe ver', leeg(fase)], ['Herkent', leeg(herken)], ['Moet opleveren', leeg(doel)]],
    knoppen: [{ tekst: `Bel ${voor || 'nu'}`, url: `tel:${bel}` }, ...(link ? [{ tekst: 'Bekijk het portaal', url: link }] : [])], klein: `Antwoord op deze mail gaat direct naar ${naam}.` }) })) return res.status(502).json({ ok: false });

  /* de reactie aan de aanvrager bevat geen vrije tekst, alleen de voornaam */
  const hoi = voor ? `Hoi ${voor},` : 'Hoi,', vraag = 'Vragen? Antwoord gewoon op deze mail, of app me op 06\u00a059\u00a014\u00a039\u00a031.';
  const reactie = akkoord ? { subject: 'Gefeliciteerd, je bent goedgekeurd', ...opmaak({ foto: 'feest', kop: ['Gefeliciteerd,', 'je bent', 'goedgekeurd'], preview: 'Maak je aanvraag af in je persoonlijke portaal.',
    voor: [hoi, 'We hebben je aanvraag ontvangen en je komt in aanmerking voor een gratis websiteconcept.', 'In je persoonlijke portaal maak je je aanvraag af. Vul je gegevens aan en beantwoord een paar vragen, dan gaan wij voor je aan de slag.'],
    knoppen: [{ tekst: 'Open mijn portaal', url: link }], na: ['Hoe beter je de vragen beantwoordt, hoe beter je concept bij je bedrijf past.', vraag], klein: 'Deze link is persoonlijk. Stuur deze mail dus niet door.' }) }
    : { subject: 'Je aanvraag is binnen, zullen we even praten?', ...opmaak({ foto: 'praten', kop: ['Je aanvraag is binnen.', 'Zullen we even praten?'], preview: 'Ik wil je bedrijf eerst wat beter leren kennen.',
    voor: [hoi, 'Leuk dat je een gratis websiteconcept wilt. Ik weet alleen nog te weinig over je bedrijf om er een goed concept voor te maken.', 'Daarom spreek ik je graag eerst even. Een kort gesprek is genoeg, daarna weten we allebei of het past.'],
    knoppen: [{ tekst: 'App Thijs', url: 'https://wa.me/31659143931?text=Hoi%20Thijs%2C%20ik%20heb%20een%20gratis%20websiteconcept%20aangevraagd.' }, { tekst: 'Bel Thijs', url: 'tel:+31629156442' }], na: ['Liever mailen? Antwoord dan gewoon op deze mail, met wanneer ik je kan bellen.'] }) };
  const bevestigd = await stuur({ to: [email], reply_to: NAAR, scheduled_at: new Date(Date.now() + WACHT * 1000).toISOString(), ...reactie });
  if (!bevestigd) await stuur({ to: [NAAR], reply_to: email, subject: `Let op: ${bedrijf} kreeg geen mail`, ...opmaak({ kop: ['Neem zelf contact op met', naam], groet: false, voor: [`De automatische mail naar ${email} kon niet weg.`, ...(link ? ['De tweede knop opent het portaal. Die link kun je zelf doorsturen.'] : [])], knoppen: [{ tekst: `Bel ${voor || 'nu'}`, url: `tel:${bel}` }, ...(link ? [{ tekst: 'Bekijk het portaal', url: link }] : [])] }) });
  return res.status(200).json({ ok: true, bevestigd, akkoord, wacht: WACHT, open: true });   // open is voor wie de pagina van voor deze versie nog open heeft
};
