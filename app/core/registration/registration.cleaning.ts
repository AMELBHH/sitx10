import type { Failure } from '~/core/errors/failures'
import { validationFailure } from '~/core/errors/failures'
import { checkFile } from '~/core/utils/file-rules'
import type { FileRules } from '~/core/utils/file-rules'

export const invalid = (field: string, error: string) => validationFailure({ [field]: error })

export const checkUpload = (file: { readonly name: string; readonly size: number }, rules: FileRules): Failure | null => {
  const check = checkFile(rules, file)
  return check === 'ok' ? null : invalid('file', check)
}

export const cleanPhone = (value: string) => value.trim().replace(/[\s\-().]/g, '')

export const oneLine = (value: string) => value.trim().replace(/\s+/g, ' ')

export const cleanIdentifier = (value: string) => value.replace(/[\s\-.]/g, '').toUpperCase()

export const cleanAccountNumber = (value: string) => value.replace(/[\s\-.]/g, '').toUpperCase()
