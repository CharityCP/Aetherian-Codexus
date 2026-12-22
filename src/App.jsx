import './Codexus.css'
function App(_) {
  function showMessage () {
    alert("Welcome to the Ætherian Codexus");
  }
  return (
    <main>
      <h1> Ætherian Codexus</h1>
      <section
      className="codexus-intro">
        <h2> Welcome to the Ætherian Codexus</h2>
        <p>
          Discover a universl lamguage created to connect
          all cultures, preserve knowledge, and inspire
          unity.
        </p>
        <button onClick = {showMessage}> Enter The Codexus </button>

      </section>

      <section
      className="codexus-vocabulary">
        <h2> Foundational Vocabulary</h2>
        <p> Tal- Create</p>
        <p> Lin- Light</p>
        <p> Zoi- Time</p>
        <p> Kai- Memory</p>
        <p> Var- Shadow</p>
      </section>
      <section
        className="codexus-archive">
          <h2> Language Archive</h2>

          <p> Explore the foundations of
            the Ætherian Communication</p>

            <h3> Glyph Library</h3>
            <p> Discover the symbols of the Ætherian Language.
            </p>

            <h3> Grammer & Structure</h3>
            <p> Learn how the Ætherian words form sentences
           </p>

           <h3> Cultural Connections</h3>
           <p>Explore how cultures contribute to
            the language.
           </p>
      </section>
    </main>
  )

}

export default App