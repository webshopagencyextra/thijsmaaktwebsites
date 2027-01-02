// Persoonlijke link naar het portaal. De aanvraag zit versleuteld in de link zelf, dus er is geen database nodig.
// Het geheim komt uit PORTAAL_GEHEIM, of anders uit RESEND_API_KEY. Verandert dat geheim, dan werken eerder verstuurde links niet meer.
const { hkdfSync, randomBytes, createCipheriv, createDecipheriv } = require('crypto');
const SITE = 'https://thijsmaaktwebsites.nl';
/* zelfde antwoorden als VRAGEN in assets/gratisconcept.js. In de link staat alleen het nummer, dus voeg nieuwe achteraan toe */
const HERKEN = ['Te weinig aanvragen via mijn site', 'Mijn site is verouderd', 'Ik word slecht gevonden', 'Mijn site past niet meer bij mijn bedrijf', 'Ik heb nog geen website', 'Aanpassen is gedoe'];
const DOEL = ['Meer aanvragen', 'Meer verkopen', 'Betere klanten', 'Professioneler overkomen', 'Nieuw personeel', 'Minder losse vragen'];
const FASE = ['Ik oriënteer me nog', 'Ik vergelijk bureaus', 'Ik wil binnen 3 maanden online', 'Ik wil zo snel mogelijk starten'];
const sleutel = () => { const g = process.env.PORTAAL_GEHEIM || process.env.RESEND_API_KEY; if (!g) throw new Error('geheim ontbreekt'); return Buffer.from(hkdfSync('sha256', g, '', 'portaal-v1', 32)); };

const maakCode = a => {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', sleutel(), iv);
  const plat = JSON.stringify([a.naam, a.bedrijf, a.email, a.telefoon, a.website || '', (a.herken || []).map(x => HERKEN.indexOf(x)), (a.doel || []).map(x => DOEL.indexOf(x)), FASE.indexOf(a.fase), a.budget || '', Math.floor((a.datum ? new Date(a.datum) : new Date()).getTime() / 1000)]);
  const data = Buffer.concat([c.update(plat, 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString('base64url');
};
/* op een testversie van Vercel blijft de link binnen die testversie */
const maakLink = (a, gast = '') => `${/^[\w-]+\.vercel\.app$/.test(gast) ? 'https://' + gast : SITE}/portaal#${maakCode(a)}`;
/* geeft { naam, bedrijf, email, telefoon, website, herken, doel, fase, budget, datum }, of null als de code niet klopt */
const leesCode = code => {
  try {
    const b = Buffer.from(String(code).slice(0, 4000), 'base64url'); if (b.length < 30) return null;
    const d = createDecipheriv('aes-256-gcm', sleutel(), b.subarray(0, 12), { authTagLength: 16 }); d.setAuthTag(b.subarray(12, 28));
    const [naam, bedrijf, email, telefoon, website, h, o, f, budget, t] = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
    return { naam, bedrijf, email, telefoon, website, herken: h.map(i => HERKEN[i]).filter(Boolean), doel: o.map(i => DOEL[i]).filter(Boolean), fase: FASE[f] || '', budget, datum: new Date(t * 1000).toISOString() };
  } catch (e) { return null; }
};
module.exports = { HERKEN, DOEL, FASE, maakCode, maakLink, leesCode };
