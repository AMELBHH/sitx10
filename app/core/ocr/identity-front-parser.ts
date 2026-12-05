import { fuzzyEquals, nonEmptyLines, separateDigits, tokens, trimValue } from '~/core/ocr/ocr-text-tools'
import { identityReading } from '~/core/ocr/ocr-readings'
import type { IdentityReading } from '~/core/ocr/ocr-readings'
import { parseDate } from '~/core/utils/arabic-text'

type Field = 'surname' | 'name' | 'birthDate' | 'birthPlace' | 'nationalNumber' | 'issueDate' | 'expiryDate' | 'stop'
type Label = { readonly field: Field; readonly words: readonly string[] }
type Match = { readonly field: Field; readonly used: number } | null

const DATE_FIELDS: readonly Field[] = ['birthDate', 'issueDate', 'expiryDate']

const LABELS: readonly Label[] = [
  { field: 'surname', words: ['اللقب'] },
  { field: 'surname', words: ['لقب'] },
  { field: 'name', words: ['الاسم'] },
  { field: 'name', words: ['اسم'] },
  { field: 'birthDate', words: ['تاريخ', 'الميلاد'] },
  { field: 'birthPlace', words: ['مكان', 'الميلاد'] },
  { field: 'nationalNumber', words: ['رقم', 'التعريف'] },
  { field: 'issueDate', words: ['تاريخ', 'الاصدار'] },
  { field: 'expiryDate', words: ['تاريخ', 'الانتهاء'] },
  { field: 'stop', words: ['الجنس'] },
  { field: 'stop', words: ['سلطة', 'الاصدار'] },
  { field: 'stop', words: ['بطاقة', 'التعريف'] },
  { field: 'stop', words: ['الجمهورية'] },
  { field: 'stop', words: ['nom'] },
  { field: 'stop', words: ['prenom'] },
  { field: 'stop', words: ['sexe'] },
  { field: 'stop', words: ['date'] },
  { field: 'stop', words: ['lieu'] },
]

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const looseArabic = (word: string) =>
  Array.from(word, (letter) => {
    if (letter === 'ا') {
      return '[اأإآ]'
    }
    if (letter === 'ه' || letter === 'ة') {
      return '[هة]'
    }
    return letter === 'ي' ? '[يى]' : escape(letter)
  }).join('')

const LABEL_SPACING: readonly (readonly [RegExp, string])[] = LABELS.filter((label) => label.words.length > 1).map(
  (label) => [new RegExp(`${label.words.map(looseArabic).join('\\s*')}[\\s:：]*`, 'g'), `${label.words.join(' ')} `] as const,
)

const TEXT_VALUE = /^[؀-ۿA-Za-z\s'-]+$/
const NATIONAL_ID = /(?:^|\D)(\d{18})(?!\d)/
const DIGIT_GROUPS = /\d+(?: \d+)+/g

const digitsOf = (value: string) => value.replace(/\D/g, '')

const spaceLabels = (line: string) => LABEL_SPACING.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), line)

const matchLabel = (words: readonly string[]): Match => {
  for (const label of LABELS) {
    if (words.length < label.words.length) {
      continue
    }
    if (label.words.every((word, i) => fuzzyEquals(words[i]!, word))) {
      return { field: label.field, used: label.words.length }
    }
  }
  return null
}

const inlineValue = (line: string, match: NonNullable<Match>) => trimValue(tokens(line).slice(match.used).join(' '))

const accepts = (field: Field, value: string) => {
  if (value === '') {
    return false
  }
  if (DATE_FIELDS.includes(field)) {
    return parseDate(value) !== null
  }
  if (field === 'nationalNumber') {
    return digitsOf(value).length >= 15
  }
  return TEXT_VALUE.test(value)
}

const valuesBeforeLabels = (lines: readonly string[], labels: readonly Match[]) => {
  let before = 0
  let after = 0
  lines.forEach((line, i) => {
    const match = labels[i]
    if (!match || !DATE_FIELDS.includes(match.field) || accepts(match.field, inlineValue(line, match))) {
      return
    }
    if (i > 0 && labels[i - 1] === null && parseDate(lines[i - 1]!) !== null) {
      before++
    }
    if (i + 1 < lines.length && labels[i + 1] === null && parseDate(lines[i + 1]!) !== null) {
      after++
    }
  })
  return before >= after
}

const neighbour = (
  lines: readonly string[],
  labels: readonly Match[],
  claimed: ReadonlySet<number>,
  index: number,
  field: Field,
  valuesFirst: boolean,
) => {
  const order = valuesFirst ? [index - 1, index + 1] : [index + 1, index - 1]
  for (const j of order) {
    if (j < 0 || j >= lines.length || labels[j] !== null || claimed.has(j)) {
      continue
    }
    if (accepts(field, trimValue(lines[j]))) {
      return j
    }
  }
  return null
}

const namesAfterNationalNumber = (lines: readonly string[], labels: readonly Match[], claimed: ReadonlySet<number>) => {
  let anchor = lines.findIndex((line) => digitsOf(line).length >= 15)
  if (anchor === -1) {
    anchor = labels.findIndex((match) => match?.field === 'expiryDate')
  }
  if (anchor === -1) {
    return []
  }
  const names: string[] = []
  for (let j = anchor + 1; j < lines.length && names.length < 2; j++) {
    const line = trimValue(lines[j])
    if (labels[j] !== null || claimed.has(j) || !TEXT_VALUE.test(line)) {
      break
    }
    names.push(line)
  }
  return names
}

const cardNumber = (lines: readonly string[]) => {
  for (const line of lines) {
    if (!/^[\d\s]+$/.test(line)) {
      continue
    }
    const digits = digitsOf(line)
    if (digits.length === 8 || digits.length === 9) {
      return digits
    }
  }
  return ''
}

export const nationalIdIn = (text: string) => {
  const whole = NATIONAL_ID.exec(text)
  if (whole) {
    return whole[1]!
  }
  for (const [groups] of text.matchAll(DIGIT_GROUPS)) {
    const digits = digitsOf(groups)
    if (digits.length === 18) {
      return digits
    }
  }
  return ''
}

const nationalIdOf = (labeled: string | undefined, lines: readonly string[]) =>
  nationalIdIn(labeled ?? '') || nationalIdIn(lines.join('\n'))

const earliestBirthDate = (lines: readonly string[]) => {
  const latestYear = new Date().getFullYear() - 10
  let earliest: Date | null = null
  for (const line of lines) {
    const date = parseDate(line)
    if (date === null || date.getFullYear() <= 1920 || date.getFullYear() > latestYear) {
      continue
    }
    if (earliest === null || date < earliest) {
      earliest = date
    }
  }
  return earliest
}

export const parseIdentityFront = (cleanedLines: readonly string[]): IdentityReading => {
  const lines = nonEmptyLines(cleanedLines.map((line) => spaceLabels(separateDigits(line))))
  const labels = lines.map((line) => matchLabel(tokens(line)))
  const valuesFirst = valuesBeforeLabels(lines, labels)
  const values = new Map<Field, string>()
  const claimed = new Set<number>()

  lines.forEach((line, i) => {
    const match = labels[i]
    if (!match || match.field === 'stop' || values.has(match.field)) {
      return
    }
    const inline = inlineValue(line, match)
    if (accepts(match.field, inline)) {
      values.set(match.field, inline)
      return
    }
    const index = neighbour(lines, labels, claimed, i, match.field, valuesFirst)
    if (index !== null) {
      claimed.add(index)
      values.set(match.field, trimValue(lines[index]))
    }
  })

  if (!values.has('surname') || !values.has('name')) {
    const names = namesAfterNationalNumber(lines, labels, claimed)
    if (names.length > 0 && !values.has('surname')) {
      values.set('surname', names[0]!)
    }
    if (names.length > 1 && !values.has('name')) {
      values.set('name', names[1]!)
    }
  }

  return identityReading({
    firstName: values.get('name') ?? '',
    lastName: values.get('surname') ?? '',
    idNumber: cardNumber(lines),
    nationalId: nationalIdOf(values.get('nationalNumber'), lines),
    birthDate: parseDate(values.get('birthDate') ?? '') ?? earliestBirthDate(lines),
    birthPlace: values.get('birthPlace') ?? '',
  })
}
