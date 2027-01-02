// Portaal op /portaal. POST { code } geeft naam, bedrijf en website terug. POST { code, antwoorden, bestanden } mailt alles naar Thijs.
// De code is de aanvraag zelf, versleuteld (zie _portaal.js). Er wordt hier niets bewaard.
const { leesCode } = require('./_portaal');
const { NAAR, opmaak, stuur, voornaam } = require('./_mail');
const schoon = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const lijst = (x, max, n) => (Array.isArray(x) ? x : []).slice(0, max).map(s => schoon(s, n)).filter(Boolean);
/* bestandstype komt uit de inhoud, niet uit de naam */
const soortVan = b => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg' : b.subarray(0, 4).toString('latin1') === '\x89PNG' ? 'png' : b.subarray(0, 5).toString() === '%PDF-' ? 'pdf' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : /<svg[\s>]/i.test(b.subarray(0, 3000).toString()) && !/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(b.toString()) ? 'svg' : '';
const keer = new Map();   // een rem per link tegen misbruik

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let gast = ''; try { gast = new URL(req.headers.origin).host; } catch (e) {}
  if (gast !== req.headers.host) return res.status(403).json({ ok: false });
  let b = {}; try { b = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) || {}; } catch (e) { return res.status(400).json({ ok: false }); }
  if (!process.env.RESEND_API_KEY) { console.error('RESEND_API_KEY ontbreekt'); return res.status(503).json({ ok: false }); }
  const wie = leesCode(b.code); if (!wie) return res.status(404).json({ ok: false });
  if (!b.antwoorden) return res.status(200).json({ ok: true, naam: wie.naam, bedrijf: wie.bedrijf, website: wie.website });

  const nu = Date.now(), eerder = (keer.get(b.code) || []).filter(t => nu - t < 3600000);
  if (eerder.length >= 5) return res.status(429).json({ ok: false });

  const a = b.antwoorden, wat = schoon(a.wat, 900), klant = schoon(a.klant, 120), regio = schoon(a.regio, 80), diensten = lijst(a.diensten, 4, 80), actie = schoon(a.actie, 40), waarom = schoon(a.waarom, 900);
  const sites = lijst(a.sites, 6, 40), kleuren = lijst(a.kleuren, 3, 7).filter(k => /^#[0-9a-f]{6}$/i.test(k)), kleurkeus = schoon(a.kleurkeus, 40), mooi = schoon(a.mooi, 300), niet = schoon(a.niet, 200);
  if (wat.length < 10 || waarom.length < 10 || klant.length < 2 || !diensten.length || !actie) return res.status(400).json({ ok: false });

  const bijlagen = []; let fotos = 0, logo = false, mislukt = 0;
  for (const f of (Array.isArray(b.bestanden) ? b.bestanden : []).slice(0, 6)) {
    const inhoud = Buffer.from(String(f?.data || '').replace(/^data:[^,]*,/, ''), 'base64'), type = soortVan(inhoud);
    if (!type || inhoud.length > 3e6) { mislukt++; continue; }
    const naam = schoon(f.naam, 80).replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 50) || 'bestand';
    if (f.soort === 'logo') logo = true; else fotos++;
    bijlagen.push({ filename: `${f.soort === 'logo' ? 'logo' : `foto ${fotos}`} ${naam}.${type}`, content: inhoud.toString('base64') });
  }

  keer.size > 2000 && keer.clear(); keer.set(b.code, [...eerder, nu]);
  const nvt = 'Niet ingevuld', beeld = [logo && 'Logo', fotos && `${fotos} ${fotos === 1 ? 'foto' : 'foto\'s'}`, mislukt && `${mislukt} bestand${mislukt === 1 ? '' : 'en'} niet te openen, vraag ernaar`].filter(Boolean).join(', ') || 'Niets meegestuurd';
  const rijen = [['Wat ze doen', wat], ['Ideale klant', klant], ['Regio', regio || nvt], ['Aanbod', diensten], ['Belangrijkste knop', actie], ['Waarom zij', waarom], ['Stijl', sites.length ? sites : nvt], ['Kleuren', kleuren.length ? kleuren : kleurkeus || nvt], ['Mooie website', mooi || nvt], ['Zeker niet', niet || nvt], ['Logo en foto\'s', beeld],
    ['Naam', wie.naam], ['Telefoon', wie.telefoon], ['E-mail', wie.email], ['Website', wie.website || nvt], ['Herkent', wie.herken.length ? wie.herken : nvt], ['Wil bereiken', wie.doel.length ? wie.doel : nvt], ['Hoe ver', wie.fase || nvt], ['Budget', wie.budget || nvt]];
  const bericht = { to: [NAAR], reply_to: wie.email, subject: `Portaal ingevuld: ${wie.bedrijf}`, ...opmaak({ kop: ['Klaar om te ontwerpen:', wie.bedrijf], voor: [`${wie.naam} heeft het portaal ingevuld.${bijlagen.length ? ' De bestanden zitten als bijlage bij deze mail.' : ''}`], rijen, na: [`Antwoord op deze mail gaat direct naar ${wie.naam}.`], groet: false, preview: wat.slice(0, 90) }) };
  if (bijlagen.length) bericht.attachments = bijlagen;
  if (!await stuur(bericht)) return res.status(502).json({ ok: false });

  const voor = voornaam(wie.naam);   // de bevestiging bevat geen vrije tekst
  await stuur({ to: [wie.email], reply_to: NAAR, subject: 'Je antwoorden zijn binnen', ...opmaak({ kop: [voor ? `Dank je, ${voor}.` : 'Dank je.', 'Wij gaan ontwerpen.'], voor: ['Je antwoorden zijn goed binnengekomen. We lezen alles door en maken daarna drie concepten voor je.', 'Missen we nog iets, dan bellen of appen we je even. Jij kiest straks, en je zit nergens aan vast.'], knoppen: [{ tekst: 'App Thijs', url: 'https://wa.me/31659143931' }], na: ['Nog iets vergeten? Antwoord gewoon op deze mail.'], preview: 'We gaan aan de slag met je drie concepten.' }) });
  return res.status(200).json({ ok: true });
};
