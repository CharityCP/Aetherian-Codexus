import AlphabetChallenge from './AlphabetChallenge.jsx'
import { useState } from 'react'
import { alphabet } from '../data/alphabet.js'

function LivingAlphabet() {
  const [selectedGlyph, setSelectedGlyph] = useState(alphabet[0])
  const [learningMode, setLearningMode] = useState('discovery')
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

        <span className="featured-glyph">
          {selectedGlyph.glyph ?? selectedGlyph.letter}
        </span>

        <h3>{selectedGlyph.meaning}</h3>

        <p>Phonetic Sound: {selectedGlyph.sound}</p>

        {!selectedGlyph.glyph && (
          <p>Original glyph artwork pending.</p>
        )}

      </div>

      <div className="alphabet-grid">

        {alphabet.map((entry) => (
          <button
            key={entry.letter}
            className={`glyph-card ${
              selectedGlyph.letter === entry.letter
                ? 'active-glyph'
                : ''
            }`}
            aria-pressed={selectedGlyph.letter === entry.letter}
            onClick={() => setSelectedGlyph(entry)}
          >
            <span>{entry.letter}</span>
            <span className="glyph-symbol">
              {entry.glyph ?? '—'}
            </span>
            <span>{entry.meaning}</span>
          </button>
        ))}

      </div>

    </div>
  )
}

export default LivingAlphabet