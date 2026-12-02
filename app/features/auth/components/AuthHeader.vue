<script setup lang="ts">
withDefaults(defineProps<{ title: string; subtitle?: string; icon?: string }>(), {
  subtitle: undefined,
  icon: undefined,
})
</script>

<template>
  <div class="d-flex flex-column text-center">
    <div class="d-flex justify-center">
      <img v-if="!icon" src="/images/logo.png" :alt="$t('appName')" class="x10-auth-logo">
      <div v-else class="x10-auth-icon d-flex align-center justify-center rounded-circle bg-surface-high">
        <v-icon :icon="icon" color="primary" size="36" />
      </div>
    </div>
    <h1 class="text-headline-medium mt-6">{{ title }}</h1>
    <p v-if="subtitle" class="text-body-medium text-ink-muted mt-2">{{ subtitle }}</p>
  </div>
</template>

<style scoped>
.x10-auth-logo {
  height: 72px;
  width: auto;
}

.x10-auth-icon {
  width: 80px;
  height: 80px;
}
</style>
