import { serverFailure } from '~/core/errors/failures'
import { INSTITUTION_BY_BANK_CODE, newFinancialAccount } from '~/core/registration/registration.catalog'
import { checkUpload } from '~/core/registration/registration.cleaning'
import { SCAN_ERRORS } from '~/core/registration/scan-errors'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err, ok } from '~/core/utils/result'
import { deviceReaders } from '~/features/influencer-registration/registration.ocr'
import type { RegistrationReaders } from '~/features/influencer-registration/registration.ocr'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'

export const createReadRegistrationFinancialDocumentUseCase =
  (service: RegistrationService, readers: Pick<RegistrationReaders, 'cheque'> = deviceReaders) =>
    async (input: { id: number; file: File }) => {
      const failure = checkUpload(input.file, FILE_RULES.documents)
      if (failure) {
        return err(failure)
      }
      const reading = await readers.cheque(input.file)
      if (reading === null) {
        return service.readFinancialDocument(input.id, input.file)
      }
      if (!reading.recognized) {
        return err(serverFailure({ code: SCAN_ERRORS.documentUnrecognized }))
      }
      const { rib, accountNumber, bankCode } = reading.value
      return ok(newFinancialAccount(rib !== '' ? rib : accountNumber, INSTITUTION_BY_BANK_CODE[bankCode] ?? ''))
    }
