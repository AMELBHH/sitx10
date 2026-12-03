import { serverFailure } from '~/core/errors/failures'
import { checkUpload } from '~/core/registration/registration.cleaning'
import type { ScannedFields } from '~/core/registration/registration.types'
import { SCAN_ERRORS } from '~/core/registration/scan-errors'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err, ok } from '~/core/utils/result'
import { scannableType } from '~/features/freelancer-registration/freelancer.catalog'
import type { FreelancerService } from '~/features/freelancer-registration/services/freelancer.service'
import type { FreelancerDocument, FreelancerUpload } from '~/features/freelancer-registration/types/freelancer.types'
import { deviceReaders } from '~/features/influencer-registration/registration.ocr'
import type { RegistrationReaders } from '~/features/influencer-registration/registration.ocr'

const pick = (preferred: string, fallback: string) => (preferred !== '' ? preferred : fallback)

const withDeviceScan = (document: FreelancerDocument, device: ScannedFields): FreelancerDocument => ({
  ...document,
  scanned: {
    firstName: pick(document.scanned.firstName, device.firstName),
    lastName: pick(document.scanned.lastName, device.lastName),
    idNumber: pick(document.scanned.idNumber, device.idNumber),
    nationalId: pick(document.scanned.nationalId, device.nationalId),
    birthDate: document.scanned.birthDate ?? device.birthDate,
    birthPlace: pick(document.scanned.birthPlace, device.birthPlace),
  },
})

export const createUploadFreelancerDocumentUseCase =
  (service: FreelancerService, readers: Pick<RegistrationReaders, 'document'> = deviceReaders) =>
    async (input: { registrationId: number; upload: FreelancerUpload }) => {
      const { upload } = input
      const failure = checkUpload(upload.file, FILE_RULES.documents)
      if (failure) {
        return err(failure)
      }
      const scannable = scannableType(upload.type)
      const reading = scannable === null ? null : await readers.document(scannable, upload.file)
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
