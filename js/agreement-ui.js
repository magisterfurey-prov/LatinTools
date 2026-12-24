// The Adjective Agreement section of the Grammar Exercises page (the questions and marking are in agreement.js).
//
// Practice: the student picks an adjective from the book's vocabulary and the chapters the nouns come from (none at first,
// as on the other pages), and a noun from those chapters comes up in one of its forms. The student types the form of the adjective that agrees with it in gender, number and case, and clicks
// Next for another noun. Nothing is scored and no exp is given.
//
// The challenge (the "Adjective Agreement Challenge" button): the student picks the chapters the words come from (none
// at first, as on the other pages) and clicks Start Challenge. Every round then gives a noun and an adjective as the
// dictionary lists it, both from those chapters, a new adjective each round, and the student types the form of that
// adjective that agrees with the noun. A right answer adds one to the streak and offers Next; a wrong answer ends the streak. The
// best streak is the high score, for the whole book whichever chapters are picked.
//
// `tracker` is for the version with accounts: { load() -> { best, exp, cap }, record(score) -> the server's answer },
// which keeps the challenge's high score and pays exp for it. Without one the high score is kept in this browser.
import {
  adjectivesOf, adjectiveChapters, nounPool, nounChapters, makeQuestion, makeChallenge, fits, checkAnswer, readingsOf, describeReadings,
  describeCells, describeGenders,
} from './agreement.js';
import { insertAtCursor, sameLatin, parseChapterList, formatChapterList } from './util.js';

const MACRONS = ['ā', 'ē', 'ī', 'ō', 'ū'];
const HIGH_KEY = 'latin-agreement-challenge-high-v1';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function localHigh(book) {
  try { return Number((JSON.parse(localStorage.getItem(HIGH_KEY)) || {})[book]) || 0; } catch (e) { return 0; }
}
function saveLocalHigh(book, value) {
  try {
    const all = JSON.parse(localStorage.getItem(HIGH_KEY)) || {};
    all[book] = value;
    localStorage.setItem(HIGH_KEY, JSON.stringify(all));
  } catch (e) {}
}

// The noun as the vocabulary lists it, for the line under the question: "mīles, mīlitis — soldier". The gender is
// left out on purpose: knowing it is part of the exercise (the feedback gives it after the answer).
function entryLine(noun) {
  return `${noun.latin}, ${noun.genitive} — ${noun.english}`;
}

// "mīlitibus is dative/ablative plural of mīles (masculine)"
function nounLine(question) {
  const readings = describeReadings(readingsOf(question));
  const of = question.form === question.noun.latin ? '' : ` of ${esc(question.noun.latin)}`;
  return `${esc(question.form)} is ${readings}${of} (${describeGenders(question.noun)})`;
}

// "bonī (masculine nominative plural) or bonōs (masculine accusative plural)"
function answerList(answers) {
  return [...answers].map(([form, cells]) => `<strong class="latin">${esc(form)}</strong> (${describeCells(cells)})`).join(' or ');
}

const MACRON_NOTE = 'Macrons are optional, except where a macron is the only difference between two forms of the adjective '
  + '(bona / bonā), where it must be typed.';

// The answer box, the macron buttons and the places for the verdict and for Next: the same in practice and in the challenge.
// The box starts locked; the first noun unlocks it.
const ANSWER_FORM = `
    <form class="typed-answer" id="agreeForm" autocomplete="off">
      <input type="text" id="agreeInput" class="latin" aria-label="The adjective, in the form that agrees with the noun"
        autocomplete="off" spellcheck="false" autocapitalize="off" autocorrect="off" disabled>
      <button type="submit" id="agreeCheck" disabled>Check</button>
    </form>
    <div class="typed-macrons" id="agreeMacrons"><span class="legend" style="margin:0;">Insert macron:</span></div>
    <div class="agree-feedback" id="agreeFeedback" aria-live="polite"></div>
    <div class="agree-actions" id="agreeActions"></div>`;

export async function renderAgreement(area, {
  book, vocab, word = null, challenge = false, chapters = null,
  onWord = () => {}, onChapters = () => {}, onChallenge = () => {}, tracker = null,
}) {
  const adjectives = adjectivesOf(vocab);
  const CHAPTERS = nounChapters(vocab);
  if (!adjectives.length || !CHAPTERS.length) {
    area.innerHTML = '<h2>Adjective Agreement</h2><div class="empty-state">No vocabulary words fit this exercise yet.</div>';
    return;
  }

  // The page may draw another chart in this area (or this exercise again) while the high score loads or an answer is
  // being sent: then what is waiting for an answer has nothing left to update.
  const token = {};
  area._agreementRender = token;
  const alive = () => area._agreementRender === token && area.querySelector('.agree-root') !== null;
  const $ = id => area.querySelector('#' + id);

  const wordIndex = word ? adjectives.findIndex(a => a.entry.latin === word || sameLatin(a.entry.latin.split(',')[0], word.split(',')[0])) : -1;
  let practiceAdj = adjectives[Math.max(0, wordIndex)];
  let selected = parseChapterList(chapters, CHAPTERS);   // the chapters picked, shared by practice and the challenge (`chapters` is the link's text)
  let pool = nounPool(vocab, selected);                  // the nouns from them, for both ...
  let chalAdjectives = adjectivesOf(vocab, selected);    // ... and the adjectives, for the challenge
  let mode = 'practice';        // 'practice', 'setup' (the challenge's chapters) or 'challenge'
  let high = tracker ? 0 : localHigh(book.id);
  let sent = 0;                 // the highest score the server has been told
  let expInfo = null;           // { exp, cap }, with accounts
  let loaded = !tracker;        // with accounts, the high score is fetched when the challenge is first opened
  let score = 0;                // the challenge's streak
  let question = null;
  let chalAdj = null;           // the adjective of the challenge's current round
  let phase = 'asking';         // 'asking', 'right' (waiting for Next) or 'over' (waiting for Try again, or for Next in practice)

  // ---------- Parts both modes use ----------

  function drawStats() {
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };
    set('agreeScore', score);
    set('agreeHigh', high);
    set('agreeExp', expInfo ? `Exp from this exercise: ${expInfo.exp} of ${expInfo.cap}` : '');
  }

  function wireAnswerForm() {
    MACRONS.forEach(ch => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary latin';
      btn.textContent = ch;
      btn.onclick = () => insertAtCursor($('agreeInput'), ch);
      btn.disabled = true;
      $('agreeMacrons').appendChild(btn);
    });
    $('agreeForm').onsubmit = e => { e.preventDefault(); submit(); };
  }

  function setFormLocked(locked, state = '') {
    const input = $('agreeInput');
    input.disabled = locked;
    input.className = state ? `latin ${state}` : 'latin';
    $('agreeCheck').disabled = locked;
    area.querySelectorAll('#agreeMacrons button').forEach(b => { b.disabled = locked; });
  }

  // The noun (and, in the challenge, the adjective) of the current question, and the box ready for the answer.
  function showQuestion() {
    $('agreeNoun').textContent = question.form;
    $('agreeEntry').textContent = `from ${entryLine(question.noun)}`;
    if (mode === 'challenge') {
      $('agreeAdjForm').textContent = chalAdj.entry.latin;
      $('agreeAdjGloss').textContent = `— ${chalAdj.entry.english}`;
    }
    $('agreeInput').value = '';
    setFormLocked(false);
    $('agreeFeedback').className = 'agree-feedback';
    $('agreeFeedback').innerHTML = '';
    $('agreeActions').innerHTML = '';
    drawStats();
    $('agreeInput').focus();
  }

  // Buttons under the verdict: [[label, handler, true if it is a secondary button], ...]; the first has the focus.
  function endButtons(buttons) {
    const actions = $('agreeActions');
    actions.innerHTML = '';
    buttons.forEach(([label, handler, secondary], i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      if (i === 0) btn.id = 'agreeNext';
      if (secondary) btn.className = 'secondary';
      btn.textContent = label;
      btn.onclick = handler;
      actions.appendChild(btn);
      if (i === 0) btn.focus();
    });
  }

  // Tells the server about a new high score (with accounts), or keeps it in this browser.
  async function reportHigh() {
    if (!tracker) { saveLocalHigh(book.id, high); return null; }
    if (high <= sent) return null;
    const asked = high;
    const result = await tracker.record(asked);
    if (!alive()) return result;
    if (result) {
      sent = Math.max(sent, asked);
      if (typeof result.best === 'number') high = Math.max(high, result.best);
      if (result.agreement) expInfo = { exp: result.agreement.exp, cap: result.agreement.cap };
      drawStats();
    }
    return result;
  }

  // Marks the answer in the box. In practice nothing is counted; in the challenge a right answer adds to the streak
  // (and may be a new high score) and a wrong one ends it.
  function submit() {
    if (phase !== 'asking' || !question) return;
    const inChallenge = mode === 'challenge';
    const adjective = inChallenge ? chalAdj : practiceAdj;
    const typed = $('agreeInput').value;
    const result = checkAnswer(typed, adjective, question);
    const feedback = $('agreeFeedback');

    if (result.status === 'blank') { $('agreeInput').focus(); return; }

    if (result.status === 'not-form') {
      feedback.className = 'agree-feedback note';
      feedback.innerHTML = /\s/.test(typed.trim())
        ? 'Type just the adjective, without the noun.'
        : `“${esc(typed.trim())}” isn't a form of ${esc(adjective.entry.latin.split(',')[0])}. Check the spelling; this doesn't count as a miss.`;
      $('agreeInput').focus();
      return;
    }

    if (result.status === 'correct') {
      phase = 'right';
      setFormLocked(true, 'correct');
      const others = new Map([...result.answers].filter(([form]) => form !== result.form));
      feedback.className = 'agree-feedback correct';
      feedback.innerHTML = `
        <div class="agree-verdict">✓ <span class="latin">${esc(question.form)} ${esc(result.form)}</span></div>
        <div>${nounLine(question)}; ${esc(result.form)} is ${describeCells(result.cells)}.</div>
        ${others.size ? `<div>Also correct: ${answerList(others)}.</div>` : ''}
        <div id="agreeBonus"></div>`;
      if (!inChallenge) { endButtons([['Next', askPractice]]); return; }
      score += 1;
      const newHigh = score > high;
      if (newHigh) high = score;
      drawStats();
      endButtons([['Next', askChallenge]]);
      if (newHigh) {
        const bonus = $('agreeBonus');
        bonus.textContent = 'New high score!';
        reportHigh().then(answer => {
          if (!alive() || !bonus.isConnected) return;
          if (!answer) bonus.textContent = tracker ? 'New high score! (It could not be saved yet; it will be sent with your next answer.)' : 'New high score!';
          else if (answer.expGained > 0) bonus.textContent = `New high score! +${answer.expGained} exp`;
          else if (answer.agreement && answer.agreement.exp >= answer.agreement.cap) bonus.textContent = `New high score! (You have earned all ${answer.agreement.cap} exp this exercise gives.)`;
        });
      }
      return;
    }

    // wrong
    phase = 'over';
    setFormLocked(true, 'incorrect');
    const ended = score;
    feedback.className = 'agree-feedback incorrect';
    feedback.innerHTML = `
      <div class="agree-verdict">✗ Not quite.</div>
      <div>${nounLine(question)}, so the adjective must be ${answerList(result.answers)}.</div>
      <div>You typed <span class="latin">${esc(typed.trim())}</span>, which is ${describeCells(result.typedCells)}.${result.macron ? ' Where a macron is the only difference between two forms, it has to be typed.' : ''}</div>
      ${inChallenge ? `<div>Your streak ended at ${ended}.</div>` : ''}`;
    if (!inChallenge) { endButtons([['Next', askPractice]]); return; }
    endButtons([['Try again', () => { score = 0; askChallenge(); }], ['Change chapters', showSetup, true]]);
    reportHigh();   // a high score that could not be sent earlier goes now
  }

  // ---------- Practice ----------

  function showPractice() {
    mode = 'practice';
    question = null;
    onChallenge(false);
    area.innerHTML = `
      <div class="agree-root">
        <h2>Adjective Agreement</h2>
        <p>A noun appears in one of its forms. Choose the chapters its nouns come from, pick an adjective, then type the form
          of it that agrees with the noun in gender, number, and case. Get it right and click Next for another noun. The noun
          is in the nominative, genitive, dative, accusative, or ablative.</p>
        <div class="agree-offer">
          <button type="button" id="agreeChallengeBtn">Adjective Agreement Challenge</button>
          <span class="legend">${tracker
            ? 'A new adjective every round, a streak that ends at the first wrong answer, and exp for a new high score.'
            : 'A new adjective every round, and a streak that ends at the first wrong answer. Your best streak is kept as your high score.'}</span>
        </div>
        <div class="agree-label">Nouns from these chapters:</div>
        <div class="chapter-picker" id="agreeChapters"></div>
        <div class="chart-toolbar">
          <label for="agreeAdj">Adjective:</label>
          <select id="agreeAdj"></select>
        </div>
        <div class="agree-question">
          <div class="agree-noun latin" id="agreeNoun"></div>
          <div class="agree-entry" id="agreeEntry"></div>
        </div>
        ${ANSWER_FORM}
        <div class="legend">${MACRON_NOTE}</div>
      </div>`;
    const select = $('agreeAdj');
    adjectives.forEach((a, i) => {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = `${a.entry.latin} — ${a.entry.english}`;
      select.appendChild(opt);
    });
    select.value = adjectives.indexOf(practiceAdj);
    select.onchange = () => {
      practiceAdj = adjectives[Number(select.value)];
      onWord(practiceAdj.entry.latin);
      if (!question) return;   // no chapter picked yet: nothing to ask
      // The same noun stays until it is answered (no re-rolling for an easier one), unless the new adjective has no
      // form for it (paucī has no singular).
      if (phase === 'asking' && !fits(practiceAdj, question)) { askPractice(); return; }
      if (phase === 'asking') { $('agreeFeedback').className = 'agree-feedback'; $('agreeFeedback').innerHTML = ''; $('agreeInput').focus(); }
    };
    $('agreeChallengeBtn').onclick = openChallenge;
    wireAnswerForm();
    onWord(practiceAdj.entry.latin);
    onChapters(formatChapterList(selected, CHAPTERS));   // a link's chapters, tidied
    drawChapters();
    askPractice();
  }

  function askPractice() {
    phase = 'asking';
    if (!pool.length) { showNoChapters(); return; }
    question = makeQuestion(pool, practiceAdj, Math.random, question);
    showQuestion();
  }

  // Practice with no chapter picked: there is no noun to ask about.
  function showNoChapters() {
    question = null;
    $('agreeNoun').textContent = '';
    $('agreeEntry').textContent = 'Pick at least one chapter above to get a noun.';
    $('agreeInput').value = '';
    setFormLocked(true);
    $('agreeFeedback').className = 'agree-feedback';
    $('agreeFeedback').innerHTML = '';
    $('agreeActions').innerHTML = '';
  }

  // ---------- The challenge ----------

  // With accounts the high score is fetched the first time the challenge is opened.
  async function openChallenge() {
    if (!loaded) {
      area.innerHTML = '<div class="agree-root"><h2>Adjective Agreement Challenge</h2><p class="legend">Loading…</p></div>';
      const info = await tracker.load();
      if (!alive()) return;
      if (info) { high = info.best; sent = info.best; expInfo = { exp: info.exp, cap: info.cap }; }
      loaded = true;
    }
    showSetup();
  }

  // The chapters the nouns come from, and the button that starts the challenge (shown once a chapter is picked).
  function showSetup() {
    mode = 'setup';
    score = 0;
    question = null;
    chalAdj = null;
    onChallenge(true);
    onChapters(formatChapterList(selected, CHAPTERS));   // a link's chapters, tidied
    const cap = expInfo ? expInfo.cap : 250;
    area.innerHTML = `
      <div class="agree-root">
        <h2>Adjective Agreement Challenge</h2>
        <p>You get a noun in one of its forms and an adjective as the dictionary gives it, both from the chapters you pick.
          Type the form of that adjective that agrees with the noun in gender, number, and case. After every right answer
          you get a new noun and a new adjective; a wrong answer ends your streak. ${tracker
            ? `Each answer past your high score earns 1 exp, up to ${cap} exp in all (both books together).`
            : 'Your best streak is kept in this browser as your high score.'}</p>
        <div class="agree-label">Nouns and adjectives from these chapters:</div>
        <div class="chapter-picker" id="agreeChapters"></div>
        <div class="agree-stats">
          <span>High score: <strong id="agreeHigh">${high}</strong></span>
          <span id="agreeExp"></span>
        </div>
        <div class="agree-actions" id="agreeSetupActions"></div>
        <div class="legend" id="agreeSetupNote"></div>
        <div class="legend">The high score is for the whole book, whichever chapters are picked.</div>
      </div>`;
    drawChapters();
    drawSetupActions();
    drawStats();
  }

  // The chapter chips, as on the Vocabulary and Translation pages: All, then one for each chapter.
  function drawChapters() {
    const picker = $('agreeChapters');
    picker.innerHTML = '';
    const chip = (label, isSelected, onclick) => {
      const el = document.createElement('div');
      el.className = 'chapter-chip' + (isSelected ? ' selected' : '');
      el.textContent = label;
      el.onclick = onclick;
      picker.appendChild(el);
    };
    chip('All', selected.size === CHAPTERS.length, () => chooseChapters(selected.size === CHAPTERS.length ? new Set() : new Set(CHAPTERS)));
    CHAPTERS.forEach(ch => chip(`Ch. ${ch}`, selected.has(ch), () => {
      const next = new Set(selected);
      if (next.has(ch)) next.delete(ch); else next.add(ch);
      chooseChapters(next);
    }));
  }

  function chooseChapters(next) {
    selected = next;
    pool = nounPool(vocab, selected);
    chalAdjectives = adjectivesOf(vocab, selected);
    onChapters(formatChapterList(selected, CHAPTERS));
    drawChapters();
    if (mode === 'setup') { drawSetupActions(); return; }
    // Practice: a noun on the screen that is not from the picked chapters is replaced (nothing is scored there, so there
    // is nothing to gain by re-rolling). After an answer, the next noun comes from the new chapters.
    if (phase === 'asking' && !(question && pool.some(n => n.latin === question.noun.latin && n.genitive === question.noun.genitive))) askPractice();
  }

  // "4–5, 7, 10–16": chapter numbers as a short list.
  function chapterList(chapterNumbers) {
    const runs = [];
    for (const ch of chapterNumbers) {
      const run = runs[runs.length - 1];
      if (run && ch === run[1] + 1) run[1] = ch; else runs.push([ch, ch]);
    }
    return runs.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
  }

  // Start Challenge appears once the chapters picked have at least one noun and one adjective. Some chapters have no
  // adjectives (Level 1's first three, for one), so a pick of those alone cannot start.
  function drawSetupActions() {
    const actions = $('agreeSetupActions');
    actions.innerHTML = '';
    const button = (id, label, handler, secondary) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = id;
      if (secondary) btn.className = 'secondary';
      btn.textContent = label;
      btn.onclick = handler;
      actions.appendChild(btn);
    };
    if (selected.size > 0 && chalAdjectives.length > 0) button('agreeStart', 'Start Challenge', startChallenge, false);
    else {
      const hint = document.createElement('div');
      hint.className = 'legend';
      hint.id = 'agreeSetupHint';
      hint.textContent = selected.size === 0
        ? 'Pick at least one chapter to start the challenge.'
        : `The chapters picked have no adjectives. Add one that does: Ch. ${chapterList(adjectiveChapters(vocab))}.`;
      actions.appendChild(hint);
    }
    button('agreeBack', 'Back to practice', showPractice, true);
    const note = $('agreeSetupNote');
    if (note) note.textContent = selected.size > 0 && chalAdjectives.length === 1
      ? `The chapters picked have only one adjective (${chalAdjectives[0].entry.latin.split(',')[0]}), so every round will use it.` : '';
  }

  function startChallenge() {
    mode = 'challenge';
    score = 0;
    question = null;
    chalAdj = null;
    const list = (formatChapterList(selected, CHAPTERS) || '').replace(/,/g, ', ').replace(/-/g, '–');
    area.innerHTML = `
      <div class="agree-root">
        <h2>Adjective Agreement Challenge</h2>
        <div class="legend">${selected.size === CHAPTERS.length ? 'Nouns and adjectives from every chapter' : `Nouns and adjectives from Ch. ${list}`}. Type the form of the adjective that agrees with the noun.</div>
        <div class="agree-stats">
          <span>Score: <strong id="agreeScore">0</strong></span>
          <span>High score: <strong id="agreeHigh">${high}</strong></span>
          <span id="agreeExp"></span>
        </div>
        <div class="agree-question">
          <div class="agree-noun latin" id="agreeNoun"></div>
          <div class="agree-entry" id="agreeEntry"></div>
          <div class="agree-adjective">Adjective: <span class="latin agree-adj-form" id="agreeAdjForm"></span> <span class="agree-adj-gloss" id="agreeAdjGloss"></span></div>
        </div>
        ${ANSWER_FORM}
        <div class="agree-leave"><button type="button" class="secondary" id="agreeLeave">Leave challenge</button></div>
        <div class="legend">${MACRON_NOTE}</div>
      </div>`;
    $('agreeLeave').onclick = showPractice;
    wireAnswerForm();
    askChallenge();
  }

  // A new noun and a new adjective.
  function askChallenge() {
    phase = 'asking';
    const round = makeChallenge(pool, chalAdjectives, Math.random, question ? { adj: chalAdj, question } : null);
    chalAdj = round.adj;
    question = round.question;
    showQuestion();
  }

  if (challenge) await openChallenge();
  else showPractice();
}
