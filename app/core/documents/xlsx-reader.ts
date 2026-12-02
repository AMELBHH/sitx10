import { strFromU8, unzipSync } from 'fflate'
import type { DocumentTable } from '~/core/documents/document-content'

const parse = (xml: string) => new DOMParser().parseFromString(xml, 'application/xml')

const all = (node: Document | Element, name: string) =>
  Array.from(node.getElementsByTagName('*')).filter((element) => (element.localName ?? element.nodeName.split(':').pop()) === name)

const sharedStrings = (xml: string | null) =>
  xml === null
    ? []
    : all(parse(xml), 'si').map((item) => all(item, 't').map((text) => text.textContent ?? '').join(''))

const relationshipTargets = (xml: string | null) =>
  xml === null
    ? new Map<string, string>()
    : new Map(all(parse(xml), 'Relationship').map((relation) => [relation.getAttribute('Id') ?? '', relation.getAttribute('Target') ?? '']))

const attribute = (element: Element, localName: string) =>
  Array.from(element.attributes).find((item) => item.name === localName || item.name.endsWith(`:${localName}`))?.value ?? ''

const columnIndex = (reference: string) => {
  const letters = /^[A-Z]+/.exec(reference.toUpperCase())?.[0] ?? ''
  let index = 0
  for (const letter of letters) {
    index = index * 26 + (letter.charCodeAt(0) - 64)
  }
  return letters === '' ? 0 : index - 1
}

const cellValue = (cell: Element, shared: readonly string[]) => {
  const type = cell.getAttribute('t')
  if (type === 'inlineStr') {
    return all(cell, 't').map((text) => text.textContent ?? '').join('')
  }
  const raw = all(cell, 'v')[0]?.textContent ?? ''
  if (type === 's') {
    const index = Number.parseInt(raw, 10)
    return Number.isNaN(index) ? '' : (shared[index] ?? '')
  }
  return raw
}

const sheetRows = (xml: string, shared: readonly string[]) => {
  const rows: string[][] = []
  for (const row of all(parse(xml), 'row')) {
    const cells: string[] = []
    for (const cell of Array.from(row.children).filter((child) => child.localName === 'c')) {
      const column = columnIndex(cell.getAttribute('r') ?? '')
      while (column > cells.length) {
        cells.push('')
      }
      cells.push(cellValue(cell, shared).trim())
    }
    if (cells.some((value) => value !== '')) {
      rows.push(cells)
    }
  }
  return rows
}

export const readXlsx = (bytes: Uint8Array): DocumentTable[] => {
  const archive = unzipSync(bytes)
  const entry = (name: string) => {
    const file = archive[name]
    return file ? strFromU8(file) : null
  }
  const shared = sharedStrings(entry('xl/sharedStrings.xml'))
  const targets = relationshipTargets(entry('xl/_rels/workbook.xml.rels'))
  const workbook = entry('xl/workbook.xml')
  if (workbook === null) {
    return []
  }
  return all(parse(workbook), 'sheet').flatMap((sheet) => {
    const target = targets.get(attribute(sheet, 'id'))
    if (target === undefined) {
      return []
    }
    const content = entry(target.startsWith('/') ? target.slice(1) : `xl/${target}`)
    return content === null ? [] : [{ name: sheet.getAttribute('name') ?? '', rows: sheetRows(content, shared) }]
  })
}
