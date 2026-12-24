import { useState } from 'react'
import { vocabulary } from '../data/vocabulary.js'
import { useChallengeProgress } from '../hooks/useChallengeProgress.js'
import AccessibleGlyphDescription from './AccessibleGlyphDescription.jsx'
import GlyphSequence from './GlyphSequence.jsx'

const challengeModes = {
  aetherianToEnglish: {
    challengeId: 'vocabulary-aetherian-to-english',
    title: 'Ætherian to English',
    prompt: (entry) => entry.word,
    answer: (entry) => entry.meaning
  },
  englishToAetherian: {
    challengeId: 'vocabulary-english-to-aetherian',
    title: 'English to Ætherian',
    prompt: (entry) => entry.meaning,
    answer: (entry) => entry.word
  },
  glyphRecognition: {
    challengeId: 'vocabulary-glyph-recognition',
    title: 'Glyph Recognition',
    prompt: () => null,
    answer: (entry) => entry.meaning
  }
}

function shuffle(items) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] =
      [shuffled[randomIndex], shuffled[index]]
  }

  return shuffled
}

function createQuestions(challenge) {
  return shuffle(vocabulary).slice(0, 5).map((entry) => {
    const answerLabels = new Set([challenge.answer(entry)])
    const incorrectAnswers = []

    for (const candidate of shuffle(
      vocabulary.filter((item) => item.word !== entry.word)
    )) {
      const label = challenge.answer(candidate)
      if (!answerLabels.has(label)) {
        answerLabels.add(label)
        incorrectAnswers.push(candidate)
      }
      if (incorrectAnswers.length === 3) {
        break
      }
    }

    if (incorrectAnswers.length !== 3) {
      throw new Error('Vocabulary challenge requires four unique answer choices.')
    }

    return {
      entry,
      options: shuffle([entry, ...incorrectAnswers])
    }
  })
}

function VocabularyChallenge({ mode, onReturnToLibrary }) {
  const challenge = challengeModes[mode]
  const [questions, setQuestions] = useState(() => createQuestions(challenge))
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const currentQuestion = questions[questionIndex]
  const selectedAnswer = answers[questionIndex]
  const score = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.entry.word ? 1 : 0),
    0
  )
  const itemOutcomes = questions.flatMap((question, index) =>
    answers[index] === undefined
      ? []
      : [{
          type: 'vocabulary',
          id: question.entry.word,
          correct: answers[index] === question.entry.word,
          assisted: false
        }]
  )
  const startNewAttempt = useChallengeProgress(challenge.challengeId, {
    completed: questionIndex === questions.length,
    correctAnswers: score,
    totalAnswers: questions.length,
    itemOutcomes
  })

  function selectAnswer(answerWord) {
    setAnswers((previousAnswers) => {
      if (previousAnswers[questionIndex] !== undefined) {
        return previousAnswers
      }

      return { ...previousAnswers, [questionIndex]: answerWord }
    })
  }

  function nextQuestion() {
    setQuestionIndex((previousIndex) =>
      answers[previousIndex] !== undefined ? previousIndex + 1 : previousIndex
    )
  }

  function restartChallenge() {
    setQuestions(createQuestions(challenge))
    setQuestionIndex(0)
    setAnswers({})
    startNewAttempt()
  }

  if (questionIndex === questions.length) {
    return (
      <section className="alphabet-challenge vocabulary-challenge">
        <h2>Challenge Complete</h2>
        <p>You answered {score} out of {questions.length} correctly.</p>
        <h3>{Math.round((score / questions.length) * 100)}%</h3>
        <div className="vocabulary-challenge-actions">
          <button type="button" onClick={restartChallenge}>Practice Again</button>
          <button type="button" className="return-button" onClick={onReturnToLibrary}>
            Return to Library
          </button>
        </div>
      </section>
    )
  }

  const isGlyphRecognition = mode === 'glyphRecognition'

  return (
    <section className="alphabet-challenge vocabulary-challenge">
      <button
        type="button"
        className="return-button vocabulary-challenge-return"
        onClick={onReturnToLibrary}
      >
        Return to Library
      </button>

      <h2>{challenge.title}</h2>
      <p>Question {questionIndex + 1} of {questions.length}</p>
      <progress
        className="challenge-progress"
        value={questionIndex + (selectedAnswer !== undefined ? 1 : 0)}
        max={questions.length}
        aria-label="Challenge progress"
      />

      {isGlyphRecognition ? (
        <>
          <h3>Which meaning matches this glyph sequence?</h3>
          <GlyphSequence
            word={currentQuestion.entry.word}
            className="vocabulary-glyph-sequence challenge-glyph-sequence"
            label="Identify the meaning of this glyph sequence"
            hideSpelling
          />
          <AccessibleGlyphDescription word={currentQuestion.entry.word} />
        </>
      ) : (
        <>
          <div className="vocabulary-challenge-prompt">
            {challenge.prompt(currentQuestion.entry)}
          </div>
          <h3>
            {mode === 'aetherianToEnglish'
              ? 'Choose the English meaning.'
              : 'Choose the Ætherian word.'}
          </h3>
        </>
      )}

      <div className="challenge-options">
        {currentQuestion.options.map((option) => {
          const isCorrect = selectedAnswer !== undefined &&
            option.word === currentQuestion.entry.word
          const isIncorrect = selectedAnswer === option.word && !isCorrect
          const optionClass = isCorrect
            ? 'correct-answer'
            : isIncorrect
              ? 'incorrect-answer'
              : ''

          return (
            <button
              key={option.word}
              type="button"
              className={optionClass}
              disabled={selectedAnswer !== undefined}
              onClick={() => selectAnswer(option.word)}
            >
              {challenge.answer(option)}
            </button>
          )
        })}
      </div>

      {selectedAnswer !== undefined && (
        <div className="challenge-feedback" aria-live="polite">
          <p>
            {selectedAnswer === currentQuestion.entry.word
              ? 'Correct! Well done.'
              : `The correct answer is ${challenge.answer(currentQuestion.entry)}.`}
          </p>
          <button type="button" onClick={nextQuestion}>
            {questionIndex === questions.length - 1 ? 'View Results' : 'Next Question'}
          </button>
        </div>
      )}
    </section>
  )
}

export default VocabularyChallenge
