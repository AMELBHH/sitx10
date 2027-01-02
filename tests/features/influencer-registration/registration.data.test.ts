import { describe, expect, it } from 'vitest'
import {
  filledGroups,
  hasSaved,
  isAudienceEmpty,
  needsDetails,
  overlayAudience,
  unbalancedGroups,
} from '~/features/influencer-registration/registration.access'
import { emptyAudience, totals100 } from '~/features/influencer-registration/registration.catalog'
import { registrationDestinationFor } from '~/features/influencer-registration/registration.routes'
import { audiencePayload, sectionPayload } from '~/features/influencer-registration/services/registration.payloads'
import {
  audienceFrom,
  registrationDocumentSchema,
  registrationSchema,
  socialAccountSchema,
} from '~/features/influencer-registration/services/registration.schemas'
import { cleanRegistrationSection } from '~/features/influencer-registration/usecases/clean-registration-section'
import { registrationJson } from './fixtures'

const audienceJson = {
  countries: [{ country: 'DZ', percent: 80, regions: [{ key: 'north', percent: 100 }] }, { country: 'FR', percent: 20 }],
  gender: [{ key: 'female', percent: 60.5 }, { key: 'male', percent: 39.5 }],
  ages: [{ key: '18-24', percent: 100 }],
  topPlatforms: ['instagram'],
  activity: { days: ['sat'], fromHour: '18:00', toHour: '22:00' },
  contentEngagement: ['video', 3],
}

describe('registration data', () => {
  it('parses a registration into sections', () => {
    const registration = registrationSchema.parse(registrationJson({ audience: audienceJson, entityType: 'weird' }))

    expect(registration.personal).toMatchObject({ kind: 'personal', firstName: 'Amal', entityType: null })
    expect(registration.personal.birthDate?.getFullYear()).toBe(1995)
    expect(registration.profile.contentLanguages).toEqual([{ code: 'arabic', level: 'advanced', name: '' }])
    expect(registration.optional.audience.countries[0]).toEqual({ country: 'DZ', percent: 80, regions: { north: 100 } })
    expect(registration.optional.audience.contentEngagement).toEqual(['video'])
    expect(registration.status).toBe('draft')
    expect(registration.consents).toEqual({ kind: 'consents', acceptedTerms: false, acceptedPrivacy: false })
  })

  it('round-trips the audience payload', () => {
    const audience = audienceFrom(audienceJson)
    expect(audiencePayload(audience)).toMatchObject({
      countries: [{ country: 'DZ', percent: 80, regions: [{ key: 'north', percent: 100 }] }, { country: 'FR', percent: 20, regions: [] }],
      gender: [{ key: 'female', percent: 60.5 }, { key: 'male', percent: 39.5 }],
      activity: { days: ['sat'], fromHour: '18:00', toHour: '22:00' },
    })
    expect(audienceFrom(null)).toEqual(emptyAudience())
  })

  it('builds section payloads', () => {
    const registration = registrationSchema.parse(registrationJson())
    expect(sectionPayload(registration.personal)).toMatchObject({ birthDate: '1995-03-12', entityType: 'natural' })
    expect(sectionPayload({ ...registration.personal, entityType: null })).toMatchObject({ entityType: '' })
    expect(sectionPayload({ ...registration.profile, contentLanguages: [{ code: 'other', level: 'good', name: 'Kabyle' }] })).toMatchObject({
      contentLanguages: [{ code: 'other', level: 'good', name: 'Kabyle' }],
    })
  })

  it('parses accounts and documents', () => {
    expect(socialAccountSchema.parse({ id: 1, platform: 'tiktok', followers: '1200', source: 'auto' })).toMatchObject({
      platform: 'tiktok',
      followers: 1200,
      source: 'auto',
      facebookAccountType: null,
    })
    expect(registrationDocumentSchema.parse({ id: 2, type: 'passport', checkStatus: 'passed', extracted: { idNumber: 7 } })).toMatchObject({
      type: 'passport',
      check: 'passed',
      financialAccountId: null,
      scanned: { idNumber: '7' },
    })
  })

  it('checks audience balance and groups', () => {
    const audience = audienceFrom(audienceJson)
    expect(totals100({})).toBe(true)
    expect(totals100({ a: 33.33, b: 66.67 })).toBe(true)
    expect(unbalancedGroups(audience)).toEqual([])
    expect(unbalancedGroups({ ...audience, gender: { male: 50 } })).toEqual(['gender'])
    expect(filledGroups(audience)).toBe(5)
    expect(isAudienceEmpty(emptyAudience())).toBe(true)
    expect(overlayAudience(audience, { ...emptyAudience(), ages: { '25-34': 100 } })).toMatchObject({
      ages: { '25-34': 100 },
      gender: audience.gender,
      topPlatforms: ['instagram'],
    })
  })

  it('cleans sections like the app', () => {
    const registration = registrationSchema.parse(registrationJson())
    const personal = cleanRegistrationSection({ ...registration.personal, nationalId: '1234 5678-9', firstName: ' Amal ' })
    expect(personal).toMatchObject({ ok: true, value: { nationalId: '123456789', firstName: 'Amal' } })
    expect(cleanRegistrationSection({ ...registration.profile, primaryCategories: [] })).toMatchObject({
      ok: false,
      failure: { details: { primaryCategories: 'required' } },
    })
    expect(
      cleanRegistrationSection({ ...registration.profile, contentLanguages: [{ code: 'other', level: 'basic', name: ' ' }] }),
    ).toMatchObject({ ok: false, failure: { details: { contentLanguages: 'otherName' } } })
    expect(
      cleanRegistrationSection({ ...registration.profile, primaryCategories: ['beauty'], secondaryCategories: ['beauty', 'music'] }),
    ).toMatchObject({ ok: true, value: { secondaryCategories: ['music'] } })
    expect(cleanRegistrationSection({ ...registration.contact, email: ' A@X10.DZ ', phone: '055 12-34' })).toMatchObject({
      ok: true,
      value: { email: 'a@x10.dz', phone: '0551234' },
    })
    expect(cleanRegistrationSection({ kind: 'consents', acceptedTerms: true, acceptedPrivacy: false })).toMatchObject({ ok: false })
    const optional = cleanRegistrationSection({
      kind: 'optional',
      bio: ' hi ',
      contentTypes: ['review', 'testTry', 'unboxing', 'tutorial', 'polls'],
      audience: { ...emptyAudience(), gender: { male: 0, female: 100 } },
    })
    expect(optional).toMatchObject({ ok: true, value: { bio: 'hi', audience: { gender: { female: 100 } } } })
    expect(optional.ok && optional.value.kind === 'optional' ? optional.value.contentTypes : []).toHaveLength(4)
    expect(hasSaved(registration, registration.contact)).toBe(true)
  })

  it('takes the WhatsApp number from the WhatsApp answers', () => {
    const contact = {
      kind: 'contact',
      phone: '0661 23 45 67',
      phoneWhatsapp: false,
      whatsapp: '0661234567',
      email: ' Me@X10.dz ',
      managerPhone: '0770 11 22 33',
      managerPhoneWhatsapp: true,
      managerEmail: ' Agent@Mail.DZ ',
      backupPhone: '',
      deliveryAddress: '',
    } as const

    expect(cleanRegistrationSection(contact)).toMatchObject({
      ok: true,
      value: { phone: '0661234567', whatsapp: '0770112233', managerPhone: '0770112233', managerEmail: 'agent@mail.dz' },
    })
    expect(cleanRegistrationSection({ ...contact, phoneWhatsapp: true })).toMatchObject({ value: { whatsapp: '0661234567' } })
    expect(cleanRegistrationSection({ ...contact, managerPhoneWhatsapp: false })).toMatchObject({ value: { whatsapp: '' } })
    expect(sectionPayload({ ...contact, whatsapp: '' })).toMatchObject({ phoneWhatsapp: false, managerPhoneWhatsapp: true })
  })

  it('routes by status and flags thin accounts', () => {
    const registration = registrationSchema.parse(registrationJson())
    expect(registrationDestinationFor(null)).toBe('/influencer-registration/form')
    expect(registrationDestinationFor({ ...registration, status: 'needsChanges' })).toBe('/influencer-registration/status')
    expect(registrationDestinationFor({ ...registration, status: 'verified' })).toBe('/creator/home')
    const account = socialAccountSchema.parse({ id: 1, platform: 'x', accountName: 'a' })
    expect(needsDetails(account)).toBe(true)
    expect(needsDetails({ ...account, source: 'auto' })).toBe(false)
  })
})
