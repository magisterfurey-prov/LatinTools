// Every form of every vocabulary word, for the English to Latin exercise: it tells a student "right word, wrong
// ending", and it knows where a macron is the only difference between two forms of a word. Each form also says
// what it is (its tags) and which chapter the word arrives in. Pure functions (no page).
import { normalizeLatin } from './util.js';
import {
  declineNoun, declineAdjective, declinePronoun, conjugateVerb, comparisonOf, declineComparative,
  declineParticiple, gerundOf,
} from './morphology.js';

const CASES = ['nom', 'gen', 'dat', 'acc', 'abl'];
const PERSONS = ['sg1', 'sg2', 'sg3', 'pl1', 'pl2', 'pl3'];

// Level 2's vocabulary ids start "b2".
export const bookOf = entry => (String(entry.id).startsWith('b2') ? 2 : 1);

const headword = entry => entry.latin.split(',')[0].replace(/\s*\(?\+.*$/, '').replace(/\s*\(.*$/, '').replace(/[?!]$/, '').trim();
const partsOf = entry => (entry.principal_parts || '').replace(/\s*\(.*?\)/g, '').split(' + ')[0].split(',').map(s => s.trim());

// Pronouns the chart generator has no table for.
const PERSONAL = {
  ego: { nom: 'ego', gen: 'meī', dat: 'mihi', acc: 'mē', abl: 'mē' },
  tū: { nom: 'tū', gen: 'tuī', dat: 'tibi', acc: 'tē', abl: 'tē' },
  nōs: { nom: 'nōs', gen: ['nostrum', 'nostrī'], dat: 'nōbīs', acc: 'nōs', abl: 'nōbīs' },
  vōs: { nom: 'vōs', gen: ['vestrum', 'vestrī'], dat: 'vōbīs', acc: 'vōs', abl: 'vōbīs' },
  sē: { gen: 'suī', dat: 'sibi', acc: 'sē', abl: 'sē' },
  quis: { nom: ['quis', 'quī'], gen: ['cūius', 'quōrum'], dat: ['cui', 'quibus'], acc: ['quem', 'quid', 'quōs'], abl: ['quō', 'quibus'] },
};
PERSONAL.suī = PERSONAL.sē;
PERSONAL.quid = PERSONAL.quis;
const FIXED_PRONOUNS = ['nihil', 'mēcum', 'tēcum', 'nōbīscum', 'vōbīscum', 'sēcum', 'quōcum'];

// Nouns the chart generator can't decline: plural-only ones and the irregular ones.
function irregularNoun(entry) {
  const head = headword(entry);
  const plural = (nom, gen, dat, acc) => ({ sg: {}, pl: { nom, gen, dat, acc, abl: dat } });
  if (head === 'castra') return plural('castra', 'castrōrum', 'castrīs', 'castra');
  if (head === 'arma') return plural('arma', 'armōrum', 'armīs', 'arma');
  if (head === 'dēliciae') return plural('dēliciae', 'dēliciārum', 'dēliciīs', 'dēliciās');
  if (head === 'tenebrae') return plural('tenebrae', 'tenebrārum', 'tenebrīs', 'tenebrās');
  if (head === 'dīvitiae') return plural('dīvitiae', 'dīvitiārum', 'dīvitiīs', 'dīvitiās');
  if (head === 'vīs') return { sg: { nom: 'vīs', acc: 'vim', abl: 'vī' }, pl: { nom: 'vīrēs', gen: 'vīrium', dat: 'vīribus', acc: 'vīrēs', abl: 'vīribus' } };
  if (head === 'domus') {
    return {
      sg: { nom: 'domus', gen: 'domūs', dat: 'domuī', acc: 'domum', abl: 'domō' },
      pl: { nom: 'domūs', gen: ['domuum', 'domōrum'], dat: 'domibus', acc: ['domōs', 'domūs'], abl: 'domibus' },
    };
  }
  if (head === 'nēmō') return { sg: { nom: 'nēmō', gen: 'nūllīus', dat: 'nēminī', acc: 'nēminem', abl: 'nūllō' }, pl: {} };
  return null;
}

// Forms no table above produces, by headword.
const EXTRA_NOUN_FORMS = {
  domus: [['domī', 'loc', 'sg']],
  Rōma: [['Rōmae', 'loc', 'sg']],
  deus: [['dī', 'nom', 'pl'], ['dīs', 'dat', 'pl'], ['dīs', 'abl', 'pl'], ['deus', 'voc', 'sg']],
  fīlius: [['fīlī', 'voc', 'sg']],
  locus: [['loca', 'nom', 'pl'], ['loca', 'acc', 'pl']],
};

// The regular declension the chart generator gives, plus nouns it leaves out of the charts.
function nounForms(entry) {
  const special = irregularNoun(entry);
  if (special) return special;
  if (!entry.genitive || !entry.declension) return null;
  return declineNoun(entry);
}

// Adjective tables: the four consonant-stem ones decline like a comparative in the oblique cases.
function adjectiveTable(entry) {
  const head = headword(entry);
  const consonant = { dīves: 'dīvit', pauper: 'pauper', vetus: 'veter', immemor: 'immemor' }[head];
  if (consonant) {
    const forms = {};
    for (const g of ['M', 'F', 'N']) {
      const n = g === 'N';
      forms[g] = {
        sg: { nom: head, gen: consonant + 'is', dat: consonant + 'ī', acc: n ? head : consonant + 'em', abl: head === 'immemor' ? consonant + 'ī' : consonant + 'e' },
        pl: {
          nom: consonant + (n ? 'a' : 'ēs'), gen: consonant + 'um', dat: consonant + 'ibus',
          acc: consonant + (n ? 'a' : 'ēs'), abl: consonant + 'ibus',
        },
      };
    }
    return { forms };
  }
  if (head === 'plūrēs') {
    const mf = { nom: 'plūrēs', gen: 'plūrium', dat: 'plūribus', acc: 'plūrēs', abl: 'plūribus' };
    return { forms: { M: { pl: mf, sg: {} }, F: { pl: mf, sg: {} }, N: { pl: { ...mf, nom: 'plūra', acc: 'plūra' }, sg: {} } } };
  }
  if (head === 'duo') {
    return { forms: {
      M: { sg: {}, pl: { nom: 'duo', gen: 'duōrum', dat: 'duōbus', acc: ['duōs', 'duo'], abl: 'duōbus' } },
      F: { sg: {}, pl: { nom: 'duae', gen: 'duārum', dat: 'duābus', acc: 'duās', abl: 'duābus' } },
      N: { sg: {}, pl: { nom: 'duo', gen: 'duōrum', dat: 'duōbus', acc: 'duo', abl: 'duōbus' } },
    } };
  }
  if (head === 'trēs') {
    const mf = { nom: 'trēs', gen: 'trium', dat: 'tribus', acc: 'trēs', abl: 'tribus' };
    return { forms: { M: { pl: mf, sg: {} }, F: { pl: mf, sg: {} }, N: { pl: { ...mf, nom: 'tria', acc: 'tria' }, sg: {} } } };
  }
  if (head === 'paucī') {
    return declineAdjective({ pos: 'Adjective', latin: 'paucus, pauca, paucum', declension: '1st' });
  }
  return declineAdjective(entry);
}

export function buildForms(vocab) {
  const byKey = new Map();   // macron-less spelling -> [{ form, lemma, chapter, book, tag }]
  const chapterOfLemma = new Map();

  function lemmaKey(entry) {
    if (entry.pos === 'Verb') return `v:${partsOf(entry)[0] || headword(entry)}`;
    return `${entry.pos}:${headword(entry)}`;
  }

  function add(entry, forms, tag) {
    const lemma = lemmaKey(entry);
    for (const form of [].concat(forms)) {
      if (!form) continue;
      for (const one of String(form).split('/')) {
        const text = one.normalize('NFC').toLowerCase();
        if (!text) continue;
        if (text.includes(' ')) { text.split(' ').forEach(w => add(entry, w, tag)); continue; }
        const key = normalizeLatin(text);
        if (!byKey.has(key)) byKey.set(key, []);
        byKey.get(key).push({ form: text, lemma, chapter: chapterOfLemma.get(lemma), book: bookOf(entry), tag });
      }
    }
  }

  // A word's chapter is the first one that lists it, Level 1 before Level 2.
  for (const entry of vocab) {
    const lemma = lemmaKey(entry);
    const at = bookOf(entry) * 100 + entry.chapter;
    if (!chapterOfLemma.has(lemma) || at < chapterOfLemma.get(lemma)) chapterOfLemma.set(lemma, at);
  }

  function addAdjective(entry, table, degree = '') {
    for (const g of ['M', 'F', 'N']) {
      for (const n of ['sg', 'pl']) {
        const cells = table.forms[g] && table.forms[g][n];
        if (!cells) continue;
        for (const c of CASES) add(entry, cells[c], `adj.${c}.${n}${degree}`);
        // A participle, or an adjective built like one (absēns), also has an ablative in -e (duce absente).
        if (n === 'sg') for (const abl of [].concat(cells.abl || [])) if (/(ant|ent)ī$/.test(abl)) add(entry, abl.slice(0, -1) + 'e', `adj.abl.sg${degree}`);
        if (n === 'sg' && g === 'M') {
          for (const nom of [].concat(cells.nom || [])) {
            add(entry, /ius$/.test(nom) ? nom.slice(0, -2) + 'ī' : /us$/.test(nom) ? nom.slice(0, -2) + 'e' : nom, `adj.voc.sg${degree}`);
          }
        }
      }
    }
  }

  function addNoun(entry) {
    const forms = nounForms(entry);
    const head = headword(entry);
    if (!forms) { add(entry, head, 'n.nom.sg'); return; }
    for (const n of ['sg', 'pl']) for (const c of CASES) add(entry, forms[n][c], `n.${c}.${n}`);
    const nom = [].concat(forms.sg.nom || [])[0];
    if (nom) add(entry, entry.declension === '2nd' && /us$/.test(nom) ? nom.slice(0, -2) + 'e' : nom, 'n.voc.sg');
    for (const c of [].concat(forms.pl.nom || [])) add(entry, c, 'n.voc.pl');
    for (const [form, c, n] of EXTRA_NOUN_FORMS[head] || []) add(entry, form, `n.${c}.${n}`);
    if (head === 'īnsula' || head === 'oppidum') add(entry, head === 'īnsula' ? 'īnsulae' : 'oppidī', 'n.loc.sg');
  }

  function addPronoun(entry) {
    const head = headword(entry);
    if (PERSONAL[head]) {
      for (const c of CASES) add(entry, PERSONAL[head][c], `pn.${c}`);
      // "cum" written onto the end of the pronoun.
      const withCum = { nōs: 'nōbīscum', vōs: 'vōbīscum', sē: 'sēcum', suī: 'sēcum' }[head];
      if (withCum) add(entry, withCum, 'pn.abl');
      return;
    }
    if (FIXED_PRONOUNS.includes(head)) { add(entry, head, 'pn.any'); return; }
    // quis, quid? and quī, quae, quod? are listed as "quis, quid?" and "quī, quae, quod".
    const table = declinePronoun(entry);
    if (!table) { add(entry, head, 'pn.any'); return; }
    for (const g of ['M', 'F', 'N']) for (const n of ['sg', 'pl']) for (const c of CASES) add(entry, table.forms[g][n][c], `pn.${c}.${n}`);
  }

  function addVerb(entry) {
    const head = headword(entry);
    const [infinitive, perfect, supine] = partsOf(entry);
    if (head === 'coepī') {
      for (const f of 'coepī coepistī coepit coepimus coepistis coepērunt'.split(' ')) add(entry, f, 'v.perf.act.ind');
      for (const f of 'coeperam coeperās coeperat coeperāmus coeperātis coeperant'.split(' ')) add(entry, f, 'v.plup.act.ind');
      add(entry, 'coepisse', 'v.inf.perf');
      return;
    }
    if (head === 'inquit' || head === 'inquam') { add(entry, [head, 'inquit', 'inquiunt'], 'v.pres.act.ind'); return; }
    if (head === 'inquiunt') { add(entry, 'inquiunt', 'v.pres.act.ind'); return; }

    const voices = entry.deponent ? ['act'] : ['act', 'pass'];
    for (const mood of ['ind', 'subj']) {
      for (const tense of ['pres', 'impf', 'fut', 'perf', 'plup', 'futperf']) {
        for (const voice of voices) {
          const forms = conjugateVerb(entry, tense, voice, mood);
          if (!forms) continue;
          PERSONS.forEach(p => add(entry, forms[p], `v.${tense}.${voice}.${mood}`));
        }
      }
    }
    if (infinitive) add(entry, infinitive, 'v.inf.pres.act');

    const conj = entry.conjugation;
    const stem = infinitive ? infinitive.normalize('NFC').slice(0, -3) : '';
    if (entry.deponent) {
      const base = infinitive.replace(/(ārī|ērī|īrī|ī)$/, '');
      const imper = { '1st': ['āre', 'āminī'], '2nd': ['ēre', 'ēminī'], '3rd': ['ere', 'iminī'], '3rd (-iō)': ['ere', 'iminī'], '4th': ['īre', 'īminī'] }[conj];
      if (imper) add(entry, imper.map(e => base + e), 'v.imp');
    } else if (stem && ['1st', '2nd', '3rd', '3rd (-iō)', '4th'].includes(conj)) {
      const imper = { '1st': ['ā', 'āte'], '2nd': ['ē', 'ēte'], '3rd': ['e', 'ite'], '3rd (-iō)': ['e', 'ite'], '4th': ['ī', 'īte'] }[conj];
      add(entry, imper.map(e => stem + e), 'v.imp');
      const passive = { '1st': 'ārī', '2nd': 'ērī', '3rd': 'ī', '3rd (-iō)': 'ī', '4th': 'īrī' }[conj];
      add(entry, stem + passive, 'v.inf.pres.pass');
    }
    const IRREGULAR_IMPERATIVES = {
      sum: ['es', 'este'], absum: ['abes', 'abeste'], eō: ['ī', 'īte'], redeō: ['redī', 'redīte'], ferō: ['fer', 'ferte'],
      referō: ['refer', 'referte'], nōlō: ['nōlī', 'nōlīte'], dīcō: ['dīc', 'dīcite'], dūcō: ['dūc', 'dūcite'], faciō: ['fac', 'facite'],
    };
    if (IRREGULAR_IMPERATIVES[head]) add(entry, IRREGULAR_IMPERATIVES[head], 'v.imp.irregular');
    if (head === 'salūtem dīcō') add(entry, ['salūtem', 'dīcō'], 'v.pres.act.ind');
    if (head === 'valē') add(entry, ['valē', 'valēte'], 'v.imp');
    const IRREGULAR_PASSIVE_INFINITIVES = { ferō: 'ferrī', fīō: 'fierī', faciō: 'fierī' };
    if (IRREGULAR_PASSIVE_INFINITIVES[head]) add(entry, IRREGULAR_PASSIVE_INFINITIVES[head], 'v.inf.pres.pass');

    if (perfect && perfect !== '——' && !entry.deponent && !/ sum$/.test(perfect)) add(entry, perfect.slice(0, -1) + 'isse', 'v.inf.perf');

    // The participles that are declined like adjectives.
    const stems = entry.deponent || / sum$/.test(perfect || '')
      ? [(perfect || '').replace(/us sum$/, '')].filter(Boolean)
      : (supine && supine !== '——' ? supine.split('/').map(s => s.slice(0, -2)) : []);
    for (const s of stems) {
      addAdjective(entry, declineAdjective({ pos: 'Adjective', latin: `${s}us, ${s}a, ${s}um`, declension: '1st' }), '.part.perf');
      addAdjective(entry, declineAdjective({ pos: 'Adjective', latin: `${s}ūrus, ${s}ūra, ${s}ūrum`, declension: '1st' }), '.part.fut');
      add(entry, `${s}um`, 'v.supine');
    }
    if (head === 'sum') addAdjective(entry, declineAdjective({ pos: 'Adjective', latin: 'futūrus, futūra, futūrum', declension: '1st' }), '.part.fut');
    const participle = declineParticiple(entry);
    if (participle) addAdjective(entry, participle, '.part.pres');
    const gerund = gerundOf(entry);
    if (gerund) {
      for (const form of Object.values(gerund)) add(entry, form, 'v.gerund');
      const g = gerund.gen.slice(0, -1);
      addAdjective(entry, declineAdjective({ pos: 'Adjective', latin: `${g}us, ${g}a, ${g}um`, declension: '1st' }), '.gerundive');
    }
  }

  for (const entry of vocab) {
    if (entry.pos === 'Noun') addNoun(entry);
    else if (entry.pos === 'Verb') addVerb(entry);
    else if (entry.pos === 'Pronoun') addPronoun(entry);
    else if (entry.pos === 'Adjective' || entry.pos === 'Numeral') {
      const table = adjectiveTable(entry);
      if (table) addAdjective(entry, table);
      else add(entry, headword(entry), 'adj.nom.sg');
      const compared = comparisonOf(entry);
      if (compared) {
        const [mf, n] = compared.comparative;
        if (typeof mf === 'string') addAdjective(entry, declineComparative(mf, n), '.comp');
        const sup = compared.superlative;
        addAdjective(entry, declineAdjective({ pos: 'Adjective', latin: `${sup}, ${sup.slice(0, -2)}a, ${sup.slice(0, -2)}um`, declension: '1st' }), '.sup');
        if (compared.adverbs) compared.adverbs.forEach((a, i) => add(entry, a, ['adv', 'adv.comp', 'adv.sup'][i]));
      }
    } else {
      // Adverbs, conjunctions, prepositions, phrases: the words themselves, without the textbook's case notes.
      const tag = { Adverb: 'adv', Conjunction: 'conj', Preposition: 'prep', Enclitic: 'encl', Interjection: 'int' }[entry.pos] || 'word';
      const words = entry.latin.replace(/\s*\+\s*(ablative|accusative|dative|infinitive|genitive|subjunctive|pluperfect subjunctive)\b/g, '')
        .replace(/[().…?!,]/g, ' ').split(/\s+/).filter(w => w && !/^[-–—]+/.test(w));
      add(entry, words, tag);
      // Adverbs that compare (Level 2, Chapter 6): the generator only compares those made from adjectives.
      const compared = { saepe: ['saepius', 'saepissimē'], diū: ['diūtius', 'diūtissimē'] }[entry.latin];
      if (compared) compared.forEach((a, i) => add(entry, a, ['adv.comp', 'adv.sup'][i]));
    }
  }

  return {
    // Every reading of a word, macrons ignored.
    lookup: text => byKey.get(normalizeLatin(text)) || [],
  };
}
