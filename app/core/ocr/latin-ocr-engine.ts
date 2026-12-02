import { uprightCandidates } from '~/core/ocr/image-rotation'
import { cleanLines } from '~/core/utils/arabic-text'

type Worker = { readonly recognize: (image: Blob) => Promise<{ readonly data: { readonly text: string } }> }

let worker: Promise<Worker> | null = null

const createLatinWorker = async (): Promise<Worker> => {
  const [{ createWorker, OEM }, { default: workerPath }, { default: corePath }] = await Promise.all([
    import('tesseract.js'),
    import('tesseract.js/dist/worker.min.js?url'),
    import('tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url'),
  ])
  const base = useRuntimeConfig().app.baseURL
  return createWorker(['eng', 'fra'], OEM.LSTM_ONLY, {
    workerPath,
    corePath,
    langPath: `${location.origin}${base}ocr/tessdata`,
    workerBlobURL: false,
  })
}

const ensureWorker = () => {
  worker ??= createLatinWorker().catch((error: unknown) => {
    worker = null
    throw error
  })
  return worker
}

const read = async (image: Blob) => {
  const { data } = await (await ensureWorker()).recognize(image)
  return cleanLines(data.text.split('\n'), false)
}

const lengthOf = (lines: readonly string[]) => lines.reduce((sum, line) => sum + line.length, 0)

export const recognizeLatinLines = async (image: Blob, isReadable: (lines: readonly string[]) => boolean) => {
  const first = await read(image)
  if (isReadable(first)) {
    return first
  }
  let best = first
  for (const candidate of await uprightCandidates(image)) {
    const lines = await read(candidate)
    if (isReadable(lines)) {
      return lines
    }
    if (lengthOf(lines) > lengthOf(best)) {
      best = lines
    }
  }
  return best
}
