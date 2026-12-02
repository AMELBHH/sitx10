import { collapseSpaces, distance, nonEmptyLines } from '~/core/ocr/ocr-text-tools'
import { identityReading } from '~/core/ocr/ocr-readings'
import type { IdentityReading } from '~/core/ocr/ocr-readings'
import { normalizeText, parseDate, validDate } from '~/core/utils/arabic-text'

type Kind = 'surname' | 'given' | 'place' | 'birth' | 'other'

const STOCK = new Set(['ALGERIENNE', 'ALGERIAN', 'ALGERIE', 'DZA', 'PASSPORT', 'PASSEPORT'])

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

const labelKind = (line: string): Kind | null => {
  const words = wordsOf(line)
  if (words.length === 0) {
    return null
  }
  const has = (target: string) => words.some((word) => distance(word, target) <= (target.length >= 6 ? 1 : 0))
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

const latinOnly = (line: string) => {
  const text = line
    .replace(/[؀-ۿ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
  if (text.length < 2 || !/^[A-Z][A-Z' -]*$/.test(text) || labelKind(text) !== null) {
    return null
  }
  if (text.split(' ').some((word) => STOCK.has(word))) {
    return null
  }
  return [...STOCK].some((word) => word.length >= 6 && text.includes(word)) ? null : text
}

const withoutStrayLetter = (value: string) => value.replace(/^[A-Z]\s+(?=[A-Z]{2,})/, '')

const placeAround = (lines: readonly string[], index: number, names: ReadonlySet<string | null>) => {
  const usable = (value: string | null): value is string => value !== null && !names.has(value)
  for (let j = index + 1; j < lines.length && j <= index + 6; j++) {
    const value = latinOnly(lines[j]!)
    if (usable(value)) {
      return withoutStrayLetter(value)
    }
  }
  for (let j = index - 1; j >= 0 && j >= index - 8; j--) {
    const value = latinOnly(lines[j]!)
    if (usable(value)) {
      return withoutStrayLetter(value)
    }
  }
  return null
}

const valueAfter = (lines: readonly string[], index: number, window = 4) => {
  for (let j = index + 1; j < lines.length && j <= index + window; j++) {
    const value = latinOnly(lines[j]!)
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
  const place = placeIndex === -1 ? null : placeAround(lines, placeIndex, names)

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
