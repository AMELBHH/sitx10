<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { isAlgerianMobile } from '~/core/utils/validators'
import { SOCIAL_LINK_LABELS } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { SOCIAL_LINK_PLATFORMS } from '~/features/freelancer-registration/types/freelancer.types'
import type { SocialLinkPlatform } from '~/features/freelancer-registration/types/freelancer.types'

const FIELDS = ['phone', 'phoneWhatsapp', 'backupPhone', 'email', 'socialLinks'] as const
const URL_PATTERN = /^https?:\/\/\S+\.\S+/i
const URL_HINT = 'https://'

const freelancer = useFreelancerStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const contact = freelancer.registration?.contact
const account = freelancer.account
const pick = (preferred: string | undefined, fallback: string | undefined) => (preferred ? preferred : (fallback ?? ''))

const form = useTemplateRef('form')
const phone = pick(account?.phone, contact?.phone)
const email = pick(account?.email, contact?.email)
const phoneWhatsapp = ref<boolean | null>(contact?.phoneWhatsapp ?? null)
const backupPhone = ref(contact?.backupPhone ?? '')
const showErrors = ref(false)
const links = ref<Record<SocialLinkPlatform, string>>(
  Object.fromEntries(SOCIAL_LINK_PLATFORMS.map((platform) => [platform, contact?.socialLinks[platform] ?? ''])) as Record<
    SocialLinkPlatform,
    string
  >,
)

const optionalPhoneRule = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  return text === '' || isAlgerianMobile(text) || text.startsWith('+') || t('phoneInvalid')
}

const linkRule = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  return text === '' || URL_PATTERN.test(text) || t('urlInvalid')
}

watch(
  () => [freelancer.action, freelancer.status] as const,
  () => {
    if (freelancer.didFail('saveSection') && freelancer.failure) {
      handleFailure(freelancer.failure, FIELDS)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid || phoneWhatsapp.value === null) {
    showErrors.value = true
    return
  }
  freelancer.saveSection({
    kind: 'contact',
    phone,
    phoneWhatsapp: phoneWhatsapp.value,
    backupPhone: backupPhone.value,
    email,
    socialLinks: { ...links.value },
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <AppSectionTitle :title="$t('regRegistrantContactTitle')" />
      <div class="d-flex align-start ga-3">
        <v-text-field
          class="flex-grow-1 x10-ltr"
          type="tel"
          :model-value="phone"
          :label="$t('flPhone')"
          readonly
          disabled
          :error-messages="serverError('phone') ?? undefined"
        />
        <AppWhatsappChoice v-model="phoneWhatsapp" :show-error="showErrors" />
      </div>
      <v-text-field
        class="mt-4 x10-ltr"
        type="email"
        :model-value="email"
        :label="$t('email')"
        readonly
        disabled
        :error-messages="serverError('email') ?? undefined"
      />
      <AppSectionTitle :title="$t('regOptionalContactTitle')" />
      <v-text-field
        v-model="backupPhone"
        class="x10-ltr"
        type="tel"
        :label="$t('flBackupPhone')"
        :rules="[optionalPhoneRule]"
        :error-messages="serverError('backupPhone') ?? undefined"
        @update:model-value="clearServerError('backupPhone')"
      />
      <AppSectionTitle :title="$t('flSocialTitle')" :subtitle="$t('flSocialHint')" />
      <v-text-field
        v-for="(platform, index) in SOCIAL_LINK_PLATFORMS"
        :key="platform"
        v-model="links[platform]"
        :class="['x10-ltr', { 'mt-4': index > 0 }]"
        type="url"
        inputmode="url"
        :placeholder="URL_HINT"
        :label="SOCIAL_LINK_LABELS[platform]"
        :rules="[linkRule]"
        :error-messages="index === 0 ? (serverError('socialLinks') ?? undefined) : undefined"
        @update:model-value="clearServerError('socialLinks')"
      />
      <template #actions>
        <AppStepActions
          show-back
          :loading="freelancer.isLoadingFor('saveSection')"
          @back="freelancer.back()"
          @next="submit"
        />
      </template>
    </AppStepBody>
  </v-form>
</template>
