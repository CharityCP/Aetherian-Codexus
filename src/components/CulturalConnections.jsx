import { useState } from 'react'
import { vocabulary } from '../data/vocabulary.js'
import GlyphSequence from './GlyphSequence.jsx'

const featuredWordSpellings = ['Rin', 'Pavira', 'Feyra', 'Rinara', 'Velara']
const featuredWords = featuredWordSpellings.map((word) => {
  const entry = vocabulary.find((candidate) => candidate.word === word)
  if (!entry) {
    throw new Error(`Cultural Connections is missing canonical vocabulary "${word}".`)
  }
  return entry
})

const reflectionQuestions = [
  'Which languages, expressions, or names help shape your sense of identity?',
  'How can symbols support communication across languages, and why might their meanings depend on cultural context?',
  'What helps people preserve their differences while cooperating toward shared goals?'
]

function CulturalConnections() {
  const [selectedWord, setSelectedWord] = useState(featuredWords[0])

  return (
    <section className="cultural-connections" aria-labelledby="cultural-connections-title">
      <header className="culture-intro">
        <span className="culture-kicker">CULTURE // COMMUNICATION // CONNECTION</span>
        <h2 id="cultural-connections-title">Cultural Connections</h2>
        <p>
          Language and visual expression can carry identity, invite understanding,
          and help people work together without asking them to become the same.
        </p>
      </header>

      <div className="culture-section-grid">
        <section className="culture-theme" aria-labelledby="culture-identity-title">
          <span className="culture-section-index">01</span>
          <h3 id="culture-identity-title">Language and Identity</h3>
          <p>
            Languages hold words, expressions, names, and ways of describing
            experience. They can connect people to family and community, and
            offer a meaningful way to express who they are.
          </p>
          <p>
            Respecting linguistic diversity means making room for people to
            share their identities in the languages and forms of expression
            that matter to them.
          </p>
        </section>

        <section className="culture-theme" aria-labelledby="culture-symbols-title">
          <span className="culture-section-index">02</span>
          <h3 id="culture-symbols-title">Symbols Across Cultures</h3>
          <p>
            Images, gestures, patterns, and written symbols can communicate
            alongside spoken language. They can make ideas visible and offer
            another path into a conversation.
          </p>
          <p>
            A symbol is not guaranteed to mean the same thing to everyone.
            Context, experience, and community shape interpretation, so
            curiosity and questions matter.
          </p>
        </section>

        <section className="culture-theme" aria-labelledby="culture-unity-title">
          <span className="culture-section-index">03</span>
          <h3 id="culture-unity-title">Unity Through Diversity</h3>
          <p>
            Mutual understanding grows when people listen, ask rather than
            assume, and make space for different perspectives. Translation
            and visual communication can help bridge gaps while honoring
            what makes each voice distinct.
          </p>
          <p>
            Cooperation does not require cultural sameness. Shared goals can
            be pursued through respect, clear communication, and learning
            from one another.
          </p>
        </section>

        <section className="culture-theme culture-purpose" aria-labelledby="culture-purpose-title">
          <span className="culture-section-index">04</span>
          <h3 id="culture-purpose-title">The Purpose of Ætherian</h3>
          <p>
            Within the fictional world of <em>Synth Nova Chronicles</em>,
            Ætherian is a shared language imagined to support connection
            between people. It complements the languages and cultural
            identities already present; it does not replace them.
          </p>
          <p>
            Its purpose in this museum is to invite exploration of
            communication, mutual understanding, and cooperation.
          </p>
        </section>
      </div>

      <section className="culture-vocabulary" aria-labelledby="culture-vocabulary-title">
        <div className="culture-vocabulary-copy">
          <span className="culture-section-index">CANONICAL VOCABULARY</span>
          <h3 id="culture-vocabulary-title">Words for Shared Values</h3>
          <p>
            Select a word to view its established meaning and glyph sequence.
            All entries are drawn from the Ætherian vocabulary dataset.
          </p>
          <div className="culture-word-choices" role="group" aria-label="Featured Ætherian words">
            {featuredWords.map((entry) => (
              <button
                key={entry.word}
                type="button"
                className="culture-word-choice"
                aria-pressed={selectedWord.word === entry.word}
                onClick={() => setSelectedWord(entry)}
              >
                <strong>{entry.word}</strong>
                <span>{entry.meaning}</span>
              </button>
            ))}
          </div>
        </div>
        <article className="culture-featured-word" aria-live="polite">
          <span>FEATURED WORD</span>
          <h4>{selectedWord.word}</h4>
          <GlyphSequence
            word={selectedWord.word}
            className="vocabulary-glyph-sequence culture-glyph-sequence"
            label={`${selectedWord.word} glyph sequence`}
          />
          <p>{selectedWord.meaning}</p>
          <small>{selectedWord.category}</small>
        </article>
      </section>

      <section className="culture-reflections" aria-labelledby="culture-reflections-title">
        <span className="culture-section-index">REFLECTION</span>
        <h3 id="culture-reflections-title">Consider and Connect</h3>
        <ol>
          {reflectionQuestions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </section>
    </section>
  )
}

export default CulturalConnections
