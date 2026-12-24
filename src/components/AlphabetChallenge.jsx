import { useState } from 'react'
import { alphabet } from '../data/alphabet.js'
import { useChallengeProgress } from '../hooks/useChallengeProgress.js'

function shuffle(items) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1))

    ;[shuffled[index], shuffled[randomIndex]] =
      [shuffled[randomIndex], shuffled[index]]
  }

  return shuffled
}

function createChallenge() {
  return shuffle(alphabet).slice(0, 5).map((entry) => {
    const incorrect = shuffle(
      alphabet.filter((item) => item.letter !== entry.letter)
    ).slice(0, 3)

    return {
      entry,
      options: shuffle([entry, ...incorrect])
    }
  })
}

function AlphabetChallenge() {
  const [questions, setQuestions] = useState(createChallenge)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [answers, setAnswers] = useState({})
  const score = Object.values(answers).filter(Boolean).length
  const itemOutcomes = questions.flatMap((question, index) =>
    answers[index] === undefined
      ? []
      : [{
          type: 'glyph',
          id: question.entry.letter,
          correct: answers[index],
          assisted: false
        }]
  )
  const startNewAttempt = useChallengeProgress('symbolism-challenge', {
    completed: questionIndex === questions.length,
    correctAnswers: score,
    totalAnswers: questions.length,
    itemOutcomes
  })

  function selectAnswer(answer) {
    if (selectedAnswer !== null) return

    setSelectedAnswer(answer)
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [questionIndex]: answer === questions[questionIndex].entry.letter
    }))
  }

  function nextQuestion() {
    setSelectedAnswer(null)
    setQuestionIndex((previousIndex) => previousIndex + 1)
  }

  function restartChallenge() {
    setQuestions(createChallenge())
    setQuestionIndex(0)
    setSelectedAnswer(null)
    setAnswers({})
    startNewAttempt()
  }

  if (questionIndex === questions.length) {
    return (
      <div className="alphabet-challenge">
        <h2>Challenge Complete</h2>
        <p>You answered {score} out of {questions.length} correctly.</p>
        <h3>{Math.round(score / questions.length * 100)}%</h3>

        <button onClick={restartChallenge}>
          Practice Again
        </button>
      </div>
    )
  }

  const current = questions[questionIndex]

  return (
    <div className="alphabet-challenge">

      <h2>Symbolism Challenge</h2>

      <p>
        Question {questionIndex + 1} of {questions.length}
      </p>
    <progress
  className="challenge-progress"
  value={questionIndex + (selectedAnswer !== null ? 1 : 0)}
  max={questions.length}
  aria-label="Challenge progress"
/>
      <div className="challenge-symbol">
        {current.entry.letter}
      </div>

      <h3>What does this letter symbolize?</h3>

      <div className="challenge-options">
        {current.options.map((option) => (
          <button
            key={option.letter}
            disabled={selectedAnswer !== null}
            onClick={() => selectAnswer(option.letter)}
          >
            {option.meaning}
            className={
  selectedAnswer === null
    ? ''
    : option.letter === current.entry.letter
      ? 'correct-answer'
      : option.letter === selectedAnswer
        ? 'incorrect-answer'
        : ''
}
          </button>
        ))}
      </div>

      {selectedAnswer !== null && (
        <div className="challenge-feedback" aria-live="polite">

          <p>
            {selectedAnswer === current.entry.letter
              ? 'Correct! Well done.'
              : `The correct meaning is ${current.entry.meaning}.`}
          </p>

          <button onClick={nextQuestion}>
            {questionIndex === questions.length - 1
              ? 'View Results'
              : 'Next Question'}
          </button>

        </div>
      )}

    </div>
  )
}

export default AlphabetChallenge