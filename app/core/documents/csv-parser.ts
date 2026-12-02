const DELIMITERS = [',', ';', '\t'] as const

const delimiterOf = (text: string) => {
  const end = text.indexOf('\n')
  const header = end === -1 ? text : text.slice(0, end)
  let best: string = DELIMITERS[0]
  let count = 0
  for (const candidate of DELIMITERS) {
    const found = header.split(candidate).length - 1
    if (found > count) {
      best = candidate
      count = found
    }
  }
  return best
}

export const parseCsv = (input: string): string[][] => {
  const text = input.startsWith('﻿') ? input.slice(1) : input
  const delimiter = delimiterOf(text)
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]!
    if (quoted) {
      if (char !== '"') {
        field += char
      }
      else if (text[i + 1] === '"') {
        field += '"'
        i++
      }
      else {
        quoted = false
      }
    }
    else if (char === '"') {
      quoted = true
    }
    else if (char === delimiter) {
      row.push(field)
      field = ''
    }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') {
        i++
      }
      row.push(field)
      field = ''
      rows.push(row)
      row = []
    }
    else {
      field += char
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== '')).map((cells) => cells.map((cell) => cell.trim()))
}

export const decodeText = (bytes: Uint8Array) => {
  if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) {
    return new TextDecoder('utf-16le').decode(bytes.subarray(2))
  }
  if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
    return new TextDecoder('utf-16be').decode(bytes.subarray(2))
  }
  return new TextDecoder('utf-8').decode(bytes)
}
