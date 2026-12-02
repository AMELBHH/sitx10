export type IdentityReading = {
  readonly firstName: string
  readonly lastName: string
  readonly idNumber: string
  readonly nationalId: string
  readonly birthDate: Date | null
  readonly birthPlace: string
}

export type BankAccountReading = {
  readonly rib: string
  readonly bankCode: string
  readonly accountNumber: string
  readonly accountKey: string
  readonly owner: string
}

export type DocumentReading<T> = {
  readonly value: T
  readonly text: string
  readonly recognized: boolean
}

export const identityReading = (fields: Partial<IdentityReading> = {}): IdentityReading => ({
  firstName: '',
  lastName: '',
  idNumber: '',
  nationalId: '',
  birthDate: null,
  birthPlace: '',
  ...fields,
})

export const hasName = (reading: IdentityReading) => reading.firstName !== '' || reading.lastName !== ''
