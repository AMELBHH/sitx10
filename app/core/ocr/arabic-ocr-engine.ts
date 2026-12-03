import { cleanLines, westernDigits } from '~/core/utils/arabic-text'

type Engine = { readonly predict: (image: Blob) => Promise<readonly { readonly items: readonly { readonly text: string }[] }[]> }

const LAM_ALEF_SWAPS = /([آأإ])ل/g

let engine: Promise<Engine> | null = null

const createEngine = async (): Promise<Engine> => {
  const [{ PaddleOCR }, ort, { default: wasmUrl }] = await Promise.all([
    import('@paddleocr/paddleocr-js'),
    import('onnxruntime-web'),
    import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url'),
  ])
  ort.env.wasm.wasmPaths = { wasm: wasmUrl }
  const base = useRuntimeConfig().app.baseURL
  return PaddleOCR.create({
    textDetectionModelName: 'x10_arabic_det',
    textDetectionModelAsset: { url: `${base}ocr/arabic_det.tar` },
    textRecognitionModelName: 'x10_arabic_rec',
    textRecognitionModelAsset: { url: `${base}ocr/arabic_rec.tar` },
    ortOptions: { backend: 'wasm', numThreads: 1 },
  }) as Promise<Engine>
}

const ensureEngine = () => {
  engine ??= createEngine().catch((error: unknown) => {
    engine = null
    throw error
  })
  return engine
}

export const toReadingOrder = (texts: readonly string[]) => {
  const reversed = Array.from(texts.join('\n')).reverse().join('').replace(LAM_ALEF_SWAPS, 'ل$1')
  return cleanLines(westernDigits(reversed).split('\n'))
}

export const recognizeArabicLines = async (image: Blob): Promise<string[]> => {
  const [result] = await (await ensureEngine()).predict(image)
  return toReadingOrder((result?.items ?? []).map((item) => item.text))
}
