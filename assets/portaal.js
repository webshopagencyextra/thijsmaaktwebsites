/* /portaal: iedereen met een persoonlijke link (/portaal#code) vult hier de aanvraag aan.
   De code bevat de aanvraag zelf, versleuteld. api/portaal.js leest hem en mailt de antwoorden naar Thijs.
   Antwoorden blijven tot het versturen alleen in de browser van de bezoeker. Verander je dit bestand, verhoog dan ?v= in portaal.html */
(() => {
  const VB = window.PORTAAL_VOORBEELD, html = document.documentElement, $ = q => document.querySelector(q), links = $('.links');
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.split('|').map(p => `<path d="${p}"/>`).join('')}</svg>`;
  const PIJL = svg('M4 12h16|M14 6l6 6-6 6'), VINK = svg('M5 12.500 10 17.500 19.500 7.500'), TERUG = svg('M20 12H4|M10 6l-6 6 6 6'), FOTO = svg('M3.500 5h17v14h-17z|M3.500 16l5-5 4 4 2.500-2.500 5.500 5|M15.500 8.500a1 1 0 1 0 .1 0z'), LOGO = svg('M12 3.500l7.500 4.300v8.400L12 20.500l-7.500-4.300V7.800z|M12 12l7.500-4.200|M12 12v8.500|M12 12 4.500 7.800'), KRUIS = svg('M6 6l12 12|M18 6 6 18'), PLUS = svg('M12 5v14|M5 12h14');
  const veilig = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const APP = 'https://wa.me/31659143931?text=Hoi%20Thijs%2C%20ik%20heb%20een%20vraag%20over%20mijn%20websiteconcept.';

  /* ---- de vragen. deel = regel op het overzicht, moet = nodig om te versturen ---- */
  const DELEN = ['Je bedrijf', 'Je klanten', 'Waarom jij', 'Je stijl', 'Logo en verhaal', 'Even bellen'];
  /* branche en wat je daar meestal verkoopt. Zo hoeft bijna niemand te typen */
  const BRANCHES = {
    'Bouw en klussen': ['Verbouwingen', 'Badkamers', 'Keukens', 'Schilderwerk', 'Dakwerk', 'Tuin en bestrating', 'Elektra', 'Onderhoud'],
    'Beauty en haar': ['Knippen en kleuren', 'Gezichtsbehandeling', 'Wimpers en wenkbrauwen', 'Nagels', 'Massage', 'Make-up', 'Huidverbetering', 'Producten'],
    'Eten en drinken': ['Lunch', 'Diner', 'Bezorgen en afhalen', 'Catering', 'Brood en gebak', 'Koffie', 'Feesten en groepen', 'Foodtruck'],
    'Winkel of webshop': ['Kleding', 'Wonen', 'Cadeaus', 'Sieraden', 'Elektronica', 'Eten en drinken', 'Sport', 'Tweedehands'],
    'Zorg en coaching': ['Coaching', 'Therapie', 'Fysiotherapie', 'Thuiszorg', 'Voeding', 'Massage', 'Trainingen', 'Groepslessen'],
    'Sport en vrije tijd': ['Personal training', 'Groepslessen', 'Abonnementen', 'Dansles', 'Kinderlessen', 'Workshops', 'Uitjes', 'Verhuur'],
    'Auto en vervoer': ['Onderhoud en APK', 'Auto\'s verkopen', 'Schadeherstel', 'Poetsen', 'Verhuur', 'Transport', 'Koeriersdienst', 'Rijlessen'],
    'Zakelijke diensten': ['Administratie', 'Advies', 'Marketing', 'ICT', 'Juridische hulp', 'Personeel', 'Verzekeringen', 'Trainingen'],
    'Foto en creatief': ['Bruiloften', 'Portretten', 'Bedrijfsfoto\'s', 'Video', 'Grafisch ontwerp', 'Muziek', 'Kunst', 'Workshops'],
    'Wonen en vastgoed': ['Huizen verkopen', 'Verhuur', 'Taxaties', 'Interieuradvies', 'Meubels op maat', 'Vloeren', 'Gordijnen', 'Vakantiehuizen'],
    'Schoonmaak': ['Kantoren', 'Woningen', 'Ramen wassen', 'Na een verbouwing', 'Gevels', 'Tapijt en meubels', 'Zonnepanelen', 'Vve\'s'],
    'Iets anders': ['Diensten aan huis', 'Advies', 'Producten', 'Workshops', 'Verhuur', 'Onderhoud', 'Maatwerk', 'Evenementen'] };
  const KLANTEN = ['Particulieren', 'Bedrijven', 'Gezinnen', 'Jongeren', 'Ouderen', 'Iedereen'], REGIOS = ['Mijn plaats', 'Mijn regio', 'Heel Nederland', 'Ook online'];
  const WAAROM = ['Persoonlijk contact', 'Jarenlange ervaring', 'Snel geregeld', 'Eerlijke prijs', 'Echt vakwerk', 'Goede reviews', 'Alles onder één dak', 'Familiebedrijf', 'Uniek in de buurt', 'Duurzaam'];
  const ACTIES = ['Bellen', 'Appen', 'Offerte aanvragen', 'Afspraak maken', 'Iets kopen', 'Langskomen'];
  const SITES = [['groot', 'Groot en krachtig'], ['warm', 'Warm en persoonlijk'], ['vol', 'Sfeervol, veel foto'], ['strak', 'Strak en licht'], ['luxe', 'Luxe en donker'], ['speels', 'Vrolijk en kleurrijk']];
  const KLEUREN = [['Zwart', '#111214'], ['Blauw', '#1d4fd7'], ['Lichtblauw', '#8cc5f2'], ['Groen', '#1f7a4d'], ['Geel', '#f4c025'], ['Oranje', '#f26a1b'], ['Rood', '#c8281e'], ['Roze', '#eba3b8'], ['Paars', '#6b3fa0'], ['Beige', '#d9c7ab']];
  const VRAGEN = [
    { id: 'branche', deel: 0, moet: 1, een: () => Object.keys(BRANCHES), vraag: () => `Wat voor bedrijf is <b>${veilig(wie.bedrijf)}</b>?` },
    { id: 'diensten', deel: 0, moet: 1, groepen: () => [['diensten', BRANCHES[A.branche] || BRANCHES['Iets anders'], 4]], vraag: () => 'Wat bied je <b>aan</b>?', uitleg: 'Tik aan wat je het liefst verkoopt, maximaal vier.', zelf: ['dienstzelf', 'Staat het er niet bij?'] },
    { id: 'klant', deel: 1, moet: 1, groepen: () => [['klant', KLANTEN, 3], ['regio', REGIOS, 1, 'En waar?']], vraag: () => 'Voor <b>wie</b> werk je?', uitleg: 'Tik aan wat past.' },
    { id: 'actie', deel: 1, moet: 1, een: () => ACTIES, vraag: () => 'Wat moet een bezoeker <b>doen</b>?', uitleg: 'Dit wordt de belangrijkste knop op je website.' },
    { id: 'waarom', deel: 2, moet: 1, groepen: () => [['waarom', WAAROM, 3]], vraag: () => 'Waarom kiezen klanten <b>voor jou</b>?', uitleg: 'Kies er maximaal drie.' },
    { id: 'sites', deel: 3, vraag: () => 'Welke stijl <b>past bij je</b>?', uitleg: 'Kies er één of meer, puur op gevoel.' },
    { id: 'kleuren', deel: 3, vraag: () => 'Welke <b>kleuren</b> horen bij je?', uitleg: 'Kies er maximaal drie.' },
    { id: 'beeld', deel: 4, vraag: () => 'Heb je een <b>logo</b> of <b>foto\'s</b>?', uitleg: 'Met je eigen beeld voelt het concept meteen van jou.' },
    { id: 'verhaal', deel: 4, vraag: () => 'Wat maakt jouw bedrijf <b>bijzonder</b>?', uitleg: 'Eén of twee zinnen is genoeg. Weet je het niet, sla het dan over.' },
    { id: 'telefoon', deel: 5, moet: 1, vraag: () => `Op welk nummer bereiken we je <b>${belDag()}</b> het best?`, uitleg: 'We bellen je nog even om de laatste dingen kort te sluiten. Na dat belletje gaan we aan de slag met je concepten.' }];
  /* we bellen de volgende werkdag. Met een tijdstip erbij: de werkdag na het versturen */
  const belDag = vanaf => {
    const dag = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), d = dag(new Date(vanaf || Date.now())), nu = dag(new Date()); do d.setDate(d.getDate() + 1); while (d.getDay() % 6 === 0);
    const over = Math.round((d - nu) / 864e5); return over < 0 ? 'binnenkort' : over === 0 ? 'vandaag' : over === 1 ? 'morgen' : ['', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag'][d.getDay()];
  };
  const nummerGoed = () => { const n = A.telefoon.replace(/\D/g, '').length; return n >= 10 && n <= 15; };
  const LEEG = () => ({ branche: '', diensten: [], dienstzelf: '', klant: [], regio: [], plaats: '', actie: '', waarom: [], sites: [], kleuren: [], kleurkeus: '', verhaal: '', telefoon: '', gezien: [] });
  const MAXFOTO = 5, MAXTOTAAL = 2.9e6;   // samen onder de grens van 4,5 MB per verzoek bij Vercel
  let wie = {}, code = '', A = LEEG(), beelden = [], stap = -1, door = 0, verstuurd = false, bezig = false, sleutel = '';

  /* ---- bewaren op dit apparaat ---- */
  const kort = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const bewaar = () => { if (VB) return; try { localStorage.setItem(sleutel, JSON.stringify({ A, verstuurd })); } catch (e) {} };
  const bewaarBeeld = () => { if (VB) return; try { localStorage.setItem(sleutel + 'b', JSON.stringify(beelden)); } catch (e) { try { localStorage.removeItem(sleutel + 'b'); } catch (f) {} } };
  const haal = () => { if (VB) return; try { const o = JSON.parse(localStorage.getItem(sleutel)); if (o?.A) { A = { ...LEEG(), ...o.A }; verstuurd = o.verstuurd || false; } beelden = JSON.parse(localStorage.getItem(sleutel + 'b')) || []; } catch (e) {} };

  const aanbod = () => [...A.diensten, A.dienstzelf.trim()].filter(Boolean);
  const heeft = v => ({ branche: !!A.branche, diensten: !!aanbod().length, klant: !!(A.klant.length && A.regio.length), actie: !!A.actie, waarom: !!A.waarom.length, sites: !!A.sites.length, kleuren: !!(A.kleuren.length || A.kleurkeus), beeld: !!beelden.length, verhaal: !!A.verhaal.trim(), telefoon: nummerGoed() && A.gezien.includes('telefoon') })[v.id];
  const af = v => heeft(v) || (!v.moet && A.gezien.includes(v.id));
  const kan = () => VRAGEN.every(v => !v.moet || heeft(v)), alles = () => VRAGEN.every(af);

  const licht = k => { const [r, g, b] = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b > .18 ? '#0b0b0c' : '#fff'; };

  /* ---- schermen ---- */
  const hulp = open => { $('.hulp').classList.toggle('open', open); if (open) $('.hulp').classList.remove('uit'); $('.hulpkaart').inert = !open; $('.hulpknop').setAttribute('aria-expanded', open); $('.hulpknop').setAttribute('aria-label', open ? 'Sluiten' : 'Kom je er niet uit?'); $('.hulpknop span').textContent = open ? 'Sluiten' : 'Kom je er niet uit?'; };
  const menu = open => { html.classList.toggle('menuopen', open); $('.menu').inert = !open; ['main', '.hulp', '.terug'].forEach(q => $(q).inert = open); $('.menuk').setAttribute('aria-expanded', open); $('.menuk span').textContent = open ? 'Sluiten' : 'Menu'; if (open) hulp(false); };
  const zetKader = (vraagt, enkel, gelukt) => { html.classList.toggle('vraagt', vraagt); html.classList.toggle('gelukt', !!gelukt); html.classList.toggle('enkel', !!enkel); $('.terug').hidden = !vraagt; hulp(false); menu(false); $('.tel').textContent = vraagt ? `${stap + 1} van ${VRAGEN.length}` : ''; $('.baan').style.setProperty('--deel', vraagt ? (stap + 1) / VRAGEN.length : 0); };
  const vul = (h, richting = 1) => { links.className = 'links'; links.innerHTML = h; links.offsetWidth; links.classList.add(richting < 0 ? 'achteruit' : 'vooruit'); scrollTo(0, 0); links.querySelector('h1,h2')?.focus({ preventScroll: true }); };
  const voornaam = () => (wie.naam || '').trim().split(/\s+/)[0];

  const overzicht = r => {
    stap = -1; zetKader(false);
    const begonnen = VRAGEN.some(heeft), klaar = kan(), vol = alles();
    const regel = (naam, i) => { const q = VRAGEN.filter(v => v.deel === i), n = q.filter(af).length; return `<li><button type="button" data-deel="${i}" class="${n === q.length ? 'af' : n ? 'half' : ''}"><i>${VINK}</i><b>${naam}</b><small>${n === q.length ? (q.some(heeft) ? 'Aanpassen' : 'Overgeslagen') : n ? `Nog ${q.length - n}` : q.length > 1 ? `${q.length} vragen` : '1 vraag'}</small></button></li>`; };
    vul(`<h1 tabindex="-1">${vol ? 'Alles staat erin. Klaar om te <b>versturen</b>?' : begonnen ? `Ga verder waar je was, <b>${veilig(voornaam())}</b>.` : `Hoi ${veilig(voornaam())}, je bent <b>goedgekeurd</b>.`}</h1>
      <p class="uitleg">${vol ? `Kijk nog even of alles klopt. Daarna bellen we je ${belDag()} en gaan we aan de slag.` : `Vertel ons wat meer over ${veilig(wie.bedrijf)}. Hoe meer we weten, hoe beter je concept.`}</p>
      <ul class="delen">${DELEN.map(regel).join('')}</ul><p class="fout" role="alert"></p>
      <div class="voet">${vol ? '<button type="button" class="door" data-doe="verstuur">' + (verstuurd ? 'Verstuur opnieuw' : 'Verstuur naar Thijs') + PIJL + '</button>' : `<button type="button" class="door" data-doe="verder">${begonnen ? 'Verder invullen' : 'Begin met invullen'}${PIJL}</button>${klaar ? '<button type="button" class="stil" data-doe="verstuur">Nu al versturen</button>' : ''}`}</div>
      <p class="klein">${begonnen ? 'Je antwoorden blijven op dit apparaat staan, ook als je straks verdergaat.' : 'Tien vragen, bijna alles is aantikken. Ongeveer twee minuten.'}</p>${VB && !begonnen ? '<button type="button" class="stil" data-doe="voorbeeld">Vul voorbeeldantwoorden in</button>' : ''}`, r);
  };

  const miniaturen = () => beelden.map((b, i) => `<li class="${b.soort === 'logo' ? 'l' : ''}">${b.url ? `<img src="${veilig(b.url)}" alt="${veilig(b.naam)}">` : `<span>${veilig(b.naam.split('.').pop().toUpperCase())}</span>`}<button type="button" data-weg="${i}" aria-label="${veilig(b.naam)} verwijderen">${KRUIS}</button></li>`).join('');
  const inhoud = v => {
    if (v.een) return `<div class="keus${v.id === 'branche' ? ' veel' : ''}">${v.een().map(a => `<button type="button" data-een="${v.id}" value="${veilig(a)}" aria-pressed="${A[v.id] === a}">${a}</button>`).join('')}</div>`;
    if (v.groepen) return v.groepen().map(([id, opties, max, kop]) => `${kop ? `<p class="tussen">${kop}</p>` : ''}<div class="tik" role="group">${opties.map(o => `<button type="button" data-tik="${id}" data-max="${max}" value="${veilig(o)}" aria-pressed="${A[id].includes(o)}">${o}</button>`).join('')}</div>`).join('')
      + (v.zelf ? `<label class="veld zelf"><input id="${v.zelf[0]}" name="${v.zelf[0]}" maxlength="80" autocomplete="off" aria-label="Zelf invullen" placeholder="${v.zelf[1]}" value="${veilig(A[v.zelf[0]])}"></label>` : '')
      + (v.id === 'klant' ? `<label class="veld zelf plaats"${plaatsNodig() ? '' : ' hidden'}><input id="plaats" name="plaats" maxlength="60" autocomplete="address-level2" aria-label="Plaatsnaam" placeholder="Welke plaats? Mag je overslaan" value="${veilig(A.plaats)}"></label>` : '');
    if (v.id === 'verhaal') return `<label class="veld"><textarea id="verhaal" name="verhaal" maxlength="900" aria-label="Je verhaal" placeholder="Bijvoorbeeld: al dertig jaar doen we alles zelf">${veilig(A.verhaal)}</textarea></label>`;
    if (v.id === 'telefoon') return `<label class="veld nummer"><input id="telefoon" name="telefoon" type="tel" inputmode="tel" maxlength="24" autocomplete="tel" aria-label="Telefoonnummer" placeholder="06 12 34 56 78" value="${veilig(A.telefoon)}"></label>`;
    if (v.id === 'sites') return `<div class="keus plaat">${SITES.map(([s, n]) => `<button type="button" data-site="${s}" aria-pressed="${A.sites.includes(s)}"><img src="/assets/portaal/stijl-${s}.webp" alt="">${n}</button>`).join('')}</div>`;
    if (v.id === 'kleuren') { const eigen = A.kleuren.filter(k => !KLEUREN.some(x => x[1] === k)); return `<div class="verf">${[...KLEUREN, ...eigen.map(k => ['Eigen kleur ' + k, k])].map(([n, k]) => `<button type="button" data-kleur="${veilig(k)}" style="--k:${veilig(k)};--op:${licht(k)}" aria-label="${veilig(n)}" aria-pressed="${A.kleuren.includes(k)}">${VINK}</button>`).join('')}<label title="Eigen kleur">${PLUS}<input id="eigenkleur" type="color" value="#2f6f6a" aria-label="Eigen kleur kiezen"></label></div>
      <div class="pil">${[wie.website && 'Zoals op mijn huidige site', 'Kiezen jullie maar'].filter(Boolean).map(t => `<button type="button" data-kleurkeus="${t}" aria-pressed="${A.kleurkeus === t}">${t}</button>`).join('')}</div>`; }
    return `<div class="laad"><label>${LOGO}<b>Logo</b><small>PNG, SVG, PDF of JPG</small><input id="logo" type="file" data-soort="logo" accept=".png,.jpg,.jpeg,.webp,.svg,.pdf" aria-label="Logo kiezen"></label><label>${FOTO}<b>Foto's</b><small>Maximaal ${MAXFOTO}, van je werk of team</small><input id="fotos" type="file" data-soort="foto" accept="image/*" multiple aria-label="Foto's kiezen"></label></div><ul class="mini">${miniaturen()}</ul><p class="fout" role="alert"></p>`;
  };
  const plaatsNodig = () => /^Mijn/.test(A.regio[0] || '');
  const mag = v => v.id === 'telefoon' ? nummerGoed() : !v.moet || heeft(v);
  const vraag = (n, r) => {
    stap = n; const v = VRAGEN[n]; zetKader(true);
    vul(`<h2 tabindex="-1">${v.vraag()}</h2>${v.uitleg ? `<p class="uitleg">${v.uitleg}</p>` : ''}${inhoud(v)}<div class="voet"${v.een ? ' hidden' : ''}><button type="button" class="door" data-doe="volgende"${mag(v) ? '' : ' disabled'}>${doorTekst(v)}${PIJL}</button></div>`, r);
  };
  const doorTekst = v => !v.moet && !heeft(v) ? 'Overslaan' : stap === VRAGEN.length - 1 ? 'Naar het overzicht' : 'Volgende';
  const ververs = () => { const v = VRAGEN[stap], d = $('.voet .door'); if (!v) return; d.disabled = !mag(v); d.firstChild.data = doorTekst(v); bewaar(); };

  /* ---- laatste scherm: wat er nu gebeurt. Op de computer klapt bij het scrollen steeds een stap open ---- */
  const klaar = r => {
    stap = -2; zetKader(false, false, true); const dag = belDag(verstuurd), bel = dag === 'binnenkort' ? 'We bellen je' : 'We bellen je ' + dag;
    const ok = `<i class="ok">${VINK}</i>`, stijl = A.sites.map(s => SITES.find(x => x[0] === s)?.[1]).filter(Boolean), fotos = beelden.filter(b => b.soort === 'foto').length, logo = beelden.length > fotos;
    const beeld = [logo && 'Je logo', fotos && `${fotos} ${fotos === 1 ? 'foto' : 'foto\'s'}`].filter(Boolean).join(' en ');
    const STAPPEN = [
      ['bellen', bel, 'Waarschijnlijk al de eerstvolgende werkdag. We sluiten de laatste dingen kort en je kunt al je vragen stellen. Pas daarna steken we tijd in je concepten.', 'Ons belletje', [['Wanneer', dag[0].toUpperCase() + dag.slice(1)], ['Nummer', veilig(A.telefoon)], ['Waarover', 'Je antwoorden en wensen']], 'Thijs lacht aan zijn bureau'],
      ['maken', 'Wij maken drie concepten', 'Na dat belletje gaan we aan de slag. Je krijgt drie verschillende ontwerpen, gemaakt met alles wat je ons hebt verteld.', 'Dit nemen we mee', [['Stijl', veilig(stijl.length > 1 ? `${stijl[0]} en meer` : stijl[0] || 'Kiezen wij')], ['Kleuren', A.kleuren.length ? `<span class="tint">${A.kleuren.map(k => `<i style="background:${veilig(k)}"></i>`).join('')}</span>` : 'Kiezen wij'], ['Knop', veilig(A.actie)], ['Beeld', beeld || 'Zoeken wij erbij']], 'Twee ontwerpers werken samen op een laptop'],
      ['kiezen', 'Jij kiest', 'Je bekijkt de drie concepten rustig. Spreekt er een je aan, dan bespreken we hoe we verdergaan. Zo niet, dan stopt het daar.', 'Zo zit het', [['Het concept is gratis', ok], ['Je kiest in je eigen tempo', ok], ['Je zit nergens aan vast', ok]], 'Drie websiteconcepten naast elkaar op een groot scherm']];
    vul(`<h1 tabindex="-1">Gelukt, ${veilig(voornaam())}. ${dag === 'binnenkort' ? bel : `We bellen je <b>${dag}</b>`}.</h1><p class="uitleg">${VB ? 'Dit is een voorbeeld, er is niets verstuurd.' : 'Je antwoorden zijn binnen. Dit gebeurt er nu.'}</p>
      <div class="loop"><ol class="stappen">${STAPPEN.map(([id, kop, tekst, rijkop, rijen, alt], i) => `<li class="${i ? '' : 'open'}"><div class="tekst"><div class="kop"><small>0${i + 1}</small><h2>${kop}</h2></div><div class="weg"><p>${tekst}</p><dl><dt>${rijkop}</dt>${rijen.map(([a, b]) => `<dd><span>${a}</span><span>${b}</span></dd>`).join('')}</dl><div class="balkje"><i></i></div></div></div><figure class="weg"><img src="/assets/portaal/stap-${id}.webp" width="1200" height="900" alt="${alt}"></figure></li>`).join('')}</ol></div>
      <div class="voet"><a class="door" href="${APP}" target="_blank" rel="noopener">App Thijs${PIJL}</a><button type="button" class="stil" data-doe="aanpassen">Antwoorden aanpassen</button></div>`, r);
    const kijk = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); kijk.unobserve(e.target); } }), { threshold: .1 });
    document.querySelectorAll('.stappen li').forEach(l => kijk.observe(l)); loop();
  };
  const LOOPT = matchMedia('(min-width:992px) and (min-height:600px)');
  const loop = () => {
    const l = $('.loop'); if (!l || !LOOPT.matches) return; const ruimte = l.offsetHeight - innerHeight; if (ruimte <= 0) return;
    const li = [...l.querySelectorAll('li')], n = li.length, p = Math.min(1, Math.max(0, -l.getBoundingClientRect().top / ruimte)) * n, nu = Math.min(n - 1, Math.floor(p));
    li.forEach((x, i) => { x.classList.toggle('open', i === nu); x.style.setProperty('--vol', i < nu ? 1 : i === nu ? Math.min(1, p - nu) : 0); });
  };
  addEventListener('scroll', loop, { passive: true }); addEventListener('resize', loop);
  const stuk = (kop, tekst, opnieuw) => { zetKader(false, true); vul(`<h1 tabindex="-1">${kop}</h1><p class="uitleg">${tekst}</p><div class="voet">${opnieuw ? `<button type="button" class="door" data-doe="opnieuw">Probeer opnieuw${PIJL}</button>` : `<a class="door" href="${APP}" target="_blank" rel="noopener">App Thijs${PIJL}</a>`}</div><p class="klein">Of mail naar <a href="mailto:thijs@webpakket.io">thijs@webpakket.io</a>.</p>`); };

  /* ---- terugknop van de browser gaat een vraag terug. De code blijft in het adres staan ---- */
  const plek = (soort, n) => { try { history[soort + 'State']({ n }, ''); } catch (e) {} };
  const toon = (n, r) => { clearTimeout(door); scherm(n, r); };
  const scherm = (n, r) => n === -2 ? klaar(r) : n < 0 ? overzicht(r) : vraag(n, r);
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
    verstuurd = Date.now(); bewaar(); plek('replace', -1); ga(-2);
  };

  document.addEventListener('click', e => {
    if (!e.target.closest('.hulp')) hulp(false);
    const s = e.target.closest('.stappen li:not(.open)'); if (s && LOOPT.matches) { const l = $('.loop'), i = [...s.parentNode.children].indexOf(s); scrollTo({ top: l.getBoundingClientRect().top + scrollY + (l.offsetHeight - innerHeight) * (i + .05) / 3, behavior: 'smooth' }); return; }
    const k = e.target.closest('button'); if (!k) return; const d = k.dataset;
    if (k.matches('.menuk')) menu(!html.classList.contains('menuopen'));
    else if (d.menu) { menu(false); if (d.menu === 'contact') hulp(true); else if (wie.bedrijf && stap !== -1 && !verstuurd) ga(-1); }
    else if (k.matches('.hulpknop')) hulp(!$('.hulp').classList.contains('open'));
    else if (k.matches('.terug')) { if (VB) { const n = stap - 1; toon(n, -1); } else if (stap > 0) { plek('replace', stap - 1); toon(stap - 1, -1); } else { plek('replace', -1); toon(-1, -1); } }
    else if (d.deel) { const q = VRAGEN.filter(v => v.deel === +d.deel); ga(VRAGEN.indexOf(q.find(v => !af(v)) || q[0])); }
    else if (d.doe === 'verder') ga(VRAGEN.findIndex(v => !af(v)));
    else if (d.doe === 'volgende') { const v = VRAGEN[stap]; if (!A.gezien.includes(v.id)) A.gezien.push(v.id); bewaar(); ga(stap + 1 < VRAGEN.length ? stap + 1 : -1); }
    else if (d.doe === 'verstuur') verstuur(k);
    else if (d.doe === 'aanpassen') ga(-1);
    else if (d.doe === 'opnieuw') start();
    else if (d.doe === 'voorbeeld') { Object.assign(A, VB.antwoorden); A.gezien = VRAGEN.map(v => v.id); toon(-1); }
    else if (d.een) { if (d.een === 'branche' && A.branche !== k.value) A.diensten = []; A[d.een] = k.value; document.querySelectorAll('[data-een]').forEach(b => b.setAttribute('aria-pressed', b === k)); ververs(); clearTimeout(door); door = setTimeout(() => ga(stap + 1), 380); }   // even laten zien wat je koos
    else if (d.tik) { const l = A[d.tik], max = +d.max; A[d.tik] = l.includes(k.value) ? l.filter(x => x !== k.value) : [...(l.length >= max ? l.slice(1) : l), k.value]; document.querySelectorAll(`[data-tik=${d.tik}]`).forEach(b => b.setAttribute('aria-pressed', A[d.tik].includes(b.value))); if (d.tik === 'regio') $('.plaats').hidden = !plaatsNodig(); ververs(); }
    else if (d.site) { A.sites = A.sites.includes(d.site) ? A.sites.filter(s => s !== d.site) : [...A.sites, d.site]; k.setAttribute('aria-pressed', A.sites.includes(d.site)); ververs(); }
    else if (d.kleur) { if (A.kleuren.includes(d.kleur)) A.kleuren = A.kleuren.filter(c => c !== d.kleur); else A.kleuren = [...A.kleuren.slice(A.kleuren.length > 2 ? 1 : 0), d.kleur]; A.kleurkeus = ''; kleurStand(); }
    else if (d.kleurkeus) { A.kleurkeus = A.kleurkeus === d.kleurkeus ? '' : d.kleurkeus; if (A.kleurkeus) A.kleuren = []; kleurStand(); }
    else if (d.weg) { beelden.splice(+d.weg, 1); bewaarBeeld(); $('.mini').innerHTML = miniaturen(); $('.links .fout').textContent = ''; ververs(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && html.classList.contains('menuopen')) { menu(false); $('.menuk').focus(); } else if (e.key === 'Escape' && $('.hulp').classList.contains('open')) { hulp(false); $('.hulpknop').focus(); } });
  const kleurStand = () => { document.querySelectorAll('[data-kleur]').forEach(b => b.setAttribute('aria-pressed', A.kleuren.includes(b.dataset.kleur))); document.querySelectorAll('[data-kleurkeus]').forEach(b => b.setAttribute('aria-pressed', A.kleurkeus === b.dataset.kleurkeus)); ververs(); };
  links.addEventListener('input', e => {
    const t = e.target; if (t.type === 'file' || t.type === 'color') return;
    A[t.name] = t.value;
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
    if (VB) { wie = VB.aanvraag; A = { ...LEEG(), telefoon: wie.telefoon, ...VB.stand?.A }; beelden = VB.stand?.beelden || []; return toon(VB.stand?.stap ?? -1); }
    code = location.hash.slice(1); if (!code) return stuk('Open je <b>persoonlijke link</b>.', 'De link naar jouw portaal staat in de mail die je van ons kreeg.');
    sleutel = 'portaal-' + kort(code); const uit = await post({ code }, 15000);
    if (!uit.ok) return uit.status === 400 || uit.status === 404 ? stuk('Deze link <b>werkt niet</b>.', 'Misschien is hij niet helemaal meegekomen. Open hem opnieuw vanuit je mail, of app ons even.') : stuk('Even geen <b>verbinding</b>.', 'We konden je gegevens niet ophalen. Controleer je internet en probeer het nog eens.', true);
    wie = uit; haal(); A.telefoon ||= wie.telefoon || ''; plek('replace', verstuurd ? -2 : -1); toon(verstuurd ? -2 : -1);
  };
  setTimeout(() => $('.hulp').classList.remove('uit'), 5000);   // de hulpknop klapt na even vanzelf in
  window.portaalStand = () => ({ A, beelden, stap });
  start();
})();
