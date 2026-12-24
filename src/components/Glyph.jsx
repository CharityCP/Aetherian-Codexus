import { getGlyphDescription } from '../data/glyphAccessibility.js'

function Glyph({ entry, featured = false }) {
  const accessibleDescription = getGlyphDescription(entry.letter)

  if (entry.glyph?.startsWith('/')) {
    return (
      <img
        className={featured ? 'featured-glyph-art' : 'glyph-art'}
        src={entry.glyph}
        alt={accessibleDescription}
      />
    )
  }

  return (
    <span
      className={featured ? 'featured-glyph' : 'glyph-symbol'}
      role="img"
      aria-label={accessibleDescription}
    >
      {entry.glyph ?? entry.letter}
    </span>
  )
}

export default Glyph
