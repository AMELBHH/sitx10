<script setup lang="ts">
import { AuthRoutes } from '~/features/auth/auth.routes'
import { useAuthStore } from '~/features/auth/stores/auth.store'
import HomeBottomNav from '~/features/home/components/HomeBottomNav.vue'
import HomeHeader from '~/features/home/components/HomeHeader.vue'
import HomeNotifications from '~/features/home/components/HomeNotifications.vue'
import HomeSideMenu from '~/features/home/components/HomeSideMenu.vue'
import type { HomeRole, HomeTab } from '~/features/home/types/home.types'
import { useSupportStore } from '~/features/support/stores/support.store'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { pendingPayment } from '~/features/verification/types/verification.types'

withDefaults(defineProps<{ role: HomeRole; tab: HomeTab; name: string; photo?: string | null; title?: string }>(), {
  photo: null,
  title: undefined,
})

const verification = useVerificationStore()
const support = useSupportStore()
const auth = useAuthStore()

const menuOpen = ref(false)
const notificationsOpen = ref(false)

const noticeCount = computed(
  () =>
    verification.overview.notices.length
    + support.visibleAnnouncements.length
    + (pendingPayment(verification.overview) === null ? 0 : 1),
)

const logout = async () => {
  menuOpen.value = false
  auth.logout()
  await navigateTo(AuthRoutes.login, { replace: true })
}

const REFRESH_EVERY_MS = 60_000
let timer: ReturnType<typeof setInterval> | null = null

const load = async () => {
  support.loadAnnouncements()
  await verification.loadOverview()
  if (verification.settings === null) {
    await verification.loadPaymentSettings()
  }
}

const refresh = () => {
  if (document.visibilityState !== 'visible' || verification.isLoading) {
    return
  }
  load()
}

onMounted(() => {
  load()
  timer = setInterval(refresh, REFRESH_EVERY_MS)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('focus', refresh)
})

onBeforeUnmount(() => {
  if (timer !== null) {
    clearInterval(timer)
  }
  document.removeEventListener('visibilitychange', refresh)
  window.removeEventListener('focus', refresh)
})
</script>

<template>
  <div class="x10-home">
    <div class="x10-home__column">
      <HomeHeader
        :name="name"
        :photo="photo"
        :notice-count="noticeCount"
        @menu="menuOpen = true"
        @notifications="notificationsOpen = true"
      />
      <main class="x10-home__main d-flex flex-column ga-4 px-4 pb-6">
        <h1 v-if="title" class="x10-home__title">{{ title }}</h1>
        <slot />
      </main>
    </div>
    <HomeBottomNav :role="role" :tab="tab" />
    <HomeSideMenu v-model="menuOpen" :role="role" :name="name" :photo="photo" :verified="verification.verified" @logout="logout" />
    <HomeNotifications v-model="notificationsOpen" :empty="noticeCount === 0" />
  </div>
</template>

<style scoped>
.x10-home {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.x10-home__column {
  flex: 1;
  width: 100%;
  max-width: 640px;
  margin-inline: auto;
}

.x10-home__main {
  padding-top: 4px;
}

.x10-home__title {
  margin-top: 10px;
  font-size: 1.625rem;
  font-weight: 800;
  line-height: 1.35;
}
</style>
