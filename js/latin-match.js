// Checks a student's Latin for the English to Latin exercise. Latin word order is free, so an answer is matched as
// words that may come in any order, held together only where Latin holds them together (a preposition with its
// noun, an adjective beside it, nōn before its verb, each clause on its own). The notation of a sentence's `key`
// is explained at the top of data/english-latin.js. Macrons are optional except where a macron is the only
// difference between two forms of the same word (puella / puellā, venit / vēnit). Pure functions (no page).
import { normalizeLatin } from './util.js';

const BREVE = /̆/g;
const exact = text => text.normalize('NFD').replace(BREVE, '').normalize('NFC').toLowerCase();

// Words that may stand second in their clause in place of a connector between two clauses.
const POSTPOSITIVE = { sed: ['autem', 'tamen'], nam: ['enim'], itaque: ['igitur'] };
// Second-place words, which may even come between the words of a phrase (praemium autem iūstum).
const FLOATING = new Set(['autem', 'enim', 'igitur', 'tamen']);
const floats = item => item.t === 'w' && item.notFirst && item.alts.every(a => FLOATING.has(a));
const FIRST_IN_DEFAULT = new Set(['cūr', 'quis', 'quid', 'ubi', 'utinam']);
const NEVER_FIRST_IN_DEFAULT = new Set(['autem', 'enim', 'igitur', 'quoque']);

let nextId = 0;
const word = (alts, flags = {}) => ({ t: 'w', id: ++nextId, alts: alts.map(exact), ...flags });

// ---------- reading a key ----------
function parseItems(tokens, at, closer) {
  const items = [];
  let pending = '';
  let i = at;
  const partFlags = { movable: false, question: false };
  const take = flags => {
    if (flags.includes('~')) partFlags.movable = true;
    if (flags.includes('?')) partFlags.question = true;
    return { first: flags.includes('^'), notFirst: flags.includes('\''), free: flags.includes('*') };
  };
  while (i < tokens.length) {
    const token = tokens[i];
    if (token === closer || (closer === null && token === ';')) break;
    if (token === '[' || token === '<' || token === '{') {
      const end = { '[': ']', '<': '>', '{': '}' }[token];
      const inner = parseItems(tokens, i + 1, end);
      const flags = take(pending);
      pending = '';
      let group = { t: 'g', kind: { '[': 'group', '<': 'phrase', '{': 'clause' }[token], items: inner.items, ...flags };
      if (inner.items.some(x => x.t === 'amp')) {
        const members = [[]];
        for (const x of inner.items) if (x.t === 'amp') members.push([]); else members[members.length - 1].push(x);
        group = { t: 'g', kind: 'and', members, items: members.flat(), ...flags };
      }
      items.push(group);
      i = inner.i + 1;
      continue;
    }
    if (token === '&') { items.push({ t: 'amp' }); i++; continue; }
    if (token === '(') {   // one word that may be left out
      const [, marks, rest] = /^([~?^'*]*)(.*)$/.exec(tokens[i + 1]);
      const flags = take(pending + marks);
      pending = '';
      items.push(word(rest.split('/'), { opt: true, ...flags }));
      i += 3;
      continue;
    }
    const [, marks, rest] = /^([~?^'*]*)(.*)$/.exec(token);
    if (!rest) { pending += marks; i++; continue; }
    const flags = take(pending + marks);
    pending = '';
    const [head, targets] = rest.split(':');
    const w = word(head.split('/'), flags);
    if (w.alts[0] === 'nōn') w.glue = targets ? targets.split(',').map(exact) : 'next';
    items.push(w);
    i++;
  }
  return { items, i, partFlags };
}

export function parseKey(key) {
  const tokens = key.match(/[[\]<>{}()&;]|[^\s[\]<>{}()&;]+/g) || [];
  const parts = [];
  let i = 0;
  while (i < tokens.length) {
    const { items, i: end, partFlags } = parseItems(tokens, i, null);
    if (items.length) parts.push({ items, ...partFlags });
    i = end + 1;
  }
  return parts;
}

// A sentence without a key: the words of the model answer, in any order.
function defaultKey(latin) {
  const words = exact(latin).replace(/[.,!?;:"“”]/g, ' ').split(/\s+/).filter(Boolean);
  return [{
    movable: false,
    question: false,
    items: words.map(w => {
      const item = word([w], { first: FIRST_IN_DEFAULT.has(w), notFirst: NEVER_FIRST_IN_DEFAULT.has(w) });
      if (w === 'nōn') item.glue = 'next';
      return item;
    }),
  }];
}

const wordsIn = item => (item.t === 'w' ? [item] : item.items.flatMap(wordsIn));

// "Plain nōn goes just before whatever is written after it" becomes a list of word ids.
function resolveGlue(items) {
  items.forEach((item, k) => {
    if (item.t === 'g') { resolveGlue(item.items); return; }
    if (item.glue === 'next') item.targets = items[k + 1] ? new Set(wordsIn(items[k + 1]).map(w => w.id)) : null;
    else if (item.glue) item.glueWords = item.glue;
  });
}

const single = part => (part.items.length === 1 && part.items[0].t === 'w' && !part.movable ? part.items[0] : null);

// The other ways a key's parts may be written: a connector replaced by its word for second place (sed -> autem),
// et by atque or -que, and a movable part on either side of (or inside) the part next to it.
function variantsOf(parts) {
  let variants = [parts];
  parts.forEach(part => {
    const connector = single(part);
    if (!connector) return;
    variants = variants.flatMap(v => {
      const i = v.indexOf(part);
      const next = v[i + 1];
      if (i < 0 || !next) return [v];
      const out = [v];
      const swaps = POSTPOSITIVE[connector.alts[0]];
      const without = replacement => [...v.slice(0, i), replacement, ...v.slice(i + 2)];
      if (swaps) out.push(without({ ...next, items: [...next.items, word(swaps, { notFirst: true })] }));
      if (connector.alts[0] === 'et') {
        out.push([...v.slice(0, i), { ...part, items: [word(['atque'])] }, ...v.slice(i + 1)]);
        out.push(without({ ...next, que: true }));
      }
      return out;
    });
  });
  parts.filter(p => p.movable).forEach(part => {
    variants = variants.flatMap(v => {
      const i = v.indexOf(part);
      if (i < 0) return [v];
      const out = [v];
      for (const j of [i - 1, i + 1]) {
        if (!v[j]) continue;
        const swapped = v.slice();
        swapped[i] = v[j];
        swapped[j] = part;
        out.push(swapped);
        const clause = { t: 'g', kind: 'embedded', items: part.items };
        const merged = v.slice();
        merged[j] = { ...v[j], items: [...v[j].items, clause] };
        merged.splice(i, 1);
        out.push(merged);
      }
      return out;
    });
  });
  return variants;
}

function patternsOf(sentence) {
  const keys = sentence.key === undefined ? [null] : [].concat(sentence.key);
  return keys.flatMap(key => {
    const parts = key === null ? defaultKey(sentence.latin) : parseKey(key);
    parts.forEach(p => resolveGlue(p.items));
    return variantsOf(parts);
  });
}

// ---------- matching ----------
export function createMatcher(forms) {
  // The positions where a word's macrons are what tells it apart from another form of the same word.
  const needed = new Map();
  function macronSpots(alt) {
    if (!needed.has(alt)) {
      const readings = forms.lookup(alt);
      const lemmas = new Set(readings.filter(r => exact(r.form) === alt).map(r => r.lemma));
      const spots = new Set();
      for (const r of readings) {
        const other = exact(r.form);
        // A vocative is no reason to ask for a macron (the adverb optimē, the vocative optime).
        if (!lemmas.has(r.lemma) || other === alt || other.length !== alt.length || r.tag.includes('.voc')) continue;
        for (let i = 0; i < alt.length; i++) if (other[i] !== alt[i]) spots.add(i);
      }
      needed.set(alt, [...spots]);
    }
    return needed.get(alt);
  }

  const finiteVerb = w => w.alts.some(a => forms.lookup(a).some(r => /^v\.[a-z]+\.(act|pass)\.(ind|subj)$/.test(r.tag)));
  const sameLetters = (alt, token) => normalizeLatin(alt) === token.key;
  const macronsFit = (alt, token) => macronSpots(alt).every(i => token.form[i] === alt[i]);
  const matches = (item, token) => item.alts.some(alt => sameLetters(alt, token) && macronsFit(alt, token));

  // The typed words; -que and -ne come off a word the sentence knows without them.
  function tokensOf(text, known) {
    const pieces = (typeof text === 'string' ? text : '').normalize('NFC').replace(/-/g, '')
      .replace(/[.,!?;:"“”‘’'()[\]]/g, ' ').split(/\s+/).filter(Boolean);
    return pieces.map(piece => {
      const form = exact(piece);
      const key = normalizeLatin(form);
      if (!known.has(key)) {
        for (const encl of ['que', 'ne']) {
          if (key.endsWith(encl) && known.has(key.slice(0, -encl.length))) {
            return { text: piece, form: form.slice(0, -encl.length), key: key.slice(0, -encl.length), encl };
          }
        }
      }
      return { text: piece, form, key };
    });
  }

  // Does the typed text fit this arrangement of parts? `relax` switches rules off, to name the one that was broken.
  function fits(parts, tokens, order, relax = {}) {
    const N = tokens.length;
    const owner = new Array(N).fill(null);
    const usedEncl = new Array(N).fill(false);
    const starts = [];
    const clauses = [];   // { item, after } pairs: a relative clause follows the word before it
    let floating = [];    // the second-place words of the part being matched: { item, used }
    let partStart = 0;

    const onlyFree = (from, to) => {
      for (let i = from; i < to; i++) if (!owner[i] || !owner[i].free) return false;
      return true;
    };
    const positions = item => {
      const ids = new Set(wordsIn(item).map(w => w.id));
      const out = [];
      for (let i = 0; i < N; i++) if (owner[i] && ids.has(owner[i].id)) out.push(i);
      return out;
    };

    function tile(items, s, e, k) {
      const used = new Array(items.length).fill(false);
      const step = pos => {
        if (pos === e && items.every((item, i) => used[i] || item.opt) && k()) return true;
        if (pos === e) return false;
        for (const float of floating) {
          if (float.used || owner[pos] || (!relax.first && pos === partStart) || !matches(float.item, tokens[pos])) continue;
          float.used = true;
          owner[pos] = float.item;
          const ok = step(pos + 1);
          owner[pos] = null;
          float.used = false;
          if (ok) return true;
        }
        for (let i = 0; i < items.length; i++) {
          if (used[i]) continue;
          used[i] = true;
          const item = items[i];
          const prev = items[i - 1];
          if (item.kind === 'clause' && prev) clauses.push({ item, after: prev });
          // A subordinate clause inside another clause comes before that clause's verb (poēta, ut…, ōrāvit).
          const verbs = item.kind === 'embedded' ? items.filter(x => x.t === 'w' && finiteVerb(x)) : [];
          if (verbs.length) clauses.push({ item, before: verbs });
          const ok = place(item, pos, e, s, step);
          if (verbs.length) clauses.pop();
          if (item.kind === 'clause' && prev) clauses.pop();
          used[i] = false;
          if (ok) return true;
        }
        return false;
      };
      return step(s);
    }

    function place(item, pos, e, containerStart, next) {
      if (!relax.first && !item.free) {
        const opening = onlyFree(containerStart, pos);
        if ((item.first && !opening) || (item.notFirst && opening)) return false;
      }
      if (item.t === 'w') {
        const token = tokens[pos];
        if (owner[pos] || !matches(item, token)) return false;
        owner[pos] = item;
        const ok = next(pos + 1);
        owner[pos] = null;
        return ok;
      }
      for (let q = pos + 1; q <= e; q++) {
        if (inner(item, pos, q, () => next(q))) return true;
      }
      return false;
    }

    function inner(item, pos, q, k) {
      if (item.kind === 'and') return pair(item, pos, q, k);
      return tile(item.items, pos, q, () => {
        if (item.kind !== 'group' && item.items.length > 1) {
          const head = positions(item.items[0])[0];
          if (item.kind !== 'phrase' && !relax.first && head !== undefined && !onlyFree(pos, head)) return false;
          // A phrase's first word comes first; a preposition may also stand second (magnā cum laude), never last.
          if (item.kind === 'phrase') {
            const second = item.items[0].t === 'w' && item.items[0].alts.some(a => forms.lookup(a).some(r => r.tag === 'prep'));
            if (head === undefined || head - pos > (second ? 1 : 0) || head === q - 1) return false;
          }
        }
        return k();
      });
    }

    // "a and b": et or atque between them, or -que on the second.
    function pair(item, pos, q, k) {
      const [a, b] = item.members;
      for (const [x, y] of [[a, b], [b, a]]) {
        for (let m = pos + 1; m < q; m++) {
          const joined = tile(x, pos, m, () => {
            const token = tokens[m];
            if (!token.encl && (token.key === 'et' || token.key === 'atque') && !owner[m]) {
              owner[m] = { id: 0 };
              const ok = tile(y, m + 1, q, k);
              owner[m] = null;
              if (ok) return true;
            }
            if (token.encl === 'que') {
              usedEncl[m] = true;
              const ok = tile(y, m, q, k);
              usedEncl[m] = false;
              if (ok) return true;
            }
            return false;
          });
          if (joined) return true;
        }
      }
      return false;
    }

    function finish() {
      const enclitic = usedEncl.slice();
      for (let p = 0; p < parts.length; p++) {
        const token = tokens[starts[p]];
        if (parts[p].question) {
          if (!token || token.encl !== 'ne') return false;
          enclitic[starts[p]] = true;
        }
        if (parts[p].que) {
          if (!token || token.encl !== 'que') return false;
          enclitic[starts[p]] = true;
        }
      }
      if (tokens.some((t, i) => t.encl && !enclitic[i])) return false;
      if (!relax.glue) {
        for (let i = 0; i < N; i++) {
          const w = owner[i];
          if (!w || !w.glue) continue;
          const after = owner[i + 1];
          if (w.targets && !(after && w.targets.has(after.id))) return false;
          if (w.glueWords && !(tokens[i + 1] && w.glueWords.some(a => normalizeLatin(a) === tokens[i + 1].key))) return false;
        }
      }
      if (!relax.clauses) {
        for (const { item, after, before } of clauses) {
          const own = positions(item);
          if (!own.length) continue;
          const earlier = after ? positions(after) : [];
          if (earlier.length && own[0] < earlier[earlier.length - 1]) return false;
          if (before && !before.some(v => positions(v)[0] > own[own.length - 1])) return false;
        }
      }
      if (!relax.order) {
        for (const pairText of order) {
          const [a, b] = pairText.split(' ').map(normalizeLatin);
          const i = tokens.findIndex(t => t.key === a), j = tokens.findIndex(t => t.key === b);
          if (i >= 0 && j >= 0 && i > j) return false;
        }
      }
      return true;
    }

    const run = (p, pos) => {
      if (p === parts.length) return pos === N && finish();
      starts[p] = pos;
      const items = parts[p].items.filter(item => !floats(item));
      for (let q = pos; q <= N; q++) {
        const mine = parts[p].items.filter(floats).map(item => ({ item, used: false }));
        const [outerFloats, outerStart] = [floating, partStart];
        floating = mine;
        partStart = pos;
        const ok = tile(items, pos, q, () => {
          if (!mine.every(f => f.used || f.item.opt)) return false;
          const [innerFloats, innerStart] = [floating, partStart];
          const found = run(p + 1, q);
          [floating, partStart] = [innerFloats, innerStart];
          return found;
        });
        [floating, partStart] = [outerFloats, outerStart];
        if (ok) return true;
      }
      return false;
    };
    return run(0, 0);
  }

  // ---------- what to tell the student ----------
  function flatten(items, kinds) {
    return items.flatMap(item => {
      if (item.t === 'w') return [item];
      if (item.kind === 'and') return [item];
      const inside = flatten(item.items, kinds);
      return kinds.includes(item.kind) ? inside : [{ ...item, items: inside }];
    });
  }

  const HINTS = [
    ['glue', 'Put “nōn” directly before the verb (the word it denies).'],
    ['phrases', 'Keep a preposition (or “quam”) with its own words, and in front of them.'],
    ['groups', 'Keep words that belong together side by side: an adjective or a genitive next to its noun.'],
    ['clauses', 'Keep a relative clause together, after the noun it describes.'],
    ['parts', 'Keep each clause’s words together, with the conjunction between the clauses.'],
    ['first', 'Check which word begins each clause: question words, relative pronouns, “ut”, “sī” and “quod” come first; “autem”, “enim” and “quoque” cannot.'],
    ['order', 'In an indirect statement, put its subject before its object.'],
  ];

  function relaxed(parts, rule) {
    if (rule === 'phrases') return parts.map(p => ({ ...p, items: flatten(p.items, ['phrase']) }));
    if (rule === 'groups') return parts.map(p => ({ ...p, items: flatten(p.items, ['group']) }));
    if (rule === 'parts') {
      return [{ items: parts.flatMap(p => p.items), question: parts.some(p => p.question), que: false }];
    }
    return parts;
  }

  function orderHint(patterns, tokens, order) {
    for (const [rule, message] of HINTS) {
      if (patterns.some(parts => fits(relaxed(parts, rule), tokens, order, { [rule]: true }))) return message;
    }
    return 'Check the word order.';
  }

  // Word by word, against one arrangement: right, wrong macron, right word in the wrong form, or not wanted.
  function compare(parts, tokens) {
    const slots = [];
    const collect = items => items.forEach(item => {
      if (item.t === 'w') slots.push(item);
      else if (item.kind === 'and') { item.members.forEach(collect); slots.push(word(['et', 'atque'])); }
      else collect(item.items);
    });
    parts.forEach(p => collect(p.items));
    const taken = new Set();
    const status = tokens.map(() => null);
    const claim = (test, label) => tokens.forEach((token, i) => {
      if (status[i]) return;
      const slot = slots.find(s => !taken.has(s.id) && test(s, token));
      if (slot) { taken.add(slot.id); status[i] = label; }
    });
    claim((slot, token) => !slot.opt && matches(slot, token), 'ok');
    claim((slot, token) => matches(slot, token), 'ok');
    claim((slot, token) => slot.alts.some(alt => sameLetters(alt, token)), 'macron');
    claim((slot, token) => {
      const lemmas = new Set(forms.lookup(token.form).map(r => r.lemma));
      return slot.alts.some(alt => forms.lookup(alt).some(r => lemmas.has(r.lemma)));
    }, 'form');
    // -que stands for an "et".
    tokens.forEach(token => {
      if (token.encl !== 'que') return;
      const et = slots.find(s => !taken.has(s.id) && s.alts.includes('et'));
      if (et) taken.add(et.id);
    });
    const words = tokens.map((token, i) => ({ text: token.text, status: status[i] || 'extra' }));
    const missing = slots.filter(s => !s.opt && !taken.has(s.id)).length;
    const wrong = words.filter(w => w.status !== 'ok').length;
    return { words, missing, score: missing + wrong };
  }

  function check(sentence, typed) {
    const patterns = patternsOf(sentence);
    const order = sentence.order || [];
    const known = new Set();
    patterns.forEach(parts => parts.forEach(p => p.items.flatMap(wordsIn).forEach(w => w.alts.forEach(a => known.add(normalizeLatin(a))))));
    for (const extra of ['et', 'atque']) known.add(extra);
    const tokens = tokensOf(typed, known);
    if (!tokens.length || tokens.length > 30) {
      return { correct: false, words: tokens.map(t => ({ text: t.text, status: 'extra' })), missing: 0, hints: [] };
    }
    if (patterns.some(parts => fits(parts, tokens, order))) {
      return { correct: true, words: tokens.map(t => ({ text: t.text, status: 'ok' })), missing: 0, hints: [] };
    }
    let best = null, bestParts = [];
    for (const parts of patterns) {
      const result = compare(parts, tokens);
      if (!best || result.score < best.score) { best = result; bestParts = [parts]; }
      else if (result.score === best.score) bestParts.push(parts);
    }
    const hints = [];
    if (bestParts.every(parts => parts.some(p => p.question)) && !tokens.some(t => t.encl === 'ne')) {
      hints.push('This is a question: add “-ne” to the first word.');
    } else if (best.score === 0) {
      hints.push(orderHint(bestParts, tokens, order));
    }
    return { correct: false, words: best.words, missing: best.missing, hints };
  }

  return { check };
}
