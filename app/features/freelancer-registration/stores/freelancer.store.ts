import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { useRequestState } from '~/core/store/run'
import type { Result } from '~/core/utils/result'
import type { User } from '~/features/auth/types/auth.types'
import {
  hasSaved,
  isContactComplete,
  isPersonalComplete,
  isScopeComplete,
  isSpecialtiesComplete,
  withoutImage,
} from '~/features/freelancer-registration/freelancer.access'
import { IDENTITY_DOCUMENTS, PROOF_DOCUMENTS } from '~/features/freelancer-registration/freelancer.catalog'
import { createFreelancerService } from '~/features/freelancer-registration/services/freelancer.service'
import { FREELANCER_STEPS } from '~/features/freelancer-registration/types/freelancer.types'
import type {
  ConsentInfo,
  FreelancerAction,
  FreelancerDocument,
  FreelancerDocumentType,
  FreelancerPortfolioItem,
  FreelancerRegistration,
  FreelancerSection,
  FreelancerStep,
} from '~/features/freelancer-registration/types/freelancer.types'
import type { VerificationMeeting } from '~/features/influencer-registration/types/registration.types'
import {
  createAddFreelancerFinancialAccountUseCase,
  createAddFreelancerPortfolioUseCase,
  createReadFreelancerFinancialDocumentUseCase,
  createUploadFreelancerPhotoUseCase,
} from '~/features/freelancer-registration/usecases/freelancer-files.usecase'
import { cleanFreelancerSection } from '~/features/freelancer-registration/usecases/clean-freelancer-section'
import { createSaveFreelancerSectionUseCase } from '~/features/freelancer-registration/usecases/save-freelancer-section.usecase'
import { createUploadFreelancerDocumentUseCase } from '~/features/freelancer-registration/usecases/upload-freelancer-document.usecase'

const stepIndex = (step: FreelancerStep) => FREELANCER_STEPS.indexOf(step)

export const useFreelancerStore = defineStore('freelancer-registration', () => {
  const service = createFreelancerService(useApi())
  const saveFreelancerSection = createSaveFreelancerSectionUseCase(service)
  const uploadFreelancerPhoto = createUploadFreelancerPhotoUseCase(service)
  const addPortfolio = createAddFreelancerPortfolioUseCase(service)
  const addFinancial = createAddFreelancerFinancialAccountUseCase(service)
  const readFinancial = createReadFreelancerFinancialDocumentUseCase(service)
  const uploadFreelancerDocument = createUploadFreelancerDocumentUseCase(service)

  const request = useRequestState<FreelancerAction>()
  const { action, status, failure, isLoading, didSucceed, run } = request

  const target = ref<unknown>(null)
  const loaded = ref(false)
  const registration = shallowRef<FreelancerRegistration | null>(null)
  const account = shallowRef<User | null>(null)
  const portfolio = shallowRef<readonly FreelancerPortfolioItem[]>([])
  const financialAccounts = shallowRef<readonly FinancialAccount[]>([])
  const documents = shallowRef<readonly FreelancerDocument[]>([])
  const meeting = shallowRef<VerificationMeeting | null>(null)
  const readAccount = shallowRef<FinancialAccount | null>(null)
  const step = ref<FreelancerStep>('type')
  const returnToReview = ref(false)
  const photoWaiting = ref(false)

  const hasRegistration = computed(() => registration.value !== null)
  const furthestAllowed = computed<FreelancerStep>(() => (hasRegistration.value ? 'review' : 'type'))

  const isLoadingFor = (value: FreelancerAction, item?: unknown) =>
    isLoading.value && action.value === value && (item === undefined || target.value === item)
  const didFail = (value: FreelancerAction) => action.value === value && status.value === 'failure'

  const documentOf = (type: FreelancerDocumentType, financialAccountId: number | null = null) =>
    documents.value.find((document) => document.type === type && document.financialAccountId === financialAccountId) ?? null
  const hasIdCard = computed(() => documentOf('identityFront') !== null)
  const hasIdentity = computed(() => IDENTITY_DOCUMENTS.some((type) => documentOf(type) !== null))
  const financialComplete = computed(() => financialAccounts.value.length > 0)
  const proofOf = (accountId: number) =>
    documents.value.find((document) => document.financialAccountId === accountId && PROOF_DOCUMENTS.includes(document.type))
    ?? null

  const resumeStep = (): FreelancerStep => {
    const current = registration.value
    if (current === null || current.type.providerType === null) {
      return 'type'
    }
    const legalReady = current.personal.hasLegalDocument !== true || documentOf('legalDocument') !== null
    if (!isPersonalComplete(current.personal) || !hasIdentity.value || !legalReady || current.profileImageUrl === null) {
      return 'personal'
    }
    if (!isSpecialtiesComplete(current.specialties)) {
      return 'specialties'
    }
    if (current.experience.experienceYears === null) {
      return 'experience'
    }
    if (!isScopeComplete(current.scope)) {
      return 'scope'
    }
    if (!isContactComplete(current.contact)) {
      return 'contact'
    }
    return financialComplete.value ? 'review' : 'financial'
  }

  const after = (value: FreelancerStep): FreelancerStep => FREELANCER_STEPS[stepIndex(value) + 1] ?? value
  const nextStep = () => (returnToReview.value ? 'review' : after(step.value))

  const moveTo = (value: FreelancerStep) => {
    step.value = value
    if (value === 'review') {
      returnToReview.value = false
    }
  }

  const save = async <T>(value: FreelancerAction, send: () => Promise<Result<T>>, onSuccess: (result: T) => void, item: unknown = null) => {
    if (isLoading.value) {
      return
    }
    target.value = item
    await run(value, send, onSuccess)
  }

  const resetRequest = () => {
    action.value = null
    status.value = 'idle'
    failure.value = null
  }

  const reset = () => {
    request.reset()
    target.value = null
    loaded.value = false
    registration.value = null
    account.value = null
    portfolio.value = []
    financialAccounts.value = []
    documents.value = []
    meeting.value = null
    readAccount.value = null
    step.value = 'type'
    returnToReview.value = false
  }

  const load = () =>
    save(
      'load',
      async () => {
        const result = await service.load()
        if (result.ok && account.value === null) {
          const user = await service.currentUser()
          if (user.ok) {
            account.value = user.value
          }
        }
        return result
      },
      (bundle) => {
        loaded.value = true
        registration.value = bundle.registration
        portfolio.value = bundle.portfolio
        financialAccounts.value = bundle.financialAccounts
        documents.value = bundle.documents
        meeting.value = bundle.meeting
        step.value = resumeStep()
      },
    )

  const loadDetails = () => {
    const current = registration.value
    if (current === null) {
      return Promise.resolve()
    }
    return save('loadDetails', () => service.details(current.id), (details) => {
      financialAccounts.value = details.financialAccounts
      documents.value = details.documents
    })
  }

  const goTo = (value: FreelancerStep) => {
    if (isLoading.value || stepIndex(value) > stepIndex(furthestAllowed.value)) {
      return
    }
    moveTo(value)
    resetRequest()
  }

  const editFrom = (value: FreelancerStep) => {
    if (isLoading.value) {
      return
    }
    step.value = value
    returnToReview.value = true
    resetRequest()
  }

  const next = () => {
    if (returnToReview.value) {
      goTo('review')
      return
    }
    const following = FREELANCER_STEPS[stepIndex(step.value) + 1]
    if (following) {
      goTo(following)
    }
  }

  const back = () => {
    const previous = FREELANCER_STEPS[stepIndex(step.value) - 1]
    if (previous) {
      goTo(previous)
    }
  }

  const saveSection = async (section: FreelancerSection, advance = true) => {
    const current = registration.value
    if (isLoading.value) {
      return
    }
    if (current !== null) {
      const cleaned = cleanFreelancerSection(section)
      if (cleaned.ok && hasSaved(current, cleaned.value)) {
        target.value = null
        action.value = 'saveSection'
        status.value = 'success'
        failure.value = null
        moveTo(advance ? nextStep() : step.value)
        return
      }
    }
    await save('saveSection', () => saveFreelancerSection({ id: current?.id ?? null, section }), (saved) => {
      registration.value = saved
      if (section.kind === 'personal' && saved.personal.hasLegalDocument === false) {
        documents.value = documents.value.filter((document) => document.type !== 'legalDocument')
      }
      moveTo(advance ? nextStep() : step.value)
    })
  }

  const submit = async (consents: ConsentInfo) => {
    const current = registration.value
    if (current === null) {
      return
    }
    await save(
      'submit',
      async () => {
        if (!hasSaved(current, consents)) {
          const saved = await saveFreelancerSection({ id: current.id, section: consents })
          if (!saved.ok) {
            return saved
          }
        }
        return service.submit(current.id)
      },
      (saved) => {
        registration.value = saved
      },
    )
  }

  const whenIdle = () =>
    isLoading.value
      ? new Promise<void>((resolve) => {
          const stop = watch(isLoading, (loading) => {
            if (!loading) {
              stop()
              resolve()
            }
          })
        })
      : Promise.resolve()

  const uploadPhoto = async (image: File) => {
    photoWaiting.value = true
    await whenIdle()
    photoWaiting.value = false
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save('uploadPhoto', () => uploadFreelancerPhoto({ id, image }), (saved) => {
      registration.value = saved
    })
  }

  const deletePhoto = async () => {
    const current = registration.value
    if (current === null) {
      return
    }
    await save('deletePhoto', () => service.deletePhoto(current.id), () => {
      registration.value = withoutImage(current)
    })
  }

  const addPortfolioItem = async (link: string, file: File | null) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save(
      'addPortfolio',
      () => addPortfolio({ registrationId: id, link, file }),
      (added) => {
        portfolio.value = [...portfolio.value, added]
      },
      file === null ? 'link' : 'file',
    )
  }

  const deletePortfolioItem = (id: number) =>
    save(
      'deletePortfolio',
      () => service.deletePortfolioItem(id),
      () => {
        portfolio.value = portfolio.value.filter((item) => item.id !== id)
      },
      id,
    )

  const addFinancialAccount = async (value: FinancialAccount) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save('addFinancial', () => addFinancial({ registrationId: id, account: value }), (added) => {
      financialAccounts.value = [...financialAccounts.value, added]
    })
  }

  const readFinancialDocument = async (file: File) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save('readFinancial', () => readFinancial({ id, file }), (read) => {
      readAccount.value = read
    })
  }

  const deleteFinancialAccount = (id: number) =>
    save(
      'deleteFinancial',
      () => service.deleteFinancialAccount(id),
      () => {
        financialAccounts.value = financialAccounts.value.filter((item) => item.id !== id)
        documents.value = documents.value.filter((document) => document.financialAccountId !== id)
      },
      id,
    )

  const uploadDocument = async (
    type: FreelancerDocumentType,
    file: File,
    options: { financialAccountId?: number; acceptUnreadable?: boolean } = {},
  ) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    const financialAccountId = options.financialAccountId ?? null
    const item = financialAccountId ?? type
    await save(
      'uploadDocument',
      () =>
        uploadFreelancerDocument({
          registrationId: id,
          upload: { type, file, financialAccountId, acceptUnreadable: options.acceptUnreadable ?? false },
        }),
      (document) => {
        documents.value = [
          ...documents.value.filter(
            (old) => type === 'other' || old.type !== type || old.financialAccountId !== financialAccountId,
          ),
          document,
        ]
      },
      item,
    )
  }

  const deleteDocument = (document: FreelancerDocument) =>
    save(
      'deleteDocument',
      () => service.deleteDocument(document.id),
      () => {
        documents.value = documents.value.filter((item) => item.id !== document.id)
      },
      document.financialAccountId ?? document.type,
    )

  return {
    action,
    status,
    failure,
    target,
    isLoading,
    isLoadingFor,
    photoWaiting,
    didSucceed,
    didFail,
    loaded,
    registration,
    account,
    portfolio,
    financialAccounts,
    documents,
    meeting,
    readAccount,
    step,
    returnToReview,
    hasRegistration,
    furthestAllowed,
    documentOf,
    hasIdCard,
    hasIdentity,
    financialComplete,
    proofOf,
    reset,
    load,
    loadDetails,
    goTo,
    editFrom,
    next,
    back,
    saveSection,
    submit,
    uploadPhoto,
    deletePhoto,
    addPortfolioItem,
    deletePortfolioItem,
    addFinancialAccount,
    readFinancialDocument,
    deleteFinancialAccount,
    uploadDocument,
    deleteDocument,
  }
})
