const ANGLES = [90, 270, 180] as const
const MAX_SIDE = 2000

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))

export const uprightCandidates = async (image: Blob): Promise<Blob[]> => {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(image)
  }
  catch {
    return []
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const candidates: Blob[] = []
  for (const angle of ANGLES) {
    const sideways = angle !== 180
    const canvas = document.createElement('canvas')
    canvas.width = sideways ? height : width
    canvas.height = sideways ? width : height
    const context = canvas.getContext('2d')
    if (!context) {
      continue
    }
    context.translate(canvas.width / 2, canvas.height / 2)
    context.rotate((angle * Math.PI) / 180)
    context.drawImage(bitmap, -width / 2, -height / 2, width, height)
    const blob = await toBlob(canvas)
    if (blob) {
      candidates.push(blob)
    }
  }
  bitmap.close()
  return candidates
}
