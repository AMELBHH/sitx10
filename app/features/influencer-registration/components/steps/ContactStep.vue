<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { isAlgerianMobile, isEmail } from '~/core/utils/validators'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const FIELDS = [
  'phone',
  'phoneWhatsapp',
  'email',
  'managerPhone',
  'managerPhoneWhatsapp',
  'managerEmail',
  'backupPhone',
  'deliveryAddress',
] as const

const registration = useRegistrationStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const contact = registration.registration?.contact
const account = registration.account
const pick = (preferred: string | undefined, fallback: string | undefined) => (preferred ? preferred : (fallback ?? ''))

const form = useTemplateRef('form')
const phone = pick(account?.phone, contact?.phone)
const email = pick(account?.email, contact?.email)
const phoneWhatsapp = ref<boolean | null>(contact?.phoneWhatsapp ?? null)
const managerPhone = ref(contact?.managerPhone ?? '')
const managerPhoneWhatsapp = ref<boolean | null>(contact?.managerPhoneWhatsapp ?? null)
const managerEmail = ref(contact?.managerEmail ?? '')
const backupPhone = ref(contact?.backupPhone ?? '')
const deliveryAddress = ref(contact?.deliveryAddress ?? '')
const showErrors = ref(false)

const phoneRule = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') {
    return t('fieldRequired')
  }
  return isAlgerianMobile(text) || text.startsWith('+') || t('phoneInvalid')
}

const optionalPhoneRule = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? phoneRule(value) : true)

const emailRule = (value: unknown) => isEmail(typeof value === 'string' ? value : '') || t('emailInvalid')

watch(
  () => [registration.action, registration.status] as const,
  () => {
    if (registration.didFail('saveSection') && registration.failure) {
      handleFailure(registration.failure, FIELDS)
    }
  },
)

const submit = async () => {
  const result = await form.value?.validate()
  if (!result?.valid || phoneWhatsapp.value === null || managerPhoneWhatsapp.value === null) {
    showErrors.value = true
    return
  }
  registration.saveSection({
    kind: 'contact',
    phone,
    phoneWhatsapp: phoneWhatsapp.value,
    whatsapp: '',
    email,
    managerPhone: managerPhone.value,
    managerPhoneWhatsapp: managerPhoneWhatsapp.value,
    managerEmail: managerEmail.value,
    backupPhone: backupPhone.value,
    deliveryAddress: deliveryAddress.value,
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
          :label="$t('phone')"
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
      <AppSectionTitle :title="$t('regManagerContactTitle')" />
      <div class="d-flex align-start ga-3">
        <v-text-field
          v-model="managerPhone"
          class="flex-grow-1 x10-ltr"
          type="tel"
          :label="req($t('phone'))"
          :rules="[phoneRule]"
          :error-messages="serverError('managerPhone') ?? undefined"
          @update:model-value="clearServerError('managerPhone')"
        />
        <AppWhatsappChoice v-model="managerPhoneWhatsapp" :show-error="showErrors" />
      </div>
      <v-text-field
        v-model="managerEmail"
        class="mt-4 x10-ltr"
        type="email"
        :label="req($t('email'))"
        :rules="[emailRule]"
        :error-messages="serverError('managerEmail') ?? undefined"
        @update:model-value="clearServerError('managerEmail')"
      />
      <AppSectionTitle :title="$t('regOptionalContactTitle')" />
      <v-text-field
        v-model="backupPhone"
        class="x10-ltr"
        type="tel"
        :label="$t('regBackupPhone')"
        :rules="[optionalPhoneRule]"
        :error-messages="serverError('backupPhone') ?? undefined"
        @update:model-value="clearServerError('backupPhone')"
      />
      <v-textarea
        v-model="deliveryAddress"
        class="mt-4"
        :label="$t('regDeliveryAddress')"
        :placeholder="$t('regDeliveryAddressHint')"
        persistent-placeholder
        rows="2"
        max-rows="3"
        auto-grow
        counter="255"
        maxlength="255"
        :error-messages="serverError('deliveryAddress') ?? undefined"
        @update:model-value="clearServerError('deliveryAddress')"
      />
      <template #actions>
        <AppStepActions
          show-back
          :loading="registration.isLoadingFor('saveSection')"
          @back="registration.back()"
          @next="submit"
        />
      </template>
    </AppStepBody>
  </v-form>
</template>
