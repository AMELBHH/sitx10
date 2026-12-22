<script setup lang="ts">
import { mdiCheckCircle, mdiClose, mdiImagePlus, mdiLinkPlus, mdiNoteEditOutline, mdiFileUploadOutline } from '@mdi/js'
import { useFailureFeedback } from '~/core/feedback/use-failure-feedback'
import { useSnackbar } from '~/core/feedback/use-snackbar'
import { pickPhoto } from '~/core/files/pickers'
import { useDocumentPicker } from '~/core/files/use-document-picker'
import { checkFile, FILE_RULES } from '~/core/utils/file-rules'
import type { FileRules } from '~/core/utils/file-rules'
import { formatDay } from '~/core/utils/schema'
import { AuthRoutes } from '~/features/auth/auth.routes'
import { useCategoryCatalog } from '~/features/catalog/category-catalog.store'
import { LANGUAGES, OTHER_LANGUAGE } from '~/features/influencer-registration/registration.catalog'
import { languageKey, LEVEL_LABELS } from '~/features/influencer-registration/registration.labels'
import type { LanguageLevel } from '~/features/influencer-registration/types/registration.types'
import {
  correctionChoices,
  correctionDocumentTypes,
  correctionInstitutions,
  correctionMaxChoices,
  correctionProofTypes,
} from '~/features/verification/correction.options'
import VerificationNoticeFrame from '~/features/verification/components/VerificationNoticeFrame.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'
import { correctionKindOf, isCompanyTarget } from '~/features/verification/types/verification.types'
import type { Correction, CorrectionTarget } from '~/features/verification/types/verification.types'

const LEVELS: readonly LanguageLevel[] = ['basic', 'good', 'advanced']

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const snackbar = useSnackbar()
const { showFailure } = useFailureFeedback()
const { pick } = useDocumentPicker()
const verification = useVerificationStore()

const target = computed((): CorrectionTarget | null => {
  const { context, contextId, field } = route.query
  if (typeof context !== 'string' || typeof field !== 'string') {
    return null
  }
  const unlock = verification.overview.unlocks.find(
    (item) => item.context === context && item.contextId === Number(contextId) && item.field === field,
  )
  return unlock
    ? { context: unlock.context, contextId: unlock.contextId, field: unlock.field, note: unlock.note, oldValue: unlock.oldValue }
    : null
})

const kind = computed(() => (target.value ? correctionKindOf(target.value.field) : 'text'))
const saving = computed(() => verification.isLoadingFor('submitCorrection'))
const ready = ref(false)

const text = ref('')
const accountNumber = ref('')
const accountKey = ref('')
const otherLanguage = ref('')
const links = ref<string[]>([''])
const selected = ref<string[]>([])
const levels = ref<Record<string, LanguageLevel>>({})
const date = ref<Date | null>(null)
const choice = ref<string | null>(null)
const proofType = ref<string | null>(null)
const file = shallowRef<File | null>(null)

const catalog = useCategoryCatalog()
const choices = computed(() =>
  target.value ? correctionChoices(target.value.field, t, locale.value === 'ar', catalog) : [],
)
const maxChoices = computed(() => (target.value ? correctionMaxChoices(target.value.field) : 1))
const documentTypes = computed(() => correctionDocumentTypes(target.value ? isCompanyTarget(target.value) : false, t))
const institutions = computed(() => correctionInstitutions(t))
const proofTypes = computed(() => correctionProofTypes(target.value ? isCompanyTarget(target.value) : false, t))
const currentValue = computed(() => {
  const old = target.value?.oldValue
  return typeof old === 'string' && old !== '' && kind.value !== 'choice' ? old : null
})

const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}

const prefill = (current: CorrectionTarget) => {
  const old = current.oldValue
  switch (correctionKindOf(current.field)) {
    case 'text':
    case 'multiline':
    case 'number':
      text.value = old === null || old === undefined ? '' : String(old)
      break
    case 'date':
      date.value = typeof old === 'string' && old !== '' ? new Date(`${old}T00:00:00`) : null
      break
    case 'choice':
      choice.value = typeof old === 'string' && old !== '' ? old : null
      break
    case 'multiChoice':
      selected.value = Array.isArray(old) ? old.map(String) : []
      break
    case 'languages':
      for (const item of Array.isArray(old) ? old.map(record) : []) {
        const code = String(item.code ?? '')
        const level = LEVELS.find((value) => value === item.level)
        if (code !== '' && level) {
          levels.value = { ...levels.value, [code]: level }
        }
        if (code === OTHER_LANGUAGE) {
          otherLanguage.value = String(item.name ?? '')
        }
      }
      break
    case 'links': {
      const urls = Array.isArray(old) ? old.map((item) => String(record(item).url ?? '')).filter((url) => url !== '') : []
      links.value = urls.length > 0 ? urls : ['']
      break
    }
    default:
      break
  }
}

const toggleChoice = (value: string) => {
  if (selected.value.includes(value)) {
    selected.value = selected.value.filter((item) => item !== value)
  }
  else if (selected.value.length < maxChoices.value) {
    selected.value = [...selected.value, value]
  }
}

const setLevel = (code: string, level: LanguageLevel) => {
  levels.value = levels.value[code] === level
    ? Object.fromEntries(Object.entries(levels.value).filter(([key]) => key !== code))
    : { ...levels.value, [code]: level }
}

const accept = (picked: File | null, rules: FileRules) => {
  if (picked === null) {
    return
  }
  const check = checkFile(rules, picked)
  if (check === 'badExtension') {
    snackbar.showError(t('fileBadExtension'))
  }
  else if (check === 'tooLarge') {
    snackbar.showError(t('fileTooLarge'))
  }
  else {
    file.value = picked
  }
}

const choosePhoto = async () => accept(await pickPhoto('gallery'), FILE_RULES.images)
const chooseDocument = async () => accept(await pick(), FILE_RULES.documents)

const build = (): Correction | null => {
  const value = text.value.trim()
  switch (kind.value) {
    case 'text':
    case 'multiline':
    case 'number':
      return value === '' ? null : { kind: 'value', value }
    case 'date':
      return date.value === null ? null : { kind: 'value', value: formatDay(date.value) }
    case 'choice':
      return choice.value === null ? null : { kind: 'value', value: choice.value }
    case 'multiChoice':
      return selected.value.length === 0 ? null : { kind: 'value', value: selected.value }
    case 'languages': {
      const entries = Object.entries(levels.value)
      return entries.length === 0
        ? null
        : {
            kind: 'value',
            value: entries.map(([code, level]) =>
              code === OTHER_LANGUAGE ? { code, level, name: otherLanguage.value.trim() } : { code, level },
            ),
          }
    }
    case 'links': {
      const urls = links.value.map((url) => url.trim()).filter((url) => url !== '')
      return urls.length === 0 ? null : { kind: 'value', value: urls.map((url) => ({ url })) }
    }
    case 'photo':
      return file.value === null ? null : { kind: 'photo', image: file.value }
    case 'document':
      return file.value === null || choice.value === null ? null : { kind: 'document', type: choice.value, file: file.value }
    case 'socialAccount':
      return value === '' ? null : { kind: 'socialAccount', url: value }
    case 'financialAccount':
      return choice.value === null || accountNumber.value.trim() === '' || proofType.value === null || file.value === null
        ? null
        : {
            kind: 'financialAccount',
            institution: choice.value,
            accountNumber: accountNumber.value.trim(),
            accountKey: accountKey.value.trim(),
            proofType: proofType.value,
            proof: file.value,
          }
  }
}

const save = async () => {
  const current = target.value
  const correction = build()
  if (current === null) {
    return
  }
  if (correction === null) {
    snackbar.showError(t('fieldRequired'))
    return
  }
  await verification.submitCorrection(current, correction)
  if (verification.didSucceed('submitCorrection')) {
    snackbar.showSuccess(t('correctionSaved'))
    await verification.loadOverview()
    router.back()
    return
  }
  if (verification.failure !== null) {
    showFailure(verification.failure)
  }
}

onMounted(async () => {
  catalog.load()
  if (target.value === null) {
    await verification.loadOverview()
  }
  const current = target.value
  if (current === null) {
    await navigateTo(AuthRoutes.splash, { replace: true })
    return
  }
  prefill(current)
  ready.value = true
})
</script>

<template>
  <div class="x10-screen x10-form-motion">
    <AppTopBar :title="t('correctionTitle')" />
    <AppSkeletonForm v-if="!ready || target === null" :fields="3" />
    <div v-else class="x10-content d-flex flex-column ga-4 px-6 py-5">
      <VerificationNoticeFrame :icon="mdiNoteEditOutline">
        <p class="x10-pre-line">{{ target.note }}</p>
      </VerificationNoticeFrame>
      <p v-if="currentValue" class="text-body-small text-ink-muted">{{ t('correctionCurrentValue', { value: currentValue }) }}</p>

      <fieldset :disabled="saving" class="x10-plain-fieldset d-flex flex-column ga-3">
        <v-text-field v-if="kind === 'text'" v-model="text" :label="t('correctionNewValue')" />
        <v-textarea v-else-if="kind === 'multiline'" v-model="text" :label="t('correctionNewValue')" rows="3" auto-grow />
        <v-text-field
          v-else-if="kind === 'number'"
          v-model="text"
          :label="t('correctionNewValue')"
          inputmode="numeric"
          class="x10-ltr"
          dir="ltr"
        />
        <AppDateField
          v-else-if="kind === 'date'"
          v-model="date"
          :label="t('correctionPickDate')"
          :min="new Date(1900, 0, 1)"
          :max="new Date()"
        />
        <v-select
          v-else-if="kind === 'choice'"
          v-model="choice"
          :items="choices"
          item-title="title"
          item-value="value"
          :label="t('correctionNewValue')"
        />
        <template v-else-if="kind === 'multiChoice'">
          <p class="text-body-small text-ink-muted">{{ t('correctionMaxChoices', { count: maxChoices }) }}</p>
          <div class="d-flex flex-wrap ga-2">
            <v-chip
              v-for="option in choices"
              :key="option.value"
              :text="option.title"
              :color="selected.includes(option.value) ? 'primary-container' : 'surface-high'"
              :disabled="!selected.includes(option.value) && selected.length >= maxChoices"
              :aria-pressed="selected.includes(option.value)"
              variant="flat"
              @click="toggleChoice(option.value)"
            />
          </div>
        </template>
        <template v-else-if="kind === 'languages'">
          <div v-for="code in LANGUAGES" :key="code">
            <p class="text-title-small mb-1">{{ t(languageKey(code)) }}</p>
            <div class="d-flex flex-wrap ga-2">
              <v-chip
                v-for="level in LEVELS"
                :key="level"
                :text="t(LEVEL_LABELS[level])"
                :color="levels[code] === level ? 'primary-container' : 'surface-high'"
                :aria-pressed="levels[code] === level"
                variant="flat"
                @click="setLevel(code, level)"
              />
            </div>
            <v-text-field
              v-if="code === OTHER_LANGUAGE && levels[code]"
              v-model="otherLanguage"
              :label="t('correctionLanguageName')"
              class="mt-2"
            />
          </div>
        </template>
        <template v-else-if="kind === 'links'">
          <v-text-field
            v-for="(_, index) in links"
            :key="index"
            v-model="links[index]"
            :label="t('correctionLink')"
            inputmode="url"
            class="x10-ltr"
            dir="ltr"
            :append-inner-icon="links.length > 1 ? mdiClose : undefined"
            @click:append-inner="links.splice(index, 1)"
          />
          <v-btn variant="text" :prepend-icon="mdiLinkPlus" class="align-self-start" @click="links.push('')">
            {{ t('correctionAddLink') }}
          </v-btn>
        </template>
        <v-btn
          v-else-if="kind === 'photo'"
          variant="outlined"
          block
          :prepend-icon="file ? mdiCheckCircle : mdiImagePlus"
          @click="choosePhoto"
        >
          <span class="text-truncate">{{ file?.name ?? t('correctionChoosePhoto') }}</span>
        </v-btn>
        <template v-else-if="kind === 'document'">
          <v-select
            v-model="choice"
            :items="documentTypes"
            item-title="title"
            item-value="value"
            :label="t('correctionDocumentType')"
          />
          <v-btn variant="outlined" block :prepend-icon="file ? mdiCheckCircle : mdiFileUploadOutline" @click="chooseDocument">
            <span class="text-truncate">{{ file?.name ?? t('correctionChooseFile') }}</span>
          </v-btn>
        </template>
        <v-text-field
          v-else-if="kind === 'socialAccount'"
          v-model="text"
          :label="t('correctionAccountUrl')"
          inputmode="url"
          class="x10-ltr"
          dir="ltr"
        />
        <template v-else-if="kind === 'financialAccount'">
          <v-select
            v-model="choice"
            :items="institutions"
            item-title="title"
            item-value="value"
            :label="t('correctionInstitution')"
          />
          <v-text-field
            v-model="accountNumber"
            :label="t('correctionAccountNumber')"
            inputmode="numeric"
            class="x10-ltr"
            dir="ltr"
          />
          <v-text-field v-model="accountKey" :label="t('correctionAccountKey')" inputmode="numeric" class="x10-ltr" dir="ltr" />
          <v-select
            v-model="proofType"
            :items="proofTypes"
            item-title="title"
            item-value="value"
            :label="t('correctionProofType')"
          />
          <v-btn variant="outlined" block :prepend-icon="file ? mdiCheckCircle : mdiFileUploadOutline" @click="chooseDocument">
            <span class="text-truncate">{{ file?.name ?? t('correctionChooseProof') }}</span>
          </v-btn>
          <p class="text-body-small">{{ t('correctionReplaceHint') }}</p>
        </template>
      </fieldset>

      <AppPrimaryButton :label="t('correctionSave')" :loading="saving" @click="save" />
    </div>
  </div>
</template>

<style scoped>
.x10-pre-line {
  white-space: pre-line;
}

.x10-plain-fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
</style>
