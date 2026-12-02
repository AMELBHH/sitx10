import { fromApi } from '~/core/enums/from-api'

export const VERIFICATION_STATUSES = [
  'draft',
  'submitted',
  'underReview',
  'meetingRequired',
  'meetingScheduled',
  'awaitingPayment',
  'verified',
  'needsChanges',
  'rejected',
  'unknown',
] as const
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number]

const WAITING: readonly VerificationStatus[] = [
  'submitted',
  'underReview',
  'meetingRequired',
  'meetingScheduled',
  'awaitingPayment',
]
const TERMINAL: readonly VerificationStatus[] = ['verified', 'rejected']

export const verificationStatusFromApi = (value: unknown): VerificationStatus =>
  fromApi(VERIFICATION_STATUSES, value, 'unknown')

export const isVerificationWaiting = (status: VerificationStatus) => WAITING.includes(status)

export const isVerificationTerminal = (status: VerificationStatus) => TERMINAL.includes(status)
