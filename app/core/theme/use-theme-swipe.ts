import { MOTION } from '~/core/theme/motion'
import {
  canStartThemeSwipe,
  isThemeSwipeIntent,
  isVerticalIntent,
  revealRadius,
  themeSwipeProgress,
  themeSwipeTarget,
} from '~/core/theme/theme-swipe'
import type { SwipeTheme } from '~/core/theme/theme-swipe'
import { useThemeMode } from '~/core/theme/use-theme-mode'

const BLOCKED = [
  'input',
  'textarea',
  'select',
  '[contenteditable="true"]',
  '[data-x10-no-theme-swipe]',
  '.v-overlay__content',
  '.v-navigation-drawer',
  '.x10-bottom-nav',
].join(',')

const scrollsSideways = (node: Element) => {
  const overflow = getComputedStyle(node).overflowX
  return (overflow === 'auto' || overflow === 'scroll') && node.scrollWidth > node.clientWidth + 1
}

const isBlocked = (target: EventTarget | null) => {
  if (!(target instanceof Element) || target.closest(BLOCKED) || document.querySelector('.v-overlay--active')) {
    return true
  }
  for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) {
    if (scrollsSideways(node)) {
      return true
    }
  }
  return false
}

export const useThemeSwipe = () => {
  const { t } = useI18n()
  const { isDark, setMode } = useThemeMode()
  const state = reactive({ active: false, x: 0, y: 0, progress: 0, target: 'light' as SwipeTheme })
  const announcement = ref('')
  let gesture: { id: number; x: number; y: number } | null = null
  let locked = false

  const reset = () => {
    gesture = null
    locked = false
    state.active = false
    state.progress = 0
  }

  const apply = (mode: SwipeTheme, x: number, y: number) => {
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const change = async () => {
      setMode(mode)
      announcement.value = t(mode === 'light' ? 'themeLight' : 'themeDark')
      await nextTick()
    }
    if (reduced || typeof document.startViewTransition !== 'function') {
      change()
      return
    }
    root.classList.add('x10-theme-switching')
    const transition = document.startViewTransition(change)
    const radius = revealRadius(x, y, window.innerWidth, window.innerHeight)
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: MOTION.themeReveal, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
      .catch(() => undefined)
    transition.finished.finally(() => root.classList.remove('x10-theme-switching'))
  }

  const onDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) {
      return
    }
    if (!canStartThemeSwipe(event.clientX, event.clientY, window.innerWidth, window.innerHeight) || isBlocked(event.target)) {
      return
    }
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY }
    locked = false
  }

  const onMove = (event: PointerEvent) => {
    if (gesture === null || gesture.id !== event.pointerId) {
      return
    }
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!locked) {
      if (isVerticalIntent(dx, dy)) {
        reset()
        return
      }
      if (!isThemeSwipeIntent(dx, dy)) {
        return
      }
      const target = themeSwipeTarget(dx)
      if ((target === 'dark') === isDark.value) {
        reset()
        return
      }
      locked = true
      state.target = target
      state.active = true
    }
    const progress = themeSwipeProgress(dx, window.innerWidth)
    if (progress >= 1 && state.progress < 1) {
      navigator.vibrate?.(12)
    }
    state.progress = progress
    state.x = event.clientX
    state.y = event.clientY
  }

  const onUp = (event: PointerEvent) => {
    if (gesture === null || gesture.id !== event.pointerId) {
      return
    }
    const commit = locked && state.progress >= 1
    const target = state.target
    reset()
    if (commit) {
      apply(target, event.clientX, event.clientY)
    }
  }

  onMounted(() => {
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('pointercancel', reset, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', reset)
  })

  return { state, announcement }
}
