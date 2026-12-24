import assert from 'node:assert/strict'
import test from 'node:test'
import { getEnglishTranslation } from '../src/data/englishTranslation.js'

test('singular Suvé uses singular they with grammatical English agreement', () => {
  assert.equal(
    getEnglishTranslation({
      subject: { word: 'Suvé', meaning: 'He / She / They (singular)' },
      verb: { meaning: 'Create' },
      object: { meaning: 'Light' },
      englishArticle: ''
    }),
    'They create light.'
  )
})

test('existing subject forms and noun articles remain unchanged', () => {
  assert.equal(
    getEnglishTranslation({
      subject: { word: 'Suvana', meaning: 'We' },
      verb: { meaning: 'Protect' },
      object: { meaning: 'Community' },
      englishArticle: 'the'
    }),
    'We protect the community.'
  )
})
