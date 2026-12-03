import { describe, expect, it } from 'vitest'
import { validationFailure } from '~/core/errors/failures'
import { homeFor, onboardingFor } from '~/features/auth/auth.routes'
import { SELECTABLE_ROLES } from '~/features/auth/usecases/select-role.usecase'
import { isScopeComplete, isSpecialtiesComplete } from '~/features/freelancer-registration/freelancer.access'
import { submitMissingFrom } from '~/features/freelancer-registration/freelancer.review'
import { FreelancerRoutes, freelancerDestinationFor } from '~/features/freelancer-registration/freelancer.routes'
import { sectionPayload } from '~/features/freelancer-registration/services/freelancer.payloads'
import { freelanceDomainsSchema, freelancerSchema } from '~/features/freelancer-registration/services/freelancer.schemas'
import { cleanFreelancerSection } from '~/features/freelancer-registration/usecases/clean-freelancer-section'

const json = (overrides: Record<string, unknown> = {}) => ({
  id: 7,
  isCurrent: true,
  providerType: 'team',
  firstName: 'Amal',
  lastName: 'Benali',
  birthDate: '1995-04-02',
  birthPlace: 'Alger',
  nationalId: '100020003000400050',
  displayName: 'Amal Studio',
  hasLegalDocument: false,
  wilaya: '16',
  profileImageUrl: null,
  domains: [{ domain: 'design', branches: ['logoDesign', 'webDesign'] }],
  experienceYears: 'oneToThree',
  serviceArea: { countries: [{ country: 'DZ', percent: 100, regions: [{ key: 'north', percent: 100 }] }], remote: true },
  bio: 'Designer',
  phone: '0550000000',
  backupPhone: '',
  email: 'amal@example.com',
  socialLinks: { facebook: 'https://facebook.com/amal', tiktok: '' },
  acceptedPrivacy: false,
  acceptedTerms: false,
  verificationStatus: 'draft',
  ...overrides,
})

describe('freelancer registration data', () => {
  it('parses a registration into sections', () => {
    const registration = freelancerSchema.parse(json({ hasLegalDocument: null, providerType: 'weird' }))

    expect(registration.type).toEqual({ kind: 'type', providerType: null })
    expect(registration.personal).toMatchObject({ displayName: 'Amal Studio', hasLegalDocument: null, wilaya: '16' })
    expect(registration.specialties.domains).toEqual([{ domain: 'design', branches: ['logoDesign', 'webDesign'] }])
    expect(registration.scope).toEqual({
      kind: 'scope',
      countries: [{ country: 'DZ', percent: 100, regions: { north: 100 } }],
      remote: true,
      bio: 'Designer',
    })
    expect(registration.contact.socialLinks).toEqual({ facebook: 'https://facebook.com/amal' })
  })

  it('builds payloads the server expects', () => {
    const registration = freelancerSchema.parse(json())

    expect(sectionPayload(registration.scope)).toEqual({
      serviceArea: { countries: [{ country: 'DZ', percent: 100, regions: [{ key: 'north', percent: 100 }] }], remote: true },
      bio: 'Designer',
    })
    expect(sectionPayload(registration.personal)).toMatchObject({ birthDate: '1995-04-02', hasLegalDocument: false })
    expect(sectionPayload(registration.experience)).toEqual({ experienceYears: 'oneToThree' })
  })

  it('cleans sections before saving', () => {
    expect(cleanFreelancerSection({ kind: 'type', providerType: null }).ok).toBe(false)
    expect(cleanFreelancerSection({ kind: 'specialties', domains: [] }).ok).toBe(false)
    const tooMany = { kind: 'specialties' as const, domains: [{ domain: 'design', branches: ['a', 'b', 'c', 'd'] }] }
    expect(cleanFreelancerSection(tooMany).ok).toBe(false)
    const unbalanced = cleanFreelancerSection({
      kind: 'scope',
      countries: [{ country: 'DZ', percent: 60, regions: {} }],
      remote: false,
      bio: 'x',
    })
    expect(unbalanced.ok).toBe(false)
    const remoteOnly = cleanFreelancerSection({ kind: 'scope', countries: [], remote: true, bio: ' x ' })
    expect(remoteOnly.ok && remoteOnly.value).toEqual({ kind: 'scope', countries: [], remote: true, bio: 'x' })
    const contact = cleanFreelancerSection({
      kind: 'contact',
      phone: '0550 00 00 00',
      backupPhone: '',
      email: ' a@b.dz ',
      socialLinks: { youtube: ' https://youtube.com/@me ', linkedin: '  ' },
    })
    expect(contact.ok && contact.value).toMatchObject({ phone: '0550000000', email: 'a@b.dz', socialLinks: { youtube: 'https://youtube.com/@me' } })
  })

  it('checks step completeness', () => {
    expect(isSpecialtiesComplete({ kind: 'specialties', domains: [{ domain: 'design', branches: [] }] })).toBe(false)
    expect(isSpecialtiesComplete({ kind: 'specialties', domains: [{ domain: 'design', branches: ['logoDesign'] }] })).toBe(true)
    expect(isScopeComplete({ kind: 'scope', countries: [], remote: false, bio: 'x' })).toBe(false)
    expect(isScopeComplete({ kind: 'scope', countries: [], remote: true, bio: 'x' })).toBe(true)
  })

  it('parses the domains catalog', () => {
    const domains = freelanceDomainsSchema.parse([
      { code: 'audio', labelAr: 'صوتيات', labelEn: '', labelFr: '', branches: [{ code: 'singing', labelAr: 'غناء' }] },
    ])
    expect(domains[0]).toEqual({
      code: 'audio',
      labels: { ar: 'صوتيات', en: '', fr: '' },
      branches: [{ code: 'singing', labels: { ar: 'غناء', en: '', fr: '' } }],
    })
  })

  it('maps submit errors to steps', () => {
    const failure = validationFailure({ documents: { missing: ['legalDocument'] }, serviceArea: 'required', domains: 'x' })
    const steps = submitMissingFrom((key) => key, failure).map((item) => item.step)
    expect(steps).toEqual(['personal', 'specialties', 'scope'])
  })

  it('routes freelancers to their own registration', () => {
    expect(SELECTABLE_ROLES).toContain('freelancer')
    expect(homeFor('freelancer')).toBe(FreelancerRoutes.gate)
    expect(onboardingFor('freelancer')).toBe(FreelancerRoutes.gate)
    expect(freelancerDestinationFor(null)).toBe(FreelancerRoutes.form)
    expect(freelancerDestinationFor(freelancerSchema.parse(json({ verificationStatus: 'rejected' })))).toBe(FreelancerRoutes.status)
    expect(freelancerDestinationFor(freelancerSchema.parse(json({ verificationStatus: 'submitted' })))).toBe(FreelancerRoutes.home)
  })
})
