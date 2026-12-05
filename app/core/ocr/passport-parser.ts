import { collapseSpaces, distance, nonEmptyLines } from '~/core/ocr/ocr-text-tools'
import { identityReading } from '~/core/ocr/ocr-readings'
import type { IdentityReading } from '~/core/ocr/ocr-readings'
import { normalizeText, parseDate, validDate } from '~/core/utils/arabic-text'

type Kind = 'surname' | 'given' | 'place' | 'birth' | 'other'

const STOCK = new Set(['ALGERIENNE', 'ALGERIAN', 'ALGERIE', 'DZA', 'PASSPORT', 'PASSEPORT'])
const BIRTH_WORDS = ['birth', 'naissance']
const LATIN_TOKEN = /^[A-Za-z'-]+$/
const MONTH_WORDS = new Set([
  'JAN',
  'FEV',
  'FEB',
  'MAR',
  'MARS',
  'AVR',
  'APR',
  'MAI',
  'MAY',
  'JUN',
  'JUIN',
  'JUL',
  'JUIL',
  'AOU',
  'AOUT',
  'AUG',
  'SEP',
  'SEPT',
  'OCT',
  'NOV',
  'DEC',
])

const MONTHS: Readonly<Record<string, number>> = {
  jan: 1,
  fev: 2,
  feb: 2,
  mar: 3,
  avr: 4,
  apr: 4,
  mai: 5,
  may: 5,
  jun: 6,
  jul: 7,
  aou: 8,
  aot: 8,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
}

const OTHER_LABELS = [
  'nationality',
  'nationalite',
  'sexe',
  'sex',
  'issued',
  'delivrance',
  'expiry',
  'expiration',
  'authority',
  'autorite',
  'signature',
  'personal',
  'passport',
  'passeport',
  'type',
  'code',
  'date',
]

const wordsOf = (line: string) =>
  normalizeText(line)
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 3)

const near = (word: string, target: string) => distance(word, target) <= (target.length >= 6 ? 1 : 0)

const labelKind = (line: string): Kind | null => {
  const words = wordsOf(line)
  if (words.length === 0) {
    return null
  }
  const has = (target: string) => words.some((word) => near(word, target))
  if (has('surname') || words.includes('nom')) {
    return 'surname'
  }
  if (has('given') || has('prenom')) {
    return 'given'
  }
  if (has('place') || has('lieu')) {
    return 'place'
  }
  if (has('birth') || has('naissance')) {
    return 'birth'
  }
  return OTHER_LABELS.some(has) ? 'other' : null
}

const capitalToken = (token: string) => {
  if (!LATIN_TOKEN.test(token)) {
    return false
  }
  const letters = token.replace(/[^A-Za-z]/g, '')
  const capitals = letters.replace(/[^A-Z]/g, '').length
  if (letters.length <= 1) {
    return true
  }
  return letters.length === 2 ? capitals === 2 : capitals / letters.length >= 0.75
}

const lettersIn = (value: string) => value.replace(/[^A-Z]/g, '').length

const runValue = (words: string[]) => {
  while (words.length > 1 && words[words.length - 1]!.length <= 2) {
    words.pop()
  }
  if (words.length > 1 && words[0]!.length === 1) {
    words.shift()
  }
  return words.join(' ')
}

const capitalRuns = (line: string) => {
  const runs: string[] = []
  let words: string[] = []
  for (const token of [...line.trim().split(/\s+/), '']) {
    if (token !== '' && capitalToken(token)) {
      words.push(token.toUpperCase())
    }
    else if (words.length > 0) {
      runs.push(runValue(words))
      words = []
    }
  }
  return runs
}

const isValue = (text: string) =>
  lettersIn(text) >= 3
  && !MONTH_WORDS.has(text)
  && labelKind(text) === null
  && !text.split(' ').some((word) => STOCK.has(word))
  && ![...STOCK].some((word) => word.length >= 6 && text.includes(word))

const latinOnly = (line: string) =>
  capitalRuns(line.replace(/[؀-ۿ]/g, ''))
    .filter(isValue)
    .reduce<string | null>((best, run) => (best === null || lettersIn(run) > lettersIn(best) ? run : best), null)

const valueLine = (line: string) => (labelKind(line) === null ? latinOnly(line) : null)

const inlinePlace = (line: string) => {
  const parts = line.trim().split(/\s+/)
  const end = parts
    .map((part) => normalizeText(part).replace(/[^a-z]/g, ''))
    .map((word) => BIRTH_WORDS.some((target) => near(word, target)))
    .lastIndexOf(true)
  return end === -1 ? null : latinOnly(parts.slice(end + 1).join(' '))
}

const placeAround = (lines: readonly string[], index: number, names: ReadonlySet<string | null>) => {
  const usable = (value: string | null): value is string => value !== null && !names.has(value)
  for (let j = index + 1; j < lines.length && j <= index + 6; j++) {
    const value = valueLine(lines[j]!)
    if (usable(value)) {
      return value
    }
  }
  for (let j = index - 1; j >= 0 && j >= index - 8; j--) {
    const value = valueLine(lines[j]!)
    if (usable(value)) {
      return value
    }
  }
  return null
}

const valueAfter = (lines: readonly string[], index: number, window = 4) => {
  for (let j = index + 1; j < lines.length && j <= index + window; j++) {
    const value = valueLine(lines[j]!)
    if (value !== null) {
      return value
    }
  }
  return null
}

const printedDate = (value: string) => {
  const numeric = parseDate(value)
  if (numeric !== null) {
    return numeric
  }
  const match = /(\d{1,2})\s*([A-Za-zéûô]+)\.?\s*(\d{4})/.exec(value)
  if (!match) {
    return null
  }
  const key = normalizeText(match[2]!).replace(/[^a-z]/g, '')
  let month = key.length >= 3 ? MONTHS[key.slice(0, 3)] : undefined
  if (key.startsWith('juin')) {
    month = 6
  }
  if (key.startsWith('juil')) {
    month = 7
  }
  return month === undefined ? null : validDate(match[3]!, String(month), match[1]!)
}

const dateAfter = (lines: readonly string[], index: number) => {
  for (let j = index + 1; j < lines.length && j <= index + 3; j++) {
    const value = printedDate(lines[j]!)
    if (value !== null) {
      return value
    }
  }
  return null
}

const zoneBirthDate = (yymmdd: string) => {
  const yy = Number(yymmdd.slice(0, 2))
  const year = yy > new Date().getFullYear() % 100 ? 1900 + yy : 2000 + yy
  return validDate(String(year), yymmdd.slice(2, 4), yymmdd.slice(4, 6))
}

export const parsePassport = (cleanedLines: readonly string[]): IdentityReading => {
  const lines = nonEmptyLines(cleanedLines)

  let zoneSurname: string | null = null
  let zoneGiven: string | null = null
  let zoneNumber: string | null = null
  let zoneBirth: Date | null = null
  for (const line of lines) {
    const compact = line.replace(/\s/g, '').toUpperCase().replace(/«/g, '<')
    const first = /^P[<K]([A-Z]{3})([A-Z<]*<<[A-Z<]*)/.exec(compact)
    if (first) {
      const parts = first[2]!.split(/<{2,}/).filter((part) => part !== '')
      if (parts.length > 0) {
        zoneSurname = parts[0]!.replace(/</g, ' ').trim()
      }
      if (parts.length > 1) {
        zoneGiven = parts[1]!.replace(/</g, ' ').trim()
      }
      continue
    }
    if (compact.length >= 28 && compact.includes('<')) {
      const second = /(\d{6})\d([MF<])(\d{6})\d/.exec(compact)
      if (second) {
        zoneBirth = zoneBirthDate(second[1]!)
      }
      if (/^\d{9}/.test(compact)) {
        zoneNumber = compact.slice(0, 9)
      }
    }
  }

  let surname: string | null = null
  let given: string | null = null
  let birth: Date | null = null
  let placeIndex = -1
  lines.forEach((line, i) => {
    const kind = labelKind(line)
    if (kind === 'surname') {
      surname ??= valueAfter(lines, i)
    }
    else if (kind === 'given') {
      given ??= valueAfter(lines, i)
    }
    else if (kind === 'place' && placeIndex === -1) {
      placeIndex = i
    }
    else if (kind === 'birth') {
      birth ??= dateAfter(lines, i)
    }
  })
  const names = new Set([surname, given, zoneSurname, zoneGiven])
  const place = placeIndex === -1 ? null : (inlinePlace(lines[placeIndex]!) ?? placeAround(lines, placeIndex, names))

  let nationalId = ''
  let passportNumber = ''
  for (const line of lines) {
    const compact = line.replace(/\s/g, '')
    if (nationalId === '' && /^\d{18}$/.test(compact)) {
      nationalId = compact
    }
    if (passportNumber === '' && /^\d{9}$/.test(compact)) {
      passportNumber = compact
    }
  }

  return identityReading({
    firstName: collapseSpaces(given ?? zoneGiven),
    lastName: collapseSpaces(surname ?? zoneSurname),
    idNumber: passportNumber !== '' ? passportNumber : (zoneNumber ?? ''),
    nationalId,
    birthDate: zoneBirth ?? birth,
    birthPlace: collapseSpaces(place),
  })
}
