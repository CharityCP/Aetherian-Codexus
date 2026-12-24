export const practiceModes = [
  {
    id: 'recommended',
    title: 'Recommended Practice',
    description: 'Focus on missed items, weaker areas, and unassessed glyphs or words.'
  },
  {
    id: 'glyph',
    title: 'Glyph Reinforcement',
    description: 'Reinforce letter recognition and alphabet symbolism.'
  },
  {
    id: 'vocabulary',
    title: 'Vocabulary Reinforcement',
    description: 'Practice words and meanings from the existing dictionary.'
  },
  {
    id: 'mixed',
    title: 'Mixed Practice',
    description: 'Combine glyphs, vocabulary, and curated sentence translations.'
  }
]

const validModes = new Set(practiceModes.map(({ id }) => id))
const challengeAreas = {
  glyph: ['symbolism-challenge', 'glyph-decoder'],
  vocabulary: [
    'vocabulary-aetherian-to-english',
    'vocabulary-english-to-aetherian',
    'vocabulary-glyph-recognition',
    'word-cipher'
  ],
  sentence: ['sentence-construction', 'transmission-decoder']
}
const masteryThreshold = 0.8

function shuffle(items, random) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] =
      [shuffled[randomIndex], shuffled[index]]
  }
  return shuffled
}

function targetKey(target) {
  return `${target.type}:${target.id}`
}

function createTargets(dataset) {
  const glyphs = dataset.glyphs.map((entry) => ({
    type: 'glyph',
    id: entry.letter,
    entry
  }))
  const vocabulary = dataset.vocabulary.map((entry) => ({
    type: 'vocabulary',
    id: entry.word,
    entry
  }))
  const sentences = dataset.sentences.map((sentence) => ({
    type: 'sentence',
    id: sentence.aetherian,
    sentence
  }))

  return { glyphs, vocabulary, sentences }
}

function itemStats(progress, type, id) {
  const challengeStats = progress.items?.[type]?.[id]
  let attempts = challengeStats?.attempts ?? 0
  let correct = challengeStats?.correct ?? 0

  for (const session of progress.practice?.sessions ?? []) {
    for (const outcome of session.itemOutcomes) {
      if (outcome.type === type && outcome.id === id) {
        attempts += 1
        correct += Number(outcome.correct)
      }
    }
  }

  return { attempts, correct, incorrect: attempts - correct }
}

function weakChallengeArea(progress, type) {
  return (challengeAreas[type] ?? []).some((challengeId) => {
    const record = progress.challenges?.[challengeId]
    return record?.totalAnswers > 0 &&
      record.correctAnswers / record.totalAnswers < masteryThreshold
  })
}

export function practiceTargetPriority(target, progress) {
  const stats = itemStats(progress, target.type, target.id)
  if (stats.incorrect > 0) return 0
  if (stats.attempts > 0 && stats.correct / stats.attempts < masteryThreshold) {
    return 1
  }
  if (weakChallengeArea(progress, target.type)) return 2
  if (stats.attempts === 0 && target.type !== 'sentence') return 3
  if (stats.attempts === 0) return 4
  return 5
}

export function rankPracticeTargets(targets, progress, random = Math.random) {
  return shuffle(targets, random)
    .map((target) => ({
      ...target,
      priority: practiceTargetPriority(target, progress)
    }))
    .sort((left, right) => left.priority - right.priority)
}

function hasRecordedPerformance(progress) {
  return Object.values(progress.challenges ?? {}).some(
    (challenge) => challenge.totalAnswers > 0
  ) || (progress.practice?.sessions.length ?? 0) > 0
}

function takeTargets(targets, count, selected) {
  const choices = []
  for (const target of targets) {
    const key = targetKey(target)
    if (selected.has(key)) continue
    selected.add(key)
    choices.push(target)
    if (choices.length === count) break
  }
  return choices
}

export function selectPracticeTargets(progress, mode, dataset, random = Math.random) {
  if (!validModes.has(mode)) {
    throw new Error(`Unknown Intelligent Practice mode: ${mode}`)
  }

  const groups = createTargets(dataset)
  const allTargets = [...groups.glyphs, ...groups.vocabulary, ...groups.sentences]
  const selected = new Set()
  let targets

  if (mode === 'glyph') {
    targets = takeTargets(
      rankPracticeTargets(groups.glyphs, progress, random),
      5,
      selected
    )
  } else if (mode === 'vocabulary') {
    targets = takeTargets(
      rankPracticeTargets(groups.vocabulary, progress, random),
      5,
      selected
    )
  } else if (mode === 'mixed') {
    const quotas = [
      [groups.glyphs, 2],
      [groups.vocabulary, 2],
      [groups.sentences, 1]
    ]
    targets = quotas.flatMap(([group, count]) =>
      takeTargets(rankPracticeTargets(group, progress, random), count, selected)
    )
    if (targets.length < 5) {
      targets.push(
        ...takeTargets(
          rankPracticeTargets(allTargets, progress, random),
          5 - targets.length,
          selected
        )
      )
    }
  } else if (!hasRecordedPerformance(progress)) {
    targets = [
      ...takeTargets(shuffle(groups.glyphs, random), 2, selected),
      ...takeTargets(shuffle(groups.vocabulary, random), 3, selected)
    ]
    if (targets.length < 5) {
      targets.push(
        ...takeTargets(
          shuffle(allTargets, random),
          5 - targets.length,
          selected
        )
      )
    }
  } else {
    targets = takeTargets(
      rankPracticeTargets(allTargets, progress, random),
      5,
      selected
    )
  }

  const availableCount = mode === 'glyph'
    ? groups.glyphs.length
    : mode === 'vocabulary'
      ? groups.vocabulary.length
      : allTargets.length
  if (targets.length < Math.min(5, availableCount)) {
    throw new Error('Intelligent Practice could not create enough distinct questions.')
  }
  return shuffle(targets, random)
}

function getGlyphTask(entry, progress) {
  const stats = progress.items?.glyph?.[entry.letter]
  const symbolism = stats?.byChallenge?.['symbolism-challenge']
  const decoder = stats?.byChallenge?.['glyph-decoder']

  if (symbolism && (!decoder || symbolism.correct / symbolism.attempts <= decoder.correct / decoder.attempts)) {
    return 'glyph-meaning'
  }
  return 'glyph-letter'
}

function getVocabularyTask(entry, progress) {
  const stats = progress.items?.vocabulary?.[entry.word]
  const sources = Object.entries(stats?.byChallenge ?? {})
    .map(([id, result]) => ({
      id,
      accuracy: result.correct / result.attempts
    }))
    .sort((left, right) => left.accuracy - right.accuracy)
  const weakestSource = sources[0]?.id

  if (weakestSource === 'vocabulary-english-to-aetherian') return 'meaning-to-word'
  if (
    weakestSource === 'vocabulary-glyph-recognition' ||
    weakestSource === 'word-cipher'
  ) {
    return 'glyph-to-meaning'
  }
  return 'word-to-meaning'
}

function createOptions(correctEntry, candidates, task, random, type) {
  const getOption = (entry) => ({
    id: type === 'glyph' ? entry.letter : entry.word,
    label: type === 'glyph'
      ? task === 'glyph-meaning' ? entry.meaning : entry.letter
      : task === 'meaning-to-word' ? entry.word : entry.meaning,
    entry
  })
  const correctOption = getOption(correctEntry)
  const seenLabels = new Set([correctOption.label])
  const options = [correctOption]
  const distractors = shuffle(
    candidates.filter((candidate) => candidate !== correctEntry),
    random
  )

  for (const entry of distractors) {
    const option = getOption(entry)
    if (seenLabels.has(option.label)) continue
    seenLabels.add(option.label)
    options.push(option)
    if (options.length === 4) break
  }

  if (options.length !== 4) {
    throw new Error('Each practice question requires four unique answer choices.')
  }
  return shuffle(options, random)
}

function createQuestion(target, dataset, progress, random) {
  if (target.type === 'glyph') {
    const task = getGlyphTask(target.entry, progress)
    return {
      ...target,
      task,
      answerId: target.id,
      options: createOptions(target.entry, dataset.glyphs, task, random, 'glyph')
    }
  }

  if (target.type === 'vocabulary') {
    const task = getVocabularyTask(target.entry, progress)
    return {
      ...target,
      task,
      answerId: target.id,
      options: createOptions(
        target.entry,
        dataset.vocabulary,
        task,
        random,
        'vocabulary'
      )
    }
  }

  const correct = target.sentence
  const distractors = shuffle(
      dataset.sentences.filter((candidate) => candidate.aetherian !== correct.aetherian),
      random
    ).slice(0, 3)
  const sentenceOptions = shuffle([correct, ...distractors], random)

  if (new Set(sentenceOptions.map(({ aetherian }) => aetherian)).size !== 4) {
    throw new Error('Sentence practice requires four unique curated translations.')
  }

  return {
    ...target,
    task: 'translation',
    answerId: target.id,
    options: sentenceOptions.map((sentence) => ({
      id: sentence.aetherian,
      label: sentence.aetherian,
      sentence
    }))
  }
}

export function createPracticeQuestions(progress, mode, dataset, random = Math.random) {
  const targets = selectPracticeTargets(progress, mode, dataset, random)
  const questions = targets.map((target) =>
    createQuestion(target, dataset, progress, random)
  )
  const distinctIds = new Set(questions.map(targetKey))
  const targetCount = mode === 'glyph'
    ? dataset.glyphs.length
    : mode === 'vocabulary'
      ? dataset.vocabulary.length
      : dataset.glyphs.length + dataset.vocabulary.length + dataset.sentences.length
  const expectedCount = Math.min(5, targetCount)

  if (questions.length !== expectedCount || distinctIds.size !== questions.length) {
    throw new Error('Intelligent Practice requires distinct questions for the available items.')
  }
  return questions
}

export function scorePracticeQuestions(questions, answers) {
  const itemOutcomes = questions.map((question, index) => ({
    type: question.type,
    id: question.id,
    correct: answers[index] === question.answerId
  }))
  const correctAnswers = itemOutcomes.filter((outcome) => outcome.correct).length

  return {
    correctAnswers,
    totalAnswers: questions.length,
    percentage: Math.round((correctAnswers / questions.length) * 100),
    itemOutcomes
  }
}
