<script setup lang="ts">
import { mdiPencilOutline } from '@mdi/js'

withDefaults(
  defineProps<{
    name: string
    subtitle?: string
    photo?: string | null
    square?: boolean
    bio?: string
    editTo?: string | null
  }>(),
  { subtitle: '', photo: null, square: false, bio: '', editTo: null },
)
</script>

<template>
  <section class="x10-profile-header x10-reveal d-flex flex-column align-center ga-3 text-center">
    <AppInitialAvatar :name="name" :url="photo" :size="84" :square="square" />
    <div>
      <h1 class="x10-profile-header__name">{{ name }}</h1>
      <p v-if="subtitle && subtitle !== name" class="x10-profile-header__subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.chips" class="d-flex flex-wrap justify-center ga-2">
      <slot name="chips" />
    </div>
    <p v-if="bio" class="x10-profile-header__bio">{{ bio }}</p>
    <AppOutlineLink v-if="editTo" :to="editTo" :label="$t('profileEditRequest')" :icon="mdiPencilOutline" />
  </section>
</template>

<style scoped>
.x10-profile-header {
  margin-top: 8px;
  padding: 18px 16px 16px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 22px;
  background-color: rgb(var(--v-theme-surface));
}

.x10-profile-header__name {
  font-size: 1.375rem;
  font-weight: 800;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.x10-profile-header__subtitle {
  margin-top: 2px;
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.8125rem;
}

.x10-profile-header__bio {
  color: rgb(var(--v-theme-ink-secondary));
  font-size: 0.84375rem;
  line-height: 1.7;
  white-space: pre-line;
}
</style>
