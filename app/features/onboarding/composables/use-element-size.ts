import type { Ref } from 'vue'

export const useElementSize = (target: Readonly<Ref<HTMLElement | null>>) => {
  const width = ref(0)
  const height = ref(0)
  let observer: ResizeObserver | null = null

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      if (entry) {
        width.value = entry.contentRect.width
        height.value = entry.contentRect.height
      }
    })
    if (target.value) {
      observer.observe(target.value)
    }
  })

  onBeforeUnmount(() => observer?.disconnect())

  return { width, height }
}
