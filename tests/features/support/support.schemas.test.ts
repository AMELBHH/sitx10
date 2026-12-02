import { describe, expect, it } from 'vitest'
import { announcementsSchema, inquirySchema } from '~/features/support/services/support.schemas'

describe('support schemas', () => {
  it('reads a paginated announcement list', () => {
    const items = announcementsSchema.parse({
      count: 1,
      results: [{ id: 3, title: 'تحديث', body: 'ميزة جديدة', audience: 'all', publishedAt: '2026-11-22T10:00:00Z' }],
    })
    expect(items).toHaveLength(1)
    expect(items[0]?.title).toBe('تحديث')
    expect(items[0]?.publishedAt).toBeInstanceOf(Date)
  })

  it('reads an inquiry thread and falls back on unknown values', () => {
    const inquiry = inquirySchema.parse({
      id: 7,
      category: 'somethingNew',
      subject: 'الوصل',
      status: 'answered',
      lastMessageAt: '2026-11-22T10:00:00Z',
      messages: [
        { id: 1, body: 'سؤال', fromStaff: false, createdAt: '2026-11-22T09:00:00Z' },
        { id: 2, body: 'رد', fromStaff: true, createdAt: '2026-11-22T10:00:00Z' },
      ],
    })
    expect(inquiry.category).toBe('other')
    expect(inquiry.status).toBe('answered')
    expect(inquiry.messages.map((message) => message.fromStaff)).toEqual([false, true])
  })

  it('treats a missing message list as empty', () => {
    expect(inquirySchema.parse({ id: 1, subject: 'x', status: 'open' }).messages).toEqual([])
  })
})
