import { newFinancialAccount, FINANCIAL_INSTITUTIONS } from '~/core/registration/registration.catalog'
import { cleanAccountNumber, invalid } from '~/core/registration/registration.cleaning'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { err } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'

const ACCOUNT_NUMBER = /^[A-Z0-9]{4,40}$/

export const createAddCompanyFinancialAccountUseCase = (service: CompanyService) => async (account: FinancialAccount) => {
  const number = cleanAccountNumber(account.accountNumber)
  const institution = account.institutionName.trim()
  if (!ACCOUNT_NUMBER.test(number)) {
    return err(invalid('accountNumber', 'invalid'))
  }
  if (!(FINANCIAL_INSTITUTIONS as readonly string[]).includes(institution)) {
    return err(invalid('institutionName', 'required'))
  }
  return service.addFinancialAccount(newFinancialAccount(number, institution))
}
