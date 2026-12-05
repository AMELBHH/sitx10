export const STEP_FILL_STAGGER_MS = 90

export const stepFillDelay = (index: number, from: number, to: number): number => {
  if (to > from && index > from && index <= to) {
    return (index - from - 1) * STEP_FILL_STAGGER_MS
  }
  if (to < from && index > to && index <= from) {
    return (from - index) * STEP_FILL_STAGGER_MS
  }
  return 0
}

export const stepDirection = (from: number, to: number): 'forward' | 'back' => (to < from ? 'back' : 'forward')
