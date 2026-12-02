import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import AppSegmented from '~/components/form/AppSegmented.vue'
import { serverFailure } from '~/core/errors/failures'
import { isOcrUnavailable, isUnrecognized } from '~/core/registration/scan-errors'
import { companyDocumentColor, companyDocumentStatus, identityTypesFor } from '~/features/company/company.documents'
import { companyDocumentSchema } from '~/features/company/services/company.schemas'

const t = (key: string, named?: Record<string, unknown>) => (named ? `${key}:${JSON.stringify(named)}` : key)
const document = (json: Record<string, unknown>) => companyDocumentSchema.parse({ id: 1, type: 'identityFront', ...json })

describe('company document status', () => {
  it('describes each state of a document', () => {
    expect(companyDocumentStatus(t, null)).toBe('documentsSubtitle')
    expect(companyDocumentStatus(t, document({ reviewStatus: 'rejected', reviewReason: 'blurry' }))).toBe('docReviewRejected:{"reason":"blurry"}')
    expect(companyDocumentStatus(t, document({ checkStatus: 'needsManualReview' }))).toBe('regNeedsReview')
    expect(companyDocumentStatus(t, document({ checkStatus: 'passed' }))).toBe('regDocChecked · docReviewPending')
    expect(companyDocumentStatus(t, document({ description: 'Licence' }))).toBe('Licence · docReviewPending')
  })

  it('colors missing, rejected and uploaded documents', () => {
    expect(companyDocumentColor(null)).toBeUndefined()
    expect(companyDocumentColor(null, true)).toBe('error')
    expect(companyDocumentColor(document({ reviewStatus: 'rejected' }))).toBe('error')
    expect(companyDocumentColor(document({}))).toBe('success')
    expect(identityTypesFor('passport')).toEqual(['passport'])
  })

  it('recognizes reading errors', () => {
    expect(isUnrecognized(serverFailure({ code: 'document_unrecognized' }))).toBe(true)
    expect(isOcrUnavailable(serverFailure({ code: 'ocr_unavailable' }))).toBe(true)
    expect(isUnrecognized(serverFailure())).toBe(false)
  })
})

describe('AppSegmented', () => {
  it('selects the clicked option', async () => {
    const wrapper = await mountSuspended(AppSegmented, {
      props: {
        'options': [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }],
        'modelValue': 'a',
        'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }),
      },
    })
    await wrapper.findAll('button')[1]!.trigger('click')

    expect(wrapper.props('modelValue')).toBe('b')
    expect(wrapper.findAll('button')[1]!.attributes('aria-checked')).toBe('true')
  })
})
