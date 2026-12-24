import { BOOK, loadVocab, loadSentences, loadCompositions } from './book.js';

const [vocab, sentences, compositions] = await Promise.all([loadVocab(), loadSentences(), loadCompositions()]);
const lastChapter = Math.max(...vocab.map(v => v.chapter));
const chapters = `Chapters 1–${lastChapter}`;
const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };

document.title = `Latin Practice — LFNM ${BOOK.name}`;
set('bookTitle', `Latin for the New Millennium — ${BOOK.name}`);
set('bookIntro', `Practice vocabulary, grammar forms, and sentence analysis for ${chapters}. Pick a section below to get started.`);
set('vocabTileText', `Flashcards, a learning mode with multiple-choice and typed questions, a 20-question test, and derivative practice, organized by chapter. ${vocab.length} words across ${chapters}.`);
const tagged = BOOK.id === 1 ? 'person, tense' : 'person, tense, mood';
set('translateTileText', `Name each word's part of speech, then tag case, number, gender, ${tagged}, agreement, and syntactic role for ${sentences.length} practice sentences, or translate ${compositions.length} English sentences into Latin.`);
const sourceNote = BOOK.id === 1
  ? 'Textbook sentences quoted briefly and attributed; all other content is original practice material.'
  : 'All practice sentences are original compositions.';
set('footerText', `Built for Latin for the New Millennium, ${BOOK.name} (${chapters}). ${sourceNote}`);
