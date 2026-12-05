<script setup lang="ts">
import { mdiFileDocumentOutline, mdiLinkVariant, mdiPlayBoxOutline } from '@mdi/js'

type PortfolioEntry = {
  readonly id: number
  readonly title: string
  readonly link: string
  readonly fileName: string
  readonly fileUrl: string | null
}

defineProps<{ items: readonly PortfolioEntry[] }>()

const IMAGE = /\.(?:jpe?g|png|webp|gif|heic)$/i
const VIDEO = /\.(?:mp4|mov|webm|m4v)$/i

const isImage = (item: PortfolioEntry) => item.fileUrl !== null && IMAGE.test(item.fileName)

const iconOf = (item: PortfolioEntry) => {
  if (item.fileName === '') {
    return mdiLinkVariant
  }
  return VIDEO.test(item.fileName) ? mdiPlayBoxOutline : mdiFileDocumentOutline
}

const hostOf = (link: string) => {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  }
  catch {
    return link
  }
}

const titleOf = (item: PortfolioEntry) => item.title || item.fileName || hostOf(item.link)
</script>

<template>
  <div class="x10-portfolio">
    <component
      :is="item.link ? 'a' : 'div'"
      v-for="item in items"
      :key="item.id"
      :href="item.link || undefined"
      :target="item.link ? '_blank' : undefined"
      :rel="item.link ? 'noopener noreferrer' : undefined"
      class="x10-portfolio__item d-flex flex-column ga-2"
    >
      <span class="x10-portfolio__thumb d-flex align-center justify-center">
        <AppAuthImage v-if="isImage(item)" :url="item.fileUrl" :radius="14" />
        <v-icon v-else :icon="iconOf(item)" size="24" />
      </span>
      <span class="x10-portfolio__title text-truncate">{{ titleOf(item) }}</span>
    </component>
  </div>
</template>

<style scoped>
.x10-portfolio {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.x10-portfolio__item {
  min-width: 0;
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
}

a.x10-portfolio__item:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
  border-radius: 14px;
}

.x10-portfolio__thumb {
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 14px;
  background-color: rgb(var(--v-theme-surface-high));
  color: rgb(var(--v-theme-ink-muted));
}

.x10-portfolio__title {
  font-size: 0.75rem;
  font-weight: 700;
}
</style>
