// Opslag van de beheerpagina: een besloten bestand in Vercel Blob (store "beheer", Frankfurt), zonder pakketten.
// Productie en testversies hebben elk hun eigen bestand. Elke schrijfactie controleert de versie, zodat twee mensen elkaars werk niet overschrijven.
const { randomBytes } = require('crypto');
const MAP = process.env.VERCEL_ENV === 'production' ? 'echt' : 'test', BESTAND = `${MAP}/leads.json`;
const sleutel = () => { const t = process.env.BLOB_READ_WRITE_TOKEN; if (!t) throw new Error('BLOB_READ_WRITE_TOKEN ontbreekt'); return { t, winkel: t.split('_')[3] }; };
const id = () => randomBytes(8).toString('hex');

const lees = async () => {
  const { t, winkel } = sleutel();
  /* cache=0 haalt altijd de nieuwste versie op */
  const r = await fetch(`https://${winkel}.private.blob.vercel-storage.com/${BESTAND}?cache=0`, { headers: { Authorization: `Bearer ${t}`, 'Accept-Encoding': 'identity' }, signal: AbortSignal.timeout(6000) });
  if (r.status === 404) return { data: { leads: [], mensen: [], gezien: [] }, versie: '' };
  if (!r.ok) throw new Error(`opslag lezen ${r.status}`);
  return { data: await r.json(), versie: (r.headers.get('etag') || '').replace(/^W\//, '') };
};
/* geeft false als iemand anders net eerder was */
const schrijf = async (pad, data, versie) => {
  const { t, winkel } = sleutel();
  const r = await fetch(`https://vercel.com/api/blob/?${new URLSearchParams({ pathname: pad })}`, { method: 'PUT', body: JSON.stringify(data), signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${t}`, 'x-vercel-blob-store-id': winkel, 'x-api-version': '13', 'x-vercel-blob-access': 'private', 'x-content-type': 'application/json', 'x-add-random-suffix': '0', 'x-cache-control-max-age': '60', 'x-allow-overwrite': versie === '' ? '0' : '1', ...(versie ? { 'x-if-match': versie } : {}) } });
  if (r.ok) return true;
  const f = await r.json().catch(() => ({})), code = f.error?.code || '', tekst = f.error?.message || '';
  if (r.status === 412 || code === 'precondition_failed' || (versie === '' && /already exists/i.test(tekst))) return false;
  throw new Error(`opslag schrijven ${r.status} ${code}`);
};
/* wijzig past de gegevens aan en geeft het antwoord terug. Geeft het false, dan wordt er niets bewaard. Kan vaker draaien als er tegelijk iets verandert */
const pas = async wijzig => {
  for (let i = 0; i < 7; i++) {
    const { data, versie } = await lees(), uit = wijzig(data); if (uit === false) return false;
    const dag = new Date().toISOString().slice(0, 10), kopie = data.kopie !== dag; data.kopie = dag;
    if (await schrijf(BESTAND, data, versie)) {
      /* een keer per dag een reservekopie, per dag van de maand, dus nooit ouder dan een maand */
      if (kopie) await schrijf(`${MAP}/kopie-${dag.slice(8)}.json`, data).catch(e => console.error('Reservekopie', e.message));
      return uit;
    }
    await new Promise(k => setTimeout(k, 60 + Math.random() * 240 * (i + 1)));
  }
  throw new Error('opslag te druk');
};

/* regels voor de tijdlijn */
const moment = (i, titel, tekst = '', meer = {}) => ({ n: id(), w: new Date().toISOString(), i, titel, tekst, ...meer });
const mailMoment = (mail, bericht, w) => ({ n: id(), w: w || bericht.scheduled_at || new Date().toISOString(), i: 'post', titel: bericht.subject, mail: typeof mail === 'string' ? mail : '', naar: [].concat(bericht.to)[0] });
const nieuweLead = (soort, velden, info, t) => ({ id: id(), soort, naam: '', bedrijf: '', tel: '', mail: '', site: '', ...velden, st: 'Nieuw', wie: '', dag: '', sinds: new Date().toISOString(), info, portaal: [], t });
/* voor formulieren: een storing in de opslag mag een aanvraag nooit tegenhouden. De beheerpagina haalt gemiste aanvragen later uit de mails */
const noteer = async wijzig => { try { await pas(wijzig); } catch (e) { console.error('Niet bewaard in beheer:', e.message); } };

/* op een testversie van Vercel blijft de link binnen die testversie */
const beheerKnop = (lead, gast = '') => ({ tekst: 'Open in beheer', url: `${/^[\w-]+\.vercel\.app$/.test(gast) ? 'https://' + gast : 'https://thijsmaaktwebsites.nl'}/beheer#${lead.id}` });

module.exports = { beheerKnop, lees, pas, noteer, moment, mailMoment, nieuweLead };
