import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { activityAreaKey, activitySectorKey, BUSINESS_TYPE_LABELS, COMPANY_DOCUMENT_LABELS, COMPANY_STEP_LABELS, companyRoleKey } from '~/features/company/company.labels'
import { rolesFor, SECTORS, sectorOf } from '~/features/company/company.catalog'
import { companyDocumentSchema, companyProfileSchema } from '~/features/company/services/company.schemas'
import { sectionPayload } from '~/features/company/services/company.payloads'
import { cleanCompanySection } from '~/features/company/usecases/clean-company-section'
import { wilayaLabel, WILAYAS } from '~/features/company/wilayas'
import { companyProfileJson } from './fixtures'

const ar: Record<string, string> = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n/locales/ar.json'), 'utf-8'))

describe('company schemas', () => {
  it('parses a profile with safe defaults', () => {
    const profile = companyProfileSchema.parse(companyProfileJson({ birthDate: '1990-05-01', marketingPages: [{ url: 'https://a.dz', followers: 12 }] }))

    expect(profile.businessType).toBe('registeredBusiness')
    expect(profile.personal.birthDate?.getDate()).toBe(1)
    expect(profile.presence.marketingPages[0]).toEqual({ url: 'https://a.dz', platform: 'website', username: '', accountName: '', followers: 12 })
    expect(profile.status).toBe('draft')
    expect(profile.profileImageUrl).toBeNull()
  })

  it('reads the scanned business fields of a document', () => {
    const document = companyDocumentSchema.parse({
      id: 4,
      type: 'commercialRegister',
      checkStatus: 'passed',
      extracted: { registrationNumber: '16B123', nis: '0099', capital: '100000', firstName: 'Amal' },
    })

    expect(document.business).toMatchObject({ registrationNumber: '16B123', ns: '0099', capital: 100000 })
    expect(document.scanned.firstName).toBe('Amal')
    expect(document.review).toBe('pending')
  })
})

describe('cleanCompanySection', () => {
  it('cleans the business section of a registered company', () => {
    const result = cleanCompanySection('registeredBusiness', {
      kind: 'business',
      accountName: 'ignored',
      companyName: '  X10   SARL ',
      branch: '',
      accountNameSource: 'branch',
      wilaya: '16',
      address: ' Rue  1 ',
      registrationNumber: '16 b-123.4',
      ns: 'a 1',
      nif: '00-1',
      capital: 1000,
    })

    expect(result.ok && result.value).toMatchObject({
      accountName: '',
      companyName: 'X10 SARL',
      accountNameSource: 'company',
      address: 'Rue 1',
      registrationNumber: '16B1234',
      ns: 'A1',
      nif: '001',
    })
  })

  it('requires a role from the business type and its other text', () => {
    const personal = { kind: 'personal', firstName: 'a', lastName: 'b', nationalId: '100020003000400050', birthDate: null, role: 'owner', roleOther: '' } as const

    expect(cleanCompanySection('registeredBusiness', personal).ok).toBe(false)
    expect(cleanCompanySection('individualActivity', { ...personal, role: 'other' }).ok).toBe(false)
    expect(cleanCompanySection('individualActivity', personal).ok).toBe(true)
  })

  it('keeps the 18 digits of the national ID and refuses other lengths', () => {
    const personal = { kind: 'personal', firstName: 'a', lastName: 'b', nationalId: '1000 2000 3000 4000 50', birthDate: null, role: 'owner', roleOther: '' } as const
    const result = cleanCompanySection('individualActivity', personal)

    expect(result.ok && result.value.kind === 'personal' && result.value.nationalId).toBe('100020003000400050')
    expect(cleanCompanySection('individualActivity', { ...personal, nationalId: '123456789' }).ok).toBe(false)
    expect(sectionPayload({ ...personal, nationalId: '100020003000400050' })).toMatchObject({ nationalId: '100020003000400050' })
  })

  it('limits activities and removes duplicate pages', () => {
    const presence = {
      kind: 'presence',
      bio: ' hi ',
      activityAreas: ['cafes', 'retail', 'law', 'telecom'],
      activityOther: '',
      marketingPages: [
        { url: 'https://a.dz ', platform: 'website', username: '', accountName: ' A ', followers: null },
        { url: 'https://a.dz', platform: 'website', username: '', accountName: '', followers: null },
      ],
    } as const

    expect(cleanCompanySection('individualActivity', presence).ok).toBe(false)
    const result = cleanCompanySection('registeredBusiness', presence)
    expect(result.ok && result.value.kind === 'presence' && result.value.marketingPages).toHaveLength(1)
  })

  it('sends dates as days and skips empty page details', () => {
    expect(sectionPayload({ kind: 'personal', firstName: 'a', lastName: 'b', nationalId: '100020003000400050', birthDate: new Date(1990, 4, 1), role: 'owner', roleOther: '' }).birthDate).toBe('1990-05-01')
    expect(
      sectionPayload({
        kind: 'presence',
        bio: '',
        activityAreas: ['cafes'],
        activityOther: '',
        marketingPages: [{ url: 'u', platform: 'website', username: '', accountName: '', followers: null }],
      }).marketingPages,
    ).toEqual([{ url: 'u' }])
  })
})

describe('company catalog and labels', () => {
  it('has a translation for every label', () => {
    const keys = [
      ...Object.values(COMPANY_STEP_LABELS),
      ...Object.values(BUSINESS_TYPE_LABELS).flatMap((label) => [label.title, label.description]),
      ...Object.values(COMPANY_DOCUMENT_LABELS),
      ...Object.keys(SECTORS).map(activitySectorKey),
      ...Object.values(SECTORS).flat().map(activityAreaKey),
      ...[...rolesFor('registeredBusiness'), ...rolesFor('individualActivity')].map(companyRoleKey),
    ]
    expect(keys.filter((key) => !(key in ar))).toEqual([])
  })

  it('finds sectors and wilayas', () => {
    expect(sectorOf('cafes')).toBe('foodBeverage')
    expect(sectorOf('nothing')).toBeNull()
    expect(WILAYAS).toHaveLength(67)
    expect(wilayaLabel('16', 'ar')).toBe('16 - الجزائر')
    expect(wilayaLabel('16', 'fr')).toBe('16 - Alger')
  })
})
