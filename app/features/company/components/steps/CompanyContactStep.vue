<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { isAlgerianMobile, isEmail } from '~/core/utils/validators'
import { useCompanyStore } from '~/features/company/stores/company.store'

const FIELDS = ['accountPhoneWhatsapp', 'phone', 'phoneWhatsapp', 'phone2', 'email', 'officialEmail'] as const
const PHONE_CHARS = /[^0-9+ ]/g

type PhoneField = 'phone' | 'phone2'

const company = useCompanyStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const contact = company.profile?.contact
const form = useTemplateRef('form')
const accountPhone = company.account?.phone ?? ''
const email = company.account?.email || (contact?.email ?? '')
const accountPhoneWhatsapp = ref<boolean | null>(contact?.accountPhoneWhatsapp ?? null)
const phoneWhatsapp = ref<boolean | null>(contact?.phoneWhatsapp ?? null)
const officialEmail = ref(contact?.officialEmail ?? '')
const showErrors = ref(false)
const PHONES: Record<PhoneField, Ref<string>> = {
  phone: ref(contact?.phone ?? ''),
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
  if (text === '') {
    return t('fieldRequired')
  }
  return isEmail(text) || t('emailInvalid')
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
  if (!result?.valid || accountPhoneWhatsapp.value === null || phoneWhatsapp.value === null) {
    showErrors.value = true
    return
  }
  const phone = PHONES.phone.value
  company.saveSection({
    kind: 'contact',
    accountPhoneWhatsapp: accountPhoneWhatsapp.value,
    phone,
    phoneWhatsapp: phoneWhatsapp.value,
    whatsapp: accountPhoneWhatsapp.value ? accountPhone : phoneWhatsapp.value ? phone : '',
    phone2: PHONES.phone2.value,
    email,
    officialEmail: officialEmail.value,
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
          :model-value="accountPhone"
          :label="$t('phone')"
          readonly
          disabled
        />
        <AppWhatsappChoice v-model="accountPhoneWhatsapp" :show-error="showErrors" />
      </div>
      <v-text-field
        class="mt-4 x10-ltr"
        type="email"
        :model-value="email"
        :label="$t('email')"
        :hint="$t('companyEmailHint')"
        persistent-hint
        readonly
        disabled
        :error-messages="serverError('email') ?? undefined"
      />
      <AppSectionTitle :title="$t('companyContactInfoTitle')" />
      <div class="d-flex align-start ga-3">
        <v-text-field
          class="flex-grow-1 x10-ltr"
          type="tel"
          :model-value="PHONES.phone.value"
          :label="req($t('phone'))"
          :rules="[phoneRule(true)]"
          :error-messages="serverError('phone') ?? undefined"
          @update:model-value="onPhone('phone', $event)"
        />
        <AppWhatsappChoice v-model="phoneWhatsapp" :show-error="showErrors" />
      </div>
      <v-text-field
        v-model="officialEmail"
        class="mt-4 x10-ltr"
        type="email"
        :label="req($t('email'))"
        :rules="[emailRule]"
        :error-messages="serverError('officialEmail') ?? undefined"
        @update:model-value="clearServerError('officialEmail')"
      />
      <template v-if="company.registered">
        <AppSectionTitle :title="$t('regOptionalContactTitle')" />
        <v-text-field
          class="x10-ltr"
          type="tel"
          :model-value="PHONES.phone2.value"
          :label="$t('companyPhone2')"
          :hint="$t('companyPhoneHint')"
          persistent-hint
          :rules="[phoneRule(false)]"
          :error-messages="serverError('phone2') ?? undefined"
          @update:model-value="onPhone('phone2', $event)"
        />
      </template>
      <template #actions>
        <AppStepActions show-back :loading="company.isLoadingFor('saveSection')" @back="company.back()" @next="submit" />
      </template>
    </AppStepBody>
  </v-form>
</template>
