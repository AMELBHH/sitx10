import type { FreelancerDocumentType } from '~/features/freelancer-registration/types/freelancer.types'
import type { DocumentType } from '~/features/influencer-registration/types/registration.types'

export const MAX_DOMAINS = 2
export const MAX_BRANCHES = 3
export const BIO_MAX_LENGTH = 1000

export const IDENTITY_DOCUMENTS: readonly FreelancerDocumentType[] = ['identityFront', 'passport']
export const PROOF_DOCUMENTS: readonly FreelancerDocumentType[] = ['ccpCheque', 'bankRib', 'financialProof']

const SCANNABLE: readonly string[] = ['identityFront', 'identityBack', 'passport', 'ccpCheque', 'bankRib', 'financialProof']

export const scannableType = (type: FreelancerDocumentType): DocumentType | null =>
  SCANNABLE.includes(type) ? (type as DocumentType) : null

export const PORTFOLIO_RULES = {
  extensions: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov'],
  maxBytes: 50 * 1024 * 1024,
} as const
