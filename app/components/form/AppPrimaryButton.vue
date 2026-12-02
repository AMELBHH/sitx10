<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    loading?: boolean
    disabled?: boolean
    icon?: string
    type?: 'button' | 'submit'
  }>(),
  { loading: false, disabled: false, icon: undefined, type: 'button' },
)
const emit = defineEmits<{ click: [] }>()
</script>

<template>
  <v-btn block :type="type" :disabled="loading || disabled" :aria-busy="loading" @click="emit('click')">
    <v-fade-transition mode="out-in">
      <AppLoader v-if="loading" key="loading" small color="on-secondary" />
      <span v-else key="label" class="d-inline-flex align-center ga-2">
        {{ label }}
        <v-icon v-if="icon" :icon="icon" size="20" />
      </span>
    </v-fade-transition>
  </v-btn>
</template>
