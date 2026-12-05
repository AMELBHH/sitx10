<script setup lang="ts">
defineProps<{ to: string }>()

const query = ref('')

const search = async (to: string) => {
  const text = query.value.trim()
  await navigateTo(text === '' ? to : { path: to, query: { q: text } })
}
</script>

<template>
  <AppSearchField v-model="query" :label="$t('search')" :placeholder="$t('search')" @submit="search(to)" />
</template>
