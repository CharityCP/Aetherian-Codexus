import { useState } from 'react'
import { vocabulary } from '../data/vocabulary.js'
import { curatedSentences, getEnglishTranslation } from '../data/translationSentences.js'
import GlyphSequence from './GlyphSequence.jsx'
import SentenceConstructionChallenge from './SentenceConstructionChallenge.jsx'

const subjects = [
  ...new Map(
    curatedSentences.map((sentence) => [sentence.subject.word, sentence.subject])
  ).values()
]

function TranslationChamber({ initialChallenge }) {
  const example = curatedSentences.find(
    (sentence) =>
      sentence.subject.word === 'Suvana' &&
      sentence.verb.word === 'Tal' &&
      sentence.object.word === 'Lin'
  )
  const [selectedSentence, setSelectedSentence] = useState(example)
  const [lookupDirection, setLookupDirection] = useState('aetherian-to-english')
  const [lookupInput, setLookupInput] = useState('')
  const [lookupResult, setLookupResult] = useState(null)
  const [builderMode, setBuilderMode] = useState('beginner')
  const [sentenceChallengeOpen, setSentenceChallengeOpen] = useState(
    initialChallenge === 'sentence-construction'
  )

  if (sentenceChallengeOpen) {
    return (
      <SentenceConstructionChallenge
        onReturnToChamber={() => setSentenceChallengeOpen(false)}
      />
    )
  }

  function getOptionLabel(entry) {
    return builderMode === 'beginner'
      ? `${entry.word} — ${entry.meaning}`
      : entry.word
  }

  const availableVerbs = [
    ...new Map(
      curatedSentences
        .filter((sentence) => sentence.subject.word === selectedSentence.subject.word)
        .map((sentence) => [sentence.verb.word, sentence.verb])
    ).values()
  ]
  const availableObjects = curatedSentences
    .filter(
      (sentence) =>
        sentence.subject.word === selectedSentence.subject.word &&
        sentence.verb.word === selectedSentence.verb.word
    )
    .map((sentence) => sentence.object)

  function chooseSubject(word) {
    const nextSentence = curatedSentences.find((sentence) => sentence.subject.word === word)
    setSelectedSentence(nextSentence)
  }

  function chooseVerb(word) {
    const nextSentence = curatedSentences.find(
      (sentence) =>
        sentence.subject.word === selectedSentence.subject.word &&
        sentence.verb.word === word
    )
    setSelectedSentence(nextSentence)
  }

  function chooseObject(word) {
    const nextSentence = curatedSentences.find(
      (sentence) =>
        sentence.subject.word === selectedSentence.subject.word &&
        sentence.verb.word === selectedSentence.verb.word &&
        sentence.object.word === word
    )
    setSelectedSentence(nextSentence)
  }

  function resetBuilder() {
    setSelectedSentence(example)
  }

  function lookUpWord(event) {
    event.preventDefault()
    const query = lookupInput.normalize('NFC').trim()
    if (!query) {
      setLookupResult({ kind: 'empty' })
      return
    }

    const normalizedQuery = query.toLocaleLowerCase()
    const entry = vocabulary.find((candidate) => {
      const value =
        lookupDirection === 'aetherian-to-english'
          ? candidate.word
          : candidate.meaning
      return value.normalize('NFC').toLocaleLowerCase() === normalizedQuery
    })

    setLookupResult(entry
      ? {
          kind: 'found',
          entry,
          translation:
            lookupDirection === 'aetherian-to-english'
              ? entry.meaning
              : entry.word
        }
      : { kind: 'unsupported', query })
  }

  const englishTranslation = getEnglishTranslation(selectedSentence)
  const aetherianSentence = [
    selectedSentence.subject.word,
    selectedSentence.verb.word,
    selectedSentence.object.word
  ].join(' ')

  return (
    <div className="translation-chamber">
      <section className="translation-section">
        <h3>Grammar Discovery</h3>
        <p>
          Ætherian sentences follow Subject–Verb–Object order. The subject performs
          the action, and the object receives it.
        </p>
        <div className="grammar-pattern" aria-label="Subject, verb, object">
          <span>Subject</span>
          <span aria-hidden="true">+</span>
          <span>Verb</span>
          <span aria-hidden="true">+</span>
          <span>Object</span>
        </div>
        <p className="grammar-example">
          <strong>Suvana Tal Lin</strong>
          <span aria-hidden="true">—</span>
          <span>We create light.</span>
        </p>
      </section>

      <section className="translation-section">
        <h3>Interactive Sentence Builder</h3>
        <p>Choose from curated SVO combinations using vocabulary from the dictionary.</p>

        <div className="translation-mode-switch" role="group" aria-label="Sentence builder mode">
          {['beginner', 'advanced'].map((mode) => (
            <button
              key={mode}
              type="button"
              className="vocabulary-filter"
              aria-pressed={builderMode === mode}
              onClick={() => setBuilderMode(mode)}
            >
              {mode === 'beginner' ? 'Beginner' : 'Advanced'}
            </button>
          ))}
        </div>

        <div className="sentence-builder-controls">
          <label>
            Subject
            <select
              value={selectedSentence.subject.word}
              onChange={(event) => chooseSubject(event.target.value)}
            >
              {subjects.map((entry) => (
                <option key={entry.word} value={entry.word}>{getOptionLabel(entry)}</option>
              ))}
            </select>
          </label>

          <label>
            Verb
            <select
              value={selectedSentence.verb.word}
              onChange={(event) => chooseVerb(event.target.value)}
            >
              {availableVerbs.map((entry) => (
                <option key={entry.word} value={entry.word}>{getOptionLabel(entry)}</option>
              ))}
            </select>
          </label>

          <label>
            Object
            <select
              value={selectedSentence.object.word}
              onChange={(event) => chooseObject(event.target.value)}
            >
              {availableObjects.map((entry) => (
                <option key={entry.word} value={entry.word}>{getOptionLabel(entry)}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="constructed-sentence" aria-live="polite">
          <span className="translation-result-label">Ætherian sentence</span>
          <strong>{aetherianSentence}</strong>
          <GlyphSequence
            word={aetherianSentence}
            className="vocabulary-glyph-sequence translation-glyph-sequence"
            label="Constructed Ætherian sentence glyph sequence"
          />
          <span className="translation-result-label">English translation</span>
          <p>{englishTranslation}</p>
        </div>

        <button type="button" className="translation-reset" onClick={resetBuilder}>
          Reset
        </button>
      </section>

      <section className="translation-section translation-challenge-launcher">
        <h3>Sentence Construction Challenge</h3>
        <p>Arrange three vocabulary words into the displayed Subject–Verb–Object sentence.</p>
        <button
          type="button"
          className="challenge-launch"
          onClick={() => setSentenceChallengeOpen(true)}
        >
          Start Sentence Challenge
        </button>
      </section>

      <section className="translation-section">
        <h3>Translation Console</h3>
        <p>Look up a single word using the CSV-backed vocabulary dictionary.</p>

        <form className="translation-console-form" onSubmit={lookUpWord}>
          <label>
            Lookup direction
            <select
              value={lookupDirection}
              onChange={(event) => setLookupDirection(event.target.value)}
            >
              <option value="aetherian-to-english">Ætherian to English</option>
              <option value="english-to-aetherian">English to Ætherian</option>
            </select>
          </label>
          <label className="translation-console-query">
            Word
            <input
              type="search"
              value={lookupInput}
              onChange={(event) => setLookupInput(event.target.value)}
              placeholder={
                lookupDirection === 'aetherian-to-english'
                  ? 'Enter an Ætherian word'
                  : 'Enter an English meaning'
              }
            />
          </label>
          <button type="submit" className="challenge-launch">Look up</button>
        </form>

        {lookupResult && (
          <div className="translation-console-result" role="status" aria-live="polite">
            {lookupResult.kind === 'empty' ? (
              <p>Enter a word to look up.</p>
            ) : lookupResult.kind === 'unsupported' ? (
              <p>
                Unsupported word: “{lookupResult.query}” is not in the vocabulary dictionary.
                No translation is available.
              </p>
            ) : (
              <p>
                <strong>{lookupResult.entry.word}</strong>
                <span> — </span>
                {lookupResult.translation}
                <span className="translation-category">{lookupResult.entry.category}</span>
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default TranslationChamber
