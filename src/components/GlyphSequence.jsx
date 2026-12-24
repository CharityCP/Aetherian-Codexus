import { alphabet } from '../data/alphabet.js'
import Glyph from './Glyph.jsx'

const glyphsByLetter = new Map(alphabet.map((entry) => [entry.letter, entry]))

function GlyphSequence({ word, className = 'vocabulary-glyph-sequence', label }) {
  return (
    <div
      className={className}
      role="img"
      aria-label={label ?? `${word} glyph sequence`}
    >
      {Array.from(word, (letter, index) => {
        const baseLetter = letter.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
        const entry = glyphsByLetter.get(baseLetter)
        return entry ? (
          <span className="vocabulary-sequence-glyph" key={`${letter}-${index}`}>
            <Glyph entry={entry} />
          </span>
        ) : null
      })}
    </div>
  )
}

export default GlyphSequence
