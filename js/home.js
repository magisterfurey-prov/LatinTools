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
set('translateTileText', `Name each word's part of speech, then tag case, number, gender, ${tagged}, agreement, and syntactic role for ${sentences.filter(s => !s.bonus).length} practice sentences and a bonus verse from the Latin Vulgate in every chapter, or translate ${compositions.length} English sentences into Latin.`);
const sourceNote = BOOK.id === 1
  ? 'Textbook sentences quoted briefly and attributed; bonus verses from the Latin Vulgate; all other content is original practice material.'
  : 'Bonus verses are from the Latin Vulgate; all other practice sentences are original compositions.';
set('footerText', `Built for Latin for the New Millennium, ${BOOK.name} (${chapters}). ${sourceNote}`);
