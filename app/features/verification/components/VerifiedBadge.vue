<script setup lang="ts">
import { mdiCheckDecagram } from '@mdi/js'

withDefaults(defineProps<{ size?: number }>(), { size: 20 })
</script>

<template>
  <v-icon
    :icon="mdiCheckDecagram"
    :size="size"
    color="#1D9BF0"
    role="img"
    :aria-label="$t('verifiedAccount')"
    :title="$t('verifiedAccount')"
  />
</template>
