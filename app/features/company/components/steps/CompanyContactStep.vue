<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { isAlgerianMobile, isEmail } from '~/core/utils/validators'
import { useCompanyStore } from '~/features/company/stores/company.store'

const FIELDS = ['phone', 'whatsapp', 'phone2', 'email', 'officialEmail'] as const
const PHONE_CHARS = /[^0-9+ ]/g

type PhoneField = 'phone' | 'whatsapp' | 'phone2'

const company = useCompanyStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const contact = company.profile?.contact
const form = useTemplateRef('form')
const email = contact?.email ?? ''
const officialEmail = ref(contact?.officialEmail ?? '')
const PHONES: Record<PhoneField, Ref<string>> = {
  phone: ref(contact?.phone ?? ''),
  whatsapp: ref(contact?.whatsapp ?? ''),
  phone2: ref(contact?.phone2 ?? ''),
}

const onPhone = (field: PhoneField, value: string) => {
  PHONES[field].value = value.replace(PHONE_CHARS, '').slice(0, 16)
  clearServerError(field)
}

const phoneRule = (required: boolean) => (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') {
    return required ? t('phoneRequired') : true
  }
  return isAlgerianMobile(text) || t('phoneInvalid')
}

const emailRule = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  return text === '' || isEmail(text) || t('emailInvalid')
}

watch(
  () => [company.action, company.status] as const,
  () => {
    if (company.didFail('saveSection') && company.failure) {
      handleFailure(company.failure, FIELDS)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid) {
    return
  }
  company.saveSection({
    kind: 'contact',
    phone: PHONES.phone.value,
    whatsapp: PHONES.whatsapp.value,
    phone2: PHONES.phone2.value,
    email,
    officialEmail: officialEmail.value,
  })
}
</script>

<template>
  <v-form ref="form" validate-on="submit" class="fill-height" @submit.prevent="submit">
    <AppStepBody required-note>
      <v-text-field
        class="mt-4 x10-ltr"
        type="tel"
        :model-value="PHONES.phone.value"
        :label="req($t('officialPhone'))"
        :rules="[phoneRule(true)]"
        :error-messages="serverError('phone') ?? undefined"
        @update:model-value="onPhone('phone', $event)"
      />
      <v-text-field
        class="mt-4 x10-ltr"
        type="tel"
        :model-value="PHONES.whatsapp.value"
        :label="$t('companyWhatsappOptional')"
        :rules="[phoneRule(false)]"
        :error-messages="serverError('whatsapp') ?? undefined"
        @update:model-value="onPhone('whatsapp', $event)"
      />
      <v-text-field
        v-if="company.registered"
        class="mt-4 x10-ltr"
        type="tel"
        :model-value="PHONES.phone2.value"
        :label="$t('companyPhone2')"
        :hint="$t('companyPhoneHint')"
        persistent-hint
        :rules="[phoneRule(false)]"
        :error-messages="serverError('phone2') ?? undefined"
        @update:model-value="onPhone('phone2', $event)"
      />
      <v-text-field
        class="mt-4 x10-ltr"
        :model-value="email"
        :label="req($t('email'))"
        :hint="$t('companyEmailHint')"
        persistent-hint
        readonly
        disabled
        :error-messages="serverError('email') ?? undefined"
      />
      <v-text-field
        v-model="officialEmail"
        class="mt-4 x10-ltr"
        type="email"
        :label="$t('companyOfficialEmail')"
        :rules="[emailRule]"
        :error-messages="serverError('officialEmail') ?? undefined"
        @update:model-value="clearServerError('officialEmail')"
      />
      <template #actions>
        <AppStepActions show-back :loading="company.isLoadingFor('saveSection')" @back="company.back()" @next="submit" />
      </template>
    </AppStepBody>
  </v-form>
</template>
