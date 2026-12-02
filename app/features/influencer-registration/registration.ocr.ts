import { readCheque, readIdentityBack, readIdentityFront, readPassport } from '~/core/ocr/document-reader'
import { tryDeviceRead } from '~/core/ocr/device-reading'
import type { BankAccountReading, DocumentReading, IdentityReading } from '~/core/ocr/ocr-readings'
import { recognizeArabicLines } from '~/core/ocr/arabic-ocr-engine'
import { recognizeLatinLines } from '~/core/ocr/latin-ocr-engine'
import type { ImageLineReader } from '~/core/documents/read-document-content'
import type { ScannedFields } from '~/core/registration/registration.types'
import type { DocumentType, RegistrationDocument } from '~/features/influencer-registration/types/registration.types'

export type DeviceReading = { readonly recognized: boolean; readonly text: string; readonly scanned: ScannedFields | null }

export type RegistrationReaders = {
  readonly document: (type: DocumentType, file: File) => Promise<DeviceReading | null>
  readonly cheque: (file: File) => Promise<DocumentReading<BankAccountReading> | null>
  readonly audienceImage: ImageLineReader
}

const identity = (reading: DocumentReading<IdentityReading>): DeviceReading => ({
  recognized: reading.recognized,
  text: reading.text,
  scanned: {
    firstName: reading.value.firstName,
    lastName: reading.value.lastName,
    idNumber: reading.value.idNumber,
    nationalId: reading.value.nationalId,
    birthDate: reading.value.birthDate,
    birthPlace: reading.value.birthPlace,
  },
})

const bank = (reading: DocumentReading<BankAccountReading>): DeviceReading => ({
  recognized: reading.recognized,
  text: reading.text,
  scanned: null,
})

const IDENTITY_READERS: Partial<Record<DocumentType, (image: Blob) => Promise<DocumentReading<IdentityReading>>>> = {
  identityFront: readIdentityFront,
  identityBack: readIdentityBack,
  passport: readPassport,
}

const BANK_TYPES: readonly DocumentType[] = ['ccpCheque', 'bankRib', 'financialProof']

export const deviceReaders: RegistrationReaders = {
  document: async (type, file) => {
    const identityReader = IDENTITY_READERS[type]
    if (identityReader) {
      const reading = await tryDeviceRead(file, identityReader)
      return reading === null ? null : identity(reading)
    }
    if (BANK_TYPES.includes(type)) {
      const reading = await tryDeviceRead(file, readCheque)
      return reading === null ? null : bank(reading)
    }
    return null
  },
  cheque: (file) => tryDeviceRead(file, readCheque),
  audienceImage: async (file) => ({
    lines: await recognizeLatinLines(file, () => true),
    alternativeLines: await recognizeArabicLines(file),
  }),
}

const pick = (preferred: string, fallback: string) => (preferred !== '' ? preferred : fallback)

export const withDeviceScan = (document: RegistrationDocument, device: ScannedFields): RegistrationDocument => ({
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
