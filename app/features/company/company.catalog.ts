import type { BusinessType, CompanyDocumentType } from '~/features/company/types/company.types'

export const OTHER_ROLE = 'other'
export const OTHER_ACTIVITY = 'other'
export const MAX_MARKETING_PAGES = 10
export const ACCOUNT_NAME_MIN = 3
export const ACCOUNT_NAME_MAX = 40

const INDIVIDUAL_ROLES = ['owner', 'marketingOfficer', OTHER_ROLE] as const
const REGISTERED_ROLES = [
  'companyOwner',
  'marketingDirector',
  'relationsOfficer',
  'storeOwner',
  'projectOwner',
  OTHER_ROLE,
] as const

export const rolesFor = (type: BusinessType): readonly string[] =>
  type === 'individualActivity' ? INDIVIDUAL_ROLES : REGISTERED_ROLES

export const maxActivities = (type: BusinessType) => (type === 'individualActivity' ? 3 : 5)

export const SECTORS: Readonly<Record<string, readonly string[]>> = {
  foodBeverage: ['restaurants', 'cafes', 'foodFactories', 'foodDistribution'],
  trade: ['retail', 'wholesale', 'onlineSales', 'localMarkets'],
  industry: ['manufacturing', 'factories', 'materialsProduction'],
  agriculture: ['farming', 'livestock', 'agriProcessing'],
  realEstate: ['realEstateDevelopment', 'contracting', 'publicWorks'],
  transport: ['freightTransport', 'warehousing', 'logisticsDistribution', 'delivery'],
  health: ['clinics', 'laboratories', 'pharmacies', 'medicalManufacturing'],
  education: ['schools', 'universities', 'trainingCenters', 'privateEducation'],
  telecomTech: ['telecom', 'techCompanies', 'digitalServices'],
  tourism: ['hotels', 'travelAgencies', 'resorts', 'leisure'],
  beauty: ['salons', 'cosmeticClinics', 'careProducts'],
  fashion: ['clothingStores', 'fashionDesign', 'fashionDistribution'],
  automotive: ['carSales', 'carMaintenance', 'carRental'],
  professionalServices: ['law', 'accounting', 'consulting', 'administrativeServices'],
  media: ['mediaProduction', 'adAgencies', 'events'],
  homeServices: ['homeMaintenance', 'cleaning', 'smallWorks'],
  conglomerates: ['holdings', 'investmentGroups', 'financialInstitutions'],
  government: ['ministries', 'nationalCompanies', 'nonProfits'],
  individuals: ['freelancer', 'soloActivity', 'smallProjects'],
  other: [OTHER_ACTIVITY],
}

export const sectorOf = (activity: string) =>
  Object.entries(SECTORS).find(([, activities]) => activities.includes(activity))?.[0] ?? null

export const BUSINESS_DOCUMENTS: readonly CompanyDocumentType[] = ['commercialRegister', 'taxCertificate']

export const IDENTITY_DOCUMENTS: readonly CompanyDocumentType[] = ['identityFront', 'identityBack', 'passport']
