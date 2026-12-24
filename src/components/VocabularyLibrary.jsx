import { useState } from 'react'
import { vocabulary } from '../data/vocabulary.js'
import GlyphSequence from './GlyphSequence.jsx'
import VocabularyChallenge from './VocabularyChallenge.jsx'

const categoryOrder = ['Core Concepts', 'Emotions', 'Actions', 'Pronouns', 'Adjectives', 'Nouns']
const vocabularyCategories = new Set(vocabulary.map((entry) => entry.category))
const categories = [
  'All',
  ...categoryOrder.filter((category) => vocabularyCategories.has(category)),
  ...[...vocabularyCategories]
    .filter((category) => !categoryOrder.includes(category))
    .sort()
]
const challengeModes = [
  { id: 'aetherianToEnglish', label: 'Ætherian to English' },
  { id: 'englishToAetherian', label: 'English to Ætherian' },
  { id: 'glyphRecognition', label: 'Glyph Recognition' }
]

const challengeModeById = {
  'vocabulary-aetherian-to-english': 'aetherianToEnglish',
  'vocabulary-english-to-aetherian': 'englishToAetherian',
  'vocabulary-glyph-recognition': 'glyphRecognition'
}

function VocabularyLibrary({ initialChallenge }) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedWord, setSelectedWord] = useState(vocabulary[0])
  const [activeChallenge, setActiveChallenge] = useState(
    () => challengeModeById[initialChallenge] ?? null
  )
  const normalizedSearch = search.trim().toLocaleLowerCase()

  const filteredVocabulary = vocabulary.filter((entry) => {
    const matchesSearch =
      entry.word.toLowerCase().includes(normalizedSearch) ||
      entry.meaning.toLowerCase().includes(normalizedSearch)
    const matchesCategory =
      activeCategory === 'All' || entry.category === activeCategory

    return matchesSearch && matchesCategory
  })
  const featuredWord =
    filteredVocabulary.find((entry) => entry.word === selectedWord.word) ??
    filteredVocabulary[0] ??
    selectedWord

  if (activeChallenge) {
    return (
      <VocabularyChallenge
        mode={activeChallenge}
        onReturnToLibrary={() => setActiveChallenge(null)}
      />
    )
  }

  return (
    <div className="vocabulary-library">
      <div className="vocabulary-controls">
        <label className="vocabulary-search-label" htmlFor="vocabulary-search">
          Search Ætherian words or English meanings
        </label>
        <input
          id="vocabulary-search"
          className="vocabulary-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search vocabulary"
        />

        <div className="vocabulary-filters" aria-label="Filter vocabulary by category">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className="vocabulary-filter"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <section className="vocabulary-challenge-launcher" aria-labelledby="vocabulary-challenge-heading">
        <h3 id="vocabulary-challenge-heading">Vocabulary Challenges</h3>
        <div className="vocabulary-challenge-modes">
          {challengeModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className="challenge-launch"
              onClick={() => setActiveChallenge(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </section>

      <div className="vocabulary-discovery">
        <div className="vocabulary-grid" aria-label="Vocabulary words">
          {filteredVocabulary.length > 0 ? (
            filteredVocabulary.map((entry) => (
              <button
                key={entry.word}
                type="button"
                className={`vocabulary-card${
                  featuredWord.word === entry.word ? ' active-vocabulary-card' : ''
                }`}
                aria-pressed={featuredWord.word === entry.word}
                onClick={() => setSelectedWord(entry)}
              >
                <span className="vocabulary-card-word">{entry.word}</span>
                <span className="vocabulary-card-meaning">{entry.meaning}</span>
                <span className="vocabulary-card-category">{entry.category}</span>
              </button>
            ))
          ) : (
            <p className="vocabulary-empty">No vocabulary matches your search.</p>
          )}
        </div>

        <section className="vocabulary-featured" aria-live="polite">
          <span className="vocabulary-featured-label">Featured Word</span>
          <h3>{featuredWord.word}</h3>
          <GlyphSequence
            word={featuredWord.word}
            className="vocabulary-glyph-sequence"
          />
          <p className="vocabulary-featured-meaning">{featuredWord.meaning}</p>
          <span className="vocabulary-featured-category">{featuredWord.category}</span>
        </section>
      </div>
    </div>
  )
}

export default VocabularyLibrary
