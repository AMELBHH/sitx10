<script setup lang="ts">
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { isAlgerianMobile, isEmail } from '~/core/utils/validators'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const FIELDS = ['phone', 'whatsapp', 'email', 'backupPhone', 'deliveryAddress'] as const

const registration = useRegistrationStore()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const contact = registration.registration?.contact
const account = registration.account
const pick = (saved: string | undefined, fallback: string | undefined) => (saved ? saved : (fallback ?? ''))

const form = useTemplateRef('form')
const phone = ref(pick(contact?.phone, account?.phone))
const whatsapp = ref(pick(contact?.whatsapp, account?.phone))
const email = ref(pick(contact?.email, account?.email))
const backupPhone = ref(contact?.backupPhone ?? '')
const deliveryAddress = ref(contact?.deliveryAddress ?? '')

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
  if (!result?.valid) {
    return
  }
  registration.saveSection({
    kind: 'contact',
    phone: phone.value,
    whatsapp: whatsapp.value,
    email: email.value,
    backupPhone: backupPhone.value,
    deliveryAddress: deliveryAddress.value,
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
        :label="req($t('phone'))"
        :rules="[phoneRule]"
        :error-messages="serverError('phone') ?? undefined"
        @update:model-value="clearServerError('phone')"
      />
      <v-text-field
        v-model="whatsapp"
        class="mt-4 x10-ltr"
        type="tel"
        :label="req($t('whatsapp'))"
        :rules="[phoneRule]"
        :error-messages="serverError('whatsapp') ?? undefined"
        @update:model-value="clearServerError('whatsapp')"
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
