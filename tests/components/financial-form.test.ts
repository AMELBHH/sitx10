import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppFinancialAccountForm from '~/components/registration/AppFinancialAccountForm.vue'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import type { Failure } from '~/core/errors/failures'
import type { FinancialAccount } from '~/core/registration/registration.types'
import type { RequestStatus } from '~/core/store/run'

const fakeSource = () => {
  const calls: unknown[][] = []
  const source = reactive({
    action: null as string | null,
    status: 'idle' as RequestStatus,
    failure: null as Failure | null,
    readAccount: null as FinancialAccount | null,
    financialAccounts: [] as FinancialAccount[],
    isLoadingFor: () => false,
    readFinancialDocument: async (file: File) => {
      calls.push(['read', file.name])
    },
    addFinancialAccount: async (account: FinancialAccount) => {
      calls.push(['add', account.accountNumber, account.institutionName])
      source.action = 'addFinancial'
      source.financialAccounts = [{ ...account, id: 4 }]
      source.status = 'success'
    },
    uploadDocument: async (type: string, file: File, options: Record<string, unknown>) => {
      calls.push(['upload', type, file.name, options])
    },
  })
  return { source, calls }
}

describe('financial account form', () => {
  it('lets the user type the number with symbols and never reads it from the document', async () => {
    const { source, calls } = fakeSource()
    const wrapper = await mountSuspended(AppFinancialAccountForm, { props: { source } })
    const picker = useDocumentPicker()
    const t = wrapper.vm.$t

    wrapper.findComponent({ name: 'VSelect' }).vm.$emit('update:modelValue', 'algeriePoste')
    await wrapper.findAll('button').find((item) => item.text() === t('finAttachDocument'))!.trigger('click')
    picker.finish(new File([new Uint8Array(4)], 'rip.jpg'))
    await flushPromises()
    await wrapper.find('input[autocapitalize="characters"]').setValue('007 99999/0012345678-12')
    expect((wrapper.find('input[autocapitalize="characters"]').element as HTMLInputElement).value).toBe('007 99999/0012345678-12')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(calls.some((call) => call[0] === 'read')).toBe(false)
    expect(calls).toContainEqual(['add', '007 99999/0012345678-12', 'algeriePoste'])
    expect(calls).toContainEqual(['upload', 'financialProof', 'rip.jpg', { financialAccountId: 4, acceptUnreadable: true }])
  })
})
