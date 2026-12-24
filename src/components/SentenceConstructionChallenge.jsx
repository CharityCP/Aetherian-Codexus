import { useState } from 'react'
import { curatedSentences, getEnglishTranslation } from '../data/translationSentences.js'
import { useChallengeProgress } from '../hooks/useChallengeProgress.js'
import GlyphSequence from './GlyphSequence.jsx'

function shuffle(items) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] =
      [shuffled[randomIndex], shuffled[index]]
  }

  return shuffled
}

function createQuestions() {
  const uniqueSentences = [
    ...new Map(
      curatedSentences.map((sentence) => [
        getEnglishTranslation(sentence),
        sentence
      ])
    ).values()
  ]

  if (uniqueSentences.length < 5) {
    throw new Error('Sentence construction challenge requires five unique curated sentences.')
  }

  return shuffle(uniqueSentences).slice(0, 5).map((sentence) => ({
    sentence,
    tiles: shuffle([
      sentence.subject.word,
      sentence.verb.word,
      sentence.object.word
    ])
  }))
}

function getSentenceWords(sentence) {
  return [sentence.subject.word, sentence.verb.word, sentence.object.word]
}

function SentenceConstructionChallenge({ onReturnToChamber }) {
  const [questions, setQuestions] = useState(createQuestions)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedWords, setSelectedWords] = useState([])
  const [answers, setAnswers] = useState({})
  const score = Object.values(answers).filter((response) => response.isCorrect).length
  const startNewAttempt = useChallengeProgress('sentence-construction', {
    completed: questionIndex === questions.length,
    correctAnswers: score,
    totalAnswers: questions.length
  })

  function selectTile(word) {
    if (answer !== undefined) return
    setSelectedWords((previousWords) => {
      if (previousWords.includes(word) || previousWords.length >= 3) {
        return previousWords
      }
      return [...previousWords, word]
    })
  }

  function removeTile(index) {
    if (answer !== undefined) return
    setSelectedWords((previousWords) =>
      previousWords.filter((_, wordIndex) => wordIndex !== index)
    )
  }

  function resetSelection() {
    if (answer === undefined) {
      setSelectedWords([])
    }
  }

  function submitAnswer() {
    if (answer !== undefined || selectedWords.length !== 3) return

    const isCorrect = selectedWords.every(
      (word, index) => word === correctWords[index]
    )
    setAnswers((previousAnswers) => {
      if (previousAnswers[questionIndex] !== undefined) {
        return previousAnswers
      }
      return {
        ...previousAnswers,
        [questionIndex]: { words: selectedWords, isCorrect }
      }
    })
  }

  function nextQuestion() {
    setQuestionIndex((previousIndex) =>
      answers[previousIndex] !== undefined ? previousIndex + 1 : previousIndex
    )
    setSelectedWords([])
  }

  function restartChallenge() {
    setQuestions(createQuestions())
    setQuestionIndex(0)
    setSelectedWords([])
    setAnswers({})
    startNewAttempt()
  }

  if (questionIndex === questions.length) {
    return (
      <section className="alphabet-challenge sentence-construction-challenge">
        <h2>Challenge Complete</h2>
        <p>You built {score} out of {questions.length} sentences correctly.</p>
        <h3>{Math.round((score / questions.length) * 100)}%</h3>
        <div className="vocabulary-challenge-actions">
          <button type="button" onClick={restartChallenge}>Practice Again</button>
          <button
            type="button"
            className="return-button"
            onClick={onReturnToChamber}
          >
            Return to Translation Chamber
          </button>
        </div>
      </section>
    )
  }

  const question = questions[questionIndex]
  const answer = answers[questionIndex]
  const correctWords = getSentenceWords(question.sentence)
  const correctSentence = correctWords.join(' ')

  return (
    <section className="alphabet-challenge sentence-construction-challenge">
      <button
        type="button"
        className="return-button sentence-challenge-return"
        onClick={onReturnToChamber}
      >
        Return to Translation Chamber
      </button>

      <h2>Sentence Construction Challenge</h2>
      <p>Question {questionIndex + 1} of {questions.length}</p>
      <progress
        className="challenge-progress"
        value={questionIndex + (answer !== undefined ? 1 : 0)}
        max={questions.length}
        aria-label="Challenge progress"
      />

      <p className="sentence-challenge-prompt">
        {getEnglishTranslation(question.sentence)}
      </p>
      <p>Arrange the three Ætherian words in Subject–Verb–Object order.</p>

      <div className="sentence-challenge-tiles" aria-label="Available word tiles">
        {question.tiles.map((word) => (
          <button
            key={word}
            type="button"
            className="sentence-word-tile"
            disabled={selectedWords.includes(word) || answer !== undefined}
            onClick={() => selectTile(word)}
          >
            {word}
          </button>
        ))}
      </div>

      <div className="sentence-challenge-selection" aria-label="Your sentence">
        {selectedWords.map((word, index) => (
          <button
            key={`${word}-${index}`}
            type="button"
            className="sentence-selected-tile"
            aria-label={`Remove ${word} from your sentence`}
            disabled={answer !== undefined}
            onClick={() => removeTile(index)}
          >
            <span>{index + 1}.</span> {word} <span aria-hidden="true">×</span>
          </button>
        ))}
        {selectedWords.length === 0 && <span className="sentence-selection-hint">Select word tiles in order.</span>}
      </div>

      <div className="sentence-challenge-actions">
        <button
          type="button"
          className="translation-reset"
          disabled={selectedWords.length === 0 || answer !== undefined}
          onClick={resetSelection}
        >
          Reset Selection
        </button>
        <button
          type="button"
          className="challenge-launch"
          disabled={selectedWords.length !== 3 || answer !== undefined}
          onClick={submitAnswer}
        >
          Submit Sentence
        </button>
      </div>

      {answer !== undefined && (
        <div className="challenge-feedback sentence-challenge-feedback" aria-live="polite">
          <p>{answer.isCorrect ? 'Correct! Well done.' : 'Not quite. Here is the correct sentence:'}</p>
          <strong>{correctSentence}</strong>
          <GlyphSequence
            word={correctSentence}
            className="vocabulary-glyph-sequence sentence-challenge-glyphs"
            label="Correct Ætherian sentence glyph sequence"
          />
          <button type="button" onClick={nextQuestion}>
            {questionIndex === questions.length - 1 ? 'View Results' : 'Next Question'}
          </button>
        </div>
      )}
    </section>
  )
}

export default SentenceConstructionChallenge
