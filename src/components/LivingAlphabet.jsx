import AlphabetChallenge from './AlphabetChallenge.jsx'
import { useState } from 'react'
import { alphabet } from '../data/alphabet.js'
import Glyph from './Glyph.jsx'

function LivingAlphabet({ initialChallenge }) {
  const [selectedGlyph, setSelectedGlyph] = useState(alphabet[0])
  const [learningMode, setLearningMode] = useState(
    initialChallenge === 'symbolism-challenge' ? 'challenge' : 'discovery'
  )

  function navigateGlyphGrid(event, index) {
    const grid = event.currentTarget.parentElement
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length
    let nextIndex = index

    if (event.key === 'ArrowRight') nextIndex = Math.min(index + 1, alphabet.length - 1)
    else if (event.key === 'ArrowLeft') nextIndex = Math.max(index - 1, 0)
    else if (event.key === 'ArrowDown') nextIndex = Math.min(index + columns, alphabet.length - 1)
    else if (event.key === 'ArrowUp') nextIndex = Math.max(index - columns, 0)
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = alphabet.length - 1
    else return

    event.preventDefault()
    setSelectedGlyph(alphabet[nextIndex])
    grid.children[nextIndex]?.focus()
  }

  if (learningMode === 'challenge') {
 
    return (
    <div className="living-alphabet">

      <button
        className="return-button"
        onClick={() => setLearningMode('discovery')}
      >
        Return to Discovery
      </button>

      <AlphabetChallenge />

    </div>
  )
}
  
  return (
    <div className="living-alphabet">

      <h2>The Ætherian Alphabet</h2>
      <p>Select a letter to discover its sound and symbolic meaning.</p>
    
    <button
  className="challenge-launch"
  onClick={() => setLearningMode('challenge')}
>
  Start Symbolism Challenge
</button>
      <div className="glyph-display">

        <span className="featured-letter">
          {selectedGlyph.letter}
        </span>

        <Glyph entry={selectedGlyph} featured />

        <h3>{selectedGlyph.meaning}</h3>

        <p>Phonetic Sound: {selectedGlyph.sound}</p>

      </div>

      <div className="alphabet-grid" role="group" aria-label="Ætherian alphabet glyphs">

        {alphabet.map((entry, index) => (
          <button
            key={entry.letter}
            className={`glyph-card ${
              selectedGlyph.letter === entry.letter
                ? 'active-glyph'
                : ''
            }`}
            aria-pressed={selectedGlyph.letter === entry.letter}
            onKeyDown={(event) => navigateGlyphGrid(event, index)}
            onClick={() => setSelectedGlyph(entry)}
          >
            <span>{entry.letter}</span>
            <Glyph entry={entry} />
            <span>{entry.meaning}</span>
          </button>
        ))}

      </div>

    </div>
  )
}

export default LivingAlphabet