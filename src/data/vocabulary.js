import vocabularyCsv from './aetherian-vocabulary.csv?raw'
import vocabularyReviewCsv from './aetherian-vocabulary-review.csv?raw'
import nounsCsv from './aetherian-nouns.csv?raw'
import { parseVocabularyCsv } from './parseVocabularyCsv.js'

export const vocabulary = [
  ...parseVocabularyCsv(vocabularyCsv),
  ...parseVocabularyCsv(vocabularyReviewCsv),
  ...parseVocabularyCsv(nounsCsv)
]

const seenWords = new Set()
for (const { word } of vocabulary) {
  if (seenWords.has(word)) {
    throw new Error(`Duplicate Ætherian vocabulary word: ${word}`)
  }
  seenWords.add(word)
}
