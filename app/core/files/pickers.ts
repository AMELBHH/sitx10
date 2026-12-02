import { pickFile } from '~/core/files/pick-file'
import { resizeImage } from '~/core/files/resize-image'
import { acceptOf, FILE_RULES } from '~/core/utils/file-rules'

const SCREENSHOT_WIDTH = 2000

export type PhotoSource = 'gallery' | 'camera'

export const pickDocumentFile = () => pickFile({ accept: acceptOf(FILE_RULES.documents) })

export const pickPhoto = async (source: PhotoSource) => {
  const file = await pickFile({ accept: 'image/*', capture: source === 'camera' ? 'environment' : undefined })
  return file ? resizeImage(file) : null
}

export const pickScreenshot = async () => {
  const file = await pickFile({ accept: 'image/*' })
  return file ? resizeImage(file, SCREENSHOT_WIDTH) : null
}
