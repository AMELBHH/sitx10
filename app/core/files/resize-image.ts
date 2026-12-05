const MAX_WIDTH = 1600
const QUALITY = 0.85

export const resizeImage = async (file: File, maxWidth = MAX_WIDTH): Promise<File> => {
  if (!file.type.startsWith('image/') || typeof createImageBitmap !== 'function') {
    return file
  }
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (bitmap === null || bitmap.width <= maxWidth) {
    bitmap?.close()
    return file
  }
  const height = Math.round((bitmap.height * maxWidth) / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = maxWidth
  canvas.height = height
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, maxWidth, height)
  bitmap.close()
  const type = file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg'
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY))
  return blob ? new File([blob], file.name, { type }) : file
}
