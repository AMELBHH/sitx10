import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import { useRequestState } from '~/core/store/run'
import { createSupportService } from '~/features/support/services/support.service'
import type { LegalDocument } from '~/features/support/types/support.types'

type LegalAction = 'loadDocuments' | 'accept'

const RECHECK_AFTER_MS = 5 * 60_000

export const useLegalStore = defineStore('legal', () => {
  const service = createSupportService(useApi())
  const request = useRequestState<LegalAction>()
  const { run } = request

  const documents = shallowRef<LegalDocument[]>([])
  const pending = shallowRef<LegalDocument[]>([])
  let checkedAt = 0
  let checking = false

  const checkPending = async (force = false) => {
    if (checking || (!force && Date.now() - checkedAt < RECHECK_AFTER_MS)) {
      return
    }
    checking = true
    const result = await service.pendingLegalDocuments()
    checking = false
    if (result.ok) {
      pending.value = result.value
      checkedAt = Date.now()
    }
  }

  const accept = () =>
    run(
      'accept',
      () => service.acceptLegalDocuments(pending.value.map((document) => document.id)),
      (value) => {
        pending.value = value
        checkedAt = Date.now()
      },
    )

  const loadDocuments = () =>
    run('loadDocuments', service.listLegalDocuments, (value) => {
      documents.value = value
    })

  const forget = () => {
    pending.value = []
    checkedAt = 0
  }

  return { ...request, documents, pending, checkPending, accept, loadDocuments, forget }
})
