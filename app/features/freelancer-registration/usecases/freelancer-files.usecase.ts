import { INSTITUTION_BY_BANK_CODE, FINANCIAL_INSTITUTIONS, newFinancialAccount } from '~/core/registration/registration.catalog'
import { checkUpload, cleanAccountNumber, invalid } from '~/core/registration/registration.cleaning'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { serverFailure } from '~/core/errors/failures'
import { SCAN_ERRORS } from '~/core/registration/scan-errors'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err, ok } from '~/core/utils/result'
import { PORTFOLIO_RULES } from '~/features/freelancer-registration/freelancer.catalog'
import type { FreelancerService } from '~/features/freelancer-registration/services/freelancer.service'
import { deviceReaders } from '~/features/influencer-registration/registration.ocr'

const ACCOUNT_NUMBER = /^[A-Z0-9]{4,40}$/
const INSTITUTIONS: readonly string[] = FINANCIAL_INSTITUTIONS
const URL_PATTERN = /^https?:\/\/\S+\.\S+/i

export const createUploadFreelancerPhotoUseCase =
  (service: FreelancerService) => async (input: { id: number; image: File }) => {
    const failure = checkUpload(input.image, FILE_RULES.images)
    return failure ? err(failure) : service.uploadPhoto(input.id, input.image)
  }

export const createAddFreelancerPortfolioUseCase =
  (service: FreelancerService) => async (input: { registrationId: number; link: string; file: File | null }) => {
    if (input.file !== null) {
      const failure = checkUpload(input.file, PORTFOLIO_RULES)
      return failure ? err(failure) : service.addPortfolioItem(input.registrationId, '', input.file)
    }
    const link = input.link.trim()
    return URL_PATTERN.test(link) ? service.addPortfolioItem(input.registrationId, link, null) : err(invalid('link', 'invalid'))
  }

export const createAddFreelancerFinancialAccountUseCase =
  (service: FreelancerService) => async (input: { registrationId: number; account: FinancialAccount }) => {
    const number = cleanAccountNumber(input.account.accountNumber)
    const key = input.account.accountKey.replace(/\D/g, '')
    const institution = input.account.institutionName.trim()
    if (!ACCOUNT_NUMBER.test(number)) {
      return err(invalid('accountNumber', 'invalid'))
    }
    if (key !== '' && key.length !== 2) {
      return err(invalid('accountKey', 'invalid'))
    }
    if (!INSTITUTIONS.includes(institution)) {
      return err(invalid('institutionName', 'required'))
    }
    return service.addFinancialAccount(input.registrationId, { ...newFinancialAccount(number, institution), accountKey: key })
  }

export const createReadFreelancerFinancialDocumentUseCase =
  (service: FreelancerService) => async (input: { id: number; file: File }) => {
    const failure = checkUpload(input.file, FILE_RULES.documents)
    if (failure) {
      return err(failure)
    }
    const reading = await deviceReaders.cheque(input.file)
    if (reading === null) {
      return service.readFinancialDocument(input.id, input.file)
    }
    if (!reading.recognized) {
      return err(serverFailure({ code: SCAN_ERRORS.documentUnrecognized }))
    }
    const { rib, accountNumber, bankCode } = reading.value
    return ok(newFinancialAccount(rib !== '' ? rib : accountNumber, INSTITUTION_BY_BANK_CODE[bankCode] ?? ''))
  }
