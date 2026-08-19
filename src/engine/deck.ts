import type { Card, MissionDef } from '../types.js';
import { getSentencesForPhase } from '../content/sentences.js';
import { getSightWordsByLevel } from '../content/sight-words.js';
import { getPassagesForPhase } from '../content/passages.js';
import { getVocabularyForPhase } from '../content/vocabulary.js';
import { getClozeForPhase } from '../content/cloze-sentences.js';

/** Pick n random items from arr using the seeded rand function */
function pickRandom<T>(arr: T[], n: number, rand: () => number): T[] {
  const shuffled = [...arr].sort(() => rand() - 0.5);
  return shuffled.slice(0, n);
}

export function buildDeckForMission(mission: MissionDef, rand: () => number): Card[] {
  const deck: Card[] = [];

  // ── Sight words (every phase gets them, level scales with phase) ──
  const sightLevel = mission.phase === 'hatchling-hatchery' ? 1
    : mission.phase === 'bone-builder-basin' ? 1
    : mission.phase === 'swamp-of-digraphs' ? 2
    : mission.phase === 'volcano-of-long-vowels' ? 3
    : mission.phase === 'raptor-story-ridge' ? 3
    : 4;
  const sightWords = getSightWordsByLevel(sightLevel);
  for (const sw of pickRandom(sightWords, Math.min(6, sightWords.length), rand)) {
    deck.push({
      id: `sight_${sw.word}`,
      kind: 'sightWord',
      promptText: 'Find the word',
      word: sw.word,
      skill: 'sight-word-recognition',
      box: 0,
      nextDueMs: 0,
      seen: 0,
      correct: 0,
    });
  }

  // ── Sentence reading (every phase) ──
  const sentences = getSentencesForPhase(mission.phase);
  const sentenceSkill = mission.phase === 'hatchling-hatchery' ? 'simple-sentence-reading'
    : mission.phase === 'bone-builder-basin' ? 'simple-sentence-reading'
    : mission.phase === 'swamp-of-digraphs' ? 'digraph-sentence-reading'
    : mission.phase === 'volcano-of-long-vowels' ? 'long-vowel-sentence-reading'
    : mission.phase === 'raptor-story-ridge' ? 'passage-fluency'
    : 'advanced-passage-reading' as const;
  for (const s of pickRandom(sentences, Math.min(6, sentences.length), rand)) {
    deck.push({
      id: `sent_${s.sentence.slice(0, 20).replace(/\s/g, '_')}`,
      kind: 'sentenceRead',
      promptText: 'Read the sentence',
      sentence: s.sentence,
      answer: s.answer,
      categories: [s.answer, ...s.distractors],
      skill: sentenceSkill,
      box: 0,
      nextDueMs: 0,
      seen: 0,
      correct: 0,
    });
  }

  // ── Cloze / sentence complete (every phase) ──
  const cloze = getClozeForPhase(mission.phase);
  for (const c of pickRandom(cloze, Math.min(5, cloze.length), rand)) {
    deck.push({
      id: `cloze_${c.answer}_${c.sentence.slice(0, 15).replace(/\s/g, '_')}`,
      kind: 'sentenceComplete',
      promptText: 'Fill in the blank',
      sentence: c.sentence,
      answer: c.answer,
      categories: [c.answer, ...c.distractors],
      skill: 'sentence-completion',
      box: 0,
      nextDueMs: 0,
      seen: 0,
      correct: 0,
    });
  }

  // ── Passages + comprehension (Phase 2+) ──
  const passages = getPassagesForPhase(mission.phase);
  if (passages.length > 0) {
    const passageSkill = mission.phase === 'raptor-story-ridge' ? 'passage-fluency'
      : mission.phase === 'dino-discovery-lab' ? 'advanced-passage-reading'
      : sentenceSkill;
    const passageCount = mission.phase === 'raptor-story-ridge' || mission.phase === 'dino-discovery-lab' ? 4 : 3;
    for (const p of pickRandom(passages, Math.min(passageCount, passages.length), rand)) {
      deck.push({
        id: `pass_${p.id}`,
        kind: 'passageRead',
        promptText: 'Read and answer',
        sentence: p.text,
        question: p.question,
        answer: p.answer,
        categories: [p.answer, ...p.distractors],
        questionType: p.questionType,
        skill: passageSkill,
        box: 0,
        nextDueMs: 0,
        seen: 0,
        correct: 0,
      });

      deck.push({
        id: `comp_${p.id}`,
        kind: 'comprehensionQ',
        promptText: 'Answer the question',
        sentence: p.text,
        question: p.question,
        answer: p.answer,
        categories: [p.answer, ...p.distractors],
        questionType: p.questionType,
        skill: 'story-comprehension',
        box: 0,
        nextDueMs: 0,
        seen: 0,
        correct: 0,
      });
    }
  }

  // ── Vocabulary (Phase 2+) ──
  const vocab = getVocabularyForPhase(mission.phase);
  if (vocab.length > 0) {
    const vocabCount = mission.phase === 'dino-discovery-lab' ? 6 : 4;
    for (const v of pickRandom(vocab, Math.min(vocabCount, vocab.length), rand)) {
      const otherDefs = vocab
        .filter((ov) => ov.word !== v.word)
        .map((ov) => ov.definition)
        .slice(0, 2);
      deck.push({
        id: `vocab_${v.word}`,
        kind: 'vocabularyTap',
        promptText: 'What does this word mean?',
        word: v.word,
        definition: v.definition,
        categories: [v.definition, ...otherDefs],
        skill: 'vocabulary-in-context',
        box: 0,
        nextDueMs: 0,
        seen: 0,
        correct: 0,
      });
    }
  }

  return deck;
}

export function pickNextItem(deck: Card[], tNow: number, rand: () => number): Card {
  const due = deck.filter((d) => d.nextDueMs <= tNow);
  const pool = due.length
    ? due
    : [...deck].sort((a, b) => a.nextDueMs - b.nextDueMs).slice(0, 5);
  pool.sort((a, b) => a.box - b.box || a.nextDueMs - b.nextDueMs);
  const top = pool.slice(0, 3);
  return top[Math.floor(rand() * top.length)];
}
