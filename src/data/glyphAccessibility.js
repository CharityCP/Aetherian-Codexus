import { alphabet } from './alphabet.js'

export const glyphDescriptions = {
  A: 'A circular outline with one centered dot.',
  B: 'Two solid triangular lobes meeting point to point.',
  C: 'A squared bracket shape open to the right.',
  D: 'One vertical stroke beside two parallel chevrons pointing right.',
  E: 'An open, downward-pointing triangle.',
  F: 'A fork-like symbol with crossed upper strokes.',
  G: 'A square outline containing a small diamond.',
  H: 'A curved, three-sided form open at the top.',
  I: 'A circle outline with a centered plus sign.',
  J: 'A closed circular arrow turning clockwise.',
  K: 'An outlined hourglass with a narrow center.',
  L: 'A six-pointed star.',
  M: 'A curved partial-derivative symbol.',
  N: 'A vertical line with a horizontal arm extending left from its midpoint.',
  O: 'A three-pronged, psi-shaped symbol.',
  P: 'A short tack-like mark with parallel bars.',
  Q: 'A concave-sided diamond with a short tick pointing left.',
  R: 'A hooked, right-facing shape with a vertical stroke.',
  S: 'A six-sided ring.',
  T: 'A vertical stem joined to an upward-pointing open chevron.',
  U: 'A horizontal loop shaped like a sideways figure eight.',
  V: 'A wide downward chevron containing a smaller downward chevron.',
  W: 'Five connected diagonal strokes forming a repeated zigzag.',
  X: 'Two diagonal strokes crossing at the center.',
  Y: 'Two diagonal arms meeting above a short vertical stem.',
  Z: 'Three separate, parallel horizontal strokes.'
}

const descriptionsByLetter = new Map(
  alphabet.map((entry) => [
    entry.letter,
    glyphDescriptions[entry.letter]
  ])
)

export function getGlyphDescription(letter) {
  return descriptionsByLetter.get(letter) ?? 'Ætherian glyph.'
}

export function describeGlyphSequence(word) {
  return word
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) =>
      Array.from(token)
        .map((character) => {
          const letter = character
            .normalize('NFD')
            .replace(/\p{M}/gu, '')
            .toUpperCase()
          return descriptionsByLetter.get(letter)
        })
        .filter(Boolean)
        .join(' Then ')
    )
    .filter(Boolean)
    .join(' Word break. ')
}
