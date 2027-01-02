import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { useRequestState } from '~/core/store/run'
import type { Result } from '~/core/utils/result'
import type { User } from '~/features/auth/types/auth.types'
import { hasSaved, withoutImage } from '~/features/company/company.access'
import { IDENTITY_DOCUMENTS } from '~/features/company/company.catalog'
import { createCompanyService } from '~/features/company/services/company.service'
import { COMPANY_STEPS } from '~/features/company/types/company.types'
import type {
  BusinessType,
  CompanyAction,
  CompanyConsents,
  CompanyDocument,
  CompanyDocumentType,
  CompanyProfile,
  CompanySection,
  CompanyStep,
  MarketingPage,
} from '~/features/company/types/company.types'
import { createAddCompanyFinancialAccountUseCase } from '~/features/company/usecases/add-company-financial-account.usecase'
import { cleanCompanySection } from '~/features/company/usecases/clean-company-section'
import { createReadCompanyFinancialDocumentUseCase } from '~/features/company/usecases/read-company-financial-document.usecase'
import { createReadMarketingScreenshotUseCase } from '~/features/company/usecases/read-marketing-screenshot.usecase'
import { createSaveBusinessTypeUseCase } from '~/features/company/usecases/save-business-type.usecase'
import { createSaveCompanySectionUseCase } from '~/features/company/usecases/save-company-section.usecase'
import { createSubmitCompanyUseCase } from '~/features/company/usecases/submit-company.usecase'
import { createUploadCompanyDocumentUseCase } from '~/features/company/usecases/upload-company-document.usecase'
import { createUploadCompanyPhotoUseCase } from '~/features/company/usecases/upload-company-photo.usecase'
import { NATIONAL_ID_LENGTH } from '~/features/influencer-registration/registration.catalog'

const replaces = (added: CompanyDocument, old: CompanyDocument) => {
  if (added.type === 'license' || added.type === 'other') {
    return false
  }
  if (IDENTITY_DOCUMENTS.includes(added.type) && IDENTITY_DOCUMENTS.includes(old.type)) {
    return added.type === 'passport' || old.type === 'passport' || old.type === added.type
  }
  return old.type === added.type && old.financialAccountId === added.financialAccountId
}

export const useCompanyStore = defineStore('company', () => {
  const service = createCompanyService(useApi())
  const saveBusinessType = createSaveBusinessTypeUseCase(service)
  const saveCompanySection = createSaveCompanySectionUseCase(service)
  const uploadCompanyPhoto = createUploadCompanyPhotoUseCase(service)
  const uploadCompanyDocument = createUploadCompanyDocumentUseCase(service)
  const addCompanyFinancial = createAddCompanyFinancialAccountUseCase(service)
  const readCompanyFinancial = createReadCompanyFinancialDocumentUseCase(service)
  const readMarketing = createReadMarketingScreenshotUseCase(service)
  const submitCompany = createSubmitCompanyUseCase(service)

  const request = useRequestState<CompanyAction>()
  const { action, status, failure, isLoading, didSucceed, run } = request

  const target = ref<unknown>(null)
  const loaded = ref(false)
  const profile = shallowRef<CompanyProfile | null>(null)
  const account = shallowRef<User | null>(null)
  const documents = shallowRef<readonly CompanyDocument[]>([])
  const financialAccounts = shallowRef<readonly FinancialAccount[]>([])
  const readAccount = shallowRef<FinancialAccount | null>(null)
  const readPage = shallowRef<MarketingPage | null>(null)
  const step = ref<CompanyStep>('type')
  const returnToReview = ref(false)

  const businessType = computed<BusinessType | null>(() => profile.value?.businessType ?? null)
  const registered = computed(() => businessType.value === 'registeredBusiness')

  const isLoadingFor = (value: CompanyAction, item?: unknown) =>
    isLoading.value && action.value === value && (item === undefined || target.value === item)
  const didFail = (value: CompanyAction) => action.value === value && status.value === 'failure'
  const canOpen = (value: CompanyStep) => value === 'type' || businessType.value !== null

  const documentOf = (type: CompanyDocumentType, financialAccountId?: number) =>
    documents.value.find(
      (document) => document.type === type && (financialAccountId === undefined || document.financialAccountId === financialAccountId),
    ) ?? null
  const documentsOf = (type: CompanyDocumentType) => documents.value.filter((document) => document.type === type)
  const hasIdCard = computed(() => documentOf('identityFront') !== null)
  const hasIdentity = computed(() => hasIdCard.value || documentOf('passport') !== null)
  const proofOf = (accountId: number) =>
    documents.value.find((document) => document.financialAccountId === accountId && document.type !== 'other') ?? null
  const financialComplete = computed(() => financialAccounts.value.length > 0)

  const resumeStep = (): CompanyStep => {
    const current = profile.value
    if (current === null || current.businessType === null) {
      return 'type'
    }
    const { personal, business, presence, contact } = current
    if (!hasIdentity.value || personal.firstName === '' || personal.nationalId.length !== NATIONAL_ID_LENGTH || personal.role === '') {
      return 'personal'
    }
    const named = current.businessType === 'registeredBusiness' ? business.companyName !== '' : business.accountName !== ''
    if (!named || business.wilaya === '' || business.address === '') {
      return 'business'
    }
    if (presence.activityAreas.length === 0 || current.profileImageUrl === null) {
      return 'presence'
    }
    const contactDone = contact.phone !== ''
      && contact.officialEmail !== ''
      && contact.accountPhoneWhatsapp !== null
      && contact.phoneWhatsapp !== null
    if (!contactDone) {
      return 'contact'
    }
    return financialComplete.value ? 'review' : 'finish'
  }

  const after = (value: CompanyStep): CompanyStep => COMPANY_STEPS[COMPANY_STEPS.indexOf(value) + 1] ?? value
  const nextStep = () => (returnToReview.value ? 'review' : after(step.value))

  const moveTo = (value: CompanyStep) => {
    step.value = value
    if (value === 'review') {
      returnToReview.value = false
    }
  }

  const save = async <T>(value: CompanyAction, send: () => Promise<Result<T>>, onSuccess: (result: T) => void, item: unknown = null) => {
    if (isLoading.value) {
      return
    }
    target.value = item
    await run(value, send, onSuccess)
  }

  const reset = () => {
    request.reset()
    target.value = null
    loaded.value = false
    profile.value = null
    account.value = null
    documents.value = []
    financialAccounts.value = []
    readAccount.value = null
    readPage.value = null
    step.value = 'type'
    returnToReview.value = false
  }

  const load = () =>
    save('load', async () => {
      const result = await service.load()
      if (result.ok && account.value === null) {
        const user = await service.currentUser()
        if (user.ok) {
          account.value = user.value
        }
      }
      return result
    }, (bundle) => {
      loaded.value = true
      profile.value = bundle.profile
      documents.value = bundle.documents
      financialAccounts.value = bundle.financialAccounts
      step.value = resumeStep()
    })

  const loadDetails = () => {
    if (profile.value === null) {
      return Promise.resolve()
    }
    return save('loadDetails', () => service.details(), (details) => {
      documents.value = details.documents
      financialAccounts.value = details.financialAccounts
    })
  }

  const resetRequest = () => {
    action.value = null
    status.value = 'idle'
    failure.value = null
  }

  const goTo = (value: CompanyStep) => {
    if (isLoading.value || !canOpen(value)) {
      return
    }
    step.value = value
    if (value === 'review') {
      returnToReview.value = false
    }
    resetRequest()
  }

  const editFrom = (value: CompanyStep) => {
    if (isLoading.value || !canOpen(value)) {
      return
    }
    step.value = value
    returnToReview.value = value !== 'review'
    resetRequest()
  }

  const back = () => {
    const index = COMPANY_STEPS.indexOf(step.value)
    if (index > 0) {
      goTo(COMPANY_STEPS[index - 1]!)
    }
  }

  const next = () => {
    if (returnToReview.value) {
      goTo('review')
      return
    }
    const following = COMPANY_STEPS[COMPANY_STEPS.indexOf(step.value) + 1]
    if (following) {
      goTo(following)
    }
  }

  const saveType = (type: BusinessType) =>
    save('saveType', () => saveBusinessType({ type, exists: profile.value !== null }), (saved) => {
      profile.value = saved
      step.value = 'personal'
      returnToReview.value = false
    })

  const saveSection = async (section: CompanySection) => {
    const current = profile.value
    const type = businessType.value
    if (current === null || type === null || isLoading.value) {
      return
    }
    const cleaned = cleanCompanySection(type, section)
    if (cleaned.ok && hasSaved(current, cleaned.value)) {
      target.value = null
      action.value = 'saveSection'
      status.value = 'success'
      failure.value = null
      moveTo(nextStep())
      return
    }
    await save('saveSection', () => saveCompanySection({ type, section }), (saved) => {
      profile.value = saved
      moveTo(nextStep())
    })
  }

  const uploadPhoto = (image: File) =>
    save('uploadPhoto', () => uploadCompanyPhoto(image), (saved) => {
      profile.value = saved
    })

  const deletePhoto = async () => {
    const current = profile.value
    if (current === null) {
      return
    }
    await save('deletePhoto', () => service.deletePhoto(), () => {
      profile.value = withoutImage(current)
    })
  }

  const uploadDocument = (
    type: CompanyDocumentType,
    file: File,
    options: { financialAccountId?: number; description?: string; acceptUnreadable?: boolean } = {},
  ) =>
    save(
      'uploadDocument',
      () =>
        uploadCompanyDocument({
          type,
          file,
          financialAccountId: options.financialAccountId ?? null,
          description: options.description ?? '',
          acceptUnreadable: options.acceptUnreadable ?? false,
        }),
      (document) => {
        documents.value = [...documents.value.filter((old) => !replaces(document, old)), document]
      },
      options.financialAccountId ?? type,
    )

  const deleteDocument = (document: CompanyDocument) =>
    save(
      'deleteDocument',
      () => service.deleteDocument(document.id),
      () => {
        documents.value = documents.value.filter((item) => item.id !== document.id)
      },
      document.id,
    )

  const addFinancialAccount = (account: FinancialAccount) =>
    save('addFinancial', () => addCompanyFinancial(account), (added) => {
      financialAccounts.value = [...financialAccounts.value, added]
    })

  const deleteFinancialAccount = (id: number) =>
    save(
      'deleteFinancial',
      () => service.deleteFinancialAccount(id),
      () => {
        financialAccounts.value = financialAccounts.value.filter((account) => account.id !== id)
        documents.value = documents.value.filter((document) => document.financialAccountId !== id)
      },
      id,
    )

  const readFinancialDocument = (file: File) =>
    save('readFinancial', () => readCompanyFinancial(file), (account) => {
      readAccount.value = account
    })

  const readMarketingScreenshot = (file: File, url: string) =>
    save('readMarketing', () => readMarketing({ file, url }), (page) => {
      readPage.value = page
    })

  const submit = (consents: CompanyConsents) =>
    save(
      'submit',
      () => submitCompany({ consents, consentsSaved: profile.value ? hasSaved(profile.value, consents) : false }),
      (saved) => {
        profile.value = saved
      },
    )

  return {
    action,
    status,
    failure,
    target,
    isLoading,
    isLoadingFor,
    didSucceed,
    didFail,
    loaded,
    profile,
    account,
    documents,
    financialAccounts,
    readAccount,
    readPage,
    step,
    returnToReview,
    businessType,
    registered,
    canOpen,
    documentOf,
    documentsOf,
    hasIdCard,
    hasIdentity,
    proofOf,
    financialComplete,
    reset,
    load,
    loadDetails,
    goTo,
    editFrom,
    back,
    next,
    saveType,
    saveSection,
    uploadPhoto,
    deletePhoto,
    uploadDocument,
    deleteDocument,
    addFinancialAccount,
    deleteFinancialAccount,
    readFinancialDocument,
    readMarketingScreenshot,
    submit,
  }
})
