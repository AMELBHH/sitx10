import { strToU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { countryName } from '~/core/catalog/countries'
import { parseCsv } from '~/core/documents/csv-parser'
import { readDocumentContent } from '~/core/documents/read-document-content'
import { readXlsx } from '~/core/documents/xlsx-reader'
import { cleanLine, normalizeText, parseDate, westernDigits } from '~/core/utils/arabic-text'
import { parseAudience } from '~/features/influencer-registration/audience/audience-file-parser'
import { submitMissingFrom } from '~/features/influencer-registration/registration.review'
import { createScanAudienceUseCase } from '~/features/influencer-registration/usecases/scan-audience.usecase'
import { validationFailure } from '~/core/errors/failures'

const content = (tables: string[][][], lines: string[] = []) => ({
  tables: tables.map((rows, index) => ({ name: String(index), rows })),
  lines,
  alternativeLines: [],
})

const xlsx = (rows: string[][]) => {
  const shared = rows.flat()
  const cell = (row: number, column: number) =>
    `<c r="${String.fromCharCode(65 + column)}${row + 1}" t="s"><v>${rows.slice(0, row).flat().length + column}</v></c>`
  const sheet = `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows
    .map((row, r) => `<row r="${r + 1}">${row.map((_, c) => cell(r, c)).join('')}</row>`)
    .join('')}</sheetData></worksheet>`
  return zipSync({
    'xl/workbook.xml': strToU8(
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Viewers" sheetId="1" r:id="rId1"/></sheets></workbook>',
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    ),
    'xl/sharedStrings.xml': strToU8(`<sst>${shared.map((text) => `<si><t>${text}</t></si>`).join('')}</sst>`),
    'xl/worksheets/sheet1.xml': strToU8(sheet),
  })
}

describe('document readers', () => {
  it('parses csv with quotes and semicolons', () => {
    expect(parseCsv('﻿a;"b;c";"d ""e"""\n1;2;3\n\n')).toEqual([
      ['a', 'b;c', 'd "e"'],
      ['1', '2', '3'],
    ])
  })

  it('reads xlsx sheets with shared strings', () => {
    expect(readXlsx(xlsx([['Gender', 'Distribution'], ['Female', '60%']]))).toEqual([
      { name: 'Viewers', rows: [['Gender', 'Distribution'], ['Female', '60%']] },
    ])
  })

  it('cleans arabic text and dates', () => {
    expect(cleanLine('ﺳﻨﺔ ٢٠٢٤', false)).toBe('سنة ٢٠٢٤')
    expect(westernDigits('٤٥٫٥٪')).toBe('45.5%')
    expect(normalizeText('إناث')).toBe('اناث')
    expect(parseDate('2026-11-03')?.getDate()).toBe(3)
    expect(parseDate('31/02/2026')).toBeNull()
  })

  it('names countries in each language', () => {
    expect(countryName('DZ', 'ar')).toBe('الجزائر')
    expect(countryName('DZ', 'fr')).toBe('Algérie')
    expect(countryName('ZZ', 'en')).toBe('ZZ')
  })
})

describe('audience parser', () => {
  it('reads share tables by header', () => {
    const audience = parseAudience([
      content([
        [['Gender', 'Distribution'], ['Female', '0.6'], ['Male', '0.38']],
        [['Top territories', 'Distribution'], ['Algeria', '80%'], ['France', '15%'], ['Others', '5%']],
        [['Age', 'Percentage'], ['18-24', '40'], ['25-34', '60']],
      ]),
    ])

    expect(audience.gender).toEqual({ female: 61.2, male: 38.8 })
    expect(audience.countries.map((share) => [share.country, share.percent])).toEqual([['DZ', 84.2], ['FR', 15.8]])
    expect(audience.ages).toEqual({ '18-24': 40, '25-34': 60 })
  })

  it('reads lines from pdf text with arabic labels and wilayas', () => {
    const audience = parseAudience([content([], ['نساء 55%', 'ذكور 45%', 'وهران 30 %', 'Alger 70%', '18-24', '35%', '25-34', '65%'])])

    expect(audience.gender).toEqual({ female: 55, male: 45 })
    expect(audience.countries).toEqual([{ country: 'DZ', percent: 100, regions: { northWest: 30, north: 70 } }])
    expect(audience.ages).toEqual({ '18-24': 35, '25-34': 65 })
  })

  it('finds peak hours, days and best content', () => {
    const audience = parseAudience([
      content([
        [
          ['Date', 'Hour', 'Active followers'],
          ['2026-11-07', '19', '900'],
          ['2026-11-07', '20', '1000'],
          ['2026-11-08', '21', '850'],
          ['2026-11-09', '9', '100'],
        ],
        [['Post type', 'Likes', 'Comments'], ['Reel', '300', '20'], ['Photo', '100', '5'], ['Reel', '200', '0']],
      ]),
    ])

    expect(audience.fromHour).toBe('19:00')
    expect(audience.toHour).toBe('22:00')
    expect(audience.activityDays).toEqual(['sat', 'sun', 'mon'])
    expect(audience.contentEngagement).toEqual(['video', 'photo'])
  })

  it('scans files and reports unreadable ones', async () => {
    const scan = createScanAudienceUseCase()
    const csv = new File(['Gender,Percent\nWomen,70\nMen,30\n'], 'fb.csv')
    const xlsxFile = new File([xlsx([['Age', 'Distribution'], ['18-24', '100%']])], 'tt.xlsx')

    expect(await scan([csv, xlsxFile])).toMatchObject({ ok: true, value: { gender: { female: 70, male: 30 }, ages: { '18-24': 100 } } })
    expect(await scan([new File(['nothing here'], 'a.csv')])).toMatchObject({ ok: false, failure: { code: 'document_unrecognized' } })
    expect(await scan([new File(['x'], 'a.exe')])).toMatchObject({ ok: false, failure: { details: { file: 'badExtension' } } })
    expect((await readDocumentContent(new File(['x'], 'shot.png'))).lines).toEqual([])
  })
})

describe('submit missing', () => {
  it('maps the backend details to steps', () => {
    const t = (key: string, named?: Record<string, unknown>) => (named ? `${key}(${Object.values(named).join(',')})` : key)
    const failure = validationFailure({
      nationalId: ['required'],
      documents: { missing: ['passport'] },
      socialAccounts: ['required'],
      acceptedTerms: ['required'],
    })

    expect(submitMissingFrom(t, failure)).toEqual([
      { label: 'regStepPersonal', step: 'personal' },
      { label: 'missingDocumentsWarning(docPassport)', step: 'personal' },
      { label: 'socialAccountsEmpty', step: 'accounts' },
      { label: 'acceptAllConsents', step: 'review' },
    ])
  })
})
