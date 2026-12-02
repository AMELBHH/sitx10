import { normalizeText } from '~/core/utils/arabic-text'

export const distance = (a: string, b: string) => {
  if (a === b) {
    return 0
  }
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i, ...Array<number>(b.length).fill(0)]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost)
    }
    previous = current
  }
  return previous[b.length]!
}

export const fuzzyEquals = (token: string, word: string) => {
  const normalizedWord = normalizeText(word)
  const tolerance = normalizedWord.length >= 5 ? 1 : 0
  return distance(normalizeText(token), normalizedWord) <= tolerance
}

export const separateDigits = (line: string) =>
  line.replace(/([؀-ۿ])(\d)/g, '$1 $2').replace(/(\d)([؀-ۿ])/g, '$1 $2').trim()

export const tokens = (line: string) => line.split(/[\s:：]+/).filter((token) => token !== '')

export const nonEmptyLines = (lines: readonly string[]) => lines.map((line) => line.trim()).filter((line) => line !== '')

export const trimValue = (value: string | null | undefined) => (value ?? '').replace(/^[\s\-:]+|[\s\-:]+$/g, '')

export const collapseSpaces = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim()
