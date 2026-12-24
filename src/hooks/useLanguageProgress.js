import { useContext } from 'react'
import { LanguageProgressContext } from '../contexts/languageProgressContext.js'

export function useLanguageProgress() {
  const context = useContext(LanguageProgressContext)
  if (!context) {
    throw new Error('useLanguageProgress must be used inside LanguageProgressProvider.')
  }
  return context
}
