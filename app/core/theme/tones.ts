export const CHIP_TONES = ['gold', 'neutral', 'info', 'success', 'error'] as const
export type ChipTone = (typeof CHIP_TONES)[number]
