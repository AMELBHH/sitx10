const ARABIC_FORMS: readonly (readonly [number, number, number])[] = [
  [0x0621, 0xFE80, 0xFE80],
  [0x0622, 0xFE81, 0xFE82],
  [0x0623, 0xFE83, 0xFE84],
  [0x0624, 0xFE85, 0xFE86],
  [0x0625, 0xFE87, 0xFE88],
  [0x0626, 0xFE89, 0xFE8C],
  [0x0627, 0xFE8D, 0xFE8E],
  [0x0628, 0xFE8F, 0xFE92],
  [0x0629, 0xFE93, 0xFE94],
  [0x062A, 0xFE95, 0xFE98],
  [0x062B, 0xFE99, 0xFE9C],
  [0x062C, 0xFE9D, 0xFEA0],
  [0x062D, 0xFEA1, 0xFEA4],
  [0x062E, 0xFEA5, 0xFEA8],
  [0x062F, 0xFEA9, 0xFEAA],
  [0x0630, 0xFEAB, 0xFEAC],
  [0x0631, 0xFEAD, 0xFEAE],
  [0x0632, 0xFEAF, 0xFEB0],
  [0x0633, 0xFEB1, 0xFEB4],
  [0x0634, 0xFEB5, 0xFEB8],
  [0x0635, 0xFEB9, 0xFEBC],
  [0x0636, 0xFEBD, 0xFEC0],
  [0x0637, 0xFEC1, 0xFEC4],
  [0x0638, 0xFEC5, 0xFEC8],
  [0x0639, 0xFEC9, 0xFECC],
  [0x063A, 0xFECD, 0xFED0],
  [0x0641, 0xFED1, 0xFED4],
  [0x0642, 0xFED5, 0xFED8],
  [0x0643, 0xFED9, 0xFEDC],
  [0x0644, 0xFEDD, 0xFEE0],
  [0x0645, 0xFEE1, 0xFEE4],
  [0x0646, 0xFEE5, 0xFEE8],
  [0x0647, 0xFEE9, 0xFEEC],
  [0x0648, 0xFEED, 0xFEEE],
  [0x0649, 0xFEEF, 0xFEF0],
  [0x064A, 0xFEF1, 0xFEF4],
  [0x064B, 0xFE70, 0xFE71],
  [0x064C, 0xFE72, 0xFE72],
  [0x064D, 0xFE74, 0xFE74],
  [0x064E, 0xFE76, 0xFE77],
  [0x064F, 0xFE78, 0xFE79],
  [0x0650, 0xFE7A, 0xFE7B],
  [0x0651, 0xFE7C, 0xFE7D],
  [0x0652, 0xFE7E, 0xFE7F],
  [0x067E, 0xFB56, 0xFB59],
  [0x0686, 0xFB7A, 0xFB7D],
  [0x0698, 0xFB8A, 0xFB8B],
  [0x06AF, 0xFB92, 0xFB95],
  [0x06CC, 0xFBFC, 0xFBFF],
]

const LIGATURES: Readonly<Record<number, string>> = {
  0xFEF5: 'لآ',
  0xFEF6: 'لآ',
  0xFEF7: 'لأ',
  0xFEF8: 'لأ',
  0xFEF9: 'لإ',
  0xFEFA: 'لإ',
  0xFEFB: 'ال',
  0xFEFC: 'ال',
}

const FORM_MAP: ReadonlyMap<number, string> = new Map([
  ...ARABIC_FORMS.flatMap(([base, from, to]) =>
    Array.from({ length: to - from + 1 }, (_, offset) => [from + offset, String.fromCodePoint(base)] as const),
  ),
  ...Object.entries(LIGATURES).map(([code, text]) => [Number(code), text] as const),
])

const INVISIBLE_MARKS = /[ـ‎‏‪-‮⁦-⁩]/g
const NUMBER_RUN = /\d+(?:[./\-:]\d+)*/g

export const cleanLine = (input: string, fixReversedNumbers = true) => {
  let output = Array.from(input, (char) => FORM_MAP.get(char.codePointAt(0)!) ?? char).join('').replace(INVISIBLE_MARKS, '')
  if (fixReversedNumbers) {
    output = output.replace(NUMBER_RUN, (match) => match.split('').reverse().join(''))
  }
  return output.trim()
}

export const cleanLines = (raw: readonly string[], fixReversedNumbers = true) =>
  raw.map((line) => cleanLine(line, fixReversedNumbers)).filter((line) => line !== '')

export const normalizeText = (value: string) =>
  value
    .replace(/[ً-ْـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[éèêë]/g, 'e')
    .toLowerCase()

export const validDate = (year: string, month: string, day: string) => {
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  if (m < 1 || m > 12 || d < 1 || d > 31) {
    return null
  }
  const result = new Date(y, m - 1, d)
  return result.getMonth() === m - 1 && result.getDate() === d ? result : null
}

export const parseDate = (value: string) => {
  const ymd = /(\d{4})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{1,2})/.exec(value)
  if (ymd) {
    return validDate(ymd[1]!, ymd[2]!, ymd[3]!)
  }
  const dmy = /(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4})/.exec(value)
  return dmy ? validDate(dmy[3]!, dmy[2]!, dmy[1]!) : null
}

export const westernDigits = (value: string) =>
  Array.from(value, (char) => {
    const code = char.codePointAt(0)!
    if (code >= 0x0660 && code <= 0x0669) {
      return String.fromCharCode(code - 0x0660 + 48)
    }
    if (code >= 0x06F0 && code <= 0x06F9) {
      return String.fromCharCode(code - 0x06F0 + 48)
    }
    if (code === 0x066B) {
      return '.'
    }
    return code === 0x066A ? '%' : char
  }).join('')
