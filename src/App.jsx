import LivingAlphabet from './components/LivingAlphabet.jsx'
import { useState, useEffect, useRef } from 'react'
import './Codexus.css'
const museumSections = [
  {
    id: 'alphabet',
    title: 'Living Alphabet',
    description: 'Discover the 26 phonetic glyphs of the Ætherian language.'
  },
  {
    id: 'vocabulary',
    title: 'Vocabulary Library',
    description: 'Explore the foundational words of Ætherian communication.'
  },
  {
    id: 'translation',
    title: 'Translation Chamber',
    description: 'Discover grammar, sentence structure and translation.'
  },
  {
    id: 'cipher',
    title: 'Cipher Vault',
    description: 'Apply your language knowledge to encrypted messages.'
  },
  {
    id: 'journey',
    title: 'Citizen Language Journey',
    description: 'Develop your language proficiency through progressive challenges.'
  },
  {
    id: 'practice',
    title: 'Intelligent Practice',
    description: 'Explore personalized language learning and future AI-assisted instruction.'
  }
]

const vocabulary = [
  { word: 'Tal', meaning: 'Create' },
  { word: 'Lin', meaning: 'Light' },
  { word: 'Zoi', meaning: 'Time' },
  { word: 'Kai', meaning: 'Memory' },
  { word: 'Var', meaning: 'Shadow' }
]

function App() {
  const [activeSection, setActiveSection] = useState(null)
  const exhibitRef = useRef(null)

useEffect(() => {
  if (activeSection && exhibitRef.current) {
    exhibitRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }
}, [activeSection])
  return (
    <main className="codexus">

      <header className="museum-header">
        <span>UNITY NEXUS</span>
        <h1>Ætherian Codexus</h1>
        <p>Language Museum</p>
      </header>

      <section className="museum-entrance">

        <div className="museum-intro">
          <span className="museum-label">
            THE LIVING LANGUAGE
          </span>

          <h2>Language Beyond Boundaries</h2>

          <p>
            Discover a universal language created to connect
            all cultures, preserve knowledge, and inspire unity.
          </p>
        </div>

        <div className="codexus-display">
          <button
            className="codexus-book"
            onClick={() => setActiveSection(museumSections[0])}
          >
            <span className="book-symbol">Æ</span>
            <span className="book-title">
              ÆTHERIAN CODEXUS
            </span>
            <span className="book-subtitle">
              Enter the Language Museum
            </span>
          </button>
        </div>

      </section>

      <section className="museum-navigation">
        <h2>Explore the Museum</h2>

        <div className="museum-grid">
          {museumSections.map(section => (
            <button
              key={section.id}
              className="museum-panel"
              aria-pressed={activeSection?.id === section.id}
              onClick={() => setActiveSection(section)}
            >
              <h3>{section.title}</h3>
              <p>{section.description}</p>
            </button>
          ))}
        </div>
      </section>

      {activeSection && (
       <section className="museum-exhibit" ref={exhibitRef}>

          <button
            className="return-button"
            onClick={() => setActiveSection(null)}
          >
            Close Exhibit
          </button>

          <h2>{activeSection.title}</h2>
          <p>{activeSection.description}</p>

          {activeSection.id === 'alphabet' ? (
            <LivingAlphabet />
          ) : activeSection.id === 'vocabulary' ? (
            <div className="vocabulary-grid">
              {vocabulary.map(entry => (
                <article key={entry.word}>
                  <h3>{entry.word}</h3>
                  <p>{entry.meaning}</p>
                </article>
              ))}
            </div>
          ) : (
            <p>This exhibit is in development.</p>
          )}

        </section>
      )}

      <section className="cultural-connections">
        <h2>Cultural Connections</h2>
        <p>
          Explore how cultures contribute to communication,
          shared understanding and unity.
        </p>
      </section>

      <footer className="museum-footer">
        <p>Synth Nova Chronicles</p>
        <p>Created by Charity Perkins</p>
      </footer>

    </main>
  )
}

export default App
