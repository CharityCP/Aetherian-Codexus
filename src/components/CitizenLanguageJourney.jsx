import {
  languageChallenges,
  LANGUAGE_MASTERY_THRESHOLD
} from '../data/languageProgress.js'
import { useLanguageProgress } from '../hooks/useLanguageProgress.js'

const rankSteps = [
  { masteredChallenges: 0, title: 'Language Initiate' },
  { masteredChallenges: 1, title: 'Glyph Apprentice' },
  { masteredChallenges: 4, title: 'Lexicon Scholar' },
  { masteredChallenges: 5, title: 'Language Interpreter' },
  { masteredChallenges: 7, title: 'Cipher Specialist' },
  { masteredChallenges: 8, title: 'Ætherian Linguist' }
]

function getChallengeStatus(record) {
  if (record.bestScore?.percentage >= LANGUAGE_MASTERY_THRESHOLD) {
    return 'Mastered'
  }
  if (record.activeAttempt) return 'In Progress'
  if (record.completedAttempts > 0) return 'Completed'
  return 'Not Started'
}

function formatTimestamp(timestamp) {
  if (!timestamp) return null
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(timestamp))
}

function scoreLabel(score) {
  return score
    ? `${score.correctAnswers}/${score.totalAnswers} (${score.percentage}%)`
    : '—'
}

function getRecommendations(progress) {
  const assessedItems = ['glyph', 'vocabulary'].flatMap((type) =>
    Object.entries(progress.items[type]).map(([id, item]) => ({
      type,
      id,
      ...item,
      accuracy: item.attempts ? item.correct / item.attempts : 0
    }))
  )

  const itemRecommendations = assessedItems
    .filter((item) => item.accuracy < LANGUAGE_MASTERY_THRESHOLD / 100)
    .sort((left, right) => left.accuracy - right.accuracy || right.attempts - left.attempts)
    .slice(0, 3)
    .map((item) => {
      const source = Object.entries(item.byChallenge)
        .map(([id, stats]) => ({
          id,
          accuracy: stats.correct / stats.attempts
        }))
        .sort((left, right) => left.accuracy - right.accuracy)[0]
      const challenge = languageChallenges.find(({ id }) => id === source?.id)
      const label = item.type === 'glyph' ? `Glyph ${item.id}` : `Word ${item.id}`

      return {
        key: `${item.type}:${item.id}`,
        label,
        detail: `${item.correct} of ${item.attempts} correct, ${Math.round(item.accuracy * 100)}% accuracy`,
        challenge
      }
    })
    .filter((recommendation) => recommendation.challenge)

  if (itemRecommendations.length > 0) return itemRecommendations

  return languageChallenges
    .filter(({ id }) => getChallengeStatus(progress.challenges[id]) !== 'Mastered')
    .slice(0, 3)
    .map((challenge) => {
      const record = progress.challenges[challenge.id]
      return {
        key: challenge.id,
        label: challenge.title,
        detail: record.completedAttempts > 0
          ? `Best score ${scoreLabel(record.bestScore)}; practice toward ${LANGUAGE_MASTERY_THRESHOLD}% mastery`
          : 'Begin this challenge to build your language skills',
        challenge
      }
    })
}

function getRank(masteredChallenges) {
  return rankSteps
    .filter((rank) => masteredChallenges >= rank.masteredChallenges)
    .at(-1)
}

function CitizenLanguageJourney({ onNavigate }) {
  const { progress, storageWarning, resetProgress } = useLanguageProgress()
  const completedChallenges = languageChallenges.filter(
    ({ id }) => progress.challenges[id].completedAttempts > 0
  ).length
  const masteredChallenges = languageChallenges.filter(
    ({ id }) => getChallengeStatus(progress.challenges[id]) === 'Mastered'
  ).length
  let sequentiallyMastered = 0
  for (const { id } of languageChallenges) {
    if (getChallengeStatus(progress.challenges[id]) !== 'Mastered') break
    sequentiallyMastered += 1
  }
  const totals = languageChallenges.reduce(
    (summary, { id }) => ({
      correct: summary.correct + progress.challenges[id].correctAnswers,
      total: summary.total + progress.challenges[id].totalAnswers
    }),
    { correct: 0, total: 0 }
  )
  const overallAccuracy = totals.total
    ? Math.round((totals.correct / totals.total) * 100)
    : null
  const currentRank = getRank(sequentiallyMastered)
  const nextRank = rankSteps.find(
    (rank) => rank.masteredChallenges > sequentiallyMastered
  )
  const recommendations = getRecommendations(progress)
  const assessedItems = ['glyph', 'vocabulary'].flatMap((type) =>
    Object.entries(progress.items[type]).map(([id, item]) => ({
      type,
      id,
      ...item
    }))
  ).sort((left, right) =>
    (left.correct / left.attempts) - (right.correct / right.attempts) ||
    left.type.localeCompare(right.type) ||
    left.id.localeCompare(right.id)
  )

  function confirmReset() {
    if (window.confirm('Reset all saved language progress? This cannot be undone.')) {
      resetProgress()
    }
  }

  return (
    <div className="language-journey">
      <section className="journey-overview">
        <div>
          <span className="journey-kicker">PERSONAL LEARNING RECORD</span>
          <h3>Citizen Language Journey</h3>
          <p>
            Progress is saved on this device. Language ranks measure learning
            progress only and are separate from citizenship clearance.
          </p>
        </div>
        <div className="journey-rank" aria-live="polite">
          <span>Current Language Rank</span>
          <strong>{currentRank.title}</strong>
          <small>
            {nextRank
              ? `${sequentiallyMastered} of ${nextRank.masteredChallenges} sequential challenge masteries toward ${nextRank.title}`
              : 'All eight challenges mastered'}
          </small>
        </div>
      </section>

      {storageWarning && (
        <p className="journey-storage-warning" role="status">
          {storageWarning}
        </p>
      )}

      <section className="journey-summary" aria-label="Overall language progress">
        <article>
          <span>Overall completion</span>
          <strong>{completedChallenges} / {languageChallenges.length}</strong>
          <small>challenges completed</small>
          <progress value={completedChallenges} max={languageChallenges.length} aria-label="Challenges completed" />
        </article>
        <article>
          <span>Mastery</span>
          <strong>{masteredChallenges} / {languageChallenges.length}</strong>
          <small>at least {LANGUAGE_MASTERY_THRESHOLD}% best score</small>
        </article>
        <article>
          <span>Overall accuracy</span>
          <strong>{overallAccuracy === null ? '—' : `${overallAccuracy}%`}</strong>
          <small>{totals.correct} correct of {totals.total} answers</small>
        </article>
      </section>

      <section className="journey-section">
        <div className="journey-section-heading">
          <div>
            <h3>Challenge Progress</h3>
            <p>Completion and mastery are tracked separately.</p>
          </div>
          <button type="button" className="journey-reset-button" onClick={confirmReset}>
            Reset Language Progress
          </button>
        </div>
        <div className="journey-challenge-grid">
          {languageChallenges.map((challenge) => {
            const record = progress.challenges[challenge.id]
            const status = getChallengeStatus(record)
            const lastPlayed = formatTimestamp(record.lastAttemptAt)

            return (
              <article className="journey-challenge-card" key={challenge.id}>
                <div className="journey-card-heading">
                  <h4>{challenge.title}</h4>
                  <span className={`journey-status journey-status-${status.toLowerCase().replaceAll(' ', '-')}`}>
                    {status}
                  </span>
                </div>
                <p>{challenge.description}</p>
                <dl>
                  <div><dt>Attempts</dt><dd>{record.completedAttempts}</dd></div>
                  <div><dt>First</dt><dd>{scoreLabel(record.firstScore)}</dd></div>
                  <div><dt>Latest</dt><dd>{scoreLabel(record.latestScore)}</dd></div>
                  <div><dt>Best</dt><dd>{scoreLabel(record.bestScore)}</dd></div>
                  <div>
                    <dt>Accuracy</dt>
                    <dd>
                      {record.totalAnswers
                        ? `${Math.round((record.correctAnswers / record.totalAnswers) * 100)}% (${record.correctAnswers}/${record.totalAnswers})`
                        : '—'}
                    </dd>
                  </div>
                </dl>
                {lastPlayed && (
                  <p className="journey-last-played">
                    Last completed <time dateTime={record.lastAttemptAt}>{lastPlayed}</time>
                  </p>
                )}
                <button
                  type="button"
                  className="journey-practice-button"
                  onClick={() => onNavigate(challenge.id)}
                >
                  {status === 'Not Started' ? 'Start Challenge' : 'Practice'}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="journey-section">
        <h3>Recommended Practice Areas</h3>
        {recommendations.length > 0 ? (
          <ul className="journey-recommendations">
            {recommendations.map((recommendation) => (
              <li key={recommendation.key}>
                <div>
                  <strong>{recommendation.label}</strong>
                  <span>{recommendation.detail}</span>
                  <small>Practice: {recommendation.challenge.title}</small>
                </div>
                <button
                  type="button"
                  className="journey-practice-button"
                  onClick={() => onNavigate(recommendation.challenge.id)}
                >
                  Practice
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>Complete a challenge to receive a personalized practice suggestion.</p>
        )}
      </section>

      <section className="journey-section">
        <h3>Assessed Glyph and Vocabulary Performance</h3>
        {assessedItems.length > 0 ? (
          <ul className="journey-item-performance">
            {assessedItems.map((item) => (
              <li key={`${item.type}:${item.id}`}>
                <strong>{item.type === 'glyph' ? `Glyph ${item.id}` : item.id}</strong>
                <span>{item.correct}/{item.attempts} correct ({Math.round((item.correct / item.attempts) * 100)}%)</span>
                <small>
                  Unassisted {item.unassisted.correct}/{item.unassisted.attempts}
                  {' · '}
                  Assisted {item.assisted.correct}/{item.assisted.attempts}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <p>Individual glyph and vocabulary performance appears after those items are assessed in a challenge.</p>
        )}
      </section>

      <section className="journey-section journey-rank-ladder">
        <h3>Language Rank Progression</h3>
        <ol>
          {rankSteps.map((rank) => (
            <li
              key={rank.title}
              className={rank.title === currentRank.title ? 'current-language-rank' : ''}
              aria-current={rank.title === currentRank.title ? 'step' : undefined}
            >
              <span>{rank.title}</span>
              <small>
                {rank.masteredChallenges === 0
                  ? 'Starting rank'
                  : `${rank.masteredChallenges} sequential challenge${rank.masteredChallenges === 1 ? '' : 's'} mastered`}
              </small>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export default CitizenLanguageJourney
