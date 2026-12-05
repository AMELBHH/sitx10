import { describe, expect, it } from 'vitest'
import { toReadingOrder } from '~/core/ocr/arabic-ocr-engine'
import { isValidRib, postRib } from '~/core/ocr/algerian-banks'
import { hasAccount, isKeyValid, parseCheque } from '~/core/ocr/cheque-parser'
import { parseIdentityBack } from '~/core/ocr/identity-back-parser'
import { parseIdentityFront } from '~/core/ocr/identity-front-parser'
import { parsePassport } from '~/core/ocr/passport-parser'
import { distance, fuzzyEquals } from '~/core/ocr/ocr-text-tools'

const visual = (text: string) => Array.from(text).reverse().join('').replace(/[\d٠-٩]+/g, (run) => Array.from(run).reverse().join(''))

describe('ocr text tools', () => {
  it('measures edit distance and fuzzy labels', () => {
    expect(distance('kitten', 'sitting')).toBe(3)
    expect(fuzzyEquals('الأسم', 'الاسم')).toBe(true)
    expect(fuzzyEquals('تارخ', 'تاريخ')).toBe(true)
    expect(fuzzyEquals('لقب', 'اسم')).toBe(false)
  })

  it('turns visual arabic output into reading order', () => {
    expect(toReadingOrder([visual('اللقب: بن علي'), visual('رقم 109950123456789012')])).toEqual([
      'رقم 109950123456789012',
      'اللقب: بن علي',
    ])
    expect(toReadingOrder([visual('أحمد')])).toEqual(['أحمد'])
  })

  it('reads arabic-indic digits in reading order', () => {
    expect(toReadingOrder([visual('رقم ١٠٩٩٥٠١٢٣٤٥٦٧٨٩٠١٢')])).toEqual(['رقم 109950123456789012'])
  })
})

describe('identity parsers', () => {
  it('reads the arabic front of the national card', () => {
    const reading = parseIdentityFront([
      'الجمهورية الجزائرية الديمقراطية الشعبية',
      'بطاقة التعريف الوطنية',
      '123456789',
      'اللقب: بن علي',
      'الاسم: أمال',
      'تاريخ الميلاد: 1995.03.12',
      'مكان الميلاد: الجزائر',
      'رقم التعريف الوطني 109950123456789012',
    ])

    expect(reading).toMatchObject({
      firstName: 'أمال',
      lastName: 'بن علي',
      idNumber: '123456789',
      nationalId: '109950123456789012',
      birthPlace: 'الجزائر',
    })
    expect(reading.birthDate?.getFullYear()).toBe(1995)
  })

  it('finds the national number beside stray digits', () => {
    const nationalId = (line: string) => parseIdentityFront(['بطاقة التعريف الوطنية', 'اللقب: بن علي', 'الاسم: أمال', line]).nationalId

    expect(nationalId('رقم التعريف الgط1ى: 109950123456789012')).toBe('109950123456789012')
    expect(nationalId('رقم التعريف الوطني 109950123456789012 123456789')).toBe('109950123456789012')
    expect(nationalId('رقم التعريف الوطني 1099 5012 3456 7890 12')).toBe('109950123456789012')
    expect(nationalId('رقم التعريف الوطني 199919001991123/55 1')).toBe('')
  })

  it('reads names from the back and the machine zone', () => {
    expect(parseIdentityBack(['Nom: BENALI', 'Prénoms: AMEL', 'SARA'])).toMatchObject({ lastName: 'BENALI', firstName: 'AMEL SARA' })
    expect(parseIdentityBack(['IDDZA1234567<<<<', 'BENALI<<AMEL<<<<<<'])).toMatchObject({ lastName: 'BENALI', firstName: 'AMEL' })
  })

  it('reads the passport labels and machine zone', () => {
    const reading = parsePassport([
      'PASSEPORT PASSPORT',
      'Nom/Surname',
      'BENALI',
      'Prénoms/Given names',
      'AMEL',
      'Date de naissance/Date of birth',
      '12 MAR 1995',
      'Lieu de naissance/Place of birth',
      'ALGER',
      'P<DZABENALI<<AMEL<<<<<<<<<<<<<<<<<<<<<<<<<<<<',
      '1234567890DZA9503127F3001014<<<<<<<<<<<<<<06',
    ])

    expect(reading).toMatchObject({ lastName: 'BENALI', firstName: 'AMEL', idNumber: '123456789', birthPlace: 'ALGER' })
    expect(reading.birthDate?.getMonth()).toBe(2)
  })

  it('reads the passport place of birth beside arabic noise', () => {
    const zone = ['P<DZABENALI<<AMEL<<<<<<<<<<<<<<<<<<<<<<<<<<<<', '1234567890DZA9503127F3001014<<<<<<<<<<<<<<06']
    const stacked = parsePassport([
      'Nom / Surname wlll',
      'BENALI ule MH',
      'Prénoms / Given names pull',
      'AMEL (Loi',
      'Lieu de naissance / Place of birth atlall gla',
      'BAB EL OUED Salgll aly',
      'Date de délivrance / Date of issue Jang ali',
      '01 JAN 2020',
      ...zone,
    ])
    const inline = parsePassport([
      'Nom / Surname BENALI EU leg',
      'Lieu de naissance / Place of birth BAB EL OUED allinll glan (Salgll aly',
      'Autorité / Authority DAIRA DE BAB EL OUED «Salgll JL Ail',
      ...zone,
    ])

    expect(stacked).toMatchObject({ lastName: 'BENALI', firstName: 'AMEL', birthPlace: 'BAB EL OUED' })
    expect(inline).toMatchObject({ lastName: 'BENALI', birthPlace: 'BAB EL OUED' })
  })

  it('reads the place of birth from a two-column passport page', () => {
    const reading = parsePassport([
      'il) /Surname/ Nom',
      '™ | BEN ALI',
      'F5 | a! [Given names! Prénoms Asal) Nationality/ Nationalité',
      '4 2 45135 | ALGERIENNE',
      '; AMEL wal Sex/Sexe',
      '(New) wT 3354 / Date of birth / Date de naissance à F',
      'A F 1995 br À sat Date of issued /Date de délivrance',
      '| SL (Sa /Place of birth Lieu de naissance 16 dx / Avr 2021',
      "vod A A gé= Date of expiry / Date d'expiration",
      '- | As TLEMCEN 16 ddl / Avr 2031',
      'dé #2) / Signature / Signature ALL ai) Authority | Autorité',
      'P<DZABENALI<<AMEL<<<<<<<<<<<<<<<<<<<<<<<<<<<<',
      '1234567890DZA9503127F3001014<<<<<<<<<<<<<<06',
    ])

    expect(reading).toMatchObject({ lastName: 'BEN ALI', firstName: 'AMEL', birthPlace: 'TLEMCEN' })
  })
})

describe('cheque parser', () => {
  it('validates ribs and rebuilds postal ones', () => {
    const rib = postRib('0021234567')
    expect(rib).toHaveLength(20)
    expect(isValidRib(rib)).toBe(true)
    expect(isValidRib(`${rib.slice(0, 19)}0`)).toBe(rib.endsWith('0'))
  })

  it('reads a postal cheque', () => {
    const reading = parseCheque(['ALGERIE POSTE', 'CCP 0021234567 12', 'MME BENALI AMEL', 'PAYEZ CONTRE CE CHEQUE'])

    expect(reading).toMatchObject({ bankCode: '007', accountNumber: '0021234567', accountKey: '12', owner: 'MME BENALI AMEL' })
    expect(hasAccount(reading)).toBe(true)
    expect(isKeyValid(reading)).toBe(true)
  })

  it('reads a bank rib', () => {
    const rib = postRib('0021234567').replace(/^007/, '001')
    const reading = parseCheque([`RIB ${rib}`])
    expect(reading.bankCode).toBe('001')
    expect(reading.accountNumber).toBe(rib.slice(8, 18))
  })
})
