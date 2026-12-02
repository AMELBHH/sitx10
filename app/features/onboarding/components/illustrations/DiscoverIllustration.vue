<script setup lang="ts">
import { mdiAccountSearch, mdiBrush, mdiCamera, mdiCheck, mdiCheckDecagram, mdiGamepadVariant, mdiMicrophone, mdiMusicNote, mdiVideo } from '@mdi/js'
import { useLocale } from 'vuetify'
import { alignTo } from '~/features/onboarding/align'
import OnboardingPill from '~/features/onboarding/components/OnboardingPill.vue'
import { useElementSize } from '~/features/onboarding/composables/use-element-size'

const NICHES = [mdiCamera, mdiMicrophone, mdiVideo, mdiBrush, mdiMusicNote, mdiGamepadVariant]
const RINGS = [0.62, 0.92]

const props = defineProps<{ loop: number; focus: number }>()
const { isRtl } = useLocale()
const root = useTemplateRef('root')
const { width, height } = useElementSize(root)

const s = computed(() => Math.min(width.value, height.value))
const grow = computed(() => 0.7 + 0.3 * props.focus)

const center = (size: number, transform = '') => ({
  width: `${size}px`,
  height: `${size}px`,
  transform: `translate(-50%, -50%) ${transform}`,
})

const avatars = computed(() =>
  NICHES.map((icon, i) => {
    const outer = i % 2 === 0
    const direction = outer ? 1 : -1
    const angle = (i / NICHES.length) * 2 * Math.PI + props.loop * 2 * Math.PI * direction * 0.5
    const radius = s.value * (outer ? 0.46 : 0.31) * grow.value
    const size = s.value * 0.15
    return {
      icon,
      size,
      verified: i % 3 === 0,
      style: center(size, `translate(${Math.cos(angle) * radius}px, ${Math.sin(angle) * radius}px)`),
    }
  }),
)

const pulse = computed(() => 1 + 0.04 * Math.sin(props.loop * 4 * Math.PI))

const pill = computed(() => {
  const { left, top, origin } = alignTo(isRtl.value ? -0.85 : 0.85, -0.95)
  return { left, top, opacity: props.focus, transform: `${origin} translateY(${Math.sin(props.loop * 2 * Math.PI) * 6}px)` }
})
</script>

<template>
  <div ref="root" class="x10-fill d-flex align-center justify-center" aria-hidden="true">
    <div class="position-relative" :style="{ width: `${s}px`, height: `${s}px` }">
      <div
        v-for="ring in RINGS"
        :key="ring"
        class="x10-centered rounded-circle x10-ring"
        :style="center(s * ring * grow)"
      />
      <div
        class="x10-centered rounded-circle bg-gold-gradient d-flex align-center justify-center x10-core"
        :style="{ ...center(s * 0.3, `scale(${pulse * grow})`), boxShadow: `0 0 ${s * 0.14}px var(--x10-glow)` }"
      >
        <v-icon :icon="mdiAccountSearch" color="on-gold" :size="s * 0.13" />
      </div>
      <div v-for="(avatar, index) in avatars" :key="index" class="x10-centered" :style="avatar.style">
        <div class="x10-avatar rounded-circle bg-surface d-flex align-center justify-center fill-height">
          <v-icon :icon="avatar.icon" color="primary" :size="avatar.size * 0.45" />
        </div>
        <div
          v-if="avatar.verified"
          class="x10-badge rounded-circle bg-gold d-flex align-center justify-center"
          :style="{ width: `${avatar.size * 0.38}px`, height: `${avatar.size * 0.38}px` }"
        >
          <v-icon :icon="mdiCheck" color="on-gold" :size="avatar.size * 0.24" />
        </div>
      </div>
      <div class="position-absolute" :style="pill">
        <OnboardingPill :icon="mdiCheckDecagram" :label="$t('onboardingVerified')" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-fill {
  position: absolute;
  inset: 0;
}

.x10-centered {
  position: absolute;
  left: 50%;
  top: 50%;
}

.x10-ring {
  border: 1px solid rgb(var(--v-theme-border));
}

.x10-core {
  --x10-glow: color-mix(in srgb, rgb(var(--v-theme-primary)) 45%, transparent);
}

.x10-avatar {
  border: 1px solid color-mix(in srgb, rgb(var(--v-theme-primary)) 35%, transparent);
  box-shadow: 0 6px 14px rgb(0 0 0 / 12%);
}

.x10-badge {
  position: absolute;
  inset-inline-end: -2px;
  bottom: -2px;
  border: 2px solid rgb(var(--v-theme-background));
}
</style>
