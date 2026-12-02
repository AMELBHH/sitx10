<script setup lang="ts">
import { mdiBankOutline, mdiCheckCircleOutline, mdiDeleteOutline } from '@mdi/js'
import { institutionLabel } from '~/core/registration/registration.labels'
import type { FinancialAccount } from '~/core/registration/registration.types'
import { ltr } from '~/core/utils/text'

const props = defineProps<{
  account: FinancialAccount
  hasProof: boolean
  busy: boolean
  disabled: boolean
}>()
const emit = defineEmits<{ delete: [] }>()

const { t } = useI18n()

const subtitle = computed(() =>
  props.hasProof ? `${ltr(props.account.accountNumber)} · ${t('finProofAdded')}` : ltr(props.account.accountNumber),
)
</script>

<template>
  <AppItemCard
    :icon="hasProof ? mdiCheckCircleOutline : mdiBankOutline"
    :highlight="hasProof ? 'success' : undefined"
    :title="institutionLabel($t, account.institutionName)"
    :subtitle="subtitle"
  >
    <template #trailing>
      <AppLoader v-if="busy" small class="ma-3" />
      <v-btn
        v-else
        :icon="mdiDeleteOutline"
        :aria-label="$t('delete')"
        :title="$t('delete')"
        :disabled="disabled"
        variant="text"
        color="on-surface"
        height="40"
        @click="emit('delete')"
      />
    </template>
  </AppItemCard>
</template>
