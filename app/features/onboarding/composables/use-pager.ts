import type { Ref } from 'vue'
import { MOTION } from '~/core/theme/motion'

const easeOutCubic = (x: number) => 1 - (1 - x) ** 3

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const usePager = (count: number, width: Readonly<Ref<number>>, rtl: Readonly<Ref<boolean>>) => {
  const page = ref(0)
  const index = computed(() => clamp(Math.round(page.value), 0, count - 1))
  let frame: number | null = null
  let drag: { pointer: number; x: number; page: number; lastX: number; lastTime: number; velocity: number } | null = null

  const stop = () => {
    if (frame !== null) {
      cancelAnimationFrame(frame)
      frame = null
    }
  }

  const animateTo = (target: number, duration: number = MOTION.page) => {
    stop()
    const from = page.value
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      page.value = from + (target - from) * easeOutCubic(progress)
      frame = progress < 1 ? requestAnimationFrame(step) : null
    }
    frame = requestAnimationFrame(step)
  }

  const direction = () => (rtl.value ? -1 : 1)

  const onPointerDown = (event: PointerEvent) => {
    stop()
    drag = { pointer: event.pointerId, x: event.clientX, page: page.value, lastX: event.clientX, lastTime: event.timeStamp, velocity: 0 }
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (drag === null || drag.pointer !== event.pointerId || width.value === 0) {
      return
    }
    const elapsed = Math.max(1, event.timeStamp - drag.lastTime)
    drag.velocity = (event.clientX - drag.lastX) / elapsed
    drag.lastX = event.clientX
    drag.lastTime = event.timeStamp
    page.value = clamp(drag.page - ((event.clientX - drag.x) / width.value) * direction(), 0, count - 1)
  }

  const onPointerUp = (event: PointerEvent) => {
    if (drag === null || drag.pointer !== event.pointerId) {
      return
    }
    const start = Math.round(drag.page)
    const fling = width.value === 0 ? 0 : (-drag.velocity * direction() * 250) / width.value
    drag = null
    animateTo(clamp(Math.round(page.value + fling), Math.max(0, start - 1), Math.min(count - 1, start + 1)))
  }

  const next = () => animateTo(Math.min(count - 1, index.value + 1))
  const previous = () => animateTo(Math.max(0, index.value - 1))

  onBeforeUnmount(stop)

  return { page, index, next, previous, onPointerDown, onPointerMove, onPointerUp }
}
