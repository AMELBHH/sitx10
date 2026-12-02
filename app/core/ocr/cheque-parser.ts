import { isValidRib, POST_CODE, postRib } from '~/core/ocr/algerian-banks'
import { collapseSpaces, nonEmptyLines } from '~/core/ocr/ocr-text-tools'
import type { BankAccountReading } from '~/core/ocr/ocr-readings'

const END_WORDS = ['PRIERE', 'ECRIRE', 'BLANCHE', 'SERIE', 'ZONE', 'DANS']

const SKIP_WORDS = [
  'ALGERIE POSTE',
  'PAYABLE',
  'AGENCE',
  'CHEQUE',
  'ORDRE',
  'CNCP',
  'CENTRE',
  'NATIONAL',
  'POSTAUX',
  'AVENUE',
  'NOVEMBRE',
  'ALGER',
  'RECETTE',
  'BP',
  'B.P',
  'JOURNAL',
  'PRIERE',
  'ECRIRE',
  'ZONE BLANCHE',
  'CONTRE CE',
  'PAYEZ',
  'SERIE',
  'LE',
]

const TITLE = /^(M(?:LE|ELLE|LLE|ME|R)?|SARL|EURL|SPA|ETS|STE)[.\s]/i
const PRINTED_ACCOUNT = /(?<!\d)(\d{10})[\s.\-_:/]+(\d{2})(?!\d)/

const fixDigits = (value: string) =>
  value
    .replace(/[Oo]/g, '0')
    .replace(/[Il|]/g, '1')
    .replace(/[Ss]/g, '5')
    .replace(/\b[Bb]\b/g, '8')

const ribIn = (line: string) => {
  const digits = fixDigits(line).replace(/\D/g, '')
  return digits.length < 20 ? null : digits.slice(digits.length - 20)
}

const findRib = (lines: readonly string[]) => {
  const candidates = [
    ...[...lines].reverse().flatMap((line) => {
      const rib = ribIn(line)
      return rib === null ? [] : [rib]
    }),
    ...Array.from(fixDigits(lines.join(' ')).replace(/\D/g, '').matchAll(/\d{20}/g), (match) => match[0]),
  ]
  return candidates.find(isValidRib) ?? candidates[0] ?? null
}

const isBlockLine = (line: string) => {
  if (/[؀-ۿ]/.test(line)) {
    return false
  }
  const upper = line.toUpperCase()
  if (upper.replace(/[^A-Z]/g, '').length < 3 || !/[A-Z]{2,}/.test(upper)) {
    return false
  }
  return !SKIP_WORDS.some((word) => upper.includes(word))
}

const ownerOf = (lines: readonly string[], printedIndex: number) => {
  let index = lines.findIndex((line) => isBlockLine(line) && TITLE.test(line.toUpperCase()))
  if (index === -1 && printedIndex !== -1) {
    index = lines.findIndex((line, i) => i > printedIndex && isBlockLine(line))
  }
  if (index === -1) {
    return null
  }
  const upper = lines[index]!.toUpperCase()
  return END_WORDS.some((word) => upper.includes(word)) ? null : lines[index]!
}

export const parseCheque = (cleanedLines: readonly string[]): BankAccountReading => {
  const lines = nonEmptyLines(cleanedLines)
  const all = lines.join('\n').toUpperCase()
  let rib = findRib(lines)

  let printedNumber: string | null = null
  let printedKey: string | null = null
  let printedIndex = -1
  for (let i = 0; i < lines.length; i++) {
    const match = PRINTED_ACCOUNT.exec(fixDigits(lines[i]!))
    if (match) {
      printedNumber = match[1]!
      printedKey = match[2]!
      printedIndex = i
      break
    }
  }

  let bankCode = rib?.slice(0, 3) ?? ''
  if (bankCode === '' && (all.includes('ALGERIE POSTE') || all.includes('CNCP') || all.includes('CCP'))) {
    bankCode = POST_CODE
  }
  if (rib === null && bankCode === POST_CODE && printedNumber !== null) {
    rib = postRib(printedNumber)
  }

  return {
    rib: rib ?? '',
    bankCode,
    accountNumber: rib?.slice(8, 18) ?? printedNumber ?? '',
    accountKey: printedKey ?? rib?.slice(18, 20) ?? '',
    owner: collapseSpaces(ownerOf(lines, printedIndex)),
  }
}

export const isKeyValid = (reading: BankAccountReading) => isValidRib(reading.rib)

export const hasAccount = (reading: BankAccountReading) => reading.rib !== '' || reading.accountNumber !== ''
