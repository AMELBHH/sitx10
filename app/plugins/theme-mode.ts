import { useAppPreferences } from '~/core/storage/app-preferences'

export default defineNuxtPlugin({
  name: 'theme-mode',
  enforce: 'pre',
  setup(nuxtApp) {
    const mode = useAppPreferences().themeMode()
    nuxtApp.hook('vuetify:before-create', ({ vuetifyOptions }) => {
      vuetifyOptions.theme = { ...vuetifyOptions.theme, defaultTheme: mode }
    })
  },
})
