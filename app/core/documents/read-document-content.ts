import { decodeText, parseCsv } from '~/core/documents/csv-parser'
import { emptyContent } from '~/core/documents/document-content'
import type { DocumentContent } from '~/core/documents/document-content'
import { readPdfLines } from '~/core/documents/pdf-lines'
import { readXlsx } from '~/core/documents/xlsx-reader'

export type ImageLineReader = (file: File) => Promise<Pick<DocumentContent, 'lines' | 'alternativeLines'>>

export const extensionOf = (name: string) => {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp']

export const readDocumentContent = async (file: File, readImage?: ImageLineReader): Promise<DocumentContent> => {
  const extension = extensionOf(file.name)
  if (IMAGE_EXTENSIONS.includes(extension)) {
    return readImage ? { ...emptyContent(), ...(await readImage(file)) } : emptyContent()
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (extension === 'csv') {
    return { ...emptyContent(), tables: [{ name: file.name, rows: parseCsv(decodeText(bytes)) }] }
  }
  if (extension === 'xlsx') {
    return { ...emptyContent(), tables: readXlsx(bytes) }
  }
  if (extension === 'pdf') {
    return { ...emptyContent(), lines: await readPdfLines(bytes) }
  }
  return emptyContent()
}
