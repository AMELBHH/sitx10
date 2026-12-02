<script setup lang="ts">
import { platformLabel } from '~/core/registration/registration.labels'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { req } from '~/core/utils/text'
import { useRules } from '~/core/validation/rules'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'
import type { SocialAccount } from '~/features/influencer-registration/types/registration.types'

const FIELDS = ['accountName', 'followers'] as const

const props = defineProps<{ account: SocialAccount }>()
const emit = defineEmits<{ done: [] }>()

const registration = useRegistrationStore()
const rules = useRules()
const { t } = useI18n()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const form = useTemplateRef('form')
const name = ref(props.account.accountName !== '' ? props.account.accountName : props.account.username)
const followers = ref(props.account.followers > 0 ? String(props.account.followers) : '')

const onFollowers = (value: string) => {
  followers.value = value.replace(/\D/g, '')
  clearServerError('followers')
}

const followersRule = (value: unknown) => (Number.parseInt(String(value ?? ''), 10) > 0 ? true : t('fieldRequired'))

watch(
  () => registration.status,
  (current, previous) => {
    if (registration.action !== 'updateSocial' || current === previous) {
      return
    }
    if (current === 'success') {
      emit('done')
    }
    else if (current === 'failure' && registration.failure) {
      handleFailure(registration.failure, FIELDS)
    }
  },
)

const save = async () => {
  const result = await form.value?.validate()
  if (!result?.valid) {
    return
  }
  registration.updateSocialAccount(props.account.id, name.value, Number.parseInt(followers.value, 10) || 0)
}
</script>

<template>
  <v-form ref="form" validate-on="submit" @submit.prevent="save">
    <p class="text-title-medium ma-0">{{ platformLabel($t, account.platform) }}</p>
    <p class="text-body-small mt-1 mb-0" dir="ltr">{{ account.url }}</p>
    <p class="text-body-small mt-2 mb-4">{{ $t('regSocialNeedsDetails') }}</p>
    <v-text-field
      v-model="name"
      :label="req($t('accountName'))"
      :rules="[rules.required]"
      :error-messages="serverError('accountName') ?? undefined"
      @update:model-value="clearServerError('accountName')"
    />
    <v-text-field
      class="mt-4 x10-ltr"
      inputmode="numeric"
      :model-value="followers"
      :label="req($t('followers'))"
      :rules="[followersRule]"
      :error-messages="serverError('followers') ?? undefined"
      @update:model-value="onFollowers"
    />
    <div class="mt-8">
      <AppPrimaryButton type="submit" :label="$t('save')" :loading="registration.isLoadingFor('updateSocial')" />
    </div>
  </v-form>
</template>
