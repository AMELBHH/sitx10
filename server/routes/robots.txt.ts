export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return robotsText(useRuntimeConfig(event).public.siteUrl)
})
