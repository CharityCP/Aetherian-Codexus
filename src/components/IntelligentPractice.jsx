import { useState } from 'react'
import { alphabet } from '../data/alphabet.js'
import {
  createPracticeQuestions,
  practiceModes,
  scorePracticeQuestions
} from '../data/adaptivePractice.js'
import {
  createAttemptId
} from '../data/languageProgress.js'
import { curatedSentences, getEnglishTranslation } from '../data/translationSentences.js'
import { vocabulary } from '../data/vocabulary.js'
import { useLanguageProgress } from '../hooks/useLanguageProgress.js'
import AccessibleGlyphDescription from './AccessibleGlyphDescription.jsx'
import Glyph from './Glyph.jsx'
import GlyphSequence from './GlyphSequence.jsx'

const canonicalSentences = [
  ...new Map(
    curatedSentences.map((sentence) => {
      const aetherian = [
        sentence.subject.word,
        sentence.verb.word,
        sentence.object.word
      ].join(' ')
      return [
        aetherian,
        { aetherian, english: getEnglishTranslation(sentence) }
      ]
    })
  ).values()
]

const practiceDataset = {
  glyphs: alphabet,
  vocabulary,
  sentences: canonicalSentences
}

function createSession(progress, mode) {
  return {
    id: createAttemptId(),
    startedAt: new Date().toISOString(),
    questions: createPracticeQuestions(progress, mode, practiceDataset)
  }
}

function PracticeSession({ mode, onReturn }) {
  const { progress, recordPracticeSession } = useLanguageProgress()
  const [session, setSession] = useState(() => createSession(progress, mode))
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const question = session.questions[questionIndex]
  const selectedAnswer = answers[questionIndex]
  const score = scorePracticeQuestions(session.questions, answers)

  function chooseAnswer(answerId) {
    setAnswers((previousAnswers) => {
      if (previousAnswers[questionIndex] !== undefined) return previousAnswers
      return { ...previousAnswers, [questionIndex]: answerId }
    })
  }

  function advance() {
    if (selectedAnswer === undefined) return

    if (questionIndex === session.questions.length - 1) {
      const result = scorePracticeQuestions(session.questions, answers)
      recordPracticeSession({
        sessionId: session.id,
        mode,
        correctAnswers: result.correctAnswers,
        totalAnswers: result.totalAnswers,
        startedAt: session.startedAt,
        completedAt: new Date().toISOString(),
        itemOutcomes: result.itemOutcomes
      })
      setQuestionIndex(session.questions.length)
      return
    }

    setQuestionIndex((index) => index + 1)
  }

  function retry() {
    setSession(createSession(progress, mode))
    setQuestionIndex(0)
    setAnswers({})
  }

  if (questionIndex === session.questions.length) {
    return (
      <section className="alphabet-challenge practice-session practice-results">
        <h3>Practice Session Complete</h3>
        <p>You answered {score.correctAnswers} of {score.totalAnswers} correctly.</p>
        <strong className="practice-result-score">{score.percentage}%</strong>
        <p>This result is saved as practice performance only. It does not complete a challenge or award mastery or a language rank.</p>
        <div className="practice-session-actions">
          <button type="button" className="challenge-launch" onClick={retry}>
            Practice Again
          </button>
          <button type="button" className="return-button" onClick={onReturn}>
            Return to Intelligent Practice
          </button>
        </div>
      </section>
    )
  }

  const correctOption = question.options.find(
    (option) => option.id === question.answerId
  )

  return (
    <section className="alphabet-challenge practice-session">
      <div className="practice-session-heading">
        <div>
          <span className="practice-mode-label">
            {practiceModes.find((practiceMode) => practiceMode.id === mode).title}
          </span>
          <h3>Question {questionIndex + 1} of {session.questions.length}</h3>
        </div>
        <button type="button" className="return-button" onClick={onReturn}>
          Return to Intelligent Practice
        </button>
      </div>
      <progress
        className="challenge-progress"
        value={questionIndex + (selectedAnswer !== undefined ? 1 : 0)}
        max={session.questions.length}
        aria-label="Practice session progress"
      />

      <div className="practice-question">
        {question.type === 'glyph' && (
          <>
            <div className="practice-glyph-prompt">
              {question.task === 'glyph-meaning' && (
                <span className="practice-highlight">{question.entry.letter}</span>
              )}
              <Glyph entry={question.entry} featured />
            </div>
            <AccessibleGlyphDescription word={question.entry.letter} />
            <h4>
              {question.task === 'glyph-meaning'
                ? 'Which symbolic meaning belongs to this letter?'
                : 'Which English letter does this glyph represent?'}
            </h4>
          </>
        )}

        {question.type === 'vocabulary' && (
          <>
            <div className="practice-question-prompt">
              {question.task === 'meaning-to-word' ? (
                question.entry.meaning
              ) : question.task === 'glyph-to-meaning' ? (
                <GlyphSequence
                  word={question.entry.word}
                  className="vocabulary-glyph-sequence practice-glyph-sequence"
                  label="Vocabulary glyph sequence"
                  hideSpelling
                />
              ) : (
                question.entry.word
              )}
            </div>
            {question.task === 'glyph-to-meaning' && (
              <AccessibleGlyphDescription word={question.entry.word} />
            )}
            <h4>
              {question.task === 'meaning-to-word'
                ? 'Choose the matching Ætherian word.'
                : 'Choose the English meaning.'}
            </h4>
          </>
        )}

        {question.type === 'sentence' && (
          <>
            <div className="practice-question-prompt">{question.sentence.english}</div>
            <h4>Choose the matching canonical Ætherian sentence.</h4>
          </>
        )}
      </div>

      <div className={`challenge-options practice-options${question.type === 'sentence' ? ' practice-sentence-options' : ''}`}>
        {question.options.map((option) => {
          const isCorrect = selectedAnswer !== undefined &&
            option.id === question.answerId
          const isIncorrect = selectedAnswer === option.id && !isCorrect

          return (
            <button
              key={option.id}
              type="button"
              className={
                isCorrect
                  ? 'correct-answer'
                  : isIncorrect
                    ? 'incorrect-answer'
                    : ''
              }
              disabled={selectedAnswer !== undefined}
              onClick={() => chooseAnswer(option.id)}
            >
              <span>{option.label}</span>
              {question.type === 'sentence' && (
                <GlyphSequence
                  word={option.label}
                  className="vocabulary-glyph-sequence practice-choice-glyphs"
                  label="Ætherian sentence glyph sequence"
                />
              )}
            </button>
          )
        })}
      </div>

      {selectedAnswer !== undefined && (
        <div className="challenge-feedback practice-feedback" aria-live="polite">
          <p>
            {selectedAnswer === question.answerId
              ? `Correct! ${correctOption.label}`
              : `Not quite. The correct answer is ${correctOption.label}.`}
          </p>
          {question.type === 'sentence' && (
            <GlyphSequence
              word={correctOption.label}
              className="vocabulary-glyph-sequence practice-correct-sentence"
              label="Correct Ætherian sentence glyph sequence"
            />
          )}
          <button type="button" onClick={advance}>
            {questionIndex === session.questions.length - 1 ? 'View Results' : 'Next Question'}
          </button>
        </div>
      )}
    </section>
  )
}

function IntelligentPractice() {
  const { progress, storageWarning } = useLanguageProgress()
  const [activeMode, setActiveMode] = useState(null)
  const hasPerformance = Object.values(progress.challenges).some(
    (challenge) => challenge.totalAnswers > 0
  ) || progress.practice.completedSessions > 0

  if (activeMode) {
    return (
      <PracticeSession
        key={activeMode}
        mode={activeMode}
        onReturn={() => setActiveMode(null)}
      />
    )
  }

  return (
    <div className="intelligent-practice">
      <section className="practice-intro">
        <span className="practice-kicker">SYNTH NOVA // ADAPTIVE LEARNING</span>
        <h3>Intelligent Practice</h3>
        <p>
          Reinforce Ætherian through short sessions drawn from the established
          alphabet, vocabulary, and curated translations.
        </p>
        <p className="practice-logic-disclosure">
          Recommendations currently use your local performance data and
          transparent rule-based logic. No external AI model or service is used.
        </p>
        {!hasPerformance && (
          <p className="practice-foundation-note">
            New learner foundation: Recommended Practice starts with a balanced
            selection of unassessed glyphs and vocabulary.
          </p>
        )}
      </section>

      {storageWarning && (
        <p className="journey-storage-warning" role="status">{storageWarning}</p>
      )}

      <section className="practice-mode-grid" aria-label="Practice modes">
        {practiceModes.map((mode) => (
          <article className="practice-mode-card" key={mode.id}>
            <span className="practice-mode-index">
              {String(practiceModes.indexOf(mode) + 1).padStart(2, '0')}
            </span>
            <h4>{mode.title}</h4>
            <p>{mode.description}</p>
            <button
              type="button"
              className="challenge-launch"
              onClick={() => setActiveMode(mode.id)}
            >
              Start Practice
            </button>
          </article>
        ))}
      </section>

      <section className="practice-history" aria-label="Practice history">
        <h3>Practice Performance</h3>
        {progress.practice.completedSessions > 0 ? (
          <p>
            {progress.practice.completedSessions} completed session(s) ·{' '}
            {progress.practice.correctAnswers}/{progress.practice.totalAnswers} answers correct ·{' '}
            Best {progress.practice.bestScore.percentage}%
          </p>
        ) : (
          <p>Completed practice sessions will be saved separately from challenge mastery.</p>
        )}
      </section>
    </div>
  )
}

export default IntelligentPractice
