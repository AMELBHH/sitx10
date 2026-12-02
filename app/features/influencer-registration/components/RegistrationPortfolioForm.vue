<script setup lang="ts">
import { mdiCheckCircleOutline, mdiFileUploadOutline } from '@mdi/js'
import { fieldError } from '~/core/errors/failures'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useServerFieldErrors } from '~/core/feedback/use-server-field-errors'
import { pickFile } from '~/core/files/pick-file'
import { acceptOf } from '~/core/utils/file-rules'
import { useRules } from '~/core/validation/rules'
import { PORTFOLIO_FILE_RULES } from '~/features/influencer-registration/registration.catalog'
import { useRegistrationStore } from '~/features/influencer-registration/stores/registration.store'

const FIELDS = ['title', 'description', 'link', 'file'] as const

const emit = defineEmits<{ done: [] }>()

const registration = useRegistrationStore()
const rules = useRules()
const { showRegistrationFailure } = useFailureFeedback()
const { serverError, clearServerError, handleFailure } = useServerFieldErrors()

const form = useTemplateRef('form')
const title = ref('')
const description = ref('')
const link = ref('')
const file = shallowRef<File | null>(null)
const showErrors = ref(false)

const linkRule = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? rules.url(value) : true)

const choose = async () => {
  const picked = await pickFile({ accept: acceptOf(PORTFOLIO_FILE_RULES) })
  if (picked) {
    file.value = picked
  }
}

watch(
  () => registration.status,
  (current, previous) => {
    if (registration.action !== 'addPortfolio' || current === previous) {
      return
    }
    if (current === 'success') {
      emit('done')
      return
    }
    const failure = registration.failure
    if (current !== 'failure' || !failure) {
      return
    }
    if (fieldError(failure, 'file') !== null) {
      showRegistrationFailure(failure)
      return
    }
    handleFailure(failure, FIELDS)
  },
)

const save = async () => {
  const result = await form.value?.validate()
  if (!result?.valid || (file.value === null && link.value.trim() === '')) {
    showErrors.value = true
    return
  }
  registration.addPortfolioItem({ title: title.value, description: description.value, link: link.value }, file.value)
}
</script>

<template>
  <v-form ref="form" validate-on="submit" @submit.prevent="save">
    <p class="text-title-medium mb-4">{{ $t('addPortfolioItem') }}</p>
    <v-text-field
      v-model="title"
      :label="$t('portfolioItemTitle')"
      :rules="[rules.required]"
      :error-messages="serverError('title') ?? undefined"
      @update:model-value="clearServerError('title')"
    />
    <v-text-field
      v-model="link"
      class="mt-4 x10-ltr"
      type="url"
      :label="$t('portfolioItemLink')"
      :rules="[linkRule]"
      :error-messages="serverError('link') ?? undefined"
      @update:model-value="clearServerError('link')"
    />
    <v-btn class="mt-4 text-label-large" variant="outlined" color="primary" block @click="choose">
      <template #prepend>
        <v-icon :icon="file === null ? mdiFileUploadOutline : mdiCheckCircleOutline" />
      </template>
      <span class="text-truncate">{{ file?.name ?? $t('regPortfolioFile') }}</span>
    </v-btn>
    <p v-if="showErrors && file === null && link.trim() === ''" class="text-body-small text-error mt-1 mb-0">
      {{ $t('regPortfolioLinkOrFile') }}
    </p>
    <v-textarea
      v-model="description"
      class="mt-4"
      :label="$t('descriptionOptional')"
      rows="2"
      max-rows="3"
      auto-grow
      :error-messages="serverError('description') ?? undefined"
      @update:model-value="clearServerError('description')"
    />
    <div class="mt-8">
      <AppPrimaryButton type="submit" :label="$t('save')" :loading="registration.isLoadingFor('addPortfolio')" />
    </div>
  </v-form>
</template>
