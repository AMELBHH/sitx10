import { serverFailure } from '~/core/errors/failures'
import { checkUpload } from '~/core/registration/registration.cleaning'
import { SCAN_ERRORS } from '~/core/registration/scan-errors'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err, ok } from '~/core/utils/result'
import { deviceReaders, withDeviceScan } from '~/features/influencer-registration/registration.ocr'
import type { RegistrationReaders } from '~/features/influencer-registration/registration.ocr'
import type { RegistrationService } from '~/features/influencer-registration/services/registration.service'
import type { RegistrationUpload } from '~/features/influencer-registration/types/registration.types'

export const createUploadRegistrationDocumentUseCase =
  (service: RegistrationService, readers: Pick<RegistrationReaders, 'document'> = deviceReaders) =>
    async (input: { registrationId: number; upload: RegistrationUpload }) => {
      const { upload } = input
      const failure = checkUpload(upload.file, FILE_RULES.documents)
      if (failure) {
        return err(failure)
      }
      const reading = await readers.document(upload.type, upload.file)
      if (reading !== null && !reading.recognized && !upload.acceptUnreadable) {
        return err(serverFailure({ code: SCAN_ERRORS.documentUnrecognized }))
      }
      const result = await service.uploadDocument(
        input.registrationId,
        { ...upload, acceptUnreadable: upload.acceptUnreadable || (reading?.recognized ?? false) },
        reading?.text ?? '',
      )
      const scanned = reading?.scanned ?? null
      return result.ok && scanned !== null ? ok(withDeviceScan(result.value, scanned)) : result
    }
