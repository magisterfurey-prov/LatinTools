// The Translation page's "English to Latin" exercise: one sentence with its answer box, what was wrong word by
// word, and the model answer. Which answers are right is decided in latin-match.js.
import { loadChartVocab } from './book.js';
import { insertAtCursor } from './util.js';
import { buildForms } from './latin-forms.js';
import { createMatcher } from './latin-match.js';

const PROGRESS_KEY = 'latin-compose-progress-v1';
const MACRONS = ['ā', 'ē', 'ī', 'ō', 'ū'];

// The sentences this browser has had right: { id: true }.
export function composedSentences() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; }
  catch (e) { return {}; }
}
function markComposed(id) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ ...composedSentences(), [id]: true })); } catch (e) {}
}

// Level 2 students also use every Level 1 word, so the forms come from both books there.
let matcher = null;
function loadMatcher() {
  if (!matcher) matcher = loadChartVocab().then(vocab => createMatcher(buildForms(vocab)));
  return matcher;
}

const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const count = (n, one, many) => (n === 1 ? one : many.replace('#', n));

// What was wrong, in the order it helps to fix it.
function problems(result) {
  const of = status => result.words.filter(w => w.status === status).length;
  const lines = [];
  if (of('form')) lines.push(count(of('form'), 'One word is the right word in the wrong form: check its ending.', '# words are the right words in the wrong form: check their endings.'));
  if (of('macron')) lines.push('Check the macrons: here a long mark is what tells two forms apart.');
  if (of('extra')) lines.push(count(of('extra'), 'One word does not belong.', '# words do not belong.'));
  if (result.missing) lines.push(count(result.missing, 'One word is missing.', '# words are missing.'));
  return lines.concat(result.hints);
}

// `onNext` opens the next sentence; `onCorrect` is told each time an answer is accepted.
export function renderComposition(area, sentence, { number, onNext = null, onCorrect = null }) {
  loadMatcher();   // the word lists are ready by the time the first answer is checked
  area.innerHTML = `
    <p class="pill">Chapter ${sentence.chapter} · Sentence ${number}</p>
    <p class="compose-english">${esc(sentence.english)}</p>
    <div class="translation-box">
      <label for="composeInput"><strong>Your Latin:</strong></label>
      <textarea id="composeInput" class="latin" lang="la" rows="2" placeholder="Type the sentence in Latin…"
        autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
      <div class="typed-macrons compose-macrons" id="composeMacrons"><span class="legend" style="margin:0;">Insert macron:</span></div>
      <button type="button" id="composeCheck" disabled>Check</button>
      <button type="button" class="secondary" id="composeReveal" disabled>Show Latin</button>
      ${onNext ? '<button type="button" class="secondary" id="composeNext">Next sentence &rarr;</button>' : ''}
      <div id="composeVerdict" class="translation-verdict" aria-live="polite"></div>
      <div id="composeModel" class="model-translation" style="display:none;"></div>
    </div>
    <div class="legend">Latin word order is free, within reason: keep a preposition in front of its noun, an adjective or
      genitive next to its noun, “nōn” just before the verb, and each clause’s words together. “You” means one person,
      and “you all” more than one. A subject such as “ego” or “tū” may be put in or left out. Macrons are optional,
      except where a long mark is the only thing that tells two forms apart (puella / puellā, venit / vēnit).</div>
  `;

  const $ = id => area.querySelector('#' + id);
  const input = $('composeInput'), checkBtn = $('composeCheck'), revealBtn = $('composeReveal');
  const verdict = $('composeVerdict'), model = $('composeModel');

  const modelShown = () => model.style.display === 'block';
  const showModel = () => {
    model.style.display = 'block';
    model.innerHTML = `<strong>Model answer:</strong> <span class="latin">${esc(sentence.latin)}</span>
      <div class="legend">Other word orders can be right too.</div>`;
    revealBtn.textContent = 'Hide Latin';
  };
  const hideModel = () => {
    model.style.display = 'none';
    model.innerHTML = '';
    revealBtn.textContent = 'Show Latin';
    revealBtn.disabled = !input.value.trim();
  };
  const clearVerdict = () => {
    verdict.className = 'translation-verdict';
    verdict.innerHTML = '';
  };

  input.addEventListener('input', () => {
    const empty = !input.value.trim();
    checkBtn.disabled = empty;
    if (!modelShown()) revealBtn.disabled = empty;   // Hide stays available while the answer is showing
    clearVerdict();
  });

  const check = async () => {
    const typed = input.value;
    if (!typed.trim()) return;
    const result = (await loadMatcher()).check(sentence, typed);
    if (input.value !== typed || !verdict.isConnected) return;   // edited or left while the words were loading
    if (result.correct) {
      verdict.className = 'translation-verdict matched';
      verdict.textContent = 'Optime!';
      markComposed(sentence.id);
      if (onCorrect) onCorrect();
      return;
    }
    verdict.className = 'translation-verdict missed';
    verdict.innerHTML = `
      <div class="compose-words latin">${result.words.map(w => `<span class="compose-word ${w.status}">${esc(w.text)}</span>`).join(' ')}</div>
      ${problems(result).map(line => `<div class="compose-problem">${esc(line)}</div>`).join('')}`;
  };

  checkBtn.onclick = check;
  input.addEventListener('keydown', e => {   // Enter checks; the answer is one sentence
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); check(); }
  });
  revealBtn.onclick = () => (modelShown() ? hideModel() : showModel());
  if (onNext) $('composeNext').onclick = onNext;

  MACRONS.forEach(ch => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary latin';
    btn.textContent = ch;
    btn.onclick = () => {
      insertAtCursor(input, ch);
      input.dispatchEvent(new Event('input'));
    };
    $('composeMacrons').appendChild(btn);
  });
}
