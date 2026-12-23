import { defineStore } from 'pinia'
import { useApi } from '~/core/api/use-api'
import type { FinancialAccount, SocialPlatform } from '~/core/registration/registration.types'
import { openPhylloConnect } from '~/core/social/phyllo-connect'
import { useRequestState } from '~/core/store/run'
import type { Result } from '~/core/utils/result'
import type { User } from '~/features/auth/types/auth.types'
import {
  hasSaved,
  isContactComplete,
  isPersonalComplete,
  isProfileComplete,
  withoutImage,
} from '~/features/influencer-registration/registration.access'
import { deviceReaders } from '~/features/influencer-registration/registration.ocr'
import { createRegistrationService } from '~/features/influencer-registration/services/registration.service'
import { REGISTRATION_STEPS } from '~/features/influencer-registration/types/registration.types'
import type {
  Audience,
  ConsentInfo,
  DocumentType,
  PortfolioDraft,
  PortfolioItem,
  Registration,
  RegistrationAction,
  RegistrationDocument,
  RegistrationSection,
  RegistrationStep,
  SocialAccount,
  VerificationMeeting,
} from '~/features/influencer-registration/types/registration.types'
import { createAddPortfolioItemUseCase } from '~/features/influencer-registration/usecases/add-portfolio-item.usecase'
import { createAddRegistrationFinancialAccountUseCase } from '~/features/influencer-registration/usecases/add-registration-financial-account.usecase'
import { createAddSocialAccountUseCase } from '~/features/influencer-registration/usecases/add-social-account.usecase'
import { createApplySocialScreenshotUseCase } from '~/features/influencer-registration/usecases/apply-social-screenshot.usecase'
import { cleanRegistrationSection } from '~/features/influencer-registration/usecases/clean-registration-section'
import { createLinkSocialAccountUseCase } from '~/features/influencer-registration/usecases/link-social-account.usecase'
import { createScanAudienceUseCase } from '~/features/influencer-registration/usecases/scan-audience.usecase'
import { createReadRegistrationFinancialDocumentUseCase } from '~/features/influencer-registration/usecases/read-registration-financial-document.usecase'
import { createSaveRegistrationSectionUseCase } from '~/features/influencer-registration/usecases/save-registration-section.usecase'
import { createUpdateSocialAccountUseCase } from '~/features/influencer-registration/usecases/update-social-account.usecase'
import { createUploadRegistrationDocumentUseCase } from '~/features/influencer-registration/usecases/upload-registration-document.usecase'
import { createUploadRegistrationPhotoUseCase } from '~/features/influencer-registration/usecases/upload-registration-photo.usecase'

const stepIndex = (step: RegistrationStep) => REGISTRATION_STEPS.indexOf(step)

const replaceAccount = (accounts: readonly SocialAccount[], updated: SocialAccount) =>
  accounts.map((account) => (account.id === updated.id ? updated : account))

export const useRegistrationStore = defineStore('registration', () => {
  const service = createRegistrationService(useApi())
  const saveRegistrationSection = createSaveRegistrationSectionUseCase(service)
  const uploadRegistrationPhoto = createUploadRegistrationPhotoUseCase(service)
  const addSocial = createAddSocialAccountUseCase(service)
  const linkSocial = createLinkSocialAccountUseCase(service, openPhylloConnect)
  const updateSocial = createUpdateSocialAccountUseCase(service)
  const socialScreenshot = createApplySocialScreenshotUseCase(service)
  const addPortfolio = createAddPortfolioItemUseCase(service)
  const addFinancial = createAddRegistrationFinancialAccountUseCase(service)
  const readFinancial = createReadRegistrationFinancialDocumentUseCase(service)
  const uploadRegistrationDocument = createUploadRegistrationDocumentUseCase(service)
  const scanAudienceFiles = createScanAudienceUseCase(deviceReaders.audienceImage)

  const request = useRequestState<RegistrationAction>()
  const { action, status, failure, isLoading, didSucceed, run } = request

  const target = ref<unknown>(null)
  const loaded = ref(false)
  const registration = shallowRef<Registration | null>(null)
  const account = shallowRef<User | null>(null)
  const socialAccounts = shallowRef<readonly SocialAccount[]>([])
  const linkablePlatforms = shallowRef<readonly SocialPlatform[]>([])
  const portfolio = shallowRef<readonly PortfolioItem[]>([])
  const financialAccounts = shallowRef<readonly FinancialAccount[]>([])
  const documents = shallowRef<readonly RegistrationDocument[]>([])
  const meeting = shallowRef<VerificationMeeting | null>(null)
  const readAccount = shallowRef<FinancialAccount | null>(null)
  const scannedAudience = shallowRef<Audience | null>(null)
  const step = ref<RegistrationStep>('personal')
  const returnToReview = ref(false)

  const hasRegistration = computed(() => registration.value !== null)
  const furthestAllowed = computed<RegistrationStep>(() => (hasRegistration.value ? 'review' : 'personal'))

  const isLoadingFor = (value: RegistrationAction, item?: unknown) =>
    isLoading.value && action.value === value && (item === undefined || target.value === item)
  const didFail = (value: RegistrationAction) => action.value === value && status.value === 'failure'

  const documentOf = (type: DocumentType, financialAccountId: number | null = null) =>
    documents.value.find((document) => document.type === type && document.financialAccountId === financialAccountId) ?? null
  const hasIdCard = computed(() => documentOf('identityFront') !== null)
  const hasIdentity = computed(() => hasIdCard.value || documentOf('passport') !== null)
  const financialComplete = computed(() => financialAccounts.value.length > 0)
  const proofOf = (accountId: number) =>
    documents.value.find(
      (document) =>
        document.financialAccountId === accountId && (document.type === 'financialProof' || document.type === 'ccpCheque'),
    ) ?? null

  const resumeStep = (): RegistrationStep => {
    const current = registration.value
    if (current === null || !isPersonalComplete(current.personal) || !hasIdentity.value) {
      return 'personal'
    }
    if (!isProfileComplete(current.profile) || current.profileImageUrl === null) {
      return 'profile'
    }
    if (!isContactComplete(current.contact)) {
      return 'contact'
    }
    if (socialAccounts.value.length === 0) {
      return 'accounts'
    }
    return financialComplete.value ? 'review' : 'financial'
  }

  const after = (value: RegistrationStep): RegistrationStep => REGISTRATION_STEPS[stepIndex(value) + 1] ?? value
  const nextStep = () => (returnToReview.value ? 'review' : after(step.value))

  const moveTo = (value: RegistrationStep) => {
    step.value = value
    if (value === 'review') {
      returnToReview.value = false
    }
  }

  const save = async <T>(value: RegistrationAction, send: () => Promise<Result<T>>, onSuccess: (result: T) => void, item: unknown = null) => {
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
    socialAccounts.value = []
    linkablePlatforms.value = []
    portfolio.value = []
    financialAccounts.value = []
    documents.value = []
    meeting.value = null
    readAccount.value = null
    scannedAudience.value = null
    step.value = 'personal'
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
        socialAccounts.value = bundle.socialAccounts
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
      socialAccounts.value = details.socialAccounts
      financialAccounts.value = details.financialAccounts
      documents.value = details.documents
    })
  }

  const goTo = (value: RegistrationStep) => {
    if (isLoading.value || stepIndex(value) > stepIndex(furthestAllowed.value)) {
      return
    }
    step.value = value
    if (value === 'review') {
      returnToReview.value = false
    }
    resetRequest()
  }

  const editFrom = (value: RegistrationStep) => {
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
    const following = REGISTRATION_STEPS[stepIndex(step.value) + 1]
    if (following) {
      goTo(following)
    }
  }

  const back = () => {
    const previous = REGISTRATION_STEPS[stepIndex(step.value) - 1]
    if (previous) {
      goTo(previous)
    }
  }

  const saveSection = async (section: RegistrationSection, advance = true) => {
    const current = registration.value
    if (isLoading.value) {
      return
    }
    if (current !== null) {
      const cleaned = cleanRegistrationSection(section)
      if (cleaned.ok && hasSaved(current, cleaned.value)) {
        target.value = null
        action.value = 'saveSection'
        status.value = 'success'
        failure.value = null
        moveTo(advance ? nextStep() : step.value)
        return
      }
    }
    await save('saveSection', () => saveRegistrationSection({ id: current?.id ?? null, section }), (saved) => {
      registration.value = saved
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
          const saved = await saveRegistrationSection({ id: current.id, section: consents })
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

  const uploadPhoto = async (image: File) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save('uploadPhoto', () => uploadRegistrationPhoto({ id, image }), (saved) => {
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

  const addSocialAccount = async (url: string) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save('addSocial', () => addSocial({ registrationId: id, url }), (added) => {
      socialAccounts.value = [...socialAccounts.value, added]
    })
  }

  const loadLinking = async () => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    const result = await service.linkingOptions(id)
    linkablePlatforms.value = result.ok && result.value.enabled ? result.value.platforms : []
  }

  const linkSocialAccount = async (platform: SocialPlatform, locale: string) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save(
      'linkSocial',
      () => linkSocial({ registrationId: id, platform, locale }),
      (linked) => {
        if (linked !== null) {
          socialAccounts.value = socialAccounts.value.some((item) => item.id === linked.id)
            ? replaceAccount(socialAccounts.value, linked)
            : [...socialAccounts.value, linked]
        }
      },
      platform,
    )
  }

  const updateSocialAccount = (id: number, accountName: string, followers: number) =>
    save(
      'updateSocial',
      () => updateSocial({ id, accountName, followers }),
      (updated) => {
        socialAccounts.value = replaceAccount(socialAccounts.value, updated)
      },
      id,
    )

  const refreshSocialAccount = (id: number) =>
    save(
      'refreshSocial',
      () => service.refreshSocialAccount(id),
      (updated) => {
        socialAccounts.value = replaceAccount(socialAccounts.value, updated)
      },
      id,
    )

  const applySocialScreenshot = (id: number, file: File) =>
    save(
      'socialScreenshot',
      () => socialScreenshot({ id, file }),
      (updated) => {
        socialAccounts.value = replaceAccount(socialAccounts.value, updated)
      },
      id,
    )

  const deleteSocialAccount = (id: number) =>
    save(
      'deleteSocial',
      () => service.deleteSocialAccount(id),
      () => {
        socialAccounts.value = socialAccounts.value.filter((item) => item.id !== id)
      },
      id,
    )

  const addPortfolioItem = async (item: PortfolioDraft, file: File | null) => {
    const id = registration.value?.id
    if (id === undefined) {
      return
    }
    await save('addPortfolio', () => addPortfolio({ registrationId: id, item, file }), (added) => {
      portfolio.value = [...portfolio.value, added]
    })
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

  const ensureRegistration = async (value: RegistrationAction, item: unknown) => {
    if (isLoading.value) {
      return null
    }
    target.value = item
    action.value = value
    status.value = 'loading'
    failure.value = null
    const result = await service.create(null)
    if (result.ok) {
      registration.value = result.value
      status.value = 'idle'
      return result.value.id
    }
    failure.value = result.failure
    status.value = 'failure'
    return null
  }

  const uploadDocument = async (
    type: DocumentType,
    file: File,
    options: { financialAccountId?: number; acceptUnreadable?: boolean } = {},
  ) => {
    const financialAccountId = options.financialAccountId ?? null
    const item = financialAccountId ?? type
    const id = registration.value?.id ?? (await ensureRegistration('uploadDocument', item))
    if (id === null) {
      return
    }
    await save(
      'uploadDocument',
      () =>
        uploadRegistrationDocument({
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

  const deleteDocument = (document: RegistrationDocument) =>
    save(
      'deleteDocument',
      () => service.deleteDocument(document.id),
      () => {
        documents.value = documents.value.filter((item) => item.id !== document.id)
      },
      document.financialAccountId ?? document.type,
    )

  const scanAudience = async (files: readonly File[]) => {
    if (registration.value === null || files.length === 0) {
      return
    }
    await save('scanAudience', () => scanAudienceFiles(files), (audience) => {
      scannedAudience.value = audience
    })
  }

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
    registration,
    account,
    socialAccounts,
    linkablePlatforms,
    portfolio,
    financialAccounts,
    documents,
    meeting,
    readAccount,
    scannedAudience,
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
    addSocialAccount,
    loadLinking,
    linkSocialAccount,
    updateSocialAccount,
    refreshSocialAccount,
    applySocialScreenshot,
    deleteSocialAccount,
    addPortfolioItem,
    deletePortfolioItem,
    addFinancialAccount,
    readFinancialDocument,
    deleteFinancialAccount,
    uploadDocument,
    deleteDocument,
    scanAudience,
  }
})
