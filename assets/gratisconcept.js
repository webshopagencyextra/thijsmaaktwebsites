/* /gratisconcept: vier vragen en je gegevens op dezelfde pagina als /bio. De achtergrond blijft doorlopen, zie ook gratisconcept.css.
   De aanvraag gaat via api/aanvraag.js naar de mail van Thijs. Verander je dit bestand, verhoog dan ?v= in bio.html */
(() => {
  const html = document.documentElement, main = document.querySelector('main'), knop = document.querySelector('.hoofd');
  const REVIEWS = `<p class="keur"><span><strong>150+</strong> websites gemaakt</span><span><svg class="g" viewBox="0 0 48 48" role="img" aria-label="Google"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg><strong>4,9</strong><svg class="s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z"/></svg>gemiddeld</span></p>`;
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.split('|').map(p => `<path d="${p}"/>`).join('')}</svg>`;
  const PIJL = 'M4 12h16|M14 6l6 6-6 6', VINK = 'M5 12.500 10 17.500 19.500 7.500', TERUG = 'M20 12H4|M10 6l-6 6 6 6';

  /* antwoord, icoon, korte vorm voor het label bovenin */
  const VRAGEN = [
    { id: 'herken', vraag: 'Wat <b>herken</b> je het meest?', meer: [
      ['Te weinig aanvragen via mijn site', 'M3 13l3-8h12l3 8v6H3z|M3 13h5.500l1.500 2.500h4l1.500-2.500H21', 'Weinig aanvragen'],
      ['Mijn site is verouderd', 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z|M12 7.500V12l3 2', 'Verouderde site'],
      ['Ik word slecht gevonden', 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z|M15.300 15.300 20.500 20.500', 'Slecht gevonden'],
      ['Mijn site past niet meer bij mijn bedrijf', 'M4 4h9v9H4z|M15.500 10a5.300 5.300 0 1 1-5.500 5.500', 'Site past niet meer'],
      ['Ik heb nog geen website', 'M3.500 5h17v14h-17z|M3.500 9h17|M12 11.500v5|M9.500 14h5', 'Nog geen website'],
      ['Aanpassen is gedoe', 'M4 20l1-4.500L16.500 4 20 7.500 8.500 19z|M14 6.500 17.500 10', 'Aanpassen is gedoe']] },
    { id: 'doel', vraag: 'Wat moet je nieuwe website <b>opleveren</b>?', meer: [
      ['Meer aanvragen', 'M3.500 5.500h17v13h-17z|M4 6.500l8 6.500 8-6.500'],
      ['Meer verkopen', 'M5 8h14l1 12H4z|M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500'],
      ['Betere klanten', 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z'],
      ['Professioneler overkomen', 'M3.500 8h17v11.500h-17z|M8.500 8V4.500h7V8|M3.500 13h17'],
      ['Nieuw personeel', 'M10 4a3.700 3.700 0 1 0 0 7.400A3.700 3.700 0 0 0 10 4z|M3.500 20a6.500 6.500 0 0 1 13 0|M18.500 8v6|M15.500 11h6'],
      ['Minder losse vragen', 'M4 5h16v11.500h-8.500L7 20.500v-4H4z|M9 10.800l2 2 4-4']] },
    { id: 'fase', vraag: 'Hoe <b>ver</b> ben je?', een: [['Ik oriënteer me nog', 'Oriënteren'], ['Ik vergelijk bureaus', 'Bureaus vergelijken'], ['Ik wil binnen 3 maanden online', 'Binnen 3 maanden'], ['Ik wil zo snel mogelijk starten', 'Zo snel mogelijk']] },
    { id: 'budget', vraag: 'Welk <b>budget</b> heb je in gedachten?', schuif: {
      'In één keer': { van: 500, tot: 5000, stap: 250, begin: 2500, kort: 'in één keer' },
      'Per maand': { van: 50, tot: 250, stap: 25, begin: 125, kort: 'per maand' } } }
  ];
  const ADVIES = 'Ik wil eerst advies';
  const CONCEPTEN = ['dreameezy', 'plons', 'keper', 'awelia'];
  const SITE = 'https://www.webpakket.nl/';
  const DOEN = [   // wat we naast websites doen: naam, uitleg, pagina op webpakket.nl, lijntekening
    ['Webshops', 'Verkopen via je eigen shop, ook als jij slaapt.', 'webdesign', 'M6 8h12l1 12H5z|M9 10V7a3 3 0 0 1 6 0v3'],
    ['Google', 'Gevonden worden als iemand jouw vak zoekt.', 'seo', 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z|M16 16l4.500 4.500'],
    ['Advertenties', 'Nieuwe klanten via Google, Instagram en Facebook.', 'marketing', 'M4 10v4h3l9 4V6l-9 4z|M19 10v4'],
    ['Huisstijl', 'Een logo en stijl die bij je zaak passen.', 'branding', 'M4 20l1-4L16 5l3 3L8 19z|M14 7l3 3'],
    ['Automatisering', 'Mails en opvolging die vanzelf lopen.', 'automatisering', 'M13 3 5 14h6l-1 7 8-11h-6z'],
    ['AI', 'Een chatbot of hulpje dat werk overneemt.', 'ai', 'M12 4l1.800 6.200L20 12l-6.200 1.800L12 20l-1.800-6.200L4 12l6.200-1.800z']];
  const CONTACT = [['Appen', '06 59 14 39 31', 'https://wa.me/31659143931?text=Hoi%20Thijs%2C%20'], ['Bellen', '06 29 15 64 42', 'tel:+31629156442'], ['Mailen', 'thijs@webpakket.io', 'mailto:thijs@webpakket.io']];
  const extern = 'target="_blank" rel="noopener"';
  const PLAN = [['Over een minuut', 'Je krijgt een mail met je portaal.'], ['Daarna', 'Je beantwoordt daar een paar vragen.'], ['Dan', 'We bellen even en maken drie concepten.'], ['Tot slot', 'Jij kiest. Je zit nergens aan vast.']];
  const PRAAT = ['Je krijgt een mail van Thijs.', 'We spreken elkaar even.', 'Past het? Dan maken we je concepten.'];   // eerst een gesprek, zie goedgekeurd() in api/aanvraag.js
  const MAILS = [[/@(gmail|googlemail)\./, 'https://mail.google.com/'], [/@(outlook|hotmail|live|msn)\./, 'https://outlook.live.com/mail/'], [/@(icloud|me|mac)\.com$/, 'https://www.icloud.com/mail'], [/@yahoo\./, 'https://mail.yahoo.com/'], [/@ziggo\.nl$/, 'https://webmail.ziggo.nl/'], [/@(kpnmail|planet|hetnet|kpnplanet)\.nl$/, 'https://webmail.kpnmail.nl/']];
  const AANTAL = VRAGEN.length, GEGEVENS = AANTAL + 1, KLAAR = AANTAL + 2;
  /* de tekening: een website die per antwoord een laag verder is */
  const LAGEN = ['M14 6.500h96.500v65H13.800z|M4 72h117', 'M14 18.500h96.500|M20 12.600h.6|M25.500 12.600h.6|M31 12.600h.6|M44 12.500h42', 'M23 30h33|M23 37.500h26|M23 46h17v8.500H23z', 'M66 28h35.500v32H66z|M66 54l11-12 9 9 6-6 9.500 10|M92.500 35a2.500 2.500 0 1 0 .1 0z'];
  const BIJ = ['', 'Jouw website', 'Het begin staat', 'Het menu zit erin', 'De tekst staat', 'Nog één stap'];

  const vraag = (v, i) => `<section data-stap="${i + 1}"><h2 tabindex="-1">${v.vraag}</h2>${
    v.meer ? `<p class="uitleg">Je kunt er meer kiezen</p><div class="keus meer" role="group" aria-label="Antwoorden">${v.meer.map(([t, d]) => `<label><i class="ic">${svg(d)}${svg(VINK)}</i><span>${t}</span><input type="checkbox" name="${v.id}" value="${t}"></label>`).join('')}</div><button type="button" class="door volgende" disabled>Volgende${svg(PIJL)}</button>`
    : v.een ? `<div class="keus een">${v.een.map(([t]) => `<button type="button" data-een="${v.id}" value="${t}" aria-pressed="false">${t}</button>`).join('')}</div>`
    : `<p class="uitleg">Kies één van de twee</p><div class="wissel" role="radiogroup" aria-label="Hoe wil je betalen?">${Object.keys(v.schuif).map((s, n) => `<button type="button" role="radio" data-soort="${s}" aria-checked="${!n}"><i></i>${s}</button>`).join('<span>of</span>')}</div><p class="bedrag" aria-hidden="true"></p><div class="schuif"><input type="range" aria-label="Budget"><div aria-hidden="true"><span></span><span></span></div></div><button type="button" class="door budgetdoor">Volgende${svg(PIJL)}</button><button type="button" class="stil advies">${ADVIES}</button>`
  }</section>`;
  const veld = (id, plek, soort, vul, label, extra = '') => `<input id="gc-${id}" name="${id}" type="${soort}" autocomplete="${vul}" placeholder="${plek}" aria-label="${label}" aria-describedby="gc-fout" ${extra}>`;

  document.body.insertAdjacentHTML('beforeend', `<div id="gc" role="region" aria-label="Gratis websiteconcept aanvragen">
  <div class="balk"><button type="button" class="terug">${svg(TERUG)}Terug</button><a class="thuis" href="/bio" aria-label="Thijs maakt websites, terug naar alle links"></a><span class="tel"></span><div class="baan" role="progressbar" aria-label="Voortgang" aria-valuemin="0" aria-valuemax="${GEGEVENS}"><i></i></div></div>
  <div class="rol"><form novalidate>
    <div class="bouw"><svg viewBox="0 0 124 78" aria-hidden="true"><g class="stip">${LAGEN.map(l => l.split('|').map(p => `<path d="${p}"/>`).join('')).join('')}</g>${LAGEN.map(l => `<g class="vol">${l.split('|').map(p => `<path pathLength="1" d="${p}"/>`).join('')}</g>`).join('')}</svg><p class="bij"></p><div class="gekozen"></div></div>
    <section data-stap="0" class="start"><h2 tabindex="-1">Kom je in aanmerking voor een <b>gratis websiteconcept</b> voor jouw bedrijf?</h2><p class="uitleg">Vier korte vragen.</p><button type="button" class="door volgende">Ja, ik wil een gratis websiteconcept${svg(PIJL)}</button>${REVIEWS}
      <div class="foto"><div class="laptop"><div><img src="/assets/gc-laptop.webp?v=2" width="1080" height="1080" alt="Iemand in een leren jas houdt een open laptop vast met websiteconcepten op het scherm"><div class="scherm" aria-hidden="true">${CONCEPTEN.map(n => `<img src="/assets/gc-concept-${n}.webp" alt="">`).join('')}</div></div></div></div></section>
    ${VRAGEN.map(vraag).join('')}
    <section data-stap="${GEGEVENS}"><h2 tabindex="-1">Laatste stukje. <b>Wie ben je?</b></h2><p class="zin"><span>Ik ben ${veld('naam', 'je naam', 'text', 'name', 'Je naam', 'required')}</span> <span>van ${veld('bedrijf', 'bedrijfsnaam', 'text', 'organization', 'Bedrijfsnaam', 'required')}</span><br><span>Bel me op ${veld('telefoon', 'telefoon', 'tel', 'tel', 'Telefoonnummer', 'required')}</span> <span>of mail naar ${veld('email', 'e-mail', 'email', 'email', 'E-mailadres', 'required')}</span><br><span>Mijn site is ${veld('website', 'website (optioneel)', 'text', 'url', 'Huidige website, optioneel', 'inputmode="url" autocapitalize="none" spellcheck="false"')}</span></p><p class="fout" id="gc-fout" role="alert"></p><input class="val" name="val" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="door stuur">Verstuur mijn aanvraag${svg(PIJL)}</button><p class="klein">Lees in ons <a href="/privacybeleid" target="_blank" rel="noopener">privacybeleid</a> hoe we met je gegevens omgaan.</p></section>
    <section data-stap="${KLAAR}" class="klaar"><span class="groen">${svg(VINK)}</span><h2 tabindex="-1"><b>Gelukt!</b> Je aanvraag is binnen.</h2><p class="uitleg belofte"></p><a class="door openmail" target="_blank" rel="noopener">Open mijn mail${svg(PIJL)}</a><div class="mailkeus" hidden><a href="https://mail.google.com/" target="_blank" rel="noopener">Gmail</a><a href="https://outlook.office.com/mail/" target="_blank" rel="noopener">Outlook</a></div><div class="samen"><img src="/assets/gc-samen.webp" srcset="/assets/gc-samen-klein.webp 1000w, /assets/gc-samen.webp 1620w" sizes="(max-width:1060px) 100vw, 1020px" width="1620" height="1080" loading="lazy" alt="Drie mensen in gesprek aan tafel, met een laptop en een schetsboek"><div class="melding" role="status"><i class="post">${svg('M3.500 5.500h17v13h-17z|M4 6.500l8 6.500 8-6.500')}</i><div><b>Nieuwe aanvraag</b><span class="wie"></span></div><small>zojuist</small><p><i></i><span></span></p></div><ol class="plan">${PLAN.map(([w, t]) => `<li><b>${w}</b><small>${t}</small></li>`).join('')}</ol></div>
      <div class="kijk"><a href="${SITE}portfolio" ${extern}><b>Portfolio</b>${svg(PIJL)}</a><a href="${SITE}prijzen" ${extern}><b>Prijzen</b>${svg(PIJL)}</a></div>
      <div class="doen"><h3>Wij doen meer dan <b>websites</b></h3><div>${DOEN.map(([n, u, l, d]) => `<a href="${SITE}${l}" ${extern}><i class="ic">${svg(d)}</i><b>${n}</b><small>${u}</small></a>`).join('')}</div></div>
      <div class="bereik"><h3>Liever <b>meteen iemand spreken?</b></h3><div>${CONTACT.map(([n, w, l]) => `<a href="${l}"${l.startsWith('http') ? ' ' + extern : ''}><small>${n}</small><b>${w}</b></a>`).join('')}</div><p>Arnhemseweg 261, Apeldoorn. Alleen op afspraak.</p></div></section>
  </form></div></div>`);

  const gc = document.getElementById('gc'), $ = s => gc.querySelector(s), $$ = s => [...gc.querySelectorAll(s)], form = $('form');
  const antwoord = { budgetsoort: 'In één keer', bedragen: {} };
  let stap = -1, bezig = 0, randWeg = 0, vertrek = 0;

  /* ---- labels bovenin: wat je al koos ---- */
  const kort = (v, i) => {
    const a = antwoord[v.id]; if (!a || !a.length || i + 1 >= stap) return '';
    if (v.meer) { const k = v.meer.find(x => x[0] === a[0]); return (k[2] || k[0]) + (a.length > 1 ? ` +${a.length - 1}` : ''); }
    return v.een ? v.een.find(x => x[0] === a)[1] : a === ADVIES ? 'Eerst advies' : a;
  };
  const labels = vooruit => { const l = VRAGEN.map(kort).filter(Boolean); $('.gekozen').replaceChildren(...l.map((t, i) => { const s = document.createElement('span'); s.textContent = t; if (vooruit && i === l.length - 1) s.className = 'nieuw'; return s; })); };

  /* ---- de laptop op de startpagina: de concepten schuiven over elkaar heen ---- */
  const lagen = $$('.scherm img'), rustig = matchMedia('(prefers-reduced-motion:reduce)'); let laag = 0, hoog = 1, wissel = 0;
  lagen[0].style.zIndex = 1;
  const speel = () => { clearTimeout(wissel); if (stap !== 0 || rustig.matches) return; wissel = setTimeout(() => { laag = (laag + 1) % lagen.length; const l = lagen[laag]; l.style.zIndex = ++hoog; l.classList.remove('in'); l.offsetWidth; l.classList.add('in'); speel(); }, 4500); };

  /* ---- van scherm wisselen. -1 is de gewone linkpagina ---- */
  const toon = n => {
    const vorige = stap; stap = n; clearTimeout(bezig); bezig = 0;
    if (n >= 0 && !html.classList.contains('gc-rand')) { html.classList.add('gc-rand'); getComputedStyle(document.getElementById('ruimte')).opacity; }
    clearTimeout(randWeg); if (n < 0) randWeg = setTimeout(() => html.classList.remove('gc-rand'), 1200);
    html.classList.toggle('gc', n >= 0); main.inert = n >= 0; gc.inert = n < 0;
    if (n < 0) { html.classList.remove('gc-vraag'); speel(); if (vorige >= 0) { window.ring?.(-innerHeight * 0.3); knop.focus({ preventScroll: true }); } return; }
    $$('[data-stap]').forEach(s => { const aan = +s.dataset.stap === n; s.classList.remove('in-v', 'in-t'); s.classList.toggle('aan', aan); if (aan && vorige >= 0 && vorige !== n) s.classList.add(n > vorige ? 'in-v' : 'in-t'); });
    $('.bouw').classList.toggle('weg', n === 0 || n === KLAAR); $('.bij').textContent = BIJ[n] || ''; $('.bij').classList.toggle('leeg', n < 2);
    $$('.vol').forEach((g, i) => g.classList.toggle('er', i < n - 1)); labels(n > vorige);
    $('.tel').textContent = n && n <= AANTAL ? `${n} van ${AANTAL}` : n === GEGEVENS ? 'Bijna klaar' : ''; $('.terug').style.visibility = n === KLAAR ? 'hidden' : '';
    html.classList.toggle('gc-vraag', n > 0 && n < KLAAR);   // tijdens de vragen geen logo, alleen terug
    const baan = $('.baan'), af = Math.max(0, n - 1); baan.style.setProperty('--deel', af / GEGEVENS); baan.setAttribute('aria-valuenow', af);
    $('.rol').scrollTop = 0; if (vorige !== n) window.ring?.((n > vorige ? 1 : -1) * innerHeight * (vorige < 0 ? 0.3 : 0.06));   // de websites aan de zijkanten schuiven een klein stukje mee
    speel(); $('.aan h2').focus({ preventScroll: true }); if (n === GEGEVENS) invoer.forEach(breed);
  };
  /* de terugknop van de browser gaat een vraag terug. In een los voorbeeld blijft het adres een #naam */
  const los = !/^\/(bio|gratisconcept)(\.html)?\/?$/.test(location.pathname), adres = n => n < 0 ? (los ? '#links' : '/bio') : (los ? '#gratisconcept' : '/gratisconcept');
  const zet = (soort, n, d) => { try { history[soort + 'State']({ s: n, d }, '', adres(n)); } catch (e) {} };
  const naar = n => { zet('push', n, (history.state?.d || 0) + 1); toon(n); };
  const terug = () => { if (!los && history.state?.d > 0 && stap < KLAAR) history.back(); else { const n = stap === KLAAR ? -1 : stap - 1; zet('replace', n, 0); toon(n); } };
  const naarLinks = () => { zet('push', -1, 0); toon(-1); };
  addEventListener('popstate', e => { const n = e.state?.s ?? -1; if (stap === KLAAR && n >= 0) { zet('replace', -1, 0); toon(-1); } else if (n !== stap) toon(n); });   // na het versturen niet terug in het formulier

  knop.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (vertrek) return;
    vertrek = setTimeout(() => { naar(0); setTimeout(() => { window.lach?.(false); vertrek = 0; }, 600); }, (w => w === undefined ? 0 : w + (rustig.matches ? 0 : 320))(window.lach?.(true))); });   // eerst een rondje en een brede lach, dan het formulier
  knop.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') window.lach?.(true); });
  knop.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !vertrek) window.lach?.(false); });
  $('.thuis').addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); naarLinks(); });

  /* ---- antwoorden ---- */
  const budget = VRAGEN.find(v => v.schuif), schuif = $('.schuif input'), euro = n => '€ ' + n.toLocaleString('nl-NL');
  const toonBedrag = () => { const b = budget.schuif[antwoord.budgetsoort], n = +schuif.value, t = euro(n) + (n >= b.tot ? '+' : ''); antwoord.bedragen[antwoord.budgetsoort] = n; const klein = document.createElement('small'); klein.textContent = b.kort; $('.bedrag').replaceChildren(t, klein); schuif.style.setProperty('--v', `calc(15px + (100% - 30px)*${(n - b.van) / (b.tot - b.van)})`); schuif.setAttribute('aria-valuetext', `${t} ${b.kort}`); return `${t} ${b.kort}`; };
  const zetSoort = s => { const b = budget.schuif[s]; antwoord.budgetsoort = s; $$('[data-soort]').forEach(k => k.setAttribute('aria-checked', k.dataset.soort === s)); schuif.min = b.van; schuif.max = b.tot; schuif.step = b.stap; schuif.value = antwoord.bedragen[s] ?? b.begin; const [l, r] = $$('.schuif div span'); l.textContent = euro(b.van); r.textContent = euro(b.tot) + '+'; toonBedrag(); };
  schuif.addEventListener('input', toonBedrag); zetSoort(antwoord.budgetsoort);
  gc.addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.matches('.terug')) terug();
    else if (k.matches('.volgende')) naar(stap + 1);
    else if (k.matches('.budgetdoor')) { antwoord.budget = toonBedrag(); naar(stap + 1); }
    else if (k.matches('.advies')) { antwoord.budget = ADVIES; naar(stap + 1); }
    else if (k.dataset.soort) zetSoort(k.dataset.soort);
    else if (k.dataset.een && !bezig) { antwoord[k.dataset.een] = k.value; $$(`[data-een="${k.dataset.een}"]`).forEach(b => b.setAttribute('aria-pressed', b === k)); bezig = setTimeout(() => naar(stap + 1), 280); }   // even laten zien wat je koos
  });
  gc.addEventListener('change', e => { if (e.target.type !== 'checkbox') return; const n = e.target.name; antwoord[n] = $$(`[name=${n}]:checked`).map(x => x.value); $('.aan .volgende').disabled = !antwoord[n].length; });

  /* ---- gegevens: de invulplekken groeien mee met de tekst ---- */
  const invoer = $$('.zin input'), meter = document.createElement('canvas').getContext('2d');
  const breed = i => { const s = getComputedStyle(i); meter.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const t = i.value || i.placeholder; i.style.width = Math.ceil(meter.measureText(t).width * 1.0 + parseFloat(s.fontSize) * 0.55) + 'px'; };
  document.fonts.load('400 30px Koppen').then(() => invoer.forEach(breed)).catch(() => {}); addEventListener('resize', () => invoer.forEach(breed));
  const goed = i => { const w = i.value.trim(), c = w.replace(/\D/g, '').length; return i.name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(w) : i.name === 'telefoon' ? /^[\d+() .-]+$/.test(w) && c >= 9 && c <= 15 : !i.required || w.length > 1; };
  const FOUT = { naam: 'je naam', bedrijf: 'je bedrijfsnaam', telefoon: 'een geldig telefoonnummer', email: 'een geldig e-mailadres' };
  const meld = () => { const m = invoer.filter(i => i.getAttribute('aria-invalid') === 'true').map(i => FOUT[i.name]); $('.fout').textContent = m.length ? 'Vul nog ' + (m.length > 1 ? m.slice(0, -1).join(', ') + ' en ' : '') + m.at(-1) + ' in.' : ''; };
  const keur = i => { const ok = goed(i); i.setAttribute('aria-invalid', !ok); return ok; };
  invoer.forEach(i => { i.addEventListener('blur', () => { if (i.value) { keur(i); meld(); } }); i.addEventListener('input', () => { breed(i); if (i.getAttribute('aria-invalid') === 'true') { keur(i); meld(); } }); });
  /* naar api/aanvraag.js, die mailt Thijs en de aanvrager. Een los voorbeeld verstuurt niets */
  const verstuur = async () => {
    if (los) return { ok: true, bevestigd: true, akkoord: true };
    const { herken, doel, fase, budget, naam, bedrijf, telefoon, email, website } = antwoord;
    try { const r = await fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(20000), body: JSON.stringify({ herken, doel, fase, budget, naam, bedrijf, telefoon, email, website, val: $('.val').value }) }); return r.ok ? await r.json() : { ok: false }; } catch (e) { return { ok: false }; }
  };
  /* de aanvraag komt als melding binnen op de foto en krijgt daar de uitslag van api/aanvraag.js. De mail volgt na een minuut */
  let klokken = [];
  const binnen = ({ bevestigd, akkoord }) => {
    const m = $('.melding'), stand = (soort, tekst) => { m.dataset.stand = soort; $('.melding p span').textContent = tekst; }, stappen = $$('.plan li');
    $('.wie').textContent = antwoord.bedrijf; $('.openmail').hidden = !bevestigd;
    $('.belofte').textContent = !bevestigd ? 'We nemen zo snel mogelijk contact met je op.' : akkoord ? 'Over ongeveer een minuut krijg je een mail met de link naar je persoonlijke portaal.' : 'Over ongeveer een minuut krijg je een mail van Thijs.';
    stappen.forEach((li, i) => { li.lastChild.textContent = !akkoord && PRAAT[i] || PLAN[i][1]; });
    stappen[0].firstChild.textContent = bevestigd ? PLAN[0][0] : 'Zo snel mogelijk'; if (!bevestigd) stappen[0].lastChild.textContent = 'We nemen contact met je op.';
    const eind = () => stand('klaar', akkoord ? 'Goedgekeurd' : 'Binnen bij Thijs');
    klokken.forEach(clearTimeout); m.classList.remove('er');
    if (rustig.matches) { m.classList.add('er'); return eind(); }
    stand('komt', 'Komt binnen'); klokken = [[900, () => m.classList.add('er')], [2700, () => stand('kijkt', 'We beoordelen je aanvraag')], [5200, eind]].map(([t, f]) => setTimeout(f, t));
  };
  let verzendt = false;
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (stap !== GEGEVENS || verzendt) return;
    const mis = invoer.filter(i => !keur(i)); meld(); if (mis.length) return mis[0].focus();
    invoer.forEach(i => { antwoord[i.name] = i.value.trim(); }); 
    const knopje = $('.stuur'); verzendt = knopje.disabled = true; knopje.firstChild.data = 'Even versturen';
    const uit = await verstuur(); verzendt = knopje.disabled = false; knopje.firstChild.data = 'Verstuur mijn aanvraag';
    if (!uit.ok) { $('.fout').innerHTML = 'Versturen lukte niet. Probeer het nog eens of <a href="https://wa.me/31659143931?text=Hoi%20Thijs%2C%20ik%20wil%20graag%20een%20gratis%20websiteconcept." target="_blank" rel="noopener">app Thijs</a>.'; return; }
    binnen(uit);
    const post = MAILS.find(([r]) => r.test(antwoord.email.toLowerCase())), o = $('.openmail');
    if (post) o.href = post[1]; else { o.href = '#'; o.setAttribute('role', 'button'); }
    naar(KLAAR);
  });
  $('.openmail').addEventListener('click', e => { if (e.currentTarget.getAttribute('href') === '#') { e.preventDefault(); $('.mailkeus').hidden = false; } });   // onbekend mailadres: laat kiezen

  const direct = html.classList.contains('gc') || (los && location.hash === '#gratisconcept');
  zet('replace', direct ? 0 : -1, 0); gc.inert = true; if (direct) toon(0);
})();
