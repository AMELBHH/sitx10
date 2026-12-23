import type {
  DocumentType,
  EntityType,
  LanguageLevel,
  RegistrationStep,
} from '~/features/influencer-registration/types/registration.types'

type Translate = (key: string, named?: Record<string, unknown>) => string

const capitalize = (id: string) => `${id.charAt(0).toUpperCase()}${id.slice(1)}`

export const REGISTRATION_STEP_LABELS: Readonly<Record<RegistrationStep, string>> = {
  personal: 'regStepPersonal',
  profile: 'regStepProfile',
  contact: 'regStepContact',
  accounts: 'regStepSocial',
  optional: 'regStepOptional',
  financial: 'regStepFinancial',
  review: 'regStepReview',
}

export const LEVEL_LABELS: Readonly<Record<LanguageLevel, string>> = {
  basic: 'levelBasic',
  good: 'levelGood',
  advanced: 'levelAdvanced',
}

export const ENTITY_TYPE_LABELS: Readonly<Record<EntityType, string>> = {
  natural: 'regEntityNatural',
  legal: 'regEntityLegal',
}

export const DOCUMENT_LABELS: Readonly<Record<DocumentType, string>> = {
  identityFront: 'docIdentityFront',
  identityBack: 'docIdentityBack',
  passport: 'docPassport',
  ccpCheque: 'docCcpCheque',
  bankRib: 'docBankRib',
  financialProof: 'docFinancialProof',
  other: 'docOther',
}

export const categoryKey = (id: string) => `cat${capitalize(id)}`

export const languageKey = (code: string) => `lang${capitalize(code)}`

export const documentList = (t: Translate, types: readonly DocumentType[]) =>
  types.map((type) => t(DOCUMENT_LABELS[type])).join(t('listSeparator'))

const GENDER_LABELS: Readonly<Record<string, string>> = {
  male: 'audMale',
  female: 'audFemale',
  unspecified: 'audUnspecified',
}

const CONTENT_LABELS: Readonly<Record<string, string | { readonly text: string }>> = {
  video: 'audVideo',
  photo: 'audPhoto',
  stories: { text: 'Stories' },
  live: { text: 'Live' },
  written: 'audWritten',
  audio: 'audAudio',
  interactive: 'audInteractive',
}

export const genderLabel = (t: Translate, id: string) => (GENDER_LABELS[id] ? t(GENDER_LABELS[id]) : id)

export const ageLabel = (t: Translate, id: string) => (id === 'under18' ? t('audAgeUnder18') : id)

export const audienceLanguageLabel = (t: Translate, id: string) => t(`audLang${capitalize(id)}`)

export const audienceContentLabel = (t: Translate, id: string) => {
  const label = CONTENT_LABELS[id]
  if (label === undefined) {
    return id
  }
  return typeof label === 'string' ? t(label) : label.text
}

export const dayLabel = (t: Translate, id: string) => t(`day${capitalize(id)}`)

export const regionLabel = (t: Translate, id: string) => t(`region${capitalize(id)}`)

export const adContentTypeLabel = (t: Translate, id: string) =>
  t(id === 'personalRecommendation' ? 'adctRecommendation' : `adct${capitalize(id)}`)
