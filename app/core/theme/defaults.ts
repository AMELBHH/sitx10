import type { DefaultsInstance } from 'vuetify'

const field = {
  variant: 'outlined',
  rounded: 'lg',
  bgColor: 'surface-high',
  color: 'primary',
  density: 'comfortable',
  hideDetails: 'auto',
} as const

export const defaults: DefaultsInstance = {
  VBtn: {
    color: 'secondary',
    variant: 'flat',
    rounded: 'lg',
    height: 56,
    class: 'text-label-large text-none',
  },
  VTextField: field,
  VTextarea: field,
  VSelect: field,
  VAutocomplete: field,
  VCombobox: field,
  VFileInput: field,
  VCard: {
    color: 'surface',
    elevation: 0,
    rounded: 'xl',
    border: true,
  },
  VAppBar: {
    color: 'background',
    flat: true,
  },
  VSnackbar: {
    color: 'surface-highest',
    rounded: 'md',
    location: 'bottom',
  },
  VDialog: {
    maxWidth: 480,
  },
  VBottomSheet: {
    maxWidth: 640,
  },
  VChip: {
    rounded: 'pill',
  },
  VCheckbox: {
    color: 'primary',
    hideDetails: 'auto',
  },
  VRadioGroup: {
    color: 'primary',
    hideDetails: 'auto',
  },
  VSwitch: {
    color: 'secondary',
    inset: true,
    hideDetails: 'auto',
  },
  VProgressCircular: {
    color: 'primary',
  },
  VProgressLinear: {
    color: 'primary',
  },
  VDivider: {
    color: 'border',
    opacity: 1,
  },
  VListItem: {
    baseColor: 'on-surface',
  },
}
