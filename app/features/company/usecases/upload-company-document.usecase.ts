import { serverFailure } from '~/core/errors/failures'
import { checkUpload, oneLine } from '~/core/registration/registration.cleaning'
import type { ScannedFields } from '~/core/registration/registration.types'
import { SCAN_ERRORS } from '~/core/registration/scan-errors'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err, ok } from '~/core/utils/result'
import type { CompanyService } from '~/features/company/services/company.service'
import type { CompanyDocument, CompanyDocumentType, CompanyUpload } from '~/features/company/types/company.types'
import { deviceReaders } from '~/features/influencer-registration/registration.ocr'
import type { RegistrationReaders } from '~/features/influencer-registration/registration.ocr'
import type { DocumentType } from '~/features/influencer-registration/types/registration.types'

const DEVICE_READ: Partial<Record<CompanyDocumentType, DocumentType>> = {
  identityFront: 'identityFront',
  identityBack: 'identityBack',
  passport: 'passport',
}

const pick = (preferred: string, fallback: string) => (preferred !== '' ? preferred : fallback)

const withDeviceScan = (document: CompanyDocument, device: ScannedFields): CompanyDocument => ({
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

export const createUploadCompanyDocumentUseCase =
  (service: CompanyService, readers: Pick<RegistrationReaders, 'document'> = deviceReaders) =>
    async (upload: CompanyUpload) => {
      const failure = checkUpload(upload.file, FILE_RULES.documents)
      if (failure) {
        return err(failure)
      }
      const readable = DEVICE_READ[upload.type]
      const reading = readable === undefined ? null : await readers.document(readable, upload.file)
      if (reading !== null && !reading.recognized && !upload.acceptUnreadable) {
        return err(serverFailure({ code: SCAN_ERRORS.documentUnrecognized }))
      }
      const result = await service.uploadDocument(
        {
          ...upload,
          description: oneLine(upload.description),
          acceptUnreadable: upload.acceptUnreadable || (reading?.recognized ?? false),
        },
        reading?.text ?? '',
      )
      const scanned = reading?.scanned ?? null
      return result.ok && scanned !== null ? ok(withDeviceScan(result.value, scanned)) : result
    }
