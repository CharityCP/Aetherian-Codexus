import { alphabet } from '../data/alphabet.js'
import { describeGlyphSequence } from '../data/glyphAccessibility.js'
import Glyph from './Glyph.jsx'

const glyphsByLetter = new Map(alphabet.map((entry) => [entry.letter, entry]))

function GlyphSequence({
  word,
  className = 'vocabulary-glyph-sequence',
  label,
  hideSpelling = false
}) {
  const accessibleLabel = hideSpelling
    ? `${label ?? 'Glyph sequence'}: ${describeGlyphSequence(word)}`
    : label ?? `${word} glyph sequence`

  return (
    <div
      className={className}
      role="img"
      aria-label={accessibleLabel}
    >
      {word.trim().split(/\s+/).filter(Boolean).map((token, tokenIndex) => (
        <span className="glyph-sequence-word" key={`${token}-${tokenIndex}`}>
          {Array.from(token, (letter, letterIndex) => {
            const baseLetter = letter.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
            const entry = glyphsByLetter.get(baseLetter)
            return entry ? (
              <span
                className="vocabulary-sequence-glyph"
                key={`${letter}-${letterIndex}`}
              >
                <Glyph entry={entry} />
              </span>
            ) : null
          })}
        </span>
      ))}
    </div>
  )
}

export default GlyphSequence
