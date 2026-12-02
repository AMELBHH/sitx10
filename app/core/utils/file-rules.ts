export type FileCheck = 'ok' | 'badExtension' | 'tooLarge'

export type FileRules = {
  readonly extensions: readonly string[]
  readonly maxBytes: number
}

const MEGABYTE = 1024 * 1024

export const FILE_RULES = {
  documents: { extensions: ['jpg', 'jpeg', 'png', 'pdf'], maxBytes: 5 * MEGABYTE },
  audienceDocuments: { extensions: ['pdf', 'csv', 'xlsx', 'png', 'jpg', 'jpeg', 'webp'], maxBytes: 10 * MEGABYTE },
  images: { extensions: ['jpg', 'jpeg', 'png', 'webp'], maxBytes: 5 * MEGABYTE },
} as const satisfies Record<string, FileRules>

export const acceptOf = (rules: FileRules) => rules.extensions.map((extension) => `.${extension}`).join(',')

export const maxMegabytes = (rules: FileRules) => Math.floor(rules.maxBytes / MEGABYTE)

export const checkFile = (rules: FileRules, file: { readonly name: string; readonly size: number }): FileCheck => {
  const dot = file.name.lastIndexOf('.')
  const extension = dot === -1 ? '' : file.name.slice(dot + 1).toLowerCase()
  if (!rules.extensions.includes(extension)) {
    return 'badExtension'
  }
  if (file.size > rules.maxBytes) {
    return 'tooLarge'
  }
  return 'ok'
}
