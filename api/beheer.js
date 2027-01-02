// Beheerpagina op /beheer: aanvragen, mails, tijdlijn, status en notities. Alles gaat via POST { doe, ... } en alleen voor wie is ingelogd.
// Inloggen gaat met een link in de mail. Thijs heeft altijd toegang en kan op de pagina anderen toevoegen. Opslag: _opslag.js
const { hkdfSync, createHmac, timingSafeEqual } = require('crypto');
const { SITE, NAAR, opmaak, stuur } = require('./_mail.js'), { lees, pas, moment, mailMoment, nieuweLead } = require('./_opslag.js');
const STATUS = ['Nieuw', 'Bellen', 'Concept maken', 'Concept gestuurd', 'Klant', 'Afgevallen'], INLOG = 'Inloggen bij beheer';
const DAGEN = 30, KOEK = '__Host-beheer';
const schoon = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const isMail = s => /^[^\s@,;:"()<>]+@[^\s@,;:"()<>]+\.[^\s@,;:"()<>]{2,}$/.test(s);

/* ondertekende codes: een voor de link in de mail (15 minuten) en een voor de ingelogde browser (30 dagen). Ze zijn niet uitwisselbaar */
const teken = tekst => { const g = process.env.BEHEER_GEHEIM || process.env.RESEND_API_KEY; if (!g) throw new Error('geheim ontbreekt'); return createHmac('sha256', Buffer.from(hkdfSync('sha256', g, '', `beheer-v1-${process.env.VERCEL_ENV || 'lokaal'}`, 32))).update(tekst).digest(); };
const maak = (soort, mail, sec) => { const p = Buffer.from(JSON.stringify([soort, mail, Math.floor(Date.now() / 1000) + sec])).toString('base64url'); return `${p}.${teken(p).toString('base64url')}`; };
const klopt = (soort, code) => {
  try {
    const [p, h] = String(code).slice(0, 600).split('.'), a = Buffer.from(h, 'base64url'), b = teken(p); if (a.length !== b.length || !timingSafeEqual(a, b)) return '';
    const [s, mail, tot] = JSON.parse(Buffer.from(p, 'base64url')); return s === soort && tot > Date.now() / 1000 ? mail : '';
  } catch (e) { return ''; }
};
const mensen = d => [{ naam: 'Thijs', mail: NAAR }, ...(d.mensen || [])];
const koek = (v, sec) => `${KOEK}=${v}; Path=/; Max-Age=${sec}; HttpOnly; Secure; SameSite=Strict`;

/* Resend: alleen mails van deze site, en nooit de inlogmails zelf */
const resend = async pad => { const r = await fetch(`https://api.resend.com${pad}`, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, signal: AbortSignal.timeout(8000) }); if (!r.ok) { const f = await r.json().catch(() => ({})); throw Object.assign(new Error(`Resend ${r.status} ${f.name || ''}`), { dicht: r.status === 401 || r.status === 403 }); } return r.json(); };
const vanOns = m => /@thijsmaaktwebsites\.nl>?$/.test(m.from || '') && m.subject !== INLOG;
const tijd = s => new Date(String(s).replace(' ', 'T').replace(/\+00$/, 'Z')).toISOString();
const plat = m => ({ id: m.id, naar: [].concat(m.to)[0] || '', antwoord: [].concat(m.reply_to || [])[0] || '', titel: m.subject || '', stand: m.last_event || '', w: tijd(m.scheduled_at || m.created_at) });
/* leest de antwoorden terug uit de tekst van een mail aan Thijs */
const uitTekst = t => { const uit = []; let k = ''; for (const r of String(t || '').split('\n')) { const a = /^([^:]{2,40}): (.+)$/.exec(r), b = /^([^:]{2,40}):$/.exec(r), c = /^- (.+)$/.exec(r); if (a) { uit.push([a[1], a[2]]); k = ''; } else if (b) k = b[1]; else if (c && k) { const o = uit.find(x => x[0] === k); o ? o[1] += `, ${c[1]}` : uit.push([k, c[1]]); } else if (r.trim()) k = ''; } return uit; };

/* koppelt mails aan leads en maakt leads van aanvragen die nog niet in de opslag staan, zoals die van voor deze pagina */
const bijwerken = async lijst => {
  const begin = await lees(), bekend = d => new Set([...d.gezien || [], ...d.leads.flatMap(l => l.t.map(t => t.mail).filter(Boolean))]);
  const ken = bekend(begin.data), los = lijst.filter(m => !ken.has(m.id) && Date.now() - new Date(m.w) > 120000).reverse();   // oudste eerst, en de formulieren even de tijd geven
  if (!los.length) return begin.data;
  const inhoud = new Map(); let n = 0;
  for (const m of los) if (m.naar === NAAR && /^(Gratis concept|Bel mij terug): |heeft het portaal ingevuld$/.test(m.titel) && n++ < 10) { inhoud.set(m.id, uitTekst((await resend(`/emails/${m.id}`)).text)); await new Promise(k => setTimeout(k, 250)); }
  return pas(d => {
    const al = bekend(d); d.gezien = d.gezien || [];
    for (const m of los) {
      if (al.has(m.id)) continue;
      const regels = inhoud.get(m.id), pak = (...k) => (regels?.find(r => k.includes(r[0])) || [])[1] || '', wel = s => /^Niet (ingevuld|gekozen)$/.test(s) ? '' : s, post = mailMoment(m.id, { subject: m.titel, to: m.naar }, m.w);
      const bij = adres => d.leads.filter(l => adres && l.mail.toLowerCase() === adres.toLowerCase() && new Date(l.sinds) - 300000 <= new Date(m.w)).sort((a, b) => b.sinds.localeCompare(a.sinds))[0];
      if (/^(Gratis concept|Bel mij terug): /.test(m.titel) && m.naar === NAAR) {
        if (!regels) continue;   // volgende keer
        const bel = m.titel.startsWith('Bel'), l = nieuweLead(bel ? 'bel' : 'aanvraag', { naam: wel(pak('Naam')) || (bel && !/^[\d+() -]+$/.test(m.titel.slice(15)) ? m.titel.slice(15) : ''), bedrijf: bel ? '' : pak('Bedrijf') || m.titel.slice(16), tel: pak('Telefoon', 'Telefoonnummer'), mail: pak('E-mail'), site: wel(pak('Website')) },
          bel ? [['Vraag', pak('Waarmee helpen')]].filter(r => wel(r[1])) : [['Budget', pak('Budget')], ['Hoe ver', pak('Hoe ver')], ['Herkent', pak('Herkent')], ['Moet opleveren', pak('Moet opleveren', 'Nieuwe site moet opleveren')]].filter(r => wel(r[1])), []);
        l.sinds = m.w; l.t = [post, { ...moment(bel ? 'bel' : 'vorm', bel ? 'Vroeg om terug te bellen' : 'Aanvraag binnen', 'Overgenomen uit de mail', { k: 'a' }), w: m.w }]; d.leads.push(l);
      } else if (/heeft het portaal ingevuld$/.test(m.titel) && m.naar === NAAR) {
        if (!regels) continue;
        const l = bij(m.antwoord || pak('E-mail'));
        if (l) { l.portaal = regels.filter(r => !['Naam', 'Nummer uit aanvraag', 'E-mail', 'Website', 'Herkent', 'Wil bereiken', 'Hoe ver', 'Budget'].includes(r[0]) && !/^(https?|tel)/.test(r[1]) && wel(r[1])); l.t.push({ ...moment('vink', 'Portaal ingevuld', 'Bestanden zitten als bijlage bij de mail', { k: 'g' }), w: m.w }, post); } else d.gezien.push(m.id);
      } else { const l = m.naar !== NAAR || /^(Je aanvraag is binnen|Je antwoorden zijn binnen)$/.test(m.titel) ? bij(m.naar) : bij(m.antwoord); l ? l.t.push(post) : d.gezien.push(m.id); }
    }
    d.gezien = d.gezien.slice(-1500); return d;
  });
};

const keer = new Map(); let gaste = { t: 0, l: [] };
const rem = (sleutel, max) => { const nu = Date.now(), e = (keer.get(sleutel) || []).filter(t => nu - t < 900000); if (e.length >= max) return true; if (keer.size > 2000) keer.clear(); keer.set(sleutel, [...e, nu]); return false; };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let gast = ''; try { gast = new URL(req.headers.origin).host; } catch (e) {}
  if (gast !== req.headers.host) return res.status(403).json({ ok: false });
  let b = {}; try { b = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) || {}; } catch (e) { return res.status(400).json({ ok: false }); }
  const ip = String(req.headers['x-real-ip'] || '');
  try {
    if (b.doe === 'inloggen') {
      const mail = schoon(b.mail, 120).toLowerCase(); if (!isMail(mail)) return res.status(400).json({ ok: false });
      if (rem(`i${ip}`, 6) || rem('allemaal', 40)) return res.status(429).json({ ok: false });
      /* de lijst blijft een minuut in het geheugen, zodat niemand van buiten de opslag kan leegtrekken */
      if (mail !== NAAR && Date.now() - gaste.t > 60000) gaste = { t: Date.now(), l: (await lees()).data.mensen || [] };
      const wie = mensen({ mensen: gaste.l }).find(m => m.mail === mail);
      if (wie && !rem(`m${mail}`, 5)) {
        const url = `${/^[\w-]+\.vercel\.app$/.test(gast) ? 'https://' + gast : SITE}/beheer#in=${maak('link', mail, 900)}`;
        if (!await stuur({ to: [mail], subject: INLOG, ...opmaak({ kop: [`Hoi ${wie.naam},`, 'log hier in.'], voor: ['Deze link werkt **15 minuten**.'], knoppen: [{ tekst: 'Open beheer', url }], klein: 'Niet zelf aangevraagd? Dan hoef je niets te doen.', groet: false, preview: 'Je link naar de beheerpagina.' }) })) return res.status(502).json({ ok: false });
      }
      return res.status(200).json({ ok: true });   // zegt niet of het adres toegang heeft
    }
    if (b.doe === 'binnen') {
      if (rem(`b${ip}`, 30)) return res.status(429).json({ ok: false });
      const mail = klopt('link', b.code); if (!mail) return res.status(401).json({ ok: false });
      if (!mensen((await lees()).data).some(m => m.mail === mail)) return res.status(401).json({ ok: false });
      res.setHeader('Set-Cookie', koek(maak('kamer', mail, DAGEN * 86400), DAGEN * 86400)); return res.status(200).json({ ok: true });
    }
    if (b.doe === 'uit') { res.setHeader('Set-Cookie', koek('', 0)); return res.status(200).json({ ok: true }); }

    /* vanaf hier alleen ingelogd. Wie van de lijst is gehaald, ligt er meteen uit */
    const adres = klopt('kamer', (new RegExp(`(?:^|; )${KOEK}=([^;]+)`).exec(req.headers.cookie || '') || [])[1]); if (!adres) return res.status(401).json({ ok: false });
    const eerst = (await lees()).data, ik = mensen(eerst).find(m => m.mail === adres); if (!ik) return res.status(401).json({ ok: false });
    const geef = d => res.status(200).json({ ok: true, ik: ik.naam, baas: adres === NAAR, mensen: mensen(d), leads: d.leads });
    const doeBij = async (id, f) => { const d = await pas(d => { const l = d.leads.find(l => l.id === id); return l && f(l, d) !== false ? d : false; }); return d ? geef(d) : res.status(404).json({ ok: false }); };

    switch (b.doe) {
      case 'alles': return geef(eerst);
      case 'mails': {
        const na = /^[\w-]{20,50}$/.test(b.na) ? b.na : ''; let r;
        try { r = await resend(`/emails?limit=100${na ? '&after=' + na : ''}`); } catch (e) { console.error(e.message); return res.status(200).json({ ok: true, mails: null, dicht: !!e.dicht }); }
        const mails = r.data.filter(vanOns).map(plat); let d = null; try { d = await bijwerken(mails); } catch (e) { console.error('Bijwerken', e.message); }
        return res.status(200).json({ ok: true, mails, verder: r.has_more ? r.data.at(-1).id : '', leads: d?.leads });
      }
      case 'mail': {
        if (!/^[\w-]{20,50}$/.test(b.id)) return res.status(400).json({ ok: false });
        const m = await resend(`/emails/${b.id}`); if (!vanOns(m)) return res.status(404).json({ ok: false });
        return res.status(200).json({ ok: true, ...plat(m), html: m.html || '', tekst: m.text || '' });
      }
      case 'zet': {
        const w = schoon(b.waarde, 40), goed = b.veld === 'st' ? STATUS.includes(w) : b.veld === 'wie' ? !w || mensen(eerst).some(m => m.naam === w) : b.veld === 'dag' && (!w || /^20\d\d-\d\d-\d\d$/.test(w));
        if (!goed) return res.status(400).json({ ok: false });
        return doeBij(b.id, l => { const was = l[b.veld]; if (was === w) return; l[b.veld] = w; l.t.push(b.veld === 'st' ? moment('pen', `Status: ${w}`, `Aangepast door ${ik.naam}, was ${was}`) : b.veld === 'wie' ? moment('pen', w ? `${w} pakt dit op` : 'Niemand pakt dit op', `Aangepast door ${ik.naam}`) : moment('dag', w ? `Volgende actie op ${w.split('-').reverse().join('-')}` : 'Volgende actie weggehaald', `Aangepast door ${ik.naam}`)); });
      }
      case 'gegevens': {
        const g = b.gegevens || {}, n = { naam: schoon(g.naam, 60), bedrijf: schoon(g.bedrijf, 80), tel: schoon(g.tel, 24).replace(/[^\d+() .-]/g, ''), mail: schoon(g.mail, 120), site: schoon(g.site, 160) };
        if ((n.mail && !isMail(n.mail)) || !(n.naam || n.bedrijf || n.tel)) return res.status(400).json({ ok: false });
        const namen = { naam: 'Naam', bedrijf: 'Bedrijf', tel: 'Telefoon', mail: 'E-mail', site: 'Website' };
        return doeBij(b.id, l => { const anders = Object.keys(n).filter(k => l[k] !== n[k]); if (!anders.length) return; l.t.push(moment('pen', `Gegevens aangepast door ${ik.naam}`, anders.map(k => `${namen[k]}: ${l[k] || 'leeg'} wordt ${n[k] || 'leeg'}`).join('. '))); Object.assign(l, n); });
      }
      case 'notitie': {
        const tekst = String(b.tekst == null ? '' : b.tekst).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 2000);
        if (b.n) return doeBij(b.id, l => { const i = l.t.findIndex(t => t.n === b.n && t.door); if (i < 0) return false; if (tekst) { l.t[i].tekst = tekst; l.t[i].later = ik.naam; } else l.t.splice(i, 1); });
        if (!tekst) return res.status(400).json({ ok: false });
        return doeBij(b.id, l => { l.t.push(moment('pen', `Notitie van ${ik.naam}`, tekst, { door: ik.naam })); });
      }
      case 'gebeld': return doeBij(b.id, l => { l.t.push(moment('bel', `Gebeld door ${ik.naam}`)); });
      case 'nieuw': { const naam = schoon(b.naam, 60); if (naam.length < 2) return res.status(400).json({ ok: false }); const l = nieuweLead('zelf', { naam, bedrijf: schoon(b.bedrijf, 80), tel: schoon(b.tel, 24).replace(/[^\d+() .-]/g, '') }, [], [moment('vorm', `Toegevoegd door ${ik.naam}`, '', { k: 'a' })]); l.wie = ik.naam; return geef(await pas(d => { d.leads.push(l); return d; })); }
      /* de mails blijven bekend, anders komt de lead vanzelf terug */
      case 'weg': return doeBij(b.id, (l, d) => { d.gezien = [...d.gezien || [], ...l.t.map(t => t.mail).filter(Boolean)].slice(-1500); d.leads = d.leads.filter(x => x !== l); });
      case 'mens': {
        const naam = schoon(b.naam, 30), mail = schoon(b.mail, 120).toLowerCase(); if (adres !== NAAR) return res.status(403).json({ ok: false });
        if (b.weg) return geef(await pas(d => { d.mensen = (d.mensen || []).filter(m => m.mail !== mail); return d; }));
        if (naam.length < 2 || !isMail(mail) || mensen(eerst).some(m => m.mail === mail || m.naam.toLowerCase() === naam.toLowerCase()) || mensen(eerst).length > 9) return res.status(400).json({ ok: false });
        return geef(await pas(d => { d.mensen = [...d.mensen || [], { naam, mail }]; return d; }));
      }
    }
    return res.status(400).json({ ok: false });
  } catch (e) { console.error('Beheer', b.doe, e.message); return res.status(503).json({ ok: false }); }
};
