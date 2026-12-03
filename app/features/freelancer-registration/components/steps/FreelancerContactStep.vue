<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { isAlgerianMobile, isEmail } from '~/core/utils/validators'
import { SOCIAL_LINK_LABELS } from '~/features/freelancer-registration/freelancer.labels'
import { useFreelancerStore } from '~/features/freelancer-registration/stores/freelancer.store'
import { SOCIAL_LINK_PLATFORMS } from '~/features/freelancer-registration/types/freelancer.types'
import type { SocialLinkPlatform } from '~/features/freelancer-registration/types/freelancer.types'

const FIELDS = ['phone', 'backupPhone', 'email', 'socialLinks'] as const
const URL_PATTERN = /^https?:\/\/\S+\.\S+/i
const URL_HINT = 'https://'

const freelancer = useFreelancerStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const contact = freelancer.registration?.contact
const account = freelancer.account
const pick = (saved: string | undefined, fallback: string | undefined) => (saved ? saved : (fallback ?? ''))

const form = useTemplateRef('form')
const phone = ref(pick(contact?.phone, account?.phone))
const backupPhone = ref(contact?.backupPhone ?? '')
const email = ref(pick(contact?.email, account?.email))
const links = ref<Record<SocialLinkPlatform, string>>(
  Object.fromEntries(SOCIAL_LINK_PLATFORMS.map((platform) => [platform, contact?.socialLinks[platform] ?? ''])) as Record<
    SocialLinkPlatform,
    string
  >,
)

const phoneRule = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') {
    return t('fieldRequired')
  }
  return isAlgerianMobile(text) || text.startsWith('+') || t('phoneInvalid')
}

const optionalPhoneRule = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? phoneRule(value) : true)

const emailRule = (value: unknown) => isEmail(typeof value === 'string' ? value : '') || t('emailInvalid')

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
  if (!result?.valid) {
    return
  }
  freelancer.saveSection({
    kind: 'contact',
    phone: phone.value,
    backupPhone: backupPhone.value,
    email: email.value,
    socialLinks: { ...links.value },
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <AppSectionTitle :title="$t('regContactTitle')" />
      <v-text-field
        v-model="phone"
        class="x10-ltr"
        type="tel"
        :label="req($t('flPhone'))"
        :rules="[phoneRule]"
        :error-messages="serverError('phone') ?? undefined"
        @update:model-value="clearServerError('phone')"
      />
      <v-text-field
        v-model="backupPhone"
        class="mt-4 x10-ltr"
        type="tel"
        :label="$t('flBackupPhone')"
        :rules="[optionalPhoneRule]"
        :error-messages="serverError('backupPhone') ?? undefined"
        @update:model-value="clearServerError('backupPhone')"
      />
      <v-text-field
        v-model="email"
        class="mt-4 x10-ltr"
        type="email"
        :label="req($t('email'))"
        :rules="[emailRule]"
        :error-messages="serverError('email') ?? undefined"
        @update:model-value="clearServerError('email')"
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
