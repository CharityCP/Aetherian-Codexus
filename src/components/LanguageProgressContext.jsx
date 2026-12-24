import {
  useCallback,
  useRef,
  useState
} from 'react'
import { LanguageProgressContext } from '../contexts/languageProgressContext.js'
import {
  beginLanguageAttempt,
  completeLanguageAttempt,
  createEmptyLanguageProgress,
  loadLanguageProgress,
  recordPracticeSession as recordPracticeSessionData,
  saveLanguageProgress
} from '../data/languageProgress.js'

export function LanguageProgressProvider({ children }) {
  const [initialLoad] = useState(loadLanguageProgress)
  const [progress, setProgress] = useState(initialLoad.progress)
  const [storageWarning, setStorageWarning] = useState(initialLoad.warning)
  const progressRef = useRef(progress)

  const commitProgress = useCallback((nextProgress) => {
    progressRef.current = nextProgress
    setProgress(nextProgress)
    const result = saveLanguageProgress(nextProgress)
    setStorageWarning(result.warning)
  }, [])

  const startAttempt = useCallback((challengeId, attemptId, startedAt) => {
    const nextProgress = beginLanguageAttempt(
      progressRef.current,
      challengeId,
      attemptId,
      startedAt
    )
    if (nextProgress !== progressRef.current) {
      commitProgress(nextProgress)
    }
  }, [commitProgress])

  const recordAttempt = useCallback((attempt) => {
    const nextProgress = completeLanguageAttempt(progressRef.current, attempt)
    if (nextProgress !== progressRef.current) {
      commitProgress(nextProgress)
    }
  }, [commitProgress])

  const recordPracticeSession = useCallback((session) => {
    const nextProgress = recordPracticeSessionData(progressRef.current, session)
    if (nextProgress !== progressRef.current) {
      commitProgress(nextProgress)
    }
  }, [commitProgress])

  const resetProgress = useCallback(() => {
    commitProgress(createEmptyLanguageProgress())
  }, [commitProgress])

  return (
    <LanguageProgressContext.Provider
      value={{
        progress,
        storageWarning,
        startAttempt,
        recordAttempt,
        recordPracticeSession,
        resetProgress
      }}
    >
      {children}
    </LanguageProgressContext.Provider>
  )
}
