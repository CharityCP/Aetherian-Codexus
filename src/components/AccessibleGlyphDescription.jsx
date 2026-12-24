import { useId, useState } from 'react'
import { describeGlyphSequence } from '../data/glyphAccessibility.js'

function AccessibleGlyphDescription({ word }) {
  const [visible, setVisible] = useState(false)
  const descriptionId = useId()

  return (
    <div className="glyph-description-disclosure">
      <button
        type="button"
        className="glyph-description-toggle"
        aria-expanded={visible}
        aria-controls={descriptionId}
        onClick={() => setVisible((previousVisible) => !previousVisible)}
      >
        {visible ? 'Hide text description' : 'Show text description'}
      </button>
      <p
        id={descriptionId}
        className="glyph-description-text"
        hidden={!visible}
      >
        {describeGlyphSequence(word)}
      </p>
    </div>
  )
}

export default AccessibleGlyphDescription
