<script setup lang="ts">
import { mdiBellRing, mdiBullhorn, mdiCheck, mdiShopping, mdiStorefront } from '@mdi/js'
import { alignTo } from '~/features/onboarding/align'
import OnboardingPill from '~/features/onboarding/components/OnboardingPill.vue'
import { useElementSize } from '~/features/onboarding/composables/use-element-size'

const ICONS = [mdiBullhorn, mdiStorefront, mdiShopping]

const props = defineProps<{ loop: number; focus: number }>()
const root = useTemplateRef('root')
const { width, height } = useElementSize(root)

const s = computed(() => Math.min(width.value, height.value))

const cards = computed(() =>
  [2, 1, 0].map((depth) => {
    const bob = Math.sin((props.loop + depth * 0.18) * 2 * Math.PI) * 5
    const enter = (1 - props.focus) * (70 + depth * 40)
    const { left, top, origin } = alignTo(0, 0.25)
    return {
      depth,
      icon: ICONS[depth]!,
      highlighted: depth === 0,
      style: {
        left,
        top,
        width: `${s.value * 0.82}px`,
        opacity: (1 - depth * 0.28) * (0.4 + 0.6 * props.focus),
        transform: `${origin} translateY(${-depth * s.value * 0.085 + bob + enter}px) scale(${1 - depth * 0.07})`,
      },
    }
  }),
)

const pill = computed(() => {
  const { left, top, origin } = alignTo(0, -0.88)
  const scale = 1 + 0.05 * Math.sin(props.loop * 4 * Math.PI)
  return { left, top, opacity: props.focus, transform: `${origin} translateY(${(1 - props.focus) * -40}px) scale(${scale})` }
})
</script>

<template>
  <div ref="root" class="x10-fill d-flex align-center justify-center" aria-hidden="true">
    <div class="position-relative" :style="{ width: `${s}px`, height: `${s}px` }">
      <div
        v-for="card in cards"
        :key="card.depth"
        class="position-absolute x10-card bg-surface rounded-xl pa-4 d-flex align-center"
        :class="{ 'x10-card--highlighted': card.highlighted }"
        :style="card.style"
      >
        <div class="x10-card-icon rounded-circle bg-primary-container d-flex align-center justify-center flex-shrink-0">
          <v-icon :icon="card.icon" color="primary" size="22" />
        </div>
        <div class="flex-grow-1 ms-3">
          <div class="x10-bar x10-bar--title rounded-pill" />
          <div class="x10-bar x10-bar--line rounded-pill mt-2" />
        </div>
        <div
          v-if="card.highlighted"
          class="x10-card-check rounded-circle bg-gold-gradient d-flex align-center justify-center flex-shrink-0 ms-3"
        >
          <v-icon :icon="mdiCheck" color="on-gold" size="18" />
        </div>
      </div>
      <div class="position-absolute" :style="pill">
        <OnboardingPill :icon="mdiBellRing" :label="$t('onboardingNewRequest')" filled />
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-fill {
  position: absolute;
  inset: 0;
}

.x10-card {
  border: 1px solid rgb(var(--v-theme-border));
  box-shadow: 0 10px 24px rgb(0 0 0 / 10%);
}

.x10-card--highlighted {
  border-color: color-mix(in srgb, rgb(var(--v-theme-primary)) 50%, transparent);
  box-shadow: 0 10px 24px color-mix(in srgb, rgb(var(--v-theme-primary)) 18%, transparent);
}

.x10-card-icon {
  width: 44px;
  height: 44px;
}

.x10-card-check {
  width: 32px;
  height: 32px;
}

.x10-bar--title {
  width: 75%;
  height: 10px;
  background-color: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 80%, transparent);
}

.x10-bar--line {
  width: 50%;
  height: 8px;
  background-color: color-mix(in srgb, rgb(var(--v-theme-ink-muted)) 50%, transparent);
}
</style>
