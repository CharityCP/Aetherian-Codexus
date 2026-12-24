import { vocabulary } from './vocabulary.js'

const vocabularyByWord = new Map(vocabulary.map((entry) => [entry.word, entry]))

function getEntry(word, category) {
  const entry = vocabularyByWord.get(word)
  if (!entry || entry.category !== category) {
    throw new Error(`Translation Chamber sentence data is missing ${category} entry "${word}".`)
  }
  return entry
}

const subjects = ['Suno', 'Sula', 'Suvana', 'Sulana', 'Suvélin'].map((word) =>
  getEntry(word, 'Pronouns')
)

const curatedVerbObjectPairs = [
  ['Tal', 'Lin', 'Core Concepts'],
  ['Tal', 'Rin', 'Core Concepts'],
  ['Tal', 'Nor', 'Core Concepts'],
  ['Tal', 'Belari', 'Nouns'],
  ['Lirak', 'Vel', 'Core Concepts'],
  ['Lirak', 'Lirena', 'Nouns'],
  ['Vorlar', 'Nor', 'Core Concepts'],
  ['Vorlar', 'Lin', 'Core Concepts'],
  ['Vorlar', 'Vel', 'Core Concepts'],
  ['Vorlar', 'Rinara', 'Nouns'],
  ['Vorlar', 'Suvai', 'Nouns'],
  ['Vorlar', 'Suvira', 'Nouns'],
  ['Vorlar', 'Avara', 'Nouns'],
  ['Vorlar', 'Noria', 'Nouns'],
  ['Vorlar', 'Zanora', 'Nouns'],
  ['Vorlar', 'Morin', 'Nouns'],
  ['Zanel', 'Nor', 'Core Concepts'],
  ['Zanel', 'Vel', 'Core Concepts'],
  ['Zanel', 'Kai', 'Core Concepts'],
  ['Zanel', 'Zanora', 'Nouns'],
  ['Zanel', 'Kairen', 'Nouns'],
  ['Zanel', 'Morin', 'Nouns'],
  ['Kyran', 'Rin', 'Core Concepts'],
  ['Kyran', 'Zoira', 'Nouns'],
  ['Kyran', 'Kyralis', 'Nouns'],
  ['Kyran', 'Zanora', 'Nouns'],
  ['Kyran', 'Belari', 'Nouns'],
  ['Kyran', 'Jora', 'Nouns'],
  ['Kyran', 'Noria', 'Nouns'],
  ['Kyran', 'Kyrava', 'Nouns'],
  ['Solon', 'Kai', 'Core Concepts'],
  ['Kaiar', 'Zoi', 'Core Concepts'],
  ['Kaiar', 'Norin', 'Nouns'],
  ['Nexar', 'Nex', 'Core Concepts'],
  ['Linon', 'Lin', 'Core Concepts'],
  ['Navin', 'Nor', 'Core Concepts'],
  ['Navin', 'Norin', 'Nouns', ''],
  ['Navin', 'Lorin', 'Nouns'],
  ['Navin', 'Suvai', 'Nouns'],
  ['Nexari', 'Rin', 'Core Concepts'],
  ['Nexari', 'Suvira', 'Nouns'],
  ['Nexari', 'Rinara', 'Nouns']
]

export const curatedSentences = subjects.flatMap((subject) =>
  curatedVerbObjectPairs.map(([verbWord, objectWord, objectCategory, article]) => {
    const object = getEntry(objectWord, objectCategory)
    return {
      subject,
      verb: getEntry(verbWord, 'Actions'),
      object,
      englishArticle: article ?? (object.category === 'Nouns' ? 'the' : '')
    }
  })
)

export function getEnglishTranslation({ subject, verb, object, englishArticle }) {
  const englishSubject = subject.meaning.replace(/\s+\([^)]*\)$/, '')
  const englishObject = `${englishArticle ? `${englishArticle} ` : ''}${object.meaning.toLowerCase()}`
  return `${englishSubject} ${verb.meaning.toLowerCase()} ${englishObject}.`
}
