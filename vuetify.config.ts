import { defineVuetifyConfiguration } from 'vuetify-nuxt-module/custom-configuration'
import { defaults } from './app/core/theme/defaults'
import { themes } from './app/core/theme/themes'

export default defineVuetifyConfiguration({
  icons: { defaultSet: 'mdi-svg' },
  defaults,
  theme: {
    defaultTheme: 'system',
    themes,
  },
})
