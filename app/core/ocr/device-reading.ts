import { extensionOf } from '~/core/documents/read-document-content'

const READABLE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']

export const tryDeviceRead = async <T>(file: File, read: (image: Blob) => Promise<T>): Promise<T | null> => {
  if (!READABLE_EXTENSIONS.includes(extensionOf(file.name))) {
    return null
  }
  try {
    return await read(file)
  }
  catch (error) {
    if (import.meta.dev) {
      console.error('on-device OCR failed', error)
    }
    return null
  }
}
