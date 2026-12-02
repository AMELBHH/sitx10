import { collapseSpaces, distance, nonEmptyLines, tokens } from '~/core/ocr/ocr-text-tools'
import { identityReading } from '~/core/ocr/ocr-readings'
import type { IdentityReading } from '~/core/ocr/ocr-readings'
import { normalizeText } from '~/core/utils/arabic-text'

type Field = 'surname' | 'name'

const LATIN_WORD = /^[A-Za-zÀ-ÿ'-]+$/

const STOP_WORDS = ['REPUBLIQUE', 'ALGERIENNE', 'DEMOCRATIQUE', 'POPULAIRE', 'EMARGEMENT', 'PORTEUR', 'CARTE', 'SIGNATURE']

const labelOf = (token: string): Field | null => {
  const label = normalizeText(token).replace(/0/g, 'o').replace(/[^a-z]/g, '')
  if (label === 'nom') {
    return 'surname'
  }
  return label.length >= 6 && distance(label, 'prenoms') <= 1 ? 'name' : null
}

const isContinuation = (line: string) => {
  const words = tokens(line)
  if (words.length === 0 || words.length > 3 || !words.every((word) => LATIN_WORD.test(word))) {
    return false
  }
  if (line !== line.toUpperCase() || words.some((word) => labelOf(word) !== null)) {
    return false
  }
  const upper = line.toUpperCase()
  return !STOP_WORDS.some((word) => upper.includes(word))
}

const readMachineZone = (lines: readonly string[], found: Map<Field, string>) => {
  for (const line of lines) {
    const compact = line.replace(/ /g, '').replace(/«/g, '<<')
    if (!compact.includes('<<') || /\d/.test(compact)) {
      continue
    }
    const parts = compact.split(/<{2,}/).filter((part) => part !== '')
    if (parts.length === 0) {
      continue
    }
    if (!found.has('surname')) {
      found.set('surname', parts[0]!.replace(/</g, ' ').trim())
    }
    if (parts.length > 1 && !found.has('name')) {
      found.set('name', parts.slice(1).join(' ').replace(/</g, ' ').trim())
    }
    return
  }
}

export const parseIdentityBack = (cleanedLines: readonly string[]): IdentityReading => {
  const lines = nonEmptyLines(cleanedLines)
  const found = new Map<Field, string>()

  for (let i = 0; i < lines.length; i++) {
    const words = tokens(lines[i]!)
    for (let t = 0; t < words.length && t < 4; t++) {
      const field = labelOf(words[t]!)
      if (field === null || found.has(field)) {
        continue
      }
      const values = words.slice(t + 1).filter((word) => LATIN_WORD.test(word))
      if (i + 1 < lines.length && isContinuation(lines[i + 1]!)) {
        values.push(...tokens(lines[i + 1]!))
        i++
      }
      if (values.length > 0) {
        found.set(field, values.join(' '))
      }
      break
    }
  }

  if (!found.has('surname') || !found.has('name')) {
    readMachineZone(lines, found)
  }

  return identityReading({ firstName: collapseSpaces(found.get('name')), lastName: collapseSpaces(found.get('surname')) })
}
