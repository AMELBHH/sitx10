<script setup lang="ts">
import { mdiDeleteOutline, mdiImageMultipleOutline, mdiLink, mdiPaperclip, mdiPlus } from '@mdi/js'
import RegistrationPortfolioForm from '~/features/influencer-registration/components/RegistrationPortfolioForm.vue'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const registration = useRegistrationStore()
const sheet = ref(false)
</script>

<template>
  <div class="d-flex flex-column pt-3">
    <AppEmptyHint v-if="registration.portfolio.length === 0" :icon="mdiImageMultipleOutline" :text="$t('portfolioEmpty')" />
    <div v-else class="d-flex flex-column ga-3">
      <AppItemCard
        v-for="item in registration.portfolio"
        :key="item.id"
        :icon="item.fileName !== '' ? mdiPaperclip : mdiLink"
        :title="item.title"
        :subtitle="item.fileName !== '' ? item.fileName : item.link"
      >
        <template #trailing>
          <AppLoader v-if="registration.isLoadingFor('deletePortfolio', item.id)" small class="ma-3" />
          <v-btn
            v-else
            :icon="mdiDeleteOutline"
            :aria-label="$t('delete')"
            :title="$t('delete')"
            :disabled="registration.isLoading"
            variant="text"
            color="on-surface"
            height="40"
            @click="registration.deletePortfolioItem(item.id)"
          />
        </template>
      </AppItemCard>
    </div>
    <div>
      <v-btn
        variant="text"
        color="primary"
        height="40"
        class="text-label-medium font-weight-bold mt-2"
        :prepend-icon="mdiPlus"
        @click="sheet = true"
      >
        {{ $t('addPortfolioItem') }}
      </v-btn>
    </div>
    <AppFormSheet v-model="sheet">
      <RegistrationPortfolioForm v-if="sheet" @done="sheet = false" />
    </AppFormSheet>
  </div>
</template>
