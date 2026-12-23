<script setup lang="ts">
import { mdiDeleteOutline, mdiPencilOutline, mdiRefresh } from '@mdi/js'
import { PLATFORM_ICONS, platformLabel } from '~/core/registration/registration.labels'
import { isAutoAccount, needsDetails } from '~/features/influencer-registration/registration.access'
import type { SocialAccount } from '~/features/influencer-registration/types/registration.types'

const props = defineProps<{
  account: SocialAccount
  followersText: string
  busy: boolean
  enabled: boolean
  highlightMissing: boolean
}>()
const emit = defineEmits<{ details: []; refresh: []; delete: [] }>()

const { t } = useI18n()

const auto = computed(() => isAutoAccount(props.account))
const name = computed(() => (props.account.accountName !== '' ? props.account.accountName : props.account.username))
const subtitle = computed(() =>
  [platformLabel(t, props.account.platform), ...(props.followersText !== '' ? [props.followersText] : [])].join(' · '),
)
const badge = computed(() => {
  if (props.account.linked) {
    return { color: 'success', text: t('regSocialLinked') }
  }
  if (props.account.source === 'auto') {
    return { color: 'success', text: t('regSocialAuto') }
  }
  if (props.account.source === 'screenshot') {
    return { color: 'primary', text: t('regSocialFromScreenshot') }
  }
  return { color: 'warning', text: needsDetails(props.account) ? t('regSocialCompleteManually') : t('regSocialManual') }
})
const badgeStyle = computed(() => ({
  color: `rgb(var(--v-theme-${badge.value.color}))`,
  backgroundColor: `color-mix(in srgb, rgb(var(--v-theme-${badge.value.color})) 12%, transparent)`,
}))

const open = () => {
  if (props.enabled && !auto.value) {
    emit('details')
  }
}
</script>

<template>
  <v-card
    rounded="lg"
    class="x10-account"
    :class="{ 'x10-account--missing': highlightMissing }"
    :link="enabled && !auto"
    @click="open"
  >
    <div class="d-flex align-center ga-3 pa-3">
      <AppExternalAvatar :url="account.avatarUrl" :icon="PLATFORM_ICONS[account.platform]" :size="48" />
      <div class="flex-grow-1 x10-account-text">
        <p class="text-title-small text-truncate ma-0">{{ name === '' ? platformLabel($t, account.platform) : name }}</p>
        <p class="text-body-small mt-1 mb-0">{{ subtitle }}</p>
        <span class="x10-account-badge d-inline-block text-label-small rounded-pill mt-1 px-2" :style="badgeStyle">
          {{ badge.text }}
        </span>
      </div>
      <AppLoader v-if="busy" small class="ma-3" />
      <template v-else>
        <v-btn
          v-if="auto"
          :icon="mdiRefresh"
          :aria-label="$t('regRefresh')"
          :title="$t('regRefresh')"
          :disabled="!enabled"
          variant="text"
          color="on-surface"
          height="40"
          @click.stop="emit('refresh')"
        />
        <v-btn
          v-else
          :icon="mdiPencilOutline"
          :aria-label="$t('edit')"
          :title="$t('edit')"
          :disabled="!enabled"
          variant="text"
          color="on-surface"
          height="40"
          @click.stop="emit('details')"
        />
        <v-btn
          :icon="mdiDeleteOutline"
          :aria-label="$t('delete')"
          :title="$t('delete')"
          :disabled="!enabled"
          variant="text"
          color="on-surface"
          height="40"
          @click.stop="emit('delete')"
        />
      </template>
    </div>
  </v-card>
</template>

<style scoped>
.x10-account-text {
  min-width: 0;
}

.x10-account--missing {
  --v-border-color: var(--v-theme-error);
}

.x10-account-badge {
  padding-block: 2px;
}
</style>
