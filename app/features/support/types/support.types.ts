export const INQUIRY_CATEGORIES = ['verification', 'payment', 'account', 'technical', 'suggestion', 'other'] as const
export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number]

export const INQUIRY_STATUSES = ['open', 'answered', 'closed'] as const
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number] | 'unknown'

export type SupportAction = 'loadAnnouncements' | 'loadInquiries' | 'loadInquiry' | 'openInquiry' | 'sendMessage'

export const LEGAL_KINDS = ['terms', 'privacy'] as const
export type LegalKind = (typeof LEGAL_KINDS)[number] | 'unknown'

export interface LegalDocument {
  id: number
  kind: LegalKind
  version: number
  title: string
  body: string
  publishedAt: Date | null
}

export interface Announcement {
  id: number
  title: string
  body: string
  publishedAt: Date | null
}

export interface InquiryMessage {
  id: number
  body: string
  fromStaff: boolean
  createdAt: Date | null
}

export interface Inquiry {
  id: number
  category: InquiryCategory | 'other'
  subject: string
  status: InquiryStatus
  lastMessageAt: Date | null
  messages: InquiryMessage[]
}

export interface InquiryDraft {
  category: InquiryCategory
  subject: string
  message: string
}
