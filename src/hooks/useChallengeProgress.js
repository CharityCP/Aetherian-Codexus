import { useCallback, useEffect, useState } from 'react'
import { createAttemptId } from '../data/languageProgress.js'
import { useLanguageProgress } from './useLanguageProgress.js'

function createAttempt() {
  return {
    id: createAttemptId(),
    startedAt: new Date().toISOString()
  }
}

export function useChallengeProgress(
  challengeId,
  { completed, correctAnswers, totalAnswers, itemOutcomes = [] }
) {
  const { startAttempt, recordAttempt } = useLanguageProgress()
  const [attempt, setAttempt] = useState(createAttempt)

  useEffect(() => {
    startAttempt(challengeId, attempt.id, attempt.startedAt)
  }, [attempt.id, attempt.startedAt, challengeId, startAttempt])

  useEffect(() => {
    if (!completed) return

    recordAttempt({
      challengeId,
      attemptId: attempt.id,
      correctAnswers,
      totalAnswers,
      startedAt: attempt.startedAt,
      completedAt: new Date().toISOString(),
      itemOutcomes
    })
  }, [
    attempt.id,
    attempt.startedAt,
    challengeId,
    completed,
    correctAnswers,
    itemOutcomes,
    recordAttempt,
    totalAnswers
  ])

  return useCallback(() => {
    setAttempt(createAttempt())
  }, [])
}
