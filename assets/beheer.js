// Beheerpagina: lijst met aanvragen, tijdlijn per klant en alle verstuurde mails. De gegevens komen uit api/beheer.js
{
const $ = s => document.querySelector(s), v = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ST = { 'Nieuw': '#FF7A1A', 'Bellen': '#d9a400', 'Concept maken': '#2f6fde', 'Concept gestuurd': '#7a4fc4', 'Klant': '#1a8a4a', 'Afgevallen': '#8b8e94' };
const STAND = { delivered: ['Aangekomen', 1], opened: ['Geopend', 1], clicked: ['Aangeklikt', 1], sent: ['Onderweg', 0], queued: ['Onderweg', 0], scheduled: ['Ingepland', 0], delivery_delayed: ['Vertraagd', 0], bounced: ['Niet aangekomen', -1], suppressed: ['Niet aangekomen', -1], failed: ['Mislukt', -1], canceled: ['Geannuleerd', -1], complained: ['Als spam gemeld', -1] };
const P = { post: 'M3.5 5.5h17v13h-17zM4 6.5l8 6.5 8-6.5', vink: 'M5 12.5l4.5 4.5L19 7.5', vorm: 'M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3', bel: 'M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z', pen: 'M4 20l1-4L16 5l3 3L8 19z', oog: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', dag: 'M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4', fout: 'M12 6v7M12 17v.5' };
let S = null, M = [], verder = '', dicht = false, mailsKlaar = false, tab = 'leads', nu = '', open = false, filter = 'Alles', zoek = '', mzoek = '', wijzig = false, noot = '', weg = false, erbij = false, bezig = 0;

const praat = async (doe, meer = {}) => {
  bezig++; try {
    const r = await fetch('/api/beheer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ doe, ...meer }) }), d = await r.json().catch(() => ({}));
    if (r.status === 401 && doe !== 'binnen') { inlog(); return null; }
    return { ...d, status: r.status };
  } catch (e) { return { ok: false, status: 0 }; } finally { bezig--; }
};
let klok; const meld = t => { const m = $('#melding'); m.textContent = t; m.hidden = false; clearTimeout(klok); klok = setTimeout(() => m.hidden = true, 4000); };
const neem = d => { if (!d) return false; if (!d.ok) { meld(d.status === 400 ? 'Dat klopt nog niet. Kijk de velden even na.' : 'Dat lukte niet. Probeer het zo nog eens.'); return false; } S = { ...S, ...d }; S.leads.sort((a, b) => b.sinds.localeCompare(a.sinds)); return true; };

/* tijden altijd in Nederlandse tijd */
const nl = (d, o) => new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', ...o }).format(new Date(d)), dagvan = d => nl(d, { year: 'numeric', month: '2-digit', day: '2-digit' });
const dag = d => dagvan(d) === dagvan(Date.now()) ? 'Vandaag' : dagvan(d) === dagvan(Date.now() - 864e5) ? 'Gisteren' : nl(d, { day: 'numeric', month: 'long', ...(new Date(d).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
const wanneer = d => `${dag(d)} ${nl(d, { hour: '2-digit', minute: '2-digit' })}`;
const kort = t => t.replace(/\(0\)/g, '').replace(/[^\d+]/g, ''), app = t => 'https://wa.me/' + kort(t).replace(/^\+/, '').replace(/^00/, '').replace(/^0(?=\d{9}$)/, '31').replace(/^310/, '31');

const ico = (i, k = '') => `<span class="ic ${/^[agr]$/.test(k) ? k : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[i] || P.pen}"/></svg></span>`, st = s => `<span class="st" style="--k:${ST[s]}">${v(s)}</span>`;
const stand = s => { const [t, k] = STAND[s] || ['Status onbekend', 0]; return `<span class="st" style="--k:${k > 0 ? '#1a8a4a' : k < 0 ? '#c8281e' : '#d9a400'}">${t}</span>`; };
const naamVan = l => l.bedrijf || l.naam || l.tel, lead = () => S.leads.find(l => l.id === nu), standVan = id => M.find(m => m.id === id)?.stand || '', isMis = l => l.t.some(t => t.mail && (STAND[standVan(t.mail)] || [])[1] === -1);
const lijst = () => S.leads.filter(l => (filter === 'Alles' || l.st === filter) && [l.naam, l.bedrijf, l.mail, l.tel, kort(l.tel), l.site].join(' ').toLowerCase().includes(zoek.toLowerCase().trim())).map(l => `<li><button data-lead="${v(l.id)}" aria-current="${l.id === nu}"><b>${v(naamVan(l))}</b><small>${v(dag(l.sinds))}</small><small>${l.bedrijf ? v(l.naam) : l.soort === 'bel' ? 'Wil teruggebeld worden' : ''}${isMis(l) ? ' <b style="color:#a11d15">Mail kwam niet aan</b>' : ''}</small>${st(l.st)}</button></li>`).join('') || `<li><p class="leeg">${S.leads.length ? 'Niets gevonden.' : 'Nog geen aanvragen.'}</p></li>`;
const VELD = [['naam', 'Naam'], ['bedrijf', 'Bedrijf'], ['tel', 'Telefoon'], ['mail', 'E-mail'], ['site', 'Website']];
const dl = r => `<dl>${r.map(([a, b]) => `<div><dt>${v(a)}</dt><dd>${v(b)}</dd></div>`).join('')}</dl>`;

const regel = t => `<li>${ico(t.i, t.k)}<div><b>${v(t.titel)}</b>${t.i === 'post' ? `<small>Mail aan ${v(t.naar)}, ${v(wanneer(t.w))}</small>${t.mail ? `${dicht ? '' : mailsKlaar ? stand(standVan(t.mail)) + '<br>' : ''}<button class="link" data-mail="${v(t.mail)}">Bekijk mail</button>` : ''}` : `<small>${v(wanneer(t.w))}${t.later ? `, aangepast door ${v(t.later)}` : ''}</small>${noot === t.n ? `<form data-noot="${v(t.n)}"><textarea class="veld" aria-label="Notitie aanpassen" maxlength="2000" rows="3">${v(t.tekst)}</textarea><div class="onderrij"><button class="link">Opslaan</button><button type="button" class="link" data-notitie="">Annuleren</button><button type="button" class="link" data-nootweg="${v(t.n)}">Weghalen</button></div></form>` : `${t.tekst ? `<p>${v(t.tekst)}</p>` : ''}${t.door ? `<button class="link" data-notitie="${v(t.n)}">Aanpassen</button>` : ''}`}`}</div></li>`;
const detail = l => !l ? '<p class="leeg">Kies links een aanvraag.</p>' : `<button class="knop terug" data-terug>Alle aanvragen</button><div class="kop"><div><h1><b>${v(naamVan(l))}</b></h1><p>${v([l.bedrijf && l.naam, l.tel, `sinds ${dag(l.sinds).toLowerCase()}`].filter(Boolean).join(', '))}</p></div><div class="acties">${l.tel ? `<a class="knop o" href="tel:${v(kort(l.tel))}">Bel ${v(l.naam.split(' ')[0] || 'nu')}</a><a class="knop" target="_blank" rel="noopener" href="${v(app(l.tel))}">WhatsApp</a>` : ''}${l.mail ? `<a class="knop" href="mailto:${v(l.mail)}">Mail</a>` : ''}</div></div>
<div class="stel"><label>Status<select data-zet="st">${Object.keys(ST).map(s => `<option${s === l.st ? ' selected' : ''}>${s}</option>`).join('')}</select></label><label>Wie pakt dit op<select data-zet="wie"><option value="">Nog niemand</option>${[...new Set([...S.mensen.map(m => m.naam), l.wie].filter(Boolean))].map(s => `<option${s === l.wie ? ' selected' : ''}>${v(s)}</option>`).join('')}</select></label><label>Volgende actie op<input data-zet="dag" type="date" value="${v(l.dag)}"></label></div>
<div class="onder"><section><h2><b>Tijdlijn</b></h2><form class="nieuw" id="nieuwe"><textarea class="veld" id="notitie" rows="1" aria-label="Notitie" placeholder="Schrijf een notitie" required maxlength="2000"></textarea><button class="knop">Voeg toe</button></form>${l.tel ? '<button class="link" data-gebeld style="margin-top:8px">Ik heb gebeld</button>' : ''}<ol class="tijd">${l.t.map((t, i) => [t, i]).sort((a, b) => b[0].w.localeCompare(a[0].w) || b[1] - a[1]).map(x => regel(x[0])).join('')}</ol></section>
<section><div class="rk"><h2><b>Gegevens</b></h2>${wijzig ? '' : '<button class="link" data-wijzig>Aanpassen</button>'}</div>${wijzig ? `<form id="gegevens"><dl>${VELD.map(([k, n]) => `<div><dt>${n}</dt><dd><input data-veld="${k}" aria-label="${n}" value="${v(l[k])}"${k === 'mail' ? ' type="email"' : ''}></dd></div>`).join('')}</dl><div class="acties" style="margin:8px 0 18px"><button class="knop o">Opslaan</button><button type="button" class="knop" data-wijzig>Annuleren</button></div></form>` : dl(VELD.map(([k, n]) => [n, l[k] || 'Niet ingevuld']))}${dl(l.info)}${l.portaal.length ? `<h2 style="margin-top:26px"><b>Uit het portaal</b></h2>${dl(l.portaal)}` : ''}
<div class="weg">${weg ? '<p style="margin:0 0 8px">Alles van deze klant gaat weg, ook de notities. Zeker weten?</p><div class="onderrij"><button class="link" data-echtweg>Ja, verwijderen</button><button class="link" style="color:inherit" data-weg>Nee</button></div>' : '<button class="link" data-weg>Aanvraag verwijderen</button>'}</div></section></div>`;
const LET = '<p class="let">De mails kunnen nu niet worden opgehaald bij Resend. De aanvragen en notities werken gewoon.</p>';
const mailrijen = () => { const z = mzoek.toLowerCase().trim(); return M.map(m => [m, S.leads.find(l => l.t.some(t => t.mail === m.id))]).filter(([m, l]) => [m.titel, m.naar, l && naamVan(l), l?.naam].join(' ').toLowerCase().includes(z)).map(([m, l]) => `<tr><td>${v(wanneer(m.w))}</td><td><button class="link" style="min-height:0" data-mail="${v(m.id)}">${v(m.titel)}</button></td><td>${v(m.naar)}</td><td>${l ? `<button class="link" style="min-height:0" data-lead="${v(l.id)}">${v(naamVan(l))}</button>` : ''}</td><td>${stand(m.stand)}</td></tr>`).join(''); };
const mails = () => `<section class="vlak"><h1 style="margin-bottom:16px">Alle <b>mails</b></h1>${dicht ? LET : `<input class="zoek" id="mzoek" type="search" placeholder="Zoek op onderwerp, ontvanger of klant" aria-label="Zoeken in mails" value="${v(mzoek)}" style="margin-bottom:20px">${mailsKlaar ? `<table class="mails"><thead><tr><th>Wanneer</th><th>Onderwerp</th><th>Aan</th><th>Klant</th><th>Status</th></tr></thead><tbody id="mrij">${mailrijen()}</tbody></table>${verder ? '<button class="knop" data-verder style="margin-top:16px">Oudere mails</button>' : ''}` : '<p class="leeg">Mails ophalen...</p>'}`}</section>`;
const toegang = () => `<section class="vlak"><h1 style="margin-bottom:8px">Wie kan <b>erin</b></h1><p style="margin:0 0 20px">Wie hier staat, kan met een link in de mail inloggen en alles zien en aanpassen.</p><form class="rij drie" id="mens"><label>Naam<input class="veld" name="naam" required maxlength="30" autocomplete="off"></label><label>E-mail<input class="veld" name="mail" type="email" required maxlength="120" autocomplete="off"></label><button class="knop o">Toevoegen</button></form><dl>${S.mensen.map((m, i) => `<div><dt>${v(m.naam)}</dt><dd>${v(m.mail)}${i ? ` <button class="link" style="margin-left:12px" data-mensweg="${v(m.mail)}">Weghalen</button>` : ''}</dd></div>`).join('')}</dl></section>`;
const leads = () => `<div class="twee${open ? ' open' : ''}"><section class="vlak links">${dicht ? LET : ''}<input class="zoek" id="zoek" type="search" placeholder="Zoek op naam, bedrijf of nummer" aria-label="Zoeken" value="${v(zoek)}"><div class="filters">${['Alles', ...Object.keys(ST)].map(s => { const n = s === 'Alles' ? S.leads.length : S.leads.filter(l => l.st === s).length; return n || s === filter || s === 'Alles' ? `<button data-filter="${s}" aria-pressed="${s === filter}">${s} ${n}</button>` : ''; }).join('')}</div><ul class="lijst">${lijst()}</ul>${erbij ? '<form id="erbij" style="display:grid;gap:8px;margin-top:14px"><input class="veld" name="naam" placeholder="Naam" aria-label="Naam" required minlength="2" maxlength="60"><input class="veld" name="bedrijf" placeholder="Bedrijf" aria-label="Bedrijf" maxlength="80"><input class="veld" name="tel" type="tel" placeholder="Telefoon" aria-label="Telefoon" maxlength="24"><div class="acties"><button class="knop o">Toevoegen</button><button type="button" class="knop" data-erbij>Annuleren</button></div></form>' : '<button class="link" data-erbij style="margin-top:10px">Zelf iemand toevoegen</button>'}</section><section class="vlak rechts">${detail(lead())}</section></div>`;
const teken = () => {
  if (!S) return; $('#kop').hidden = false; $('#ik').textContent = S.ik;
  $('#tabs').innerHTML = [['leads', 'Aanvragen'], ['mails', 'Mails'], ...(S.baas ? [['mensen', 'Toegang']] : [])].map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${n}</button>`).join('');
  const half = $('#notitie')?.value; $('#inhoud').innerHTML = tab === 'mails' ? mails() : tab === 'mensen' ? toegang() : leads(); if (half && $('#notitie')) $('#notitie').value = half;
};
const inlog = (tekst = '') => { S = null; $('#kop').hidden = true; $('#inhoud').innerHTML = `<section class="vlak inlog"><h1>Log in bij <b>beheer</b></h1><p>${tekst || 'Vul je e-mailadres in. Je krijgt een link waarmee je meteen binnen bent.'}</p><form id="inlog"><label>E-mail<input class="veld" name="mail" type="email" required autocomplete="email" maxlength="120"></label><button class="knop o">Stuur mij de link</button></form></section>`; };

const haalMails = async na => {
  const d = await praat('mails', na ? { na } : {}); if (!d || !S) return; mailsKlaar = true; dicht = !d.ok || !d.mails;
  if (!dicht) { const ken = new Set(d.mails.map(m => m.id)); M = [...M.filter(m => !ken.has(m.id)), ...d.mails].sort((a, b) => b.w.localeCompare(a.w)); if (na || !verder) verder = d.verder; if (d.leads) { S.leads = d.leads; S.leads.sort((a, b) => b.sinds.localeCompare(a.sinds)); } }
  if (!typt()) teken();
};
/* niet verversen terwijl iemand iets invult */
const typt = () => wijzig || noot || erbij || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || $('#mail').open;
let laatst = 0;
const laad = async () => { laatst = Date.now(); const d = await praat('alles'); if (!d) return; if (!d.ok) { if (!S) $('#inhoud').innerHTML = '<section class="vlak inlog"><h1>Dat <b>lukt even niet</b></h1><p>De gegevens zijn nu niet op te halen. Er gaat niets verloren: nieuwe aanvragen komen ook in de mail.</p><button class="knop o" data-opnieuw>Probeer opnieuw</button></section>'; return; }
  neem(d); if (!lead()) { nu = S.leads[0]?.id || ''; open = false; } if (!typt()) teken(); haalMails(); };
const kiesLead = id => { nu = id; tab = 'leads'; open = true; wijzig = false; noot = ''; weg = false; const n = $('#notitie'); if (n) n.value = ''; history.replaceState(null, '', '#' + id); teken(); if (innerWidth <= 800) scrollTo(0, 0); };
const doe = async (wat, meer, klaar) => { if (neem(await praat(wat, meer))) { klaar?.(); teken(); return true; } };

document.addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) { tab = d.tab; open = false; teken(); } else if (d.lead) kiesLead(d.lead);
  else if ('terug' in d) { open = false; teken(); } else if (d.filter) { filter = d.filter; teken(); }
  else if ('wijzig' in d) { wijzig = !wijzig; teken(); } else if ('erbij' in d) { erbij = !erbij; teken(); $('#erbij input')?.focus(); }
  else if ('notitie' in d) { noot = d.notitie; teken(); } else if ('weg' in d) { weg = !weg; teken(); }
  else if (d.nootweg) doe('notitie', { id: nu, n: d.nootweg, tekst: '' }, () => noot = '');
  else if ('gebeld' in d) { b.disabled = true; doe('gebeld', { id: nu }); }
  else if ('echtweg' in d) { b.disabled = true; doe('weg', { id: nu }, () => { weg = open = false; nu = S.leads[0]?.id || ''; history.replaceState(null, '', location.pathname); meld('Verwijderd.'); }); }
  else if (d.mensweg) doe('mens', { mail: d.mensweg, weg: true });
  else if ('verder' in d) { b.disabled = true; haalMails(verder); } else if ('opnieuw' in d) laad();
  else if ('uit' in d) { await praat('uit'); M = []; mailsKlaar = false; verder = ''; inlog(); }
  else if (b.id === 'dicht') $('#mail').close();
  else if (d.mail) { $('#mailkop').textContent = 'Mail ophalen...'; $('#mailbeeld').srcdoc = ''; $('#mail').showModal(); const m = await praat('mail', { id: d.mail }); if (!m) return $('#mail').close(); if (!m.ok) { $('#mailkop').textContent = 'Deze mail is niet op te halen.'; return; }
    $('#mailkop').textContent = m.titel; $('#mailbeeld').srcdoc = '<base target="_blank">' + (m.html || `<pre style="white-space:pre-wrap;padding:20px;font:16px/1.6 Arial,sans-serif">${v(m.tekst)}</pre>`); }
});
document.addEventListener('input', ev => { if (ev.target.id === 'zoek') { zoek = ev.target.value; $('.lijst').innerHTML = lijst(); } if (ev.target.id === 'mzoek') { mzoek = ev.target.value; $('#mrij').innerHTML = mailrijen(); } });
document.addEventListener('change', async ev => { const z = ev.target.dataset.zet; if (!z) return; const el = ev.target; el.blur(); if (!await doe('zet', { id: nu, veld: z, waarde: el.value }, () => meld('Bewaard.'))) teken(); });
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target, knop = f.querySelector('button'), g = Object.fromEntries(new FormData(f)); if (knop.disabled) return; knop.disabled = true;
  if (f.id === 'inlog') { const d = await praat('inloggen', g); if (d?.ok) $('#inhoud').innerHTML = `<section class="vlak inlog"><h1>Kijk in <b>je mail</b></h1><p>Staat ${v(g.mail)} op de lijst, dan krijg je nu een link. Die werkt 15 minuten. Niets gekregen? Kijk ook bij ongewenste mail.</p><button class="link" data-inlog>Ander adres</button></section>`; else meld(d?.status === 429 ? 'Te vaak geprobeerd. Wacht een kwartier.' : 'Dat lukte niet. Kijk het adres na.'); }
  else if (f.id === 'nieuwe') { const t = $('#notitie').value.trim(); if (t) await doe('notitie', { id: nu, tekst: t }, () => $('#notitie').value = ''); }
  else if (f.id === 'gegevens') await doe('gegevens', { id: nu, gegevens: Object.fromEntries([...f.querySelectorAll('[data-veld]')].map(i => [i.dataset.veld, i.value])) }, () => wijzig = false);
  else if (f.dataset.noot) await doe('notitie', { id: nu, n: f.dataset.noot, tekst: f.querySelector('textarea').value }, () => noot = '');
  else if (f.id === 'mens') await doe('mens', g); else if (f.id === 'erbij') await doe('nieuw', g, () => { erbij = false; nu = S.leads[0].id; open = true; });
  knop.disabled = false;
});
document.addEventListener('click', ev => { if (ev.target.closest('[data-inlog]')) inlog(); });

const hashen = () => { const h = location.hash.slice(1); if (/^[0-9a-f]{16}$/.test(h)) { nu = h; open = true; return true; } };
addEventListener('hashchange', () => { if (S && hashen()) teken(); });
/* opnieuw ophalen als je terugkomt op de pagina, en elke vijf minuten als hij open staat */
addEventListener('visibilitychange', () => { if (!document.hidden && S && Date.now() - laatst > 60000) laad(); });
setInterval(() => { if (!document.hidden && S && !bezig) laad(); }, 300000);
(async () => {
  const in_ = /^#in=([\w.-]+)$/.exec(location.hash);
  if (in_) { history.replaceState(null, '', location.pathname); const d = await praat('binnen', { code: in_[1] }); if (!d?.ok) return inlog(d?.status === 401 ? 'Deze link is verlopen. Vraag hieronder een nieuwe aan.' : 'Inloggen lukte niet. Probeer het nog eens.'); try { const h = sessionStorage.getItem('beheer'); if (h) location.hash = h; } catch (e) {} }
  if (hashen()) try { sessionStorage.setItem('beheer', nu); } catch (e) {}
  laad();
})();
}
