<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { MAX_BRANCHES, MAX_DOMAINS } from '~/features/freelancer-registration/freelancer.catalog'
import { useFreelanceDomains } from '~/features/freelancer-registration/stores/freelance-domains.store'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'

const freelancer = useFreelancerStore()
const catalog = useFreelanceDomains()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const saved = freelancer.registration?.specialties.domains ?? []
const domains = ref<string[]>(saved.map((item) => item.domain))
const branches = ref<Record<string, string[]>>(Object.fromEntries(saved.map((item) => [item.domain, [...item.branches]])))
const showErrors = ref(false)

const domainCodes = computed(() => {
  const codes = catalog.items?.map((item) => item.code) ?? []
  return [...codes, ...domains.value.filter((code) => !codes.includes(code))]
})
const branchCodes = (domain: string) => {
  const codes = catalog.domainOf(domain)?.branches.map((item) => item.code) ?? []
  return [...codes, ...(branches.value[domain] ?? []).filter((code) => !codes.includes(code))]
}
const needsBranch = (domain: string) => branchCodes(domain).length > 0 && (branches.value[domain] ?? []).length === 0
const domainsError = computed(() =>
  serverError('domains') ?? (showErrors.value && domains.value.length === 0 ? t('flDomainsRequired') : null),
)

const setDomains = (value: string[]) => {
  domains.value = value
  branches.value = Object.fromEntries(value.map((code) => [code, branches.value[code] ?? []]))
  clearServerError('domains')
}

const setBranches = (domain: string, value: string[]) => {
  branches.value = { ...branches.value, [domain]: value }
  clearServerError('domains')
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    if (freelancer.didFail('saveSection') && freelancer.failure) {
      handleFailure(freelancer.failure, ['domains'])
    }
  },
)

onMounted(() => {
  catalog.load()
})

const submit = () => {
  if (domains.value.length === 0 || domains.value.some(needsBranch)) {
    showErrors.value = true
    return
  }
  freelancer.saveSection({
    kind: 'specialties',
    domains: domains.value.map((domain) => ({ domain, branches: branches.value[domain] ?? [] })),
  })
}
</script>

<template>
  <AppStepBody required-note>
    <AppErrorView
      v-if="catalog.items === null && catalog.failed"
      :message="$t('flDomainsLoadFailed')"
      :retry-label="$t('retry')"
      @retry="catalog.load()"
    />
    <AppLoader v-else-if="catalog.items === null" class="my-8" />
    <template v-else>
      <AppSectionTitle :title="req($t('flDomainsTitle'))" :subtitle="$t('flDomainsMax', { count: MAX_DOMAINS })" />
      <AppChoiceWrap
        :model-value="domains"
        :options="domainCodes"
        :label-of="catalog.domainLabel"
        :max="MAX_DOMAINS"
        :error-text="domainsError ?? undefined"
        @update:model-value="setDomains"
      />
      <template v-if="domains.length > 0">
        <AppSectionTitle :title="req($t('flBranchesTitle'))" :subtitle="$t('flBranchesMax', { count: MAX_BRANCHES })" />
        <p class="text-body-small mt-0 mb-2">{{ $t('flBranchesUpgrade') }}</p>
        <div v-for="domain in domains" :key="domain" class="mt-4">
          <p class="text-label-large text-primary mb-2">{{ catalog.domainLabel(domain) }}</p>
          <AppChoiceWrap
            :model-value="branches[domain] ?? []"
            :options="branchCodes(domain)"
            :label-of="(code: string) => catalog.branchLabel(domain, code)"
            :max="MAX_BRANCHES"
            :error-text="showErrors && needsBranch(domain) ? $t('flBranchesRequired') : undefined"
            @update:model-value="(value: string[]) => setBranches(domain, value)"
          />
        </div>
      </template>
    </template>
    <template #actions>
      <AppStepActions
        show-back
        :loading="freelancer.isLoadingFor('saveSection')"
        :next-disabled="catalog.items === null"
        @back="freelancer.back()"
        @next="submit"
      />
    </template>
  </AppStepBody>
</template>
