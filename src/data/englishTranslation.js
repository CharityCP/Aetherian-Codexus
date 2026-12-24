function getEnglishSubject(subject) {
  if (subject.word === 'Suvé') {
    return 'They'
  }

  return subject.meaning.replace(/\s+\([^)]*\)$/, '')
}

export function getEnglishTranslation({ subject, verb, object, englishArticle }) {
  const englishSubject = getEnglishSubject(subject)
  const englishObject = `${englishArticle ? `${englishArticle} ` : ''}${object.meaning.toLowerCase()}`
  return `${englishSubject} ${verb.meaning.toLowerCase()} ${englishObject}.`
}
