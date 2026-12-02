<script setup lang="ts">
const emit = defineEmits<{ tap: [] }>()
</script>

<template>
  <p class="text-body-small">
    {{ $t('upgradePrefix') }}
    <a
      class="text-primary font-weight-bold cursor-pointer"
      role="button"
      tabindex="0"
      @click="emit('tap')"
      @keydown.enter="emit('tap')"
    >{{ $t('upgradeTapHere') }}</a>
  </p>
</template>
