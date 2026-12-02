import { cleanLines } from '~/core/utils/arabic-text'

type TextItem = { readonly str?: string; readonly hasEOL?: boolean }

export const readPdfLines = async (bytes: Uint8Array): Promise<string[]> => {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
  const task = pdfjs.getDocument({ data: bytes })
  const document = await task.promise
  try {
    const lines: string[] = []
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number)
      const content = await page.getTextContent()
      let line = ''
      for (const item of content.items as readonly TextItem[]) {
        line += item.str ?? ''
        if (item.hasEOL) {
          lines.push(line)
          line = ''
        }
      }
      if (line !== '') {
        lines.push(line)
      }
    }
    return cleanLines(lines.flatMap((text) => text.split(/\r?\n/)), false)
  }
  finally {
    await task.destroy()
  }
}
