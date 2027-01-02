// Portaal op /portaal. POST { code } geeft naam, bedrijf en website terug. POST { code, antwoorden, bestanden } mailt alles naar Thijs.
// De code is de aanvraag zelf, versleuteld (zie _portaal.js). Er wordt hier niets bewaard.
const { leesCode } = require('./_portaal');
const { NAAR, opmaak, stuur, voornaam, contact } = require('./_mail');
const { moment, mailMoment, noteer } = require('./_opslag');   // tijdlijn op /beheer
const schoon = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const lijst = (x, max, n) => (Array.isArray(x) ? x : []).slice(0, max).map(s => schoon(s, n)).filter(Boolean);
/* bestandstype komt uit de inhoud, niet uit de naam */
const soortVan = b => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg' : b.subarray(0, 4).toString('latin1') === '\x89PNG' ? 'png' : b.subarray(0, 5).toString() === '%PDF-' ? 'pdf' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : /<svg[\s>]/i.test(b.subarray(0, 3000).toString()) && !/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(b.toString()) ? 'svg' : '';
/* we bellen de volgende werkdag, gerekend in Nederlandse tijd */
const belDag = () => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' })); do d.setDate(d.getDate() + 1); while (d.getDay() % 6 === 0); return ['', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag'][d.getDay()]; };
const gezien = new Set(), keer = new Map();   // een rem per link tegen misbruik

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let gast = ''; try { gast = new URL(req.headers.origin).host; } catch (e) {}
  if (gast !== req.headers.host) return res.status(403).json({ ok: false });
  let b = {}; try { b = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) || {}; } catch (e) { return res.status(400).json({ ok: false }); }
  if (!process.env.RESEND_API_KEY) { console.error('RESEND_API_KEY ontbreekt'); return res.status(503).json({ ok: false }); }
  const wie = leesCode(b.code); if (!wie) return res.status(404).json({ ok: false });
  /* de nieuwste aanvraag met dit mailadres en bedrijf op de beheerpagina */
  const bij = f => noteer(d => { const l = d.leads.filter(l => l.mail === wie.email && l.bedrijf === wie.bedrijf).sort((a, b) => b.sinds.localeCompare(a.sinds))[0]; return l ? f(l) : false; });
  if (!b.antwoorden && !gezien.has(b.code)) { if (gezien.size > 2000) gezien.clear(); gezien.add(b.code); if (!/\?kijk/.test(req.headers.referer || '')) await bij(l => l.t.some(t => t.i === 'oog') ? false : void l.t.push(moment('oog', 'Portaal geopend'))); }
  if (!b.antwoorden) return res.status(200).json({ ok: true, naam: wie.naam, bedrijf: wie.bedrijf, website: wie.website, telefoon: wie.telefoon });

  const nu = Date.now(), eerder = (keer.get(b.code) || []).filter(t => nu - t < 3600000);
  if (eerder.length >= 5) return res.status(429).json({ ok: false });

  const a = b.antwoorden, branche = schoon(a.branche, 40), diensten = [...lijst(a.diensten, 4, 80), schoon(a.dienstzelf, 80)].filter(Boolean), klant = lijst(a.klant, 3, 40), regio = lijst(a.regio, 1, 40), plaats = /^Mijn/.test(regio[0]) ? schoon(a.plaats, 60) : '', actie = schoon(a.actie, 40), waarom = lijst(a.waarom, 3, 40), verhaal = schoon(a.verhaal, 900);
  const sites = lijst(a.sites, 6, 40), kleuren = lijst(a.kleuren, 3, 7).filter(k => /^#[0-9a-f]{6}$/i.test(k)), kleurkeus = schoon(a.kleurkeus, 40), telefoon = schoon(a.telefoon, 24).replace(/[^\d+() -]/g, ''), cijfers = telefoon.replace(/\D/g, '').length, dag = belDag();
  if (!branche || !diensten.length || !klant.length || !regio.length || !actie || !waarom.length || cijfers < 10 || cijfers > 15) return res.status(400).json({ ok: false });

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
  const rijen = [['Aanbod', diensten], ['Klanten', klant], ['Waar', [regio[0], plaats].filter(Boolean).join(': ')], ['Belangrijkste knop', actie], ['Waarom zij', waarom], ['Stijl', sites.length ? sites : nvt], ['Kleuren', kleuren.length ? kleuren : kleurkeus || nvt], ['Logo en foto\'s', beeld], ['Eigen verhaal', verhaal || nvt],
    ['Naam', wie.naam], ['Nummer uit aanvraag', wie.telefoon], ['E-mail', wie.email], ['Website', wie.website || nvt], ['Herkent', wie.herken.length ? wie.herken : nvt], ['Wil bereiken', wie.doel.length ? wie.doel : nvt], ['Hoe ver', wie.fase || nvt]];
  const voor = voornaam(wie.naam);
  const bericht = { to: [NAAR], reply_to: wie.email, subject: `Bellen ${dag}: ${wie.bedrijf} heeft het portaal ingevuld`, ...opmaak({ kop: [`Bellen ${dag}:`, wie.bedrijf], voor: [`${wie.naam} heeft het portaal ingevuld en verwacht ${dag} een belletje.${bijlagen.length ? ' De bestanden zitten als bijlage bij deze mail.' : ''}`], kern: [['Beste nummer', telefoon], ['Branche', branche], ['Budget', wie.budget || nvt]], knoppen: contact(wie.naam, telefoon, `Hoi${voor ? ' ' + voor : ''}, met Thijs. Ik heb je antwoorden voor je gratis websiteconcept binnen.`), rijen, klein: `Antwoord op deze mail gaat direct naar ${wie.naam}.`, groet: false, preview: diensten.join(', ').slice(0, 90) }) };
  if (bijlagen.length) bericht.attachments = bijlagen;
  const nr = await stuur(bericht); if (!nr) return res.status(502).json({ ok: false });

  // de bevestiging bevat geen vrije tekst
  const dank = { to: [wie.email], reply_to: NAAR, subject: 'Je antwoorden zijn binnen', ...opmaak({ kop: [voor ? `Dank je, ${voor}.` : 'Dank je.', `We bellen je ${dag}.`], voor: [`Je antwoorden zijn goed binnengekomen. Waarschijnlijk bellen we je ${dag} nog even, om de laatste dingen kort te sluiten.`, 'Na dat belletje gaan we aan de slag met je drie concepten. Daarna kies jij, en je zit nergens aan vast.'], na: ['Nog iets vergeten? Antwoord gewoon op deze mail.'], hulp: true, preview: `We bellen je ${dag}, daarna gaan we aan de slag.` }) }, nr2 = await stuur(dank);
  await bij(l => {
    l.portaal = [['Branche', branche], ['Beste nummer', telefoon], ...rijen.slice(0, 9)].filter(r => r[1] !== nvt).map(([a, b]) => [a, [].concat(b).join(', ')]); if (l.st === 'Nieuw') l.st = 'Bellen';
    l.t.push(moment('vink', 'Portaal ingevuld', bijlagen.length ? `Met ${beeld.toLowerCase()}. De bestanden zitten als bijlage bij de mail aan Thijs.` : '', { k: 'g' }), mailMoment(nr, bericht), ...(nr2 ? [mailMoment(nr2, dank)] : []));
  });
  return res.status(200).json({ ok: true });
};
