export type SnackbarTone = 'error' | 'success' | 'info'

export type SnackbarMessage = {
  readonly id: number
  readonly text: string
  readonly tone: SnackbarTone
}

export const useSnackbar = () => {
  const current = useState<SnackbarMessage | null>('x10-snackbar', () => null)

  const show = (text: string, tone: SnackbarTone) => {
    current.value = { id: Date.now(), text, tone }
  }

  return {
    current,
    showError: (text: string) => show(text, 'error'),
    showSuccess: (text: string) => show(text, 'success'),
    showInfo: (text: string) => show(text, 'info'),
    hide: () => {
      current.value = null
    },
  }
}
