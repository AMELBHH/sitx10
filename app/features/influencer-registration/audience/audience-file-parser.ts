import { COUNTRY_NAMES } from '~/core/catalog/countries'
import type { DocumentContent, DocumentTable } from '~/core/documents/document-content'
import { normalizeText, parseDate, westernDigits } from '~/core/utils/arabic-text'
import { ALGERIA, COUNTRY_ALIASES, OTHER_WORDS, REGION_PLACES } from '~/features/influencer-registration/audience/audience-places'
import { emptyAudience, WEEK_DAYS } from '~/features/influencer-registration/registration.catalog'
import type { Audience, CountryShare } from '~/features/influencer-registration/types/registration.types'

type Shares = Map<string, number>

type Collected = {
  readonly gender: Shares
  readonly ages: Shares
  readonly countries: Shares
  readonly regions: Shares
  readonly content: Shares
  readonly hours: Map<number, number>
  readonly days: Shares
}

type Kind = 'any' | 'gender' | 'country' | 'age' | 'region'

const UNSPECIFIED = 'unspecified'

const GENDER_WORDS: Readonly<Record<string, readonly string[]>> = {
  male: ['men', 'male', 'man', 'hommes', 'homme', 'masculin', 'ذكور', 'ذكر', 'رجال'],
  female: ['women', 'female', 'woman', 'femmes', 'femme', 'feminin', 'إناث', 'أنثى', 'نساء'],
  [UNSPECIFIED]: ['other', 'others', 'unknown', 'autre', 'autres', 'non precise', 'غير محدد', 'أخرى', 'آخر'],
}

const CONTENT_WORDS: Readonly<Record<string, readonly string[]>> = {
  video: ['reels', 'reel', 'videos', 'video', 'ريلز', 'فيديو', 'فيديوهات'],
  photo: [
    'posts',
    'post',
    'publications',
    'publication',
    'photos',
    'photo',
    'image',
    'images',
    'carousel',
    'منشورات',
    'منشور',
    'صور',
  ],
  stories: ['stories', 'story', 'قصص', 'ستوري', 'القصص'],
  live: ['live', 'lives', 'direct', 'مباشر'],
  written: ['text', 'status', 'link', 'links', 'نص'],
}

const KIND_HEADERS: readonly (readonly [Exclude<Kind, 'any'>, readonly string[]])[] = [
  ['gender', ['gender', 'genre', 'sexe', 'الجنس']],
  ['country', ['top territories', 'territories', 'territory', 'country', 'countries', 'pays', 'الدول', 'الدولة']],
  ['age', ['age', 'ages', 'tranche', 'العمر', 'الفئة العمرية']],
  ['region', ['city', 'cities', 'ville', 'villes', 'wilaya', 'المدن', 'المدينة', 'الولاية']],
]

const VALUE_HEADERS = ['distribution', 'percentage', 'percent', 'pourcentage', 'share', 'النسبة', '%']
const HOUR_HEADERS = ['hour', 'heure', 'الساعة']
const ACTIVE_HEADERS = ['active followers', 'abonnes actifs', 'المتابعون النشطون']
const DATE_HEADERS = ['date', 'التاريخ']
const POST_TYPE_HEADERS = ['post type', 'type de publication', 'نوع المنشور']
const TOTAL_ENGAGEMENT_HEADERS = ['reactions, comments and shares', 'interactions', 'engagement', 'التفاعلات']
const ENGAGEMENT_HEADERS = [
  'likes',
  'comments',
  'shares',
  'saves',
  'reactions',
  'j\'aime',
  'commentaires',
  'partages',
  'enregistrements',
]

const AGE_KEYS: Readonly<Record<string, string>> = {
  13: 'under18',
  18: '18-24',
  25: '25-34',
  35: '35-44',
  45: '45-54',
  55: '55+',
  65: '55+',
}

const MONTHS: Readonly<Record<string, number>> = {
  january: 1,
  janvier: 1,
  jan: 1,
  february: 2,
  fevrier: 2,
  feb: 2,
  fev: 2,
  march: 3,
  mars: 3,
  mar: 3,
  april: 4,
  avril: 4,
  apr: 4,
  avr: 4,
  may: 5,
  mai: 5,
  june: 6,
  juin: 6,
  jun: 6,
  july: 7,
  juillet: 7,
  juil: 7,
  jul: 7,
  august: 8,
  aout: 8,
  aug: 8,
  september: 9,
  septembre: 9,
  sept: 9,
  sep: 9,
  october: 10,
  octobre: 10,
  oct: 10,
  november: 11,
  novembre: 11,
  nov: 11,
  december: 12,
  decembre: 12,
  dec: 12,
}

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

const AGE = /(13|18|25|35|45|55|65)\s*(?:[-–]\s*(17|24|34|44|54|64)|\+)/
const PERCENT_AFTER = /([^\d%]{2,40}?|\d{2}\s*[-–]\s*\d{2}|\d{2}\s*\+)\s*[:\-–]?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*%/g
const PERCENT_BEFORE = /(\d{1,3}(?:[.,]\d{1,2})?)\s*%\s*([^\d%]{2,40}|\d{2}\s*[-–]\s*\d{2}|\d{2}\s*\+)/g
const PERCENT_ONLY = /^\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*%\s*$/
const EDGE_PUNCTUATION = /^[\s:\-–•·]+|[\s:\-–•·]+$/g

export const foldText = (value: string) =>
  normalizeText(westernDigits(value))
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâä]/g, 'a')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ûùü]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ')
    .trim()

const COUNTRY_INDEX: ReadonlyMap<string, string> = new Map([
  ...Object.entries(COUNTRY_NAMES).flatMap(([code, names]) => names.map((name) => [foldText(name), code] as const)),
  ...Object.entries(COUNTRY_ALIASES).map(([alias, code]) => [foldText(alias), code] as const),
])

const REGION_INDEX: ReadonlyMap<string, string> = new Map(
  Object.entries(REGION_PLACES).flatMap(([region, names]) => names.map((name) => [foldText(name), region] as const)),
)

const OTHER_SET = new Set(OTHER_WORDS.map(foldText))

const add = <K>(map: Map<K, number>, key: K, value: number) => {
  map.set(key, (map.get(key) ?? 0) + value)
}

const toNumber = (text: string) => {
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) {
    return null
  }
  const value = Number(text)
  return Number.isFinite(value) ? value : null
}

const numberOf = (cell: string) => toNumber(westernDigits(cell).replace(/%/g, '').replace(/\s/g, '').replace(/,/g, '.'))

const countOf = (cell: string) => toNumber(westernDigits(cell).replace(/[\s,]/g, ''))

const cellAt = (row: readonly string[], index: number) => (index >= 0 && index < row.length ? row[index]! : '')

const columnOf = (header: readonly string[], names: readonly string[]) => {
  for (let i = 0; i < header.length; i++) {
    const cell = header[i]!
    const words = cell.split(/[^\p{L}\p{N}%]+/u)
    for (const name of names) {
      const folded = foldText(name)
      if (cell === folded || (folded.includes(' ') ? cell.includes(folded) : words.includes(folded))) {
        return i
      }
    }
  }
  return -1
}

const wordKey = (folded: string, table: Readonly<Record<string, readonly string[]>>) => {
  const words = folded.split(' ')
  for (const [key, options] of Object.entries(table)) {
    for (const option of options) {
      const word = foldText(option)
      if (word.includes(' ') ? folded.includes(word) : words.includes(word)) {
        return key
      }
    }
  }
  return null
}

const ageKey = (label: string) => {
  const match = AGE.exec(westernDigits(label))
  return match ? (AGE_KEYS[match[1]!] ?? null) : null
}

const placeOf = (label: string) => foldText(label.split(/[,(،]/)[0] ?? '').replace(EDGE_PUNCTUATION, '')

const regionKey = (label: string) => REGION_INDEX.get(placeOf(label)) ?? null

const countryCode = (label: string) => {
  const trimmed = label.trim()
  if (/^[A-Z]{2}$/.test(trimmed) && trimmed in COUNTRY_NAMES) {
    return trimmed
  }
  const place = placeOf(label)
  if (OTHER_SET.has(place)) {
    return null
  }
  return COUNTRY_INDEX.get(place) ?? null
}

const monthDay = (value: string) => {
  const match = /([a-z]+)\.?\s+(\d{1,2})|(\d{1,2})\s+([a-z]+)/.exec(foldText(value))
  if (!match) {
    return null
  }
  const name = (match[1] ?? match[4])!
  const day = Number(match[2] ?? match[3])
  const month = MONTHS[name] ?? (name.length > 3 ? MONTHS[name.slice(0, 3)] : undefined)
  if (month === undefined) {
    return null
  }
  const now = new Date()
  const thisYear = new Date(now.getFullYear(), month - 1, day)
  return thisYear > now ? new Date(now.getFullYear() - 1, month - 1, day) : thisYear
}

const isoDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return null
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const weekdayOf = (text: string) => {
  const value = westernDigits(text).trim()
  const date = parseDate(value) ?? isoDate(value) ?? monthDay(value)
  return date === null ? null : WEEKDAY_KEYS[date.getDay()]!
}

const classify = (rawLabel: string, value: number, kind: Kind, collected: Collected) => {
  const label = rawLabel.trim()
  if (label === '' || value <= 0) {
    return
  }
  const folded = foldText(label)
  if (kind === 'gender') {
    const key = wordKey(folded, GENDER_WORDS)
    if (key !== null) {
      add(collected.gender, key, value)
    }
    return
  }
  if (kind === 'age') {
    const key = ageKey(label)
    if (key !== null) {
      add(collected.ages, key, value)
    }
    return
  }
  if (kind === 'country') {
    const code = countryCode(label)
    if (code !== null) {
      add(collected.countries, code, value)
    }
    return
  }
  if (kind === 'region') {
    const region = regionKey(label)
    if (region !== null) {
      add(collected.regions, region, value)
    }
    return
  }
  if (OTHER_SET.has(placeOf(label))) {
    return
  }
  const age = ageKey(label)
  if (age !== null) {
    add(collected.ages, age, value)
    return
  }
  const region = regionKey(label)
  if (region !== null) {
    add(collected.regions, region, value)
    return
  }
  const code = countryCode(label)
  if (code !== null) {
    add(collected.countries, code, value)
    return
  }
  const gender = wordKey(folded, GENDER_WORDS)
  if (gender !== null) {
    add(collected.gender, gender, value)
    return
  }
  const content = wordKey(folded, CONTENT_WORDS)
  if (content !== null) {
    add(collected.content, content, value)
  }
}

const isLabel = (line: string) => !line.includes('%') && (!/\d/.test(line) || AGE.test(line))

const labelNear = (lines: readonly string[], index: number, labelsFirst: boolean) => {
  const order = labelsFirst ? [index - 1, index + 1] : [index + 1, index - 1]
  for (const j of order) {
    if (j >= 0 && j < lines.length && isLabel(lines[j]!)) {
      return lines[j]!
    }
  }
  return null
}

const readLines = (lines: readonly string[], collected: Collected) => {
  const cleaned = lines.map((line) => westernDigits(line).trim()).filter((line) => line !== '')
  const firstAlone = cleaned.findIndex((line) => PERCENT_ONLY.test(line))
  const labelsFirst = firstAlone > 0 && isLabel(cleaned[firstAlone - 1]!)

  cleaned.forEach((line, i) => {
    if (!line.includes('%')) {
      return
    }
    const alone = PERCENT_ONLY.exec(line)
    if (alone) {
      const label = labelNear(cleaned, i, labelsFirst)
      const value = numberOf(alone[1]!)
      if (label !== null && value !== null) {
        classify(label, value, 'any', collected)
      }
      return
    }
    let pairs = Array.from(line.matchAll(PERCENT_AFTER), (match) => [match[1]!, match[2]!] as const)
    if (pairs.length === 0) {
      pairs = Array.from(line.matchAll(PERCENT_BEFORE), (match) => [match[2]!, match[1]!] as const)
    }
    for (const [label, value] of pairs) {
      const number = numberOf(value)
      if (number !== null) {
        classify(label.replace(EDGE_PUNCTUATION, ''), number, 'any', collected)
      }
    }
  })
}

const readShares = (body: readonly (readonly string[])[], label: number, value: number, kind: Kind, collected: Collected) => {
  const cells = body.map((row) => cellAt(row, value))
  const numbers = cells.map(numberOf).filter((number): number is number => number !== null)
  const fraction =
    numbers.length > 0
    && !cells.some((cell) => cell.includes('%'))
    && numbers.every((number) => number <= 1)
    && numbers.some((number) => number > 0)
  for (const row of body) {
    const number = numberOf(cellAt(row, value))
    if (number !== null) {
      classify(cellAt(row, label), fraction ? number * 100 : number, kind, collected)
    }
  }
}

const readActivity = (body: readonly (readonly string[])[], date: number, hour: number, active: number, collected: Collected) => {
  for (const row of body) {
    const hourText = /\d{1,2}/.exec(westernDigits(cellAt(row, hour)))?.[0]
    const value = hourText === undefined ? null : Number(hourText)
    const followers = countOf(cellAt(row, active))
    if (value === null || value > 23 || followers === null) {
      continue
    }
    add(collected.hours, value, followers)
    const day = date === -1 ? null : weekdayOf(cellAt(row, date))
    if (day !== null) {
      add(collected.days, day, followers)
    }
  }
}

const readPosts = (header: readonly string[], body: readonly (readonly string[])[], postType: number, collected: Collected) => {
  const total = columnOf(header, TOTAL_ENGAGEMENT_HEADERS)
  const parts = header.flatMap((cell, i) => (ENGAGEMENT_HEADERS.some((name) => cell === foldText(name)) ? [i] : []))
  const columns = total !== -1 ? [total] : parts
  if (columns.length === 0) {
    return
  }
  const sums: Shares = new Map()
  const counts = new Map<string, number>()
  for (const row of body) {
    const key = wordKey(foldText(cellAt(row, postType)), CONTENT_WORDS)
    if (key === null) {
      continue
    }
    add(sums, key, columns.reduce((sum, column) => sum + (countOf(cellAt(row, column)) ?? 0), 0))
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  for (const [key, value] of sums) {
    add(collected.content, key, value / counts.get(key)!)
  }
}

const readTable = (table: DocumentTable, collected: Collected) => {
  if (table.rows.length < 2) {
    readLines(table.rows.map((row) => row.join(' ')), collected)
    return
  }
  const header = table.rows[0]!.map(foldText)
  const body = table.rows.slice(1)

  const hour = columnOf(header, HOUR_HEADERS)
  const active = columnOf(header, ACTIVE_HEADERS)
  if (hour !== -1 && active !== -1) {
    readActivity(body, columnOf(header, DATE_HEADERS), hour, active, collected)
    return
  }
  const postType = columnOf(header, POST_TYPE_HEADERS)
  if (postType !== -1) {
    readPosts(header, body, postType, collected)
    return
  }
  const value = columnOf(header, VALUE_HEADERS)
  for (const [kind, names] of KIND_HEADERS) {
    const label = columnOf(header, names)
    if (label !== -1 && value !== -1 && label !== value) {
      readShares(body, label, value, kind, collected)
      return
    }
  }
  readLines(table.rows.map((row) => row.join(' ')), collected)
}

const filledCount = (collected: Collected) =>
  collected.gender.size
  + collected.ages.size
  + collected.countries.size
  + collected.regions.size
  + collected.content.size
  + collected.hours.size

const round = (value: number) => Math.round(value * 10) / 10

const proportional = (shares: Shares): Shares => {
  const total = [...shares.values()].reduce((sum, value) => sum + value, 0)
  return total <= 0 ? new Map() : new Map([...shares].map(([key, value]) => [key, (value * 100) / total]))
}

const toHundred = (shares: Shares, fillKey?: string): Record<string, number> => {
  const total = [...shares.values()].reduce((sum, value) => sum + value, 0)
  if (shares.size === 0 || total <= 0) {
    return {}
  }
  let scaled: Map<string, number>
  if (total >= 97 && total <= 103) {
    scaled = new Map([...shares].map(([key, value]) => [key, round((value * 100) / total)]))
  }
  else if (total < 97 && fillKey !== undefined) {
    scaled = new Map([...shares].map(([key, value]) => [key, round(value)]))
    scaled.set(fillKey, round((scaled.get(fillKey) ?? 0) + 100 - total))
  }
  else {
    return Object.fromEntries([...shares].map(([key, value]) => [key, round(value)]))
  }
  const biggest = [...scaled].reduce((a, b) => (a[1] >= b[1] ? a : b))[0]
  const sum = [...scaled.values()].reduce((acc, value) => acc + value, 0)
  scaled.set(biggest, round(scaled.get(biggest)! + 100 - sum))
  return Object.fromEntries(scaled)
}

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`

const activityOf = (hours: Map<number, number>, days: Shares) => {
  let from = ''
  let to = ''
  if (hours.size > 0) {
    const [peakHour, peakValue] = [...hours].reduce((a, b) => (a[1] >= b[1] ? a : b))
    const threshold = peakValue * 0.8
    let start = peakHour
    let end = peakHour
    while (start > 0 && (hours.get(start - 1) ?? 0) >= threshold) {
      start--
    }
    while (end < 23 && (hours.get(end + 1) ?? 0) >= threshold) {
      end++
    }
    from = clock(start)
    to = clock((end + 1) % 24)
  }
  const top = new Set([...days].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([key]) => key))
  return { days: WEEK_DAYS.filter((day) => top.has(day)), from, to }
}

const toAudience = (collected: Collected): Audience => {
  const countries = toHundred(proportional(collected.countries))
  const regions = toHundred(proportional(collected.regions))
  const shares: CountryShare[] = Object.entries(countries).map(([country, percent]) => ({
    country,
    percent,
    regions: country === ALGERIA ? regions : {},
  }))
  if (Object.keys(regions).length > 0 && !(ALGERIA in countries)) {
    shares.push({ country: ALGERIA, percent: Object.keys(countries).length === 0 ? 100 : 0, regions })
  }
  const activity = activityOf(collected.hours, collected.days)
  return {
    ...emptyAudience(),
    countries: shares,
    gender: toHundred(collected.gender, UNSPECIFIED),
    ages: toHundred(collected.ages),
    contentEngagement: [...collected.content].sort((a, b) => b[1] - a[1]).map(([key]) => key),
    activityDays: activity.days,
    fromHour: activity.from,
    toHour: activity.to,
  }
}

export const parseAudience = (contents: readonly DocumentContent[]): Audience => {
  const collected: Collected = {
    gender: new Map(),
    ages: new Map(),
    countries: new Map(),
    regions: new Map(),
    content: new Map(),
    hours: new Map(),
    days: new Map(),
  }
  for (const content of contents) {
    for (const table of content.tables) {
      readTable(table, collected)
    }
    const before = filledCount(collected)
    readLines(content.lines, collected)
    if (filledCount(collected) === before) {
      readLines(content.alternativeLines, collected)
    }
  }
  return toAudience(collected)
}
