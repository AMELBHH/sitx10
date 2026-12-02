export type DocumentTable = {
  readonly name: string
  readonly rows: readonly (readonly string[])[]
}

export type DocumentContent = {
  readonly tables: readonly DocumentTable[]
  readonly lines: readonly string[]
  readonly alternativeLines: readonly string[]
}

export const emptyContent = (): DocumentContent => ({ tables: [], lines: [], alternativeLines: [] })
