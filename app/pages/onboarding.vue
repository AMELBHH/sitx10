<script setup lang="ts">
import { useLocale } from 'vuetify'
import { AuthRoutes } from '~/features/auth/auth.routes'
import DiscoverIllustration from '~/features/onboarding/components/illustrations/DiscoverIllustration.vue'
import OffersIllustration from '~/features/onboarding/components/illustrations/OffersIllustration.vue'
import TrustIllustration from '~/features/onboarding/components/illustrations/TrustIllustration.vue'
import OnboardingBackground from '~/features/onboarding/components/OnboardingBackground.vue'
import OnboardingSlide from '~/features/onboarding/components/OnboardingSlide.vue'
import PageDots from '~/features/onboarding/components/PageDots.vue'
import { useAnimationLoop } from '~/features/onboarding/composables/use-animation-loop'
import { useElementSize } from '~/features/onboarding/composables/use-element-size'
import { useOnboarding } from '~/features/onboarding/composables/use-onboarding'
import { usePager } from '~/features/onboarding/composables/use-pager'

definePageMeta({ public: true })

const COUNT = 3
const SLIDES = [
  { title: 'onboarding1Title', body: 'onboarding1Body', illustration: DiscoverIllustration },
  { title: 'onboarding2Title', body: 'onboarding2Body', illustration: OffersIllustration },
  { title: 'onboarding3Title', body: 'onboarding3Body', illustration: TrustIllustration },
] as const

const { isRtl } = useLocale()
const onboarding = useOnboarding()
const loop = useAnimationLoop(8000)
const viewport = useTemplateRef('viewport')
const { width } = useElementSize(viewport)
const pager = usePager(COUNT, width, isRtl)
const { page, index } = pager

const isLast = computed(() => index.value === COUNT - 1)
let finishing = false

const finish = async () => {
  if (finishing) {
    return
  }
  finishing = true
  onboarding.complete()
  await navigateTo(AuthRoutes.login, { replace: true })
}

const next = () => {
  if (isLast.value) {
    finish()
    return
  }
  pager.next()
}

const focusOf = (slide: number) => Math.min(1, Math.max(0, 1 - Math.abs(slide - page.value)))

const slideStyle = (slide: number) => ({
  transform: `translateX(${(slide - page.value) * width.value * (isRtl.value ? -1 : 1)}px)`,
})

const onKey = (event: KeyboardEvent) => {
  const forward = isRtl.value ? 'ArrowLeft' : 'ArrowRight'
  const backward = isRtl.value ? 'ArrowRight' : 'ArrowLeft'
  if (event.key === forward) {
    pager.next()
  }
  if (event.key === backward) {
    pager.previous()
  }
}
</script>

<template>
  <div class="x10-onboarding">
    <OnboardingBackground :page="page" :loop="loop" />
    <div class="x10-onboarding-body d-flex flex-column mx-auto">
      <div class="d-flex justify-end px-4 py-2">
        <v-btn
          variant="text"
          color="primary"
          height="40"
          class="text-label-medium font-weight-bold x10-skip"
          :class="{ 'x10-skip--hidden': isLast }"
          :tabindex="isLast ? -1 : 0"
          @click="finish"
        >
          {{ $t('onboardingSkip') }}
        </v-btn>
      </div>
      <div
        ref="viewport"
        class="x10-viewport flex-grow-1"
        data-x10-no-theme-swipe
        tabindex="0"
        role="region"
        :aria-label="$t(SLIDES[index]!.title)"
        @pointerdown="pager.onPointerDown"
        @pointermove="pager.onPointerMove"
        @pointerup="pager.onPointerUp"
        @pointercancel="pager.onPointerUp"
        @keydown="onKey"
      >
        <div v-for="(slide, slideIndex) in SLIDES" :key="slide.title" class="x10-slide" :style="slideStyle(slideIndex)">
          <OnboardingSlide
            :index="slideIndex"
            :delta="slideIndex - page"
            :title="$t(slide.title)"
            :body="$t(slide.body)"
          >
            <component :is="slide.illustration" :loop="loop" :focus="focusOf(slideIndex)" />
          </OnboardingSlide>
        </div>
      </div>
      <div class="px-6 pt-6 pb-5">
        <PageDots :count="COUNT" :page="page" />
        <v-btn block class="mt-6" @click="next">
          <v-scale-transition mode="out-in" origin="center">
            <span :key="String(isLast)" class="d-inline-flex align-center">
              {{ isLast ? $t('onboardingStart') : $t('next') }}
              <span class="ms-2" />
            </span>
          </v-scale-transition>
        </v-btn>
      </div>
    </div>
  </div>
</template>

<style scoped>
.x10-onboarding {
  position: relative;
  min-height: 100dvh;
  height: 100dvh;
  overflow: hidden;
}

.x10-onboarding-body {
  position: relative;
  height: 100%;
  max-width: 520px;
}

.x10-skip {
  transition: opacity var(--x10-motion-fast);
}

.x10-skip--hidden {
  opacity: 0;
  pointer-events: none;
}

.x10-viewport {
  position: relative;
  overflow: hidden;
  touch-action: pan-y;
  user-select: none;
  outline: none;
}

.x10-slide {
  position: absolute;
  inset: 0;
}
</style>
