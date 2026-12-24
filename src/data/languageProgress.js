export const LANGUAGE_PROGRESS_VERSION = 1
export const LANGUAGE_PROGRESS_STORAGE_KEY = 'aetherian-codexus:language-progress:v1'
export const LANGUAGE_MASTERY_THRESHOLD = 80

export const languageChallenges = [
  {
    id: 'symbolism-challenge',
    title: 'Symbolism Challenge',
    description: 'Match alphabet letters to their symbolic meanings.',
    exhibit: 'alphabet'
  },
  {
    id: 'vocabulary-aetherian-to-english',
    title: 'Ætherian to English',
    description: 'Translate Ætherian vocabulary into English.',
    exhibit: 'vocabulary'
  },
  {
    id: 'vocabulary-english-to-aetherian',
    title: 'English to Ætherian',
    description: 'Recall Ætherian words from their English meanings.',
    exhibit: 'vocabulary'
  },
  {
    id: 'vocabulary-glyph-recognition',
    title: 'Glyph Recognition',
    description: 'Identify meanings from vocabulary glyph sequences.',
    exhibit: 'vocabulary'
  },
  {
    id: 'sentence-construction',
    title: 'Sentence Construction',
    description: 'Build curated sentences in Subject–Verb–Object order.',
    exhibit: 'translation'
  },
  {
    id: 'glyph-decoder',
    title: 'Glyph Decoder',
    description: 'Identify English letters represented by individual glyphs.',
    exhibit: 'cipher'
  },
  {
    id: 'word-cipher',
    title: 'Word Cipher',
    description: 'Decode vocabulary words from glyph sequences.',
    exhibit: 'cipher'
  },
  {
    id: 'transmission-decoder',
    title: 'Transmission Decoder',
    description: 'Decode fictional transmissions into English sentences.',
    exhibit: 'cipher'
  }
]

const challengeIds = new Set(languageChallenges.map(({ id }) => id))
const practiceModes = new Set(['recommended', 'glyph', 'vocabulary', 'mixed'])

function emptyChallengeRecord() {
  return {
    attempts: [],
    completedAttempts: 0,
    firstScore: null,
    latestScore: null,
    bestScore: null,
    correctAnswers: 0,
    totalAnswers: 0,
    firstAttemptAt: null,
    lastAttemptAt: null,
    activeAttempt: null
  }
}

export function createEmptyLanguageProgress() {
  return {
    version: LANGUAGE_PROGRESS_VERSION,
    challenges: Object.fromEntries(
      languageChallenges.map(({ id }) => [id, emptyChallengeRecord()])
    ),
    items: {
      glyph: {},
      vocabulary: {}
    },
    practice: summarizePracticeSessions([])
  }
}

export function createAttemptId() {
  const randomId = globalThis.crypto?.randomUUID?.()
  return randomId ?? `attempt-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function isTimestamp(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isCount(value) {
  return Number.isInteger(value) && value >= 0
}

function snapshotScore(attempt) {
  return {
    correctAnswers: attempt.correctAnswers,
    totalAnswers: attempt.totalAnswers,
    percentage: Math.round((attempt.correctAnswers / attempt.totalAnswers) * 100),
    startedAt: attempt.startedAt,
    completedAt: attempt.completedAt
  }
}

function normalizeItemOutcomes(outcomes) {
  if (!Array.isArray(outcomes)) return []

  const seen = new Set()
  return outcomes.flatMap((outcome) => {
    if (
      !outcome ||
      !['glyph', 'vocabulary'].includes(outcome.type) ||
      typeof outcome.id !== 'string' ||
      outcome.id.length === 0 ||
      typeof outcome.correct !== 'boolean' ||
      typeof outcome.assisted !== 'boolean'
    ) {
      return []
    }

    const key = `${outcome.type}:${outcome.id}`
    if (seen.has(key)) return []
    seen.add(key)
    return [{
      type: outcome.type,
      id: outcome.id,
      correct: outcome.correct,
      assisted: outcome.assisted
    }]
  })
}

function normalizeAttempt(attempt) {
  if (
    !attempt ||
    typeof attempt.id !== 'string' ||
    attempt.id.length === 0 ||
    !isCount(attempt.correctAnswers) ||
    !Number.isInteger(attempt.totalAnswers) ||
    attempt.totalAnswers <= 0 ||
    attempt.correctAnswers > attempt.totalAnswers ||
    !isTimestamp(attempt.startedAt) ||
    !isTimestamp(attempt.completedAt)
  ) {
    return null
  }

  return {
    id: attempt.id,
    correctAnswers: attempt.correctAnswers,
    totalAnswers: attempt.totalAnswers,
    startedAt: attempt.startedAt,
    completedAt: attempt.completedAt,
    itemOutcomes: normalizeItemOutcomes(attempt.itemOutcomes)
  }
}

function summarizeAttempts(attempts, activeAttempt) {
  const scoreSnapshots = attempts.map(snapshotScore)
  const bestScore = scoreSnapshots.reduce(
    (best, score) => (!best || score.percentage > best.percentage ? score : best),
    null
  )

  return {
    attempts,
    completedAttempts: attempts.length,
    firstScore: scoreSnapshots[0] ?? null,
    latestScore: scoreSnapshots.at(-1) ?? null,
    bestScore,
    correctAnswers: attempts.reduce((sum, attempt) => sum + attempt.correctAnswers, 0),
    totalAnswers: attempts.reduce((sum, attempt) => sum + attempt.totalAnswers, 0),
    firstAttemptAt: attempts[0]?.startedAt ?? null,
    lastAttemptAt: attempts.at(-1)?.completedAt ?? null,
    activeAttempt
  }
}

function emptyItemPerformance() {
  return {
    attempts: 0,
    correct: 0,
    assisted: { attempts: 0, correct: 0 },
    unassisted: { attempts: 0, correct: 0 },
    lastAssessedAt: null,
    byChallenge: {}
  }
}

function buildItemPerformance(challenges) {
  const items = { glyph: {}, vocabulary: {} }

  for (const challenge of languageChallenges) {
    for (const attempt of challenges[challenge.id].attempts) {
      for (const outcome of attempt.itemOutcomes) {
        const record = items[outcome.type][outcome.id] ?? emptyItemPerformance()
        const assistedKey = outcome.assisted ? 'assisted' : 'unassisted'
        const challengeStats = record.byChallenge[challenge.id] ?? {
          attempts: 0,
          correct: 0
        }

        record.attempts += 1
        record.correct += Number(outcome.correct)
        record[assistedKey].attempts += 1
        record[assistedKey].correct += Number(outcome.correct)
        record.lastAssessedAt = attempt.completedAt
        challengeStats.attempts += 1
        challengeStats.correct += Number(outcome.correct)
        record.byChallenge[challenge.id] = challengeStats
        items[outcome.type][outcome.id] = record
      }
    }
  }

  return items
}

function normalizePracticeOutcomes(outcomes) {
  if (!Array.isArray(outcomes)) return []

  const seen = new Set()
  return outcomes.flatMap((outcome) => {
    if (
      !outcome ||
      !['glyph', 'vocabulary', 'sentence'].includes(outcome.type) ||
      typeof outcome.id !== 'string' ||
      outcome.id.length === 0 ||
      typeof outcome.correct !== 'boolean'
    ) {
      return []
    }

    const key = `${outcome.type}:${outcome.id}`
    if (seen.has(key)) return []
    seen.add(key)
    return [{ type: outcome.type, id: outcome.id, correct: outcome.correct }]
  })
}

function normalizePracticeSession(session) {
  if (
    !session ||
    typeof session.id !== 'string' ||
    !session.id ||
    !practiceModes.has(session.mode) ||
    !isCount(session.correctAnswers) ||
    !Number.isInteger(session.totalAnswers) ||
    session.totalAnswers <= 0 ||
    session.correctAnswers > session.totalAnswers ||
    !isTimestamp(session.startedAt) ||
    !isTimestamp(session.completedAt)
  ) {
    return null
  }

  return {
    id: session.id,
    mode: session.mode,
    correctAnswers: session.correctAnswers,
    totalAnswers: session.totalAnswers,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    itemOutcomes: normalizePracticeOutcomes(session.itemOutcomes)
  }
}

function summarizePracticeSessions(sessions) {
  const bestScore = sessions.reduce((best, session) => {
    const score = {
      correctAnswers: session.correctAnswers,
      totalAnswers: session.totalAnswers,
      percentage: Math.round((session.correctAnswers / session.totalAnswers) * 100),
      completedAt: session.completedAt
    }
    return !best || score.percentage > best.percentage ? score : best
  }, null)

  return {
    sessions,
    completedSessions: sessions.length,
    correctAnswers: sessions.reduce((sum, session) => sum + session.correctAnswers, 0),
    totalAnswers: sessions.reduce((sum, session) => sum + session.totalAnswers, 0),
    bestScore,
    firstSessionAt: sessions[0]?.startedAt ?? null,
    lastSessionAt: sessions.at(-1)?.completedAt ?? null
  }
}

function normalizePractice(value) {
  if (!value || !Array.isArray(value.sessions)) {
    return summarizePracticeSessions([])
  }

  const seenSessionIds = new Set()
  const sessions = value.sessions.flatMap((rawSession) => {
    const session = normalizePracticeSession(rawSession)
    if (!session || seenSessionIds.has(session.id)) return []
    seenSessionIds.add(session.id)
    return [session]
  })
  return summarizePracticeSessions(sessions)
}

function normalizeActiveAttempt(activeAttempt) {
  if (
    !activeAttempt ||
    typeof activeAttempt.id !== 'string' ||
    activeAttempt.id.length === 0 ||
    !isTimestamp(activeAttempt.startedAt)
  ) {
    return null
  }

  return { id: activeAttempt.id, startedAt: activeAttempt.startedAt }
}

export function normalizeLanguageProgress(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    value.version !== LANGUAGE_PROGRESS_VERSION ||
    !value.challenges ||
    typeof value.challenges !== 'object'
  ) {
    return null
  }

  const challenges = {}
  for (const { id } of languageChallenges) {
    const rawRecord = value.challenges[id]
    const seenAttemptIds = new Set()
    const attempts = Array.isArray(rawRecord?.attempts)
      ? rawRecord.attempts.flatMap((rawAttempt) => {
          const attempt = normalizeAttempt(rawAttempt)
          if (!attempt || seenAttemptIds.has(attempt.id)) return []
          seenAttemptIds.add(attempt.id)
          return [attempt]
        })
      : []
    const activeAttempt = normalizeActiveAttempt(rawRecord?.activeAttempt)
    challenges[id] = summarizeAttempts(attempts, activeAttempt)
  }

  return {
    version: LANGUAGE_PROGRESS_VERSION,
    challenges,
    items: buildItemPerformance(challenges),
    practice: normalizePractice(value.practice)
  }
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function loadLanguageProgress(storage) {
  const target = resolveStorage(storage)
  if (!target) {
    return {
      progress: createEmptyLanguageProgress(),
      warning: 'Local storage is unavailable; progress will not persist after this session.'
    }
  }

  let saved
  try {
    saved = target.getItem(LANGUAGE_PROGRESS_STORAGE_KEY)
  } catch {
    return {
      progress: createEmptyLanguageProgress(),
      warning: 'Saved language progress could not be read from local storage.'
    }
  }

  if (saved === null) {
    return { progress: createEmptyLanguageProgress(), warning: null }
  }

  try {
    const normalized = normalizeLanguageProgress(JSON.parse(saved))
    return normalized
      ? { progress: normalized, warning: null }
      : {
          progress: createEmptyLanguageProgress(),
          warning: 'Saved language progress was invalid or used an unsupported version; a fresh record was started.'
        }
  } catch {
    return {
      progress: createEmptyLanguageProgress(),
      warning: 'Saved language progress was corrupted; a fresh record was started.'
    }
  }
}

export function saveLanguageProgress(progress, storage) {
  const target = resolveStorage(storage)
  if (!target) {
    return {
      ok: false,
      warning: 'Local storage is unavailable; progress will not persist after this session.'
    }
  }

  try {
    target.setItem(LANGUAGE_PROGRESS_STORAGE_KEY, JSON.stringify(progress))
    return { ok: true, warning: null }
  } catch {
    return {
      ok: false,
      warning: 'Language progress could not be saved to local storage.'
    }
  }
}

export function beginLanguageAttempt(progress, challengeId, attemptId, startedAt) {
  if (!challengeIds.has(challengeId)) {
    throw new Error(`Unknown language challenge: ${challengeId}`)
  }
  if (typeof attemptId !== 'string' || !attemptId || !isTimestamp(startedAt)) {
    throw new Error('A language attempt requires a unique ID and valid start timestamp.')
  }

  const record = progress.challenges[challengeId]
  if (
    record.activeAttempt?.id === attemptId ||
    record.attempts.some((attempt) => attempt.id === attemptId)
  ) {
    return progress
  }

  const challenges = {
    ...progress.challenges,
    [challengeId]: {
      ...record,
      activeAttempt: { id: attemptId, startedAt }
    }
  }
  return { ...progress, challenges }
}

export function completeLanguageAttempt(progress, input) {
  const {
    challengeId,
    attemptId,
    correctAnswers,
    totalAnswers,
    startedAt,
    completedAt,
    itemOutcomes = []
  } = input

  if (!challengeIds.has(challengeId)) {
    throw new Error(`Unknown language challenge: ${challengeId}`)
  }
  if (
    typeof attemptId !== 'string' ||
    !attemptId ||
    !isCount(correctAnswers) ||
    !Number.isInteger(totalAnswers) ||
    totalAnswers <= 0 ||
    correctAnswers > totalAnswers ||
    !isTimestamp(startedAt) ||
    !isTimestamp(completedAt)
  ) {
    throw new Error('A completed language attempt requires valid scores and timestamps.')
  }

  const record = progress.challenges[challengeId]
  if (record.attempts.some((attempt) => attempt.id === attemptId)) {
    return progress
  }

  const attempt = {
    id: attemptId,
    correctAnswers,
    totalAnswers,
    startedAt,
    completedAt,
    itemOutcomes: normalizeItemOutcomes(itemOutcomes)
  }
  const attempts = [...record.attempts, attempt]
  const challenges = {
    ...progress.challenges,
    [challengeId]: summarizeAttempts(
      attempts,
      record.activeAttempt?.id === attemptId ? null : record.activeAttempt
    )
  }

  return {
    ...progress,
    challenges,
    items: buildItemPerformance(challenges)
  }
}

export function recordPracticeSession(progress, input) {
  const {
    sessionId,
    mode,
    correctAnswers,
    totalAnswers,
    startedAt,
    completedAt,
    itemOutcomes = []
  } = input

  if (
    typeof sessionId !== 'string' ||
    !sessionId ||
    !practiceModes.has(mode) ||
    !isCount(correctAnswers) ||
    !Number.isInteger(totalAnswers) ||
    totalAnswers <= 0 ||
    correctAnswers > totalAnswers ||
    !isTimestamp(startedAt) ||
    !isTimestamp(completedAt)
  ) {
    throw new Error('A completed practice session requires a valid mode, score and timestamps.')
  }

  if (progress.practice.sessions.some((session) => session.id === sessionId)) {
    return progress
  }

  const session = {
    id: sessionId,
    mode,
    correctAnswers,
    totalAnswers,
    startedAt,
    completedAt,
    itemOutcomes: normalizePracticeOutcomes(itemOutcomes)
  }
  return {
    ...progress,
    practice: summarizePracticeSessions([...progress.practice.sessions, session])
  }
}
