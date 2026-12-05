<script setup lang="ts">
import InfluencerAdsView from '~/features/campaigns/components/InfluencerAdsView.vue'
import HomeShell from '~/features/home/components/HomeShell.vue'
import { useInfluencerIdentity } from '~/features/influencer-registration/composables/use-influencer-identity'

const { name, photo } = useInfluencerIdentity()
</script>

<template>
  <HomeShell role="influencer" tab="ads" :name="name" :photo="photo" :title="$t('homeNavAds')">
    <InfluencerAdsView />
  </HomeShell>
</template>
