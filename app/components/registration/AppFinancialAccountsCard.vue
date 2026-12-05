<script setup lang="ts">
import { mdiBankOutline, mdiEmailOutline, mdiPencilOutline, mdiWalletOutline } from '@mdi/js'
import { institutionLabel } from '~/core/registration/registration.labels'
import type { FinancialAccount, FinancialKind } from '~/core/registration/registration.types'

withDefaults(defineProps<{ accounts: readonly FinancialAccount[]; attached: readonly number[]; editTo?: string | null }>(), {
  editTo: null,
})

const { t } = useI18n()

const ICONS: Readonly<Record<FinancialKind, string>> = {
  ccp: mdiEmailOutline,
  bank: mdiBankOutline,
  other: mdiWalletOutline,
}

const title = (account: FinancialAccount) =>
  account.kind === 'ccp' ? t('finCcp') : institutionLabel(t, account.institutionName)

const numberLabel = (account: FinancialAccount) => (account.kind === 'bank' ? t('finRibNumber') : t('finAccountNumber'))
</script>

<template>
  <AppSectionCard :title="t('financeAccountsTitle')">
    <p v-if="accounts.length === 0" class="text-body-medium text-ink-secondary">{{ t('financeNoAccounts') }}</p>
    <article v-for="account in accounts" :key="account.id" class="x10-account d-flex flex-column ga-2">
      <div class="d-flex align-center ga-3">
        <span class="x10-account__icon d-flex align-center justify-center flex-shrink-0">
          <v-icon :icon="ICONS[account.kind]" size="19" />
        </span>
        <p class="x10-account__title flex-grow-1">{{ title(account) }}</p>
        <AppStatusChip
          :label="attached.includes(account.id) ? t('finProofAdded') : t('finNoProof')"
          :tone="attached.includes(account.id) ? 'success' : 'neutral'"
        />
      </div>
      <AppCopyRow :label="numberLabel(account)" :value="account.accountNumber" />
      <AppCopyRow v-if="account.accountKey" :label="t('paymentCcpKey')" :value="account.accountKey" :copyable="false" />
    </article>
    <AppOutlineLink v-if="editTo" :to="editTo" :label="t('profileEditRequest')" :icon="mdiPencilOutline" />
  </AppSectionCard>
</template>

<style scoped>
.x10-account {
  padding: 12px;
  border: 1px solid rgb(var(--v-theme-border));
  border-radius: 16px;
}

.x10-account__icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background-color: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
}

.x10-account__title {
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 800;
}
</style>
