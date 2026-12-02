import { z } from 'zod'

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

export const paginated = <S extends z.ZodType>(item: S) =>
  z
    .object({
      count: z.number(),
      next: z.string().nullable(),
      results: z.array(item),
    })
    .transform(({ count, next, results }): Paginated<z.output<S>> => ({ count, next, items: results }))
