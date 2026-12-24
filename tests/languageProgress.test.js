import assert from 'node:assert/strict'
import test from 'node:test'
import {
  beginLanguageAttempt,
  completeLanguageAttempt,
  createEmptyLanguageProgress,
  LANGUAGE_PROGRESS_STORAGE_KEY,
  loadLanguageProgress,
  recordPracticeSession,
  saveLanguageProgress
} from '../src/data/languageProgress.js'

class MemoryStorage {
  values = new Map()

  getItem(key) {
    return this.values.get(key) ?? null
  }

  setItem(key, value) {
    this.values.set(key, value)
  }
}

function complete(progress, {
  attemptId,
  correctAnswers,
  startedAt,
  completedAt,
  itemOutcomes = []
}) {
  return completeLanguageAttempt(progress, {
    challengeId: 'glyph-decoder',
    attemptId,
    correctAnswers,
    totalAnswers: 5,
    startedAt,
    completedAt,
    itemOutcomes
  })
}

test('empty storage starts with all eight challenges unattempted', () => {
  const storage = new MemoryStorage()
  const loaded = loadLanguageProgress(storage)

  assert.equal(loaded.warning, null)
  assert.equal(Object.keys(loaded.progress.challenges).length, 8)
  assert.equal(loaded.progress.challenges['glyph-decoder'].completedAttempts, 0)
  assert.deepEqual(loaded.progress.items.glyph, {})
  assert.deepEqual(loaded.progress.items.vocabulary, {})
})

test('completed attempts persist first, latest, best and assisted item results once', () => {
  const storage = new MemoryStorage()
  const startedAt = '2026-12-24T12:00:00.000Z'
  let progress = createEmptyLanguageProgress()
  progress = beginLanguageAttempt(progress, 'glyph-decoder', 'attempt-1', startedAt)
  assert.equal(progress.challenges['glyph-decoder'].activeAttempt.id, 'attempt-1')

  const firstInput = {
    attemptId: 'attempt-1',
    correctAnswers: 2,
    startedAt,
    completedAt: '2026-12-24T12:01:00.000Z',
    itemOutcomes: [
      { type: 'glyph', id: 'A', correct: false, assisted: true }
    ]
  }
  progress = complete(progress, firstInput)
  const afterFirst = progress
  progress = complete(progress, firstInput)

  assert.equal(progress, afterFirst, 'duplicate completion must be ignored')
  assert.equal(progress.challenges['glyph-decoder'].completedAttempts, 1)
  assert.equal(progress.challenges['glyph-decoder'].firstScore.percentage, 40)
  assert.equal(progress.challenges['glyph-decoder'].latestScore.percentage, 40)
  assert.equal(progress.challenges['glyph-decoder'].bestScore.percentage, 40)
  assert.equal(progress.challenges['glyph-decoder'].activeAttempt, null)

  progress = beginLanguageAttempt(
    progress,
    'glyph-decoder',
    'attempt-2',
    '2026-12-24T12:02:00.000Z'
  )
  progress = complete(progress, {
    attemptId: 'attempt-2',
    correctAnswers: 4,
    startedAt: '2026-12-24T12:02:00.000Z',
    completedAt: '2026-12-24T12:03:00.000Z',
    itemOutcomes: [
      { type: 'glyph', id: 'A', correct: true, assisted: false }
    ]
  })

  const record = progress.challenges['glyph-decoder']
  assert.equal(record.completedAttempts, 2)
  assert.equal(record.firstScore.percentage, 40)
  assert.equal(record.latestScore.percentage, 80)
  assert.equal(record.bestScore.percentage, 80)
  assert.equal(record.correctAnswers, 6)
  assert.equal(record.totalAnswers, 10)
  assert.equal(progress.items.glyph.A.attempts, 2)
  assert.deepEqual(progress.items.glyph.A.assisted, { attempts: 1, correct: 0 })
  assert.deepEqual(progress.items.glyph.A.unassisted, { attempts: 1, correct: 1 })

  assert.equal(saveLanguageProgress(progress, storage).ok, true)
  const reloaded = loadLanguageProgress(storage)
  assert.equal(reloaded.warning, null)
  assert.deepEqual(reloaded.progress, progress)
  assert.ok(storage.getItem(LANGUAGE_PROGRESS_STORAGE_KEY))
})

test('corrupted and unsupported saved versions recover with a warning', () => {
  const storage = new MemoryStorage()
  storage.setItem(LANGUAGE_PROGRESS_STORAGE_KEY, '{not valid json')

  const corrupted = loadLanguageProgress(storage)
  assert.match(corrupted.warning, /corrupted/)
  assert.equal(corrupted.progress.challenges['symbolism-challenge'].completedAttempts, 0)

  storage.setItem(
    LANGUAGE_PROGRESS_STORAGE_KEY,
    JSON.stringify({ version: 99, challenges: {} })
  )
  const unsupported = loadLanguageProgress(storage)
  assert.match(unsupported.warning, /unsupported version/)
  assert.equal(unsupported.progress.version, 1)
})

test('older version-one progress loads with empty practice history', () => {
  const storage = new MemoryStorage()
  const legacyProgress = createEmptyLanguageProgress()
  delete legacyProgress.practice
  legacyProgress.challenges['symbolism-challenge'].attempts.push({
    id: 'legacy-attempt',
    correctAnswers: 4,
    totalAnswers: 5,
    startedAt: '2026-12-24T12:00:00.000Z',
    completedAt: '2026-12-24T12:01:00.000Z',
    itemOutcomes: []
  })
  storage.setItem(LANGUAGE_PROGRESS_STORAGE_KEY, JSON.stringify(legacyProgress))

  const loaded = loadLanguageProgress(storage)
  assert.equal(loaded.warning, null)
  assert.equal(loaded.progress.challenges['symbolism-challenge'].bestScore.percentage, 80)
  assert.equal(loaded.progress.practice.completedSessions, 0)
})

test('storage failures are surfaced without preventing in-memory progress', () => {
  const unavailableStorage = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    }
  }

  assert.match(loadLanguageProgress(unavailableStorage).warning, /could not be read/)
  assert.match(saveLanguageProgress(createEmptyLanguageProgress(), unavailableStorage).warning, /could not be saved/)
})

test('practice sessions persist separately and never award challenge completion', () => {
  const storage = new MemoryStorage()
  const startTime = '2026-12-24T11:00:00.000Z'
  let progress = createEmptyLanguageProgress()
  progress = beginLanguageAttempt(
    progress,
    'symbolism-challenge',
    'challenge-before-practice',
    startTime
  )
  progress = completeLanguageAttempt(progress, {
    challengeId: 'symbolism-challenge',
    attemptId: 'challenge-before-practice',
    correctAnswers: 3,
    totalAnswers: 5,
    startedAt: startTime,
    completedAt: '2026-12-24T11:01:00.000Z'
  })
  const challengeRecordsBefore = JSON.stringify(progress.challenges)
  const sessionInput = {
    sessionId: 'practice-1',
    mode: 'recommended',
    correctAnswers: 4,
    totalAnswers: 5,
    startedAt: '2026-12-24T12:00:00.000Z',
    completedAt: '2026-12-24T12:05:00.000Z',
    itemOutcomes: [
      { type: 'glyph', id: 'A', correct: true },
      { type: 'vocabulary', id: 'Tal', correct: false },
      { type: 'sentence', id: 'Suvana Tal Lin', correct: true }
    ]
  }

  const completed = recordPracticeSession(progress, sessionInput)
  const duplicate = recordPracticeSession(completed, sessionInput)

  assert.equal(duplicate, completed, 'duplicate practice completion must be ignored')
  assert.equal(completed.practice.completedSessions, 1)
  assert.equal(completed.practice.correctAnswers, 4)
  assert.equal(completed.practice.totalAnswers, 5)
  assert.equal(JSON.stringify(completed.challenges), challengeRecordsBefore)
  assert.equal(completed.challenges['symbolism-challenge'].completedAttempts, 1)
  assert.equal(completed.challenges['symbolism-challenge'].bestScore.percentage, 60)
  assert.equal(completed.challenges['vocabulary-aetherian-to-english'].bestScore, null)

  saveLanguageProgress(completed, storage)
  const reloaded = loadLanguageProgress(storage)
  assert.equal(reloaded.progress.practice.sessions[0].itemOutcomes.length, 3)
  assert.equal(reloaded.progress.practice.bestScore.percentage, 80)
  assert.equal(reloaded.progress.challenges['symbolism-challenge'].completedAttempts, 1)
  assert.equal(reloaded.progress.challenges['symbolism-challenge'].bestScore.percentage, 60)
})
