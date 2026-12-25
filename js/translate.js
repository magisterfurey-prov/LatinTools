import { BOOK, loadSentences, loadCompositions, linkParam, updateLink } from './book.js';
import { parseChapterList, formatChapterList } from './util.js';
import { sentenceNumbers } from './sentence-numbers.js';
import { hasAnswers, isAcceptedAnswer } from './translation-match.js';
import { renderComposition, composedSentences } from './compose.js';

const SENTENCES = await loadSentences();
const NUMBERS = sentenceNumbers(SENTENCES);
// The page's two exercises: analysing a Latin sentence, and putting an English one into Latin.
const COMPOSITIONS = await loadCompositions();
const COMPOSE_NUMBERS = sentenceNumbers(COMPOSITIONS);

const CASE_OPTIONS = [
  ['nom', 'Nominative'], ['gen', 'Genitive'], ['dat', 'Dative'],
  ['acc', 'Accusative'], ['abl', 'Ablative'], ['voc', 'Vocative'],
  // Level 2, Ch. 2: place constructions with the names of towns
  ...(BOOK.id === 2 ? [['loc', 'Locative']] : []),
];
const NUM_OPTIONS = [['sg', 'Singular'], ['pl', 'Plural']];
const GENDER_OPTIONS = [['m', 'Masc.'], ['f', 'Fem.'], ['n', 'Neut.']];
const PERSON_OPTIONS = [['1', '1st'], ['2', '2nd'], ['3', '3rd']];
// Only asked for sentences whose verb tokens carry a `tense` (Ch. 11+, where
// the textbook introduces tenses beyond the present).
const TENSE_OPTIONS = [
  ['pres', 'Present'], ['impf', 'Imperfect'], ['fut', 'Future'],
  ['perf', 'Perfect'], ['plup', 'Pluperfect'], ['futperf', 'Future perfect'],
  ['imper', 'Imperative'],
];
// Level 2 sentences ask for the mood separately, so their tense list has no
// "Imperative" (an imperative is present tense, imperative mood).
const TENSE_OPTIONS_WITH_MOOD = TENSE_OPTIONS.filter(([v]) => v !== 'imper');
const MOOD_OPTIONS = [['ind', 'Indicative'], ['subj', 'Subjunctive'], ['imp', 'Imperative']];

// The first step for every word that has menus: say what part of speech it is. The values are the tags the
// sentence data uses. Only a word's own part of speech opens the rest of its menus, so the list also offers the
// ones that never open anything here (a preposition, say, has no menus).
const POS_OPTIONS = [
  ['n', 'Noun'], ['pn', 'Pronoun'], ['adj', 'Adjective'], ['v', 'Verb'],
  ['adv', 'Adverb'], ['prep', 'Preposition'], ['conj', 'Conjunction'],
];

// Infinitives, such as "iūdicāre" or the two-word "capta esse" (a perfect passive infinitive): the tense
// and voice of the infinitive itself, and its use, with the names the textbook's syntax appendix gives
// ("Functions of the infinitive"). A deponent's infinitive is passive in form, so Level 2 offers both.
const INFINITIVE_TENSE_OPTIONS = [['pres', 'Present'], ['perf', 'Perfect'], ['fut', 'Future']];
const VOICE_OPTIONS = [
  ['act', 'Active'], ['pass', 'Passive'],
  ...(BOOK.id === 2 ? [['dep', 'Deponent']] : []),
];
const INFINITIVE_ROLE_OPTIONS = [
  ['complementary-infinitive', 'complementary infinitive'],
  ['indirect-statement', 'infinitive in indirect statement'],
  ['nominative-infinitive', 'nominative and infinitive'],
  // Level 2: necesse est + infinitive, and the supine of purpose after a verb of motion
  ...(BOOK.id === 2 ? [
    ['subject-infinitive', 'infinitive as subject'],
    ['supine-purpose', 'supine (purpose)'],
  ] : []),
];

const NOUN_ROLE_OPTIONS = [
  ['subject', 'subject'],
  ['direct-object', 'direct object'],
  ['subject-complement', 'subject complement'],
  ['possessive', 'possessive'],
  ['partitive', 'partitive genitive'],
  ['objective-genitive', 'objective genitive'],
  ['indirect-object', 'indirect object'],
  ['dat-possession', 'dative of possession'],
  ['object-of-prep', 'object of a preposition'],
  ['abl-instrument', 'ablative of instrument'],
  ['abl-manner', 'ablative of manner'],
  ['abl-agent', 'ablative of agent'],
  ['abl-place-from-which', 'ablative of place from which'],
  ['abl-separation', 'ablative of separation'],
  ['abl-time', 'ablative of time'],
  ['vocative', 'vocative (direct address)'],
  // Level 2 (names from its syntax appendix)
  ...(BOOK.id === 2 ? [
    ['abl-accompaniment', 'ablative of accompaniment'],
    ['abl-place-where', 'ablative of place where'],
    ['acc-place-to-which', 'accusative of place to which'],
    ['locative', 'locative (place where)'],
    ['abl-comparison', 'ablative of comparison'],
    ['abl-absolute', 'ablative absolute'],
    ['dat-agent', 'dative of agent'],
  ] : []),
];

const VERB_ROLE_OPTIONS = [
  ['transitive-verb', 'transitive verb'],
  ['intransitive-verb', 'intransitive verb'],
  ['linking-verb', 'linking verb'],
  ['main-verb-complementary-infinitive', 'main verb + complementary infinitive'],
  ['passive-verb', 'passive verb'],
  ['head-verb', 'head verb'],
  // Level 2: deponents, and why a verb is subjunctive
  ...(BOOK.id === 2 ? [
    ['deponent-verb', 'deponent verb'],
    ['passive-periphrastic', 'passive periphrastic'],
    ['volitive', 'volitive subjunctive (command, exhortation)'],
    ['optative', 'optative subjunctive (wish)'],
    ['purpose-clause', 'purpose clause'],
    ['result-clause', 'result clause'],
    ['indirect-question', 'indirect question'],
    ['indirect-command', 'indirect command'],
    ['cum-clause', 'cum clause'],
    ['causal-clause', 'causal clause (subjunctive)'],
    ['concessive-clause', 'concessive clause (subjunctive)'],
    ['conditional', 'conditional clause (subjunctive)'],
  ] : []),
];

const PROGRESS_KEY = 'latin-translate-progress-v1';

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveProgress(p) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (e) {}
}

const listIntro = document.getElementById('listIntro');
if (BOOK.id === 2) {
  listIntro.textContent = 'Pick a sentence. Each noun, pronoun, adjective, verb and infinitive starts with just a part-of-speech menu: choose its part of speech, and when you choose correctly the rest of its menus appear. Above nouns and pronouns, set case / number / gender; above verbs, set person / number / tense / mood; above infinitives, set tense / voice. Below each word, choose how it’s used in the sentence — for a subjunctive verb, choose why it is subjunctive (purpose clause, indirect question, …); for adjectives, choose which noun it agrees with, and for relative pronouns, the noun they refer to. The last sentence of each chapter, marked ★ Bonus, comes from the Latin Vulgate, the Church’s Latin Bible.';
}
const INTROS = {
  analysis: listIntro.textContent,
  latin: 'Pick an English sentence and type it in Latin. Each chapter’s sentences use only the words and grammar you have reached by that chapter. Check tells you which words are right, which have the wrong ending, and whether any are missing.',
};

const CHAPTERS = [...new Set(SENTENCES.map(s => s.chapter))].sort((a, b) => a - b);
// A link can preselect the chapters and open a sentence: translate.html?ch=12&sentence=s40
// (mode=latin, or an English to Latin sentence's id, opens that exercise).
// No chapter is selected unless the link names some ("all" selects every chapter); a link to one sentence
// without chapters selects that sentence's chapter, so the list behind it isn't empty.
const linkedComposition = COMPOSITIONS.find(s => s.id === linkParam('sentence'));
const linkedSentence = linkedComposition || SENTENCES.find(s => s.id === linkParam('sentence'));
const state = {
  mode: linkedComposition || (!linkedSentence && linkParam('mode') === 'latin') ? 'latin' : 'analysis',
  chapters: parseChapterList(linkParam('ch'), CHAPTERS),
  activeSentence: null,
};
if (linkedSentence && linkParam('ch') == null) state.chapters.add(linkedSentence.chapter);

function syncLink() {
  updateLink({
    mode: state.mode === 'latin' ? 'latin' : null,
    ch: formatChapterList(state.chapters, CHAPTERS),
    sentence: state.activeSentence ? state.activeSentence.id : null,
  });
}

const chapterPicker = document.getElementById('chapterPicker');
const sentenceListEl = document.getElementById('sentenceList');
const listCard = document.getElementById('listCard');
const analysisCard = document.getElementById('analysisCard');
const analysisArea = document.getElementById('analysisArea');
const backBtn = document.getElementById('backBtn');

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderChapterPicker() {
  chapterPicker.innerHTML = '';
  const allChip = document.createElement('div');
  allChip.className = 'chapter-chip' + (state.chapters.size === CHAPTERS.length ? ' selected' : '');
  allChip.textContent = 'All';
  allChip.onclick = () => {
    state.chapters = state.chapters.size === CHAPTERS.length ? new Set() : new Set(CHAPTERS);
    renderChapterPicker();
    renderSentenceList();
  };
  chapterPicker.appendChild(allChip);
  CHAPTERS.forEach(ch => {
    const chip = document.createElement('div');
    chip.className = 'chapter-chip' + (state.chapters.has(ch) ? ' selected' : '');
    chip.textContent = 'Ch. ' + ch;
    chip.onclick = () => {
      if (state.chapters.has(ch)) state.chapters.delete(ch); else state.chapters.add(ch);
      renderChapterPicker();
      renderSentenceList();
    };
    chapterPicker.appendChild(chip);
  });
}

// The sentences of the exercise on screen, from the picked chapters.
function pickedSentences() {
  const all = state.mode === 'latin' ? COMPOSITIONS : SENTENCES;
  return all.filter(s => state.chapters.has(s.chapter));
}

function renderSentenceList() {
  syncLink();
  const latin = state.mode === 'latin';
  const progress = latin ? composedSentences() : loadProgress();
  const filtered = pickedSentences();
  sentenceListEl.innerHTML = '';
  if (filtered.length === 0) {
    sentenceListEl.innerHTML = '<div class="empty-state">Select at least one chapter.</div>';
    return;
  }
  filtered.forEach(s => {
    const item = document.createElement('div');
    item.className = 'sentence-item';
    const done = progress[s.id];
    item.innerHTML = `
      <div>
        <span class="sentence-number">${s.bonus ? '★' : `${(latin ? COMPOSE_NUMBERS : NUMBERS).get(s.id)}.`}</span>
        <span class="pill">Ch. ${s.chapter}${s.bonus ? ' Bonus' : ''}</span>
        <span class="${latin ? 'english' : 'latin'}">&nbsp;${escapeHtml(latin ? s.english : s.latin)}</span>
      </div>
      <div class="status ${done ? 'done' : ''}">${done ? '✓ Done' : ''}</div>
    `;
    item.onclick = () => (latin ? openComposition(s.id) : openSentence(s.id));
    sentenceListEl.appendChild(item);
  });
}

function selectHTML(cls, options, placeholder) {
  const opts = options.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  return `<select class="${cls}"><option value="">${placeholder}</option>${opts}</select>`;
}

// The parts of speech that count as right for a word: the one it is tagged with (an infinitive is a verb
// form), or the list in its `pos` where a word is two things at once: an adjective used as a noun (Rōmānī),
// a participle (verb and adjective), a gerund (verb and noun), a demonstrative (pronoun and adjective).
function acceptedPos(token) {
  if (token.pos !== undefined) return [].concat(token.pos);
  return [token.p === 'vinf' ? 'v' : token.p];
}

function posSelectHTML(token) {
  const label = escapeHtml(token.t).replace(/"/g, '&quot;');
  const opts = POS_OPTIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  return `<select class="f-pos" aria-label="Part of speech of ${label}"><option value="">part of speech…</option>${opts}</select>`;
}

// Opens or shuts a word's other menus to match its part-of-speech menu: a right answer turns that menu green
// and opens the rest, a wrong one turns it red and keeps them shut (what was already chosen in them stays,
// out of sight, and counts as blank until the word is opened again). Returns whether the word is open.
function applyPos(wordEl, token) {
  const sel = wordEl.querySelector('.f-pos');
  const right = !!sel.value && acceptedPos(token).includes(sel.value);
  sel.classList.remove('field-good', 'field-bad');
  if (sel.value) sel.classList.add(right ? 'field-good' : 'field-bad');
  wordEl.classList.toggle('pos-locked', !right);
  if (!right) wordEl.querySelectorAll('select:not(.f-pos)').forEach(s => s.classList.remove('field-good', 'field-bad'));
  return right;
}

// The words an adjective can agree with (or a relative pronoun refer to): the sentence's nouns, and its pronouns
// too where the answer is one of them ("omnibus vōbīs").
function nounOptionsHTML(tokens) {
  const isPronoun = i => i !== null && i !== undefined && tokens[i].p === 'pn';
  const withPronouns = tokens.some(t => isPronoun(t.agrees) || isPronoun(t.antecedent));
  return tokens
    .map((t, i) => ({ t, i }))
    .filter(x => x.t.p === 'n' || (withPronouns && x.t.p === 'pn'))
    .map(x => `<option value="${x.i}">${escapeHtml(x.t.t)}</option>`).join('');
}

function renderWordHTML(token, idx, tokens) {
  if (token.p === 'punct') return `<span class="punct-inline">${escapeHtml(token.t)}</span>`;
  // An infinitive is tagged as a whole, even when it is two words ("capta esse"): tense and voice above,
  // its use below. Each is asked only if the token carries it (a supine has no tense or voice).
  if (token.p === 'vinf' && (token.tense !== undefined || token.voice !== undefined || token.role !== undefined)) {
    const tenseSel = token.tense !== undefined ? selectHTML('f-tense', INFINITIVE_TENSE_OPTIONS, 'tense') : '';
    const voiceSel = token.voice !== undefined ? selectHTML('f-voice', VOICE_OPTIONS, 'voice') : '';
    const roleSel = token.role !== undefined ? selectHTML('f-role', INFINITIVE_ROLE_OPTIONS, 'usage…') : '';
    return `
      <span class="analysis-word pos-locked" data-idx="${idx}" data-type="vinf">
        ${posSelectHTML(token)}
        <span class="field-row">${tenseSel}${voiceSel}</span>
        <span class="word-text latin">${escapeHtml(token.t)}</span>
        ${roleSel}
      </span>`;
  }
  if (token.p === 'prep' || token.p === 'conj' || token.p === 'adv' || token.p === 'vinf') {
    return `<span class="plain-word latin">${escapeHtml(token.t)}</span>`;
  }
  if (token.p === 'adj') {
    const nounOpts = nounOptionsHTML(tokens);
    return `
      <span class="analysis-word pos-locked" data-idx="${idx}" data-type="adj">
        ${posSelectHTML(token)}
        <span class="word-text latin">${escapeHtml(token.t)}</span>
        <select class="f-agree">
          <option value="">agrees with…</option>
          <option value="none">(none — used alone)</option>
          ${nounOpts}
        </select>
      </span>`;
  }
  if (token.p === 'n' || token.p === 'pn') {
    const caseSel = selectHTML('f-case', CASE_OPTIONS, 'case');
    const numSel = selectHTML('f-num', NUM_OPTIONS, 'num.');
    const genderSel = token.p === 'n' ? selectHTML('f-gender', GENDER_OPTIONS, 'gender') : '';
    const roleSel = selectHTML('f-role', NOUN_ROLE_OPTIONS, 'usage…');
    // Relative pronouns (Ch. 14+) also ask which noun is their antecedent.
    const antecedentSel = token.antecedent !== undefined
      ? `<select class="f-antecedent"><option value="">refers to…</option>${nounOptionsHTML(tokens)}</select>`
      : '';
    return `
      <span class="analysis-word pos-locked" data-idx="${idx}" data-type="${token.p}">
        ${posSelectHTML(token)}
        <span class="field-row">${caseSel}${numSel}${genderSel}</span>
        <span class="word-text latin">${escapeHtml(token.t)}</span>
        ${roleSel}${antecedentSel}
      </span>`;
  }
  if (token.p === 'v') {
    const personSel = selectHTML('f-person', PERSON_OPTIONS, 'person');
    const numSel = selectHTML('f-num', NUM_OPTIONS, 'num.');
    const withMood = token.mood !== undefined;
    const tenseSel = token.tense !== undefined
      ? selectHTML('f-tense', withMood ? TENSE_OPTIONS_WITH_MOOD : TENSE_OPTIONS, 'tense') : '';
    const moodSel = withMood ? selectHTML('f-mood', MOOD_OPTIONS, 'mood') : '';
    const roleSel = selectHTML('f-role', VERB_ROLE_OPTIONS, 'usage…');
    return `
      <span class="analysis-word pos-locked" data-idx="${idx}" data-type="v">
        ${posSelectHTML(token)}
        <span class="field-row">${personSel}${numSel}${tenseSel}${moodSel}</span>
        <span class="word-text latin">${escapeHtml(token.t)}</span>
        ${roleSel}
      </span>`;
  }
  return `<span class="plain-word latin">${escapeHtml(token.t)}</span>`;
}

function openComposition(id) {
  const sentence = COMPOSITIONS.find(s => s.id === id);
  state.activeSentence = sentence;
  syncLink();
  listCard.style.display = 'none';
  analysisCard.style.display = 'block';
  const list = pickedSentences();
  const next = list[list.findIndex(s => s.id === id) + 1];
  renderComposition(analysisArea, sentence, {
    number: COMPOSE_NUMBERS.get(id),
    onNext: next ? () => openComposition(next.id) : null,
  });
}

function setMode(mode) {
  state.mode = mode;
  listIntro.textContent = INTROS[mode];
  document.querySelectorAll('.mode-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
}
document.querySelectorAll('.mode-tabs button').forEach(button => {
  button.onclick = () => {
    setMode(button.dataset.mode);
    renderChapterPicker();
    renderSentenceList();
  };
});

function openSentence(id) {
  const sentence = SENTENCES.find(s => s.id === id);
  state.activeSentence = sentence;
  syncLink();
  listCard.style.display = 'none';
  analysisCard.style.display = 'block';

  const wordsHTML = sentence.tokens.map((t, i) => renderWordHTML(t, i, sentence.tokens)).join('');
  const sourceLine = sentence.type === 'Textbook Quote'
    ? `<div class="legend">Textbook quote — ${escapeHtml(sentence.source)}</div>`
    : '';
  // A bonus verse says where it comes from and what is going on before the student starts.
  const bonusLine = sentence.bonus
    ? `<p class="legend bonus-note"><strong>${escapeHtml(sentence.source)}.</strong> ${escapeHtml(sentence.grammarNotes)}</p>`
    : '';
  // Level 1 (Chapters 1-21) has accepted translations to check the typed one against; every other
  // sentence is "check your own" with the model translation.
  const checkable = hasAnswers(sentence.id);

  analysisArea.innerHTML = `
    <p class="pill">Chapter ${sentence.chapter} · ${sentence.bonus ? '★ Bonus verse' : `Sentence ${NUMBERS.get(sentence.id)}`}</p>
    ${bonusLine}
    <div class="analysis-sentence">${wordsHTML}</div>

    <div class="translation-box">
      <label for="translationInput"><strong>Your translation:</strong></label>
      <textarea id="translationInput" rows="2" placeholder="Type your English translation of the sentence…"></textarea>
      ${checkable ? '<button id="checkTranslationBtn" disabled>Check Translation</button>' : ''}
      <button class="secondary" id="revealTranslationBtn" disabled>Show Model Translation</button>
      ${checkable ? '<div id="translationVerdict" class="translation-verdict" aria-live="polite"></div>' : ''}
      <div id="modelTranslation" style="display:none;" class="model-translation"></div>
    </div>

    ${sourceLine}
    <div class="chart-toolbar">
      <button id="checkSentenceBtn">Check My Work</button>
      <button class="secondary" id="clearSentenceBtn">Clear</button>
    </div>
    <div id="scoreBanner"></div>
    <div class="legend">Every noun, pronoun, adjective, verb and infinitive starts with a part-of-speech menu: the right answer opens the rest of that word's menus, and a wrong one turns red and keeps them shut. Where a word is two things at once (an adjective used as a noun, like “Rōmānī”; a participle; a gerund; a demonstrative), either part of speech is accepted. Adjectives then only need the agreement dropdown; relative pronouns also ask which noun they refer to. An infinitive, even a two-word one like “capta esse”, counts as a verb and is tagged as a whole: its tense and voice above, its use below. Everything else (prepositions, conjunctions, adverbs) is shown for context and doesn't need to be tagged.</div>
  `;

  const translationInput = document.getElementById('translationInput');
  const revealBtn = document.getElementById('revealTranslationBtn');
  const modelTranslation = document.getElementById('modelTranslation');
  const checkBtn = document.getElementById('checkTranslationBtn');   // only where there are accepted translations
  const verdict = document.getElementById('translationVerdict');

  // The button shows the model translation, and then hides it again.
  const modelShown = () => modelTranslation.style.display === 'block';
  const showModel = () => {
    modelTranslation.style.display = 'block';
    modelTranslation.innerHTML = `<strong>Model translation:</strong> ${escapeHtml(sentence.english)}`;
    revealBtn.textContent = 'Hide Model Translation';
    revealBtn.disabled = false;
  };
  const hideModel = () => {
    modelTranslation.style.display = 'none';
    modelTranslation.innerHTML = '';
    revealBtn.textContent = 'Show Model Translation';
    revealBtn.disabled = !translationInput.value.trim();
  };
  const clearVerdict = () => {
    verdict.className = 'translation-verdict';
    verdict.textContent = '';
  };

  translationInput.addEventListener('input', () => {
    const empty = !translationInput.value.trim();
    if (!modelShown()) revealBtn.disabled = empty;   // Hide stays available while the model is showing
    if (checkBtn) { checkBtn.disabled = empty; clearVerdict(); }
  });
  revealBtn.onclick = () => (modelShown() ? hideModel() : showModel());
  if (checkBtn) {
    checkBtn.onclick = () => {
      if (isAcceptedAnswer(sentence.id, translationInput.value)) {
        verdict.className = 'translation-verdict matched';
        verdict.textContent = 'Optime!';
      } else {
        verdict.className = 'translation-verdict missed';
        verdict.textContent = 'Compare with model translation';
        showModel();
      }
    };
  }

  document.getElementById('checkSentenceBtn').onclick = () => checkSentence(sentence);
  document.getElementById('clearSentenceBtn').onclick = () => {
    analysisArea.querySelectorAll('select').forEach(sel => {
      sel.value = '';
      sel.classList.remove('field-good', 'field-bad');
    });
    analysisArea.querySelectorAll('.analysis-word').forEach(wordEl => wordEl.classList.add('pos-locked'));   // every word starts shut again
    document.getElementById('scoreBanner').innerHTML = '';
    translationInput.value = '';
    hideModel();
    if (checkBtn) { checkBtn.disabled = true; clearVerdict(); }
  };
}

function checkSentence(sentence) {
  let total = 0, correct = 0, filled = 0;
  const words = analysisArea.querySelectorAll('.analysis-word');
  words.forEach(wordEl => {
    const idx = Number(wordEl.dataset.idx);
    const type = wordEl.dataset.type;
    const token = sentence.tokens[idx];

    // The part of speech comes first. Until it is right the word's other menus are shut, and whatever
    // they hold counts as blank.
    const opened = applyPos(wordEl, token);

    const checkField = (selector, expected) => {
      const sel = wordEl.querySelector(selector);
      if (!sel) return;
      total++;
      sel.classList.remove('field-good', 'field-bad');
      if (selector !== '.f-pos' && !opened) return;
      if (!sel.value) return;
      filled++;
      // `expected` may list several acceptable answers (e.g. "ex urbe" is
      // both an object of a preposition and an ablative of place from which).
      const accepted = Array.isArray(expected) ? expected.map(String) : [String(expected)];
      if (accepted.includes(sel.value)) {
        sel.classList.add('field-good');
        correct++;
      } else {
        sel.classList.add('field-bad');
      }
    };

    checkField('.f-pos', acceptedPos(token));
    if (type === 'n' || type === 'pn') {
      checkField('.f-case', token.case);
      checkField('.f-num', token.num);
      if (type === 'n') checkField('.f-gender', token.gender);
      checkField('.f-role', token.role);
      if (token.antecedent !== undefined) checkField('.f-antecedent', token.antecedent);
    } else if (type === 'v') {
      checkField('.f-person', token.person);
      checkField('.f-num', token.num);
      if (token.tense !== undefined) checkField('.f-tense', token.tense);
      if (token.mood !== undefined) checkField('.f-mood', token.mood);
      checkField('.f-role', token.role);
    } else if (type === 'vinf') {
      if (token.tense !== undefined) checkField('.f-tense', token.tense);
      if (token.voice !== undefined) checkField('.f-voice', token.voice);
      if (token.role !== undefined) checkField('.f-role', token.role);
    } else if (type === 'adj') {
      const expected = (token.agrees === null || token.agrees === undefined) ? 'none' : token.agrees;
      checkField('.f-agree', expected);
    }
  });

  const banner = document.getElementById('scoreBanner');
  const allCorrect = total > 0 && correct === total && filled === total;
  banner.innerHTML = `<div class="score-banner ${allCorrect ? 'all-correct' : ''}">
    <span>${correct} of ${total} fields correct${filled < total ? ` (${total - filled} left blank)` : ''}</span>
    <span>${allCorrect ? '✓ All correct!' : ''}</span>
  </div>`;

  const progress = loadProgress();
  progress[sentence.id] = allCorrect;
  saveProgress(progress);
}

// Choosing a word's part of speech opens or shuts the rest of its menus at once.
analysisArea.addEventListener('change', e => {
  if (!e.target.classList.contains('f-pos') || !state.activeSentence) return;
  const wordEl = e.target.closest('.analysis-word');
  applyPos(wordEl, state.activeSentence.tokens[Number(wordEl.dataset.idx)]);
});

backBtn.onclick = () => {
  state.activeSentence = null;
  listCard.style.display = 'block';
  analysisCard.style.display = 'none';
  renderSentenceList();
};

setMode(state.mode);
renderChapterPicker();
renderSentenceList();
if (linkedComposition) openComposition(linkedComposition.id);
else if (linkedSentence) openSentence(linkedSentence.id);
