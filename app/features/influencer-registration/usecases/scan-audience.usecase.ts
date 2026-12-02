import { emptyContent } from '~/core/documents/document-content'
import type { DocumentContent } from '~/core/documents/document-content'
import { readDocumentContent } from '~/core/documents/read-document-content'
import type { ImageLineReader } from '~/core/documents/read-document-content'
import { serverFailure } from '~/core/errors/failures'
import { checkUpload, invalid } from '~/core/registration/registration.cleaning'
import { SCAN_ERRORS } from '~/core/registration/scan-errors'
import { deepEqual } from '~/core/utils/equal'
import { FILE_RULES } from '~/core/utils/file-rules'
import { err, ok } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'
import { parseAudience } from '~/features/influencer-registration/audience/audience-file-parser'
import { emptyAudience } from '~/features/influencer-registration/registration.catalog'
import type { Audience } from '~/features/influencer-registration/types/registration.types'

const readSafely = async (file: File, readImage?: ImageLineReader): Promise<DocumentContent> => {
  try {
    return await readDocumentContent(file, readImage)
  }
  catch (error) {
    if (import.meta.dev) {
      console.error('audience document failed', file.name, error)
    }
    return emptyContent()
  }
}

export const createScanAudienceUseCase =
  (readImage?: ImageLineReader) => async (files: readonly File[]): Promise<Result<Audience>> => {
    if (files.length === 0) {
      return err(invalid('file', 'required'))
    }
    for (const file of files) {
      const failure = checkUpload(file, FILE_RULES.audienceDocuments)
      if (failure) {
        return err(failure)
      }
    }
    const contents = await Promise.all(files.map((file) => readSafely(file, readImage)))
    const audience = parseAudience(contents)
    return deepEqual(audience, emptyAudience()) ? err(serverFailure({ code: SCAN_ERRORS.documentUnrecognized })) : ok(audience)
  }
