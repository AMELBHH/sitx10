export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: false,
  devtools: { enabled: true },
  modules: [
    'vuetify-nuxt-module',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxt/eslint',
    '@nuxt/test-utils/module',
  ],
  app: {
    pageTransition: { name: 'x10-page', mode: 'out-in' },
  },
  components: [{ path: '~/components', pathPrefix: false }],
  css: [
    '@fontsource/cairo/400.css',
    '@fontsource/cairo/500.css',
    '@fontsource/cairo/600.css',
    '@fontsource/cairo/700.css',
    '@fontsource/cairo/800.css',
    '~/assets/styles/main.scss',
  ],
  runtimeConfig: {
    public: {
      apiBase: 'https://x10-3ujl.onrender.com/api',
    },
  },
  vuetify: {
    moduleOptions: {
      prefixComposables: ['useLayout'],
      styles: {
        configFile: 'app/assets/styles/settings.scss',
      },
    },
  },
  i18n: {
    defaultLocale: 'ar',
    strategy: 'no_prefix',
    detectBrowserLanguage: false,
    locales: [
      { code: 'ar', language: 'ar-DZ', dir: 'rtl', file: 'ar.json' },
      { code: 'en', language: 'en-US', dir: 'ltr', file: 'en.json' },
      { code: 'fr', language: 'fr-FR', dir: 'ltr', file: 'fr.json' },
    ],
  },
  typescript: {
    strict: true,
  },
  devServer: {
    port: 3000,
  },
  vite: {
    plugins: [
      {
        name: 'x10-onnxruntime-wasm-entry',
        enforce: 'pre',
        resolveId(source, importer) {
          return source === 'onnxruntime-web' ? this.resolve('onnxruntime-web/wasm', importer, { skipSelf: true }) : null
        },
      },
    ],
  },
})
