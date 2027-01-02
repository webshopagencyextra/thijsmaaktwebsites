/* /gratisconcept: vijf vragen op dezelfde pagina als /bio. De achtergrond blijft doorlopen, zie ook gratisconcept.css.
   De aanvraag wordt nog NERGENS heen gestuurd: dat komt in verstuur() */
(() => {
  const html = document.documentElement, main = document.querySelector('main'), knop = document.querySelector('.hoofd');
  const svg = (d, k = 'ic') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${d.split('|').map(p => `<path d="${p}"/>`).join('')}</svg>`;
  const PIJL = 'M4 12h16|M14 6l6 6-6 6', VINK = 'M5 12.500 10 17.500 19.500 7.500', TERUG = 'M20 12H4|M10 6l-6 6 6 6';

  const VRAGEN = [
    { id: 'herken', vraag: 'Wat herken je het meest?', meer: [
      ['Te weinig aanvragen via mijn site', 'M3 13l3-8h12l3 8v6H3z|M3 13h5.500l1.500 2.500h4l1.500-2.500H21'],
      ['Mijn site is verouderd', 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z|M12 7.500V12l3 2'],
      ['Ik word slecht gevonden', 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z|M15.300 15.300 20.500 20.500'],
      ['Mijn site past niet meer bij mijn bedrijf', 'M4 4h9v9H4z|M15.500 10a5.300 5.300 0 1 1-5.500 5.500'],
      ['Ik heb nog geen website', 'M3.500 5h17v14h-17z|M3.500 9h17|M12 11.500v5|M9.500 14h5'],
      ['Aanpassen is gedoe', 'M4 20l1-4.500L16.500 4 20 7.500 8.500 19z|M14 6.500 17.500 10']] },
    { id: 'doel', vraag: 'Wat moet je nieuwe website opleveren?', meer: [
      ['Meer aanvragen', 'M3.500 5.500h17v13h-17z|M4 6.500l8 6.500 8-6.500'],
      ['Meer verkopen', 'M5 8h14l1 12H4z|M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500'],
      ['Betere klanten', 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z'],
      ['Professioneler overkomen', 'M3.500 8h17v11.500h-17z|M8.500 8V4.500h7V8|M3.500 13h17'],
      ['Nieuw personeel', 'M10 4a3.700 3.700 0 1 0 0 7.400A3.700 3.700 0 0 0 10 4z|M3.500 20a6.500 6.500 0 0 1 13 0|M18.500 8v6|M15.500 11h6'],
      ['Minder losse vragen', 'M4 5h16v11.500h-8.500L7 20.500v-4H4z|M9 10.800l2 2 4-4']] },
    { id: 'fase', vraag: 'Hoe ver ben je?', een: ['Ik oriënteer me nog', 'Ik vergelijk bureaus', 'Ik wil binnen 3 maanden online', 'Ik wil zo snel mogelijk starten'] },
    { id: 'beslist', vraag: 'Wie beslist over de website?', een: ['Ik', 'Samen met iemand anders', 'Iemand anders'] },
    { id: 'budget', vraag: 'Welk budget heb je in gedachten?', soorten: {
      'In één keer': ['Onder € 1.500', '€ 1.500 tot € 3.000', '€ 3.000 tot € 5.000', 'Meer dan € 5.000', 'Ik wil eerst advies'],
      'Per maand': ['Onder € 75', '€ 75 tot € 150', '€ 150 tot € 250', 'Meer dan € 250', 'Ik wil eerst advies'] } }
  ];
  const VELDEN = [
    ['naam', 'Naam', 'text', 'name', 'Vul je naam in'], ['bedrijf', 'Bedrijfsnaam', 'text', 'organization', 'Vul je bedrijfsnaam in'],
    ['email', 'E-mail', 'email', 'email', 'Vul een geldig e-mailadres in'], ['telefoon', 'Telefoon', 'tel', 'tel', 'Vul een geldig telefoonnummer in'],
    ['website', 'Huidige website', 'text', 'url', '']
  ];
  const PLAN = [['Nu', 'Je krijgt een bevestiging in je mail.'], ['Binnen 1 werkdag', 'We bekijken je aanvraag en nemen contact op.'], ['Binnen een week', 'Je krijgt drie concepten in je mail.'], ['Daarna', 'Jij kiest. Je zit nergens aan vast.']];
  const MAILS = [[/@(gmail|googlemail)\./, 'https://mail.google.com/'], [/@(outlook|hotmail|live|msn)\./, 'https://outlook.live.com/mail/'], [/@(icloud|me|mac)\.com$/, 'https://www.icloud.com/mail'], [/@yahoo\./, 'https://mail.yahoo.com/'], [/@ziggo\.nl$/, 'https://webmail.ziggo.nl/'], [/@(kpnmail|planet|hetnet|kpnplanet)\.nl$/, 'https://webmail.kpnmail.nl/']];
  const AANTAL = VRAGEN.length, GEGEVENS = AANTAL + 1, KLAAR = AANTAL + 2;

  const keuze = (v, t, i) => `<button type="button" data-een="${v.id}" value="${t}" aria-pressed="false"><span>${t}</span>${svg(PIJL, 'pijl')}</button>`;
  const kop = tekst => `<div class="tel"><button type="button" class="terug">${svg(TERUG, '')}Terug</button><span>${tekst}</span></div>`;
  const vraag = (v, i) => `<section data-stap="${i + 1}"><div class="in">${kop(`Vraag ${i + 1} van ${AANTAL}`)}<h2 tabindex="-1">${v.vraag}</h2>${
    v.meer ? `<p class="uitleg">Je kunt er meer kiezen.</p><div class="keus" role="group" aria-label="${v.vraag}">${v.meer.map(([t, d]) => `<label>${svg(d)}<span>${t}</span><input type="checkbox" name="${v.id}" value="${t}"><i class="vink">${svg(VINK, '')}</i></label>`).join('')}</div><button type="button" class="door volgende" disabled>Volgende${svg(PIJL, '')}</button>`
    : v.een ? `<div class="keus">${v.een.map(t => keuze(v, t)).join('')}</div>`
    : `<div class="wissel">${Object.keys(v.soorten).map((s, n) => `<button type="button" data-soort="${s}" aria-pressed="${!n}">${s}</button>`).join('')}</div>${Object.entries(v.soorten).map(([s, l], n) => `<div class="keus" data-lijst="${s}"${n ? ' hidden style="display:none"' : ''}>${l.map(t => keuze(v, t)).join('')}</div>`).join('')}`
  }</div></section>`;

  document.body.insertAdjacentHTML('beforeend', `<div id="gc" role="region" aria-label="Gratis websiteconcept aanvragen">
  <a class="thuis" href="/bio" aria-label="Thijs maakt websites, terug naar alle links"></a>
  <div class="veld"><form class="vlak" novalidate><div class="baan" role="progressbar" aria-label="Voortgang" aria-valuemin="0" aria-valuemax="${GEGEVENS}"><i></i></div>
    <section data-stap="0" class="start"><img class="foto" src="/assets/gc-tafel.webp" width="1400" height="788" alt="Thijs en zijn collega aan het werk aan tafel"><div class="in"><h2 tabindex="-1">Kom je in aanmerking voor een gratis websiteconcept?</h2><p class="uitleg">Vijf korte vragen.</p><button type="button" class="door volgende">Ja, ik wil een gratis websiteconcept${svg(PIJL, '')}</button></div></section>
    ${VRAGEN.map(vraag).join('')}
    <section data-stap="${GEGEVENS}"><div class="in">${kop('Laatste stap')}<h2 tabindex="-1">Waar mogen we je concept naartoe sturen?</h2><div class="invoer">${VELDEN.map(([id, t, soort, vul, fout]) => `<div${id === 'website' ? ' class="heel"' : ''}><label for="gc-${id}">${t}${fout ? '' : ' <em>(optioneel)</em>'}</label><input id="gc-${id}" name="${id}" type="${soort}" autocomplete="${vul}"${id === 'website' ? ' inputmode="url" autocapitalize="none" placeholder="jouwbedrijf.nl"' : ''}${fout ? ` required aria-describedby="gc-${id}-f"` : ''}>${fout ? `<div class="fout" id="gc-${id}-f">${fout}</div>` : ''}</div>`).join('')}</div><button class="door">Verstuur mijn aanvraag${svg(PIJL, '')}</button><p class="klein">Lees in ons <a href="/privacybeleid" target="_blank" rel="noopener">privacybeleid</a> hoe we met je gegevens omgaan.</p></div></section>
    <section data-stap="${KLAAR}" class="klaar"><div class="in"><span class="groen">${svg(VINK, '')}</span><h2 tabindex="-1">Gelukt! Je aanvraag is binnen.</h2><a class="door openmail" target="_blank" rel="noopener">Open mijn mail${svg(PIJL, '')}</a><div class="mailkeus" hidden><a href="https://mail.google.com/" target="_blank" rel="noopener">Gmail</a><a href="https://outlook.office.com/mail/" target="_blank" rel="noopener">Outlook</a></div><ol class="plan">${PLAN.map(([w, t]) => `<li><b>${w}</b><small>${t}</small></li>`).join('')}</ol></div><img class="foto" src="/assets/gc-tafel.webp" width="1400" height="788" loading="lazy" alt="Thijs en zijn collega aan het werk aan tafel"></section>
  </form>
  <aside class="mail" aria-label="Voorbeeld van de mail die je krijgt"><header><img src="/assets/bio-thijs.webp" alt=""><div><b>Thijs</b><small>aan <span class="aan-wie">jou</span></small></div><i>Voorbeeld</i></header><div class="tekst"><h3>Je drie concepten staan klaar</h3><p>Hoi<span class="aanhef"></span>, kijk rustig welke het best bij je past.</p><div class="drieluik">
    <figure><div class="schets"><img src="/assets/bl-nieuw-klein.webp" alt=""></div><figcaption><b>Concept 1</b>Kleurrijk</figcaption></figure>
    <figure><div class="schets donker"><img src="/assets/gc-pui.webp" alt=""><span>Bloemist op de hoek</span></div><figcaption><b>Concept 2</b>Sfeervol</figcaption></figure>
    <figure><div class="schets half"><img src="/assets/gc-bloemist.webp" alt=""><span>Vers<br>geplukt</span></div><figcaption><b>Concept 3</b>Persoonlijk</figcaption></figure>
  </div><p>Groet, Thijs</p></div></aside></div></div>`);

  const gc = document.getElementById('gc'), $ = s => gc.querySelector(s), $$ = s => [...gc.querySelectorAll(s)], veld = $('.veld'), form = $('form');
  const antwoord = { budgetsoort: 'In één keer' };
  let stap = -1, bezig = 0;

  /* ---- van scherm wisselen. -1 is de gewone linkpagina ---- */
  const toon = n => {
    const vorige = stap; stap = n; clearTimeout(bezig); bezig = 0;
    html.classList.toggle('gc', n >= 0); main.inert = n >= 0; gc.inert = n < 0;
    if (n < 0) { if (vorige >= 0) { window.ring?.(-innerHeight * 0.3); knop.focus({ preventScroll: true }); } return; }
    $$('[data-stap]').forEach(s => { s.classList.remove('in-v', 'in-t'); s.classList.toggle('aan', +s.dataset.stap === n); if (+s.dataset.stap === n && vorige >= 0) s.classList.add(n > vorige ? 'in-v' : 'in-t'); });
    veld.classList.toggle('breed', n === 0); veld.classList.toggle('midden', n === KLAAR);
    const baan = $('.baan'); baan.style.opacity = n ? 1 : 0; baan.style.setProperty('--deel', Math.min(n, GEGEVENS) / GEGEVENS); baan.setAttribute('aria-valuenow', Math.min(n, GEGEVENS));
    gc.scrollTop = 0; if (vorige !== n) window.ring?.((n > vorige ? 1 : -1) * innerHeight * (vorige < 0 ? 0.3 : 0.1));   // de websites op de achtergrond schuiven een stukje mee
    $('.aan h2').focus({ preventScroll: true });
  };
  /* de terugknop van de browser gaat een vraag terug. In een los voorbeeld blijft het adres een #naam */
  const los = !/^\/(bio|gratisconcept)(\.html)?\/?$/.test(location.pathname), adres = n => n < 0 ? (los ? '#links' : '/bio') : (los ? '#gratisconcept' : '/gratisconcept');
  const zet = (soort, n, d) => { try { history[soort + 'State']({ s: n, d }, '', adres(n)); } catch (e) {} };
  const naar = n => { zet('push', n, (history.state?.d || 0) + 1); toon(n); };
  const terug = () => { if (!los && history.state?.d > 0 && stap < KLAAR) history.back(); else { const n = stap === KLAAR ? -1 : stap - 1; zet('replace', n, 0); toon(n); } };
  const naarLinks = () => { zet('push', -1, 0); toon(-1); };
  addEventListener('popstate', e => { const n = e.state?.s ?? -1; if (stap === KLAAR && n >= 0) { zet('replace', -1, 0); toon(-1); } else if (n !== stap) toon(n); });   // na het versturen niet terug in het formulier

  knop.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); naar(0); });
  $('.thuis').addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); naarLinks(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && stap === 0) terug(); });

  /* ---- antwoorden ---- */
  gc.addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.matches('.terug')) terug();
    else if (k.matches('.volgende')) naar(stap + 1);
    else if (k.dataset.soort) { antwoord.budgetsoort = k.dataset.soort; $$('[data-soort]').forEach(b => b.setAttribute('aria-pressed', b === k)); $$('[data-lijst]').forEach(l => { const aan = l.dataset.lijst === k.dataset.soort; l.hidden = !aan; l.style.display = aan ? '' : 'none'; }); }
    else if (k.dataset.een && !bezig) { antwoord[k.dataset.een] = k.value; $$(`[data-een="${k.dataset.een}"]`).forEach(b => b.setAttribute('aria-pressed', b === k)); bezig = setTimeout(() => naar(stap + 1), 280); }   // even laten zien wat je koos
  });
  gc.addEventListener('change', e => { if (e.target.type !== 'checkbox') return; const n = e.target.name; antwoord[n] = $$(`[name=${n}]:checked`).map(x => x.value); $('.aan .volgende').disabled = !antwoord[n].length; });

  /* ---- gegevens ---- */
  const goed = i => { const w = i.value.trim(); return i.name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(w) : i.name === 'telefoon' ? /^[\d+() .-]+$/.test(w) && w.replace(/\D/g, '').length >= 9 && w.replace(/\D/g, '').length <= 15 : !i.required || w.length > 1; };
  const keur = i => { const ok = goed(i); i.parentElement.classList.toggle('mis', !ok); i.setAttribute('aria-invalid', !ok); return ok; };
  const invoer = $$('.invoer input');
  invoer.forEach(i => { i.addEventListener('blur', () => i.value && keur(i)); i.addEventListener('input', () => {
    if (i.parentElement.classList.contains('mis')) keur(i);
    if (i.name === 'naam') { const v = i.value.trim().split(' ')[0]; $('.aanhef').textContent = v ? ' ' + v : ''; $('.aan-wie').textContent = v || 'jou'; } }); });
  const verstuur = async gegevens => { /* hier komt straks het versturen, bijvoorbeeld fetch('/api/aanvraag') naar de mail van Thijs */ };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (stap !== GEGEVENS) return;
    const mis = invoer.filter(i => !keur(i)); if (mis.length) return mis[0].focus();
    invoer.forEach(i => { antwoord[i.name] = i.value.trim(); }); await verstuur(antwoord);
    const adresMail = antwoord.email.toLowerCase(), post = MAILS.find(([r]) => r.test(adresMail)), o = $('.openmail');
    if (post) o.href = post[1]; else { o.href = '#'; o.setAttribute('role', 'button'); }
    naar(KLAAR);
  });
  $('.openmail').addEventListener('click', e => { if (e.currentTarget.getAttribute('href') === '#') { e.preventDefault(); $('.mailkeus').hidden = false; } });   // onbekend mailadres: laat kiezen

  const direct = html.classList.contains('gc') || (los && location.hash === '#gratisconcept');
  zet('replace', direct ? 0 : -1, 0); gc.inert = true; if (direct) toon(0);
})();
