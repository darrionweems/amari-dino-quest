import type {
  Card,
  CardKind,
  MissionActivityPlan,
  MissionDef,
  SkillId,
  WordDef,
} from '../types.js';
import { getLettersBySet } from '../content/letters.js';
import { getWordsBySet } from '../content/words.js';
import { findRhymeFamilyForWord } from '../content/rhymes.js';
import { getSentencesForPhase } from '../content/sentences.js';
import { getSightWordsByLevel } from '../content/sight-words.js';
import { getPassagesForPhase } from '../content/passages.js';
import { getVocabularyForPhase } from '../content/vocabulary.js';
import { getClozeForPhase } from '../content/cloze-sentences.js';

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRepeated<T>(arr: T[], count: number, rand: () => number): T[] {
  if (arr.length === 0 || count <= 0) return [];
  const result: T[] = [];
  while (result.length < count) {
    result.push(...shuffle(arr, rand).slice(0, count - result.length));
  }
  return result;
}

function baseCard(id: string, kind: CardKind, skill: SkillId, promptText: string): Card {
  return {
    id,
    kind,
    skill,
    promptText,
    box: 0,
    nextDueMs: 0,
    seen: 0,
    correct: 0,
  };
}

function sightLevelForMission(mission: MissionDef): number {
  if (mission.phase === 'hatchling-hatchery' || mission.phase === 'bone-builder-basin') return 1;
  if (mission.phase === 'swamp-of-digraphs') return 2;
  if (mission.phase === 'volcano-of-long-vowels' || mission.phase === 'raptor-story-ridge') return 3;
  return 4;
}

function wordSortCategory(word: WordDef, skill: SkillId): { answer: string; options: string[] } {
  const raw = word.word.toLowerCase();
  if (skill === 'r-controlled-decoding') {
    const answer = raw.includes('ar') ? 'ar words' : raw.includes('or') ? 'or words' : 'er, ir, or ur words';
    return { answer, options: ['ar words', 'or words', 'er, ir, or ur words'] };
  }
  if (skill === 'diphthong-decoding') {
    const answer = raw.includes('oi') || raw.includes('oy') ? 'oi or oy' : 'ou or ow';
    return { answer, options: ['oi or oy', 'ou or ow', 'long vowel team'] };
  }
  const answer = word.pattern === 'cvce' ? 'silent-e' : word.pattern === 'cvvc' ? 'vowel team' : 'short vowel';
  return { answer, options: ['silent-e', 'vowel team', 'short vowel'] };
}

function makeWordCard(word: WordDef, plan: MissionActivityPlan, id: string): Card {
  const card = baseCard(id, plan.kind, plan.skill, 'Read the word');
  card.word = word.word;
  card.emoji = word.emoji;
  card.phonemes = word.phonemes;

  switch (plan.kind) {
    case 'blendWord':
      card.promptText = 'Blend the sounds, then read the word';
      break;
    case 'initialSound':
      card.promptText = 'Find the first sound';
      card.targetSound = word.onset;
      card.answer = word.onset;
      break;
    case 'syllableCount':
      card.promptText = 'Count the word parts';
      card.syllables = word.syllables;
      break;
    case 'onsetRime':
      card.promptText = 'Build the word';
      card.onset = word.onset;
      card.rime = word.rime;
      break;
    case 'phonemeSegment':
      card.promptText = 'Count every sound';
      card.phonemeCount = word.phonemeCount;
      break;
    case 'letterDrag':
      card.promptText = 'Choose the correct spelling';
      card.letters = [...word.word];
      break;
    case 'wordSort': {
      card.promptText = 'Sort the word by its sound pattern';
      const category = wordSortCategory(word, plan.skill);
      card.category = category.answer;
      card.categories = category.options;
      break;
    }
  }
  return card;
}

function buildCardsForPlan(
  mission: MissionDef,
  plan: MissionActivityPlan,
  planIndex: number,
  rand: () => number,
): Card[] {
  const prefix = `${mission.phase}_${mission.mission}_${planIndex}_${plan.kind}`;
  const words = getWordsBySet(mission.wordSet);

  switch (plan.kind) {
    case 'soundMatch':
      return pickRepeated(getLettersBySet(mission.letterSet), plan.count, rand).map((letter, i) => ({
        ...baseCard(`${prefix}_${i}_${letter.letter}`, plan.kind, plan.skill, 'Listen, then find the letter'),
        promptSound: letter.sound,
        answer: letter.letter,
      }));

    case 'blendWord':
    case 'initialSound':
    case 'syllableCount':
    case 'onsetRime':
    case 'phonemeSegment':
    case 'letterDrag':
    case 'wordSort':
      return pickRepeated(words, plan.count, rand).map((word, i) =>
        makeWordCard(word, plan, `${prefix}_${i}_${word.word}`));

    case 'rhymeMatch': {
      const rhymable = words.filter((word) => findRhymeFamilyForWord(word.word));
      return pickRepeated(rhymable, plan.count, rand).map((word, i) => {
        const family = findRhymeFamilyForWord(word.word)!;
        const answers = family.words.filter((candidate) => candidate !== word.word);
        const answer = answers[Math.floor(rand() * answers.length)];
        return {
          ...baseCard(`${prefix}_${i}_${word.word}`, plan.kind, plan.skill, 'Find the rhyming word'),
          targetWord: word.word,
          rhymeFamily: family.rime,
          answer,
        };
      });
    }

    case 'sentenceRead':
      return pickRepeated(getSentencesForPhase(mission.phase), plan.count, rand).map((sentence, i) => ({
        ...baseCard(`${prefix}_${i}`, plan.kind, plan.skill, 'Read the sentence'),
        sentence: sentence.sentence,
        answer: sentence.answer,
        categories: [sentence.answer, ...sentence.distractors],
      }));

    case 'sentenceComplete':
      return pickRepeated(getClozeForPhase(mission.phase), plan.count, rand).map((cloze, i) => ({
        ...baseCard(`${prefix}_${i}`, plan.kind, plan.skill, 'Fill in the blank'),
        sentence: cloze.sentence,
        answer: cloze.answer,
        categories: [cloze.answer, ...cloze.distractors],
      }));

    case 'passageRead':
    case 'comprehensionQ':
      return pickRepeated(getPassagesForPhase(mission.phase), plan.count, rand).map((passage, i) => ({
        ...baseCard(
          `${prefix}_${i}_${passage.id}`,
          plan.kind,
          plan.skill,
          plan.kind === 'passageRead' ? 'Read and answer' : 'Answer the question',
        ),
        passageId: passage.id,
        sentence: passage.text,
        question: passage.question,
        answer: passage.answer,
        categories: [passage.answer, ...passage.distractors],
        questionType: passage.questionType,
      }));

    case 'vocabularyTap':
      return pickRepeated(getVocabularyForPhase(mission.phase), plan.count, rand).map((vocab, i) => {
        const distractors = getVocabularyForPhase(mission.phase)
          .filter((candidate) => candidate.word !== vocab.word)
          .map((candidate) => candidate.definition)
          .slice(0, 2);
        return {
          ...baseCard(`${prefix}_${i}_${vocab.word}`, plan.kind, plan.skill, 'Choose the meaning'),
          word: vocab.word,
          definition: vocab.definition,
          categories: [vocab.definition, ...distractors],
        };
      });

    case 'sightWord':
      return pickRepeated(getSightWordsByLevel(sightLevelForMission(mission)), plan.count, rand).map((word, i) => ({
        ...baseCard(`${prefix}_${i}_${word.word}`, plan.kind, plan.skill, 'Listen, then find the word'),
        word: word.word,
      }));
  }
}

export function buildDeckForMission(mission: MissionDef, rand: () => number): Card[] {
  const deck = mission.activityPlan.flatMap((plan, index) => buildCardsForPlan(mission, plan, index, rand));
  return shuffle(deck, rand);
}

export function pickNextItem(deck: Card[], tNow: number, rand: () => number): Card {
  if (deck.length === 0) throw new Error('Cannot pick a card from an empty mission deck');
  const due = deck.filter((card) => card.nextDueMs <= tNow);
  const pool = due.length
    ? due
    : [...deck].sort((a, b) => a.nextDueMs - b.nextDueMs).slice(0, 5);
  pool.sort((a, b) => a.box - b.box || a.nextDueMs - b.nextDueMs);
  const top = pool.slice(0, 3);
  return top[Math.floor(rand() * top.length)];
}
