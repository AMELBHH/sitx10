<script setup lang="ts">
import { mdiWeatherNight, mdiWhiteBalanceSunny } from '@mdi/js'
import { useThemeSwipe } from '~/core/theme/use-theme-swipe'

const { state, announcement } = useThemeSwipe()

const ORB_LIFT = 76

const orbStyle = computed(() => ({
  'transform': `translate(${state.x}px, ${state.y - ORB_LIFT}px)`,
  '--x10-orb-progress': String(1 - state.progress),
}))
</script>

<template>
  <div class="x10-theme-swipe" aria-hidden="true">
    <div class="x10-theme-swipe__anchor" :style="orbStyle">
      <Transition name="x10-theme-orb">
        <div
          v-if="state.active"
          class="x10-theme-orb d-flex align-center justify-center"
          :class="[`x10-theme-orb--${state.target}`, { 'x10-theme-orb--armed': state.progress >= 1 }]"
        >
          <svg class="x10-theme-orb__ring" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="28" pathLength="1" />
          </svg>
          <v-icon :icon="state.target === 'light' ? mdiWhiteBalanceSunny : mdiWeatherNight" size="26" />
        </div>
      </Transition>
    </div>
  </div>
  <span class="d-sr-only" aria-live="polite">{{ announcement }}</span>
</template>

<style scoped>
.x10-theme-swipe {
  position: fixed;
  inset: 0;
  z-index: 3000;
  pointer-events: none;
}

.x10-theme-swipe__anchor {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
}

.x10-theme-orb {
  position: absolute;
  top: -30px;
  left: -30px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  box-shadow: 0 10px 30px rgba(var(--v-theme-on-surface), 0.22);
  transition: transform 220ms var(--x10-ease-spring);
}

.x10-theme-orb--light {
  background-color: rgb(var(--v-theme-gold-highlight));
  color: rgb(var(--v-theme-gold));
}

.x10-theme-orb--dark {
  background-color: rgb(var(--v-theme-on-surface));
  color: rgb(var(--v-theme-secondary));
}

.x10-theme-orb--armed {
  transform: scale(1.14);
}

.x10-theme-orb__ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.x10-theme-orb__ring circle {
  fill: none;
  stroke: rgb(var(--v-theme-gold));
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: var(--x10-orb-progress);
}

.x10-theme-orb-enter-active {
  transition:
    opacity var(--x10-motion-fast) var(--x10-ease-enter),
    transform var(--x10-motion-fast) var(--x10-ease-spring);
}

.x10-theme-orb-leave-active {
  transition:
    opacity var(--x10-motion-press) var(--x10-ease-exit),
    transform var(--x10-motion-press) var(--x10-ease-exit);
}

.x10-theme-orb-enter-from,
.x10-theme-orb-leave-to {
  opacity: 0;
  transform: scale(0.6);
}
</style>
