import { z } from 'zod'
import { err, ok } from '~/core/utils/result'
import type { Result } from '~/core/utils/result'

export type Paginated<T> = {
  readonly count: number
  readonly items: readonly T[]
  readonly next: string | null
}

export const emptyPage = <T>(): Paginated<T> => ({ count: 0, items: [], next: null })

export const hasMore = (page: Paginated<unknown>) => page.next !== null

export const appendPage = <T>(current: Paginated<T>, page: Paginated<T>): Paginated<T> => ({
  count: page.count,
  items: [...current.items, ...page.items],
  next: page.next,
})

export const collectPages = async <T>(
  load: (page: number) => Promise<Result<Paginated<T>>>,
  maxPages = 10,
): Promise<Result<readonly T[]>> => {
  const items: T[] = []
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await load(page)
    if (!result.ok) {
      return err(result.failure)
    }
    items.push(...result.value.items)
    if (!hasMore(result.value)) {
      break
    }
  }
  return ok(items)
}

export const paginated = <S extends z.ZodType>(item: S) =>
  z
    .object({
      count: z.number(),
      next: z.string().nullable(),
      results: z.array(item),
    })
    .transform(({ count, next, results }): Paginated<z.output<S>> => ({ count, next, items: results }))
