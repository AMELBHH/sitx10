import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import { useRequestState } from '~/core/store/run'
import { createSupportService } from '~/features/support/services/support.service'
import type { Announcement, Inquiry, InquiryDraft, SupportAction } from '~/features/support/types/support.types'

const DISMISSED_KEY = 'x10_dismissed_announcements'

const readDismissed = (): number[] => {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((value): value is number => typeof value === 'number') : []
  } catch {
    return []
  }
}

const writeDismissed = (ids: number[]) => {
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(ids.slice(-100)))
  } catch {
    return
  }
}

export const useSupportStore = defineStore('support', () => {
  const service = createSupportService(useApi())
  const request = useRequestState<SupportAction>()
  const { run } = request

  const announcements = shallowRef<Announcement[]>([])
  const dismissed = ref<number[]>([])
  const inquiries = shallowRef<Inquiry[]>([])
  const inquiry = shallowRef<Inquiry | null>(null)

  const visibleAnnouncements = computed(() => announcements.value.filter((item) => !dismissed.value.includes(item.id)))

  const loadAnnouncements = async () => {
    dismissed.value = readDismissed()
    const result = await service.listAnnouncements()
    if (result.ok) {
      announcements.value = result.value
    }
  }

  const dismissAnnouncement = (id: number) => {
    dismissed.value = [...dismissed.value, id]
    writeDismissed(dismissed.value)
  }

  const loadInquiries = () =>
    run('loadInquiries', service.listInquiries, (value) => {
      inquiries.value = value
    })

  const loadInquiry = (id: number) => {
    if (inquiry.value?.id !== id) {
      inquiry.value = null
    }
    return run('loadInquiry', () => service.getInquiry(id), (value) => {
      inquiry.value = value
    })
  }

  const openInquiry = (draft: InquiryDraft) =>
    run(
      'openInquiry',
      () => service.openInquiry({ ...draft, subject: draft.subject.trim(), message: draft.message.trim() }),
      (value) => {
        inquiry.value = value
      },
    )

  const sendMessage = (id: number, message: string) =>
    run('sendMessage', () => service.sendMessage(id, message.trim()), (value) => {
      inquiry.value = value
    })

  return {
    ...request,
    announcements,
    visibleAnnouncements,
    inquiries,
    inquiry,
    loadAnnouncements,
    dismissAnnouncement,
    loadInquiries,
    loadInquiry,
    openInquiry,
    sendMessage,
  }
})
