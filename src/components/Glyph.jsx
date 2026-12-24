function Glyph({ entry, featured = false }) {
  if (entry.glyph?.startsWith('/')) {
    return (
      <img
        className={featured ? 'featured-glyph-art' : 'glyph-art'}
        src={entry.glyph}
        alt=""
        aria-hidden="true"
      />
    )
  }

  return (
    <span className={featured ? 'featured-glyph' : 'glyph-symbol'}>
      {entry.glyph ?? entry.letter}
    </span>
  )
}

export default Glyph
