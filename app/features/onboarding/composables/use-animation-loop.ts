export const useAnimationLoop = (durationMs: number) => {
  const t = ref(0)
  let frame: number | null = null
  let started = 0

  const tick = (now: number) => {
    t.value = ((now - started) % durationMs) / durationMs
    frame = requestAnimationFrame(tick)
  }

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    started = performance.now()
    frame = requestAnimationFrame(tick)
  })

  onBeforeUnmount(() => {
    if (frame !== null) {
      cancelAnimationFrame(frame)
    }
  })

  return t
}
