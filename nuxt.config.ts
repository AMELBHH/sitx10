import { DARK_PALETTE, LIGHT_PALETTE } from './app/core/theme/palette'
import ar from './i18n/locales/ar.json'

const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '')
const absolute = (path: string) => `${siteUrl}${path}`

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
    head: {
      htmlAttrs: { lang: 'ar', dir: 'rtl' },
      title: ar.seoTitle,
      meta: [
        { name: 'description', content: ar.seoDescription },
        { name: 'theme-color', content: LIGHT_PALETTE.background, media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: DARK_PALETTE.background, media: '(prefers-color-scheme: dark)' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: ar.appName },
        { property: 'og:title', content: ar.seoTitle },
        { property: 'og:description', content: ar.seoDescription },
        { property: 'og:locale', content: 'ar_DZ' },
        { property: 'og:locale:alternate', content: 'fr_FR' },
        { property: 'og:locale:alternate', content: 'en_US' },
        { property: 'og:image', content: absolute('/og-image.png') },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: ar.seoImageAlt },
        ...(siteUrl ? [{ property: 'og:url', content: `${siteUrl}/` }] : []),
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: ar.seoTitle },
        { name: 'twitter:description', content: ar.seoDescription },
        { name: 'twitter:image', content: absolute('/og-image.png') },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },

      ],
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            'name': ar.appName,
            'alternateName': 'X10',
            ...(siteUrl ? { url: `${siteUrl}/` } : {}),
            'logo': absolute('/icon-512.png'),
          }),
        },
      ],
    },
  },
  components: [{ path: '~/components', pathPrefix: false }],
  css: [
    '@fontsource/cairo/400.css',
    '@fontsource/cairo/500.css',
    '@fontsource/cairo/600.css',
    '@fontsource/cairo/700.css',
    '@fontsource/cairo/800.css',
    '~/assets/styles/main.scss',
    '~/assets/styles/motion.scss',
  ],
  runtimeConfig: {
    public: {
      apiBase: 'https://x10-3ujl.onrender.com/api',
      siteUrl,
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
    baseUrl: siteUrl,
    locales: [
      { code: 'ar', language: 'ar-DZ', dir: 'rtl', file: 'ar.json' },
      { code: 'en', language: 'en-US', dir: 'ltr', file: 'en.json' },
      { code: 'fr', language: 'fr-FR', dir: 'ltr', file: 'fr.json' },
    ],
  },
  nitro: {
    prerender: {
      routes: ['/robots.txt', '/sitemap.xml'],
    },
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
