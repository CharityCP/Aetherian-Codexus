import assert from 'node:assert/strict'
import test from 'node:test'
import { alphabet } from '../src/data/alphabet.js'
import {
  describeGlyphSequence,
  getGlyphDescription,
  glyphDescriptions
} from '../src/data/glyphAccessibility.js'

test('each canonical glyph has a neutral descriptive label', () => {
  assert.equal(Object.keys(glyphDescriptions).length, 26)
  const descriptions = alphabet.map(({ letter }) => getGlyphDescription(letter))
  assert.ok(descriptions.every((description) => description.length > 0))
  assert.equal(new Set(descriptions).size, alphabet.length)
})

test('glyph sequence descriptions preserve word breaks and normalize accents', () => {
  const accentedDescription = describeGlyphSequence('Suvé Lin')
  const baseLetterDescription = describeGlyphSequence('Suve Lin')

  assert.equal(accentedDescription, baseLetterDescription)
  assert.match(accentedDescription, /Word break/)
  assert.doesNotMatch(accentedDescription, /Suvé|Suve|Lin/)
})
