/* /portaal: iedereen met een persoonlijke link (/portaal#code) vult hier de aanvraag aan.
   De code bevat de aanvraag zelf, versleuteld. api/portaal.js leest hem en mailt de antwoorden naar Thijs.
   Antwoorden blijven tot het versturen alleen in de browser van de bezoeker. Verander je dit bestand, verhoog dan ?v= in portaal.html */
(() => {
  const VB = window.PORTAAL_VOORBEELD, html = document.documentElement, $ = q => document.querySelector(q), links = $('.links'), schets = $('.schets');
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.split('|').map(p => `<path d="${p}"/>`).join('')}</svg>`;
  const PIJL = svg('M4 12h16|M14 6l6 6-6 6'), VINK = svg('M5 12.500 10 17.500 19.500 7.500'), TERUG = svg('M20 12H4|M10 6l-6 6 6 6'), FOTO = svg('M3.500 5h17v14h-17z|M3.500 16l5-5 4 4 2.500-2.500 5.500 5|M15.500 8.500a1 1 0 1 0 .1 0z'), LOGO = svg('M12 3.500l7.500 4.300v8.400L12 20.500l-7.500-4.300V7.800z|M12 12l7.500-4.200|M12 12v8.500|M12 12 4.500 7.800'), KRUIS = svg('M6 6l12 12|M18 6 6 18'), PLUS = svg('M12 5v14|M5 12h14');
  const veilig = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const APP = 'https://wa.me/31659143931?text=Hoi%20Thijs%2C%20ik%20heb%20een%20vraag%20over%20mijn%20websiteconcept.';

  /* ---- de vragen. deel = regel op het overzicht, moet = nodig om te versturen ---- */
  const DELEN = ['Je bedrijf', 'Je aanbod', 'Waarom jij', 'Je stijl', 'Logo en foto\'s'];
  const ACTIES = ['Bellen', 'Appen', 'Offerte aanvragen', 'Afspraak maken', 'Iets kopen', 'Langskomen'];
  const KNOPTEKST = { Bellen: 'Bel ons', Appen: 'App ons', 'Offerte aanvragen': 'Vraag een offerte aan', 'Afspraak maken': 'Maak een afspraak', 'Iets kopen': 'Bekijk de shop', Langskomen: 'Kom langs' };
  const SITES = [['brilsz', 'Strak en licht'], ['barista-jordy', 'Stoer en opvallend'], ['indra-hunze', 'Rustig en warm'], ['van-ree', 'Luxe en donker'], ['seru', 'Zacht en elegant'], ['waalfront', 'Krachtig en sportief']];
  const KLEUREN = [['Zwart', '#111214'], ['Blauw', '#1d4fd7'], ['Lichtblauw', '#8cc5f2'], ['Groen', '#1f7a4d'], ['Geel', '#f4c025'], ['Oranje', '#f26a1b'], ['Rood', '#c8281e'], ['Roze', '#eba3b8'], ['Paars', '#6b3fa0'], ['Beige', '#d9c7ab']];
  const VRAGEN = [
    { id: 'wat', deel: 0, moet: 1, vraag: () => `Wat doet <b>${veilig(wie.bedrijf)}</b>?`, uitleg: 'Vertel het zoals je het aan een klant uitlegt.', tekst: 'Bijvoorbeeld: wij bakken elke ochtend vers brood en taart op bestelling.' },
    { id: 'klant', deel: 0, moet: 1, vraag: () => 'Wie is je <b>ideale klant</b>?', uitleg: 'Dan spreekt je website meteen de juiste mensen aan.', velden: [['klant', 'Voor wie werk je het liefst?', 'Bijvoorbeeld: gezinnen en kleine bedrijven', 120], ['regio', 'In welke plaats of regio?', 'Bijvoorbeeld: Apeldoorn en omgeving', 80]] },
    { id: 'diensten', deel: 1, moet: 1, vraag: () => 'Wat bied je <b>aan</b>?', uitleg: 'Begin met wat je het liefst verkoopt. Eén is genoeg.', lijst: 4 },
    { id: 'actie', deel: 1, moet: 1, vraag: () => 'Wat moet een bezoeker <b>doen</b>?', uitleg: 'Dit wordt de belangrijkste knop op je website.' },
    { id: 'waarom', deel: 2, moet: 1, vraag: () => 'Waarom kiezen klanten <b>voor jou</b>?', uitleg: 'Wat hoor je vaak terug? Waar ben je trots op?', tekst: 'Bijvoorbeeld: we bestaan al 20 jaar en klanten noemen ons snel en eerlijk.' },
    { id: 'sites', deel: 3, vraag: () => 'Welke stijl <b>past bij je</b>?', uitleg: 'Deze websites hebben we gemaakt. Kies er één of meer.' },
    { id: 'kleuren', deel: 3, vraag: () => 'Welke <b>kleuren</b> horen bij je?', uitleg: 'Kies er maximaal drie.' },
    { id: 'smaak', deel: 3, vraag: () => 'Wat vind je <b>mooi</b>, en wat niet?', uitleg: 'Een link of een paar woorden is genoeg.', velden: [['mooi', 'Welke website vind je mooi?', 'Plak een link, ook van een concurrent', 300], ['niet', 'Wat wil je zeker niet?', 'Bijvoorbeeld: te druk of standaardfoto\'s', 200]] },
    { id: 'beeld', deel: 4, vraag: () => 'Heb je een <b>logo</b> of <b>foto\'s</b>?', uitleg: 'Met je eigen beeld voelt het concept meteen van jou.' }];
  const LEEG = () => ({ wat: '', klant: '', regio: '', diensten: [], actie: '', waarom: '', sites: [], kleuren: [], kleurkeus: '', mooi: '', niet: '', gezien: [] });
  const MAXFOTO = 5, MAXTOTAAL = 2.9e6;   // samen onder de grens van 4,5 MB per verzoek bij Vercel
  let wie = {}, code = '', A = LEEG(), beelden = [], stap = -1, verstuurd = false, bezig = false, sleutel = '';

  /* ---- bewaren op dit apparaat ---- */
  const kort = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const bewaar = () => { if (VB) return; try { localStorage.setItem(sleutel, JSON.stringify({ A, verstuurd })); } catch (e) {} };
  const bewaarBeeld = () => { if (VB) return; try { localStorage.setItem(sleutel + 'b', JSON.stringify(beelden)); } catch (e) { try { localStorage.removeItem(sleutel + 'b'); } catch (f) {} } };
  const haal = () => { if (VB) return; try { const o = JSON.parse(localStorage.getItem(sleutel)); if (o?.A) { A = { ...LEEG(), ...o.A }; verstuurd = !!o.verstuurd; } beelden = JSON.parse(localStorage.getItem(sleutel + 'b')) || []; } catch (e) {} };

  const heeft = v => ({ wat: A.wat.trim().length > 9, klant: A.klant.trim().length > 1, diensten: A.diensten.some(d => d?.trim()), actie: !!A.actie, waarom: A.waarom.trim().length > 9, sites: !!A.sites.length, kleuren: !!(A.kleuren.length || A.kleurkeus), smaak: !!(A.mooi.trim() || A.niet.trim()), beeld: !!beelden.length })[v.id];
  const af = v => heeft(v) || (!v.moet && A.gezien.includes(v.id));
  const kan = () => VRAGEN.every(v => !v.moet || heeft(v)), alles = () => VRAGEN.every(af);

  /* ---- de schets ---- */
  const licht = k => { const [r, g, b] = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b > .18 ? '#0b0b0c' : '#fff'; };
  const knip = (s, n) => { s = s.trim().replace(/\s+/g, ' '); const zin = s.match(/^.{12,}?[.!?](?= |$)/)?.[0] || s; if (zin.length <= n) return zin.replace(/\.$/, ''); return zin.slice(0, n).replace(/[\s,.;:]+\S*$/, '') + '…'; };
  const hoofd = s => s.charAt(0).toUpperCase() + s.slice(1);
  let oud = {};
  const teken = () => {
    const l = beelden.find(b => b.soort === 'logo' && b.url), f = beelden.find(b => b.soort === 'foto'), D = A.diensten.filter(d => d?.trim()).slice(0, 3), k = A.kleuren[0] || '#111214', nu = {};
    const er = (naam, w) => { nu[naam] = w; return w && !oud[naam] ? ' nieuw' : ''; };
    schets.style.setProperty('--merk', k); schets.style.setProperty('--opmerk', licht(k)); schets.style.setProperty('--merk2', A.kleuren[1] || k);
    const sub = [A.klant.trim() && `Voor ${A.klant.trim().replace(/^voor /i, '').replace(/\.$/, '')}`, A.regio.trim() && `${A.klant.trim() ? 'in' : 'In'} ${A.regio.trim().replace(/^in /i, '')}`].filter(Boolean).join(' ');
    schets.innerHTML = `<div class="raam"><div class="tab"><i></i><i></i><i></i><span>${veilig(wie.website?.replace(/^https?:\/\/(www\.)?|\/$/g, '') || wie.bedrijf)}</span></div>
      <div class="nav">${l ? `<img class="${er('logo', 1)}" src="${veilig(l.url)}" alt="">` : `<b>${veilig(wie.bedrijf)}</b>`}<i></i><i></i><i></i></div>
      <div class="held"><div>${A.wat.trim() ? `<p class="kopje${er('wat', 1)}">${veilig(hoofd(knip(A.wat, 76)))}</p>` : '<div class="leeg t"></div><div class="leeg t"></div>'}${sub ? `<p class="onderkop${er('sub', 1)}">${veilig(knip(sub, 90))}</p>` : '<div class="leeg o"></div>'}${A.actie ? `<span class="actie${er('actie', 1)}">${veilig(KNOPTEKST[A.actie])}</span>` : '<div class="leeg a"></div>'}</div>
      ${f ? `<div class="beeld${er('foto', 1)}"><img src="${veilig(f.url)}" alt=""></div>` : `<div class="beeld leeg">${FOTO}</div>`}</div>
      <div class="drie">${[0, 1, 2].map(i => D[i] ? `<div class="${er('d' + i, 1)}">${veilig(hoofd(knip(D[i], 34)))}</div>` : '<div class="leeg"></div>').join('')}</div>
      ${A.waarom.trim() ? `<p class="zeg${er('waarom', 1)}">${veilig(hoofd(knip(A.waarom, 110)))}</p>` : '<div class="zeg leeg"></div>'}</div>
      <p class="bijschrift">Een schets met jouw antwoorden. Het echte ontwerp maken wij.</p>`;
    oud = nu;
  };

  /* ---- schermen ---- */
  const zetKader = (vraagt, enkel) => { html.classList.toggle('vraagt', vraagt); html.classList.toggle('enkel', !!enkel); $('.terug').hidden = !vraagt; $('.tel').textContent = vraagt ? `${stap + 1} van ${VRAGEN.length}` : ''; $('.baan').style.setProperty('--deel', vraagt ? (stap + 1) / VRAGEN.length : 0); };
  const vul = (h, richting = 1) => { links.className = 'links'; links.innerHTML = h; links.offsetWidth; links.classList.add(richting < 0 ? 'achteruit' : 'vooruit'); scrollTo(0, 0); links.querySelector('h1,h2')?.focus({ preventScroll: true }); };
  const voornaam = () => (wie.naam || '').trim().split(/\s+/)[0];

  const overzicht = r => {
    stap = -1; zetKader(false); teken();
    const begonnen = VRAGEN.some(heeft), klaar = kan(), vol = alles();
    const regel = (naam, i) => { const q = VRAGEN.filter(v => v.deel === i), n = q.filter(af).length; return `<li><button type="button" data-deel="${i}" class="${n === q.length ? 'af' : n ? 'half' : ''}"><i>${VINK}</i><b>${naam}</b><small>${n === q.length ? (q.some(heeft) ? 'Aanpassen' : 'Overgeslagen') : n ? `Nog ${q.length - n}` : q.length > 1 ? `${q.length} vragen` : '1 vraag'}</small></button></li>`; };
    vul(`<h1 tabindex="-1">${vol ? 'Alles staat erin. Klaar om te <b>versturen</b>?' : begonnen ? `Ga verder waar je was, <b>${veilig(voornaam())}</b>.` : `Hoi ${veilig(voornaam())}, je bent <b>goedgekeurd</b>.`}</h1>
      <p class="uitleg">${vol ? 'Kijk nog even of alles klopt. Daarna gaan wij ontwerpen.' : `Vertel ons wat meer over ${veilig(wie.bedrijf)}. Hoe beter je antwoorden, hoe beter je concept.`}</p>
      <ul class="delen">${DELEN.map(regel).join('')}</ul><p class="fout" role="alert"></p>
      <div class="voet">${vol ? '<button type="button" class="door" data-doe="verstuur">' + (verstuurd ? 'Verstuur opnieuw' : 'Verstuur naar Thijs') + PIJL + '</button>' : `<button type="button" class="door" data-doe="verder">${begonnen ? 'Verder invullen' : 'Begin met invullen'}${PIJL}</button>${klaar ? '<button type="button" class="stil" data-doe="verstuur">Nu al versturen</button>' : ''}`}</div>
      <p class="klein">${begonnen ? 'Je antwoorden blijven op dit apparaat staan, ook als je straks verdergaat.' : 'Negen korte vragen, ongeveer vijf minuten. Je kunt tussendoor stoppen.'}</p>${VB && !begonnen ? '<button type="button" class="stil" data-doe="voorbeeld">Vul voorbeeldantwoorden in</button>' : ''}`, r);
  };

  const sterkte = s => { const n = s.trim() ? s.trim().split(/\s+/).length : 0; return !n ? [0, ''] : n < 6 ? [1, 'Vertel nog iets meer'] : n < 14 ? [2, 'Goed begin. Geef eens een voorbeeld'] : [3, 'Top, hier kunnen we mee ontwerpen']; };
  const miniaturen = () => beelden.map((b, i) => `<li class="${b.soort === 'logo' ? 'l' : ''}">${b.url ? `<img src="${veilig(b.url)}" alt="${veilig(b.naam)}">` : `<span>${veilig(b.naam.split('.').pop().toUpperCase())}</span>`}<button type="button" data-weg="${i}" aria-label="${veilig(b.naam)} verwijderen">${KRUIS}</button></li>`).join('');
  const inhoud = v => {
    if (v.tekst) { const [n, t] = sterkte(A[v.id]); return `<label class="veld"><textarea id="${v.id}" name="${v.id}" maxlength="900" aria-label="Je antwoord" placeholder="${veilig(v.tekst)}">${veilig(A[v.id])}</textarea></label><p class="sterk" data-n="${n}"><i></i><i></i><i></i><span>${t}</span></p>`; }
    if (v.velden) return v.velden.map(([id, naam, ph, max]) => `<label class="veld"><span>${naam}</span><input id="${id}" name="${id}" maxlength="${max}" autocomplete="off" placeholder="${veilig(ph)}" value="${veilig(A[id])}"></label>`).join('');
    if (v.lijst) return `<div class="rijen">${Array.from({ length: v.lijst }, (_, i) => `<input id="dienst${i}" data-dienst="${i}" maxlength="80" autocomplete="off" aria-label="Dienst of product ${i + 1}" placeholder="${['Je belangrijkste dienst of product', 'Nog een dienst', 'Nog een dienst', 'Nog een dienst'][i]}" value="${veilig(A.diensten[i])}">`).join('')}</div>`;
    if (v.id === 'actie') return `<div class="keus">${ACTIES.map(a => `<button type="button" data-actie="${a}" aria-pressed="${A.actie === a}">${a}</button>`).join('')}</div>`;
    if (v.id === 'sites') return `<div class="keus plaat">${SITES.map(([s, n]) => `<button type="button" data-site="${s}" aria-pressed="${A.sites.includes(s)}"><img src="/assets/bio/${s}.webp" alt="">${n}</button>`).join('')}</div>`;
    if (v.id === 'kleuren') { const eigen = A.kleuren.filter(k => !KLEUREN.some(x => x[1] === k)); return `<div class="verf">${[...KLEUREN, ...eigen.map(k => ['Eigen kleur ' + k, k])].map(([n, k]) => `<button type="button" data-kleur="${veilig(k)}" style="--k:${veilig(k)};--op:${licht(k)}" aria-label="${veilig(n)}" aria-pressed="${A.kleuren.includes(k)}">${VINK}</button>`).join('')}<label title="Eigen kleur">${PLUS}<input id="eigenkleur" type="color" value="#2f6f6a" aria-label="Eigen kleur kiezen"></label></div>
      <div class="pil">${[wie.website && 'Zoals op mijn huidige site', 'Kiezen jullie maar'].filter(Boolean).map(t => `<button type="button" data-kleurkeus="${t}" aria-pressed="${A.kleurkeus === t}">${t}</button>`).join('')}</div>`; }
    return `<div class="laad"><label>${LOGO}<b>Logo</b><small>PNG, SVG, PDF of JPG</small><input id="logo" type="file" data-soort="logo" accept=".png,.jpg,.jpeg,.webp,.svg,.pdf" aria-label="Logo kiezen"></label><label>${FOTO}<b>Foto's</b><small>Maximaal ${MAXFOTO}, van je werk of team</small><input id="fotos" type="file" data-soort="foto" accept="image/*" multiple aria-label="Foto's kiezen"></label></div><ul class="mini">${miniaturen()}</ul><p class="fout" role="alert"></p>`;
  };
  const mag = v => !v.moet || heeft(v);
  const vraag = (n, r) => {
    stap = n; const v = VRAGEN[n]; zetKader(true); teken();
    vul(`<h2 tabindex="-1">${v.vraag()}</h2><p class="uitleg">${v.uitleg}</p>${inhoud(v)}<div class="voet"><button type="button" class="door" data-doe="volgende"${mag(v) ? '' : ' disabled'}>${doorTekst(v)}${PIJL}</button></div>`, r);
  };
  const doorTekst = v => !v.moet && !heeft(v) ? 'Overslaan' : stap === VRAGEN.length - 1 ? 'Naar het overzicht' : 'Volgende';
  const ververs = () => { const v = VRAGEN[stap], d = $('.voet .door'); if (!v) return; d.disabled = !mag(v); d.firstChild.data = doorTekst(v); teken(); bewaar(); };

  const klaar = r => {
    stap = -2; zetKader(false); teken();
    vul(`<h1 tabindex="-1">Gelukt, ${veilig(voornaam())}. Wij gaan <b>ontwerpen</b>.</h1><p class="uitleg">${VB ? 'Dit is een voorbeeld, er is niets verstuurd.' : 'Je antwoorden zijn binnen bij Thijs.'}</p>
      <ul class="stappen"><li><b>Je antwoorden zijn binnen</b><small>We lezen alles door en bellen of appen als we iets missen.</small></li><li><b>We maken drie concepten</b><small>Met jouw teksten, kleuren en beeld.</small></li><li><b>Jij kiest</b><small>Je zit nergens aan vast.</small></li></ul>
      <div class="voet"><a class="door" href="${APP}" target="_blank" rel="noopener">App Thijs${PIJL}</a><button type="button" class="stil" data-doe="aanpassen">Antwoorden aanpassen</button></div>`, r);
  };
  const stuk = (kop, tekst, opnieuw) => { zetKader(false, true); vul(`<h1 tabindex="-1">${kop}</h1><p class="uitleg">${tekst}</p><div class="voet">${opnieuw ? `<button type="button" class="door" data-doe="opnieuw">Probeer opnieuw${PIJL}</button>` : `<a class="door" href="${APP}" target="_blank" rel="noopener">App Thijs${PIJL}</a>`}</div><p class="klein">Of mail naar <a href="mailto:thijs@webpakket.io">thijs@webpakket.io</a>.</p>`); };

  /* ---- terugknop van de browser gaat een vraag terug. De code blijft in het adres staan ---- */
  const plek = (soort, n) => { try { history[soort + 'State']({ n }, ''); } catch (e) {} };
  const toon = (n, r) => n === -2 ? klaar(r) : n < 0 ? overzicht(r) : vraag(n, r);
  const ga = (n, r = 1) => { plek('push', n); toon(n, r); };
  addEventListener('popstate', e => { if (!wie.bedrijf) return; const n = e.state?.n ?? -1; toon(n, n < stap ? -1 : 1); });
  addEventListener('hashchange', () => { if (!VB && location.hash.slice(1) !== code) location.reload(); });

  /* ---- bestanden: foto's worden hier verkleind, zodat ze met de mail mee kunnen ---- */
  const leesUrl = b => new Promise((ja, nee) => { const r = new FileReader(); r.onload = () => ja(r.result); r.onerror = nee; r.readAsDataURL(b); });
  const grootte = url => Math.ceil((url.length - url.indexOf(',') - 1) * .75);
  const klein = async (f, max, soort) => {
    const u = URL.createObjectURL(f), i = new Image(); i.src = u; try { await i.decode(); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
    const maak = m => { const s = Math.min(1, m / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * s)); c.height = Math.max(1, Math.round(i.naturalHeight * s)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL(soort, .82); };
    let url = maak(max); for (let m = max * .75; grootte(url) > 520e3 && m > 500; m *= .75) url = maak(m); return url;
  };
  const voegToe = async (lijst, soort) => {
    const meld = t => { const f = $('.links .fout'); if (f) f.textContent = t; }; let fout = ''; meld('Even laden');
    for (const f of lijst) {
      try {
        const ext = f.name.split('.').pop().toLowerCase(); let url = '', data = '', naam = f.name.slice(-80);
        if (soort === 'logo' && /^(svg|pdf)$/.test(ext)) { if (f.size > 1e6) { fout = 'Dit logo is te groot. Gebruik een bestand tot 1 MB.'; continue; } data = await leesUrl(f); url = ext === 'svg' ? data.replace(/^data:[^;,]*/, 'data:image/svg+xml') : ''; if (ext === 'pdf') data = data.replace(/^data:[^;,]*/, 'data:application/pdf'); else data = url; }
        else { const png = soort === 'logo' && ext !== 'jpg' && ext !== 'jpeg'; url = data = await klein(f, png ? 1000 : 1800, png ? 'image/png' : 'image/jpeg'); naam = naam.replace(/\.[^.]*$/, '') + (png ? '.png' : '.jpg'); }
        if (soort === 'foto' && beelden.filter(b => b.soort === 'foto').length >= MAXFOTO) { fout = `Maximaal ${MAXFOTO} foto's. Meer mag je gerust appen of mailen.`; break; }
        const rest = soort === 'logo' ? beelden.filter(b => b.soort !== 'logo') : beelden;
        if (rest.reduce((s, b) => s + grootte(b.data), grootte(data)) > MAXTOTAAL) { fout = 'Dit past er niet meer bij. App of mail de rest gerust.'; break; }
        beelden = soort === 'logo' ? [{ soort, naam, url, data }, ...rest] : [...rest, { soort, naam, url, data }];
      } catch (e) { fout = 'Dit bestand kunnen we niet openen. Probeer een JPG of PNG.'; }
    }
    bewaarBeeld(); if (VRAGEN[stap]?.id === 'beeld') { $('.mini').innerHTML = miniaturen(); meld(fout); ververs(); }
  };

  /* ---- versturen ---- */
  const post = async (d, wacht) => { try { const r = await fetch('/api/portaal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(wacht), body: JSON.stringify(d) }); return { ...(await r.json().catch(() => ({}))), status: r.status }; } catch (e) { return { status: 0 }; } };
  const verstuur = async k => {
    if (bezig) return; bezig = k.disabled = true; const t = k.firstChild.data; k.firstChild.data = 'Even versturen';
    const { gezien, ...antwoorden } = A, uit = VB ? { ok: true } : await post({ code, antwoorden: { ...antwoorden, sites: A.sites.map(s => SITES.find(x => x[0] === s)?.[1]).filter(Boolean) }, bestanden: beelden.map(({ soort, naam, data }) => ({ soort, naam, data })) }, 45000);
    bezig = k.disabled = false; k.firstChild.data = t;
    if (!uit.ok) { $('.links .fout').innerHTML = `Versturen lukte niet. Je antwoorden zijn bewaard. Probeer het nog eens of <a href="${APP}" target="_blank" rel="noopener">app Thijs</a>.`; return; }
    verstuurd = true; bewaar(); plek('replace', -1); ga(-2);
  };

  document.addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return; const d = k.dataset;
    if (k.matches('.terug')) { if (VB) { const n = stap - 1; toon(n, -1); } else if (stap > 0) { plek('replace', stap - 1); toon(stap - 1, -1); } else { plek('replace', -1); toon(-1, -1); } }
    else if (d.deel) { const q = VRAGEN.filter(v => v.deel === +d.deel); ga(VRAGEN.indexOf(q.find(v => !af(v)) || q[0])); }
    else if (d.doe === 'verder') ga(VRAGEN.findIndex(v => !af(v)));
    else if (d.doe === 'volgende') { const v = VRAGEN[stap]; if (!A.gezien.includes(v.id)) A.gezien.push(v.id); bewaar(); ga(stap + 1 < VRAGEN.length ? stap + 1 : -1); }
    else if (d.doe === 'verstuur') verstuur(k);
    else if (d.doe === 'aanpassen') ga(-1);
    else if (d.doe === 'opnieuw') start();
    else if (d.doe === 'voorbeeld') { Object.assign(A, VB.antwoorden); A.gezien = VRAGEN.map(v => v.id); toon(-1); }
    else if (d.actie) { A.actie = d.actie; document.querySelectorAll('[data-actie]').forEach(b => b.setAttribute('aria-pressed', b === k)); ververs(); }
    else if (d.site) { A.sites = A.sites.includes(d.site) ? A.sites.filter(s => s !== d.site) : [...A.sites, d.site]; k.setAttribute('aria-pressed', A.sites.includes(d.site)); ververs(); }
    else if (d.kleur) { if (A.kleuren.includes(d.kleur)) A.kleuren = A.kleuren.filter(c => c !== d.kleur); else A.kleuren = [...A.kleuren.slice(A.kleuren.length > 2 ? 1 : 0), d.kleur]; A.kleurkeus = ''; kleurStand(); }
    else if (d.kleurkeus) { A.kleurkeus = A.kleurkeus === d.kleurkeus ? '' : d.kleurkeus; if (A.kleurkeus) A.kleuren = []; kleurStand(); }
    else if (d.weg) { beelden.splice(+d.weg, 1); bewaarBeeld(); $('.mini').innerHTML = miniaturen(); $('.links .fout').textContent = ''; ververs(); }
  });
  const kleurStand = () => { document.querySelectorAll('[data-kleur]').forEach(b => b.setAttribute('aria-pressed', A.kleuren.includes(b.dataset.kleur))); document.querySelectorAll('[data-kleurkeus]').forEach(b => b.setAttribute('aria-pressed', A.kleurkeus === b.dataset.kleurkeus)); ververs(); };
  links.addEventListener('input', e => {
    const t = e.target; if (t.type === 'file' || t.type === 'color') return;
    if (t.dataset.dienst) A.diensten[+t.dataset.dienst] = t.value; else A[t.name] = t.value;
    if (t.matches('textarea')) { const [n, s] = sterkte(t.value); $('.sterk').dataset.n = n; $('.sterk span').textContent = s; }
    ververs();
  });
  links.addEventListener('change', e => {
    const t = e.target; if (t.type === 'file') { const l = [...t.files]; t.value = ''; voegToe(l, t.dataset.soort); }
    if (t.type === 'color') { A.kleuren = [...A.kleuren.filter(k => k !== t.value).slice(-2), t.value]; A.kleurkeus = ''; bewaar(); vraag(stap); }
  });
  links.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches('input:not([type=file],[type=color])')) return; e.preventDefault(); const l = [...links.querySelectorAll('input')], v = l[l.indexOf(e.target) + 1]; if (v) v.focus(); else if (!$('.voet .door').disabled) $('.voet .door').click(); });
  ['dragover', 'dragleave', 'drop'].forEach(s => links.addEventListener(s, e => { const l = e.target.closest?.('.laad label'); if (!l) return; l.classList.toggle('op', s === 'dragover'); }));

  $('.terug').innerHTML = TERUG + 'Terug';
  const start = async () => {
    if (VB) { wie = VB.aanvraag; A = { ...LEEG(), ...VB.stand?.A }; beelden = VB.stand?.beelden || []; return toon(VB.stand?.stap ?? -1); }
    code = location.hash.slice(1); if (!code) return stuk('Open je <b>persoonlijke link</b>.', 'De link naar jouw portaal staat in de mail die je van ons kreeg.');
    sleutel = 'portaal-' + kort(code); const uit = await post({ code }, 15000);
    if (!uit.ok) return uit.status === 400 || uit.status === 404 ? stuk('Deze link <b>werkt niet</b>.', 'Misschien is hij niet helemaal meegekomen. Open hem opnieuw vanuit je mail, of app ons even.') : stuk('Even geen <b>verbinding</b>.', 'We konden je gegevens niet ophalen. Controleer je internet en probeer het nog eens.', true);
    wie = uit; haal(); plek('replace', verstuurd ? -2 : -1); toon(verstuurd ? -2 : -1);
  };
  window.portaalStand = () => ({ A, beelden, stap });
  start();
})();
