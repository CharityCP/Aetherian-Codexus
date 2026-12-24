import { useState } from 'react'
import { alphabet } from '../data/alphabet.js'
import { vocabulary } from '../data/vocabulary.js'
import { curatedSentences, getEnglishTranslation } from '../data/translationSentences.js'
import { useChallengeProgress } from '../hooks/useChallengeProgress.js'
import AccessibleGlyphDescription from './AccessibleGlyphDescription.jsx'
import Glyph from './Glyph.jsx'
import GlyphSequence from './GlyphSequence.jsx'

const levels = [
  {
    id: 'glyph-decoder',
    title: 'Glyph Decoder',
    description: 'Identify the alphabet letter represented by a single glyph.'
  },
  {
    id: 'word-cipher',
    title: 'Word Cipher',
    description: 'Decode a glyph sequence into its Ætherian vocabulary word.'
  },
  {
    id: 'transmission-decoder',
    title: 'Transmission Decoder',
    description: 'Arrange English word tiles to decode a full sentence.'
  }
]

function shuffle(items) {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] =
      [shuffled[randomIndex], shuffled[index]]
  }

  return shuffled
}

function createQuestions(level) {
  if (level === 'glyph-decoder') {
    return shuffle(alphabet).slice(0, 5).map((entry) => ({
      entry,
      options: shuffle([
        entry,
        ...shuffle(alphabet.filter((candidate) => candidate.letter !== entry.letter))
          .slice(0, 3)
      ])
    }))
  }

  if (level === 'word-cipher') {
    return shuffle(vocabulary).slice(0, 5).map((entry) => ({ entry }))
  }

  const uniqueSentences = [
    ...new Map(
      curatedSentences.map((sentence) => [
        getEnglishTranslation(sentence),
        sentence
      ])
    ).values()
  ]

  if (uniqueSentences.length < 5) {
    throw new Error('Transmission Decoder requires five unique curated sentences.')
  }

  return shuffle(uniqueSentences).slice(0, 5).map((sentence) => {
    const englishWords = getEnglishTranslation(sentence)
      .replace(/[.!?]+$/, '')
      .split(/\s+/)

    return {
      sentence,
      englishWords,
      tiles: shuffle(englishWords.map((word, index) => ({ id: index, word })))
    }
  })
}

function normalizeWord(word) {
  return word.normalize('NFC').trim().toLocaleLowerCase()
}

function GlyphReferencePanel({ visible, onToggle }) {
  return (
    <div className="cipher-glyph-reference">
      <button
        type="button"
        className="cipher-glyph-reference-toggle"
        aria-expanded={visible}
        aria-controls="cipher-glyph-reference-grid"
        onClick={onToggle}
      >
        {visible ? 'Hide Glyph Reference' : 'Show Glyph Reference'}
      </button>
      <div
        id="cipher-glyph-reference-grid"
        className="cipher-glyph-reference-grid"
        role="list"
        aria-label="English letter and Ætherian glyph reference"
        hidden={!visible}
      >
        {alphabet.map((entry) => (
          <div
            className="cipher-glyph-reference-card"
            key={entry.letter}
            role="listitem"
          >
            <span className="cipher-glyph-reference-letter">{entry.letter}</span>
            <Glyph entry={entry} />
          </div>
        ))}
      </div>
    </div>
  )
}

function CipherLevel({ level, onReturnToVault }) {
  const levelInfo = levels.find((entry) => entry.id === level)
  const [questions, setQuestions] = useState(() => createQuestions(level))
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [wordGuess, setWordGuess] = useState('')
  const [selectedTiles, setSelectedTiles] = useState([])
  const [hintVisible, setHintVisible] = useState(false)
  const [hintUsed, setHintUsed] = useState(false)
  const [glyphReferenceVisible, setGlyphReferenceVisible] = useState(false)
  const score = Object.values(answers).filter((answer) => answer.isCorrect).length
  const itemOutcomes = questions.flatMap((question, index) => {
    const answer = answers[index]
    if (!answer || level === 'transmission-decoder') return []
    return [{
      type: level === 'glyph-decoder' ? 'glyph' : 'vocabulary',
      id: level === 'glyph-decoder' ? question.entry.letter : question.entry.word,
      correct: answer.isCorrect,
      assisted: answer.assisted
    }]
  })
  const startNewAttempt = useChallengeProgress(level, {
    completed: questionIndex === questions.length,
    correctAnswers: score,
    totalAnswers: questions.length,
    itemOutcomes
  })

  function saveAnswer(response) {
    setAnswers((previousAnswers) => {
      if (previousAnswers[questionIndex] !== undefined) {
        return previousAnswers
      }
      return { ...previousAnswers, [questionIndex]: response }
    })
  }

  function nextQuestion() {
    setQuestionIndex((previousIndex) =>
      answers[previousIndex] !== undefined ? previousIndex + 1 : previousIndex
    )
    setWordGuess('')
    setSelectedTiles([])
    setHintVisible(false)
    setHintUsed(false)
  }

  function retryLevel() {
    setQuestions(createQuestions(level))
    setQuestionIndex(0)
    setAnswers({})
    setWordGuess('')
    setSelectedTiles([])
    setHintVisible(false)
    setHintUsed(false)
    startNewAttempt()
  }

  function submitWordGuess(event) {
    event.preventDefault()
    if (answers[questionIndex] !== undefined) return

    const isCorrect = normalizeWord(wordGuess) === normalizeWord(question.entry.word)
    saveAnswer({ isCorrect, assisted: hintUsed })
  }

  function submitTransmission() {
    if (
      answers[questionIndex] !== undefined ||
      selectedTiles.length !== question.englishWords.length
    ) {
      return
    }

    const isCorrect = selectedTiles.every(
      (tile, index) => tile.word === question.englishWords[index]
    )
    saveAnswer({ isCorrect })
  }

  function selectTile(tile) {
    if (answers[questionIndex] !== undefined) return
    setSelectedTiles((previousTiles) =>
      previousTiles.some((selected) => selected.id === tile.id)
        ? previousTiles
        : [...previousTiles, tile]
    )
  }

  function removeTile(index) {
    if (answers[questionIndex] !== undefined) return
    setSelectedTiles((previousTiles) =>
      previousTiles.filter((_, tileIndex) => tileIndex !== index)
    )
  }

  if (questionIndex === questions.length) {
    return (
      <section className="cipher-level alphabet-challenge">
        <h3>Simulation Complete</h3>
        <p>You decoded {score} out of {questions.length} puzzles correctly.</p>
        <h4>{Math.round((score / questions.length) * 100)}%</h4>
        <div className="cipher-result-actions">
          <button type="button" className="challenge-launch" onClick={retryLevel}>
            Retry Level
          </button>
          <button type="button" className="return-button" onClick={onReturnToVault}>
            Return to Cipher Vault
          </button>
        </div>
      </section>
    )
  }

  const question = questions[questionIndex]
  const answer = answers[questionIndex]
  const progress = questionIndex + (answer !== undefined ? 1 : 0)

  function getHint() {
    if (level === 'glyph-decoder') {
      return `Phonetic sound: ${question.entry.sound}`
    }
    if (level === 'word-cipher') {
      return `Vocabulary category: ${question.entry.category}`
    }
    return 'Use Subject–Verb–Object order.'
  }

  return (
    <section className="cipher-level alphabet-challenge">
      <div className="cipher-level-heading">
        <span className="cipher-simulation-status">FICTIONAL TRAINING SIMULATION</span>
        <button type="button" className="return-button" onClick={onReturnToVault}>
          Return to Cipher Vault
        </button>
      </div>

      <h3>{levelInfo.title}</h3>
      <p>Challenge {questionIndex + 1} of {questions.length}</p>
      <progress
        className="challenge-progress"
        value={progress}
        max={questions.length}
        aria-label="Cipher level progress"
      />

      {level === 'glyph-decoder' && (
        <>
          <p>Identify the letter encoded by this glyph.</p>
          <div className="cipher-single-glyph">
            <Glyph entry={question.entry} featured />
          </div>
          <AccessibleGlyphDescription word={question.entry.letter} />
          <div className="challenge-options cipher-glyph-options">
            {question.options.map((option) => (
              <button
                key={option.letter}
                type="button"
                className={
                  answer === undefined
                    ? ''
                    : option.letter === question.entry.letter
                      ? 'correct-answer'
                      : answer.selectedLetter === option.letter
                        ? 'incorrect-answer'
                        : ''
                }
                disabled={answer !== undefined}
                onClick={() => {
                  if (answer === undefined) {
                    saveAnswer({
                      isCorrect: option.letter === question.entry.letter,
                      selectedLetter: option.letter,
                      assisted: hintUsed
                    })
                  }
                }}
              >
                {option.letter}
              </button>
            ))}
          </div>
        </>
      )}

      {level === 'word-cipher' && (
        <>
          <p>Enter the Ætherian word represented by this sequence.</p>
          <GlyphSequence
            word={question.entry.word}
            className="vocabulary-glyph-sequence cipher-word-sequence"
            label="Fictional training simulation encoded word"
            hideSpelling
          />
          <AccessibleGlyphDescription word={question.entry.word} />
          <GlyphReferencePanel
            visible={glyphReferenceVisible}
            onToggle={() => setGlyphReferenceVisible((visible) => !visible)}
          />
          <form className="cipher-word-form" onSubmit={submitWordGuess}>
            <label htmlFor="cipher-word-answer">Ætherian word</label>
            <input
              id="cipher-word-answer"
              type="text"
              autoComplete="off"
              value={wordGuess}
              disabled={answer !== undefined}
              onChange={(event) => setWordGuess(event.target.value)}
            />
            <button
              type="submit"
              className="challenge-launch"
              disabled={answer !== undefined || wordGuess.trim().length === 0}
            >
              Decode Word
            </button>
          </form>
        </>
      )}

      {level === 'transmission-decoder' && (
        <>
          <p>Arrange the English words to decode the fictional transmission.</p>
          <GlyphSequence
            word={[
              question.sentence.subject.word,
              question.sentence.verb.word,
              question.sentence.object.word
            ].join(' ')}
            className="vocabulary-glyph-sequence cipher-transmission-sequence"
            label="Fictional training simulation encoded sentence"
            hideSpelling
          />
          <AccessibleGlyphDescription
            word={[
              question.sentence.subject.word,
              question.sentence.verb.word,
              question.sentence.object.word
            ].join(' ')}
          />
          <GlyphReferencePanel
            visible={glyphReferenceVisible}
            onToggle={() => setGlyphReferenceVisible((visible) => !visible)}
          />
          <div className="cipher-word-tiles" aria-label="Shuffled English word tiles">
            {question.tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className="cipher-word-tile"
                disabled={
                  answer !== undefined ||
                  selectedTiles.some((selected) => selected.id === tile.id)
                }
                onClick={() => selectTile(tile)}
              >
                {tile.word}
              </button>
            ))}
          </div>
          <div className="cipher-selected-words" aria-label="Your English sentence">
            {selectedTiles.map((tile, index) => (
              <button
                key={tile.id}
                type="button"
                className="cipher-selected-tile"
                aria-label={`Remove ${tile.word}`}
                disabled={answer !== undefined}
                onClick={() => removeTile(index)}
              >
                <span>{index + 1}.</span> {tile.word} <span aria-hidden="true">×</span>
              </button>
            ))}
            {selectedTiles.length === 0 && (
              <span className="cipher-selection-hint">Select English words in order.</span>
            )}
          </div>
          <div className="cipher-answer-actions">
            <button
              type="button"
              className="translation-reset"
              disabled={selectedTiles.length === 0 || answer !== undefined}
              onClick={() => setSelectedTiles([])}
            >
              Reset Selection
            </button>
            <button
              type="button"
              className="challenge-launch"
              disabled={
                selectedTiles.length !== question.englishWords.length ||
                answer !== undefined
              }
              onClick={submitTransmission}
            >
              Submit Transmission
            </button>
          </div>
        </>
      )}

      {answer === undefined ? (
        <div className="cipher-hint-area">
          <button
            type="button"
            className="cipher-hint-button"
            aria-expanded={hintVisible}
            onClick={() => {
              setHintUsed(true)
              setHintVisible((visible) => !visible)
            }}
          >
            {hintVisible ? 'Hide Hint' : 'Show Hint'}
          </button>
          {hintVisible && <p>{getHint()}</p>}
        </div>
      ) : (
        <div className="challenge-feedback cipher-feedback" aria-live="polite">
          <p>{answer.isCorrect ? 'Decoded correctly.' : 'That decoding is not correct.'}</p>
          {level === 'glyph-decoder' && (
            <p>Correct letter: {question.entry.letter}</p>
          )}
          {level === 'word-cipher' && (
            <p>
              Correct word: {question.entry.word} — {question.entry.meaning}
            </p>
          )}
          {level === 'transmission-decoder' && (
            <>
              <p>Correct translation: {getEnglishTranslation(question.sentence)}</p>
              <GlyphSequence
                word={[
                  question.sentence.subject.word,
                  question.sentence.verb.word,
                  question.sentence.object.word
                ].join(' ')}
                className="vocabulary-glyph-sequence cipher-feedback-sequence"
                label="Correct fictional transmission glyph sequence"
              />
            </>
          )}
          <button
            type="button"
            className="challenge-launch"
            onClick={nextQuestion}
          >
            {questionIndex === questions.length - 1 ? 'View Results' : 'Next Puzzle'}
          </button>
        </div>
      )}
    </section>
  )
}

const levelByChallenge = {
  'glyph-decoder': 'glyph-decoder',
  'word-cipher': 'word-cipher',
  'transmission-decoder': 'transmission-decoder'
}

function CipherVault({ initialChallenge }) {
  const [activeLevel, setActiveLevel] = useState(
    () => levelByChallenge[initialChallenge] ?? null
  )

  return (
    <div className="cipher-vault">
      <header className="cipher-terminal-header">
        <span className="cipher-terminal-kicker">UNITY NEXUS // DECODING TERMINAL</span>
        <h3>Cipher Vault</h3>
        <div className="cipher-status-indicators" aria-label="Terminal status">
          <span><i className="cipher-status-dot" /> TRAINING LINK: ACTIVE</span>
          <span><i className="cipher-status-dot" /> TRANSMISSION: SIMULATED</span>
          <span><i className="cipher-status-dot" /> SECURITY: STABLE</span>
        </div>
        <p>All transmissions are fictional training simulations.</p>
      </header>

      {activeLevel ? (
        <CipherLevel
          key={activeLevel}
          level={activeLevel}
          onReturnToVault={() => setActiveLevel(null)}
        />
      ) : (
        <div className="cipher-level-grid">
          {levels.map((level) => (
            <section className="cipher-level-card" key={level.id}>
              <span className="cipher-simulation-status">SIMULATION ONLY</span>
              <h4>{level.title}</h4>
              <p>{level.description}</p>
              <button
                type="button"
                className="challenge-launch"
                onClick={() => setActiveLevel(level.id)}
              >
                Begin Training
              </button>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

export default CipherVault
