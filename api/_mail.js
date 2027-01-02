// Opmaak en versturen van alle mails, in de stijl van de site: grijs met dunne lijnen, witte kaart, oranje knop.
// Mailprogramma's kunnen weinig css aan, vandaar tabellen en losse style's. De plaatjes staan in assets/mail.
const SITE = 'https://thijsmaaktwebsites.nl', NAAR = 'thijs@webpakket.io', VAN = 'Thijs maakt websites <website@thijsmaaktwebsites.nl>';
const F = "font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif;", h = s => String(s ?? '').replace(/[&<>"']/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[t]));
const knopHtml = (k, oranje) => `<a href="${h(k.url)}" style="${F}display:inline-block;margin:0 6px 8px 0;padding:17px 26px;border-radius:16px;background:${oranje ? '#FF7A1A' : '#ececec'};color:#0b0b0c;font-size:17px;line-height:22px;font-weight:600;text-decoration:none">${h(k.tekst)}${oranje ? '&nbsp; &rarr;' : ''}</a>`;

const HULP = [['app', 'WhatsApp', 'https://wa.me/31659143931?text=Hoi%20Thijs%2C%20ik%20heb%20een%20vraag%20over%20mijn%20gratis%20websiteconcept.'], ['bel', 'Bellen', 'tel:+31629156442']];
const hulpHtml = () => `<div style="margin:6px 0 16px"><p style="${F}margin:0 0 10px;font-size:15px;line-height:1.4;color:#55585d">Vragen?</p>${HULP.map(([i, t, u]) => `<a href="${u}" style="${F}display:inline-block;margin:0 6px 6px 0;padding:11px 16px;border-radius:12px;background:#ececec;color:#0b0b0c;font-size:15px;line-height:20px;font-weight:600;text-decoration:none"><img src="${SITE}/assets/mail/${i}.png" width="18" height="18" alt="" style="display:inline-block;vertical-align:-4px;margin-right:8px;border:0">${t}</a>`).join('')}</div>`;

/* { kop: [dun, vet, in groene balk], voor: eerste regels, taken: [[to do, al klaar?]], knoppen: [{ tekst, url }], na: regels onder de knop, hulp: true voor kleine knoppen WhatsApp en Bellen, kern: [[label, antwoord]] groot in een grijs vlak, rijen: [[naam, antwoord]] onder de knoppen, klein, foto: 'feest' (Thijs met confetti) of 'praten' (foto boven in de kaart), groet: false om weg te laten, preview }
   Alle tekst mag van een bezoeker komen: alles gaat door h(). In voor, na en taken wordt **woord** vet */
const vet = t => h(t).replace(/\*\*(.+?)\*\*/g, '<b style="font-weight:700;color:#0b0b0c">$1</b>'), kaal = t => t.replace(/\*\*/g, '');
const opmaak = ({ kop, voor = [], taken = [], knoppen = [], na = [], hulp = false, kern = [], rijen = [], klein = '', foto = '', groet = true, preview = '' }) => {
  const p = (t, k = '#33353a') => `<p style="${F}margin:0 0 16px;font-size:16.5px;line-height:1.6;color:${k}">${vet(t)}</p>`;
  const taak = ([t, klaar], i) => `<tr><td width="46" valign="middle" style="padding:${i ? 12 : 0}px 0 0"><div style="${F}width:32px;height:32px;border-radius:16px;background:${klaar ? '#1a8a4a' : '#ffffff'};border:2px solid ${klaar ? '#1a8a4a' : '#0b0b0c'};box-sizing:border-box;text-align:center;font-size:15px;line-height:28px;font-weight:700;color:${klaar ? '#ffffff' : '#0b0b0c'}">${klaar ? '&#10003;' : i}</div></td><td valign="middle" style="${F}padding:${i ? 12 : 0}px 0 0;font-size:17px;line-height:1.35;color:${klaar ? '#6a6d72' : '#0b0b0c'}">${klaar ? `<s>${vet(t)}</s>` : vet(t)}</td></tr>`;
  const tabel = rijen.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 12px">${rijen.map(([a, b]) => `<tr><td valign="top" width="34%" style="${F}padding:12px 12px 12px 0;border-top:1px solid #e6e6e6;font-size:15px;line-height:1.5;color:#6a6d72">${h(a)}</td><td valign="top" style="${F}padding:12px 0;border-top:1px solid #e6e6e6;font-size:15px;line-height:1.5;font-weight:500;color:#0b0b0c">${[].concat(b).map(h).join('<br>')}</td></tr>`).join('')}</table>` : '';
  const vlak = kern.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f3f3" style="margin:4px 0 20px;border-radius:18px;background:#f3f3f3"><tr><td style="padding:8px 20px 20px">${kern.map(([a, b]) => `<p style="${F}margin:12px 0 0;font-size:14px;line-height:1.4;color:#55585d">${h(a)}</p><p style="${F}margin:1px 0 0;font-size:20px;line-height:1.25;font-weight:700;letter-spacing:-.015em;color:#0b0b0c">${h(b)}</p>`).join('')}</td></tr></table>` : '';
  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${h(kop.join(' '))}</title><style>:root{color-scheme:light only}@media(max-width:480px){.kaart{padding:28px 22px 24px!important}.kop{font-size:31px!important}}</style></head>
<body style="margin:0;padding:0;background:#cdcdcd"><div style="display:none;max-height:0;overflow:hidden;color:#cdcdcd">${h(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#cdcdcd" background="${SITE}/assets/mail/lijnen.png" style="background:#cdcdcd url(${SITE}/assets/mail/lijnen.png) 50% 0 repeat"><tr><td align="center" style="padding:${foto === 'feest' ? '20px' : '30px'} 14px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td align="center" style="${foto === 'feest' ? '' : 'padding-bottom:26px'}"><a href="${SITE}/bio" style="text-decoration:none">${foto === 'feest' ? `<img src="${SITE}/assets/mail/goedgekeurd.gif" width="500" alt="Thijs maakt websites" style="display:block;width:100%;max-width:500px;height:auto;border:0">` : `<img src="${SITE}/assets/mail/logo.png" width="132" alt="Thijs maakt websites" style="display:block;width:132px;height:auto;border:0">`}</a></td></tr>
${foto === 'praten' ? `<tr><td style="font-size:0;line-height:0"><img src="${SITE}/assets/mail/praten.jpg" width="560" alt="Thijs in gesprek met een ondernemer aan tafel" style="display:block;width:100%;height:auto;border:0;border-radius:24px 24px 0 0"></td></tr>` : ''}
<tr><td class="kaart" bgcolor="#ffffff" style="padding:38px 38px 32px;border-radius:${foto === 'praten' ? '0 0 24px 24px' : '24px'};background:#ffffff">
<h1 class="kop" style="${F}margin:0 0 20px;font-size:37px;line-height:1.1;font-weight:300;letter-spacing:-.035em;color:#0b0b0c">${h(kop[0])} <b style="font-weight:700">${h(kop[1])}${kop[2] ? ` <span style="display:inline-block;padding:3px 12px 5px;border-radius:12px;background:#1a8a4a;color:#ffffff">${h(kop[2])}</span>` : ''}</b></h1>
${voor.map(t => p(t)).join('')}${taken.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f3f3" style="margin:4px 0 20px;border-radius:18px;background:#f3f3f3"><tr><td style="padding:20px"><p style="${F}margin:0 0 14px;font-size:19px;line-height:1.2;font-weight:700;color:#0b0b0c">To do</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${taken.map(taak).join('')}</table></td></tr></table>` : ''}${vlak}
${knoppen.length ? `<div style="margin:10px 0 16px">${knoppen.map((k, i) => knopHtml(k, !i)).join('')}</div>` : ''}${na.map(t => p(t)).join('')}${hulp ? hulpHtml() : ''}${tabel}
${groet ? `<p style="${F}margin:22px 0 0;font-size:16.5px;line-height:1.5;color:#33353a">Groet,<br><b style="color:#0b0b0c">Thijs</b></p>` : ''}</td></tr>
<tr><td align="center" style="${F}padding:22px 10px 0;font-size:13px;line-height:1.6;color:#4a4d52">${klein ? h(klein) + '<br>' : ''}<a href="${SITE}" style="color:#4a4d52">thijsmaaktwebsites.nl</a> &nbsp;·&nbsp; Arnhemseweg 261, Apeldoorn</td></tr>
</table></td></tr></table></body></html>`;
  const text = [kop.join(' '), ...voor.map(kaal), kern.map(([a, b]) => `${a}: ${b}`).join('\n'), taken.map(([t, klaar]) => `${klaar ? '[x]' : '[ ]'} ${kaal(t)}`).join('\n'), knoppen.map(k => `${k.tekst}: ${k.url}`).join('\n'), ...na.map(kaal), rijen.map(([a, b]) => `${a}: ${[].concat(b).join(', ')}`).join('\n'), hulp ? 'Vragen?\n' + HULP.map(([, t, u]) => `${t}: ${u}`).join('\n') : '', groet ? 'Groet,\nThijs' : '', klein, 'thijsmaaktwebsites.nl'].filter(Boolean).join('\n\n');
  return { html, text };
};

/* geeft het nummer van de mail als Resend hem heeft aangenomen, anders false. Met scheduled_at gaat hij later weg, attachments is [{ filename, content }] in base64 */
const stuur = async bericht => {
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(bericht.attachments ? 25000 : 8000), headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: VAN, ...bericht }) });
    const f = await r.json().catch(() => ({})); if (!r.ok) { console.error('Resend', r.status, f.name || ''); return false; }
    return f.id || true;
  } catch (e) { console.error('Resend onbereikbaar', e.name); return false; }
};
/* alleen een voornaam van letters, zodat niemand via het formulier reclame kan rondsturen */
const voornaam = naam => (/^[\p{L}'-]{2,20}(?= |$)/u.exec(naam) || [''])[0];
/* mails aan Thijs zelf: eerst wat hij meteen wil weten en de knoppen, daarna alle antwoorden */
const kort = tel => tel.replace(/\(0\)/g, '').replace(/[^\d+]/g, ''), appLink = (tel, tekst = '') => `https://wa.me/${kort(tel).replace(/^\+/, '').replace(/^00/, '').replace(/^0(?=\d{9}$)/, '31').replace(/^310/, '31')}${tekst ? '?text=' + encodeURIComponent(tekst) : ''}`;
const contact = (naam, tel, tekst) => [{ tekst: `Bel ${voornaam(naam) || 'nu'}`, url: `tel:${kort(tel)}` }, { tekst: 'WhatsApp', url: appLink(tel, tekst) }];
const aanvraagMail = (a, regel, extra = []) => {
  const leeg = x => x && x.length ? x : 'Niet ingevuld', v = voornaam(a.naam);
  return { to: [NAAR], reply_to: a.email, subject: `Gratis concept: ${a.bedrijf}`, ...opmaak({ kop: ['Nieuwe aanvraag van', a.bedrijf], preview: `${a.naam}, ${a.budget || 'geen budget'}`, groet: false, voor: [regel],
    kern: [['Budget', leeg(a.budget)], ['Hoe ver', leeg(a.fase)]], knoppen: [...contact(a.naam, a.telefoon, `Hoi${v ? ' ' + v : ''}, met Thijs. Ik zag je aanvraag voor een gratis websiteconcept.`), ...extra],
    rijen: [['Naam', a.naam], ['Telefoon', a.telefoon], ['E-mail', a.email], ['Website', leeg(a.website)], ['Herkent', leeg(a.herken)], ['Moet opleveren', leeg(a.doel)]], klein: `Antwoord op deze mail gaat direct naar ${a.naam}.` }) };
};
module.exports = { SITE, NAAR, opmaak, stuur, voornaam, contact, aanvraagMail };
