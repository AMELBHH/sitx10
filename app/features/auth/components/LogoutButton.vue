<script setup lang="ts">
import { mdiLogout } from '@mdi/js'
import { AuthRoutes } from '~/features/auth/auth.routes'
import { useAuthStore } from '~/features/auth/stores/auth.store'

const auth = useAuthStore()

const logout = async () => {
  auth.logout()
  await navigateTo(AuthRoutes.login, { replace: true })
}
</script>

<template>
  <v-tooltip :text="$t('logout')" location="bottom">
    <template #activator="{ props }">
      <v-btn
        v-bind="props"
        :icon="mdiLogout"
        :aria-label="$t('logout')"
        variant="text"
        color="on-surface"
        height="40"
        @click="logout"
      />
    </template>
  </v-tooltip>
</template>
