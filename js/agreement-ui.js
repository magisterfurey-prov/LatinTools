// The Adjective Agreement exercise on the Grammar Exercises page (the questions and marking are in agreement.js).
//
// The student picks an adjective from the book's vocabulary, and the chapters the nouns come from (as on the other
// pages, none is picked at first). A noun comes up in one of its forms, and the student types the form of the
// adjective that agrees with it in gender, number and case. A right answer adds one to the score and offers Next; a
// wrong answer ends the attempt, and Try again starts a new one at 0. The best score is the high score, for the whole
// book whichever chapters are picked.
//
// `tracker` is for the version with accounts: { load() -> { best, exp, cap }, record(score) -> the server's answer },
// which keeps the high score and pays exp. Without one the high score is kept in this browser.
import {
  adjectivesOf, nounPool, nounChapters, makeQuestion, fits, checkAnswer, readingsOf, describeReadings, describeCells,
  describeGenders,
} from './agreement.js';
import { insertAtCursor, sameLatin, parseChapterList, formatChapterList } from './util.js';

const MACRONS = ['ā', 'ē', 'ī', 'ō', 'ū'];
const HIGH_KEY = 'latin-agreement-high-v1';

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

// The noun as the vocabulary lists it, for the line under the question: "mīles, mīlitis, m. — soldier".
function entryLine(noun) {
  return `${noun.latin}, ${noun.genitive}, ${noun.gender} — ${noun.english}`;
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

export async function renderAgreement(area, { book, vocab, word = null, chapters = null, onWord = () => {}, onChapters = () => {}, tracker = null }) {
  const adjectives = adjectivesOf(vocab);
  const CHAPTERS = nounChapters(vocab);
  if (!adjectives.length || !CHAPTERS.length) {
    area.innerHTML = '<h2>Adjective Agreement</h2><div class="empty-state">No vocabulary words fit this exercise yet.</div>';
    return;
  }

  const wordIndex = word ? adjectives.findIndex(a => a.entry.latin === word || sameLatin(a.entry.latin.split(',')[0], word.split(',')[0])) : -1;
  let adj = adjectives[Math.max(0, wordIndex)];
  let selected = parseChapterList(chapters, CHAPTERS);   // the chapters the nouns come from (`chapters` is the link's text)
  let pool = nounPool(vocab, selected);
  let ready = false;            // the first noun has been asked (until then the high score may still be loading)
  let question = null;
  let score = 0;
  let high = tracker ? 0 : localHigh(book.id);
  let sent = 0;                 // the highest score the server has been told
  let expInfo = null;           // { exp, cap }, with accounts
  let phase = 'asking';         // 'asking', 'right' (waiting for Next) or 'over' (waiting for Try again)

  area.innerHTML = `
    <h2>Adjective Agreement</h2>
    <p>A noun appears in one of its forms. Choose the chapters its nouns come from, pick an adjective, then type the form
      of it that agrees with the noun in gender, number, and case. Get it right and click Next for another noun; a wrong
      answer ends your attempt, and your score starts again at 0. The noun is in the nominative, genitive, dative,
      accusative, or ablative.</p>
    <div class="agree-label">Nouns from these chapters:</div>
    <div class="chapter-picker" id="agreeChapters"></div>
    <div class="chart-toolbar">
      <label for="agreeAdj">Adjective:</label>
      <select id="agreeAdj"></select>
    </div>
    <div class="agree-stats">
      <span>Score: <strong id="agreeScore">0</strong></span>
      <span>High score: <strong id="agreeHigh">0</strong></span>
      <span id="agreeExp"></span>
    </div>
    <div class="agree-question">
      <div class="agree-noun latin" id="agreeNoun"></div>
      <div class="agree-entry" id="agreeEntry"></div>
    </div>
    <form class="typed-answer" id="agreeForm" autocomplete="off">
      <input type="text" id="agreeInput" class="latin" aria-label="The adjective, in the form that agrees with the noun"
        autocomplete="off" spellcheck="false" autocapitalize="off" autocorrect="off" disabled>
      <button type="submit" id="agreeCheck" disabled>Check</button>
    </form>
    <div class="typed-macrons" id="agreeMacrons"><span class="legend" style="margin:0;">Insert macron:</span></div>
    <div class="agree-feedback" id="agreeFeedback" aria-live="polite"></div>
    <div class="agree-actions" id="agreeActions"></div>
    <div class="legend">Macrons are optional, except where a macron is the only difference between two forms of the adjective
      (bona / bonā), where it must be typed. The high score is for the whole book, whichever chapters are picked.</div>`;

  const $ = id => area.querySelector('#' + id);
  const select = $('agreeAdj'), input = $('agreeInput'), checkBtn = $('agreeCheck'), feedback = $('agreeFeedback'), actions = $('agreeActions');
  // The page may draw another chart in this area while the high score loads or an answer is being sent.
  const alive = () => select.isConnected;
  adjectives.forEach((a, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${a.entry.latin} — ${a.entry.english}`;
    select.appendChild(opt);
  });
  select.value = adjectives.indexOf(adj);
  MACRONS.forEach(ch => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary latin';
    btn.textContent = ch;
    btn.onclick = () => insertAtCursor(input, ch);
    btn.disabled = true;
    $('agreeMacrons').appendChild(btn);
  });
  onChapters(formatChapterList(selected, CHAPTERS));   // a link's chapters, tidied
  onWord(adj.entry.latin);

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

  // A noun already on the screen stays until it is answered (no re-rolling for an easier one); the next ones come from
  // the new chapters. With no noun on the screen (none had been picked), the first one comes now.
  function chooseChapters(next) {
    selected = next;
    pool = nounPool(vocab, selected);
    onChapters(formatChapterList(selected, CHAPTERS));
    drawChapters();
    if (ready && !question) ask();
  }

  function drawStats() {
    $('agreeScore').textContent = score;
    $('agreeHigh').textContent = high;
    $('agreeExp').textContent = expInfo ? `Exp from this exercise: ${expInfo.exp} of ${expInfo.cap}` : '';
  }

  // A new noun, and the box ready for the answer.
  function ask() {
    phase = 'asking';
    if (!pool.length) { showNoChapters(); return; }
    question = makeQuestion(pool, adj, Math.random, question);
    $('agreeNoun').textContent = question.form;
    $('agreeEntry').textContent = `from ${entryLine(question.noun)}`;
    input.value = '';
    input.disabled = false;
    input.className = 'latin';
    checkBtn.disabled = false;
    area.querySelectorAll('#agreeMacrons button').forEach(b => { b.disabled = false; });
    feedback.className = 'agree-feedback';
    feedback.innerHTML = '';
    actions.innerHTML = '';
    drawStats();
    input.focus();
  }

  // No chapter is picked, so there is no noun to ask about.
  function showNoChapters() {
    question = null;
    $('agreeNoun').textContent = '';
    $('agreeEntry').textContent = 'Pick at least one chapter above to get a noun.';
    input.value = '';
    input.disabled = true;
    input.className = 'latin';
    checkBtn.disabled = true;
    area.querySelectorAll('#agreeMacrons button').forEach(b => { b.disabled = true; });
    feedback.className = 'agree-feedback';
    feedback.innerHTML = '';
    actions.innerHTML = '';
    drawStats();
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

  function endButton(label, handler) {
    actions.innerHTML = '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'agreeNext';
    btn.textContent = label;
    btn.onclick = handler;
    actions.appendChild(btn);
    btn.focus();
  }

  function lockForm(state) {
    input.disabled = true;
    input.classList.add(state);
    checkBtn.disabled = true;
    area.querySelectorAll('#agreeMacrons button').forEach(b => { b.disabled = true; });
  }

  function submit() {
    if (phase !== 'asking' || !question) return;
    const typed = input.value;
    const result = checkAnswer(typed, adj, question);

    if (result.status === 'blank') { input.focus(); return; }

    if (result.status === 'not-form') {
      feedback.className = 'agree-feedback note';
      feedback.innerHTML = /\s/.test(typed.trim())
        ? 'Type just the adjective, without the noun.'
        : `“${esc(typed.trim())}” isn't a form of ${esc(adj.entry.latin.split(',')[0])}. Check the spelling; this doesn't count as a miss.`;
      input.focus();
      return;
    }

    if (result.status === 'correct') {
      phase = 'right';
      score += 1;
      lockForm('correct');
      const others = new Map([...result.answers].filter(([form]) => form !== result.form));
      feedback.className = 'agree-feedback correct';
      feedback.innerHTML = `
        <div class="agree-verdict">✓ <span class="latin">${esc(question.form)} ${esc(result.form)}</span></div>
        <div>${nounLine(question)}; ${esc(result.form)} is ${describeCells(result.cells)}.</div>
        ${others.size ? `<div>Also correct: ${answerList(others)}.</div>` : ''}
        <div id="agreeBonus"></div>`;
      const newHigh = score > high;
      if (newHigh) high = score;
      drawStats();
      endButton('Next', ask);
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

    // wrong: the attempt is over
    phase = 'over';
    lockForm('incorrect');
    const ended = score;
    feedback.className = 'agree-feedback incorrect';
    feedback.innerHTML = `
      <div class="agree-verdict">✗ Not quite.</div>
      <div>${nounLine(question)}, so the adjective must be ${answerList(result.answers)}.</div>
      <div>You typed <span class="latin">${esc(typed.trim())}</span>, which is ${describeCells(result.typedCells)}.${result.macron ? ' Where a macron is the only difference between two forms, it has to be typed.' : ''}</div>
      <div>Your attempt ended with a score of ${ended}.</div>`;
    endButton('Try again', () => { score = 0; ask(); });
    reportHigh();   // a high score that could not be sent earlier goes now
  }

  $('agreeForm').onsubmit = e => { e.preventDefault(); submit(); };

  select.onchange = () => {
    adj = adjectives[Number(select.value)];
    onWord(adj.entry.latin);
    if (!question) return;   // still loading: the first noun will be asked with this adjective
    // The same noun stays until it is answered (no re-rolling for an easier one), unless the new adjective has no
    // form for it (paucī has no singular).
    if (phase === 'asking' && !fits(adj, question)) { ask(); return; }
    if (phase === 'asking') { feedback.className = 'agree-feedback'; feedback.innerHTML = ''; input.focus(); }
  };

  if (tracker) {
    const info = await tracker.load();
    if (!alive()) return;
    if (info) { high = info.best; sent = info.best; expInfo = { exp: info.exp, cap: info.cap }; }
  }
  drawChapters();
  ready = true;
  ask();
}
