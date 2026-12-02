import { useAppPreferences } from '~/core/storage/app-preferences'

export default defineNuxtPlugin({
  name: 'app-locale',
  enforce: 'post',
  async setup(nuxtApp) {
    const code = useAppPreferences().languageCode()
    if (code && nuxtApp.$i18n.locale.value !== code) {
      await nuxtApp.$i18n.setLocale(code)
    }
  },
})
