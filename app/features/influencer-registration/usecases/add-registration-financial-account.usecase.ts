import { FINANCIAL_INSTITUTIONS, newFinancialAccount } from '~/core/registration/registration.catalog'
import { cleanAccountNumber, invalid } from '~/core/registration/registration.cleaning'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { err } from '~/core/utils/result'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'

const ACCOUNT_NUMBER = /^[A-Z0-9]{4,40}$/
const INSTITUTIONS: readonly string[] = FINANCIAL_INSTITUTIONS

export const createAddRegistrationFinancialAccountUseCase =
  (service: RegistrationService) => async (input: { registrationId: number; account: FinancialAccount }) => {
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
