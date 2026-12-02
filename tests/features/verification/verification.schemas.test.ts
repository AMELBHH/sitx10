import { describe, expect, it } from 'vitest'
import { noticesSchema, paymentsSchema } from '~/features/verification/services/verification.schemas'
import { feeFor, pendingPayment } from '~/features/verification/types/verification.types'

const settings = {
  influencerFee: '3000.00',
  companyFee: '8000.00',
  currency: 'DZD',
  accountHolder: '',
  ccpNumber: '',
  ccpKey: '',
  rip: '',
  instructions: '',
}

describe('verification schemas', () => {
  it('reads notices with and without a meeting', () => {
    const notices = noticesSchema.parse([
      {
        id: 1,
        context: 'influencerRegistration',
        contextId: 7,
        kind: 'meeting',
        text: 'حضّر وثائقك',
        meeting: { id: 3, scheduledAt: '2026-11-12T12:20:00Z', status: 'scheduled' },
        field: null,
      },
      { id: 2, context: 'companyProfile', contextId: 9, kind: 'dataConfirmed', text: 'x', field: null },
      { id: 3, context: 'companyProfile', contextId: 9, kind: 'somethingNew', text: 'y' },
    ])
    expect(notices[0]?.meetingAt?.toISOString()).toBe('2026-11-12T12:20:00.000Z')
    expect(notices[0]?.meetingId).toBe(3)
    expect(notices[0]?.callLive).toBe(false)
    expect(notices[1]?.meetingAt).toBeNull()
    expect(notices[1]?.meetingId).toBeNull()
    expect(notices[2]?.kind).toBe('unknown')
  })

  it('reads a paginated payment list and finds the pending one', () => {
    const payments = paymentsSchema.parse({
      count: 2,
      next: null,
      results: [
        { id: 2, context: 'companyProfile', contextId: 9, amount: '8000.00', currency: 'DZD', status: 'submitted', rejectReason: '' },
        { id: 1, context: 'companyProfile', contextId: 9, amount: '8000.00', currency: 'DZD', status: 'rejected', rejectReason: 'غير واضح' },
      ],
    })
    expect(pendingPayment({ notices: [], payments, unlocks: [] })?.id).toBe(2)
    expect(pendingPayment({ notices: [], payments: payments.slice(1), unlocks: [] })).toBeNull()
  })

  it('picks the fee of the account type', () => {
    expect(feeFor(settings, 'companyProfile')).toBe('8000.00')
    expect(feeFor(settings, 'influencerRegistration')).toBe('3000.00')
  })
})
