import { recognizeArabicLines } from '~/core/ocr/arabic-ocr-engine'
import { hasAccount, isKeyValid, parseCheque } from '~/core/ocr/cheque-parser'
import { parseIdentityBack } from '~/core/ocr/identity-back-parser'
import { nationalIdIn, parseIdentityFront } from '~/core/ocr/identity-front-parser'
import { uprightCandidates } from '~/core/ocr/image-rotation'
import { recognizeLatinLines } from '~/core/ocr/latin-ocr-engine'
import { hasName } from '~/core/ocr/ocr-readings'
import type { BankAccountReading, DocumentReading, IdentityReading } from '~/core/ocr/ocr-readings'
import { parsePassport } from '~/core/ocr/passport-parser'

const isFront = (value: IdentityReading) => value.nationalId !== '' || (value.firstName !== '' && value.lastName !== '')

const result = <T>(lines: readonly string[], value: T, recognized: boolean): DocumentReading<T> => ({
  value,
  text: lines.join('\n'),
  recognized,
})

const readLatin = async <T>(
  image: Blob,
  parse: (lines: readonly string[]) => T,
  complete: (value: T) => boolean,
  found: (value: T) => boolean,
) => {
  const lines = await recognizeLatinLines(image, (candidate) => complete(parse(candidate)))
  const value = parse(lines)
  return result(lines, value, found(value))
}

const latinNationalId = async (image: Blob) => {
  try {
    return nationalIdIn((await recognizeLatinLines(image, () => true)).join('\n'))
  }
  catch {
    return ''
  }
}

export const readIdentityFront = async (image: Blob): Promise<DocumentReading<IdentityReading>> => {
  let upright = image
  let lines = await recognizeArabicLines(image)
  let value = parseIdentityFront(lines)
  if (!isFront(value)) {
    for (const candidate of await uprightCandidates(image)) {
      const candidateLines = await recognizeArabicLines(candidate)
      const candidateValue = parseIdentityFront(candidateLines)
      if (isFront(candidateValue)) {
        upright = candidate
        lines = candidateLines
        value = candidateValue
        break
      }
    }
  }
  const nationalId = await latinNationalId(upright)
  if (nationalId !== '') {
    lines = [nationalId, ...lines]
    value = { ...value, nationalId }
  }
  return result(lines, value, isFront(value))
}

export const readIdentityBack = (image: Blob) =>
  readLatin(
    image,
    parseIdentityBack,
    (value) => value.firstName !== '' && value.lastName !== '',
    hasName,
  )

export const readPassport = (image: Blob) =>
  readLatin(
    image,
    parsePassport,
    (value) => value.idNumber !== '' && value.lastName !== '',
    (value) => value.idNumber !== '' || value.lastName !== '',
  )

export const readCheque = (image: Blob): Promise<DocumentReading<BankAccountReading>> =>
  readLatin(image, parseCheque, isKeyValid, hasAccount)
