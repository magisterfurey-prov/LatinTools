// Adjective Agreement (Grammar Exercises): the questions and the marking, with no page in it, so the rules can be
// tested on their own. A question is one noun in one case and number ("mīlitibus"). The student types the form of
// the adjective they picked that agrees with it in gender, number and case ("bonīs").
//
// Only the book being used is drawn on: the adjectives to pick from and the nouns that come up are that book's own
// vocabulary (the grammar charts, by contrast, give Level 2 both books' words).
import { declineNoun, nounCategory, declineAdjective, adjectiveCategory, declinePronoun } from './morphology.js';
import { normalizeLatin } from './util.js';

export const CASES = ['nom', 'gen', 'dat', 'acc', 'abl'];
const CASE_NAMES = { nom: 'nominative', gen: 'genitive', dat: 'dative', acc: 'accusative', abl: 'ablative' };
const NUMBER_NAMES = { sg: 'singular', pl: 'plural' };
const GENDER_NAMES = { M: 'masculine', F: 'feminine', N: 'neuter' };
const GENDERS = ['M', 'F', 'N'];
const NUMBERS = ['sg', 'pl'];

// A form (a string) or a list of accepted forms, as a list of strings.
const flat = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x);

// The headword as the vocabulary gives it ("bonus" for "bonus, bona, bonum", "quī" for "quī, quae, quod?").
export function headwordOf(entry) {
  return entry.latin.split(',')[0].trim().replace(/[?!]$/, '');
}

// ---------- The adjectives ----------

function emptyForms() {
  return { M: { sg: {}, pl: {} }, F: { sg: {}, pl: {} }, N: { sg: {}, pl: {} } };
}

// dīves, pauper, vetus and immemor: 3rd declension adjectives with one nominative for all three genders and a
// consonant stem (abl. sg. -e, gen. pl. -um, neuter nom./acc. pl. -a). The chart engine leaves them out, because it
// declines every 3rd declension adjective as an i-stem, but any adjective in the vocabulary can be picked here.
function consonantStem(entry) {
  const [nom, gen] = entry.latin.split(',').map(s => s.trim());
  const stem = gen.slice(0, -2);
  const forms = emptyForms();
  forms.M.sg = forms.F.sg = { nom, gen: stem + 'is', dat: stem + 'ī', acc: stem + 'em', abl: stem + 'e' };
  forms.N.sg = { nom, gen: stem + 'is', dat: stem + 'ī', acc: nom, abl: stem + 'e' };
  forms.M.pl = forms.F.pl = { nom: stem + 'ēs', gen: stem + 'um', dat: stem + 'ibus', acc: stem + 'ēs', abl: stem + 'ibus' };
  forms.N.pl = { nom: stem + 'a', gen: stem + 'um', dat: stem + 'ibus', acc: stem + 'a', abl: stem + 'ibus' };
  return { forms, numbers: NUMBERS };
}

// paucī, paucae, pauca: "few" has only a plural, declined like bonus.
function paucus() {
  const { forms } = declineAdjective({ pos: 'Adjective', latin: 'paucus, pauca, paucum', declension: '1st' });
  for (const g of GENDERS) forms[g].sg = {};
  return { forms, numbers: ['pl'] };
}

// plūrēs, plūra: "more" (the plural of the comparative of multus) has only a plural.
function plures() {
  const forms = emptyForms();
  forms.M.pl = forms.F.pl = { nom: 'plūrēs', gen: 'plūrium', dat: 'plūribus', acc: 'plūrēs', abl: 'plūribus' };
  forms.N.pl = { nom: 'plūra', gen: 'plūrium', dat: 'plūribus', acc: 'plūra', abl: 'plūribus' };
  return { forms, numbers: ['pl'] };
}

// quī, quae, quod?: the interrogative adjective is declined like the relative pronoun.
function interrogativeQui(entry) {
  const d = declinePronoun(entry);
  return d ? { forms: d.forms, numbers: NUMBERS } : null;
}

// The adjectives the chart engine does not decline, by headword.
const LEFT_OUT = {
  'dīves': consonantStem, 'pauper': consonantStem, 'vetus': consonantStem, 'immemor': consonantStem,
  'paucī': paucus, 'plūrēs': plures, 'quī': interrogativeQui,
};

// An adjective's whole paradigm: { forms: { M|F|N: { sg|pl: { case: form or [forms] } } }, numbers: the numbers it
// has }, or null for an adjective that can't be declined.
export function adjectiveParadigm(entry) {
  if (entry.pos !== 'Adjective') return null;
  if (adjectiveCategory(entry)) {
    const d = declineAdjective(entry);
    return d ? { forms: d.forms, numbers: NUMBERS } : null;
  }
  const make = LEFT_OUT[headwordOf(entry)];
  return make ? make(entry) : null;
}

// Every adjective of a book's vocabulary that can be declined, each headword once, in vocabulary order. `chapters` (a
// Set of chapter numbers, or null for every chapter) limits them to the adjectives the vocabulary lists in those chapters.
export function adjectivesOf(vocab, chapters = null) {
  const seen = new Set();
  return vocab
    .filter(v => v.pos === 'Adjective' && (!chapters || chapters.has(v.chapter)) && !seen.has(v.latin) && seen.add(v.latin))
    .map(entry => ({ entry, ...adjectiveParadigm(entry) }))
    .filter(a => a.forms);
}

// The chapters that have an adjective, in order (some chapters, such as Level 1's first three, have none).
export function adjectiveChapters(vocab) {
  return [...new Set(vocab.filter(v => v.pos === 'Adjective' && adjectiveParadigm(v)).map(v => v.chapter))].sort((a, b) => a - b);
}

// ---------- The nouns ----------

// A noun the charts can decline (plural-only and irregular nouns are left out, as they are there).
const usableNoun = v => v.pos === 'Noun' && nounCategory(v) && declineNoun(v);

// The nouns a question can be built from, each once. `chapters` (a Set of chapter numbers, or null for every chapter)
// limits them to the nouns the vocabulary lists in those chapters.
export function nounPool(vocab, chapters = null) {
  const seen = new Set();
  return vocab.filter(v => {
    if (!usableNoun(v) || (chapters && !chapters.has(v.chapter))) return false;
    const key = `${v.latin}|${v.genitive}`;
    return !seen.has(key) && seen.add(key);
  });
}

// The chapters that have a noun to ask about, in order: the chapter chips the exercise offers.
export function nounChapters(vocab) {
  return [...new Set(vocab.filter(usableNoun).map(v => v.chapter))].sort((a, b) => a - b);
}

// ["M"], ["F"], ["N"], or both of ["M", "F"] for a noun the vocabulary gives as "m./f.".
export function gendersOf(noun) {
  return [...String(noun.gender || '').matchAll(/\b([mfn])\b/g)].map(m => m[1].toUpperCase());
}

// ---------- Questions ----------

// One noun in one case and number: { noun, forms (its whole paradigm), case, num, form }. The adjective only decides
// which numbers can come up (paucī and plūrēs have no singular). `avoid` is the question just asked, so the same
// word does not come twice in a row.
export function makeQuestion(pool, adj, random = Math.random, avoid = null) {
  let question = null;
  for (let tries = 0; tries < 20; tries++) {
    const noun = pool[Math.floor(random() * pool.length)];
    const forms = declineNoun(noun);
    const num = adj.numbers[Math.floor(random() * adj.numbers.length)];
    const c = CASES[Math.floor(random() * CASES.length)];
    question = { noun, forms, case: c, num, form: forms[num][c] };
    if (!avoid || avoid.form !== question.form) break;
  }
  return question;
}

// One round of the challenge: an adjective chosen at random from the book's adjectives (never the one the last round
// had, so every round has a new one), and a noun from the pool in a form that adjective has. `previous` is the last
// round, { adj, question }, or null for the first.
export function makeChallenge(pool, adjectives, random = Math.random, previous = null) {
  const others = previous ? adjectives.filter(a => a !== previous.adj) : adjectives;
  const choices = others.length ? others : adjectives;
  const adj = choices[Math.floor(random() * choices.length)];
  return { adj, question: makeQuestion(pool, adj, random, previous ? previous.question : null) };
}

// Every case and number the noun's form can be: puellae is genitive or dative singular, or nominative plural.
export function readingsOf(question) {
  const out = [];
  for (const num of NUMBERS) for (const c of CASES) if (question.forms[num][c] === question.form) out.push({ case: c, num });
  return out;
}

// Does the question have an answer with this adjective? (A noun form that can only be singular has none with paucī.)
export function fits(adj, question) {
  return answersFor(adj, question).size > 0;
}

// The adjective forms that agree with the noun: Map of form -> the genders, cases and numbers it is, for each reading
// of the noun's form (and each gender the noun can have). A form shared by two readings is listed once.
export function answersFor(adj, question) {
  const answers = new Map();
  for (const r of readingsOf(question)) {
    for (const gender of gendersOf(question.noun)) {
      for (const form of flat(adj.forms[gender][r.num][r.case])) {
        if (!answers.has(form)) answers.set(form, []);
        const cells = answers.get(form);
        if (!cells.some(c => c.gender === gender && c.case === r.case && c.num === r.num)) cells.push({ gender, case: r.case, num: r.num });
      }
    }
  }
  return answers;
}

// ---------- Marking ----------

// What marking needs to know about the whole paradigm, worked out once per adjective: every form with the cells it
// fills, and the "twins" (forms that differ from another form only by their macrons: bona, bonā).
function prepare(adj) {
  if (adj.index) return adj;
  const index = new Map();      // exact form -> [{ gender, case, num }]
  for (const gender of GENDERS) for (const num of NUMBERS) for (const c of CASES) {
    for (const form of flat(adj.forms[gender][num][c])) {
      if (!index.has(form)) index.set(form, []);
      index.get(form).push({ gender, case: c, num });
    }
  }
  const byStripped = new Map();  // form without macrons -> the exact forms that have it
  for (const form of index.keys()) {
    const key = normalizeLatin(form);
    if (!byStripped.has(key)) byStripped.set(key, []);
    byStripped.get(key).push(form);
  }
  const twins = new Set();
  for (const forms of byStripped.values()) if (forms.length > 1) forms.forEach(f => twins.add(f));
  adj.index = index;
  adj.byStripped = byStripped;
  adj.twins = twins;
  return adj;
}

const exact = s => s.normalize('NFC').trim().toLowerCase();

// Marks a typed answer. Macrons are optional, except where a macron is the only difference between two forms of the
// adjective (bona, bonā), as in the grammar charts. The result's `status` is
//   'blank'     nothing was typed,
//   'not-form'  what was typed is not a form of this adjective (a slip of the pen: it is not marked wrong),
//   'correct'   it agrees; `form` is the accepted form and `cells` says what it is,
//   'wrong'     it is a form of the adjective but does not agree; `typedCells` says what it is, and `macron` is true when
//               it is the right form without the macron that tells it from its twin.
export function checkAnswer(typed, adj, question) {
  prepare(adj);
  const text = String(typed || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!text) return { status: 'blank' };
  const stripped = normalizeLatin(text);
  const answers = answersFor(adj, question);

  for (const [form, cells] of answers) {
    const same = adj.twins.has(form) ? exact(text) === exact(form) : normalizeLatin(form) === stripped;
    if (same) return { status: 'correct', form, cells, answers };
  }

  const candidates = adj.byStripped.get(stripped);
  if (!candidates) return { status: 'not-form', answers };
  // The form typed: the exact spelling if it is one, otherwise every form that has these letters.
  const typedForms = candidates.filter(f => exact(f) === exact(text));
  const cells = (typedForms.length ? typedForms : candidates).flatMap(f => adj.index.get(f));
  const macron = [...answers.keys()].some(f => normalizeLatin(f) === stripped && adj.twins.has(f));
  return { status: 'wrong', typedCells: cells, macron, answers };
}

// ---------- Words for the feedback ----------

const joinCases = cases => cases.map(c => CASE_NAMES[c]).join('/');

// "dative/ablative plural", or "genitive/dative singular or nominative plural" (the readings of a noun form).
export function describeReadings(readings) {
  const parts = [];
  for (const num of NUMBERS) {
    const cases = CASES.filter(c => readings.some(r => r.num === num && r.case === c));
    if (cases.length) parts.push(`${joinCases(cases)} ${NUMBER_NAMES[num]}`);
  }
  return parts.join(' or ');
}

// "masculine dative/ablative plural", "masculine or neuter genitive plural", or "masculine accusative singular or
// neuter nominative/accusative singular" (what an adjective form is, as a list of { gender, case, num } cells).
export function describeCells(cells) {
  const byReading = new Map();    // "dative/ablative plural" -> the genders that have it
  for (const gender of GENDERS) {
    const mine = cells.filter(c => c.gender === gender);
    if (!mine.length) continue;
    const reading = describeReadings(mine);
    if (!byReading.has(reading)) byReading.set(reading, []);
    byReading.get(reading).push(GENDER_NAMES[gender]);
  }
  return [...byReading].map(([reading, genders]) => `${genders.join(' or ')} ${reading}`).join(' or ');
}

// "masculine", or "masculine or feminine": the gender (or genders) of a noun.
export function describeGenders(noun) {
  return gendersOf(noun).map(g => GENDER_NAMES[g]).join(' or ');
}
