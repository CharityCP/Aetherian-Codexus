import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createPracticeQuestions,
  practiceTargetPriority,
  scorePracticeQuestions,
  selectPracticeTargets
} from '../src/data/adaptivePractice.js'
import { createEmptyLanguageProgress } from '../src/data/languageProgress.js'

const dataset = {
  glyphs: Array.from({ length: 8 }, (_, index) => ({
    letter: String.fromCharCode(65 + index),
    glyph: `glyph-${index}`,
    sound: `/sound-${index}/`,
    meaning: `Meaning ${index}`
  })),
  vocabulary: Array.from({ length: 9 }, (_, index) => ({
    word: `Word${index}`,
    meaning: `Definition ${index}`,
    category: 'Core Concepts'
  })),
  sentences: Array.from({ length: 6 }, (_, index) => ({
    aetherian: `Subject Verb${index} Object${index}`,
    english: `A curated sentence ${index}.`
  }))
}

const fixedRandom = () => 0.42

test('new learners receive five distinct foundational glyph and vocabulary questions', () => {
  const questions = createPracticeQuestions(
    createEmptyLanguageProgress(),
    'recommended',
    dataset,
    fixedRandom
  )

  assert.equal(questions.length, 5)
  assert.equal(new Set(questions.map(({ type, id }) => `${type}:${id}`)).size, 5)
  assert.equal(questions.filter(({ type }) => type === 'glyph').length, 2)
  assert.equal(questions.filter(({ type }) => type === 'vocabulary').length, 3)
  assert.ok(questions.every((question) => question.options.length === 4))
  assert.ok(questions.every((question) =>
    new Set(question.options.map(({ label }) => label)).size === 4
  ))
  assert.ok(questions.every((question) =>
    question.options.some((option) => option.id === question.answerId)
  ))
})

test('recommended practice ranks missed items and weak areas ahead of unassessed items', () => {
  const progress = createEmptyLanguageProgress()
  progress.items.glyph.D = {
    attempts: 2,
    correct: 0,
    byChallenge: {},
    assisted: { attempts: 1, correct: 0 },
    unassisted: { attempts: 1, correct: 0 }
  }
  progress.challenges['vocabulary-aetherian-to-english'].correctAnswers = 2
  progress.challenges['vocabulary-aetherian-to-english'].totalAnswers = 5

  const missedGlyph = { type: 'glyph', id: 'D' }
  const unseenGlyph = { type: 'glyph', id: 'A' }
  const unseenWord = { type: 'vocabulary', id: 'Word0' }
  const unseenSentence = { type: 'sentence', id: 'Subject Verb0 Object0' }

  assert.equal(practiceTargetPriority(missedGlyph, progress), 0)
  assert.equal(practiceTargetPriority(unseenWord, progress), 2)
  assert.equal(practiceTargetPriority(unseenGlyph, progress), 3)
  assert.equal(practiceTargetPriority(unseenSentence, progress), 4)

  const selected = selectPracticeTargets(progress, 'recommended', dataset, fixedRandom)
  assert.ok(selected.some(({ type, id }) => type === 'glyph' && id === 'D'))
})

test('mixed practice includes glyphs, vocabulary, and canonical sentences', () => {
  const questions = createPracticeQuestions(
    createEmptyLanguageProgress(),
    'mixed',
    dataset,
    fixedRandom
  )

  assert.equal(questions.length, 5)
  assert.equal(questions.filter(({ type }) => type === 'glyph').length, 2)
  assert.equal(questions.filter(({ type }) => type === 'vocabulary').length, 2)
  assert.equal(questions.filter(({ type }) => type === 'sentence').length, 1)
  assert.ok(questions.every((question) =>
    question.options.some((option) => option.id === question.answerId)
  ))
})

test('practice scoring returns per-item outcomes without challenge scores', () => {
  const progress = createEmptyLanguageProgress()
  const questions = createPracticeQuestions(progress, 'mixed', dataset, fixedRandom)
  const answers = Object.fromEntries(
    questions.map((question, index) => [
      index,
      index < 4 ? question.answerId : 'incorrect-answer'
    ])
  )
  const score = scorePracticeQuestions(questions, answers)

  assert.equal(score.correctAnswers, 4)
  assert.equal(score.totalAnswers, 5)
  assert.equal(score.percentage, 80)
  assert.equal(score.itemOutcomes.length, 5)
  assert.equal(progress.challenges['symbolism-challenge'].completedAttempts, 0)
  assert.equal(progress.challenges['sentence-construction'].completedAttempts, 0)
})
